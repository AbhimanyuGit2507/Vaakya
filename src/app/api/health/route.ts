import { NextResponse } from "next/server";
import { getOptionalApiKey } from "@/lib/env";
import { checkStorageHealth } from "@/lib/storage";
import type { HealthResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const sarvamKey = Boolean(getOptionalApiKey("SARVAM_API_KEY"));
  const groqKey = Boolean(getOptionalApiKey("GROQ_API_KEY"));
  const geminiKey = Boolean(getOptionalApiKey("GEMINI_API_KEY"));
  const storage = await checkStorageHealth();

  const body: HealthResponse = {
    status: "ok",
    storage,
    providers: {
      sarvam: {
        configured: sarvamKey,
        status: sarvamKey ? "configured" : "API key not set",
        models: {
          stt: "saaras:v4",
          llm: "sarvam-105b-conversations",
          tts: "bulbul:v4-flash",
        },
      },
      groq: {
        configured: groqKey,
        status: groqKey ? "configured" : "API key not set",
        models: {
          stt: "whisper-large-v3-turbo",
          llm: "openai/gpt-oss-120b",
          tts: "canopylabs/orpheus-v1-english",
        },
      },
      gemini: {
        configured: geminiKey,
        status: geminiKey ? "configured" : "API key not set",
        models: {
          llm: "gemini-3.5-flash-lite",
        },
      },
      edgeTts: {
        configured: true,
        status: "available (zero-key)",
      },
      localCoach: {
        configured: true,
        status: "available (zero-key)",
      },
    },
  };

  return NextResponse.json(body, { status: 200 });
}

