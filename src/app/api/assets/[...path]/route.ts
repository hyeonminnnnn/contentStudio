import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { CONTENT_ROOT } from "@/lib/episodes";

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
};

export async function GET(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: segments } = await context.params;
    const targetPath = path.resolve(CONTENT_ROOT, ...segments);
    const normalizedRoot = path.resolve(CONTENT_ROOT);

    // content/ 폴더 외부 접근 차단
    if (
      !targetPath.startsWith(normalizedRoot + path.sep) &&
      targetPath !== normalizedRoot
    ) {
      return NextResponse.json({ error: "허용되지 않은 경로" }, { status: 403 });
    }

    const ext = path.extname(targetPath).toLowerCase();
    const contentType = MIME_BY_EXT[ext];
    if (!contentType) {
      return NextResponse.json(
        { error: "지원하지 않는 미디어 형식" },
        { status: 400 }
      );
    }

    const buffer = await fs.readFile(targetPath);
    const range = request.headers.get("range");

    // 브라우저 <video> 태그의 탐색/루프 재생을 위한 HTTP Range 지원
    if (range && contentType.startsWith("video/")) {
      const total = buffer.length;
      const match = /bytes=(\d*)-(\d*)/.exec(range);
      const start = match?.[1] ? parseInt(match[1], 10) : 0;
      const end = match?.[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;
      const chunk = buffer.subarray(start, end + 1);

      return new NextResponse(chunk, {
        status: 206,
        headers: {
          "Content-Type": contentType,
          "Content-Range": `bytes ${start}-${end}/${total}`,
          "Accept-Ranges": "bytes",
          "Content-Length": String(chunk.length),
          "Cache-Control": "no-store",
        },
      });
    }

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Accept-Ranges": "bytes",
        "Content-Length": String(buffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "파일을 찾을 수 없습니다." },
      { status: 404 }
    );
  }
}
