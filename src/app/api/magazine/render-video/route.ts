import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import ffmpegPath from "ffmpeg-static";
import { assertSafeFileName, assertSafeId } from "@/lib/episodes";
import { getMagazineDir } from "@/lib/magazine";
import type { MagazineAspect } from "@/types/magazine";

export const runtime = "nodejs";

function runFfmpeg(binary: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(binary, args, { windowsHide: true });
    let stderr = "";

    proc.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    proc.on("error", (err) => reject(err));
    proc.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(
            `FFmpeg 렌더링 실패 (code ${code}): ${stderr.slice(-500)}`
          )
        );
      }
    });
  });
}

/**
 * 원본 MP4 영상 + 브라우저에서 렌더링한 투명 한글 어그로 자막 PNG를
 * 인스타/유튜브 호환 H.264 MP4(1080×1350 또는 1080×1920)로 합성합니다.
 */
export async function POST(request: Request) {
  let tempDir: string | null = null;

  try {
    if (!ffmpegPath) {
      return NextResponse.json(
        { error: "ffmpeg-static 바이너리를 찾을 수 없습니다." },
        { status: 500 }
      );
    }

    const body = (await request.json()) as {
      deckId?: string;
      mediaFile?: string;
      aspect?: MagazineAspect;
      overlayPngDataUrl?: string;
    };

    const deckId = assertSafeId(body.deckId || "");
    const mediaFile = assertSafeFileName(body.mediaFile || "");
    const aspect: MagazineAspect = body.aspect === "9:16" ? "9:16" : "4:5";
    const dataUrl = body.overlayPngDataUrl || "";

    const base64Prefix = "data:image/png;base64,";
    if (!dataUrl.startsWith(base64Prefix)) {
      return NextResponse.json(
        { error: "유효한 투명 자막 오버레이 PNG 데이터가 필요합니다." },
        { status: 400 }
      );
    }

    const inputVideoPath = path.join(getMagazineDir(deckId), mediaFile);
    await fs.access(inputVideoPath);

    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "content-studio-"));
    const overlayPath = path.join(tempDir, "overlay.png");
    const outputPath = path.join(tempDir, "output.mp4");

    const pngBuffer = Buffer.from(dataUrl.slice(base64Prefix.length), "base64");
    await fs.writeFile(overlayPath, pngBuffer);

    const width = 1080;
    const height = aspect === "9:16" ? 1920 : 1350;

    // 원본 영상을 4:5 또는 9:16 풀블리드 중앙 크롭 후 투명 자막 오버레이 합성
    const filterComplex = [
      `[0:v]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},setsar=1[bg]`,
      `[bg][1:v]overlay=0:0:format=auto[out]`,
    ].join(";");

    const args = [
      "-y",
      "-i",
      inputVideoPath,
      "-i",
      overlayPath,
      "-filter_complex",
      filterComplex,
      "-map",
      "[out]",
      "-map",
      "0:a?",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "20",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "-movflags",
      "+faststart",
      outputPath,
    ];

    await runFfmpeg(ffmpegPath, args);

    const videoBuffer = await fs.readFile(outputPath);
    return new NextResponse(videoBuffer, {
      status: 200,
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="${deckId}_${aspect.replace(":", "x")}.mp4"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "MP4 영상 합성 중 오류 발생";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true }).catch(() => undefined);
    }
  }
}
