# Echo — 전화영어 · 발음교정 웹앱

> **말하고, 교정받고, 원어민처럼.**
> 고급 영어 학습자(영어 교사)를 위한 **모바일 우선(iPhone Safari PWA) 전화 영어 코치**입니다.
> 실제 대화를 나누면서 ①원어민식 표현 교정 ②단어·음소 단위 발음/강세/억양 피드백 ③원어민 음성 모델을 한 화면에서 받습니다.

- **스택**: Next.js 15 (App Router) · TypeScript · Tailwind CSS 3 · Web Audio / MediaRecorder · OpenAI (Whisper · GPT · TTS) · (선택) Azure Speech Pronunciation Assessment
- **배포**: 로컬 `npm run dev` / Vercel zero-config 배포
- **설계 원칙**: OpenAI 키만 있으면 **모든 기능이 바로 동작**하고, Azure는 설정에서 켜는 **선택 기능**입니다.

---

## 1. 1분 만에 실행하기

```bash
cd english-phone-coach
npm install
cp .env.example .env.local     # OPENAI_API_KEY=sk-... 입력
npm run dev
```

→ 브라우저에서 <http://localhost:3000> 접속 → 마이크 허용 → 마이크 버튼을 눌러 통화 시작.

> Node.js **18.18 이상** 필요 (권장 20/22 LTS).
> 로컬에서도 마이크는 `localhost` 또는 HTTPS에서만 동작합니다(브라우저 보안 정책).

### 키를 넣는 두 가지 방법

| 방법 | 설정 위치 | 특징 |
| --- | --- | --- |
| **A. 서버 키** | `.env.local` 또는 Vercel 환경변수 `OPENAI_API_KEY` | 앱을 쓰는 모든 기기에서 바로 동작. 배포용으로 권장 |
| **B. BYOK (내 키)** | 앱 우측 상단 **⚙ Settings → API key** | 키가 **내 브라우저(localStorage)에만** 저장되고, 요청마다 HTTPS 헤더(`x-openai-key`)로만 전송. 서버·로그·저장소에 남지 않음 |

둘 다 없으면 앱이 "Add your OpenAI API key" 안내와 함께 설정 화면을 열어 줍니다.

---

## 2. 1분 Vercel 배포

### 방법 1 — GitHub 연동 (권장, 이후 자동 배포)

1. <https://vercel.com/new> → **Import Git Repository** → 이 저장소 선택
2. **Environment Variables** 에 `OPENAI_API_KEY` 추가 (선택: `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`)
3. **Deploy** 클릭 → 끝. `https://<프로젝트>.vercel.app` 주소로 바로 사용

### 방법 2 — CLI

```bash
npm i -g vercel
vercel            # 프로젝트 연결
vercel env add OPENAI_API_KEY   # 값 입력 (Production/Preview/Development)
vercel --prod
```

> ⚠️ 마이크는 **HTTPS에서만** 동작합니다. Vercel 주소(`https://…`)는 자동으로 HTTPS이므로 그대로 사용하면 됩니다.

---

## 3. iPhone에서 앱처럼 쓰기 (홈 화면 추가)

1. Safari에서 배포 주소 접속
2. 하단 **공유** 버튼 → **홈 화면에 추가**
3. 홈 화면의 **Echo** 아이콘 실행 → 상태바까지 꽉 찬 전체 화면(standalone)으로 실행됩니다.

- `public/manifest.json` + `apple-mobile-web-app-*` 메타태그 + 180/192/512/1024 아이콘이 포함되어 있습니다.
- 첫 실행 시 **마이크 허용**을 눌러 주세요. 거부했다면 Safari 주소창의 **aA → 웹사이트 설정 → 마이크 → 허용** 후 새로고침.
- iOS는 자동재생을 제한합니다. 앱은 **첫 탭에서 무음 오디오로 재생을 잠금 해제**하고, 그래도 막히면 말풍선에 **"Tap to hear"** 버튼이 나타납니다.

---

## 4. 화면과 사용법

```
┌──────────────────────────────┐
│ Echo  ·  ⚙ Settings  ⟲ 리뷰  │
│ ┌──────────────────────────┐ │
│ │  ◉  Free Talk   ● LIVE   │ │  ← 통화 카드: 상태 · 타이머 · 실시간 파형
│ │  00:42      nova · 1.00× │ │
│ │  ▁▂▅▇▅▃▂▁▂▅▇▅▂▁          │ │
│ └──────────────────────────┘ │
│  코치 말풍선 (▶ Replay)       │
│  내 말풍선 (녹음 길이·시각)     │
│   └ Coach notes ▾            │  ← 접이식 피드백 카드
│      Accuracy 88 · Fluency 76│
│      단어별 점수 → 음소별 점수  │
│      Say it more naturally   │
│      Pronunciation & stress  │
│      [Play native model]     │
│ ┌──────────────────────────┐ │
│ │  ( 🎤 )   탭해서 말하기     │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

### 통화 흐름

1. **Start the call** (또는 마이크 버튼) → 코치가 시나리오에 맞는 첫마디를 음성으로 건넵니다.
2. **마이크 버튼 탭 → 말하기 → 다시 탭**하면 전송. (녹음 중 실시간 레벨/파형, 최대 2분)
3. 잠시 뒤 **"transcribing & coaching"** → 코치의 음성 답변이 자동 재생되고, 내 발화 아래에 **Coach notes** 카드가 열립니다.
4. 코치가 말하는 중에 마이크를 누르면 **말을 끊고 바로 답하기**(interrupt)가 됩니다.
5. 오른쪽 아래 **📵 End** 로 통화 종료, 다시 누르면 이어서 통화.

### 모드 (여섯 가지 연습 + 7번 피드백 모음집)

| 모드 | 내용 |
| --- | --- |
| 1. 📖 **문학 작품 낭독** | 고전 영미문학 한 토막(2~4문장, 35~65단어)을 화면에 띄우고 낭독 → **원문과 단어 단위 대조**(빠뜨림·치환·오독) + 발음/억양 교정 |
| 2. 💬 **자유 주제 대화** | 코치가 먼저 말을 걸고 한 턴마다 질문 하나로 대화를 끌고 갑니다. 주제를 직접 적어 둘 수도 있고, 비우면 코치가 고릅니다 |
| 3. 🗣️ **한 문장 따라 읽기** | 실제로 쓰는 짧은 미국식 문장 하나(18개)를 듣고 그대로 따라 읽기 → 그 한 문장의 단어 정확도·발음·강세·연음만 집중 교정 |
| 4. 🎬 **상황별 실전 대화** | 카페·호텔·공항·레스토랑·약국·교환/환불·스몰토크(7가지) 중 하나를 고르면 코치가 상대역(바리스타·프런트·게이트 직원…)을 맡아 실제처럼 주고받고 피드백 |
| 5. 📰 **경제 기사 읽기** | CNBC 경제·시장 기사를 **다섯 줄**로 다듬어 띄우고, 원어민 음성(`들어보기`)으로 먼저 듣고 따라 읽기 → 원문 대조 + 숫자·기업명·경제 용어 발음/끊어 읽기 교정 |
| 6. 📸 **사진 지문 읽기** | 수업 자료(교재·유인물·워크시트)를 **사진으로 찍어 올리면** 비전 모델이 영어 지문만 뽑아 카드로 띄웁니다. 필요 없는 줄은 ‘고치기’에서 지우고, `들어보기`로 먼저 듣고 따라 읽기 → 지문 대조 + 발음·억양 교정. 올렸던 지문은 기기에 남아 다시 연습 가능 |
| 7. 🗂️ **피드백 모음집** | 연습하며 코치가 짚어 준 발음·표현·억양·어휘·낭독 오류를 한곳에 모아 보기. 종류별 필터, 복습 완료 체크, 개별 삭제, 원어민 음성으로 다시 듣기 |

### 🗂️ 피드백 모음집 (7번)

홈에서 **7번**을 누르면 지금까지 받은 코치 피드백만 모아 둔 화면이 열립니다.

- **쌓이는 것**: 매 턴 코치가 돌려준 `pronunciation`(발음·강세) · `natural`(자연스러운 표현) · `intonation`(억양·호흡) · `vocabulary`(써먹을 표현) · `miscues`(낭독 오류)를 한 줄씩. 날짜·모드(예: `경제 기사 · 오후 4:53`)와 기사 제목 같은 출처도 함께 남습니다.
- **저장 위치**: `localStorage`의 `echo.feedback.v1` — 세션 기록(`echo.session.v1`)과 분리돼 있어 **새 세션을 시작해도 모음집은 남습니다**. `echo.settings.v1`(OpenAI 키 포함)은 건드리지 않습니다.
- **기존 기록**: 앱을 열 때 `echo.session.v1`에 남아 있던 턴들도 함께 훑어서 아직 모음집에 없는 피드백을 채웁니다(턴 id 기반이라 두 번 쌓이지 않음).
- **복습**: 탭(전체 / 발음 / 표현 / 억양 / 어휘 / 낭독)으로 걸러 보고, `복습 안 한 것만` 토글, 항목별 `✓ 복습 완료`, `🗑` 개별 삭제, `듣기`로 원어민 발음(TTS) 재생. `모음집 비우기`는 한 번 더 확인합니다.
- **되살아나지 않게**: 모음집에 넣은 가장 최근 턴 시각을 `lastAt` 워터마크로 저장해, 지운 항목이 다음 턴에서 다시 들어오지 않습니다.

### 📖 문학 작품 낭독

화면에 **퍼블릭 도메인 고전 지문 11편**이 카드로 뜨고, 그 자리에서 소리 내어 읽으면 코치가 지문과 대조해 교정합니다.

- **지문**: *Pride and Prejudice*, *Jane Eyre*, *Wuthering Heights*, *A Tale of Two Cities*, *Frankenstein*, *The Picture of Dorian Gray*, *Little Women*, *The Adventures of Sherlock Holmes*, *The Great Gatsby*, *Mrs Dalloway*, *The Secret Garden* — 각 **2~4문장 35~65단어(약 15~30초 낭독)**. 한 턴에 끝낼 수 있는 길이로 잘랐습니다.
- **Listen**: `/api/tts`로 지문 전체를 원어민 음성으로 먼저 듣기(설정의 voice·speed 적용). 재생 중 한 번 더 누르면 정지.
- **`◀ 이전 지문` / `다음 지문 ▶`**: 앞뒤 지문으로 이동(처음·마지막에서 순환). 녹음 중에는 잠깁니다.
- **텍스트 카드**: iPhone에서 읽기 편한 세리프 16px / 줄간격 1.85, 카드 안에서 스크롤. 녹음 중에도 위에 그대로 남아 있어 지문을 보며 읽을 수 있고, 우측 상단 ⌄ 로 접었다 펼 수 있습니다.
- **교정**: ① 지문과 다른 단어(`miscues` — 놓친 단어·치환·추가) ② 발음·강세·연음(`pronunciation` — 단어·IPA·원인·드릴) ③ 호흡·끊어 읽기·억양(`intonation`)을 구분해 보여 줍니다. Azure가 켜져 있으면 지문을 기준 텍스트로 **정확도/완성도 + miscue(누락·삽입·치환)**를 채점합니다.

### 🗣️ 한 문장 따라 읽기 · 🎬 상황별 실전 대화

- **한 문장 따라 읽기**: 문장 카드에 영어 한 줄 + 짧은 한국어 뜻 + "무엇을 들어야 하는지" 한 줄. `들어보기`로 모범 음성을 듣고 `다음 문장`으로 넘깁니다. 녹음이 끝나면 그 문장이 `referenceText`(kind=`sentence`)로 코치와 Azure에 함께 전달되어, 단어 하나하나 대조한 `miscues`·`pronunciation`·`intonation`이 카드에 붙습니다.
- **상황별 실전 대화**: 칩으로 상황을 고르거나 `다음 상황`으로 넘깁니다. 화면에 상황 설명(한국어)과 코치의 첫마디(영어)가 뜨고, 카드의 `들어보기`로 그 첫마디를 미리 들을 수 있습니다. 통화 중에 상황을 바꾸면 코치가 새 상황의 대사를 말로 걸어 이어 갑니다. 선택한 상황은 `situationId`로 서버에 전달되어 프롬프트에 장면·역할·첫마디가 들어갑니다.

### 📰 경제 기사 읽기

`data/news-articles.json`에 담긴 **CNBC 경제·시장 기사 5편**이 카드로 뜨고, 다섯 줄을 소리 내어 읽으면 코치가 기사 원문과 대조해 교정합니다.

- **기사**: 달러·엔 환율, 미 10년물 국채 금리, 블랙프라이데이/사이버먼데이 소비, 메이시스 실적 가이던스, 다우·나스닥 마감 — 각 기사를 **다섯 문장(60~90단어, 약 30초 낭독)** 으로 다듬어 한 줄에 한 문장씩 띄웁니다. 헤드라인 · `CNBC · 날짜` · 한국어 한 줄 요약 · 다섯 줄 본문 · 읽기 팁(숫자·용어·끊어 읽기).
- **들어보기**: `/api/tts`로 기사 전체를 원어민 음성으로 먼저 듣기(설정의 voice·speed 적용). 재생 중 한 번 더 누르면 정지.
- **`◀ 이전 기사` / `다음 기사 ▶`**: 앞뒤 기사로 이동(처음·마지막에서 순환). 녹음 중에는 잠깁니다. 기사 위치는 `echo.news.v1`에 저장돼 새로고침해도 이어집니다.
- **한국어 요약·팁 줄**: 카드 안에서 정상적으로 줄바꿈되도록 `whitespace-normal break-words`를 주고 스크롤 영역은 `overflow-x-hidden`으로 잠가, 모바일 폭에서 오른쪽/왼쪽이 잘리지 않게 했습니다.
- **교정**: 녹음이 끝나면 기사 카드가 자동으로 접히고, 기사 본문이 `referenceText`(kind=`article`)로 코치와 Azure에 전달됩니다. 숫자·퍼센트를 소리 내어 읽었는지, 기업·지수 이름과 `yield`·`hawkish`·`comparable sales` 같은 용어의 강세가 맞는지, 한 줄을 한 사고 단위로 끊었는지를 `miscues`·`pronunciation`·`intonation`으로 짚어 줍니다.
- **갱신**: 기사는 `data/news-articles.json`만 바꾸면 앱에 반영됩니다(코드 수정 없음). `updatedAt`을 함께 올려 주세요. 새 기사로 바꾸는 작업은 2~3일 간격으로 돌리는 예약 작업으로 붙일 수 있습니다.

### 📸 사진 지문 읽기

수업에 쓸 자료(교재·유인물·워크시트·책 페이지)를 **사진으로 찍어 올리면** 영어 지문만 뽑아 카드로 띄웁니다. 수업 전에 미리 소리 내어 읽어 보고 발음을 점검하는 용도입니다.

- **올리기**: 카드의 `사진 찍기 · 보관함에서 고르기` — `<input type="file" accept="image/*">`에 `capture`를 주지 않아 **카메라와 사진 보관함이 모두** 뜨고, 사진 보관함에서 고른 사진도 `createImageBitmap`이 EXIF 회전을 반영해 바로 세워 그립니다.
- **업로드 전 압축**: 아이폰 원본은 3~6MB라 Vercel 함수 요청 한도(4.5MB)에 걸릴 수 있어, 브라우저에서 캔버스로 **긴 변 1600px · JPEG 품질 0.82**로 줄이고(그래도 크면 한 단계씩 더 줄임) 흰 배경을 깔아 투명 PNG도 검게 나오지 않게 했습니다. 사진이 기기 밖으로 나가는 것은 지문을 읽는 그 한 번뿐입니다.
- **지문 추출**: `POST /api/ocr`가 OpenAI 비전 모델(`gpt-4o`, `OPENAI_VISION_MODEL`로 교체 가능)에 사진을 보내 **영어 본문만** 뽑습니다. 한국어 설명·문제 번호·보기·페이지 번호·머리글/바닥글·단어 뜻풀이는 빼고, 인쇄된 철자·구두점·문단 나눔은 그대로 둡니다(코치가 대조할 기준 텍스트이기 때문). 지문이 여러 개면 인쇄 순서대로 모두 담고, 400단어에서 문장 경계로 자릅니다. 키는 다른 라우트와 같이 `x-openai-key` 헤더(서버 `.env` 폴백)로만 전달됩니다.
- **고치기**: 카드의 `고치기`로 편집 영역을 열어 이 페이지에서 읽지 않을 줄(문제·보기·다른 지문)을 지울 수 있습니다. 고친 내용이 그대로 `referenceText`(kind=`photo`)가 되어 코치·Azure 채점의 기준이 됩니다. `지우기`는 한 번 더 확인합니다.
- **읽기 흐름**: `들어보기`(TTS) → 마이크로 낭독 → 녹음이 끝나면 카드가 접히고 피드백 카드가 펼쳐집니다(문학 낭독과 동일). 실패·무음이면 카드가 다시 펼쳐집니다. 사진이 없으면 마이크가 열리지 않고 "먼저 사진을 올려 주세요"로 막아 둡니다.
- **다시 연습**: 뽑은 **글자만** `localStorage`의 `echo.photo.v1`에 최근 8개까지 남습니다(사진은 저장하지 않음). `◀ 이전 / 다음 ▶`으로 넘기거나, 사진이 없을 때 뜨는 `최근 올린 지문` 목록에서 골라 같은 수업 자료를 반복 연습할 수 있습니다. 피드백은 다른 모드와 같이 `echo.feedback.v1` 모음집에 `사진 지문`으로 쌓입니다.

### 피드백 카드 읽는 법

- **점수 타일**: Accuracy / Fluency / Completeness / Prosody (Azure 사용 시). **85점 이상 초록 · 65–84 노랑 · 65점 미만 빨강**.
- **Word by word**: 단어를 탭하면 **음소 단위 점수**(`/s/ /t/ /uː/ …`)가 펼쳐집니다. 어떤 소리가 무너졌는지 바로 확인.
- **Against the text** (지문 낭독 모드): 내가 읽은 단어(취소선) → 지문의 단어, 또는 `missed`(빠뜨림) 표시 + substituted/skipped/added 종류.
- **Say it more naturally**: 내가 한 말(취소선) → 원어민 표현 + **왜 그런지** 한 줄 설명. 각 항목의 ▶ 로 그 표현만 원어민 음성으로 듣기.
- **Pronunciation & stress**: 단어 · IPA · 원인(예: `/dʒd/` 클러스터 탈락) · 따라 말하기 드릴.
- **Intonation**: 사고 단위(thought group) 기준 피치 상승/하강, 핵심 강세 위치.
- **Play native model**: 카드 전체에서 가장 중요한 표현을 TTS로 재생.
- **Score pronunciation / Re-score**: Azure가 켜져 있고 이 턴의 WAV가 남아 있으면 `/api/pronunciation`으로 **재채점**.

### 세션 리뷰

상단 **⟲ Session review** — 통화 시간, 내 턴 수, 발화 단어 수, 말한 시간, 평균 점수, **모은 표현 업그레이드 목록**, **연습할 발음 목록**. 대화는 기기에 자동 저장되며(오디오 제외), **Start a fresh session**으로 초기화합니다.

---

## 5. 설정 (⚙)

| 항목 | 설명 |
| --- | --- |
| **API key** | BYOK. 비워 두면 서버 `.env` 키 사용 |
| **Coaching model** | `gpt-4o`(기본, 피드백 품질 최상) · `gpt-4o-mini`(빠름·저렴) · `gpt-4.1` · `gpt-4.1-mini` |
| **Transcription** | `whisper-1`(기본, 호환성 최고) · `gpt-4o-transcribe`(정확도) · `gpt-4o-mini-transcribe`(속도) |
| **Voice model** | `tts-1`(기본) · `tts-1-hd`(선명) · `gpt-4o-mini-tts`(가장 자연스러움) |
| **Coach voice** | nova · shimmer · alloy · onyx · echo · fable · sage · coral + **미리듣기** |
| **Speaking speed** | 0.60× ~ 1.40× (원어민 속도 1.00×) |
| **Auto-play reply** | 코치 답변 자동 재생 on/off |
| **Azure pronunciation** | 켜면 매 턴 단어/음소/프로소디 채점. 키·리전 입력 또는 서버 키 사용 |
| **Clear conversation history** | 대화 기록 삭제 |

---

## 6. Azure 발음 평가 (선택)

OpenAI만으로도 발음 코칭(IPA·강세·연음 설명)은 동작합니다. **점수(0–100)와 음소 단위 채점**이 필요할 때만 Azure를 켜세요.

1. Azure Portal → **Speech** 리소스 생성 → **Keys and Endpoint**에서 키/리전 확인
2. 앱 **Settings → Azure pronunciation → Score every turn** 켜기 → 키·리전 입력
   (또는 서버에 `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`)
3. 이후 모든 턴에 `Accuracy / Fluency / Completeness / Prosody` + 단어·음소 점수가 붙습니다.

**동작 방식**
- iOS Safari는 `audio/mp4`(AAC), Chrome/Android는 `audio/webm`(Opus)로 녹음합니다.
- Azure REST는 **16kHz mono PCM WAV**만 받으므로, Azure가 켜져 있으면 **브라우저에서 직접 WAV로 변환**(Web Audio `decodeAudioData` + 리샘플)한 뒤 업로드합니다. 서버에 ffmpeg가 필요 없습니다.
- 변환에 실패하면 자동으로 원본 오디오 + OpenAI 전용 모드로 폴백합니다(발음 점수만 생략).
- 리전이 `EnableProsodyAssessment`를 지원하지 않으면 프로소디 없이 자동 재시도합니다.

---

## 7. API 라우트

| 라우트 | 입력 | 출력 |
| --- | --- | --- |
| `POST /api/coach` | `multipart/form-data`: `audio`(webm/mp4/wav), `payload`(시나리오·히스토리·모델·voice·speed, 지문 낭독이면 `referenceText`) | `{ transcript, reply, feedback{natural, pronunciation, intonation, vocabulary, miscues}, assessment?, audioBase64 }` — 전사→코칭→TTS를 **한 번에** 처리 |
| `POST /api/pronunciation` | `audio`(16kHz WAV), `text`(기준 텍스트), `miscue=true`(선택) | Azure `PronunciationAssessment` (단어·음소 포함) — 재채점용 |
| `POST /api/tts` | `{ text, voice, speed, model }` | `{ audioBase64 }` — "Play native model" / 미리듣기 |
| `POST /api/ocr` | `{ image }` — `data:image/jpeg;base64,…` (클라이언트에서 긴 변 1600px·JPEG로 줄인 것) | `{ title, text }` — 사진에서 뽑은 영어 지문. 지문이 없으면 `no_english`, 너무 크면 `image_too_large` |
| `GET /api/health` | – | 서버 키 존재 여부, 기본 모델 — 설정 화면의 "사용 중" 표시 |

**키 전달 규칙**: 클라이언트 키는 `x-openai-key`, `x-azure-key`, `x-azure-region` 헤더로만 전달되며, 응답은 모두 `Cache-Control: no-store`입니다. 서버는 키를 저장·로깅하지 않습니다.

### 파이프라인 (`/api/coach`)

```
녹음(MediaRecorder)
   └─(Azure ON) Web Audio → 16kHz mono WAV 변환
        ▼
  [1] OpenAI Transcriptions (whisper-1 / gpt-4o-transcribe)
        ▼ transcript
  [2] Chat Completions (gpt-4o, JSON 모드)
        ├─ 대화 답변 + 표현 업그레이드 + 발음/억양 코칭 → 구조화 JSON
        └─ (병렬) Azure 발음 평가 ← transcript를 기준 텍스트로 사용
              ※ 지문 낭독 모드에서는 지문(referenceText)이 기준 텍스트
        ▼
  [3] OpenAI TTS (tts-1 / tts-1-hd) → mp3 base64
        ▼
  한 응답으로 반환 → 자동 재생 + 피드백 카드
```

---

## 8. 폴더 구조

```
english-phone-coach/
├── app/
│   ├── layout.tsx            # 메타데이터 · PWA/iOS 메타 · 뷰포트
│   ├── page.tsx              # <CoachApp />
│   ├── globals.css           # 디자인 토큰 · 컴포넌트 클래스 · 애니메이션
│   └── api/
│       ├── coach/route.ts    # 전사 + 코칭 + TTS (+ Azure)
│       ├── ocr/route.ts      # 사진 지문 읽기: 비전 모델로 영어 지문 추출
│       ├── pronunciation/route.ts
│       ├── tts/route.ts
│       └── health/route.ts
├── components/
│   ├── CoachApp.tsx          # 상태 머신·녹음·재생·세션 저장 (핵심)
│   ├── FeedbackCard.tsx      # 점수 타일·단어/음소·표현 교정
│   ├── PassageCard.tsx       # 지문 낭독 모드: 지문 카드(Listen · Next passage)
│   ├── ArticleCard.tsx       # 경제 기사 읽기: CNBC 기사 카드(들어보기 · 이전/다음 기사)
│   ├── PhotoCard.tsx         # 사진 지문 읽기: 사진 올리기 · 뽑은 지문 편집 · 들어보기
│   ├── FeedbackLibrary.tsx   # 6번 피드백 모음집: 필터·복습 체크·삭제·다시 듣기
│   ├── SentenceCard.tsx · SituationCard.tsx
│   ├── SettingsSheet.tsx     # BYOK · 모델 · 보이스 · 속도 · Azure
│   ├── ScenarioSheet.tsx     # 시나리오 선택 · 커스텀 주제
│   ├── ReviewSheet.tsx       # 세션 리뷰
│   ├── AudioVisualizer.tsx   # rAF 기반 파형(리렌더 없음)
│   ├── CoachAvatar.tsx · MicButton.tsx · Sheet.tsx · Icons.tsx · types.ts
├── lib/
│   ├── types.ts · scenarios.ts · prompts.ts · settings.ts · format.ts · passages.ts
│   ├── news.ts               # CNBC 기사 로딩 (data/news-articles.json)
│   ├── photo.ts              # 사진 지문 읽기: 추출 지문 저장(echo.photo.v1) · 목록·단어수
│   ├── image.ts              # 사진 업로드 전 캔버스 리사이즈·JPEG 압축(EXIF 회전 반영)
│   ├── audio.ts              # MIME 자동 선택(iOS mp4 / webm) · 레벨 미터
│   ├── wav.ts                # 16kHz mono WAV 인코딩/리샘플 (Azure용)
│   ├── openai.ts             # 전사 · 코칭 · TTS · 사진 지문 추출 · JSON 파싱 폴백
│   └── azure.ts              # 발음 평가 REST
├── data/
│   └── news-articles.json    # 경제 기사 읽기용 CNBC 기사 5편 (여기만 고치면 갱신됨)
├── public/
│   ├── manifest.json
│   └── icons/ (180 · 192 · 512 · 1024)
├── .env.example · .gitignore · README.md
├── next.config.mjs · tailwind.config.ts · postcss.config.mjs · tsconfig.json
```

---

## 9. 비용을 아끼는 팁

- 코칭 품질만 유지하고 싶다면 **`gpt-4o-mini` + `tts-1`** 조합이 가장 저렴합니다.
- `tts-1-hd`/`gpt-4o-mini-tts`는 발음 모델을 들을 때만 켜세요(설정에서 즉시 변경 가능).
- 발음 **점수**가 필요 없는 날은 Azure를 꺼 두면 턴당 요청이 1회 줄어듭니다.
- 녹음은 최대 2분에서 자동 종료되며, 45초 이내 문장이면 충분합니다.

---

## 10. 트러블슈팅

| 증상 | 원인 / 해결 |
| --- | --- |
| "This browser can't record audio" | HTTPS/localhost가 아님, 또는 구형 브라우저. `https://` Vercel 주소 사용 |
| 마이크 권한 창이 안 뜸 | iOS는 사용자 제스처에서만 권한을 요청합니다. 버튼을 직접 탭했는지 확인. Safari `aA → 웹사이트 설정`에서 재설정 |
| 코치 음성이 안 들림 | iOS 자동재생 차단. 말풍선의 **Tap to hear** 탭. 설정에서 Auto-play 확인 |
| "No OpenAI API key yet" | `.env.local`/Vercel 환경변수 또는 Settings의 키 입력. 헬스 표시가 "서버 키 감지"인지 확인 |
| 401 / invalid key | 키 오타·만료·권한(모델 접근) 확인. 새 키는 결제/쿼터 설정 필요 |
| 발음 점수가 안 붙음 | Azure 토글이 꺼져 있거나, 이 턴이 WAV 변환에 실패(경고 토스트). Re-score 시도 |
| 업로드 실패(413) | Vercel 요청 본문 4.5MB 제한. 2분 제한 이내면 보통 문제없음. 아주 긴 녹음은 나눠 말하기 |
| 한국어 억양이 섞임 | 시나리오를 **Shadowing**으로 두고 모델 문장을 그대로 따라 말하면 교정이 가장 선명합니다 |

---

## 11. 보안 · 개인정보

- 저장소에는 **어떤 키도 포함되지 않습니다**(`.gitignore`가 `.env*` 차단, `.env.example`은 빈 값).
- BYOK 키는 **브라우저 localStorage**에만 저장됩니다 → 그 기기를 쓰는 사람은 키를 볼 수 있으므로, 공용 기기에서는 서버 키 + 접근 제어를 권장합니다.
- 서버 키는 요청 처리 중에만 메모리에서 사용되며 로그에 남기지 않습니다.
- 대화 기록은 **오디오를 제외하고** localStorage에 저장됩니다. 민감한 내용은 **Clear conversation history**로 삭제하세요.
- 오디오는 코칭을 위해 OpenAI(전사·TTS) 및 설정 시 Azure(발음 평가)로 전송됩니다.

---

## 12. 검증 결과

```
$ npx tsc --noEmit      →  오류 0
$ npm run build         →  ✓ Compiled successfully
                            Route (app)
                            ○ /
                            ƒ /api/coach  /api/health  /api/pronunciation  /api/tts
```

브라우저(390×844 iPhone 뷰포트)에서 확인한 항목: 통화 화면 렌더, 시나리오/설정/리뷰 시트, 세션 복원, 단어별 점수→음소 펼침, 콘솔 에러 0건.

**지문 낭독 모드(추가)**: 목(mock) OpenAI로 `/api/coach` 전 구간을 통과시켜 확인 — 지문이 시스템 프롬프트와 유저 턴에 들어가고, `miscues`가 파싱되어 응답에 실려 오며, Whisper에는 지문이 아닌 일반 힌트만 전달됩니다(오발음 자동 보정 방지). 그 외 시나리오에 `referenceText`를 넣어도 무시됩니다. 실제 Vercel 배포본에서 📖 Read Aloud 선택 → 지문 카드 표시 · Listen · Next passage · 접기/펼치기까지 확인했습니다.

---

© Echo — personal use. OpenAI · Azure 약관을 따릅니다.
