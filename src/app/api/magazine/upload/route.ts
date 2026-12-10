import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { assertSafeId } from "@/lib/episodes";
import { getMagazineDir } from "@/lib/magazine";

const ALLOWED_MEDIA: Record<string, { ext: string; mediaType: "image" | "video" }> = {
  "image/png": { ext: ".png", mediaType: "image" },
  "image/jpeg": { ext: ".jpg", mediaType: "image" },
  "image/webp": { ext: ".webp", mediaType: "image" },
  "video/mp4": { ext: ".mp4", mediaType: "video" },
  "video/webm": { ext: ".webm", mediaType: "video" },
  "video/quicktime": { ext: ".mov", mediaType: "video" },
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const deckId = String(formData.get("deckId") || "");
    const slideId = String(formData.get("slideId") || "slide");
    const file = formData.get("file");

    if (!deckId || !(file instanceof File)) {
      return NextResponse.json(
        { error: "deckId와 미디어 파일이 필요합니다." },
        { status: 400 }
      );
    }

    const spec = ALLOWED_MEDIA[file.type];
    if (!spec) {
      return NextResponse.json(
        { error: "PNG, JPG, WEBP 이미지 또는 MP4, WEBM, MOV 영상만 업로드할 수 있습니다." },
        { status: 400 }
      );
    }

    const safeDeckId = assertSafeId(deckId);
    const safeSlideId = slideId.replace(/[^a-zA-Z0-9_-]/g, "");
    const fileName = `${safeSlideId}-${Date.now()}${spec.ext}`;

    const dir = getMagazineDir(safeDeckId);
    await fs.mkdir(dir, { recursive: true });

    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(path.join(dir, fileName), Buffer.from(arrayBuffer));

    return NextResponse.json({ fileName, mediaType: spec.mediaType });
  } catch (error) {
    const message = error instanceof Error ? error.message : "미디어 업로드 실패";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
