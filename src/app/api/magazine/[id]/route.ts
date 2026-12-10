import { NextResponse } from "next/server";
import {
  deleteMagazineDeck,
  getMagazineDeck,
  saveMagazineDeck,
} from "@/lib/magazine";
import type { MagazineDeck } from "@/types/magazine";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const deck = await getMagazineDeck(id);
    if (!deck) {
      return NextResponse.json(
        { error: "매거진을 찾을 수 없습니다." },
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
    const body = (await request.json()) as MagazineDeck;
    const saved = await saveMagazineDeck({ ...body, id });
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
    await deleteMagazineDeck(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "삭제 오류";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
