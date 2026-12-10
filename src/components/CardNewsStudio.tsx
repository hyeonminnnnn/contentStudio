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
  Layers,
  Loader2,
  Palette,
  Plus,
  Save,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import {
  CARD_BASE_HEIGHT,
  CARD_BASE_WIDTH,
  CardNewsCanvas,
} from "@/components/CardNewsCanvas";
import type {
  CardDeck,
  CardDeckSummary,
  CardLayout,
  CardSlide,
  CardTheme,
} from "@/types/cardnews";

const LAYOUT_LABELS: Record<CardLayout, string> = {
  cover: "표지 (3초 훅)",
  compare: "Before / After 비교",
  prompt: "복붙 프롬프트 박스",
  checklist: "핵심 체크리스트",
  cta: "마지막 장 CTA",
};

const THEME_LABELS: Record<CardTheme, string> = {
  "dark-neon": "다크 네온 (AI 테크)",
  "editorial-light": "미니멀 라이트 (가독성)",
  "navy-cyber": "네이비 사이버 (개발자)",
};

function createDefaultSlide(layout: CardLayout): CardSlide {
  const id = `c-${Date.now().toString().slice(-6)}`;
  if (layout === "cover") {
    return {
      id,
      layout,
      eyebrow: "AI 실무 치트키",
      headline: "새 후킹 제목을\n여기에 입력하세요",
      highlightWord: "후킹 제목",
      body: "현직 개발자가 직접 써보고 검증한 방법만 담았습니다.",
    };
  }
  if (layout === "compare") {
    return {
      id,
      layout,
      eyebrow: "BEFORE vs AFTER",
      headline: "이렇게 물으면\n결과가 10배 달라집니다",
      highlightWord: "10배",
      beforeTitle: "대부분 이렇게 시킵니다",
      beforeText: "기획안 초안 좀 써줘.",
      afterTitle: "현직자는 이렇게 시킵니다",
      afterText: "역할·타겟·금지사항·출력 포맷 4가지를 먼저 고정합니다.",
    };
  }
  if (layout === "prompt") {
    return {
      id,
      layout,
      eyebrow: "복붙 공식",
      headline: "그대로 복사해서 쓰는\n실전 프롬프트",
      highlightWord: "실전 프롬프트",
      codeLabel: "COPY & PASTE",
      codeBlock:
        "너는 10년 차 프로덕트 매니저야.\n아래 내용을 바탕으로 표 형식으로 정리해 줘.\n[금지] 뻔한 서론·결론, 추상적 표현 금지.",
      tipText: "괄호 [ ] 안의 내용만 본인 업무에 맞게 바꿔 쓰세요.",
    };
  }
  if (layout === "checklist") {
    return {
      id,
      layout,
      eyebrow: "SUMMARY",
      headline: "오늘 핵심 3줄 요약",
      highlightWord: "3줄 요약",
      items: [
        { title: "첫 번째 핵심", desc: "바로 적용할 수 있는 구체적 행동 1" },
        { title: "두 번째 핵심", desc: "바로 적용할 수 있는 구체적 행동 2" },
        { title: "세 번째 핵심", desc: "바로 적용할 수 있는 구체적 행동 3" },
      ],
    };
  }
  return {
    id,
    layout: "cta",
    eyebrow: "SAVE & SHARE",
    headline: "내일 출근해서 써먹으려면\n지금 저장해 두세요 📌",
    highlightWord: "저장",
    body: "매일 야근하는 동료에게 공유해 주면 정말 고마워할 거예요.",
    ctaKeyword: "프롬프트",
    ctaSubtext: "댓글에 '프롬프트' 남기면 복붙용 전체 모음을 보내드려요",
  };
}

export function CardNewsStudio() {
  const [decks, setDecks] = useState<CardDeckSummary[]>([]);
  const [deck, setDeck] = useState<CardDeck | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [rightTab, setRightTab] = useState<"slide" | "deck">("slide");

  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTheme, setNewTheme] = useState<CardTheme>("dark-neon");

  const [exportIdx, setExportIdx] = useState<number | null>(null);
  const exportRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const loadDeck = useCallback(async (id: string) => {
    const res = await fetch(`/api/cardnews/${encodeURIComponent(id)}`);
    if (!res.ok) return;
    const data = (await res.json()) as { deck: CardDeck };
    setDeck(data.deck);
    setSelectedIdx(0);
    setIsDirty(false);
  }, []);

  const refreshDecks = useCallback(
    async (selectId?: string) => {
      const res = await fetch("/api/cardnews");
      if (!res.ok) return;
      const data = (await res.json()) as { decks: CardDeckSummary[] };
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

  const updateDeck = (updater: (prev: CardDeck) => CardDeck) => {
    setDeck((prev) => {
      if (!prev) return prev;
      setIsDirty(true);
      return updater(prev);
    });
  };

  const updateCurrentSlide = (patch: Partial<CardSlide>) => {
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
      const res = await fetch(`/api/cardnews/${encodeURIComponent(deck.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deck),
      });
      if (!res.ok) throw new Error("저장 실패");
      const data = (await res.json()) as { deck: CardDeck };
      setDeck(data.deck);
      setIsDirty(false);
      const listRes = await fetch("/api/cardnews");
      if (listRes.ok) {
        const listData = (await listRes.json()) as { decks: CardDeckSummary[] };
        setDecks(listData.decks);
      }
      showToast("카드뉴스를 로컬 폴더에 저장했습니다.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "저장 오류");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cardnews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle.trim() || "새 AI 꿀팁 카드뉴스",
        theme: newTheme,
      }),
    });
    if (!res.ok) {
      showToast("생성 실패");
      return;
    }
    const data = (await res.json()) as { deck: CardDeck };
    setShowNewForm(false);
    setNewTitle("");
    await refreshDecks(data.deck.id);
    showToast(`'${data.deck.title}' 카드뉴스를 만들었습니다.`);
  };

  const handleAddSlide = (layout: CardLayout) => {
    if (!deck) return;
    const nextSlide = createDefaultSlide(layout);
    updateDeck((prev) => ({
      ...prev,
      slides: [...prev.slides, nextSlide],
    }));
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

  const captureCard = async (idx: number): Promise<string> => {
    setExportIdx(idx);
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    await new Promise((r) => setTimeout(r, 150));
    if (document.fonts) {
      await document.fonts.ready;
    }
    const node = exportRef.current;
    if (!node) throw new Error("Export 노드를 찾을 수 없습니다.");

    return toPng(node, {
      width: CARD_BASE_WIDTH,
      height: CARD_BASE_HEIGHT,
      pixelRatio: 1,
      cacheBust: true,
    });
  };

  const handleExport = async (mode: "current" | "all") => {
    if (!deck) return;
    setIsExporting(true);
    try {
      const targets =
        mode === "current"
          ? [selectedIdx]
          : deck.slides.map((_, idx) => idx);

      for (let i = 0; i < targets.length; i++) {
        const idx = targets[i];
        setExportProgress(`${i + 1} / ${targets.length}장 추출 중...`);
        const dataUrl = await captureCard(idx);
        const link = document.createElement("a");
        link.download = `${deck.id}_card_${String(idx + 1).padStart(2, "0")}.png`;
        link.href = dataUrl;
        link.click();
        if (targets.length > 1) {
          await new Promise((r) => setTimeout(r, 240));
        }
      }

      showToast(
        mode === "current"
          ? `${selectedIdx + 1}번 카드 PNG(1080×1350)를 저장했습니다.`
          : `전체 ${targets.length}장 카드뉴스 PNG(1080×1350)를 모두 추출했습니다!`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "PNG 추출 오류");
    } finally {
      setExportIdx(null);
      setExportProgress("");
      setIsExporting(false);
    }
  };

  const exportSlide =
    deck && exportIdx !== null ? deck.slides[exportIdx] : null;

  return (
    <div className="relative grid flex-1 grid-cols-1 lg:grid-cols-[270px_1fr_360px]">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-lime-400/40 bg-stone-900 px-4 py-2.5 text-xs font-medium text-lime-200 shadow-2xl">
          {toast}
        </div>
      )}

      {/* 좌측: 카드뉴스 덱 목록 + 슬라이드 스트립 */}
      <aside className="flex flex-col border-r border-stone-800 bg-stone-900/40">
        <div className="border-b border-stone-800 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              카드뉴스 ({decks.length})
            </span>
            <button
              type="button"
              onClick={() => setShowNewForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md bg-stone-800 px-2 py-1 text-[11px] font-medium text-stone-200 hover:bg-stone-700"
            >
              <FilePlus2 className="h-3 w-3" />새 게시물
            </button>
          </div>

          {showNewForm && (
            <form
              onSubmit={handleCreateDeck}
              className="mt-3 space-y-2 rounded-lg border border-stone-700 bg-stone-950 p-3"
            >
              <input
                type="text"
                placeholder="표지 제목 (예: 야근 줄이는 AI 툴 3선)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full rounded-md border border-stone-700 bg-stone-900 px-2.5 py-1.5 text-xs text-stone-100 outline-none focus:border-lime-400"
              />
              <select
                value={newTheme}
                onChange={(e) => setNewTheme(e.target.value as CardTheme)}
                className="w-full rounded-md border border-stone-700 bg-stone-900 px-2 py-1.5 text-xs text-stone-100"
              >
                {(Object.keys(THEME_LABELS) as CardTheme[]).map((k) => (
                  <option key={k} value={k}>
                    {THEME_LABELS[k]}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="w-full rounded-md bg-lime-400 py-1.5 text-xs font-bold text-stone-950 hover:bg-lime-300"
              >
                생성하기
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
                    ? "border-lime-400/60 bg-lime-400/10"
                    : "border-stone-800 bg-stone-950/60 hover:border-stone-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-stone-100">
                    {d.title}
                  </span>
                  <span className="shrink-0 rounded bg-stone-800 px-1.5 py-0.5 text-[10px] text-stone-300">
                    {d.slideCount}장
                  </span>
                </div>
                <div className="mt-1 text-[10px] text-stone-400">
                  {d.id} · {THEME_LABELS[d.theme]}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 슬라이드 목록 */}
        {deck && (
          <div className="flex flex-1 flex-col p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                카드 순서 ({deck.slides.length}장)
              </span>
            </div>

            <div className="mb-3 flex flex-wrap gap-1">
              {(Object.keys(LAYOUT_LABELS) as CardLayout[]).map((layout) => (
                <button
                  key={layout}
                  type="button"
                  onClick={() => handleAddSlide(layout)}
                  className="inline-flex items-center gap-0.5 rounded border border-stone-800 bg-stone-950 px-1.5 py-1 text-[10px] text-stone-300 hover:border-lime-400/50 hover:text-lime-200"
                >
                  <Plus className="h-2.5 w-2.5" />
                  {LAYOUT_LABELS[layout].split(" ")[0]}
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
                      ? "border-lime-400 bg-lime-400/10"
                      : "border-stone-800 bg-stone-950/60 hover:border-stone-700"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-stone-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-stone-300">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[10px] font-medium text-lime-300">
                        {LAYOUT_LABELS[s.layout]}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-xs font-medium text-stone-200">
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
                      className="rounded p-0.5 text-stone-400 hover:bg-stone-800 hover:text-stone-100"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveSlide(idx, 1)}
                      className="rounded p-0.5 text-stone-400 hover:bg-stone-800 hover:text-stone-100"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSlide(idx)}
                      className="rounded p-0.5 text-stone-500 hover:bg-red-500/20 hover:text-red-400"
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

      {/* 중앙: 테마 스위처 + 실시간 4:5 캔버스 + Export 툴바 */}
      <section className="flex flex-col items-center gap-4 overflow-y-auto bg-stone-950 p-6">
        {deck && currentSlide ? (
          <>
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-stone-800 bg-stone-900/80 px-3 py-2">
              <div className="flex items-center gap-1.5 text-xs text-stone-400">
                <Palette className="h-3.5 w-3.5 text-lime-300" />
                {(Object.keys(THEME_LABELS) as CardTheme[]).map((themeKey) => (
                  <button
                    key={themeKey}
                    type="button"
                    onClick={() =>
                      updateDeck((prev) => ({ ...prev, theme: themeKey }))
                    }
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      deck.theme === themeKey
                        ? "bg-lime-400 text-stone-950"
                        : "bg-stone-800 text-stone-300 hover:bg-stone-700"
                    }`}
                  >
                    {THEME_LABELS[themeKey].split(" ")[0]}
                  </button>
                ))}
              </div>

              <div className="mx-1 h-4 w-px bg-stone-700" />

              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isDirty
                    ? "bg-amber-400 text-stone-950 hover:bg-amber-300"
                    : "border border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-700"
                }`}
              >
                {isSaving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                {isDirty ? "변경 저장" : "저장됨"}
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleExport("current")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-medium text-stone-200 hover:bg-stone-700 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                현재 장 PNG
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleExport("all")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-lime-400 px-3 py-1.5 text-xs font-bold text-stone-950 hover:bg-lime-300 disabled:opacity-50"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {exportProgress || "추출 중..."}
                  </>
                ) : (
                  <>
                    <Layers className="h-3.5 w-3.5" />
                    전체 {deck.slides.length}장 PNG 일괄 Export
                  </>
                )}
              </button>
            </div>

            <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-2">
              <CardNewsCanvas
                slide={currentSlide}
                theme={deck.theme}
                accountHandle={deck.accountHandle}
                seriesName={deck.seriesName}
                slideNumber={selectedIdx + 1}
                totalSlides={deck.slides.length}
                renderWidth={440}
              />
            </div>

            <p className="text-[11px] text-stone-500">
              Export 해상도: 1080 × 1350px (인스타 4:5 최대 면적) · 1장 1메시지
              저장 최적화 포맷
            </p>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone-500">
            좌측에서 카드뉴스를 선택하거나 새 게시물을 만들어 주세요.
          </div>
        )}
      </section>

      {/* 우측: 카드 내용 편집 & 캡션/브랜딩 인스펙터 */}
      <aside className="flex flex-col border-l border-stone-800 bg-stone-900/40">
        <div className="grid grid-cols-2 border-b border-stone-800 text-xs font-medium">
          <button
            type="button"
            onClick={() => setRightTab("slide")}
            className={`flex items-center justify-center gap-1.5 py-3 transition ${
              rightTab === "slide"
                ? "border-b-2 border-lime-400 text-lime-300"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            현재 카드 편집
          </button>
          <button
            type="button"
            onClick={() => setRightTab("deck")}
            className={`flex items-center justify-center gap-1.5 py-3 transition ${
              rightTab === "deck"
                ? "border-b-2 border-lime-400 text-lime-300"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Copy className="h-3.5 w-3.5" />
            브랜딩 &amp; 캡션
          </button>
        </div>

        {deck && currentSlide && (
          <div className="flex-1 space-y-3.5 overflow-y-auto p-4 text-xs">
            {rightTab === "slide" ? (
              <>
                <div>
                  <label className="mb-1 block text-[11px] text-stone-400">
                    카드 레이아웃
                  </label>
                  <select
                    value={currentSlide.layout}
                    onChange={(e) =>
                      updateCurrentSlide({
                        layout: e.target.value as CardLayout,
                      })
                    }
                    className="w-full rounded-md border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-stone-100"
                  >
                    {(Object.keys(LAYOUT_LABELS) as CardLayout[]).map((k) => (
                      <option key={k} value={k}>
                        {LAYOUT_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-stone-400">
                    상단 배지 (Eyebrow)
                  </label>
                  <input
                    type="text"
                    value={currentSlide.eyebrow}
                    onChange={(e) =>
                      updateCurrentSlide({ eyebrow: e.target.value })
                    }
                    className="w-full rounded-md border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-stone-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-stone-400">
                    메인 헤드라인 (줄바꿈 지원)
                  </label>
                  <textarea
                    rows={3}
                    value={currentSlide.headline}
                    onChange={(e) =>
                      updateCurrentSlide({ headline: e.target.value })
                    }
                    className="w-full rounded-md border border-stone-700 bg-stone-950 p-2 text-stone-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-stone-400">
                    강조 단어 (제목 중 포인트 컬러 적용)
                  </label>
                  <input
                    type="text"
                    value={currentSlide.highlightWord || ""}
                    placeholder="예: 쓰레기 답변"
                    onChange={(e) =>
                      updateCurrentSlide({ highlightWord: e.target.value })
                    }
                    className="w-full rounded-md border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-stone-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-stone-400">
                    보조 설명 문구
                  </label>
                  <textarea
                    rows={2}
                    value={currentSlide.body || ""}
                    onChange={(e) =>
                      updateCurrentSlide({ body: e.target.value })
                    }
                    className="w-full rounded-md border border-stone-700 bg-stone-950 p-2 text-stone-100"
                  />
                </div>

                {/* Compare 전용 필드 */}
                {currentSlide.layout === "compare" && (
                  <div className="space-y-2.5 border-t border-stone-800 pt-3">
                    <div>
                      <label className="mb-1 block text-[11px] text-red-400">
                        ✕ Before 제목
                      </label>
                      <input
                        type="text"
                        value={currentSlide.beforeTitle || ""}
                        onChange={(e) =>
                          updateCurrentSlide({ beforeTitle: e.target.value })
                        }
                        className="w-full rounded-md border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-stone-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-red-400">
                        ✕ Before 내용
                      </label>
                      <textarea
                        rows={2}
                        value={currentSlide.beforeText || ""}
                        onChange={(e) =>
                          updateCurrentSlide({ beforeText: e.target.value })
                        }
                        className="w-full rounded-md border border-stone-700 bg-stone-950 p-2 text-stone-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-lime-400">
                        ✓ After 제목
                      </label>
                      <input
                        type="text"
                        value={currentSlide.afterTitle || ""}
                        onChange={(e) =>
                          updateCurrentSlide({ afterTitle: e.target.value })
                        }
                        className="w-full rounded-md border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-stone-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-lime-400">
                        ✓ After 내용
                      </label>
                      <textarea
                        rows={3}
                        value={currentSlide.afterText || ""}
                        onChange={(e) =>
                          updateCurrentSlide({ afterText: e.target.value })
                        }
                        className="w-full rounded-md border border-stone-700 bg-stone-950 p-2 text-stone-100"
                      />
                    </div>
                  </div>
                )}

                {/* Prompt 전용 필드 */}
                {currentSlide.layout === "prompt" && (
                  <div className="space-y-2.5 border-t border-stone-800 pt-3">
                    <div>
                      <label className="mb-1 block text-[11px] text-stone-400">
                        코드 박스 우측 라벨
                      </label>
                      <input
                        type="text"
                        value={currentSlide.codeLabel || ""}
                        onChange={(e) =>
                          updateCurrentSlide({ codeLabel: e.target.value })
                        }
                        className="w-full rounded-md border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-stone-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-stone-400">
                        복붙 프롬프트 / 코드 내용
                      </label>
                      <textarea
                        rows={6}
                        value={currentSlide.codeBlock || ""}
                        onChange={(e) =>
                          updateCurrentSlide({ codeBlock: e.target.value })
                        }
                        className="w-full rounded-md border border-stone-700 bg-stone-950 p-2 font-mono text-xs text-stone-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-stone-400">
                        하단 실전 팁 (💡)
                      </label>
                      <input
                        type="text"
                        value={currentSlide.tipText || ""}
                        onChange={(e) =>
                          updateCurrentSlide({ tipText: e.target.value })
                        }
                        className="w-full rounded-md border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-stone-100"
                      />
                    </div>
                  </div>
                )}

                {/* Checklist 전용 필드 */}
                {currentSlide.layout === "checklist" && (
                  <div className="space-y-2.5 border-t border-stone-800 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-stone-300">
                        항목 리스트
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentSlide({
                            items: [
                              ...(currentSlide.items ?? []),
                              { title: "새 항목", desc: "설명을 입력하세요" },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-0.5 rounded bg-stone-800 px-2 py-0.5 text-[10px] text-stone-200 hover:bg-stone-700"
                      >
                        <Plus className="h-3 w-3" />
                        추가
                      </button>
                    </div>
                    {(currentSlide.items ?? []).map((item, idx) => (
                      <div
                        key={idx}
                        className="space-y-1.5 rounded-lg border border-stone-800 bg-stone-950 p-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-lime-300">
                            #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCurrentSlide({
                                items: (currentSlide.items ?? []).filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="text-stone-500 hover:text-red-400"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            updateCurrentSlide({
                              items: (currentSlide.items ?? []).map((it, i) =>
                                i === idx ? { ...it, title: e.target.value } : it
                              ),
                            })
                          }
                          className="w-full rounded border border-stone-700 bg-stone-900 px-2 py-1 text-xs text-stone-100"
                        />
                        <textarea
                          rows={2}
                          value={item.desc}
                          onChange={(e) =>
                            updateCurrentSlide({
                              items: (currentSlide.items ?? []).map((it, i) =>
                                i === idx ? { ...it, desc: e.target.value } : it
                              ),
                            })
                          }
                          className="w-full rounded border border-stone-700 bg-stone-900 p-1.5 text-xs text-stone-200"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* CTA 전용 필드 */}
                {currentSlide.layout === "cta" && (
                  <div className="space-y-2.5 border-t border-stone-800 pt-3">
                    <div>
                      <label className="mb-1 block text-[11px] text-stone-400">
                        댓글 유도 키워드
                      </label>
                      <input
                        type="text"
                        value={currentSlide.ctaKeyword || ""}
                        onChange={(e) =>
                          updateCurrentSlide({ ctaKeyword: e.target.value })
                        }
                        className="w-full rounded-md border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-stone-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-stone-400">
                        댓글 보상 안내 문구
                      </label>
                      <textarea
                        rows={2}
                        value={currentSlide.ctaSubtext || ""}
                        onChange={(e) =>
                          updateCurrentSlide({ ctaSubtext: e.target.value })
                        }
                        className="w-full rounded-md border border-stone-700 bg-stone-950 p-2 text-stone-100"
                      />
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* 브랜딩 & 캡션 탭 */
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-[11px] text-stone-400">
                    게시물 관리 제목
                  </label>
                  <input
                    type="text"
                    value={deck.title}
                    onChange={(e) =>
                      updateDeck((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="w-full rounded-md border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-stone-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-stone-400">
                    인스타 계정 핸들 (상단 좌측 표시)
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
                    className="w-full rounded-md border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-stone-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-stone-400">
                    하단 시리즈명
                  </label>
                  <input
                    type="text"
                    value={deck.seriesName}
                    onChange={(e) =>
                      updateDeck((prev) => ({
                        ...prev,
                        seriesName: e.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-stone-100"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-[11px] text-stone-400">
                      인스타 본문 (SEO 키워드 + 해시태그)
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(
                          deck.instagramCaption
                        );
                        setCopiedCaption(true);
                        window.setTimeout(() => setCopiedCaption(false), 1500);
                        showToast("인스타 본문 캡션을 복사했습니다!");
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-lime-300 hover:underline"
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
                    rows={12}
                    value={deck.instagramCaption}
                    onChange={(e) =>
                      updateDeck((prev) => ({
                        ...prev,
                        instagramCaption: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-stone-700 bg-stone-950 p-2.5 text-xs leading-relaxed text-stone-100"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* 오프스크린 1080×1350 PNG Export 전용 */}
      {deck && exportSlide && exportIdx !== null && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: "-99999px",
            top: 0,
            pointerEvents: "none",
          }}
        >
          <CardNewsCanvas
            ref={exportRef}
            slide={exportSlide}
            theme={deck.theme}
            accountHandle={deck.accountHandle}
            seriesName={deck.seriesName}
            slideNumber={exportIdx + 1}
            totalSlides={deck.slides.length}
            renderWidth={CARD_BASE_WIDTH}
          />
        </div>
      )}
    </div>
  );
}
