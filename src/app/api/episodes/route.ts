import { NextResponse } from "next/server";
import { createEpisode, listEpisodes } from "@/lib/episodes";

export async function GET() {
  try {
    const episodes = await listEpisodes();
    return NextResponse.json({ episodes });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "에피소드 목록 조회 실패";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string;
      title?: string;
      seriesType?: "standalone" | "mini-series";
      partLabel?: string;
    };

    const title = body.title?.trim() || "새 슬라이드툰";
    const id = body.id?.trim() || `ep-${Date.now().toString().slice(-6)}`;
    const seriesType =
      body.seriesType === "mini-series" ? "mini-series" : "standalone";

    const episode = await createEpisode({
      id,
      title,
      seriesType,
      partLabel: body.partLabel?.trim() || undefined,
    });

    return NextResponse.json({ episode }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "에피소드 생성 실패";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
