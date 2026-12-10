import { NextResponse } from "next/server";
import type { StudioStatus } from "@/types/studio";

export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  const model =
    process.env.NANO_BANANA_MODEL?.trim() || "gemini-nano-banana-3";

  const status: StudioStatus = {
    hasGeminiApiKey: apiKey.length > 0,
    nanoBananaModel: model,
  };

  return NextResponse.json(status);
}
