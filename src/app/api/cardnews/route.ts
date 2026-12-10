import { NextResponse } from "next/server";
import { createCardDeck, listCardDecks } from "@/lib/cardnews";
import type { CardTheme } from "@/types/cardnews";

export async function GET() {
  try {
    const decks = await listCardDecks();
    return NextResponse.json({ decks });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "카드뉴스 목록 조회 실패";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string;
      title?: string;
      theme?: CardTheme;
      accountHandle?: string;
    };

    const title = body.title?.trim() || "새 AI 꿀팁 카드뉴스";
    const id = body.id?.trim() || `post-${Date.now().toString().slice(-6)}`;
    const deck = await createCardDeck({
      id,
      title,
      theme: body.theme,
      accountHandle: body.accountHandle,
    });

    return NextResponse.json({ deck }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "카드뉴스 생성 실패";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
