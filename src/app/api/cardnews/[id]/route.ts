import { NextResponse } from "next/server";
import { deleteCardDeck, getCardDeck, saveCardDeck } from "@/lib/cardnews";
import type { CardDeck } from "@/types/cardnews";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const deck = await getCardDeck(id);
    if (!deck) {
      return NextResponse.json(
        { error: "카드뉴스를 찾을 수 없습니다." },
        { status: 404 }
      );
    }
    return NextResponse.json({ deck });
  } catch (error) {
    const message = error instanceof Error ? error.message : "조회 오류";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as CardDeck;
    const saved = await saveCardDeck({ ...body, id });
    return NextResponse.json({ deck: saved });
  } catch (error) {
    const message = error instanceof Error ? error.message : "저장 오류";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await deleteCardDeck(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "삭제 오류";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
