"use client";

import { Clapperboard, Film, MessageSquareHeart, Sparkles, Volume2 } from "lucide-react";

export function ClayReelsPlaceholder() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 p-8">
      <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-6">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          2단계 확장 예정 · 계정 B
        </div>
        <h2 className="text-2xl font-bold text-stone-100">
          3D 클레이 스톱모션 릴스 스튜디오
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-400">
          계정 A(손그림 슬라이드툰) 파이프라인을 먼저 가동한 뒤, 이 탭에 댓글 참여형
          한드식 3D 클레이 릴스 제작 자동화를 붙입니다.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-200">
              <MessageSquareHeart className="h-4 w-4 text-amber-400" />
              초반 3초 베스트 댓글 채택 카드
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
              이전 화 댓글 1등 아이디어를 입력하면 &quot;@아이디님 아이디어 채택!&quot;
              UI 카드를 영상 도입부에 자동 합성합니다.
            </p>
          </div>

          <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-200">
              <Film className="h-4 w-4 text-amber-400" />
              나노바나나 3 레이어 분해 + 2.5D 모션
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
              배경과 클레이 캐릭터를 투명 레이어로 분리해 2.5D 패럴랙스 줌/패닝과
              미세한 필름 그레인을 적용합니다.
            </p>
          </div>

          <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-200">
              <Volume2 className="h-4 w-4 text-amber-400" />
              TTS 묵음 자동 제거 &amp; 효과음(SFX)
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
              문장 사이 묵음을 타이트하게 자르고 속도를 1.1배 보정한 뒤, 문 소리·발소리
              효과음과 리듬감 있는 자막을 자동 배치합니다.
            </p>
          </div>

          <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-200">
              <Clapperboard className="h-4 w-4 text-amber-400" />
              1080×1920 릴스·쇼츠 MP4 원클릭 렌더링
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
              인스타 릴스·유튜브 쇼츠·틱톡 동시 업로드용 세로형 MP4 파일을 로컬에서
              자동 렌더링합니다.
            </p>
          </div>
        </div>
      </div>

      {/* 3D 클레이 시안 미리보기 */}
      <div className="grid items-center gap-6 rounded-2xl border border-stone-800 bg-stone-900/50 p-6 md:grid-cols-[220px_1fr]">
        <div className="overflow-hidden rounded-xl border border-stone-700 bg-stone-950 shadow-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/api/assets/characters/clay-reels-sample.jpg"
            alt="3D 클레이 릴스 시안"
            className="aspect-[9/16] w-full object-cover"
          />
        </div>
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            확정된 3D 클레이 스타일 레퍼런스
          </div>
          <h3 className="text-lg font-bold text-stone-100">
            무광 점토 미니어처 + 시네마틱 조명
          </h3>
          <p className="text-sm leading-relaxed text-stone-400">
            번들거리는 AI 3D 광택을 빼고 손자국이 살아있는 매트 클레이 질감으로
            통일합니다. 매 화 가장 긴장되는 선택지에서 끊고 댓글로 다음 화를
            결정하는 한드식 연재로 운영합니다.
          </p>
          <p className="text-xs text-stone-500">
            ※ 1단계 슬라이드툰 계정 A를 궤도에 올린 뒤, &quot;2단계 3D 클레이 릴스 탭
            구현하자&quot;라고 말씀하시면 바로 이어서 구축합니다.
          </p>
        </div>
      </div>
    </div>
  );
}
