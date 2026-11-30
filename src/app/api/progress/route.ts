import { NextRequest, NextResponse } from "next/server";
import { isValidTrack } from "@/lib/languages";
import { readDB, recordTurnProgress } from "@/lib/storage";
import type { LanguageTrack } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await readDB();
    return NextResponse.json(
      { ok: true, progress: db.progress },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to read progress",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      spokenSeconds?: number;
      codeMixPercent?: number;
      track?: LanguageTrack;
      mode?: string;
      quizStars?: number | null;
    };

    const progress = await recordTurnProgress({
      spokenSeconds: body.spokenSeconds,
      codeMixPercent: body.codeMixPercent,
      track: isValidTrack(body.track) ? body.track : "hi-to-en",
      mode: body.mode,
      quizStars: body.quizStars,
    });

    return NextResponse.json({ ok: true, progress }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to save progress",
      },
      { status: 500 }
    );
  }
}

