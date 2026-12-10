"use client";

import React, { useRef } from "react";
import type { FontOption, SlideCut, TextOverlay } from "@/types/studio";

export const CANVAS_BASE_WIDTH = 1080;
export const CANVAS_BASE_HEIGHT = 1350;

const FONT_FAMILY_MAP: Record<FontOption, string> = {
  gaegu: "var(--font-gaegu), cursive",
  "hi-melody": "var(--font-hi-melody), cursive",
  dongle: "var(--font-dongle), sans-serif",
  gothic: "var(--font-noto-sans-kr), sans-serif",
};

interface SlideCanvasProps {
  episodeId: string;
  slide: SlideCut;
  slideNumber: number;
  totalSlides: number;
  partLabel?: string;
  /** 화면 표시 폭 (px). Export 전용 오프스크린 렌더링 시 1080 전달 */
  renderWidth: number;
  selectedOverlayId?: string | null;
  interactive?: boolean;
  showPageBadge?: boolean;
  onSelectOverlay?: (overlayId: string | null) => void;
  onMoveOverlay?: (overlayId: string, x: number, y: number) => void;
}

export const SlideCanvas = React.forwardRef<HTMLDivElement, SlideCanvasProps>(
  function SlideCanvas(
    {
      episodeId,
      slide,
      slideNumber,
      totalSlides,
      partLabel,
      renderWidth,
      selectedOverlayId,
      interactive = false,
      showPageBadge = true,
      onSelectOverlay,
      onMoveOverlay,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const scale = renderWidth / CANVAS_BASE_WIDTH;
    const renderHeight = Math.round(CANVAS_BASE_HEIGHT * scale);

    const imageUrl = slide.imageFile
      ? `/api/assets/slide-toon/${encodeURIComponent(episodeId)}/${encodeURIComponent(slide.imageFile)}`
      : null;

    const setRefs = (node: HTMLDivElement | null) => {
      containerRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    };

    const handlePointerDown = (
      e: React.PointerEvent<HTMLDivElement>,
      overlay: TextOverlay
    ) => {
      if (!interactive || !onMoveOverlay) return;
      e.stopPropagation();
      onSelectOverlay?.(overlay.id);

      const box = containerRef.current?.getBoundingClientRect();
      if (!box) return;

      const startX = e.clientX;
      const startY = e.clientY;
      const originX = overlay.x;
      const originY = overlay.y;

      const handleMove = (moveEvent: PointerEvent) => {
        const dxPct = ((moveEvent.clientX - startX) / box.width) * 100;
        const dyPct = ((moveEvent.clientY - startY) / box.height) * 100;
        const nextX = Math.max(-5, Math.min(95, Number((originX + dxPct).toFixed(1))));
        const nextY = Math.max(-5, Math.min(95, Number((originY + dyPct).toFixed(1))));
        onMoveOverlay(overlay.id, nextX, nextY);
      };

      const handleUp = () => {
        window.removeEventListener("pointermove", handleMove);
        window.removeEventListener("pointerup", handleUp);
      };

      window.addEventListener("pointermove", handleMove);
      window.addEventListener("pointerup", handleUp);
    };

    return (
      <div
        ref={setRefs}
        onClick={() => interactive && onSelectOverlay?.(null)}
        style={{
          width: `${renderWidth}px`,
          height: `${renderHeight}px`,
        }}
        className="relative overflow-hidden bg-[#f7f3ea] select-none shadow-2xl"
      >
        {/* 배경 컷 이미지 */}
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={`슬라이드 ${slideNumber}`}
            draggable={false}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center text-stone-500">
            <div
              style={{ fontSize: `${Math.round(32 * scale)}px` }}
              className="font-semibold text-stone-700"
            >
              컷 이미지가 비어 있습니다
            </div>
            <p style={{ fontSize: `${Math.round(22 * scale)}px` }}>
              우측 패널에서 이미지를 업로드하거나 나노바나나 3로 생성해 주세요
            </p>
          </div>
        )}

        {/* 미니 연재 라벨 (1컷 상단 좌측 표시) */}
        {partLabel && slideNumber === 1 && (
          <div
            style={{
              top: `${Math.round(36 * scale)}px`,
              left: `${Math.round(36 * scale)}px`,
              padding: `${Math.round(8 * scale)}px ${Math.round(20 * scale)}px`,
              fontSize: `${Math.round(26 * scale)}px`,
              fontFamily: FONT_FAMILY_MAP.gaegu,
            }}
            className="pointer-events-none absolute rounded-full border-2 border-stone-900 bg-amber-200/95 font-bold text-stone-900 shadow-sm"
          >
            {partLabel}
          </div>
        )}

        {/* 페이지 번호 뱃지 */}
        {showPageBadge && totalSlides > 1 && (
          <div
            style={{
              top: `${Math.round(36 * scale)}px`,
              right: `${Math.round(36 * scale)}px`,
              padding: `${Math.round(6 * scale)}px ${Math.round(18 * scale)}px`,
              fontSize: `${Math.round(24 * scale)}px`,
              fontFamily: FONT_FAMILY_MAP.gaegu,
            }}
            className="pointer-events-none absolute rounded-full bg-stone-900/70 font-bold text-stone-100"
          >
            {slideNumber} / {totalSlides}
          </div>
        )}

        {/* 말풍선 / 텍스트 오버레이 레이어 */}
        {slide.overlays.map((overlay) => {
          const isSelected = interactive && selectedOverlayId === overlay.id;
          return (
            <OverlayItem
              key={overlay.id}
              overlay={overlay}
              scale={scale}
              isSelected={isSelected}
              interactive={interactive}
              onPointerDown={(e) => handlePointerDown(e, overlay)}
            />
          );
        })}

        {/* 아날로그 스케치북 종이 질감 오버레이 */}
        {slide.paperGrain && (
          <div className="paper-grain-overlay pointer-events-none absolute inset-0" />
        )}
      </div>
    );
  }
);

function OverlayItem({
  overlay,
  scale,
  isSelected,
  interactive,
  onPointerDown,
}: {
  overlay: TextOverlay;
  scale: number;
  isSelected: boolean;
  interactive: boolean;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
}) {
  const fontSizePx = Math.max(10, Math.round(overlay.fontSize * scale));
  const borderPx = Math.max(1.5, Number((3.5 * scale).toFixed(1)));
  const padY = Math.round(20 * scale);
  const padX = Math.round(28 * scale);

  const basePositionStyle: React.CSSProperties = {
    left: `${overlay.x}%`,
    top: `${overlay.y}%`,
    width: `${overlay.width}%`,
    transform: `rotate(${overlay.rotation}deg)`,
    fontFamily: FONT_FAMILY_MAP[overlay.fontFamily],
    fontSize: `${fontSizePx}px`,
    lineHeight: overlay.fontFamily === "dongle" ? 1.08 : 1.32,
    color: overlay.color,
  };

  const selectionRing = isSelected
    ? "ring-2 ring-amber-400 ring-offset-2 ring-offset-transparent"
    : interactive
      ? "hover:ring-1 hover:ring-amber-400/70"
      : "";

  const cursorClass = interactive ? "cursor-move" : "pointer-events-none";

  if (overlay.style === "title") {
    return (
      <div
        onPointerDown={onPointerDown}
        style={basePositionStyle}
        className={`absolute whitespace-pre-wrap text-center font-bold ${cursorClass} ${selectionRing}`}
      >
        <span
          style={{
            background:
              overlay.bgColor && overlay.bgColor !== "transparent"
                ? `linear-gradient(180deg, transparent 58%, ${overlay.bgColor} 58%)`
                : "none",
            padding: `0 ${Math.round(10 * scale)}px`,
          }}
        >
          {overlay.text}
        </span>
      </div>
    );
  }

  if (overlay.style === "cliffhanger") {
    return (
      <div
        onPointerDown={onPointerDown}
        style={{
          ...basePositionStyle,
          backgroundColor: overlay.bgColor || "#1c1917",
          padding: `${Math.round(18 * scale)}px ${Math.round(28 * scale)}px`,
          borderWidth: `${borderPx}px`,
        }}
        className={`hand-note absolute border-stone-900 text-center font-bold whitespace-pre-wrap shadow-lg ${cursorClass} ${selectionRing}`}
      >
        {overlay.text}
      </div>
    );
  }

  if (overlay.style === "narration") {
    return (
      <div
        onPointerDown={onPointerDown}
        style={{
          ...basePositionStyle,
          backgroundColor: overlay.bgColor || "#fffdf7",
          padding: `${padY}px ${padX}px`,
          borderWidth: `${borderPx}px`,
          boxShadow: `${Math.round(6 * scale)}px ${Math.round(6 * scale)}px 0px rgba(28,25,23,0.16)`,
        }}
        className={`hand-note absolute border-stone-800 whitespace-pre-wrap text-center font-bold ${cursorClass} ${selectionRing}`}
      >
        {overlay.text}
      </div>
    );
  }

  const isThought = overlay.style === "thought";

  return (
    <div
      onPointerDown={onPointerDown}
      style={{
        ...basePositionStyle,
        backgroundColor: overlay.bgColor || "#ffffff",
        padding: `${padY}px ${padX}px`,
        borderWidth: `${borderPx}px`,
        borderStyle: isThought ? "dashed" : "solid",
        boxShadow: `${Math.round(5 * scale)}px ${Math.round(6 * scale)}px 0px rgba(28,25,23,0.12)`,
      }}
      className={`hand-bubble absolute border-stone-900 whitespace-pre-wrap text-center font-bold ${cursorClass} ${selectionRing}`}
    >
      {overlay.text}
      {overlay.tail !== "none" && (
        <BubbleTailSvg
          tail={overlay.tail}
          isThought={isThought}
          bgColor={overlay.bgColor || "#ffffff"}
          scale={scale}
        />
      )}
    </div>
  );
}

function BubbleTailSvg({
  tail,
  isThought,
  bgColor,
  scale,
}: {
  tail: TextOverlay["tail"];
  isThought: boolean;
  bgColor: string;
  scale: number;
}) {
  const size = Math.max(12, Math.round(34 * scale));

  const posStyle: React.CSSProperties =
    tail === "bottom-left"
      ? { bottom: `${-size + Math.round(4 * scale)}px`, left: "22%" }
      : tail === "bottom-right"
        ? { bottom: `${-size + Math.round(4 * scale)}px`, right: "22%" }
        : tail === "top-left"
          ? { top: `${-size + Math.round(4 * scale)}px`, left: "22%", transform: "scaleY(-1)" }
          : { top: `${-size + Math.round(4 * scale)}px`, right: "22%", transform: "scaleY(-1)" };

  if (isThought) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        style={posStyle}
        className="pointer-events-none absolute overflow-visible"
      >
        <circle cx="14" cy="10" r="6" fill={bgColor} stroke="#1c1917" strokeWidth="3" />
        <circle cx="9" cy="24" r="3.5" fill={bgColor} stroke="#1c1917" strokeWidth="2.5" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      style={posStyle}
      className="pointer-events-none absolute overflow-visible"
    >
      <path
        d="M6 0 L15 26 L28 0 Z"
        fill={bgColor}
        stroke="#1c1917"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* 말풍선 본체와 꼬리 경계선 자연스럽게 가리기 */}
      <line x1="7" y1="0" x2="27" y2="0" stroke={bgColor} strokeWidth="5" />
    </svg>
  );
}
