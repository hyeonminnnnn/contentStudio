import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { assertSafeId, CONTENT_ROOT, getEpisodeDir } from "@/lib/episodes";

/**
 * 나노바나나 3 (gemini-nano-banana-3) 이미지 생성 API 라우트
 * - .env.local에 GEMINI_API_KEY가 설정되어 있을 때 동작합니다.
 * - characterSheet(레퍼런스 이미지)가 주어지면 멀티모달 입력으로 함께 전달해 작화 일관성을 유지합니다.
 */
export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY가 설정되어 있지 않습니다. .env.local에 키를 입력하거나 Antigravity 구독 모드로 이미지를 생성해 주세요.",
        },
        { status: 400 }
      );
    }

    const body = (await request.json()) as {
      episodeId?: string;
      slideId?: string;
      prompt?: string;
      characterSheet?: string;
    };

    const episodeId = assertSafeId(body.episodeId || "");
    const slideId = (body.slideId || "slide").replace(/[^a-zA-Z0-9_-]/g, "");
    const prompt = body.prompt?.trim();

    if (!prompt) {
      return NextResponse.json(
        { error: "이미지 프롬프트를 입력해 주세요." },
        { status: 400 }
      );
    }

    const model =
      process.env.NANO_BANANA_MODEL?.trim() || "gemini-nano-banana-3";
    const ai = new GoogleGenAI({ apiKey });

    // 탈-AI 손그림 일관성을 유지하기 위한 기본 지시사항 보강
    const enrichedPrompt = [
      prompt,
      "IMPORTANT: Do NOT include any text, letters, Korean/English words, captions, or speech bubbles in the image.",
      "Keep clean margins at the top so speech bubbles can be overlaid later.",
    ].join("\n");

    const contents: Array<
      string | { inlineData: { mimeType: string; data: string } }
    > = [];

    // 캐릭터 레퍼런스 시트가 있으면 멀티모달 컨텍스트로 첨부
    if (body.characterSheet) {
      const refPath = path.resolve(CONTENT_ROOT, body.characterSheet);
      if (refPath.startsWith(path.resolve(CONTENT_ROOT) + path.sep)) {
        try {
          const refBuffer = await fs.readFile(refPath);
          const ext = path.extname(refPath).toLowerCase();
          const mimeType =
            ext === ".png"
              ? "image/png"
              : ext === ".webp"
                ? "image/webp"
                : "image/jpeg";
          contents.push({
            inlineData: {
              mimeType,
              data: refBuffer.toString("base64"),
            },
          });
          contents.push(
            "Use the exact same character design, proportions, line thickness, and hand-drawn crayon/pencil illustration style as the attached reference image."
          );
        } catch {
          // 레퍼런스 파일이 없으면 텍스트 프롬프트만으로 진행
        }
      }
    }

    contents.push(enrichedPrompt);

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        responseModalities: ["IMAGE", "TEXT"],
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    const imagePart = parts.find((part) => part.inlineData?.data);

    if (!imagePart?.inlineData?.data) {
      return NextResponse.json(
        {
          error:
            "모델 응답에서 이미지를 찾지 못했습니다. 프롬프트나 모델 ID(NANO_BANANA_MODEL)를 확인해 주세요.",
        },
        { status: 502 }
      );
    }

    const mimeType = imagePart.inlineData.mimeType || "image/png";
    const ext =
      mimeType === "image/jpeg"
        ? ".jpg"
        : mimeType === "image/webp"
          ? ".webp"
          : ".png";

    const fileName = `${slideId}-nb3-${Date.now()}${ext}`;
    const dir = getEpisodeDir(episodeId);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(
      path.join(dir, fileName),
      Buffer.from(imagePart.inlineData.data, "base64")
    );

    return NextResponse.json({ fileName, model });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "나노바나나 3 생성 중 오류 발생";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
