import fs from "node:fs/promises";
import path from "node:path";
import { assertSafeId, CONTENT_ROOT } from "@/lib/episodes";
import type {
  MagazineAspect,
  MagazineDeck,
  MagazineDeckSummary,
  MagazineTheme,
} from "@/types/magazine";

export const MAGAZINE_ROOT = path.join(CONTENT_ROOT, "magazine");

export async function ensureMagazineDir(): Promise<void> {
  await fs.mkdir(MAGAZINE_ROOT, { recursive: true });
}

export function getMagazineDir(deckId: string): string {
  return path.join(MAGAZINE_ROOT, assertSafeId(deckId));
}

export function getMagazineJsonPath(deckId: string): string {
  return path.join(getMagazineDir(deckId), "deck.json");
}

export async function listMagazineDecks(): Promise<MagazineDeckSummary[]> {
  await ensureMagazineDir();
  const entries = await fs.readdir(MAGAZINE_ROOT, { withFileTypes: true });
  const list: MagazineDeckSummary[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const jsonPath = path.join(MAGAZINE_ROOT, entry.name, "deck.json");
    try {
      const raw = await fs.readFile(jsonPath, "utf-8");
      const deck = JSON.parse(raw) as MagazineDeck;
      list.push({
        id: deck.id,
        title: deck.title,
        theme: deck.theme,
        aspect: deck.aspect,
        slideCount: deck.slides.length,
        updatedAt: deck.updatedAt,
      });
    } catch {
      // deck.json이 없는 폴더 무시
    }
  }

  return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getMagazineDeck(
  deckId: string
): Promise<MagazineDeck | null> {
  try {
    const raw = await fs.readFile(getMagazineJsonPath(deckId), "utf-8");
    return JSON.parse(raw) as MagazineDeck;
  } catch {
    return null;
  }
}

export async function saveMagazineDeck(
  deck: MagazineDeck
): Promise<MagazineDeck> {
  const safeId = assertSafeId(deck.id);
  const dir = getMagazineDir(safeId);
  await fs.mkdir(dir, { recursive: true });

  const nextDeck: MagazineDeck = {
    ...deck,
    id: safeId,
    updatedAt: new Date().toISOString(),
  };

  await fs.writeFile(
    getMagazineJsonPath(safeId),
    JSON.stringify(nextDeck, null, 2),
    "utf-8"
  );
  return nextDeck;
}

export async function createMagazineDeck(params: {
  id: string;
  title: string;
  theme?: MagazineTheme;
  aspect?: MagazineAspect;
  brandName?: string;
  accountHandle?: string;
}): Promise<MagazineDeck> {
  const safeId = assertSafeId(params.id);
  const existing = await getMagazineDeck(safeId);
  if (existing) {
    throw new Error(`이미 존재하는 매거진 ID입니다: ${safeId}`);
  }

  const now = new Date().toISOString();
  const deck: MagazineDeck = {
    id: safeId,
    title: params.title,
    theme: params.theme ?? "obsidian",
    aspect: params.aspect ?? "4:5",
    brandName: params.brandName || "AI SYNC",
    accountHandle: params.accountHandle || "@ai.sync.kr",
    instagramCaption: `${params.title}\n\n링크 필요하면 댓글에 '링크' 남겨주세요.\n\n#AI툴 #무료AI #생산성 #업무자동화 #IT트렌드`,
    createdAt: now,
    updatedAt: now,
    slides: [
      {
        id: "m-1",
        layout: "video-cover",
        mediaFile: "",
        mediaType: "none",
        mediaGuide: "실제 툴 작동 데모 영상(MP4, 3~5초) 또는 충격적인 결과물 스크린샷 업로드",
        tag: "NEW TOOL",
        headline: params.title,
        highlightWord: "",
        subline: "아직 국내엔 거의 안 알려진 무료 툴 근황 →",
      },
      {
        id: "m-2",
        layout: "media-slide",
        mediaFile: "",
        mediaType: "none",
        mediaGuide: "툴 핵심 기능 화면 캡처 업로드 (권장 가로 비율)",
        tag: "01",
        headline: "핵심 기능 한 줄 요약",
        subline: "군더더기 없이 실제 화면으로 보여주고 건조하게 2줄만 적습니다.",
      },
      {
        id: "m-3",
        layout: "magazine-cta",
        mediaFile: "",
        mediaType: "none",
        tag: "LINK",
        headline: "써볼 사람만 저장해 두세요",
        highlightWord: "저장",
        subline: "공식 설치 링크는 댓글에 키워드 남기면 보내드립니다.",
        ctaKeyword: "링크",
      },
    ],
  };

  return saveMagazineDeck(deck);
}

export async function deleteMagazineDeck(deckId: string): Promise<void> {
  await fs.rm(getMagazineDir(deckId), { recursive: true, force: true });
}
