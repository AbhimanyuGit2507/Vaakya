import { NextRequest, NextResponse } from "next/server";
import { getOptionalApiKey } from "@/lib/env";
import { isValidTrack } from "@/lib/languages";
import { normalizeMitthuPayload, runLocalMitthu } from "@/lib/local-mitthu";
import { buildMitthuMessages } from "@/lib/prompts";
import type { MitthuRequest } from "@/lib/types";

export const dynamic = "force-dynamic";

const TIMEOUT_MS = 8000;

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

export async function POST(request: NextRequest) {
  const started = Date.now();
  let body: Partial<MitthuRequest> = {};

  try {
    body = (await request.json()) as Partial<MitthuRequest>;
  } catch {
    body = {};
  }

  const req: MitthuRequest = {
    mode: body.mode ?? "quick",
    track: isValidTrack(body.track) ? body.track : "hi-to-en",
    profile: body.profile ?? "adult",
    userName: body.userName ? String(body.userName).trim().slice(0, 40) : undefined,
    userAge:
      typeof body.userAge === "number" && !Number.isNaN(body.userAge)
        ? body.userAge
        : undefined,
    scenarioId: body.scenarioId,
    subMode: body.subMode ?? "daily",
    userText: String(body.userText ?? "Namaste Mitthu!").trim() || "Namaste Mitthu!",
    expectedText: body.expectedText ? String(body.expectedText).trim() : undefined,
    history: Array.isArray(body.history) ? body.history : [],
    quizPrompt: body.quizPrompt,
    quizFormat: body.quizFormat,
    simulateZeroKey: Boolean(body.simulateZeroKey),
    autoDetectHinglish: Boolean(body.autoDetectHinglish),
    speechAnalysis: body.speechAnalysis,
  };

  if (req.simulateZeroKey) {
    return NextResponse.json(
      runLocalMitthu(req, "Simulated zero-key mode active"),
      { status: 200 }
    );
  }

  const messages = buildMitthuMessages(req);
  const sarvamKey = getOptionalApiKey("SARVAM_API_KEY");
  const groqKey = getOptionalApiKey("GROQ_API_KEY");
  const geminiKey = getOptionalApiKey("GEMINI_API_KEY");
  const reasons: string[] = [];

  // Tier 1: Sarvam sarvam-105b-conversations
  if (sarvamKey) {
    try {
      const resp = await fetchWithTimeout(
        "https://api.sarvam.ai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "api-subscription-key": sarvamKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "sarvam-105b-conversations",
            messages,
            temperature: 0.6,
            max_tokens: 450,
            response_format: { type: "json_object" },
          }),
        }
      );

      if (resp.ok) {
        const data = (await resp.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = data.choices?.[0]?.message?.content ?? "";
        const normalized = normalizeMitthuPayload(
          content,
          req,
          "sarvam",
          "sarvam-105b-conversations",
          Date.now() - started
        );
        if (normalized) {
          return NextResponse.json(normalized, { status: 200 });
        }
        reasons.push("Sarvam invalid JSON output");
      } else {
        reasons.push(`Sarvam LLM HTTP ${resp.status}`);
      }
    } catch (err) {
      reasons.push(
        `Sarvam LLM error: ${err instanceof Error ? err.message : "failed"}`
      );
    }
  } else {
    reasons.push("Sarvam API key not set");
  }

  // Tier 2: Groq (openai/gpt-oss-120b -> llama-3.3-70b-versatile)
  if (groqKey) {
    const groqModels = ["openai/gpt-oss-120b", "llama-3.3-70b-versatile"];
    for (const modelName of groqModels) {
      try {
        const resp = await fetchWithTimeout(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${groqKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: modelName,
              messages,
              temperature: 0.6,
              max_tokens: 450,
              response_format: { type: "json_object" },
            }),
          }
        );

        if (resp.ok) {
          const data = (await resp.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const content = data.choices?.[0]?.message?.content ?? "";
          const normalized = normalizeMitthuPayload(
            content,
            req,
            "groq",
            modelName,
            Date.now() - started
          );
          if (normalized) {
            return NextResponse.json(normalized, { status: 200 });
          }
          reasons.push(`Groq (${modelName}) invalid JSON`);
        } else {
          reasons.push(`Groq (${modelName}) HTTP ${resp.status}`);
        }
      } catch (err) {
        reasons.push(
          `Groq (${modelName}) error: ${
            err instanceof Error ? err.message : "failed"
          }`
        );
      }
    }
  } else {
    reasons.push("Groq API key not set");
  }

  // Tier 3: Google Gemini gemini-3.5-flash-lite
  if (geminiKey) {
    try {
      const systemMsg = messages.find((m) => m.role === "system")?.content ?? "";
      const convoTurns = messages
        .filter((m) => m.role !== "system")
        .map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        }));

      const resp = await fetchWithTimeout(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: {
            "x-goog-api-key": geminiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemMsg }],
            },
            contents: convoTurns,
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.6,
              maxOutputTokens: 500,
            },
          }),
        }
      );

      if (resp.ok) {
        const data = (await resp.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
        const normalized = normalizeMitthuPayload(
          content,
          req,
          "gemini",
          "gemini-3.5-flash-lite",
          Date.now() - started
        );
        if (normalized) {
          return NextResponse.json(normalized, { status: 200 });
        }
        reasons.push("Gemini invalid JSON output");
      } else {
        reasons.push(`Gemini HTTP ${resp.status}`);
      }
    } catch (err) {
      reasons.push(
        `Gemini error: ${err instanceof Error ? err.message : "failed"}`
      );
    }
  } else {
    reasons.push("Gemini API key not set");
  }

  // Tier 4: Local Deterministic Mitthu Coach (guaranteed 200)
  const fallbackReason =
    !sarvamKey && !groqKey && !geminiKey
      ? "API key not set"
      : reasons.join(" | ");

  return NextResponse.json(runLocalMitthu(req, fallbackReason), {
    status: 200,
  });
}

