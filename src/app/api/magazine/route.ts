import { NextResponse } from "next/server";
import { createMagazineDeck, listMagazineDecks } from "@/lib/magazine";
import type { MagazineAspect, MagazineTheme } from "@/types/magazine";

export async function GET() {
  try {
    const decks = await listMagazineDecks();
    return NextResponse.json({ decks });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "매거진 목록 조회 실패";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string;
      title?: string;
      theme?: MagazineTheme;
      aspect?: MagazineAspect;
    };

    const title = body.title?.trim() || "새 매거진 게시물";
    const id = body.id?.trim() || `mag-${Date.now().toString().slice(-6)}`;

    const deck = await createMagazineDeck({
      id,
      title,
      theme: body.theme,
      aspect: body.aspect,
    });

    return NextResponse.json({ deck }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "매거진 생성 실패";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
