"use client";

import React from "react";
import type { CardSlide, CardTheme } from "@/types/cardnews";

export const CARD_BASE_WIDTH = 1080;
export const CARD_BASE_HEIGHT = 1350;

interface ThemeTokens {
  bg: string;
  bgAccent: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentSoft: string;
  accentTextOnBg: string;
  badBg: string;
  badBorder: string;
  badAccent: string;
  goodBg: string;
  goodBorder: string;
  goodAccent: string;
  codeBg: string;
  codeText: string;
  gridColor: string;
}

const THEMES: Record<CardTheme, ThemeTokens> = {
  "dark-neon": {
    bg: "#0b0d10",
    bgAccent:
      "radial-gradient(circle at 85% 15%, rgba(163, 230, 53, 0.16), transparent 45%), radial-gradient(circle at 12% 88%, rgba(56, 189, 248, 0.12), transparent 45%)",
    cardBg: "#14181f",
    cardBorder: "#262d38",
    textPrimary: "#f8fafc",
    textSecondary: "#94a3b8",
    accent: "#bef264",
    accentSoft: "rgba(190, 242, 100, 0.14)",
    accentTextOnBg: "#0b0d10",
    badBg: "rgba(239, 68, 68, 0.10)",
    badBorder: "rgba(239, 68, 68, 0.38)",
    badAccent: "#f87171",
    goodBg: "rgba(190, 242, 100, 0.09)",
    goodBorder: "rgba(190, 242, 100, 0.42)",
    goodAccent: "#bef264",
    codeBg: "#07090c",
    codeText: "#e2e8f0",
    gridColor: "rgba(255,255,255,0.035)",
  },
  "editorial-light": {
    bg: "#f7f5f0",
    bgAccent:
      "radial-gradient(circle at 88% 12%, rgba(249, 115, 22, 0.12), transparent 42%), radial-gradient(circle at 10% 90%, rgba(15, 23, 42, 0.05), transparent 42%)",
    cardBg: "#ffffff",
    cardBorder: "#e4e0d8",
    textPrimary: "#111315",
    textSecondary: "#57534e",
    accent: "#ea580c",
    accentSoft: "rgba(234, 88, 12, 0.11)",
    accentTextOnBg: "#ffffff",
    badBg: "#fef2f2",
    badBorder: "#fecaca",
    badAccent: "#dc2626",
    goodBg: "#f0fdf4",
    goodBorder: "#bbf7d0",
    goodAccent: "#16a34a",
    codeBg: "#18181b",
    codeText: "#f4f4f5",
    gridColor: "rgba(17,19,21,0.04)",
  },
  "navy-cyber": {
    bg: "#0a1122",
    bgAccent:
      "radial-gradient(circle at 85% 15%, rgba(56, 189, 248, 0.2), transparent 46%), radial-gradient(circle at 15% 85%, rgba(251, 191, 36, 0.12), transparent 44%)",
    cardBg: "#111c33",
    cardBorder: "#1e3054",
    textPrimary: "#f1f5f9",
    textSecondary: "#94a3b8",
    accent: "#38bdf8",
    accentSoft: "rgba(56, 189, 248, 0.15)",
    accentTextOnBg: "#0a1122",
    badBg: "rgba(244, 63, 94, 0.10)",
    badBorder: "rgba(244, 63, 94, 0.36)",
    badAccent: "#fb7185",
    goodBg: "rgba(56, 189, 248, 0.10)",
    goodBorder: "rgba(56, 189, 248, 0.42)",
    goodAccent: "#38bdf8",
    codeBg: "#060b16",
    codeText: "#e0f2fe",
    gridColor: "rgba(148,163,184,0.045)",
  },
};

interface CardNewsCanvasProps {
  slide: CardSlide;
  theme: CardTheme;
  accountHandle: string;
  seriesName: string;
  slideNumber: number;
  totalSlides: number;
  renderWidth: number;
}

export const CardNewsCanvas = React.forwardRef<
  HTMLDivElement,
  CardNewsCanvasProps
>(function CardNewsCanvas(
  {
    slide,
    theme,
    accountHandle,
    seriesName,
    slideNumber,
    totalSlides,
    renderWidth,
  },
  ref
) {
  const t = THEMES[theme];
  const s = renderWidth / CARD_BASE_WIDTH;
  const renderHeight = Math.round(CARD_BASE_HEIGHT * s);
  const px = (n: number) => `${Math.round(n * s)}px`;
  const isLast = slideNumber === totalSlides;

  const renderHighlightedText = (text: string, keyword?: string) => {
    const trimmed = keyword?.trim();
    if (!trimmed || !text.includes(trimmed)) return text;
    const parts = text.split(trimmed);
    return parts.map((part, idx) => (
      <React.Fragment key={idx}>
        {part}
        {idx < parts.length - 1 && (
          <span style={{ color: t.accent }}>{trimmed}</span>
        )}
      </React.Fragment>
    ));
  };

  return (
    <div
      ref={ref}
      style={{
        width: `${renderWidth}px`,
        height: `${renderHeight}px`,
        backgroundColor: t.bg,
        backgroundImage: `${t.bgAccent}, linear-gradient(${t.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${t.gridColor} 1px, transparent 1px)`,
        backgroundSize: `100% 100%, ${px(54)} ${px(54)}, ${px(54)} ${px(54)}`,
        color: t.textPrimary,
        fontFamily:
          '"Pretendard", var(--font-noto-sans-kr), -apple-system, sans-serif',
        padding: `${px(64)} ${px(72)}`,
      }}
      className="relative flex flex-col justify-between overflow-hidden select-none shadow-2xl"
    >
      {/* 상단 브랜딩 & 페이지 인디케이터 */}
      <div className="flex items-center justify-between">
        <div
          style={{
            fontSize: px(25),
            color: t.textSecondary,
            letterSpacing: "-0.01em",
          }}
          className="font-semibold"
        >
          {accountHandle}
        </div>

        <div className="flex items-center" style={{ gap: px(14) }}>
          {/* 진행 도트 바 */}
          <div className="flex items-center" style={{ gap: px(6) }}>
            {Array.from({ length: totalSlides }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: i === slideNumber - 1 ? px(30) : px(10),
                  height: px(10),
                  borderRadius: px(999),
                  backgroundColor:
                    i === slideNumber - 1 ? t.accent : t.cardBorder,
                }}
              />
            ))}
          </div>
          <span
            style={{
              fontSize: px(24),
              color: t.textSecondary,
              fontVariantNumeric: "tabular-nums",
            }}
            className="font-bold"
          >
            {String(slideNumber).padStart(2, "0")} /{" "}
            {String(totalSlides).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* 중앙 본문 레이아웃 */}
      <div
        className="flex flex-1 flex-col justify-center"
        style={{ gap: px(32), paddingTop: px(24), paddingBottom: px(24) }}
      >
        {/* Eyebrow 배지 */}
        {slide.eyebrow && (
          <div>
            <span
              style={{
                display: "inline-block",
                padding: `${px(10)} ${px(24)}`,
                borderRadius: px(999),
                backgroundColor: t.accentSoft,
                color: t.accent,
                fontSize: px(26),
                letterSpacing: "0.02em",
                border: `1px solid ${t.accent}44`,
              }}
              className="font-extrabold"
            >
              {slide.eyebrow}
            </span>
          </div>
        )}

        {/* 레이아웃 1: Cover (강렬한 3초 훅 표지) */}
        {slide.layout === "cover" && (
          <div className="flex flex-col" style={{ gap: px(38) }}>
            <h2
              style={{
                fontSize: px(82),
                lineHeight: 1.2,
                letterSpacing: "-0.03em",
              }}
              className="whitespace-pre-wrap font-black"
            >
              {renderHighlightedText(slide.headline, slide.highlightWord)}
            </h2>

            {slide.body && (
              <p
                style={{
                  fontSize: px(36),
                  lineHeight: 1.5,
                  color: t.textSecondary,
                  borderLeft: `${px(6)} solid ${t.accent}`,
                  paddingLeft: px(28),
                }}
                className="whitespace-pre-wrap font-medium"
              >
                {slide.body}
              </p>
            )}
          </div>
        )}

        {/* 레이아웃 2: Compare (Before vs After 대비) */}
        {slide.layout === "compare" && (
          <div className="flex flex-col" style={{ gap: px(28) }}>
            <h2
              style={{
                fontSize: px(58),
                lineHeight: 1.25,
                letterSpacing: "-0.025em",
              }}
              className="whitespace-pre-wrap font-extrabold"
            >
              {renderHighlightedText(slide.headline, slide.highlightWord)}
            </h2>

            {slide.body && (
              <p
                style={{
                  fontSize: px(30),
                  lineHeight: 1.45,
                  color: t.textSecondary,
                }}
                className="whitespace-pre-wrap"
              >
                {slide.body}
              </p>
            )}

            <div className="flex flex-col" style={{ gap: px(22) }}>
              {/* Before (나쁜 예시) */}
              <div
                style={{
                  backgroundColor: t.badBg,
                  border: `${px(2)} solid ${t.badBorder}`,
                  borderRadius: px(24),
                  padding: `${px(28)} ${px(34)}`,
                }}
              >
                <div
                  style={{ fontSize: px(26), color: t.badAccent }}
                  className="font-extrabold"
                >
                  ✕ {slide.beforeTitle || "흔한 나쁜 예시"}
                </div>
                <p
                  style={{
                    marginTop: px(12),
                    fontSize: px(32),
                    lineHeight: 1.45,
                    color: t.textPrimary,
                  }}
                  className="whitespace-pre-wrap font-medium"
                >
                  {slide.beforeText}
                </p>
              </div>

              {/* After (실전 예시) */}
              <div
                style={{
                  backgroundColor: t.goodBg,
                  border: `${px(2)} solid ${t.goodBorder}`,
                  borderRadius: px(24),
                  padding: `${px(28)} ${px(34)}`,
                }}
              >
                <div
                  style={{ fontSize: px(26), color: t.goodAccent }}
                  className="font-extrabold"
                >
                  ✓ {slide.afterTitle || "현직자 실전 예시"}
                </div>
                <p
                  style={{
                    marginTop: px(12),
                    fontSize: px(32),
                    lineHeight: 1.45,
                    color: t.textPrimary,
                  }}
                  className="whitespace-pre-wrap font-bold"
                >
                  {slide.afterText}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 레이아웃 3: Prompt (복붙 프롬프트 / 코드 치트키) */}
        {slide.layout === "prompt" && (
          <div className="flex flex-col" style={{ gap: px(26) }}>
            <h2
              style={{
                fontSize: px(56),
                lineHeight: 1.25,
                letterSpacing: "-0.025em",
              }}
              className="whitespace-pre-wrap font-extrabold"
            >
              {renderHighlightedText(slide.headline, slide.highlightWord)}
            </h2>

            {slide.body && (
              <p
                style={{
                  fontSize: px(30),
                  lineHeight: 1.45,
                  color: t.textSecondary,
                }}
                className="whitespace-pre-wrap"
              >
                {slide.body}
              </p>
            )}

            {/* 터미널 스타일 복붙 박스 */}
            <div
              style={{
                backgroundColor: t.codeBg,
                border: `${px(2)} solid ${t.cardBorder}`,
                borderRadius: px(24),
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: `${px(16)} ${px(26)}`,
                  borderBottom: `1px solid ${t.cardBorder}`,
                  backgroundColor: "rgba(255,255,255,0.03)",
                }}
                className="flex items-center justify-between"
              >
                <div className="flex items-center" style={{ gap: px(10) }}>
                  <span
                    style={{
                      width: px(14),
                      height: px(14),
                      borderRadius: "50%",
                      backgroundColor: "#ef4444",
                    }}
                  />
                  <span
                    style={{
                      width: px(14),
                      height: px(14),
                      borderRadius: "50%",
                      backgroundColor: "#f59e0b",
                    }}
                  />
                  <span
                    style={{
                      width: px(14),
                      height: px(14),
                      borderRadius: "50%",
                      backgroundColor: "#22c55e",
                    }}
                  />
                </div>
                <span
                  style={{ fontSize: px(22), color: t.accent }}
                  className="font-bold"
                >
                  {slide.codeLabel || "복붙용 프롬프트"}
                </span>
              </div>
              <pre
                style={{
                  padding: `${px(30)} ${px(32)}`,
                  fontSize: px(29),
                  lineHeight: 1.55,
                  color: t.codeText,
                  fontFamily:
                    '"Pretendard", ui-monospace, SFMono-Regular, Menlo, monospace',
                }}
                className="whitespace-pre-wrap font-medium"
              >
                {slide.codeBlock}
              </pre>
            </div>

            {slide.tipText && (
              <div
                style={{
                  backgroundColor: t.accentSoft,
                  borderRadius: px(18),
                  padding: `${px(20)} ${px(26)}`,
                  fontSize: px(27),
                  lineHeight: 1.45,
                  color: t.textPrimary,
                }}
                className="font-semibold"
              >
                💡 {slide.tipText}
              </div>
            )}
          </div>
        )}

        {/* 레이아웃 4: Checklist (핵심 정리 리스트) */}
        {slide.layout === "checklist" && (
          <div className="flex flex-col" style={{ gap: px(26) }}>
            <h2
              style={{
                fontSize: px(56),
                lineHeight: 1.25,
                letterSpacing: "-0.025em",
              }}
              className="whitespace-pre-wrap font-extrabold"
            >
              {renderHighlightedText(slide.headline, slide.highlightWord)}
            </h2>

            {slide.body && (
              <p
                style={{
                  fontSize: px(29),
                  lineHeight: 1.45,
                  color: t.textSecondary,
                }}
                className="whitespace-pre-wrap"
              >
                {slide.body}
              </p>
            )}

            <div className="flex flex-col" style={{ gap: px(20) }}>
              {(slide.items ?? []).map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: t.cardBg,
                    border: `${px(2)} solid ${t.cardBorder}`,
                    borderRadius: px(22),
                    padding: `${px(24)} ${px(30)}`,
                    gap: px(22),
                  }}
                  className="flex items-start"
                >
                  <div
                    style={{
                      width: px(48),
                      height: px(48),
                      borderRadius: px(14),
                      backgroundColor: t.accent,
                      color: t.accentTextOnBg,
                      fontSize: px(26),
                    }}
                    className="flex shrink-0 items-center justify-center font-black"
                  >
                    {idx + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      style={{ fontSize: px(33), lineHeight: 1.3 }}
                      className="font-extrabold"
                    >
                      {item.title}
                    </div>
                    <p
                      style={{
                        marginTop: px(8),
                        fontSize: px(26),
                        lineHeight: 1.45,
                        color: t.textSecondary,
                      }}
                      className="whitespace-pre-wrap"
                    >
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 레이아웃 5: CTA (저장 · 공유 · 댓글 유도 마지막 장) */}
        {slide.layout === "cta" && (
          <div className="flex flex-col items-start" style={{ gap: px(34) }}>
            <h2
              style={{
                fontSize: px(68),
                lineHeight: 1.24,
                letterSpacing: "-0.03em",
              }}
              className="whitespace-pre-wrap font-black"
            >
              {renderHighlightedText(slide.headline, slide.highlightWord)}
            </h2>

            {slide.body && (
              <p
                style={{
                  fontSize: px(34),
                  lineHeight: 1.5,
                  color: t.textSecondary,
                }}
                className="whitespace-pre-wrap"
              >
                {slide.body}
              </p>
            )}

            {slide.ctaKeyword && (
              <div
                style={{
                  width: "100%",
                  backgroundColor: t.cardBg,
                  border: `${px(3)} solid ${t.accent}`,
                  borderRadius: px(28),
                  padding: `${px(34)} ${px(38)}`,
                }}
                className="flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <span
                    style={{ fontSize: px(26), color: t.textSecondary }}
                    className="font-bold"
                  >
                    댓글 키워드
                  </span>
                  <span
                    style={{
                      backgroundColor: t.accent,
                      color: t.accentTextOnBg,
                      padding: `${px(8)} ${px(26)}`,
                      borderRadius: px(999),
                      fontSize: px(32),
                    }}
                    className="font-black"
                  >
                    &apos;{slide.ctaKeyword}&apos;
                  </span>
                </div>
                {slide.ctaSubtext && (
                  <p
                    style={{
                      marginTop: px(20),
                      fontSize: px(30),
                      lineHeight: 1.45,
                      color: t.textPrimary,
                    }}
                    className="whitespace-pre-wrap font-bold"
                  >
                    {slide.ctaSubtext}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 하단 시리즈명 & 스와이프 유도 */}
      <div
        style={{
          borderTop: `1px solid ${t.cardBorder}`,
          paddingTop: px(26),
          fontSize: px(24),
          color: t.textSecondary,
        }}
        className="flex items-center justify-between font-semibold"
      >
        <span>{seriesName}</span>
        <span style={{ color: isLast ? t.accent : t.textSecondary }}>
          {isLast ? "📌 저장하고 내일 바로 써먹기" : "SWIPE NEXT →"}
        </span>
      </div>
    </div>
  );
});
