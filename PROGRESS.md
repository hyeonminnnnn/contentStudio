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
  - 추후 직접 만드는 미니게임/유틸리티는 **100% 프론트엔드 정적 HTML** (GitHub Pages / Vercel 무료 티어, 서버비·보안 리스크 0원) + **`☕ 개발자에게 커피 사주기`**(Cttee/토스 등) 버튼 연동

---

## 2. 완료된 작업 (2026-12-10 기준)
- [x] 로컬 웹 대시보드(`d:\myproject\content-studio`, Next.js + TypeScript + `ffmpeg-static`) 구축 및 GitHub 연동 (`https://github.com/hyeonminnnnn/contentStudio.git`)
- [x] **매거진 & 영상 커버 스튜디오 (`MagazineStudio`)** 완성
  - [x] 4:5 캐러셀(`1080×1350`) ↔ 9:16 릴스(`1080×1920`) 비율 전환 & `3:4` 프로필 그리드 크롭선 가이드(좌우 96px 안전 여백)
  - [x] 카드별 제목/설명 글자 크기 실시간 슬라이더 + 한국어 어절 단위 줄바꿈(`word-break: keep-all`)
  - [x] `ffmpeg-static` 기반 원클릭 MP4 어그로 영상 합성 Export (`/api/magazine/render-video`)
  - [x] 5종 매거진 레이아웃(`video-cover`, `media-slide`, `clean-compare`, `key-points`, `magazine-cta`)
  - [x] `/logo-lab` 브랜드 로고 4종 비교 및 `1000×1000` PNG 다운로드 페이지
- [x] **1호 게시물 (`mag-001`, `FREE ALT` — ChatCut Desktop)**: 인스타 첫 업로드 완료 (`dm-guide.md` 준비 완료)
- [x] **2호 게시물 (`mag-002`, `AI NEWS` — Google Workspace Minis 12/9 공식 발표)**: 6장 풀세트 + 초고화질 이미지 커버 + DM 정리본(`dm-guide.md`) 준비 완료

---

## 3. 다음 할 일 (바로 이어서 진행)
1. **내일(금요일 점심 11:30~12:30 또는 퇴근길 18:00~20:00)**:
   - `mag-002` (Google Workspace Minis, 6장) 일괄 PNG Export 후 인스타(+스레드) 발행
2. **이번 주말(집 PC에서 `git pull && npm install && npm run dev`)**:
   - **3호 게시물 (`AI SKILL` · 첫 `9:16` 릴스 & 유튜브 쇼츠 동시 업로드)** 제작:
     - 최신 AI 게임 제작 스킬/프롬프트 활용해 **모바일 한 손 터치 고퀄 단일 HTML 미니게임** 제작 *(촌스러운 벽돌깨기 금지, 타격감·네온/물리엔진·효과음 포함)*
     - 정적 호스팅(GitHub Pages 또는 Vercel) 배포 + 결과 화면에 **`@ai.sync.kr` & 커피 사주기 버튼** 탑재
     - **15~20초 `9:16` 릴스** 제작 (0~3초 화려한 플레이 선공개 → 제작 과정 배속 → *"게임 링크 + 스킬/프롬프트는 댓글에 '게임'"*)
3. **2주 실험(6개 발행) 종료 후**:
   - 조회수·저장·댓글 데이터 점검 후 `AI SYNC` 확장 또는 계정 B / 마이크로 웹 서비스 전환 판단
