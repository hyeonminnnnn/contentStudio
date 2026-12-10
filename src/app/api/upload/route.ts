import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { assertSafeId, getEpisodeDir } from "@/lib/episodes";

const ALLOWED_MIME: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const episodeId = String(formData.get("episodeId") || "");
    const slideId = String(formData.get("slideId") || "slide");
    const file = formData.get("file");

    if (!episodeId || !(file instanceof File)) {
      return NextResponse.json(
        { error: "episodeId와 이미지 파일이 필요합니다." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_MIME[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "PNG, JPG, WEBP 이미지만 업로드할 수 있습니다." },
        { status: 400 }
      );
    }

    const safeEpisodeId = assertSafeId(episodeId);
    const safeSlideId = slideId.replace(/[^a-zA-Z0-9_-]/g, "");
    const fileName = `${safeSlideId}-${Date.now()}${ext}`;

    const dir = getEpisodeDir(safeEpisodeId);
    await fs.mkdir(dir, { recursive: true });

    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(path.join(dir, fileName), Buffer.from(arrayBuffer));

    return NextResponse.json({ fileName });
  } catch (error) {
    const message = error instanceof Error ? error.message : "업로드 실패";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
