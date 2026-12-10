"use client";

import React from "react";
import type {
  MagazineAspect,
  MagazineSlide,
  MagazineTheme,
} from "@/types/magazine";

export function getMagazineBaseSize(aspect: MagazineAspect) {
  return aspect === "9:16"
    ? { width: 1080, height: 1920 }
    : { width: 1080, height: 1350 };
}

export function getDefaultSlideFontSizes(
  layout: MagazineSlide["layout"],
  aspect: MagazineAspect
): { headline: number; subline: number } {
  if (layout === "video-cover") {
    return { headline: aspect === "9:16" ? 78 : 84, subline: 30 };
  }
  if (layout === "media-slide") {
    return { headline: 56, subline: 30 };
  }
  if (layout === "clean-compare") {
    return { headline: 58, subline: 30 };
  }
  if (layout === "key-points") {
    return { headline: 58, subline: 29 };
  }
  return { headline: 66, subline: 31 };
}

interface MagazineCanvasProps {
  deckId: string;
  slide: MagazineSlide;
  theme: MagazineTheme;
  aspect: MagazineAspect;
  brandName: string;
  accountHandle: string;
  slideNumber: number;
  totalSlides: number;
  renderWidth: number;
  /** FFmpeg 영상 합성용 투명 자막 오버레이만 렌더링할 때 true */
  overlayOnly?: boolean;
  /** 편집 미리보기용 인스타 3:4 프로필 그리드 크롭선 표시 여부 */
  showGridGuide?: boolean;
}

export const MagazineCanvas = React.forwardRef<
  HTMLDivElement,
  MagazineCanvasProps
>(function MagazineCanvas(
  {
    deckId,
    slide,
    theme,
    aspect,
    brandName,
    accountHandle,
    slideNumber,
    totalSlides,
    renderWidth,
    overlayOnly = false,
    showGridGuide = false,
  },
  ref
) {
  const base = getMagazineBaseSize(aspect);
  const s = renderWidth / base.width;
  const renderHeight = Math.round(base.height * s);
  const px = (n: number) => `${Math.round(n * s)}px`;

  const isDark = theme === "obsidian";
  const isReels = aspect === "9:16";
  const isLast = slideNumber === totalSlides;
  const defaults = getDefaultSlideFontSizes(slide.layout, aspect);
  const headlinePx = slide.headlineSize ?? defaults.headline;
  const sublinePx = slide.sublineSize ?? defaults.subline;

  // 4:5 캐러셀도 인스타 3:4 프로필 그리드 좌우 크롭(~34px)을 고려해 좌우 96px 안전 여백 확보
  // 9:16 릴스/쇼츠일 때 플랫폼 UI 안전영역(상/하 180px) 자동 확보
  const topPad = isReels ? 160 : 58;
  const bottomPad = isReels ? 210 : 66;
  const sidePad = isReels ? 92 : 96;
  // 3:4 프로필 그리드 크롭 경계 위치 (1080px 중 좌우 34px씩 잘림)
  const gridCropPx = Math.round(34 * s);

  const mediaUrl = slide.mediaFile
    ? `/api/assets/magazine/${encodeURIComponent(deckId)}/${encodeURIComponent(slide.mediaFile)}`
    : null;

  const accentColor = isDark ? "#fde047" : "#ea580c";

  const renderHighlighted = (text: string, word?: string, onDark = true) => {
    const trimmed = word?.trim();
    if (!trimmed || !text.includes(trimmed)) return text;
    const parts = text.split(trimmed);
    const hlColor = onDark ? "#fde047" : "#ea580c";
    return parts.map((part, i) => (
      <React.Fragment key={i}>
        {part}
        {i < parts.length - 1 && <span style={{ color: hlColor }}>{trimmed}</span>}
      </React.Fragment>
    ));
  };

  /* 1) 풀블리드 영상/이미지 어그로 커버 (ai.trend.kr / ai_freaks.kr 스타일) */
  if (slide.layout === "video-cover") {
    return (
      <div
        ref={ref}
        style={{
          width: `${renderWidth}px`,
          height: `${renderHeight}px`,
          backgroundColor: overlayOnly ? "transparent" : "#070709",
          fontFamily:
            '"Pretendard", var(--font-noto-sans-kr), -apple-system, sans-serif',
          wordBreak: "keep-all",
          overflowWrap: "break-word",
        }}
        className="relative overflow-hidden select-none shadow-2xl"
      >
        {/* 풀블리드 배경 영상 또는 이미지 */}
        {!overlayOnly && (
          <div className="absolute inset-0">
            {mediaUrl && slide.mediaType === "video" ? (
              <video
                src={mediaUrl}
                autoPlay
                loop
                muted
                playsInline
                className="h-full w-full object-cover"
              />
            ) : mediaUrl && slide.mediaType === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={mediaUrl}
                alt="커버 미디어"
                className="h-full w-full object-cover"
              />
            ) : (
              /* 미디어 업로드 전 세련된 다크 에디토리얼 플레이스홀더 */
              <div
                style={{
                  background:
                    "radial-gradient(circle at 50% 34%, #20232b 0%, #090a0d 72%)",
                }}
                className="flex h-full w-full flex-col items-center justify-center px-10 text-center"
              >
                <div
                  style={{
                    borderRadius: px(28),
                    padding: `${px(26)} ${px(38)}`,
                    border: `${px(2)} dashed rgba(255,255,255,0.22)`,
                    backgroundColor: "rgba(255,255,255,0.03)",
                    marginBottom: px(160),
                  }}
                >
                  <div
                    style={{ fontSize: px(30), color: "#e4e4e7" }}
                    className="font-bold"
                  >
                    여기에 3~5초 데모 영상(MP4) 또는 캡처 업로드
                  </div>
                  {slide.mediaGuide && (
                    <p
                      style={{
                        marginTop: px(12),
                        fontSize: px(23),
                        lineHeight: 1.45,
                        color: "#a1a1aa",
                      }}
                    >
                      {slide.mediaGuide}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 상단/하단 시네마틱 가독성 그라데이션 */}
        <div
          style={{
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.0) 24%, rgba(0,0,0,0.08) 48%, rgba(0,0,0,0.72) 74%, rgba(0,0,0,0.95) 100%)",
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* 상단 미니멀 매거진 헤더 */}
        <div
          style={{
            top: px(topPad),
            left: px(sidePad),
            right: px(sidePad),
          }}
          className="absolute flex items-center justify-between text-white"
        >
          <div className="flex items-center" style={{ gap: px(14) }}>
            <div className="flex items-center" style={{ gap: px(10) }}>
              {/* 2번 로고 시그니처: 미니 무선 펄스 3바 */}
              <span
                className="inline-flex items-end"
                style={{ gap: px(3), height: px(22) }}
              >
                <span
                  style={{
                    width: px(5),
                    height: px(9),
                    borderRadius: px(3),
                    backgroundColor: "rgba(253,224,71,0.5)",
                  }}
                />
                <span
                  style={{
                    width: px(5),
                    height: px(15),
                    borderRadius: px(3),
                    backgroundColor: "rgba(253,224,71,0.8)",
                  }}
                />
                <span
                  style={{
                    width: px(5),
                    height: px(22),
                    borderRadius: px(3),
                    backgroundColor: "#fde047",
                  }}
                />
              </span>
              <span
                style={{
                  fontSize: px(23),
                  letterSpacing: "0.14em",
                }}
                className="font-black uppercase"
              >
                {brandName}
              </span>
            </div>
            {slide.tag && (
              <span
                style={{
                  fontSize: px(19),
                  padding: `${px(5)} ${px(14)}`,
                  borderRadius: px(6),
                  backgroundColor: "rgba(255,255,255,0.16)",
                  backdropFilter: "blur(6px)",
                }}
                className="font-bold tracking-wide text-zinc-100"
              >
                {slide.tag}
              </span>
            )}
          </div>

          {!isReels && totalSlides > 1 && (
            <span
              style={{ fontSize: px(22), fontVariantNumeric: "tabular-nums" }}
              className="font-semibold text-white/75"
            >
              01 / {String(totalSlides).padStart(2, "0")}
            </span>
          )}
        </div>

        {/* 하단 어그로 헤드라인 + 스와이프 서브 1줄 */}
        <div
          style={{
            bottom: px(bottomPad),
            left: px(sidePad),
            right: px(sidePad),
            gap: px(20),
          }}
          className="absolute flex flex-col text-white"
        >
          <h2
            style={{
              fontSize: px(headlinePx),
              lineHeight: 1.18,
              letterSpacing: "-0.035em",
              textShadow: "0 4px 24px rgba(0,0,0,0.65)",
            }}
            className="whitespace-pre-wrap font-black"
          >
            {renderHighlighted(slide.headline, slide.highlightWord, true)}
          </h2>

          {slide.subline && (
            <div
              style={{
                fontSize: px(sublinePx),
                lineHeight: 1.45,
                color: "rgba(255,255,255,0.82)",
              }}
              className="flex items-center justify-between gap-4 font-medium"
            >
              <span className="whitespace-pre-wrap">{slide.subline}</span>
            </div>
          )}

          <div
            style={{
              marginTop: px(10),
              paddingTop: px(20),
              borderTop: "1px solid rgba(255,255,255,0.2)",
              fontSize: px(22),
              color: "rgba(255,255,255,0.7)",
            }}
            className="flex items-center justify-between font-medium"
          >
            <span>{accountHandle}</span>
            <span className="font-bold text-white">
              {isReels ? "끝까지 보기" : "옆으로 넘기기 →"}
            </span>
          </div>
        </div>

        {/* 편집 미리보기 전용: 인스타 3:4 프로필 그리드 좌우 크롭 경계선 */}
        {showGridGuide && !isReels && !overlayOnly && (
          <>
            <div
              style={{ left: `${gridCropPx}px` }}
              className="pointer-events-none absolute inset-y-0 border-l border-dashed border-rose-400/75"
            />
            <div
              style={{ right: `${gridCropPx}px` }}
              className="pointer-events-none absolute inset-y-0 border-r border-dashed border-rose-400/75"
            />
          </>
        )}
      </div>
    );
  }

  /* 2) 공통 매거진 프레임 (media-slide, clean-compare, key-points, magazine-cta) */
  const bg = isDark ? "#09090b" : "#f7f6f2";
  const fg = isDark ? "#fafafa" : "#111113";
  const muted = isDark ? "#c8c8d0" : "#4a4a52";
  const subtle = isDark ? "#8e8e98" : "#71717a";
  const surface = isDark ? "#141418" : "#ffffff";
  const border = isDark ? "#27272a" : "#e4e4e7";

  return (
    <div
      ref={ref}
      style={{
        width: `${renderWidth}px`,
        height: `${renderHeight}px`,
        backgroundColor: bg,
        color: fg,
        padding: `${px(topPad)} ${px(sidePad)} ${px(bottomPad)}`,
        fontFamily:
          '"Pretendard", var(--font-noto-sans-kr), -apple-system, sans-serif',
        wordBreak: "keep-all",
        overflowWrap: "break-word",
      }}
      className="relative flex flex-col justify-between overflow-hidden select-none shadow-2xl"
    >
      {/* 미니멀 매거진 상단 바 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center" style={{ gap: px(14) }}>
          <div className="flex items-center" style={{ gap: px(10) }}>
            <span
              className="inline-flex items-end"
              style={{ gap: px(3), height: px(20) }}
            >
              <span
                style={{
                  width: px(4.5),
                  height: px(8),
                  borderRadius: px(3),
                  backgroundColor: isDark
                    ? "rgba(253,224,71,0.5)"
                    : "rgba(234,88,12,0.45)",
                }}
              />
              <span
                style={{
                  width: px(4.5),
                  height: px(14),
                  borderRadius: px(3),
                  backgroundColor: isDark
                    ? "rgba(253,224,71,0.8)"
                    : "rgba(234,88,12,0.75)",
                }}
              />
              <span
                style={{
                  width: px(4.5),
                  height: px(20),
                  borderRadius: px(3),
                  backgroundColor: accentColor,
                }}
              />
            </span>
            <span
              style={{ fontSize: px(23), letterSpacing: "0.14em" }}
              className="font-black uppercase"
            >
              {brandName}
            </span>
          </div>
          {slide.tag && (
            <span
              style={{ fontSize: px(21), color: accentColor }}
              className="font-bold"
            >
              / {slide.tag}
            </span>
          )}
        </div>
        <span
          style={{
            fontSize: px(22),
            color: subtle,
            fontVariantNumeric: "tabular-nums",
          }}
          className="font-semibold"
        >
          {String(slideNumber).padStart(2, "0")} /{" "}
          {String(totalSlides).padStart(2, "0")}
        </span>
      </div>

      {/* 레이아웃 A: 이미지 비율에 딱 밀착되는 쇼케이스 프레임 + 하단 2줄 매거진 설명 */}
      {slide.layout === "media-slide" && (
        <div
          className="flex flex-1 flex-col justify-center"
          style={{ gap: px(44), paddingTop: px(16), paddingBottom: px(16) }}
        >
          {/* 상단 미디어 쇼케이스 프레임 (아래 텍스트를 가리지 않도록 깔끔한 테두리 중심) */}
          <div
            style={{
              backgroundColor: surface,
              border: `1px solid ${border}`,
              borderRadius: px(24),
              overflow: "hidden",
              boxShadow: isDark
                ? "0 8px 20px rgba(0,0,0,0.32)"
                : "0 8px 20px rgba(0,0,0,0.06)",
            }}
            className="relative flex w-full shrink-0 flex-col"
          >
            {/* 미니멀 브라우저/앱 상단 바 */}
            <div
              style={{
                padding: `${px(13)} ${px(20)}`,
                borderBottom: `1px solid ${border}`,
                gap: px(8),
              }}
              className="flex shrink-0 items-center"
            >
              <span
                style={{
                  width: px(11),
                  height: px(11),
                  borderRadius: "50%",
                  backgroundColor: isDark ? "#3f3f46" : "#d4d4d8",
                }}
              />
              <span
                style={{
                  width: px(11),
                  height: px(11),
                  borderRadius: "50%",
                  backgroundColor: isDark ? "#3f3f46" : "#d4d4d8",
                }}
              />
              <span
                style={{
                  width: px(11),
                  height: px(11),
                  borderRadius: "50%",
                  backgroundColor: isDark ? "#3f3f46" : "#d4d4d8",
                }}
              />
            </div>

            {/* 실제 화면 캡처 또는 영상 (프레임 내부 빈틈 없이 밀착) */}
            <div className="relative w-full overflow-hidden bg-zinc-950">
              {mediaUrl && slide.mediaType === "video" ? (
                <video
                  src={mediaUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  style={{ maxHeight: px(640) }}
                  className="block w-full object-cover"
                />
              ) : mediaUrl && slide.mediaType === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={mediaUrl}
                  alt={slide.headline}
                  style={{ maxHeight: px(650) }}
                  className="block w-full object-cover"
                />
              ) : (
                <div
                  style={{ height: px(540) }}
                  className="flex w-full flex-col items-center justify-center p-8 text-center"
                >
                  <div
                    style={{ fontSize: px(28), color: "#d4d4d8" }}
                    className="font-bold"
                  >
                    실제 툴 화면 캡처 영역
                  </div>
                  {slide.mediaGuide && (
                    <p
                      style={{
                        marginTop: px(12),
                        fontSize: px(22),
                        lineHeight: 1.45,
                        color: "#71717a",
                      }}
                    >
                      {slide.mediaGuide}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 하단 묵직한 제목 + 단정한 본문 (강약 대비) */}
          <div className="flex shrink-0 flex-col" style={{ gap: px(18) }}>
            <h2
              style={{
                fontSize: px(headlinePx),
                lineHeight: 1.22,
                letterSpacing: "-0.03em",
              }}
              className="whitespace-pre-wrap font-extrabold"
            >
              {renderHighlighted(slide.headline, slide.highlightWord, isDark)}
            </h2>
            {slide.subline && (
              <p
                style={{
                  fontSize: px(sublinePx),
                  lineHeight: 1.55,
                  color: muted,
                }}
                className="whitespace-pre-wrap font-normal"
              >
                {slide.subline}
              </p>
            )}
          </div>
        </div>
      )}

      {/* 레이아웃 B: 담백한 에디토리얼 3줄 비교표 */}
      {slide.layout === "clean-compare" && (
        <div
          className="flex flex-1 flex-col justify-center"
          style={{ gap: px(42) }}
        >
          <div className="flex flex-col" style={{ gap: px(14) }}>
            <h2
              style={{
                fontSize: px(headlinePx),
                lineHeight: 1.22,
                letterSpacing: "-0.03em",
              }}
              className="whitespace-pre-wrap font-extrabold"
            >
              {renderHighlighted(slide.headline, slide.highlightWord, isDark)}
            </h2>
            {slide.subline && (
              <p
                style={{ fontSize: px(sublinePx), lineHeight: 1.5, color: muted }}
                className="whitespace-pre-wrap font-normal"
              >
                {slide.subline}
              </p>
            )}
          </div>

          <div
            style={{
              backgroundColor: surface,
              border: `1px solid ${border}`,
              borderRadius: px(22),
              overflow: "hidden",
            }}
          >
            {/* 테이블 헤더 (본문과 완전히 동일한 컬럼 비율 및 간격) */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "0.52fr 1.24fr 1.24fr",
                gap: px(24),
                padding: `${px(26)} ${px(32)}`,
                borderBottom: `1px solid ${border}`,
                fontSize: px(25),
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.03)"
                  : "rgba(0,0,0,0.02)",
              }}
              className="items-center font-bold"
            >
              <span style={{ color: subtle }}>항목</span>
              <span style={{ color: muted }}>
                {slide.leftHeader || "기존 유료 툴"}
              </span>
              <span style={{ color: accentColor }}>
                {slide.rightHeader || "신규 무료 툴"}
              </span>
            </div>

            {(slide.compareRows ?? []).map((row, idx) => (
              <div
                key={idx}
                style={{
                  display: "grid",
                  gridTemplateColumns: "0.52fr 1.24fr 1.24fr",
                  gap: px(24),
                  padding: `${px(30)} ${px(32)}`,
                  borderTop: idx === 0 ? "none" : `1px solid ${border}`,
                  fontSize: px(28),
                  lineHeight: 1.42,
                }}
                className="items-start"
              >
                <span style={{ color: subtle }} className="font-bold">
                  {row.label}
                </span>
                <span style={{ color: muted }} className="font-normal">
                  {row.left}
                </span>
                <span style={{ color: fg }} className="font-bold">
                  {row.right}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 레이아웃 B-2: 핵심 인사이트·전망 3포인트 카드 */}
      {slide.layout === "key-points" && (
        <div
          className="flex flex-1 flex-col justify-center"
          style={{ gap: px(36) }}
        >
          <div className="flex flex-col" style={{ gap: px(14) }}>
            <h2
              style={{
                fontSize: px(headlinePx),
                lineHeight: 1.22,
                letterSpacing: "-0.03em",
              }}
              className="whitespace-pre-wrap font-extrabold"
            >
              {renderHighlighted(slide.headline, slide.highlightWord, isDark)}
            </h2>
            {slide.subline && (
              <p
                style={{ fontSize: px(sublinePx), lineHeight: 1.5, color: muted }}
                className="whitespace-pre-wrap font-normal"
              >
                {slide.subline}
              </p>
            )}
          </div>

          <div className="flex flex-col" style={{ gap: px(20) }}>
            {(slide.points ?? []).map((pt, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: surface,
                  border: `1px solid ${border}`,
                  borderRadius: px(20),
                  padding: `${px(26)} ${px(32)}`,
                  gap: px(22),
                }}
                className="flex items-start"
              >
                <span
                  style={{
                    color: accentColor,
                    fontSize: px(28),
                    lineHeight: 1.25,
                    fontVariantNumeric: "tabular-nums",
                  }}
                  className="shrink-0 font-black"
                >
                  0{idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div
                    style={{ fontSize: px(32), lineHeight: 1.3 }}
                    className="font-extrabold"
                  >
                    {pt.title}
                  </div>
                  <p
                    style={{
                      marginTop: px(8),
                      fontSize: px(26),
                      lineHeight: 1.52,
                      color: muted,
                    }}
                    className="whitespace-pre-wrap font-normal"
                  >
                    {pt.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 레이아웃 C: 담백한 매거진 CTA */}
      {slide.layout === "magazine-cta" && (
        <div
          className="flex flex-1 flex-col justify-center"
          style={{ gap: px(34) }}
        >
          <h2
            style={{
              fontSize: px(headlinePx),
              lineHeight: 1.2,
              letterSpacing: "-0.035em",
            }}
            className="whitespace-pre-wrap font-black"
          >
            {renderHighlighted(slide.headline, slide.highlightWord, isDark)}
          </h2>

          {slide.subline && (
            <p
              style={{ fontSize: px(sublinePx), lineHeight: 1.55, color: muted }}
              className="whitespace-pre-wrap font-normal"
            >
              {slide.subline}
            </p>
          )}

          {slide.ctaKeyword && (
            <div
              style={{
                marginTop: px(14),
                padding: `${px(32)} ${px(38)}`,
                borderRadius: px(22),
                backgroundColor: surface,
                border: `2px solid ${accentColor}`,
              }}
              className="flex items-center justify-between gap-4"
            >
              <div>
                <div
                  style={{ fontSize: px(23), color: subtle }}
                  className="font-medium"
                >
                  공식 링크 · 정리본 자동 안내
                </div>
                <div
                  style={{ fontSize: px(32), marginTop: px(6) }}
                  className="font-extrabold"
                >
                  댓글에 이 단어만 남겨주세요
                </div>
              </div>
              <div
                style={{
                  backgroundColor: accentColor,
                  color: isDark ? "#09090b" : "#ffffff",
                  padding: `${px(14)} ${px(34)}`,
                  borderRadius: px(999),
                  fontSize: px(36),
                }}
                className="shrink-0 font-black"
              >
                {slide.ctaKeyword}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 하단 미니멀 푸터 (1번 영상 카드와 문구 통일) */}
      <div
        style={{
          paddingTop: px(22),
          borderTop: `1px solid ${border}`,
          fontSize: px(22),
          color: subtle,
        }}
        className="flex items-center justify-between font-medium"
      >
        <span>{accountHandle}</span>
        <span style={{ color: isLast ? accentColor : fg }} className="font-bold">
          {isLast ? "저장해 두고 필요할 때 꺼내 쓰기" : "옆으로 넘기기 →"}
        </span>
      </div>
    </div>
  );
});
