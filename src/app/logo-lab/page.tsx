"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import { ArrowLeft, Download, Loader2 } from "lucide-react";

type LogoId = "signal-monogram" | "editorial-swiss" | "pulse-node" | "cobalt-bold";

interface LogoSpec {
  id: LogoId;
  name: string;
  tag: string;
  desc: string;
}

const LOGOS: LogoSpec[] = [
  {
    id: "signal-monogram",
    name: "01. Signal Monogram",
    tag: "블루투스 앵글 × S 심볼",
    desc: "블루투스 특유의 각진 기하학 선과 동기화(S)를 결합한 미니멀 테크 심볼. 추후 웹 서비스 파비콘·앱 아이콘 확장성 최상.",
  },
  {
    id: "editorial-swiss",
    name: "02. Editorial Swiss",
    tag: "매거진 타이포 특화",
    desc: "아이콘을 빼고 굵은 매거진 타이포와 싱크 시그널 바만으로 승부. 작은 원형 프로필에서도 'AI SYNC' 글자가 0.1초 만에 읽힘.",
  },
  {
    id: "pulse-node",
    name: "03. Pulse Node",
    tag: "Linear · 하이엔드 테크",
    desc: "두 개의 노드(당신 ↔ AI)가 무선 파동으로 연결되는 순간을 정밀하게 표현한 다크 글래스 스타일.",
  },
  {
    id: "cobalt-bold",
    name: "04. Cobalt Bold",
    tag: "블루투스 시그니처 컬러",
    desc: "어두운 피드·댓글창에서 가장 먼저 눈에 띄는 쨍한 코발트 블루 바탕 + 화이트 볼드 타이포.",
  },
];

function LogoArtwork({ id, size }: { id: LogoId; size: number }) {
  const s = size / 1000;
  const px = (n: number) => `${Math.round(n * s)}px`;

  if (id === "signal-monogram") {
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          background:
            "radial-gradient(circle at 50% 30%, #162038 0%, #090b10 72%)",
          fontFamily: '"Pretendard", sans-serif',
        }}
        className="relative flex flex-col items-center justify-center overflow-hidden select-none"
      >
        <svg
          width={Math.round(460 * s)}
          height={Math.round(460 * s)}
          viewBox="0 0 460 460"
          fill="none"
        >
          <defs>
            <linearGradient id="sigGrad" x1="80" y1="60" x2="380" y2="400" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="55%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#bef264" />
            </linearGradient>
          </defs>
          {/* 바깥 은은한 무선 링 */}
          <circle
            cx="230"
            cy="230"
            r="204"
            stroke="rgba(96,165,250,0.22)"
            strokeWidth="6"
            strokeDasharray="16 14"
          />
          {/* 블루투스 룬 앵글에서 영감 받은 기하학적 S-싱크 모노그램 */}
          <path
            d="M 145 162 L 230 92 L 325 168 L 135 292 L 230 368 L 315 298"
            stroke="url(#sigGrad)"
            strokeWidth="38"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* 중앙 무선 연결 코어 노드 */}
          <circle cx="230" cy="230" r="22" fill="#fafafa" />
        </svg>

        <div
          style={{
            marginTop: px(34),
            fontSize: px(84),
            letterSpacing: "0.18em",
            color: "#f8fafc",
          }}
          className="font-black"
        >
          AI SYNC
        </div>
      </div>
    );
  }

  if (id === "editorial-swiss") {
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: "#09090b",
          fontFamily: '"Pretendard", sans-serif',
          padding: px(120),
        }}
        className="relative flex flex-col items-center justify-center overflow-hidden select-none"
      >
        {/* 미세한 에디토리얼 프레임 */}
        <div
          style={{
            inset: px(42),
            border: `${Math.max(1, Math.round(4 * s))}px solid rgba(255,255,255,0.12)`,
            borderRadius: "50%",
          }}
          className="pointer-events-none absolute"
        />

        <div className="flex flex-col items-center" style={{ gap: px(18) }}>
          {/* 상단 AI + 무선 펄스 3바 */}
          <div className="flex items-center" style={{ gap: px(28) }}>
            <span
              style={{
                fontSize: px(220),
                lineHeight: 0.9,
                letterSpacing: "-0.05em",
                color: "#fafafa",
              }}
              className="font-black"
            >
              AI
            </span>
            <div className="flex items-end" style={{ gap: px(14), height: px(150) }}>
              <span
                style={{
                  width: px(26),
                  height: px(58),
                  borderRadius: px(14),
                  backgroundColor: "rgba(253,224,71,0.45)",
                }}
              />
              <span
                style={{
                  width: px(26),
                  height: px(102),
                  borderRadius: px(14),
                  backgroundColor: "rgba(253,224,71,0.75)",
                }}
              />
              <span
                style={{
                  width: px(26),
                  height: px(148),
                  borderRadius: px(14),
                  backgroundColor: "#fde047",
                }}
              />
            </div>
          </div>

          {/* 하단 볼드 SYNC */}
          <div
            style={{
              fontSize: px(196),
              lineHeight: 0.92,
              letterSpacing: "-0.04em",
              color: "#fde047",
            }}
            className="font-black"
          >
            SYNC
          </div>

          <div
            style={{
              marginTop: px(24),
              fontSize: px(34),
              letterSpacing: "0.34em",
              color: "#a1a1aa",
            }}
            className="font-bold uppercase"
          >
            MAGAZINE
          </div>
        </div>
      </div>
    );
  }

  if (id === "pulse-node") {
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          background:
            "radial-gradient(circle at 28% 25%, #1e293b 0%, #06080f 70%)",
          fontFamily: '"Pretendard", sans-serif',
        }}
        className="relative flex flex-col items-center justify-center overflow-hidden select-none"
      >
        <svg
          width={Math.round(540 * s)}
          height={Math.round(360 * s)}
          viewBox="0 0 540 360"
          fill="none"
        >
          <defs>
            <linearGradient id="arc1" x1="110" y1="180" x2="430" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
          </defs>
          {/* 무선 연결 파동 아크 */}
          <path
            d="M 150 180 C 195 75, 345 75, 390 180"
            stroke="url(#arc1)"
            strokeWidth="20"
            strokeLinecap="round"
          />
          <path
            d="M 390 180 C 345 285, 195 285, 150 180"
            stroke="rgba(56,189,248,0.35)"
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray="18 20"
          />
          {/* 좌측 노드 (당신) */}
          <circle cx="150" cy="180" r="56" fill="#0f172a" stroke="#38bdf8" strokeWidth="18" />
          <circle cx="150" cy="180" r="18" fill="#e0f2fe" />
          {/* 우측 노드 (AI) */}
          <circle cx="390" cy="180" r="56" fill="#38bdf8" />
          <path
            d="M 390 148 L 399 171 L 422 180 L 399 189 L 390 212 L 381 189 L 358 180 L 381 171 Z"
            fill="#06080f"
          />
        </svg>

        <div
          style={{
            marginTop: px(28),
            fontSize: px(108),
            letterSpacing: "0.08em",
            color: "#f8fafc",
          }}
          className="font-black"
        >
          AI<span style={{ color: "#38bdf8" }}>·</span>SYNC
        </div>
      </div>
    );
  }

  // cobalt-bold
  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background:
          "linear-gradient(145deg, #2563eb 0%, #1d4ed8 52%, #172554 100%)",
        fontFamily: '"Pretendard", sans-serif',
      }}
      className="relative flex flex-col items-center justify-center overflow-hidden select-none"
    >
      {/* 배경 대형 워터마크 링 */}
      <div
        style={{
          width: px(760),
          height: px(760),
          borderRadius: "50%",
          border: `${px(32)} solid rgba(255,255,255,0.08)`,
        }}
        className="pointer-events-none absolute"
      />

      <div className="relative flex flex-col items-center">
        <div
          style={{
            padding: `${px(14)} ${px(40)}`,
            borderRadius: px(999),
            backgroundColor: "#bef264",
            color: "#09090b",
            fontSize: px(44),
            letterSpacing: "0.14em",
            marginBottom: px(26),
          }}
          className="font-black"
        >
          AI.KR
        </div>

        <div
          style={{
            fontSize: px(228),
            lineHeight: 0.92,
            letterSpacing: "-0.05em",
            color: "#ffffff",
          }}
          className="font-black"
        >
          SYNC
        </div>

        {/* 블루투스 전파 도트 3개 */}
        <div className="flex items-center" style={{ gap: px(18), marginTop: px(40) }}>
          <span
            style={{
              width: px(20),
              height: px(20),
              borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.45)",
            }}
          />
          <span
            style={{
              width: px(72),
              height: px(20),
              borderRadius: px(999),
              backgroundColor: "#bef264",
            }}
          />
          <span
            style={{
              width: px(20),
              height: px(20),
              borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.45)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default function LogoLabPage() {
  const [exportingId, setExportingId] = useState<LogoId | null>(null);
  const [renderTarget, setRenderTarget] = useState<LogoId | null>(null);
  const exportRef = useRef<HTMLDivElement | null>(null);

  const handleDownloadPng = async (id: LogoId) => {
    setExportingId(id);
    setRenderTarget(id);
    try {
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => setTimeout(r, 150));
      if (document.fonts) await document.fonts.ready;

      const node = exportRef.current;
      if (!node) return;
      const dataUrl = await toPng(node, {
        width: 1000,
        height: 1000,
        pixelRatio: 1,
        cacheBust: true,
      });

      const link = document.createElement("a");
      link.download = `ai-sync-logo-${id}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setExportingId(null);
      setRenderTarget(null);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-8 text-zinc-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-yellow-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              스튜디오로 돌아가기
            </Link>
            <h1 className="mt-2 text-2xl font-black tracking-tight">
              AI SYNC 브랜드 로고 시안 4종
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              실제 인스타그램 원형 프로필(소형/중형) 크기로 비교해 보고, 마음에 드는 시안을{" "}
              <span className="font-semibold text-zinc-200">1000×1000 PNG</span>로 바로 내려받으세요.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {LOGOS.map((logo) => (
            <div
              key={logo.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-zinc-800 px-2.5 py-0.5 text-[11px] font-semibold text-yellow-300">
                    {logo.tag}
                  </span>
                  <h2 className="mt-2 text-lg font-bold text-zinc-100">
                    {logo.name}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {logo.desc}
                  </p>
                </div>
              </div>

              {/* 원형 인스타 프사 실제 크기 시뮬레이션 (대형 + 피드 헤더 크기) */}
              <div className="my-6 flex flex-wrap items-end justify-center gap-6 rounded-xl border border-zinc-800 bg-zinc-950 p-6">
                <div className="flex flex-col items-center gap-2">
                  <div className="overflow-hidden rounded-full ring-2 ring-zinc-700 shadow-2xl">
                    <LogoArtwork id={logo.id} size={220} />
                  </div>
                  <span className="text-[10px] text-zinc-500">프로필 대형</span>
                </div>

                <div className="flex flex-col items-center gap-3">
                  {/* 인스타 스토리 링 시뮬레이션 */}
                  <div className="rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-fuchsia-600 p-[3px]">
                    <div className="overflow-hidden rounded-full bg-zinc-950 p-[2px]">
                      <div className="overflow-hidden rounded-full">
                        <LogoArtwork id={logo.id} size={76} />
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] text-zinc-500">스토리 링</span>

                  {/* 피드 댓글창 미니 프사 시뮬레이션 */}
                  <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5">
                    <div className="overflow-hidden rounded-full">
                      <LogoArtwork id={logo.id} size={34} />
                    </div>
                    <div className="text-left leading-tight">
                      <div className="text-[11px] font-bold text-zinc-100">
                        ai.sync.kr
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        댓글창 실제 크기
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={exportingId !== null}
                onClick={() => handleDownloadPng(logo.id)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-300 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-yellow-200 disabled:opacity-50"
              >
                {exportingId === logo.id ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    1000×1000 PNG 생성 중...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    이 로고 1000×1000 PNG 다운로드
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 오프스크린 1000×1000 고해상도 PNG 추출 전용 */}
      {renderTarget && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: "-99999px",
            top: 0,
            pointerEvents: "none",
          }}
        >
          <div ref={exportRef}>
            <LogoArtwork id={renderTarget} size={1000} />
          </div>
        </div>
      )}
    </div>
  );
}
