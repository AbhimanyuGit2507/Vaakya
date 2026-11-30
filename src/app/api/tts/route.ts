import { NextRequest, NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { getOptionalApiKey } from "@/lib/env";
import {
  INDIC_LANGUAGES,
  detectBcp47FromText,
  detectIndicLanguageFromText,
  getVoiceForBcp47,
} from "@/lib/languages";
import type { IndicLanguageId, TTSRequest, TTSResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

const TIMEOUT_MS = 8000;

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function paceToEdgeRate(pace: number): string {
  const clamped = Math.max(0.5, Math.min(2.0, pace));
  const pct = Math.round((clamped - 1.0) * 100);
  return `${pct >= 0 ? "+" : ""}${pct}%`;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function synthesizeEdgeTts(
  text: string,
  resolvedBcp47: string,
  pace: number
): Promise<{ audioBase64: string; voice: string }> {
  const { edgeVoice } = getVoiceForBcp47(resolvedBcp47);

  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 6000,
    synthesisTimeoutMs: 9000,
  });

  try {
    await tts.setMetadata(
      edgeVoice,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    );
    const { audioStream } = tts.toStream(escapeXml(text.slice(0, 1200)), {
      rate: paceToEdgeRate(pace),
    });

    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }

    const buffer = Buffer.concat(chunks);
    if (buffer.length === 0) {
      throw new Error("Edge TTS produced empty buffer");
    }
    return {
      audioBase64: buffer.toString("base64"),
      voice: edgeVoice,
    };
  } finally {
    tts.close();
  }
}

async function trySarvamTts(
  sarvamKey: string,
  text: string,
  bcp47: string,
  pace: number,
  speaker: string | null
): Promise<{ ok: boolean; audioBase64?: string; model: string; status: number }> {
  const payload: Record<string, unknown> = {
    text: text.slice(0, 2400),
    language_code: bcp47,
    target_language_code: bcp47,
    model: "bulbul:v4-flash",
    pace,
    speech_sample_rate: 24000,
    output_audio_codec: "mp3",
    enable_preprocessing: true,
  };
  if (speaker) {
    payload.speaker = speaker;
  }

  let resp = await fetchWithTimeout("https://api.sarvam.ai/text-to-speech", {
    method: "POST",
    headers: {
      "api-subscription-key": sarvamKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  // If v4-flash rejects an omitted/mismatched speaker for a regional code, fall back to bulbul:v3 cleanly
  if (resp.status === 400) {
    resp = await fetchWithTimeout("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "api-subscription-key": sarvamKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: text.slice(0, 2400),
        target_language_code: bcp47,
        language_code: bcp47,
        model: "bulbul:v3",
        pace,
        speech_sample_rate: 24000,
        output_audio_codec: "mp3",
        enable_preprocessing: true,
      }),
    });
    if (resp.ok) {
      const data = (await resp.json()) as { audios?: string[] };
      return { ok: Boolean(data.audios?.[0]), audioBase64: data.audios?.[0], model: "bulbul:v3", status: resp.status };
    }
    return { ok: false, model: "bulbul:v3", status: resp.status };
  }

  if (resp.ok) {
    const data = (await resp.json()) as { audios?: string[] };
    return {
      ok: Boolean(data.audios?.[0]),
      audioBase64: data.audios?.[0],
      model: "bulbul:v4-flash",
      status: resp.status,
    };
  }
  return { ok: false, model: "bulbul:v4-flash", status: resp.status };
}

export async function POST(request: NextRequest) {
  const started = Date.now();
  let body: Partial<TTSRequest> = {};

  try {
    body = (await request.json()) as Partial<TTSRequest>;
  } catch {
    body = {};
  }

  const text = String(body.text ?? "").trim();
  const requestedLang = String(body.languageCode ?? "hi-IN").trim() || "hi-IN";
  const prefRaw = String(body.preferredIndicLang ?? "").trim();
  const preferredIndic =
    prefRaw && prefRaw in INDIC_LANGUAGES ? (prefRaw as IndicLanguageId) : undefined;

  const resolvedBcp47 = detectBcp47FromText(text, requestedLang, preferredIndic);
  const { sarvamSpeaker } = getVoiceForBcp47(resolvedBcp47);

  const pace =
    typeof body.pace === "number" && !Number.isNaN(body.pace)
      ? Math.max(0.5, Math.min(2.0, body.pace))
      : 1.0;
  const simulateZeroKey = Boolean(body.simulateZeroKey);

  if (!text) {
    const res: TTSResponse = {
      ok: false,
      fallback: "browser_tts",
      provider: "browser",
      reason: "Empty text",
      latencyMs: Date.now() - started,
    };
    return NextResponse.json(res, { status: 200 });
  }

  const sarvamKey = getOptionalApiKey("SARVAM_API_KEY");
  const groqKey = getOptionalApiKey("GROQ_API_KEY");
  const reasons: string[] = [];

  // Tier 1: Sarvam bulbul:v4-flash (with automatic bulbul:v3 retry)
  if (sarvamKey && !simulateZeroKey) {
    try {
      const sarvamRes = await trySarvamTts(
        sarvamKey,
        text,
        resolvedBcp47,
        pace,
        sarvamSpeaker
      );
      if (sarvamRes.ok && sarvamRes.audioBase64) {
        const res: TTSResponse = {
          ok: true,
          provider: "sarvam",
          model: sarvamRes.model,
          audioBase64: sarvamRes.audioBase64,
          mimeType: "audio/mpeg",
          latencyMs: Date.now() - started,
        };
        return NextResponse.json(res, { status: 200 });
      }
      reasons.push(`Sarvam TTS HTTP ${sarvamRes.status}`);
    } catch (err) {
      reasons.push(
        `Sarvam TTS error: ${err instanceof Error ? err.message : "failed"}`
      );
    }
  } else {
    reasons.push(
      simulateZeroKey ? "Simulated zero-key mode active" : "Sarvam API key not set"
    );
  }

  // Tier 2: Edge Neural TTS across all 5 Indic languages + en-IN (zero-key neural)
  try {
    const { audioBase64, voice } = await synthesizeEdgeTts(
      text,
      resolvedBcp47,
      pace
    );
    const res: TTSResponse = {
      ok: true,
      provider: "edge-tts",
      model: voice,
      audioBase64,
      mimeType: "audio/mpeg",
      reason: reasons.join(" | ") || null,
      latencyMs: Date.now() - started,
    };
    return NextResponse.json(res, { status: 200 });
  } catch (err) {
    reasons.push(
      `Edge TTS error: ${err instanceof Error ? err.message : "failed"}`
    );
  }

  // Tier 3: Groq Orpheus TTS (pure English fallback when configured)
  if (
    groqKey &&
    !simulateZeroKey &&
    !detectIndicLanguageFromText(text, preferredIndic)
  ) {
    try {
      const resp = await fetchWithTimeout(
        "https://api.groq.com/openai/v1/audio/speech",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${groqKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "canopylabs/orpheus-v1-english",
            input: text.slice(0, 1200),
            voice: "tara",
            response_format: "wav",
          }),
        }
      );

      if (resp.ok) {
        const arrBuf = await resp.arrayBuffer();
        const audioBase64 = Buffer.from(arrBuf).toString("base64");
        if (audioBase64) {
          const res: TTSResponse = {
            ok: true,
            provider: "groq",
            model: "canopylabs/orpheus-v1-english",
            audioBase64,
            mimeType: "audio/wav",
            latencyMs: Date.now() - started,
          };
          return NextResponse.json(res, { status: 200 });
        }
      } else {
        reasons.push(`Groq Orpheus HTTP ${resp.status}`);
      }
    } catch (err) {
      reasons.push(
        `Groq Orpheus error: ${err instanceof Error ? err.message : "failed"}`
      );
    }
  }

  // Tier 4: Browser speechSynthesis fallback (HTTP 200)
  const res: TTSResponse = {
    ok: false,
    fallback: "browser_tts",
    provider: "browser",
    reason: reasons.join(" | ") || "API key not set",
    latencyMs: Date.now() - started,
  };
  return NextResponse.json(res, { status: 200 });
}
