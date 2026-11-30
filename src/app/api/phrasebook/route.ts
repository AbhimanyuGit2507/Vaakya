import { NextRequest, NextResponse } from "next/server";
import { isValidTrack } from "@/lib/languages";
import { addPhrase, deletePhrase, listPhrases } from "@/lib/storage";
import type { LanguageTrack } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const trackParam = request.nextUrl.searchParams.get("track");
    const track = isValidTrack(trackParam)
      ? (trackParam as LanguageTrack)
      : undefined;
    const items = await listPhrases(track);
    return NextResponse.json({ ok: true, items }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to list phrases",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      track?: LanguageTrack;
      target?: string;
      native?: string;
      transliteration?: string;
      category?: string;
    };

    if (!body.target?.trim() || !body.native?.trim()) {
      return NextResponse.json(
        { ok: false, error: "target and native fields are required" },
        { status: 400 }
      );
    }

    const item = await addPhrase({
      track: isValidTrack(body.track) ? body.track : "hi-to-en",
      target: body.target,
      native: body.native,
      transliteration: body.transliteration,
      category: body.category,
    });

    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to save phrase",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    let id = request.nextUrl.searchParams.get("id") ?? "";
    if (!id) {
      try {
        const body = (await request.json()) as { id?: string };
        id = body.id ?? "";
      } catch {
        id = "";
      }
    }

    if (!id) {
      return NextResponse.json(
        { ok: false, error: "id is required" },
        { status: 400 }
      );
    }

    const deleted = await deletePhrase(id);
    return NextResponse.json({ ok: true, deleted }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to delete phrase",
      },
      { status: 500 }
    );
  }
}

