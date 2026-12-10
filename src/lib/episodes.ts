import fs from "node:fs/promises";
import path from "node:path";
import type { Episode, EpisodeSummary } from "@/types/studio";

export const CONTENT_ROOT = path.join(process.cwd(), "content");
export const SLIDE_TOON_ROOT = path.join(CONTENT_ROOT, "slide-toon");
export const CHARACTERS_ROOT = path.join(CONTENT_ROOT, "characters");

/** 경로 탈출(Path Traversal) 방지를 위해 안전한 ID인지 검증 */
export function assertSafeId(id: string): string {
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
    throw new Error(`유효하지 않은 ID 형식입니다: ${id}`);
  }
  return id;
}

/** 파일명이 안전한 단일 세그먼트인지 검증 */
export function assertSafeFileName(fileName: string): string {
  if (!/^[a-zA-Z0-9._-]+$/.test(fileName) || fileName.includes("..")) {
    throw new Error(`유효하지 않은 파일명입니다: ${fileName}`);
  }
  return fileName;
}

export async function ensureContentDirs(): Promise<void> {
  await fs.mkdir(SLIDE_TOON_ROOT, { recursive: true });
  await fs.mkdir(CHARACTERS_ROOT, { recursive: true });
}

export function getEpisodeDir(episodeId: string): string {
  return path.join(SLIDE_TOON_ROOT, assertSafeId(episodeId));
}

export function getEpisodeJsonPath(episodeId: string): string {
  return path.join(getEpisodeDir(episodeId), "episode.json");
}

export async function listEpisodes(): Promise<EpisodeSummary[]> {
  await ensureContentDirs();
  const entries = await fs.readdir(SLIDE_TOON_ROOT, { withFileTypes: true });
  const summaries: EpisodeSummary[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const jsonPath = path.join(SLIDE_TOON_ROOT, entry.name, "episode.json");
    try {
      const raw = await fs.readFile(jsonPath, "utf-8");
      const ep = JSON.parse(raw) as Episode;
      summaries.push({
        id: ep.id,
        title: ep.title,
        seriesType: ep.seriesType,
        partLabel: ep.partLabel,
        slideCount: ep.slides.length,
        thumbnailFile: ep.slides[0]?.imageFile,
        updatedAt: ep.updatedAt,
      });
    } catch {
      // episode.json이 없는 폴더는 건너뜀
    }
  }

  return summaries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getEpisode(episodeId: string): Promise<Episode | null> {
  try {
    const raw = await fs.readFile(getEpisodeJsonPath(episodeId), "utf-8");
    return JSON.parse(raw) as Episode;
  } catch {
    return null;
  }
}

export async function saveEpisode(episode: Episode): Promise<Episode> {
  const safeId = assertSafeId(episode.id);
  const dir = getEpisodeDir(safeId);
  await fs.mkdir(dir, { recursive: true });

  const nextEpisode: Episode = {
    ...episode,
    id: safeId,
    updatedAt: new Date().toISOString(),
  };

  await fs.writeFile(
    getEpisodeJsonPath(safeId),
    JSON.stringify(nextEpisode, null, 2),
    "utf-8"
  );
  return nextEpisode;
}

export async function createEpisode(params: {
  id: string;
  title: string;
  seriesType: "standalone" | "mini-series";
  partLabel?: string;
}): Promise<Episode> {
  const safeId = assertSafeId(params.id);
  const existing = await getEpisode(safeId);
  if (existing) {
    throw new Error(`이미 존재하는 에피소드 ID입니다: ${safeId}`);
  }

  const now = new Date().toISOString();
  const episode: Episode = {
    id: safeId,
    title: params.title,
    seriesType: params.seriesType,
    partLabel: params.partLabel,
    instagramCaption: `${params.title}\n\n#인스타툰 #직장인툰 #공감툰 #일상툰`,
    createdAt: now,
    updatedAt: now,
    slides: [
      {
        id: "slide-1",
        index: 1,
        imageFile: "",
        imagePrompt:
          "Hand-drawn crayon and pencil doodle on warm off-white sketchbook paper, minimalist cute white bear office worker character, no text, no speech bubbles",
        paperGrain: true,
        overlays: [
          {
            id: "ov-title-1",
            text: params.title,
            style: "title",
            tail: "none",
            x: 10,
            y: 7,
            width: 80,
            fontSize: 54,
            fontFamily: "gaegu",
            color: "#1f1d1a",
            bgColor: "transparent",
            rotation: -1,
          },
        ],
      },
    ],
  };

  return saveEpisode(episode);
}

export async function deleteEpisode(episodeId: string): Promise<void> {
  const dir = getEpisodeDir(episodeId);
  await fs.rm(dir, { recursive: true, force: true });
}
