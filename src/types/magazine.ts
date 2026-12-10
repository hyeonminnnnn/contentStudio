export type MagazineLayout =
  | "video-cover"
  | "media-slide"
  | "clean-compare"
  | "key-points"
  | "magazine-cta";

export type MagazineAspect = "4:5" | "9:16";

export type MagazineTheme = "obsidian" | "paper";

export interface CompareRow {
  label: string;
  left: string;
  right: string;
}

export interface MagazineSlide {
  id: string;
  layout: MagazineLayout;
  /** 미디어 파일명 (content/magazine/<deckId>/ 기준, mp4/webm/png/jpg/webp) */
  mediaFile: string;
  mediaType: "none" | "image" | "video";
  /** 캡처/영상 준비 가이드 (미디어가 비어있을 때 표시) */
  mediaGuide?: string;
  /** 상단 작은 태그 (선택, 과도하게 쓰지 않음) */
  tag?: string;
  /** 메인 어그로/핵심 1~2줄 */
  headline: string;
  /** 메인 제목 폰트 크기 수동 지정 (1080px 기준, 미지정 시 레이아웃 기본값) */
  headlineSize?: number;
  /** 포인트 컬러로 강조할 핵심 단어 */
  highlightWord?: string;
  /** 하단 짧은 1~2줄 설명 */
  subline?: string;
  /** 하단 설명 폰트 크기 수동 지정 (1080px 기준, 미지정 시 레이아웃 기본값) */
  sublineSize?: number;
  /** clean-compare 전용 */
  leftHeader?: string;
  rightHeader?: string;
  compareRows?: CompareRow[];
  /** key-points 전용 (인사이트·전망 요약 리스트) */
  points?: Array<{ title: string; desc: string }>;
  /** magazine-cta 전용 */
  ctaKeyword?: string;
}

export interface MagazineDeck {
  id: string;
  title: string;
  theme: MagazineTheme;
  aspect: MagazineAspect;
  brandName: string;
  accountHandle: string;
  /** 참고 원문/툴 공식 URL 메모 */
  sourceUrl?: string;
  instagramCaption: string;
  createdAt: string;
  updatedAt: string;
  slides: MagazineSlide[];
}

export interface MagazineDeckSummary {
  id: string;
  title: string;
  theme: MagazineTheme;
  aspect: MagazineAspect;
  slideCount: number;
  updatedAt: string;
}
