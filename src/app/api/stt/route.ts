import { NextRequest, NextResponse } from "next/server";
import { getOptionalApiKey } from "@/lib/env";
import { getVoiceForBcp47 } from "@/lib/languages";
import type { STTResponse, SpeechWordTiming } from "@/lib/types";

export const dynamic = "force-dynamic";

const TIMEOUT_MS = 9000;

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

interface SarvamTimestampsRaw {
  words?: string[];
  start_time_seconds?: number[];
  end_time_seconds?: number[];
}

function parseSarvamWordTimings(ts?: SarvamTimestampsRaw): SpeechWordTiming[] | undefined {
  if (!ts?.words || !ts.start_time_seconds || !ts.end_time_seconds) return undefined;
  const len = Math.min(
    ts.words.length,
    ts.start_time_seconds.length,
    ts.end_time_seconds.length
  );
  if (len === 0) return undefined;
  const items: SpeechWordTiming[] = [];
  for (let i = 0; i < len; i += 1) {
    items.push({
      word: String(ts.words[i] ?? "").trim(),
      startSec: Number(ts.start_time_seconds[i] ?? 0),
      endSec: Number(ts.end_time_seconds[i] ?? 0),
    });
  }
  return items;
}

export async function POST(request: NextRequest) {
  const started = Date.now();
  try {
    const form = await request.formData();
    const audioField = form.get("audio") ?? form.get("file");
    const language = String(form.get("language") ?? "unknown").trim();
    const mode = String(form.get("mode") ?? "codemix").trim();
    const simulateZeroKey =
      String(form.get("simulateZeroKey") ?? "false").toLowerCase() === "true";

    if (simulateZeroKey) {
      const res: STTResponse = {
        ok: false,
        fallback: "browser_speech",
        transcript: "",
        provider: "none",
        reason: "Simulated zero-key mode active",
        latencyMs: Date.now() - started,
      };
      return NextResponse.json(res, { status: 200 });
    }

    if (!(audioField instanceof Blob) || audioField.size === 0) {
      const res: STTResponse = {
        ok: false,
        fallback: "browser_speech",
        transcript: "",
        provider: "none",
        reason: "No audio blob provided",
        latencyMs: Date.now() - started,
      };
      return NextResponse.json(res, { status: 200 });
    }

    const sarvamKey = getOptionalApiKey("SARVAM_API_KEY");
    const groqKey = getOptionalApiKey("GROQ_API_KEY");
    const reasons: string[] = [];

    const filename =
      audioField instanceof File && audioField.name
        ? audioField.name
        : audioField.type.includes("mp4")
          ? "speech.mp4"
          : audioField.type.includes("wav")
            ? "speech.wav"
            : "speech.webm";

    // Tier 1: Sarvam saaras:v4 (all 22 Indic languages + English, code-mix ready)
    if (sarvamKey) {
      try {
        const sarvamForm = new FormData();
        sarvamForm.append("file", audioField, filename);
        sarvamForm.append("model", "saaras:v4");
        sarvamForm.append("mode", mode || "codemix");
        sarvamForm.append("with_timestamps", "true");
        if (language && language !== "unknown" && language !== "auto") {
          sarvamForm.append("language_code", language);
        }

        const resp = await fetchWithTimeout("https://api.sarvam.ai/speech-to-text", {
          method: "POST",
          headers: {
            "api-subscription-key": sarvamKey,
          },
          body: sarvamForm,
        });

        if (resp.ok) {
          const data = (await resp.json()) as {
            transcript?: string;
            language_code?: string;
            language_probability?: number;
            timestamps?: SarvamTimestampsRaw;
          };
          if (data.transcript && data.transcript.trim()) {
            const wordTimings = parseSarvamWordTimings(data.timestamps);
            const res: STTResponse = {
              ok: true,
              transcript: data.transcript.trim(),
              languageCode: data.language_code ?? language,
              provider: "sarvam",
              model: "saaras:v4",
              latencyMs: Date.now() - started,
              wordTimings,
              acousticStats: {
                languageProbability:
                  typeof data.language_probability === "number"
                    ? data.language_probability
                    : null,
              },
            };
            return NextResponse.json(res, { status: 200 });
          }
          reasons.push("Sarvam returned empty transcript");
        } else {
          reasons.push(`Sarvam STT HTTP ${resp.status}`);
        }
      } catch (err) {
        reasons.push(
          `Sarvam STT error: ${err instanceof Error ? err.message : "failed"}`
        );
      }
    } else {
      reasons.push("Sarvam API key not set");
    }

    // Tier 2: Groq whisper-large-v3-turbo with word/segment timings + avg_logprob
    if (groqKey) {
      try {
        const groqForm = new FormData();
        groqForm.append("file", audioField, filename);
        groqForm.append("model", "whisper-large-v3-turbo");
        groqForm.append("response_format", "verbose_json");
        groqForm.append("timestamp_granularities[]", "word");
        groqForm.append("timestamp_granularities[]", "segment");

        if (
          language &&
          language !== "unknown" &&
          language !== "auto" &&
          mode !== "codemix"
        ) {
          const voiceMeta = getVoiceForBcp47(language);
          groqForm.append("language", voiceMeta.whisperCode);
        } else {
          groqForm.append(
            "prompt",
            "Bilingual speaker in India speaking English and Indian languages naturally. Transcribe English words in English script."
          );
        }

        const resp = await fetchWithTimeout(
          "https://api.groq.com/openai/v1/audio/transcriptions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${groqKey}`,
            },
            body: groqForm,
          }
        );

        if (resp.ok) {
          const data = (await resp.json()) as {
            text?: string;
            language?: string;
            duration?: number;
            words?: Array<{ word?: string; start?: number; end?: number }>;
            segments?: Array<{
              avg_logprob?: number;
              no_speech_prob?: number;
              start?: number;
              end?: number;
            }>;
          };

          if (data.text && data.text.trim()) {
            const wordTimings: SpeechWordTiming[] | undefined = Array.isArray(data.words)
              ? data.words
                  .filter((w) => typeof w.word === "string" && w.word.trim())
                  .map((w) => ({
                    word: String(w.word).trim(),
                    startSec: Number(w.start ?? 0),
                    endSec: Number(w.end ?? 0),
                  }))
              : undefined;

            const segs = Array.isArray(data.segments) ? data.segments : [];
            const avgLogProb =
              segs.length > 0
                ? Number(
                    (
                      segs.reduce((s, seg) => s + Number(seg.avg_logprob ?? -0.35), 0) /
                      segs.length
                    ).toFixed(3)
                  )
                : null;
            const noSpeechProb =
              segs.length > 0
                ? Number(
                    (
                      segs.reduce((s, seg) => s + Number(seg.no_speech_prob ?? 0.05), 0) /
                      segs.length
                    ).toFixed(3)
                  )
                : null;

            const res: STTResponse = {
              ok: true,
              transcript: data.text.trim(),
              languageCode: language !== "unknown" ? language : "en-IN",
              provider: "groq",
              model: "whisper-large-v3-turbo",
              latencyMs: Date.now() - started,
              wordTimings,
              acousticStats: {
                avgLogProb,
                noSpeechProb,
                speechDurationSec: typeof data.duration === "number" ? data.duration : null,
              },
            };
            return NextResponse.json(res, { status: 200 });
          }
          reasons.push("Groq returned empty transcript");
        } else {
          reasons.push(`Groq STT HTTP ${resp.status}`);
        }
      } catch (err) {
        reasons.push(
          `Groq STT error: ${err instanceof Error ? err.message : "failed"}`
        );
      }
    } else {
      reasons.push("Groq API key not set");
    }

    // Tier 3: Graceful browser speech fallback (HTTP 200)
    const fallbackReason =
      !sarvamKey && !groqKey ? "API key not set" : reasons.join(" | ");
    const res: STTResponse = {
      ok: false,
      fallback: "browser_speech",
      transcript: "",
      provider: "none",
      reason: fallbackReason,
      latencyMs: Date.now() - started,
    };
    return NextResponse.json(res, { status: 200 });
  } catch (err) {
    const res: STTResponse = {
      ok: false,
      fallback: "browser_speech",
      transcript: "",
      provider: "none",
      reason: err instanceof Error ? err.message : "STT fallback",
      latencyMs: Date.now() - started,
    };
    return NextResponse.json(res, { status: 200 });
  }
}
