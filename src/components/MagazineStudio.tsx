"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  FilePlus2,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  Plus,
  Save,
  Smartphone,
  Square,
  Trash2,
  Upload,
} from "lucide-react";
import {
  getDefaultSlideFontSizes,
  getMagazineBaseSize,
  MagazineCanvas,
} from "@/components/MagazineCanvas";
import type {
  MagazineAspect,
  MagazineDeck,
  MagazineDeckSummary,
  MagazineLayout,
  MagazineSlide,
  MagazineTheme,
} from "@/types/magazine";

const LAYOUT_LABELS: Record<MagazineLayout, string> = {
  "video-cover": "1번 어그로 영상/커버",
  "media-slide": "스크린샷 쇼케이스",
  "clean-compare": "3줄 팩트 비교표",
  "key-points": "핵심 인사이트 3포인트",
  "magazine-cta": "미니멀 댓글 CTA",
};

function createSlide(layout: MagazineLayout): MagazineSlide {
  const id = `m-${Date.now().toString().slice(-6)}`;
  if (layout === "video-cover") {
    return {
      id,
      layout,
      mediaFile: "",
      mediaType: "none",
      mediaGuide: "3~5초 툴 데모 영상(MP4) 또는 시선 끄는 결과물 이미지",
      tag: "NEW",
      headline: "어그로 1~2줄 제목",
      highlightWord: "어그로",
      subline: "짧은 보조 문구 한 줄 →",
    };
  }
  if (layout === "media-slide") {
    return {
      id,
      layout,
      mediaFile: "",
      mediaType: "none",
      mediaGuide: "실제 툴 화면 캡처(PNG/JPG) 또는 짧은 클립(MP4)",
      tag: "POINT",
      headline: "핵심 기능 한 줄",
      subline: "실제 화면을 보여주고 건조하게 2줄 이내로만 설명합니다.",
    };
  }
  if (layout === "clean-compare") {
    return {
      id,
      layout,
      mediaFile: "",
      mediaType: "none",
      tag: "VS",
      headline: "기존 툴이랑 뭐가 다른가",
      highlightWord: "뭐가 다른가",
      leftHeader: "기존 유료 툴",
      rightHeader: "신규 무료 툴",
      compareRows: [
        { label: "워터마크", left: "무료 시 강제 삽입", right: "없음 (무료)" },
        { label: "해상도", left: "720p 제한", right: "1080p 로컬 출력" },
        { label: "핵심 기능", left: "Pro 구독 필요", right: "자동 처리 무료" },
      ],
    };
  }
  if (layout === "key-points") {
    return {
      id,
      layout,
      mediaFile: "",
      mediaType: "none",
      tag: "INSIGHT",
      headline: "이 뉴스가 중요한\n진짜 이유 3가지",
      highlightWord: "진짜 이유",
      points: [
        { title: "포인트 1", desc: "핵심 변화 한 줄 설명" },
        { title: "포인트 2", desc: "핵심 변화 한 줄 설명" },
        { title: "포인트 3", desc: "핵심 변화 한 줄 설명" },
      ],
    };
  }
  return {
    id,
    layout: "magazine-cta",
    mediaFile: "",
    mediaType: "none",
    tag: "LINK",
    headline: "써볼 사람만 저장해 두세요",
    highlightWord: "저장",
    subline: "아직 국내엔 거의 안 알려진 툴입니다. 설치 링크 바로 보내드립니다.",
    ctaKeyword: "링크",
  };
}

export function MagazineStudio() {
  const [decks, setDecks] = useState<MagazineDeckSummary[]>([]);
  const [deck, setDeck] = useState<MagazineDeck | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [rightTab, setRightTab] = useState<"slide" | "meta">("slide");

  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [showGridGuide, setShowGridGuide] = useState(true);

  // 오프스크린 고해상도 PNG(또는 영상 합성용 투명 자막 오버레이 PNG) 추출용
  const [exportTask, setExportTask] = useState<{
    idx: number;
    overlayOnly: boolean;
  } | null>(null);
  const exportRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const loadDeck = useCallback(async (id: string) => {
    const res = await fetch(`/api/magazine/${encodeURIComponent(id)}`);
    if (!res.ok) return;
    const data = (await res.json()) as { deck: MagazineDeck };
    setDeck(data.deck);
    setSelectedIdx(0);
    setIsDirty(false);
  }, []);

  const refreshDecks = useCallback(
    async (selectId?: string) => {
      const res = await fetch("/api/magazine");
      if (!res.ok) return;
      const data = (await res.json()) as { decks: MagazineDeckSummary[] };
      setDecks(data.decks);
      const target = selectId ?? data.decks[0]?.id;
      if (target) await loadDeck(target);
    },
    [loadDeck]
  );

  useEffect(() => {
    refreshDecks();
  }, [refreshDecks]);

  const currentSlide = deck?.slides[selectedIdx];

  const updateDeck = (updater: (prev: MagazineDeck) => MagazineDeck) => {
    setDeck((prev) => {
      if (!prev) return prev;
      setIsDirty(true);
      return updater(prev);
    });
  };

  const updateSlide = (patch: Partial<MagazineSlide>) => {
    updateDeck((prev) => ({
      ...prev,
      slides: prev.slides.map((s, i) =>
        i === selectedIdx ? { ...s, ...patch } : s
      ),
    }));
  };

  const handleSave = async () => {
    if (!deck) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/magazine/${encodeURIComponent(deck.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deck),
      });
      if (!res.ok) throw new Error("저장 실패");
      const data = (await res.json()) as { deck: MagazineDeck };
      setDeck(data.deck);
      setIsDirty(false);
      const listRes = await fetch("/api/magazine");
      if (listRes.ok) {
        const listData = (await listRes.json()) as {
          decks: MagazineDeckSummary[];
        };
        setDecks(listData.decks);
      }
      showToast("매거진 게시물을 저장했습니다.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "저장 오류");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/magazine", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle.trim() || "새 AI 매거진 게시물",
      }),
    });
    if (!res.ok) {
      showToast("게시물 생성 실패");
      return;
    }
    const data = (await res.json()) as { deck: MagazineDeck };
    setShowNewForm(false);
    setNewTitle("");
    await refreshDecks(data.deck.id);
    showToast(`'${data.deck.title}' 게시물을 만들었습니다.`);
  };

  const handleAddSlide = (layout: MagazineLayout) => {
    if (!deck) return;
    const next = createSlide(layout);
    updateDeck((prev) => ({ ...prev, slides: [...prev.slides, next] }));
    setSelectedIdx(deck.slides.length);
  };

  const handleDeleteSlide = (idx: number) => {
    if (!deck || deck.slides.length <= 1) {
      showToast("최소 1장은 남아 있어야 합니다.");
      return;
    }
    updateDeck((prev) => ({
      ...prev,
      slides: prev.slides.filter((_, i) => i !== idx),
    }));
    setSelectedIdx(Math.max(0, idx - 1));
  };

  const handleMoveSlide = (idx: number, delta: -1 | 1) => {
    if (!deck) return;
    const target = idx + delta;
    if (target < 0 || target >= deck.slides.length) return;
    updateDeck((prev) => {
      const next = [...prev.slides];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return { ...prev, slides: next };
    });
    setSelectedIdx(target);
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !deck || !currentSlide) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("deckId", deck.id);
      formData.append("slideId", currentSlide.id);
      formData.append("file", file);

      const res = await fetch("/api/magazine/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        fileName?: string;
        mediaType?: "image" | "video";
        error?: string;
      };
      if (!res.ok || !data.fileName || !data.mediaType) {
        throw new Error(data.error || "미디어 업로드 실패");
      }

      updateSlide({
        mediaFile: data.fileName,
        mediaType: data.mediaType,
      });
      showToast(
        data.mediaType === "video"
          ? "데모 영상(MP4)을 첨부했습니다! 캔버스에서 실시간 미리보기를 확인하세요."
          : "스크린샷 이미지를 첨부했습니다."
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "업로드 오류");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const captureSlidePng = async (
    idx: number,
    overlayOnly: boolean
  ): Promise<string> => {
    if (!deck) throw new Error("덱 없음");
    const base = getMagazineBaseSize(deck.aspect);
    setExportTask({ idx, overlayOnly });
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    await new Promise((r) => setTimeout(r, 170));
    if (document.fonts) await document.fonts.ready;

    const node = exportRef.current;
    if (!node) throw new Error("Export 캔버스 없음");

    const imgs = Array.from(node.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((res) => {
              img.onload = () => res();
              img.onerror = () => res();
            })
      )
    );

    return toPng(node, {
      width: base.width,
      height: base.height,
      pixelRatio: 1,
      cacheBust: true,
    });
  };

  const handleExportVideoMp4 = async () => {
    if (!deck || !currentSlide || currentSlide.mediaType !== "video" || !currentSlide.mediaFile) {
      showToast("먼저 이 카드에 MP4 데모 영상을 업로드해 주세요.");
      return;
    }
    setIsExporting(true);
    try {
      setExportProgress("자막 오버레이 생성 중...");
      const overlayPngDataUrl = await captureSlidePng(selectedIdx, true);

      setExportProgress("FFmpeg로 MP4 영상 합성 중...");
      const res = await fetch("/api/magazine/render-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deckId: deck.id,
          mediaFile: currentSlide.mediaFile,
          aspect: deck.aspect,
          overlayPngDataUrl,
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errData.error || "MP4 합성에 실패했습니다.");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const ratioTag = deck.aspect === "9:16" ? "9x16_reels" : "4x5_cover";
      link.download = `${deck.id}_slide_${String(selectedIdx + 1).padStart(2, "0")}_${ratioTag}.mp4`;
      link.click();
      URL.revokeObjectURL(url);

      showToast(
        `완성된 어그로 영상 MP4(${deck.aspect})를 다운로드했습니다!`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "MP4 Export 오류");
    } finally {
      setExportTask(null);
      setExportProgress("");
      setIsExporting(false);
    }
  };

  const handleExportPng = async (
    mode: "current" | "all-images" | "overlay-only"
  ) => {
    if (!deck) return;
    setIsExporting(true);
    try {
      if (mode === "overlay-only") {
        setExportProgress("투명 자막 오버레이 PNG 추출 중...");
        const dataUrl = await captureSlidePng(selectedIdx, true);
        const link = document.createElement("a");
        link.download = `${deck.id}_slide_${String(selectedIdx + 1).padStart(2, "0")}_overlay.png`;
        link.href = dataUrl;
        link.click();
        showToast("영상 위에 얹을 투명 자막 오버레이 PNG를 저장했습니다.");
        return;
      }

      const targets =
        mode === "current"
          ? [selectedIdx]
          : deck.slides
              .map((s, idx) => ({ s, idx }))
              .filter(({ s }) => s.mediaType !== "video")
              .map(({ idx }) => idx);

      for (let i = 0; i < targets.length; i++) {
        const idx = targets[i];
        setExportProgress(`${i + 1} / ${targets.length}장 추출 중...`);
        const dataUrl = await captureSlidePng(idx, false);
        const link = document.createElement("a");
        link.download = `${deck.id}_slide_${String(idx + 1).padStart(2, "0")}.png`;
        link.href = dataUrl;
        link.click();
        if (targets.length > 1) {
          await new Promise((r) => setTimeout(r, 240));
        }
      }

      const videoCount = deck.slides.filter((s) => s.mediaType === "video").length;
      showToast(
        mode === "all-images" && videoCount > 0
          ? `이미지 카드 ${targets.length}장 추출 완료! (영상 카드 ${videoCount}장은 FFmpeg 연결 후 MP4로 내보낼 수 있습니다)`
          : `${targets.length}장 고해상도 PNG를 추출했습니다!`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "PNG 추출 오류");
    } finally {
      setExportTask(null);
      setExportProgress("");
      setIsExporting(false);
    }
  };

  const exportSlide =
    deck && exportTask ? deck.slides[exportTask.idx] : null;
  const previewWidth = deck?.aspect === "9:16" ? 340 : 440;

  return (
    <div className="relative grid flex-1 grid-cols-1 lg:grid-cols-[270px_1fr_360px]">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-yellow-300/40 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-yellow-200 shadow-2xl">
          {toast}
        </div>
      )}

      {/* 좌측 패널: 매거진 덱 목록 & 슬라이드 스트립 */}
      <aside className="flex flex-col border-r border-zinc-800 bg-zinc-900/40">
        <div className="border-b border-zinc-800 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              매거진 피드 ({decks.length})
            </span>
            <button
              type="button"
              onClick={() => setShowNewForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[11px] font-medium text-zinc-200 hover:bg-zinc-700"
            >
              <FilePlus2 className="h-3 w-3" />새 글
            </button>
          </div>

          {showNewForm && (
            <form
              onSubmit={handleCreateDeck}
              className="mt-3 space-y-2 rounded-lg border border-zinc-700 bg-zinc-950 p-3"
            >
              <input
                type="text"
                placeholder="첫 장 어그로 한 줄 (예: 캡컷 결제 취소함)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-yellow-300"
              />
              <button
                type="submit"
                className="w-full rounded-md bg-yellow-300 py-1.5 text-xs font-bold text-zinc-950 hover:bg-yellow-200"
              >
                만들기
              </button>
            </form>
          )}

          <div className="mt-3 max-h-40 space-y-1.5 overflow-y-auto pr-1">
            {decks.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => loadDeck(d.id)}
                className={`w-full rounded-lg border px-3 py-2 text-left transition ${
                  deck?.id === d.id
                    ? "border-yellow-300/60 bg-yellow-300/10"
                    : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-zinc-100">
                    {d.title}
                  </span>
                  <span className="shrink-0 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-300">
                    {d.slideCount}장
                  </span>
                </div>
                <div className="mt-1 text-[10px] text-zinc-400">
                  {d.id} · {d.aspect}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 슬라이드 목록 */}
        {deck && (
          <div className="flex flex-1 flex-col p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                슬라이드 ({deck.slides.length}장)
              </span>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-1">
              {(Object.keys(LAYOUT_LABELS) as MagazineLayout[]).map((layout) => (
                <button
                  key={layout}
                  type="button"
                  onClick={() => handleAddSlide(layout)}
                  className="inline-flex items-center justify-center gap-0.5 rounded border border-zinc-800 bg-zinc-950 px-1.5 py-1 text-[10px] text-zinc-300 hover:border-yellow-300/50 hover:text-yellow-200"
                >
                  <Plus className="h-2.5 w-2.5" />
                  {LAYOUT_LABELS[layout].split(" ").slice(0, 2).join(" ")}
                </button>
              ))}
            </div>

            <div className="space-y-1.5 overflow-y-auto pr-1">
              {deck.slides.map((s, idx) => (
                <div
                  key={s.id}
                  onClick={() => setSelectedIdx(idx)}
                  className={`group flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 transition ${
                    idx === selectedIdx
                      ? "border-yellow-300 bg-yellow-300/10"
                      : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-300">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      {s.mediaType === "video" ? (
                        <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-bold text-rose-300">
                          <Film className="h-2.5 w-2.5" />
                          MP4
                        </span>
                      ) : s.mediaType === "image" ? (
                        <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                          <ImageIcon className="h-2.5 w-2.5" />
                          IMG
                        </span>
                      ) : null}
                      <span className="truncate text-[10px] text-zinc-400">
                        {LAYOUT_LABELS[s.layout]}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-xs font-medium text-zinc-200">
                      {s.headline.replace(/\n/g, " ")}
                    </div>
                  </div>

                  <div
                    className="flex flex-col gap-0.5 opacity-60 group-hover:opacity-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => handleMoveSlide(idx, -1)}
                      className="rounded p-0.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveSlide(idx, 1)}
                      className="rounded p-0.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSlide(idx)}
                      className="rounded p-0.5 text-zinc-500 hover:bg-red-500/20 hover:text-red-400"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* 중앙: 비율/테마 스위처 + 풀블리드 매거진 캔버스 */}
      <section className="flex flex-col items-center gap-4 overflow-y-auto bg-zinc-950 p-6">
        {deck && currentSlide ? (
          <>
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-2">
              {/* 4:5 vs 9:16 비율 스위처 */}
              <div className="flex rounded-lg border border-zinc-700 bg-zinc-950 p-0.5 text-xs">
                {(["4:5", "9:16"] as MagazineAspect[]).map((asp) => (
                  <button
                    key={asp}
                    type="button"
                    onClick={() =>
                      updateDeck((prev) => ({ ...prev, aspect: asp }))
                    }
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
                      deck.aspect === asp
                        ? "bg-yellow-300 text-zinc-950"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {asp === "4:5" ? (
                      <Square className="h-3 w-3" />
                    ) : (
                      <Smartphone className="h-3 w-3" />
                    )}
                    {asp === "4:5" ? "4:5 캐러셀" : "9:16 릴스"}
                  </button>
                ))}
              </div>

              {/* 테마 스위처 */}
              <div className="flex rounded-lg border border-zinc-700 bg-zinc-950 p-0.5 text-xs">
                {(
                  [
                    { key: "obsidian", label: "다크" },
                    { key: "paper", label: "라이트" },
                  ] as Array<{ key: MagazineTheme; label: string }>
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      updateDeck((prev) => ({ ...prev, theme: item.key }))
                    }
                    className={`rounded-md px-2.5 py-1 font-medium transition ${
                      deck.theme === item.key
                        ? "bg-zinc-200 text-zinc-950"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mx-0.5 h-4 w-px bg-zinc-700" />

              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isDirty
                    ? "bg-amber-400 text-zinc-950 hover:bg-amber-300"
                    : "border border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
                }`}
              >
                {isSaving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                {isDirty ? "저장" : "저장됨"}
              </button>

              {currentSlide.mediaType === "video" ? (
                <>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={handleExportVideoMp4}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-400 disabled:opacity-50"
                  >
                    {isExporting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        {exportProgress || "합성 중..."}
                      </>
                    ) : (
                      <>
                        <Film className="h-3.5 w-3.5" />
                        완성 MP4 영상 Export ({deck.aspect})
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => handleExportPng("overlay-only")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 disabled:opacity-50"
                  >
                    자막 PNG만
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => handleExportPng("current")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  현재 장 PNG
                </button>
              )}

              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleExportPng("all-images")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-yellow-300 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-yellow-200 disabled:opacity-50"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {exportProgress || "추출 중..."}
                  </>
                ) : (
                  <>
                    <Layers className="h-3.5 w-3.5" />
                    이미지 카드 일괄 PNG
                  </>
                )}
              </button>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-2">
              <MagazineCanvas
                deckId={deck.id}
                slide={currentSlide}
                theme={deck.theme}
                aspect={deck.aspect}
                brandName={deck.brandName}
                accountHandle={deck.accountHandle}
                slideNumber={selectedIdx + 1}
                totalSlides={deck.slides.length}
                renderWidth={previewWidth}
                showGridGuide={showGridGuide}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-zinc-500">
              <span>
                {deck.aspect === "4:5"
                  ? "캐러셀 규격: 1080 × 1350px (좌우 96px 안전 여백 적용)"
                  : "릴스/쇼츠 규격: 1080 × 1920px (상·하단 안전영역 적용)"}
              </span>
              {deck.aspect === "4:5" && currentSlide.layout === "video-cover" && (
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-rose-300/90">
                  <input
                    type="checkbox"
                    checked={showGridGuide}
                    onChange={(e) => setShowGridGuide(e.target.checked)}
                    className="accent-rose-400"
                  />
                  3:4 프로필 크롭선 표시 (Export 미포함)
                </label>
              )}
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-500">
            좌측에서 게시물을 선택하거나 새 글을 만들어 주세요.
          </div>
        )}
      </section>

      {/* 우측 인스펙터 */}
      <aside className="flex flex-col border-l border-zinc-800 bg-zinc-900/40">
        <div className="grid grid-cols-2 border-b border-zinc-800 text-xs font-medium">
          <button
            type="button"
            onClick={() => setRightTab("slide")}
            className={`py-3 transition ${
              rightTab === "slide"
                ? "border-b-2 border-yellow-300 text-yellow-200"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            현재 카드 &amp; 영상/캡처
          </button>
          <button
            type="button"
            onClick={() => setRightTab("meta")}
            className={`py-3 transition ${
              rightTab === "meta"
                ? "border-b-2 border-yellow-300 text-yellow-200"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            브랜드 &amp; 캡션
          </button>
        </div>

        {deck && currentSlide && (
          <div className="flex-1 space-y-3.5 overflow-y-auto p-4 text-xs">
            {rightTab === "slide" ? (
              <>
                {/* 미디어 업로드 박스 (video-cover & media-slide 핵심) */}
                {(currentSlide.layout === "video-cover" ||
                  currentSlide.layout === "media-slide") && (
                  <div className="space-y-2 rounded-xl border border-zinc-700 bg-zinc-950 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-zinc-200">
                        실제 영상(MP4) / 화면 캡처
                      </span>
                      {currentSlide.mediaFile && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSlide({ mediaFile: "", mediaType: "none" })
                          }
                          className="text-[11px] text-zinc-400 hover:text-red-400"
                        >
                          제거
                        </button>
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,image/png,image/jpeg,image/webp"
                      onChange={handleMediaUpload}
                      className="hidden"
                    />

                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-zinc-800 py-2 text-xs font-semibold text-zinc-100 hover:bg-zinc-700 disabled:opacity-50"
                    >
                      {isUploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5 text-yellow-300" />
                      )}
                      {currentSlide.mediaFile
                        ? "다른 영상 / 캡처로 교체"
                        : "MP4 데모 영상 또는 PNG/JPG 업로드"}
                    </button>

                    {currentSlide.mediaFile ? (
                      <div className="truncate text-[10px] text-emerald-400">
                        첨부됨 ({currentSlide.mediaType.toUpperCase()}):{" "}
                        {currentSlide.mediaFile}
                      </div>
                    ) : (
                      currentSlide.mediaGuide && (
                        <p className="text-[11px] leading-relaxed text-zinc-400">
                          추천 소스: {currentSlide.mediaGuide}
                        </p>
                      )
                    )}
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">
                    레이아웃
                  </label>
                  <select
                    value={currentSlide.layout}
                    onChange={(e) =>
                      updateSlide({
                        layout: e.target.value as MagazineLayout,
                      })
                    }
                    className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-zinc-100"
                  >
                    {(Object.keys(LAYOUT_LABELS) as MagazineLayout[]).map(
                      (k) => (
                        <option key={k} value={k}>
                          {LAYOUT_LABELS[k]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">
                    상단 짧은 태그 (선택)
                  </label>
                  <input
                    type="text"
                    value={currentSlide.tag || ""}
                    onChange={(e) => updateSlide({ tag: e.target.value })}
                    className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-zinc-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">
                    메인 어그로 / 한 줄 제목 (2줄 이내 권장)
                  </label>
                  <textarea
                    rows={2}
                    value={currentSlide.headline}
                    onChange={(e) => updateSlide({ headline: e.target.value })}
                    className="w-full rounded-md border border-zinc-700 bg-zinc-950 p-2 text-zinc-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">
                    강조 단어 (노랑/포인트 컬러 적용)
                  </label>
                  <input
                    type="text"
                    value={currentSlide.highlightWord || ""}
                    onChange={(e) =>
                      updateSlide({ highlightWord: e.target.value })
                    }
                    className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-zinc-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">
                    하단 건조한 설명 (1~2줄 권장)
                  </label>
                  <textarea
                    rows={3}
                    value={currentSlide.subline || ""}
                    onChange={(e) => updateSlide({ subline: e.target.value })}
                    className="w-full rounded-md border border-zinc-700 bg-zinc-950 p-2 text-zinc-100"
                  />
                </div>

                {/* 카드별 제목 / 설명 글자 크기 직접 조절 슬라이더 */}
                {(() => {
                  const defaults = getDefaultSlideFontSizes(
                    currentSlide.layout,
                    deck.aspect
                  );
                  const curHeadline =
                    currentSlide.headlineSize ?? defaults.headline;
                  const curSubline =
                    currentSlide.sublineSize ?? defaults.subline;
                  const hasCustom =
                    currentSlide.headlineSize !== undefined ||
                    currentSlide.sublineSize !== undefined;
                  return (
                    <div className="space-y-2.5 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-zinc-300">
                          글자 크기 직접 조절 (1080px 기준)
                        </span>
                        {hasCustom && (
                          <button
                            type="button"
                            onClick={() =>
                              updateSlide({
                                headlineSize: undefined,
                                sublineSize: undefined,
                              })
                            }
                            className="text-[10px] text-yellow-300 hover:underline"
                          >
                            기본값 복원
                          </button>
                        )}
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between text-[11px]">
                          <span className="text-zinc-400">제목 크기</span>
                          <span className="font-mono text-zinc-200">
                            {curHeadline}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min={36}
                          max={120}
                          step={2}
                          value={curHeadline}
                          onChange={(e) =>
                            updateSlide({
                              headlineSize: Number(e.target.value),
                            })
                          }
                          className="w-full accent-yellow-300"
                        />
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between text-[11px]">
                          <span className="text-zinc-400">설명 크기</span>
                          <span className="font-mono text-zinc-200">
                            {curSubline}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={56}
                          step={1}
                          value={curSubline}
                          onChange={(e) =>
                            updateSlide({
                              sublineSize: Number(e.target.value),
                            })
                          }
                          className="w-full accent-yellow-300"
                        />
                      </div>
                    </div>
                  );
                })()}

                {/* clean-compare 전용 */}
                {currentSlide.layout === "clean-compare" && (
                  <div className="space-y-2.5 border-t border-zinc-800 pt-3">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="좌측(기존 툴)"
                        value={currentSlide.leftHeader || ""}
                        onChange={(e) =>
                          updateSlide({ leftHeader: e.target.value })
                        }
                        className="rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-zinc-100"
                      />
                      <input
                        type="text"
                        placeholder="우측(신규 툴)"
                        value={currentSlide.rightHeader || ""}
                        onChange={(e) =>
                          updateSlide({ rightHeader: e.target.value })
                        }
                        className="rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-yellow-200"
                      />
                    </div>
                    {(currentSlide.compareRows ?? []).map((row, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-3 gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 p-2"
                      >
                        <input
                          type="text"
                          value={row.label}
                          onChange={(e) =>
                            updateSlide({
                              compareRows: (currentSlide.compareRows ?? []).map(
                                (r, i) =>
                                  i === idx
                                    ? { ...r, label: e.target.value }
                                    : r
                              ),
                            })
                          }
                          className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-1 text-[11px]"
                        />
                        <input
                          type="text"
                          value={row.left}
                          onChange={(e) =>
                            updateSlide({
                              compareRows: (currentSlide.compareRows ?? []).map(
                                (r, i) =>
                                  i === idx ? { ...r, left: e.target.value } : r
                              ),
                            })
                          }
                          className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-1 text-[11px] text-zinc-400"
                        />
                        <input
                          type="text"
                          value={row.right}
                          onChange={(e) =>
                            updateSlide({
                              compareRows: (currentSlide.compareRows ?? []).map(
                                (r, i) =>
                                  i === idx
                                    ? { ...r, right: e.target.value }
                                    : r
                              ),
                            })
                          }
                          className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-1 text-[11px] font-semibold text-zinc-100"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* key-points 전용 */}
                {currentSlide.layout === "key-points" && (
                  <div className="space-y-2.5 border-t border-zinc-800 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-zinc-300">
                        핵심 포인트 리스트
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSlide({
                            points: [
                              ...(currentSlide.points ?? []),
                              { title: "새 포인트", desc: "설명을 입력하세요" },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-0.5 rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-200 hover:bg-zinc-700"
                      >
                        <Plus className="h-3 w-3" />
                        추가
                      </button>
                    </div>
                    {(currentSlide.points ?? []).map((pt, idx) => (
                      <div
                        key={idx}
                        className="space-y-1.5 rounded-lg border border-zinc-800 bg-zinc-950 p-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-yellow-300">
                            0{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateSlide({
                                points: (currentSlide.points ?? []).filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="text-zinc-500 hover:text-red-400"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={pt.title}
                          onChange={(e) =>
                            updateSlide({
                              points: (currentSlide.points ?? []).map((p, i) =>
                                i === idx ? { ...p, title: e.target.value } : p
                              ),
                            })
                          }
                          className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs font-semibold text-zinc-100"
                        />
                        <textarea
                          rows={2}
                          value={pt.desc}
                          onChange={(e) =>
                            updateSlide({
                              points: (currentSlide.points ?? []).map((p, i) =>
                                i === idx ? { ...p, desc: e.target.value } : p
                              ),
                            })
                          }
                          className="w-full rounded border border-zinc-700 bg-zinc-900 p-1.5 text-xs text-zinc-200"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* magazine-cta 전용 */}
                {currentSlide.layout === "magazine-cta" && (
                  <div className="border-t border-zinc-800 pt-3">
                    <label className="mb-1 block text-[11px] text-zinc-400">
                      댓글 키워드 (1단어)
                    </label>
                    <input
                      type="text"
                      value={currentSlide.ctaKeyword || ""}
                      onChange={(e) =>
                        updateSlide({ ctaKeyword: e.target.value })
                      }
                      className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-zinc-100"
                    />
                  </div>
                )}
              </>
            ) : (
              /* 브랜드 & 캡션 탭 */
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">
                    매거진 브랜드명 (상단 좌측)
                  </label>
                  <input
                    type="text"
                    value={deck.brandName}
                    onChange={(e) =>
                      updateDeck((prev) => ({
                        ...prev,
                        brandName: e.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-zinc-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">
                    인스타 계정 핸들
                  </label>
                  <input
                    type="text"
                    value={deck.accountHandle}
                    onChange={(e) =>
                      updateDeck((prev) => ({
                        ...prev,
                        accountHandle: e.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-zinc-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">
                    소개할 툴 공식 URL (DM 발송용 메모)
                  </label>
                  <input
                    type="text"
                    value={deck.sourceUrl || ""}
                    onChange={(e) =>
                      updateDeck((prev) => ({
                        ...prev,
                        sourceUrl: e.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-zinc-100"
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-[11px] text-zinc-400">
                      인스타 캡션 &amp; 해시태그
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(
                          deck.instagramCaption
                        );
                        setCopiedCaption(true);
                        window.setTimeout(() => setCopiedCaption(false), 1500);
                        showToast("캡션을 복사했습니다.");
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-yellow-300 hover:underline"
                    >
                      {copiedCaption ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      복사
                    </button>
                  </div>
                  <textarea
                    rows={10}
                    value={deck.instagramCaption}
                    onChange={(e) =>
                      updateDeck((prev) => ({
                        ...prev,
                        instagramCaption: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-2.5 text-xs leading-relaxed text-zinc-100"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* 오프스크린 고해상도 PNG / 투명 오버레이 PNG Export 전용 */}
      {deck && exportSlide && exportTask && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: "-99999px",
            top: 0,
            pointerEvents: "none",
          }}
        >
          <MagazineCanvas
            ref={exportRef}
            deckId={deck.id}
            slide={exportSlide}
            theme={deck.theme}
            aspect={deck.aspect}
            brandName={deck.brandName}
            accountHandle={deck.accountHandle}
            slideNumber={exportTask.idx + 1}
            totalSlides={deck.slides.length}
            renderWidth={getMagazineBaseSize(deck.aspect).width}
            overlayOnly={exportTask.overlayOnly}
          />
        </div>
      )}
    </div>
  );
}
