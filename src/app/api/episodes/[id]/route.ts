import { NextResponse } from "next/server";
import { deleteEpisode, getEpisode, saveEpisode } from "@/lib/episodes";
import type { Episode } from "@/types/studio";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const episode = await getEpisode(id);
    if (!episode) {
      return NextResponse.json(
        { error: "에피소드를 찾을 수 없습니다." },
        { status: 404 }
      );
    }
    return NextResponse.json({ episode });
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
    const body = (await request.json()) as Episode;
    const saved = await saveEpisode({ ...body, id });
    return NextResponse.json({ episode: saved });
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
    await deleteEpisode(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "삭제 오류";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
