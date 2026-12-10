import fs from "node:fs/promises";
import path from "node:path";
import { assertSafeId, CONTENT_ROOT } from "@/lib/episodes";
import type { CardDeck, CardDeckSummary, CardTheme } from "@/types/cardnews";

export const CARD_NEWS_ROOT = path.join(CONTENT_ROOT, "card-news");

export async function ensureCardNewsDir(): Promise<void> {
  await fs.mkdir(CARD_NEWS_ROOT, { recursive: true });
}

export function getDeckDir(deckId: string): string {
  return path.join(CARD_NEWS_ROOT, assertSafeId(deckId));
}

export function getDeckJsonPath(deckId: string): string {
  return path.join(getDeckDir(deckId), "deck.json");
}

export async function listCardDecks(): Promise<CardDeckSummary[]> {
  await ensureCardNewsDir();
  const entries = await fs.readdir(CARD_NEWS_ROOT, { withFileTypes: true });
  const list: CardDeckSummary[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const jsonPath = path.join(CARD_NEWS_ROOT, entry.name, "deck.json");
    try {
      const raw = await fs.readFile(jsonPath, "utf-8");
      const deck = JSON.parse(raw) as CardDeck;
      list.push({
        id: deck.id,
        title: deck.title,
        theme: deck.theme,
        slideCount: deck.slides.length,
        updatedAt: deck.updatedAt,
      });
    } catch {
      // deck.json이 없는 폴더는 무시
    }
  }

  return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getCardDeck(deckId: string): Promise<CardDeck | null> {
  try {
    const raw = await fs.readFile(getDeckJsonPath(deckId), "utf-8");
    return JSON.parse(raw) as CardDeck;
  } catch {
    return null;
  }
}

export async function saveCardDeck(deck: CardDeck): Promise<CardDeck> {
  const safeId = assertSafeId(deck.id);
  const dir = getDeckDir(safeId);
  await fs.mkdir(dir, { recursive: true });

  const nextDeck: CardDeck = {
    ...deck,
    id: safeId,
    updatedAt: new Date().toISOString(),
  };

  await fs.writeFile(
    getDeckJsonPath(safeId),
    JSON.stringify(nextDeck, null, 2),
    "utf-8"
  );
  return nextDeck;
}

export async function createCardDeck(params: {
  id: string;
  title: string;
  theme?: CardTheme;
  accountHandle?: string;
}): Promise<CardDeck> {
  const safeId = assertSafeId(params.id);
  const existing = await getCardDeck(safeId);
  if (existing) {
    throw new Error(`이미 존재하는 카드뉴스 ID입니다: ${safeId}`);
  }

  const now = new Date().toISOString();
  const deck: CardDeck = {
    id: safeId,
    title: params.title,
    theme: params.theme ?? "dark-neon",
    accountHandle: params.accountHandle || "@dev.ai.lab",
    seriesName: "현직 개발자의 실전 AI · 자동화",
    instagramCaption: `${params.title}\n\n나중에 꺼내 쓰려면 저장해 두세요 📌\n\n#AI꿀팁 #업무자동화 #생산성툴 #직장인꿀팁 #프롬프트`,
    createdAt: now,
    updatedAt: now,
    slides: [
      {
        id: "c-1",
        layout: "cover",
        eyebrow: "AI 실무 치트키",
        headline: params.title,
        highlightWord: "",
        body: "현직 개발자가 직접 써보고 검증한 방법만 정리했습니다.",
      },
      {
        id: "c-2",
        layout: "cta",
        eyebrow: "SAVE & SHARE",
        headline: "나중에 또 보려면\n저장해 두세요 📌",
        highlightWord: "저장",
        body: "내일 출근해서 바로 써먹을 수 있는 실전 가이드입니다.",
        ctaKeyword: "정리",
        ctaSubtext: "댓글에 '정리'를 남기면 전체 프롬프트 모음을 보내드려요",
      },
    ],
  };

  return saveCardDeck(deck);
}

export async function deleteCardDeck(deckId: string): Promise<void> {
  await fs.rm(getDeckDir(deckId), { recursive: true, force: true });
}
