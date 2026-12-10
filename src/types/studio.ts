export type BubbleStyle =
  | "speech"
  | "thought"
  | "narration"
  | "title"
  | "cliffhanger";

export type BubbleTail =
  | "bottom-left"
  | "bottom-right"
  | "top-left"
  | "top-right"
  | "none";

export type FontOption = "gaegu" | "hi-melody" | "dongle" | "gothic";

export interface TextOverlay {
  id: string;
  text: string;
  style: BubbleStyle;
  tail: BubbleTail;
  /** 캔버스 가로 대비 좌측 위치 (%) */
  x: number;
  /** 캔버스 세로 대비 상단 위치 (%) */
  y: number;
  /** 캔버스 가로 대비 너비 (%) */
  width: number;
  /** 기준 1080px 폭에서의 폰트 크기 (px) */
  fontSize: number;
  fontFamily: FontOption;
  color: string;
  bgColor: string;
  /** 손그림 느낌을 위한 미세 기울기 (deg) */
  rotation: number;
}

export interface SlideCut {
  id: string;
  index: number;
  /** content/slide-toon/<episodeId>/ 기준 상대 파일명 */
  imageFile: string;
  /** 이미지 생성에 사용된 프롬프트 (재생성/에이전트 협업용) */
  imagePrompt: string;
  /** 종이 질감 오버레이 적용 여부 */
  paperGrain: boolean;
  /** 컷별 말풍선/텍스트 레이어 */
  overlays: TextOverlay[];
}

export interface Episode {
  id: string;
  title: string;
  /** 단편 공감형 vs 2~3부작 한드식 미니 연재 */
  seriesType: "standalone" | "mini-series";
  /** 미니 연재 시 표기 라벨 (예: "1/3화") */
  partLabel?: string;
  /** 캐릭터 레퍼런스 시트 경로 (content/ 기준 상대 경로) */
  characterSheet?: string;
  /** 인스타 업로드용 본문/해시태그 메모 */
  instagramCaption: string;
  createdAt: string;
  updatedAt: string;
  slides: SlideCut[];
}

export interface EpisodeSummary {
  id: string;
  title: string;
  seriesType: "standalone" | "mini-series";
  partLabel?: string;
  slideCount: number;
  thumbnailFile?: string;
  updatedAt: string;
}

export interface StudioStatus {
  hasGeminiApiKey: boolean;
  nanoBananaModel: string;
}
