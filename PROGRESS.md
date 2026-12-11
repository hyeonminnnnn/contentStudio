# Content Studio 진행 현황 (PROGRESS)

> 회사(평일) ↔ 집(주말) 환경에서 새 Antigravity 세션을 열었을 때,
> **"PROGRESS.md 읽고 이어서 진행하자"**라고 입력하면 지금까지의 맥락과 규칙이 100% 복원됩니다.

---

## 1. 브랜드 및 운영 전략 (확정)
- **계정 A (메인 집중)**: **`AI SYNC`** (`@ai.sync.kr`, 크리에이터 계정 전환 완료)
  - **로고**: 2번 시안 `Editorial Swiss` (블랙 `#09090b` × 옐로우 `#fde047` 무선 펄스 3바, `/logo-lab`에서 `1000×1000` PNG 추출 가능)
  - **3대 고정 코너**: `FREE ALT`(무료 대안) / `AI NEWS`(해외 최신 속보) / `AI SKILL`(실전 자동화·직접 제작)
  - **2주 검증 실험 기준**: 앞으로 2주간 **총 6개(`캐러셀 2 : 릴스 1` 황금 비율)** + 스레드(Threads) 동시 발행 후 데이터(도달·저장·프로필 방문)로 방향 판단
  - **주의 원칙**: 두 번째 계정(B)은 `AI SYNC` 2주 실험 종료 전까지 파지 않기 / 제작사 공식 소스 + 출처 표기 + 원본 음소거 원칙 준수 / 인스타 캡션 해시태그는 최대 5개 이내
- **DM 정리본 & 수익화 방향**:
  - 게시물별 3분 사용법 정리본은 **노션(Notion) 공개 링크**로 가볍게 운영
  - 추후 직접 만드는 미니게임/유틸리티는 **100% 프론트엔드 정적 HTML** (**Cloudflare Pages** 무료 티어: 트래픽 무제한 + 상업적 이용 허용, `deploy/` 폴더 배포) → 초반에는 `@ai.sync.kr` 팔로우 유도에 집중하고, 트래픽 상승 시 크티(CTEE) 커피 후원 링크 확장

---

## 2. 완료된 작업 (2026-12-11 업데이트)
- [x] 로컬 웹 대시보드(`d:\myproject\content-studio`, Next.js + TypeScript + `ffmpeg-static`) 구축 및 GitHub 연동 (`https://github.com/hyeonminnnnn/contentStudio.git`)
- [x] **매거진 & 영상 커버 스튜디오 (`MagazineStudio`)** 완성
  - [x] 4:5 캐러셀(`1080×1350`) ↔ 9:16 릴스(`1080×1920`) 비율 전환 & `3:4` 프로필 그리드 크롭선 가이드(좌우 96px 안전 여백)
  - [x] 카드별 제목/설명 글자 크기 실시간 슬라이더 + 한국어 어절 단위 줄바꿈(`word-break: keep-all`)
  - [x] `ffmpeg-static` 기반 원클릭 MP4 어그로 영상 합성 Export (`/api/magazine/render-video`)
  - [x] 5종 매거진 레이아웃(`video-cover`, `media-slide`, `clean-compare`, `key-points`, `magazine-cta`)
  - [x] `/logo-lab` 브랜드 로고 4종 비교 및 `1000×1000` PNG 다운로드 페이지
- [x] **1호 게시물 (`mag-001`, `FREE ALT` — ChatCut Desktop)**: 인스타 업로드 완료 (`dm-guide.md` 준비 완료)
- [x] **2호 게시물 (`mag-002`, `AI NEWS` — Google Workspace Minis 12/9 발표)**: 인스타 + 스레드(Threads) 업로드 완료 (`정식 출시` → `출시` 반영)
- [x] **3호 게시물 (`AI SKILL` — `gamedev-skills/awesome-gamedev-agent-skills` 14.3k★ 실전 3D 타코야키 게임)**:
  - [x] 단일 HTML 3D 타코야키 게임 완성본 제작: `public/games/takoyaki-v2.html` *(기존 프로토타입 `public/games/takoyaki.html` 별도 보존)*
  - [x] 적용 스킬 규칙: `threejs-scene-setup` (r187 CDN `importmap`, `THREE.Timer`, `setAnimationLoop`), `threejs-materials-lighting` (`RoomEnvironment` IBL, `PCFShadowMap`, `SRGBColorSpace`), `game-feel` (`trauma²` 쉐이크, 임계감쇠 카메라), `audio-design` (Web Audio ASMR 버터·반죽·꼬치·동전 + 리미터)
  - [x] 핵심 구현 기능:
    - 3단계 카메라 전환: **카운터(눈 오는 겨울밤 + 귀여운 파스텔 모찌 손님 + 돼지 저금통)** ↔ **제작판(8구 대형 주물팬 + 커서 추적 버터·주전자·뒤집기)** ↔ **접시 토핑 클로즈업**
    - **진짜 부위별 표면 열전도 굽기**: 철판 바닥에 닿은 아랫면만 천천히 익고, `Quaternion` 회전(클릭 탭 + 스와이프)으로 익은 면이 올라오며 넘친 반죽이 말려들어감 (`batter >= 0.88` 가득 채워야 굴림 가능)
    - **직접 드래그 접시 담기**: `접시담기` 드래그 시 하단 독 자동 반투명/통과(`carry-ghost`) + 나무 배 접시 위 놓은 위치 그대로 안착(겹쳐 쌓기 지원)
    - **개별 알 국소 토핑 & 자유 드로잉**: 소형 일본 하케 평붓 소스 레이어링, 접시 전체 자유 마요 드로잉, 3종 대패 결 반투명 가쓰오부시(타코야키 윗면 안착 + 하늘거림), 파래가루
    - **10분 영업 모드(손님 대기줄·주문 수량 제한·제작판 미니 인내심 바) + 자유 만들기 모드(시간 무제한·최대 12알·100점 평가)**
    - **열전사 종이 영수증 정산 화면**: 톱니 절취선, 발행일시, 빨간 도장, 바코드 SVG, `@ai.sync.kr · 이 게임 제작법 보기 →` 단일 팔로우 CTA
  - [x] 최종 폴리싱 및 배포 패키지 완료:
    - [x] **영수증 내 내가 만든 타코야키 3D 스냅샷 사진(영업 모드는 베스트 서빙 접시 자동 저장) + `[영수증 이미지 저장]` 1클릭 PNG 다운로드** (`preserveDrawingBuffer: true` + 720×1160 고해상도 톱니 영수증 카드 생성)
    - [x] 360° 자유 방향 스와이프 뒤집기, 수평 액면 반죽 붓기 + 가장자리 노릇함 & 상태 링 시인성 보정, 과익힘(1.08+) 수축·쪼글아듦 변형, 화력 `약불 / 중불 / 강불` 재구성
    - [x] 자연스러운 한국어 구어체 손님 반응(넣은 재료별 자동 조사 처리 + 팁 조용히 합산), `토핑하기` 완료 강조 & 토핑 뷰 인내심 바, `접시담기` 1:1 바닥 그림자 마커, **서빙 완료 시 모찌 손님 반달 눈웃음(`^ ^`) + 볼터치 전환**
    - [x] **실제 녹음 Foley ASMR 사운드 7종 44.1kHz 원음 최적화 & 인라인 번들링**(`deploy/takoyaki/sfx/`): 소스 붓질(`sauce.mp3`), 마요네즈 연속 짜기(`mayo.mp3`), 파래·가쓰오 3종(`sprinkle1~3.mp3`), 열전사 영수증 출력음(`receipt.mp3`), 12초 심리스 겨울밤 거리 공기 루프(`ambience.mp3`), 뒤집기 무음 처리, 재료 연속 투하 지글 쿨다운
    - [x] 모바일 실기기 버그 수정 완료: 주전자 손잡이 겹침 해제, 모바일 `접시담기` 철판 잔존 버그(`isBeingCarried`) 해결, 상단 가이드 바 말줄임표(`...`) 제거 & 간결한 문구 정리
    - [x] **Cloudflare Workers Static Assets 배포 완료 (무료 · 트래픽 무제한 · 상업 허용 · `wrangler.jsonc`로 `deploy/` 폴더만 단독 서빙)**:
      - **메인 허브**: `https://ai-sync-play.aisync.workers.dev/`
      - **타코야키 게임 직통 링크**: **`https://ai-sync-play.aisync.workers.dev/takoyaki`**
      - `git push origin main` 시 20~30초 자동 재배포 연동 완료

---

## 3. 다음 할 일 (주말에 집에서 바로 이어서 진행!)
1. **3호 게시물 (`mag-003`, `AI SKILL` · 첫 `9:16` 릴스 & 유튜브 쇼츠 + 스레드 동시 업로드)**:
   - **실제 게임 플레이 링크**: `https://ai-sync-play.aisync.workers.dev/takoyaki`
   - 15~20초 바이럴 릴스 대본·촬영 컷리스트 작성 및 녹화/편집 (0~2초 버터 녹이고 주전자 기울여 굽는 3D 플레이 후킹 → 360° 뒤집기·마요 하트·가쓰오부시·모찌 손님 `^ ^` 눈웃음·열전사 영수증 출력 → *"직접 해보실 게임 링크 + 사용한 14k★ AI 게임 스킬 정리본은 댓글에 '타코'"*)
   - `content/magazine/mag-003/dm-guide.md` 작성 (라이브 게임 링크 + `https://github.com/gamedev-skills/awesome-gamedev-agent-skills` 설치법 + 실제 제작 프롬프트 + 노션 정리본용 초안)
2. **2주 실험(6개 발행) 종료 후**:
   - 조회수·저장·댓글 데이터 점검 후 `AI SYNC` 확장 또는 크티(CTEE) 커피 후원·유료 템플릿 전환 판단
