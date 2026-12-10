export type CardTheme = "dark-neon" | "editorial-light" | "navy-cyber";

export type CardLayout =
  | "cover"
  | "compare"
  | "prompt"
  | "checklist"
  | "cta";

export interface CardSlide {
  id: string;
  layout: CardLayout;
  /** 상단 작은 카테고리/단계 배지 (예: "STEP 01", "BEFORE vs AFTER") */
  eyebrow: string;
  /** 메인 제목 (줄바꿈 지원) */
  headline: string;
  /** 제목 중 포인트 컬러로 강조할 단어 (선택) */
  highlightWord?: string;
  /** 보조 설명 문구 */
  body?: string;
  /** compare 레이아웃용: 나쁜 예시 */
  beforeTitle?: string;
  beforeText?: string;
  /** compare 레이아웃용: 좋은 예시 */
  afterTitle?: string;
  afterText?: string;
  /** prompt 레이아웃용: 복붙 프롬프트/코드 블록 */
  codeLabel?: string;
  codeBlock?: string;
  tipText?: string;
  /** checklist 레이아웃용: 항목 리스트 */
  items?: Array<{ title: string; desc: string }>;
  /** cta 레이아웃용: 댓글 유도 키워드 배지 */
  ctaKeyword?: string;
  ctaSubtext?: string;
}

export interface CardDeck {
  id: string;
  title: string;
  theme: CardTheme;
  /** 상단/하단 브랜딩 계정 핸들 (예: "@dev.ai.lab") */
  accountHandle: string;
  /** 하단 시리즈 태그 (예: "현직 개발자의 실전 AI") */
  seriesName: string;
  /** 인스타 본문 & SEO 키워드 & 해시태그 */
  instagramCaption: string;
  createdAt: string;
  updatedAt: string;
  slides: CardSlide[];
}

export interface CardDeckSummary {
  id: string;
  title: string;
  theme: CardTheme;
  slideCount: number;
  updatedAt: string;
}
