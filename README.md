# MOVK STUDIO 홈페이지

브랜드 홈페이지 · 비주얼 · 웹앱/앱 제작 스튜디오 **MOVK STUDIO**(주식회사 모브케이)의 사이트입니다.
영어 · 한국어 · 일본어 3개 언어, 4페이지(메인 / 작업 / 소개 / 문의). 빌드는 외부 패키지 없이 Node만으로 하고, 화면의 움직임에만 GSAP · Lenis 사본(`src/assets/vendor/`)을 씁니다.

구성은 [Plus X](https://www.plus-ex.com/experience)의 뼈대(검은 바탕, 전면 슬라이드, 큰 윤곽선 글자 필터, 세로형 썸네일 3열)와 [NOWCOS](https://www.nowcos.com/ko)의 큰 글자 구역을 따르고, 문구·사진·로고는 모두 자체 제작입니다.

- 사이트: https://movk0808.github.io/movk-studio/
- 저장소: https://github.com/movk0808/movk-studio (main에 올리면 1분 안에 자동 배포)

## 바로 시작하기

```bash
npm run dev
```

http://localhost:5176 에서 미리보기가 열립니다. `src/`를 고치면 자동으로 다시 만들어집니다.

```bash
npm run build
```

배포용 폴더 `dist/`를 만듭니다. 호스팅에는 `dist/` 안의 내용만 올리면 됩니다.

Node 18 이상이 필요합니다. `npm install`은 필요 없습니다.

## 폴더 구조

| 폴더 | 내용 |
|---|---|
| `src/data/site.js` | 이메일, 언어 순서, 메인 슬라이드·주요 작업 목록 등 **설정** |
| `src/data/works.js` | **작업 사례** 목록 (제목·설명 3개 언어, 사진·영상 경로) |
| `src/data/i18n/` | **문구** (`en.js`, `ko.js`, `ja.js`) |
| `src/templates/` | 페이지 틀. `layout.html`(공통 뼈대), `partials/`(상단·하단), `pages/`(페이지별 내용) |
| `src/styles/` | 스타일. `1-base.css`(색·글꼴·상단·메뉴·하단), `2-home.css`(메인), `3-pages.css`(작업·소개·문의), `4-motion.css`(로딩 화면·전환 막) |
| `src/scripts/` | 동작. `1-app.js`(언어·메뉴), `2-home.js`(슬라이드), `3-work.js`(필터·상세), `4-pages.js`(소개·문의), `9-motion.js`(모든 움직임) |
| `src/assets/` | 로고(`brand/`), 스튜디오 비주얼(`studio/`), 작업 사진·영상(`work/<slug>/`), 모션 라이브러리(`vendor/`) |
| `scripts/` | `build.js`(사이트 만들기), `dev.js`(미리보기), `media.js`(사진·영상 변환), `grade.js`(공통 톤 계산) |
| `dist/` | 만들어진 결과물. **직접 고치지 않습니다** (다시 만들면 덮어씁니다) |

## 자주 하는 수정

| 하고 싶은 일 | 고칠 곳 |
|---|---|
| 문구 바꾸기 | `src/data/i18n/ko.js` (영어 `en.js`, 일본어 `ja.js`). 같은 키를 세 파일에서 함께 고칩니다 |
| 이메일 바꾸기 | `src/data/site.js` 의 `email` |
| 작업 사례 추가 | `src/data/works.js` 에 항목 하나 추가, 사진은 `src/assets/work/<slug>/` 에 넣기 |
| 메인 슬라이드 바꾸기 | `src/data/site.js` 의 `hero` (작업 slug + 가로 이미지. `video`를 적으면 그 장면은 영상으로 재생되고 `seconds`만큼 머뭅니다) |
| 메인 '주요 작업' 3개 바꾸기 | `src/data/site.js` 의 `featured` |
| 메인 사진 비교(Before/After) 바꾸기 | `src/data/site.js` 의 `compare` (4칸: 1·4번 가로 16:9, 2·3번 세로 3:4). 사진은 `src/assets/compare/<id>-b.webp`(받은 그대로), `<id>-a.webp`(다시 만든 컷). 변환은 `scripts/media.js` 의 `pair(...)` 줄 |
| 색 바꾸기 | `src/styles/1-base.css` 맨 위 `:root` 의 값 |
| 글자 크기 바꾸기 | `src/styles/1-base.css` 맨 위 `:root` 의 `--t-1` ~ `--t-10` (모든 글자가 이 열 단계 중 하나를 씁니다) |
| 메뉴 항목 바꾸기 | `src/templates/partials/header.html`(상단 바로 가기 + 전체 화면 메뉴) 과 `footer.html` |
| 사진·영상의 톤 바꾸기 | `scripts/grade.js` 맨 위의 값. 고친 뒤 `npm run media` |

## 작업 사례 사진·영상 만들기

원본 사진·영상을 **하나의 톤**으로 보정하고 사이트 규격(썸네일 세로 5:8, 가로 최대 2400px)으로 바꾸는 스크립트입니다. 사례의 자료를 바꿀 때만 실행합니다.

기준 톤은 KLOZET 캠페인 룩입니다: 차가운 청회색 배경, 채도를 낮춘 색, 어두운 부분의 옅은 청록 기운, 선명한 색은 주홍·주황 하나. 계산은 `scripts/grade.js`에 있고 사진·움직이는 WebP·영상에 똑같이 적용됩니다(회색 부분을 청회색 기준으로 맞춤 → 포인트 색과 피부색 외 채도 낮춤 → 대비). 새로 만드는 이미지·영상·인물도 이 룩의 프롬프트(`영상에이전트/01_기획/KLOZET/20261125-KLOZET-캠페인룩-프롬프트.md`)로 생성합니다.

```bash
npm run media
```

- ffmpeg가 설치되어 있어야 하고, 환경변수 `SHARP_DIR`에 [sharp](https://sharp.pixelplumbing.com/)가 설치된 폴더를 지정합니다.
- 원본 위치와 변환 규칙은 `scripts/media.js` 안에 한 줄씩 적혀 있습니다.
- 일부만 다시 만들 때는 `ONLY=oxybag/ node scripts/media.js` 처럼 저장 경로에 들어갈 글자를 넘깁니다. 미리보기 서버가 켜져 있을 때는 `build.js`를 따로 돌리지 않습니다(서버가 알아서 다시 빌드).
- OXYBAG(골프 클럽 보호 커버) 사례의 원본은 상위 폴더의 `references/mov-k-com/`(mov-k.com에서 받아 둔 사진·GIF)입니다. GIF는 가벼운 영상(mp4)으로 바꿔 씁니다. 사진 4장(대표 컷, 장갑 컷, 펼친 컷, 옆모습)은 원본을 참조로 캠페인 룩에 맞춰 다시 만든 컷이고 원본은 상위 폴더 `outputs/images/20261202-oxybag-*-campaignlook.png`에 있습니다.
- **기존 사진을 다시 만들 때는 제품이 달라지면 안 됩니다.** 원본 사진을 참조 이미지로 넣고, 모양·부품·로고·글자를 프롬프트에 적어 잠근 뒤, 결과를 원본과 확대해서 대조합니다. 작은 글자(예: OXYBAG 아래 `オキシバッグ`, `SEOUL`)는 생성 모델이 자주 틀리므로 틀리면 원본대로 바로잡은 뒤에만 씁니다.
- 메인의 사진 비교(Before/After)에 쓰는 사진은 `src/assets/compare/`에 있습니다. Before는 받은 사진을 **보정 없이** 크기만 맞춘 것이고(톤을 손대면 비교가 거짓이 됩니다), After는 다시 만든 컷입니다. 아이언비니 원본은 `Desktop/영상에이전트/00_레퍼런스/아이언비니/패키지_20261202/`(휴대폰 사진), 다시 만든 컷은 `…/02_이미지/아이언비니/와디즈새소식/`.
- 스튜디오 키 비주얼(붉은 도형 조형물, 촬영장 전경, 인물 컷)과 메인 영상(Kling 2.5, 5초)은 Magnific에서 생성했습니다. 원본은 상위 폴더의 `outputs/images/20261130-*-campaignlook*.png`, `outputs/videos/20261130-movk-studio-hero-campaignlook.mp4`, 프롬프트 기록은 `outputs/log.md`. 원본 폴더를 환경변수 `GEN_DIR`로 넘기면(파일 이름 `hero.mp4`, `hero.png`, `k-detail.png`, `bts.png`, `person.png`) 스튜디오 비주얼도 다시 만듭니다.

## 움직임 (모션)

전부 `src/scripts/9-motion.js` 한 파일에 있고, 파일 맨 위에 ①~⑧ 번호로 어디가 무엇인지 적혀 있습니다.

| 움직임 | 설명 |
|---|---|
| ① 로딩 화면 | 방문 후 첫 페이지에서 한 번. 네 도형이 차례로 찍히고 숫자가 100까지 올라간 뒤 화면이 위로 걷힙니다 |
| ② 페이지 전환 | 메뉴·링크를 누르면 주홍 막과 검은 막이 차례로 덮고, 다음 페이지에서 걷힙니다 |
| ③ 메인 슬라이드 | 첫 장면은 영상(5초)이고, 새 장면이 아래에서 열리며 덮습니다. 번호 옆 세로선이 남은 시간을 보여 줍니다 |
| ④ 스크롤 등장 | 제목은 줄 단위로 올라오고, 본문은 떠오르고, 사진은 아래에서 위로 열립니다 |
| ⑤ 작업 썸네일 | 작업마다 정한 색 블록(`works.js`의 `tone`)이 먼저 뜨고, 블록이 빠지며 사진이 드러납니다 |
| ⑥ 메뉴 · 상세 화면 | 위·아래에서 펼쳐지고 내용이 차례로 나타납니다 |
| ⑦ 마우스 원 | 작업 썸네일 위에서 주홍 원이 마우스를 따라다닙니다 (마우스가 있는 기기만) |
| ⑧ 사진 비교 | 메인의 Before/After. 화면에 들어오면 가운데 선이 열리고 천천히 좌우로 오갑니다. 마우스를 올려 움직이면 선이 따라오고, 휴대폰에서는 좌우로 끌거나 톡 누릅니다. 키보드는 선에 초점을 두고 ←→. 직접 조작하는 부분은 `2-home.js`, 저절로 움직이는 부분은 `9-motion.js` |

- 속도·간격을 바꾸려면 각 줄의 `duration`(초)과 `stagger`(요소 사이 간격)를 고칩니다.
- 운영체제의 '움직임 줄이기' 설정이 켜져 있으면 모든 움직임을 끄고 내용을 바로 보여 줍니다.
- 라이브러리: [GSAP](https://github.com/greensock/GSAP) 3.15.1 (ScrollTrigger, SplitText 포함, 상업용 무료 라이선스), [Lenis](https://github.com/darkroomengineering/lenis) 1.3.29 (MIT). 새 버전으로 바꾸려면 `src/assets/vendor/`의 파일을 교체합니다.

## 디자인 기준

- 색: 따뜻한 흑연색 바탕 `#121110` + MOVK 주홍 `#C43219` 한 가지 (어두운 바탕 위에서는 `#E4492F`). 사진·영상은 모두 차가운 청회색 캠페인 룩
- 글자 크기는 열 단계(`--t-1` ~ `--t-10`)만 씁니다. 누르는 곳(상단 메뉴·언어·버튼)은 높이 44~48px 이상
- 글꼴: Archivo(라틴) + Noto Sans KR / JP. 굵기는 300 · 400 · 500 · 600만 사용
- MOVK 심볼의 네 도형(■ ● ▼ K)을 번호·불릿 대신 씁니다 (`layout.html`의 `#mk-1` ~ `#mk-4`)
- 그라데이션 장식·이모지·느낌표 문구를 쓰지 않습니다 (unslop 기준)
- 화면 너비에 비례해 글자와 여백이 커집니다. 폭을 고정하지 않습니다

## 아직 정해지지 않은 것

- 문의 양식은 서버로 전송되지 않습니다. 입력 내용을 정리해 복사하게 하고, 이메일로 받습니다.
- 개인 도메인은 아직 연결하지 않았습니다. 연결할 때는 저장소 Settings → Secrets and variables → Actions → Variables에 `CUSTOM_DOMAIN`(예: `movkstudio.com`)을 넣고, Settings → Pages에서 같은 도메인을 입력합니다.