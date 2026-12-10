"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Clapperboard,
  Copy,
  Download,
  FilePlus2,
  ImagePlus,
  Layers,
  Loader2,
  MessageCircle,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Type,
  Upload,
} from "lucide-react";
import {
  CANVAS_BASE_HEIGHT,
  CANVAS_BASE_WIDTH,
  SlideCanvas,
} from "@/components/SlideCanvas";
import { ClayReelsPlaceholder } from "@/components/ClayReelsPlaceholder";
import { CardNewsStudio } from "@/components/CardNewsStudio";
import { MagazineStudio } from "@/components/MagazineStudio";
import type {
  BubbleStyle,
  BubbleTail,
  Episode,
  EpisodeSummary,
  FontOption,
  SlideCut,
  StudioStatus,
  TextOverlay,
} from "@/types/studio";

type MainTab = "magazine" | "card-news" | "clay-reels" | "slide-toon";
type InspectorTab = "overlay" | "image" | "caption";

const OVERLAY_PRESETS: Record<
  BubbleStyle,
  { label: string; sample: string; defaults: Partial<TextOverlay> }
> = {
  speech: {
    label: "말풍선",
    sample: "오늘도 퇴근은\n글렀구나...",
    defaults: {
      style: "speech",
      tail: "bottom-left",
      x: 12,
      y: 10,
      width: 56,
      fontSize: 42,
      fontFamily: "gaegu",
      color: "#1c1917",
      bgColor: "#ffffff",
      rotation: -1,
    },
  },
  thought: {
    label: "속마음",
    sample: "(제발 아무도\n말 걸지 마라...)",
    defaults: {
      style: "thought",
      tail: "bottom-right",
      x: 30,
      y: 12,
      width: 58,
      fontSize: 40,
      fontFamily: "hi-melody",
      color: "#292524",
      bgColor: "#faf8f3",
      rotation: 1,
    },
  },
  narration: {
    label: "내레이션",
    sample: "월요일 오전 9시 01분.\n이미 집 가고 싶다.",
    defaults: {
      style: "narration",
      tail: "none",
      x: 10,
      y: 8,
      width: 80,
      fontSize: 40,
      fontFamily: "gaegu",
      color: "#1c1917",
      bgColor: "#fffbeb",
      rotation: 0,
    },
  },
  title: {
    label: "1컷 제목",
    sample: "직장인 생존일기",
    defaults: {
      style: "title",
      tail: "none",
      x: 8,
      y: 7,
      width: 84,
      fontSize: 64,
      fontFamily: "gaegu",
      color: "#1c1917",
      bgColor: "#fde68a",
      rotation: -1.5,
    },
  },
  cliffhanger: {
    label: "다음 화 예고",
    sample: "다음 화에 계속... →\n(팔로우하고 결말 보기)",
    defaults: {
      style: "cliffhanger",
      tail: "none",
      x: 14,
      y: 78,
      width: 72,
      fontSize: 36,
      fontFamily: "gaegu",
      color: "#fef3c7",
      bgColor: "#1c1917",
      rotation: 0,
    },
  },
};

export function ContentStudio() {
  const [activeTab, setActiveTab] = useState<MainTab>("magazine");
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("overlay");

  const [status, setStatus] = useState<StudioStatus>({
    hasGeminiApiKey: false,
    nanoBananaModel: "gemini-nano-banana-3",
  });
  const [episodes, setEpisodes] = useState<EpisodeSummary[]>([]);
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(0);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(
    null
  );
  const [showPageBadge, setShowPageBadge] = useState(true);

  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  // 새 에피소드 생성 폼 상태
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSeriesType, setNewSeriesType] = useState<
    "standalone" | "mini-series"
  >("standalone");
  const [newPartLabel, setNewPartLabel] = useState("1/3화");

  // 오프스크린 고해상도(1080×1350) Export 대상 슬라이드
  const [exportTargetIndex, setExportTargetIndex] = useState<number | null>(
    null
  );
  const exportNodeRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const fetchEpisodeDetail = useCallback(
    async (id: string) => {
      const res = await fetch(`/api/episodes/${encodeURIComponent(id)}`);
      if (!res.ok) return;
      const data = (await res.json()) as { episode: Episode };
      setEpisode(data.episode);
      setSelectedSlideIdx(0);
      setSelectedOverlayId(data.episode.slides[0]?.overlays[0]?.id ?? null);
      setIsDirty(false);
    },
    []
  );

  const refreshEpisodes = useCallback(
    async (selectId?: string) => {
      const res = await fetch("/api/episodes");
      if (!res.ok) return;
      const data = (await res.json()) as { episodes: EpisodeSummary[] };
      setEpisodes(data.episodes);
      const targetId = selectId ?? data.episodes[0]?.id;
      if (targetId) {
        await fetchEpisodeDetail(targetId);
      }
    },
    [fetchEpisodeDetail]
  );

  useEffect(() => {
    fetch("/api/status")
      .then((res) => res.json())
      .then((data: StudioStatus) => setStatus(data))
      .catch(() => undefined);

    refreshEpisodes();
  }, [refreshEpisodes]);

  const currentSlide: SlideCut | undefined = episode?.slides[selectedSlideIdx];
  const selectedOverlay: TextOverlay | undefined = currentSlide?.overlays.find(
    (ov) => ov.id === selectedOverlayId
  );

  const updateEpisode = (updater: (prev: Episode) => Episode) => {
    setEpisode((prev) => {
      if (!prev) return prev;
      setIsDirty(true);
      return updater(prev);
    });
  };

  const updateCurrentSlide = (updater: (slide: SlideCut) => SlideCut) => {
    updateEpisode((prev) => ({
      ...prev,
      slides: prev.slides.map((s, idx) =>
        idx === selectedSlideIdx ? updater(s) : s
      ),
    }));
  };

  const handleSave = async () => {
    if (!episode) return;
    setIsSaving(true);
    try {
      const res = await fetch(
        `/api/episodes/${encodeURIComponent(episode.id)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(episode),
        }
      );
      if (!res.ok) throw new Error("저장에 실패했습니다.");
      const data = (await res.json()) as { episode: Episode };
      setEpisode(data.episode);
      setIsDirty(false);
      // 좌측 목록 메타데이터 갱신
      const listRes = await fetch("/api/episodes");
      if (listRes.ok) {
        const listData = (await listRes.json()) as {
          episodes: EpisodeSummary[];
        };
        setEpisodes(listData.episodes);
      }
      showToast("에피소드를 로컬 폴더에 저장했습니다.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "저장 오류");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateEpisode = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim() || "새 슬라이드툰";
    const res = await fetch("/api/episodes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        seriesType: newSeriesType,
        partLabel: newSeriesType === "mini-series" ? newPartLabel : undefined,
      }),
    });
    if (!res.ok) {
      showToast("에피소드 생성에 실패했습니다.");
      return;
    }
    const data = (await res.json()) as { episode: Episode };
    setShowNewForm(false);
    setNewTitle("");
    await refreshEpisodes(data.episode.id);
    showToast(`'${data.episode.title}' 에피소드를 만들었습니다.`);
  };

  const handleAddSlide = () => {
    if (!episode) return;
    const nextIdx = episode.slides.length + 1;
    const newSlide: SlideCut = {
      id: `slide-${Date.now().toString().slice(-5)}`,
      index: nextIdx,
      imageFile: "",
      imagePrompt:
        "Hand-drawn crayon and pencil doodle on warm off-white sketchbook paper, cute tired white bear office worker, no text, no speech bubbles",
      paperGrain: true,
      overlays: [],
    };
    updateEpisode((prev) => ({
      ...prev,
      slides: [...prev.slides, newSlide],
    }));
    setSelectedSlideIdx(episode.slides.length);
    setSelectedOverlayId(null);
  };

  const handleDeleteSlide = (idx: number) => {
    if (!episode || episode.slides.length <= 1) {
      showToast("최소 1장의 슬라이드는 남아 있어야 합니다.");
      return;
    }
    updateEpisode((prev) => ({
      ...prev,
      slides: prev.slides
        .filter((_, i) => i !== idx)
        .map((s, i) => ({ ...s, index: i + 1 })),
    }));
    setSelectedSlideIdx(Math.max(0, idx - 1));
    setSelectedOverlayId(null);
  };

  const handleMoveSlide = (idx: number, delta: -1 | 1) => {
    if (!episode) return;
    const target = idx + delta;
    if (target < 0 || target >= episode.slides.length) return;
    updateEpisode((prev) => {
      const next = [...prev.slides];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return {
        ...prev,
        slides: next.map((s, i) => ({ ...s, index: i + 1 })),
      };
    });
    setSelectedSlideIdx(target);
  };

  const handleAddOverlay = (style: BubbleStyle) => {
    if (!currentSlide) return;
    const preset = OVERLAY_PRESETS[style];
    const id = `ov-${Date.now().toString().slice(-6)}`;
    const nextOverlay: TextOverlay = {
      id,
      text: preset.sample,
      style,
      tail: preset.defaults.tail ?? "none",
      x: preset.defaults.x ?? 15,
      y: preset.defaults.y ?? 12,
      width: preset.defaults.width ?? 60,
      fontSize: preset.defaults.fontSize ?? 42,
      fontFamily: preset.defaults.fontFamily ?? "gaegu",
      color: preset.defaults.color ?? "#1c1917",
      bgColor: preset.defaults.bgColor ?? "#ffffff",
      rotation: preset.defaults.rotation ?? 0,
    };

    updateCurrentSlide((slide) => ({
      ...slide,
      overlays: [...slide.overlays, nextOverlay],
    }));
    setSelectedOverlayId(id);
    setInspectorTab("overlay");
  };

  const handleUpdateOverlay = (
    overlayId: string,
    patch: Partial<TextOverlay>
  ) => {
    updateCurrentSlide((slide) => ({
      ...slide,
      overlays: slide.overlays.map((ov) =>
        ov.id === overlayId ? { ...ov, ...patch } : ov
      ),
    }));
  };

  const handleDeleteOverlay = (overlayId: string) => {
    updateCurrentSlide((slide) => ({
      ...slide,
      overlays: slide.overlays.filter((ov) => ov.id !== overlayId),
    }));
    if (selectedOverlayId === overlayId) {
      setSelectedOverlayId(null);
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !episode || !currentSlide) return;

    const formData = new FormData();
    formData.append("episodeId", episode.id);
    formData.append("slideId", currentSlide.id);
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { fileName?: string; error?: string };
      if (!res.ok || !data.fileName) {
        throw new Error(data.error || "이미지 업로드 실패");
      }
      updateCurrentSlide((slide) => ({
        ...slide,
        imageFile: data.fileName!,
      }));
      showToast("컷 이미지를 교체했습니다. 저장 버튼을 눌러 확정하세요.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "업로드 오류");
    } finally {
      e.target.value = "";
    }
  };

  const handleGenerateNanoBanana = async () => {
    if (!episode || !currentSlide) return;
    setIsGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          episodeId: episode.id,
          slideId: currentSlide.id,
          prompt: currentSlide.imagePrompt,
          characterSheet: episode.characterSheet,
        }),
      });
      const data = (await res.json()) as { fileName?: string; error?: string };
      if (!res.ok || !data.fileName) {
        throw new Error(data.error || "나노바나나 3 생성 실패");
      }
      updateCurrentSlide((slide) => ({
        ...slide,
        imageFile: data.fileName!,
      }));
      showToast("나노바나나 3로 새 컷 이미지를 생성했습니다!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "이미지 생성 오류");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyAgentPrompt = async () => {
    if (!episode || !currentSlide) return;
    const instruction = [
      `content/slide-toon/${episode.id}/ 폴더에 ${selectedSlideIdx + 1}번 컷 이미지를 생성해 저장하고 episode.json의 imageFile을 업데이트해 줘.`,
      episode.characterSheet
        ? `캐릭터 레퍼런스: content/${episode.characterSheet}`
        : "",
      `프롬프트: ${currentSlide.imagePrompt}`,
      "주의: 이미지 안에 텍스트나 말풍선은 절대 넣지 말고, 상단 여백을 넉넉히 남겨줘.",
    ]
      .filter(Boolean)
      .join("\n");

    await navigator.clipboard.writeText(instruction);
    setCopiedPrompt(true);
    window.setTimeout(() => setCopiedPrompt(false), 1800);
    showToast("Antigravity에 바로 붙여넣을 생성 지시문을 복사했습니다!");
  };

  /** 지정 인덱스의 슬라이드를 오프스크린 1080×1350 DOM으로 렌더링해 PNG로 추출 */
  const captureSlideByIndex = async (slideIdx: number): Promise<string> => {
    setExportTargetIndex(slideIdx);
    // React 렌더 + 이미지/폰트 로딩 대기
    await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    await new Promise((resolve) => setTimeout(resolve, 180));
    if (document.fonts) {
      await document.fonts.ready;
    }

    const node = exportNodeRef.current;
    if (!node) throw new Error("Export 캔버스를 찾을 수 없습니다.");

    // 오프스크린 내부 이미지 로드 완료 보장
    const imgs = Array.from(node.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              img.onload = () => resolve();
              img.onerror = () => resolve();
            })
      )
    );

    return toPng(node, {
      width: CANVAS_BASE_WIDTH,
      height: CANVAS_BASE_HEIGHT,
      pixelRatio: 1,
      cacheBust: true,
    });
  };

  const triggerDownload = (dataUrl: string, fileName: string) => {
    const link = document.createElement("a");
    link.download = fileName;
    link.href = dataUrl;
    link.click();
  };

  const handleExportSlides = async (mode: "current" | "all") => {
    if (!episode) return;
    setIsExporting(true);
    try {
      const indices =
        mode === "current"
          ? [selectedSlideIdx]
          : episode.slides.map((_, idx) => idx);

      for (let i = 0; i < indices.length; i++) {
        const idx = indices[i];
        setExportProgress(`${i + 1} / ${indices.length}장 추출 중...`);
        const dataUrl = await captureSlideByIndex(idx);
        const padded = String(idx + 1).padStart(2, "0");
        triggerDownload(dataUrl, `${episode.id}_slide_${padded}.png`);
        if (indices.length > 1) {
          await new Promise((resolve) => setTimeout(resolve, 260));
        }
      }

      showToast(
        mode === "current"
          ? `${selectedSlideIdx + 1}번 컷 PNG(1080×1350)를 저장했습니다.`
          : `전체 ${indices.length}장 슬라이드 PNG(1080×1350)를 모두 추출했습니다!`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "PNG 추출 오류");
    } finally {
      setExportTargetIndex(null);
      setExportProgress("");
      setIsExporting(false);
    }
  };

  const exportSlide =
    episode && exportTargetIndex !== null
      ? episode.slides[exportTargetIndex]
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-stone-950 text-stone-100">
      {/* 상단 글로벌 헤더 */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 bg-stone-950/90 px-5 py-3 backdrop-blur">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-stone-950 font-black">
              CS
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-stone-100">
                Content Studio
              </h1>
              <p className="text-[11px] text-stone-400">
                탈-AI 인스타 로컬 대시보드
              </p>
            </div>
          </div>

          <nav className="flex rounded-lg border border-stone-800 bg-stone-900 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("magazine")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-bold transition ${
                activeTab === "magazine"
                  ? "bg-yellow-300 text-stone-950"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <Clapperboard className="h-3.5 w-3.5" />
              매거진 &amp; 영상 커버
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("card-news")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                activeTab === "card-news"
                  ? "bg-lime-400 text-stone-950"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              텍스트 카드뉴스
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("clay-reels")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                activeTab === "clay-reels"
                  ? "bg-amber-400 text-stone-950"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              3D/미스터리 릴스
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("slide-toon")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                activeTab === "slide-toon"
                  ? "bg-amber-400 text-stone-950"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              슬라이드툰
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
              status.hasGeminiApiKey
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-amber-500/40 bg-amber-500/10 text-amber-300"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            {status.hasGeminiApiKey
              ? `나노바나나 3 API 활성 (${status.nanoBananaModel})`
              : "구독 하이브리드 모드 (API 키 미설정 · 0원)"}
          </span>

          {activeTab === "slide-toon" && episode && (
            <>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isDirty
                    ? "bg-amber-400 text-stone-950 hover:bg-amber-300"
                    : "border border-stone-700 bg-stone-900 text-stone-200 hover:bg-stone-800"
                }`}
              >
                {isSaving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                {isDirty ? "변경사항 저장" : "저장됨"}
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleExportSlides("current")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-900 px-3 py-1.5 text-xs font-medium text-stone-200 hover:bg-stone-800 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                현재 컷 PNG
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleExportSlides("all")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-stone-950 hover:bg-emerald-400 disabled:opacity-50"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {exportProgress || "추출 중..."}
                  </>
                ) : (
                  <>
                    <Layers className="h-3.5 w-3.5" />
                    전체 {episode.slides.length}장 PNG 일괄 Export
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </header>

      {/* 토스트 알림 */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-amber-400/40 bg-stone-900 px-4 py-2.5 text-xs font-medium text-amber-200 shadow-2xl">
          {toast}
        </div>
      )}

      {/* 본문 영역 */}
      {activeTab === "magazine" ? (
        <MagazineStudio />
      ) : activeTab === "card-news" ? (
        <CardNewsStudio />
      ) : activeTab === "clay-reels" ? (
        <ClayReelsPlaceholder />
      ) : (
        <main className="grid flex-1 grid-cols-1 lg:grid-cols-[270px_1fr_340px]">
          {/* 좌측 패널: 에피소드 목록 & 슬라이드 스트립 */}
          <aside className="flex flex-col border-r border-stone-800 bg-stone-900/40">
            <div className="border-b border-stone-800 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  에피소드 ({episodes.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowNewForm((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-md bg-stone-800 px-2 py-1 text-[11px] font-medium text-stone-200 hover:bg-stone-700"
                >
                  <FilePlus2 className="h-3 w-3" />새 화
                </button>
              </div>

              {showNewForm && (
                <form
                  onSubmit={handleCreateEpisode}
                  className="mt-3 space-y-2 rounded-lg border border-stone-700 bg-stone-950 p-3"
                >
                  <input
                    type="text"
                    placeholder="에피소드 제목 (예: 월요병 생존기)"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full rounded-md border border-stone-700 bg-stone-900 px-2.5 py-1.5 text-xs text-stone-100 outline-none focus:border-amber-400"
                  />
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setNewSeriesType("standalone")}
                      className={`rounded-md py-1 font-medium ${
                        newSeriesType === "standalone"
                          ? "bg-amber-400 text-stone-950"
                          : "bg-stone-800 text-stone-300"
                      }`}
                    >
                      단편 공감형
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewSeriesType("mini-series")}
                      className={`rounded-md py-1 font-medium ${
                        newSeriesType === "mini-series"
                          ? "bg-amber-400 text-stone-950"
                          : "bg-stone-800 text-stone-300"
                      }`}
                    >
                      2~3부작 연재
                    </button>
                  </div>
                  {newSeriesType === "mini-series" && (
                    <input
                      type="text"
                      value={newPartLabel}
                      onChange={(e) => setNewPartLabel(e.target.value)}
                      placeholder="라벨 (예: 1/3화)"
                      className="w-full rounded-md border border-stone-700 bg-stone-900 px-2.5 py-1 text-xs text-stone-100"
                    />
                  )}
                  <button
                    type="submit"
                    className="w-full rounded-md bg-amber-400 py-1.5 text-xs font-semibold text-stone-950 hover:bg-amber-300"
                  >
                    생성하기
                  </button>
                </form>
              )}

              <div className="mt-3 max-h-44 space-y-1.5 overflow-y-auto pr-1">
                {episodes.map((ep) => (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => fetchEpisodeDetail(ep.id)}
                    className={`w-full rounded-lg border px-3 py-2 text-left transition ${
                      episode?.id === ep.id
                        ? "border-amber-400/60 bg-amber-400/10"
                        : "border-stone-800 bg-stone-950/60 hover:border-stone-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-stone-100">
                        {ep.title}
                      </span>
                      <span className="shrink-0 rounded bg-stone-800 px-1.5 py-0.5 text-[10px] text-stone-300">
                        {ep.slideCount}장
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-[10px] text-stone-400">
                      <span>{ep.id}</span>
                      <span>·</span>
                      <span>
                        {ep.seriesType === "mini-series"
                          ? `미니연재 ${ep.partLabel || ""}`
                          : "단편 공감"}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 현재 에피소드의 슬라이드 스트립 */}
            {episode && (
              <div className="flex flex-1 flex-col p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                    슬라이드 컷 ({episode.slides.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddSlide}
                    className="inline-flex items-center gap-1 rounded-md bg-stone-800 px-2 py-1 text-[11px] font-medium text-stone-200 hover:bg-stone-700"
                  >
                    <Plus className="h-3 w-3" />컷 추가
                  </button>
                </div>

                <div className="space-y-2 overflow-y-auto pr-1">
                  {episode.slides.map((slide, idx) => (
                    <div
                      key={slide.id}
                      onClick={() => {
                        setSelectedSlideIdx(idx);
                        setSelectedOverlayId(slide.overlays[0]?.id ?? null);
                      }}
                      className={`group flex cursor-pointer items-center gap-2.5 rounded-lg border p-2 transition ${
                        idx === selectedSlideIdx
                          ? "border-amber-400 bg-amber-400/10"
                          : "border-stone-800 bg-stone-950/60 hover:border-stone-700"
                      }`}
                    >
                      <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded border border-stone-700 bg-[#f7f3ea]">
                        {slide.imageFile ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={`/api/assets/slide-toon/${encodeURIComponent(episode.id)}/${encodeURIComponent(slide.imageFile)}`}
                            alt={`컷 ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-stone-500">
                            빈 컷
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-stone-200">
                          {idx + 1}번 컷
                        </div>
                        <div className="truncate text-[11px] text-stone-400">
                          {slide.overlays[0]?.text.replace(/\n/g, " ") ||
                            "말풍선 없음"}
                        </div>
                      </div>

                      <div
                        className="flex flex-col gap-0.5 opacity-70 group-hover:opacity-100"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleMoveSlide(idx, -1)}
                          className="rounded p-0.5 text-stone-400 hover:bg-stone-800 hover:text-stone-100"
                          title="위로 이동"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveSlide(idx, 1)}
                          className="rounded p-0.5 text-stone-400 hover:bg-stone-800 hover:text-stone-100"
                          title="아래로 이동"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSlide(idx)}
                          className="rounded p-0.5 text-stone-500 hover:bg-red-500/20 hover:text-red-400"
                          title="컷 삭제"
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

          {/* 중앙 영역: 4:5 슬라이드 캔버스 */}
          <section className="flex flex-col items-center justify-start gap-4 overflow-y-auto bg-stone-950 p-6">
            {episode && currentSlide ? (
              <>
                {/* 퀵 액션 바 */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900/80 px-3 py-2">
                  {(
                    Object.keys(OVERLAY_PRESETS) as Array<
                      keyof typeof OVERLAY_PRESETS
                    >
                  ).map((styleKey) => (
                    <button
                      key={styleKey}
                      type="button"
                      onClick={() => handleAddOverlay(styleKey)}
                      className="inline-flex items-center gap-1 rounded-md border border-stone-700 bg-stone-800 px-2.5 py-1 text-xs font-medium text-stone-200 hover:border-amber-400/60 hover:text-amber-200"
                    >
                      <Plus className="h-3 w-3" />
                      {OVERLAY_PRESETS[styleKey].label}
                    </button>
                  ))}

                  <div className="mx-1 h-4 w-px bg-stone-700" />

                  <label className="inline-flex cursor-pointer items-center gap-1.5 px-2 text-xs text-stone-300">
                    <input
                      type="checkbox"
                      checked={currentSlide.paperGrain}
                      onChange={(e) =>
                        updateCurrentSlide((slide) => ({
                          ...slide,
                          paperGrain: e.target.checked,
                        }))
                      }
                      className="accent-amber-400"
                    />
                    종이 질감
                  </label>

                  <label className="inline-flex cursor-pointer items-center gap-1.5 px-2 text-xs text-stone-300">
                    <input
                      type="checkbox"
                      checked={showPageBadge}
                      onChange={(e) => setShowPageBadge(e.target.checked)}
                      className="accent-amber-400"
                    />
                    페이지 번호
                  </label>
                </div>

                {/* 실제 4:5 편집 캔버스 (화면 폭 440px → Export 시 1080×1350 그대로 비율 확대) */}
                <div className="rounded-xl border border-stone-800 p-2 bg-stone-900/40">
                  <SlideCanvas
                    episodeId={episode.id}
                    slide={currentSlide}
                    slideNumber={selectedSlideIdx + 1}
                    totalSlides={episode.slides.length}
                    partLabel={episode.partLabel}
                    renderWidth={440}
                    selectedOverlayId={selectedOverlayId}
                    interactive
                    showPageBadge={showPageBadge}
                    onSelectOverlay={(id) => {
                      setSelectedOverlayId(id);
                      if (id) setInspectorTab("overlay");
                    }}
                    onMoveOverlay={(id, x, y) =>
                      handleUpdateOverlay(id, { x, y })
                    }
                  />
                </div>

                <p className="text-[11px] text-stone-500">
                  말풍선을 마우스로 드래그해 자유롭게 배치할 수 있습니다 · Export
                  해상도: 1080 × 1350px (인스타 4:5 최대 화질)
                </p>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-stone-500">
                좌측에서 에피소드를 선택하거나 새 화를 만들어 주세요.
              </div>
            )}
          </section>

          {/* 우측 인스펙터 패널 */}
          <aside className="flex flex-col border-l border-stone-800 bg-stone-900/40">
            <div className="grid grid-cols-3 border-b border-stone-800 text-xs font-medium">
              <button
                type="button"
                onClick={() => setInspectorTab("overlay")}
                className={`flex items-center justify-center gap-1 py-3 transition ${
                  inspectorTab === "overlay"
                    ? "border-b-2 border-amber-400 text-amber-300"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                <Type className="h-3.5 w-3.5" />
                말풍선
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab("image")}
                className={`flex items-center justify-center gap-1 py-3 transition ${
                  inspectorTab === "image"
                    ? "border-b-2 border-amber-400 text-amber-300"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                <ImagePlus className="h-3.5 w-3.5" />
                이미지/AI
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab("caption")}
                className={`flex items-center justify-center gap-1 py-3 transition ${
                  inspectorTab === "caption"
                    ? "border-b-2 border-amber-400 text-amber-300"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                캡션/설정
              </button>
            </div>

            {episode && currentSlide && (
              <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
                {/* 탭 1: 말풍선 편집 */}
                {inspectorTab === "overlay" && (
                  <>
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold text-stone-400">
                        이 컷의 말풍선 목록 ({currentSlide.overlays.length})
                      </div>
                      {currentSlide.overlays.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-stone-800 p-3 text-stone-500">
                          상단 버튼으로 말풍선·제목·내레이션을 추가하세요.
                        </p>
                      ) : (
                        <div className="space-y-1">
                          {currentSlide.overlays.map((ov) => (
                            <div
                              key={ov.id}
                              onClick={() => setSelectedOverlayId(ov.id)}
                              className={`flex cursor-pointer items-center justify-between rounded-md border px-2.5 py-1.5 ${
                                ov.id === selectedOverlayId
                                  ? "border-amber-400 bg-amber-400/10 text-amber-200"
                                  : "border-stone-800 bg-stone-950/60 text-stone-300"
                              }`}
                            >
                              <span className="truncate">
                                [{OVERLAY_PRESETS[ov.style].label}]{" "}
                                {ov.text.replace(/\n/g, " ")}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteOverlay(ov.id);
                                }}
                                className="ml-2 text-stone-500 hover:text-red-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {selectedOverlay && (
                      <div className="space-y-3 border-t border-stone-800 pt-4">
                        <div>
                          <label className="mb-1 block text-[11px] text-stone-400">
                            대사 내용 (줄바꿈 지원)
                          </label>
                          <textarea
                            rows={3}
                            value={selectedOverlay.text}
                            onChange={(e) =>
                              handleUpdateOverlay(selectedOverlay.id, {
                                text: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-stone-700 bg-stone-950 p-2.5 text-sm text-stone-100 outline-none focus:border-amber-400"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-[11px] text-stone-400">
                              말풍선 스타일
                            </label>
                            <select
                              value={selectedOverlay.style}
                              onChange={(e) =>
                                handleUpdateOverlay(selectedOverlay.id, {
                                  style: e.target.value as BubbleStyle,
                                })
                              }
                              className="w-full rounded-md border border-stone-700 bg-stone-950 px-2 py-1.5 text-stone-100"
                            >
                              <option value="speech">손그림 말풍선</option>
                              <option value="thought">속마음 구름</option>
                              <option value="narration">내레이션 박스</option>
                              <option value="title">1컷 제목</option>
                              <option value="cliffhanger">다음 화 예고 배지</option>
                            </select>
                          </div>

                          <div>
                            <label className="mb-1 block text-[11px] text-stone-400">
                              꼬리 방향
                            </label>
                            <select
                              value={selectedOverlay.tail}
                              onChange={(e) =>
                                handleUpdateOverlay(selectedOverlay.id, {
                                  tail: e.target.value as BubbleTail,
                                })
                              }
                              className="w-full rounded-md border border-stone-700 bg-stone-950 px-2 py-1.5 text-stone-100"
                            >
                              <option value="bottom-left">아래 왼쪽</option>
                              <option value="bottom-right">아래 오른쪽</option>
                              <option value="top-left">위 왼쪽</option>
                              <option value="top-right">위 오른쪽</option>
                              <option value="none">없음</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] text-stone-400">
                            한글 손글씨 폰트
                          </label>
                          <select
                            value={selectedOverlay.fontFamily}
                            onChange={(e) =>
                              handleUpdateOverlay(selectedOverlay.id, {
                                fontFamily: e.target.value as FontOption,
                              })
                            }
                            className="w-full rounded-md border border-stone-700 bg-stone-950 px-2 py-1.5 text-stone-100"
                          >
                            <option value="gaegu">개구쟁이 손글씨 (Gaegu · 추천)</option>
                            <option value="hi-melody">따뜻한 손글씨 (Hi Melody)</option>
                            <option value="dongle">동글동글 웹툰체 (Dongle)</option>
                            <option value="gothic">깔끔한 고딕 (Noto Sans KR)</option>
                          </select>
                        </div>

                        <div className="space-y-2">
                          <RangeControl
                            label="글자 크기"
                            value={selectedOverlay.fontSize}
                            min={24}
                            max={90}
                            unit="px"
                            onChange={(val) =>
                              handleUpdateOverlay(selectedOverlay.id, {
                                fontSize: val,
                              })
                            }
                          />
                          <RangeControl
                            label="박스 너비"
                            value={selectedOverlay.width}
                            min={24}
                            max={92}
                            unit="%"
                            onChange={(val) =>
                              handleUpdateOverlay(selectedOverlay.id, {
                                width: val,
                              })
                            }
                          />
                          <RangeControl
                            label="손그림 기울기"
                            value={selectedOverlay.rotation}
                            min={-6}
                            max={6}
                            step={0.5}
                            unit="°"
                            onChange={(val) =>
                              handleUpdateOverlay(selectedOverlay.id, {
                                rotation: val,
                              })
                            }
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <label className="flex items-center justify-between rounded-md border border-stone-800 bg-stone-950 px-2.5 py-1.5">
                            <span className="text-stone-400">글자색</span>
                            <input
                              type="color"
                              value={selectedOverlay.color}
                              onChange={(e) =>
                                handleUpdateOverlay(selectedOverlay.id, {
                                  color: e.target.value,
                                })
                              }
                              className="h-5 w-7 cursor-pointer bg-transparent"
                            />
                          </label>
                          <label className="flex items-center justify-between rounded-md border border-stone-800 bg-stone-950 px-2.5 py-1.5">
                            <span className="text-stone-400">배경색</span>
                            <input
                              type="color"
                              value={
                                selectedOverlay.bgColor === "transparent"
                                  ? "#ffffff"
                                  : selectedOverlay.bgColor
                              }
                              onChange={(e) =>
                                handleUpdateOverlay(selectedOverlay.id, {
                                  bgColor: e.target.value,
                                })
                              }
                              className="h-5 w-7 cursor-pointer bg-transparent"
                            />
                          </label>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* 탭 2: 컷 이미지 업로드 & 나노바나나 3 연동 */}
                {inspectorTab === "image" && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-stone-300">
                        컷 이미지 프롬프트 (영문 권장)
                      </label>
                      <textarea
                        rows={5}
                        value={currentSlide.imagePrompt}
                        onChange={(e) =>
                          updateCurrentSlide((slide) => ({
                            ...slide,
                            imagePrompt: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-stone-700 bg-stone-950 p-2.5 text-xs leading-relaxed text-stone-100 outline-none focus:border-amber-400"
                      />
                    </div>

                    {/* 나노바나나 3 API 직접 생성 */}
                    <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-stone-200">
                          나노바나나 3 API 생성
                        </span>
                        <span className="text-[10px] text-stone-400">
                          약 45~50원/장
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={!status.hasGeminiApiKey || isGenerating}
                        onClick={handleGenerateNanoBanana}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 py-2 text-xs font-semibold text-stone-950 hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            나노바나나 3 생성 중...
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5" />
                            나노바나나 3로 이 컷 생성하기
                          </>
                        )}
                      </button>

                      {!status.hasGeminiApiKey && (
                        <p className="text-[11px] leading-relaxed text-stone-400">
                          API 키를 넣지 않고 0원으로 쓰시려면 아래 버튼으로
                          지시문을 복사해 Antigravity 채팅에 붙여넣어 주세요.
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleCopyAgentPrompt}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-700 bg-stone-900 py-2 text-xs font-medium text-stone-200 hover:bg-stone-800"
                      >
                        {copiedPrompt ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        Antigravity 구독 모드용 지시문 복사
                      </button>
                    </div>

                    {/* 로컬 파일 직접 업로드 */}
                    <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-3 space-y-2">
                      <div className="font-semibold text-stone-200">
                        로컬 이미지 직접 교체
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleUploadImage}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-700 bg-stone-900 py-2 text-xs font-medium text-stone-200 hover:bg-stone-800"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        PC에서 PNG/JPG 업로드
                      </button>
                      {currentSlide.imageFile && (
                        <div className="truncate text-[10px] text-stone-500">
                          현재 파일: {currentSlide.imageFile}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 탭 3: 에피소드 메타 & 인스타 업로드 캡션 */}
                {inspectorTab === "caption" && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block text-[11px] text-stone-400">
                        에피소드 제목
                      </label>
                      <input
                        type="text"
                        value={episode.title}
                        onChange={(e) =>
                          updateEpisode((prev) => ({
                            ...prev,
                            title: e.target.value,
                          }))
                        }
                        className="w-full rounded-md border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-stone-100"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-stone-400">
                          시리즈 유형
                        </label>
                        <select
                          value={episode.seriesType}
                          onChange={(e) =>
                            updateEpisode((prev) => ({
                              ...prev,
                              seriesType: e.target.value as
                                | "standalone"
                                | "mini-series",
                            }))
                          }
                          className="w-full rounded-md border border-stone-700 bg-stone-950 px-2 py-1.5 text-stone-100"
                        >
                          <option value="standalone">단편 공감형</option>
                          <option value="mini-series">2~3부작 미니 연재</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] text-stone-400">
                          연재 라벨 (1컷 뱃지)
                        </label>
                        <input
                          type="text"
                          value={episode.partLabel || ""}
                          placeholder="예: 1/3화"
                          onChange={(e) =>
                            updateEpisode((prev) => ({
                              ...prev,
                              partLabel: e.target.value || undefined,
                            }))
                          }
                          className="w-full rounded-md border border-stone-700 bg-stone-950 px-2 py-1.5 text-stone-100"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <label className="text-[11px] text-stone-400">
                          인스타그램 본문 &amp; 해시태그
                        </label>
                        <button
                          type="button"
                          onClick={async () => {
                            await navigator.clipboard.writeText(
                              episode.instagramCaption
                            );
                            setCopiedCaption(true);
                            window.setTimeout(
                              () => setCopiedCaption(false),
                              1500
                            );
                            showToast("인스타 캡션을 복사했습니다.");
                          }}
                          className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:underline"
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
                        rows={8}
                        value={episode.instagramCaption}
                        onChange={(e) =>
                          updateEpisode((prev) => ({
                            ...prev,
                            instagramCaption: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-stone-700 bg-stone-950 p-2.5 text-xs leading-relaxed text-stone-100 outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </aside>
        </main>
      )}

      {/* 오프스크린 1080×1350 고해상도 PNG Export 전용 캔버스 */}
      {episode && exportSlide && exportTargetIndex !== null && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: "-99999px",
            top: 0,
            pointerEvents: "none",
          }}
        >
          <SlideCanvas
            ref={exportNodeRef}
            episodeId={episode.id}
            slide={exportSlide}
            slideNumber={exportTargetIndex + 1}
            totalSlides={episode.slides.length}
            partLabel={episode.partLabel}
            renderWidth={CANVAS_BASE_WIDTH}
            interactive={false}
            showPageBadge={showPageBadge}
          />
        </div>
      )}
    </div>
  );
}

function RangeControl({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px]">
        <span className="text-stone-400">{label}</span>
        <span className="font-mono text-stone-200">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-amber-400"
      />
    </div>
  );
}
