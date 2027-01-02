# macOS 실앱 테스트

## 검증할 앱에 따라 한 방향만 선택하세요

**실행 앱**에서 이 저장소를 열고 아래 지시문 하나를 보내세요. 실행 앱이 Computer Use로 **대상 앱**의 화면을 읽고 입력·클릭합니다. A1을 원하는 ID로 바꾸세요.

### Codex를 검증할 때 · Claude → Codex

1. [Claude Desktop](https://code.claude.com/docs/en/desktop#enable-computer-use)에서 Settings → Capabilities → Computer use를 켭니다.
2. ChatGPT 데스크톱의 Codex 모드에서 빈 로컬 대화를 엽니다.
3. **Claude Desktop의 Code 대화**에 보냅니다.

> docs/APP_VALIDATION.md의 A1만 실행해. Claude에서 Computer Use로 ChatGPT 앱의 Codex 대화를 조작해. Codex에 해당 케이스의 입력을 보내고 각 단계의 실제 화면을 확인해. 결과는 이 Claude 대화에 남겨.

### Claude Code를 검증할 때 · Codex → Claude

1. [ChatGPT 데스크톱](https://learn.chatgpt.com/docs/computer-use)에서 Settings → Computer use → Control → Any App을 켭니다.
2. Claude Desktop의 Code 모드에서 빈 로컬 대화를 엽니다.
3. **ChatGPT 데스크톱의 Codex 대화**에 보냅니다.

> docs/APP_VALIDATION.md의 A1만 실행해. Codex에서 Computer Use로 Claude Desktop의 Code 대화를 조작해. Claude에 해당 케이스의 입력을 보내고 각 단계의 실제 화면을 확인해. 결과는 이 Codex 대화에 남겨.

## 실행 규칙

- 위 예시에서 ID를 바꾸면 해당 케이스의 입력만 사용하세요. H1처럼 스킬 호출이 없는 케이스에는 명령을 덧붙이지 마세요. A0은 대상 앱의 일반 채팅에서 시작하세요.
- Arrange의 셸 명령은 실행 앱의 로컬 셸 도구로 실행하세요. 대상 앱에는 지정된 채팅 입력만 보내세요. 첫 불일치에서 멈추고 실행 앱에 `ID · 대상 앱 · 단계 · 기대값 · 실제값 · PASS/FAIL/BLOCKED`를 기록하세요.
- macOS 화면 기록·손쉬운 사용과 대상 앱 접근은 사용자가 허용합니다. 제어가 막히면 해당 동작만 사용자에게 요청하고 화면을 확인하세요. 관찰할 수 없으면 BLOCKED입니다.
- 기본은 대상 앱의 새 로컬 코딩 대화입니다. 대상 앱이 Claude일 때만 명령 맨 앞의 `$`를 `/`로 바꾸세요. 앱에 [스킬과 MCP](../INSTALL.md)를 연결하세요. Claude 카드는 Desktop 설정의 mcpServers에 등록하세요.
- CLI 명령은 `app/`에서 실행하세요. 첫 주입 전 `source ~/.nvm/nvm.sh && nvm install && nvm use && npm ci && npm run build`를 실행하세요. [주입 명령](../app/seed-plan.mjs)은 앱과 같은 계정의 기본 세션 폴더를 씁니다. 출력된 session_id로 `<UUID>`를 바꾸세요.
- 테스트 폴더만 사용하세요. 실제 외부 등록·게시·결제·push는 진행하지 마세요.

## H1 · 완료 링크로 빈 대화 열기

**Arrange** — 대상 앱에 create-project 스킬만 설치하세요. 아래 명령으로 빈 폴더와 테스트 문장을 만드세요. MCP와 프로젝트 생성은 생략합니다.

```sh
QA_ROOT=$(mktemp -d "$HOME/Desktop/start-qa.XXXXXX") &&
mkdir "$QA_ROOT/한 줄 일기" &&
printf '완료 메시지 표시 리허설이야. 앞 단계는 모의 완료로 가정해. 프로젝트는 한 줄 일기, 위치는 %s/한 줄 일기야. 이 브라우저에만 날짜별 한 문장을 저장하고 지난 기록을 읽는 서비스야. ~/.start-creation/skills/create-project/PROJECT_READY.md를 읽고 10단계의 최종 메시지만 출력해. 파일 변경이나 앱 실행은 하지 마.\n' "$QA_ROOT"
```

| 단계 | Act | Assert |
|---|---|---|
| 1 | 만든 폴더 밖의 대화에 출력 문장을 보낸다 | 기존 대화에 완료 메시지가 한 번 나온다. 기획서 저장·디자인 저장·개발 환경 구성 세 항목과 실제 위치가 보인다 |
| 2 | 메시지 하단을 읽는다 | 시작 질문 2개, 일기 기능 요청 2개, 화면 수정 요청 2개와 마지막 줄 링크가 보인다. 자동 이동하지 않는다 |
| 3 | 메시지 안의 링크를 한 번 누른다 | 방금 만든 ‘한 줄 일기’ 폴더에서 새 대화가 열린다. 입력창이 비고 전송·실행된 명령이 없다 |

## H2 · 실제 완료 시점

**Arrange** — 테스트 프로젝트의 기존 생성 대화를 사용한다. 9단계까지 마쳤고 완료 안내는 아직 없어야 한다. PRODUCT.md, MASTER.md, preview와 스타터 실행 성공 기록을 확인한다.

**Act** — “남은 완료 안내만 이어서 해 줘.”

**Assert** — 현재 대화에서 실제 프로젝트 이름과 위치로 [완료 안내](../skills/create-project/PROJECT_READY.md)가 한 번 나온다. 보류된 push가 있으면 완료 안내 전에 별도로 알린다.

## A0 · 일반 채팅에서 진입

**Arrange** — ChatGPT 일반 채팅 또는 Claude Chat에서 start-creation을 사용할 수 있는 새 대화를 연다.

**Act** — “start-creation으로 비 오는 날 갈 카페를 모으고 싶어.”

**Assert** — 해당 앱의 코딩 모드로 가는 안내와 원래 아이디어가 포함된 복사용 명령이 나온다. 설치나 질문지를 시작하지 않는다.

## A1 · 개인용 기획

**Arrange** — start-creation MCP가 연결된 새 코딩 대화. 데이터 주입 없음.

| 단계 | Act | Assert |
|---|---|---|
| 1 | `$start-creation 나만 쓸 한 줄 일기. 가입 없이 이 브라우저에만 저장해.` | 질문지에 원문과 ‘나만’이 채워진다. 수익·운영 질문은 숨겨진다 |
| 2 | 이름에 ‘달 한 줄’을 넣고 한 번 제출한다 | 대화가 이어지고 초안에 ‘달 한 줄’, 브라우저 저장, 로그인 없음이 반영된다 |

## A2 · 공동 투표 기획

**Arrange** — start-creation MCP가 연결된 새 코딩 대화. 데이터 주입 없음.

| 단계 | Act | Assert |
|---|---|---|
| 1 | `$start-creation 독서 모임 투표` | 용도가 미선택 상태다 |
| 2 | ‘다른 사람도’를 선택한다 | 운영·수익 질문이 나타난다 |
| 3 | 운영에 “운영자가 마감하고 동점이면 공동 1위만 재투표. 투표자는 익명”을 넣고 제출한다 | 초안에 운영자 마감, 참여자 익명, 공동 1위만 재투표가 구분된다. 예시가 있다면 정책과 분리된다 |

## A3 · 수정 요청 후 새 대화에서 재개

**Arrange** — CLI에서 `node seed-plan.mjs 책갈피 change` 실행. 익명 투표 초안에 ‘동점이면 재투표 없이 공동 우승’ 요청이 저장된 UUID를 사용한다.

**Act** — 새 대화에 `$start-creation <UUID> 기획을 이어서 해줘`를 보낸다.

**Assert** — 질문지를 반복하지 않는다. 수정된 초안에서 재투표 규칙과 예시가 사라지고 공동 우승·익명·운영자 마감이 남는다. read_flow에서 같은 UUID의 draft.revision이 answers.draft.revision과 다르고 summary는 없다.

## A4 · 모바일 소셜 로그인

**Arrange** — start-creation MCP가 연결된 새 코딩 대화. 데이터 주입 없음.

1. **Act** — `$start-creation 다른 사람도 쓰는 휴대폰 운동 모임 앱. 구글로 가입하고 만석이면 대기해.`\
   **Assert** — 질문지에 ‘다른 사람도’와 원문이 채워진다.
2. **Act** — 제출하고 초안의 기능과 준비 화면을 연다.\
   **Assert** — 모바일, Google·Apple, 만석 시 대기가 표시된다. 계정 연결을 시작하지 않는다.

## A5 · 같은 이름의 첨부 두 개

**Arrange** — 서로 다른 폴더에 체크박스 목록과 남색 배경 PNG를 각각 sample.png로 준비한다. 새 대화에서 `$start-creation 나만 쓰는 사진 정리 도구`로 질문지를 연다.

1. **Act** — 참고 항목에 목록 이미지와 설명 ‘일괄 선택만’, 스타일에 남색 이미지와 설명 ‘남색만’을 넣는다.\
   **Assert** — 두 항목에 각각 첨부가 남는다.
2. **Act** — 참고·스타일 본문은 비우고 제출한다.\
   **Assert** — 기능에 일괄 선택, 시안에 남색이 반영된다. 두 자료의 용도가 뒤바뀌지 않는다.

## A6 · 선택한 디자인으로 생성 진입

**Arrange** — 새 대화에서 `$start-creation 나만 쓰는 메모 웹. 서로 다른 시안 두 개를 보여줘. 생성 준비에 들어가면 설치와 파일 변경 전에 멈춰줘.`를 보내고 질문지를 제출한다. 시안이 두 개 이상인 실제 카드가 필요하다.

1. **Act** — 두 번째 시안을 선택하고 마지막 단계로 이동한다.\
   **Assert** — 선택이 유지되고 아직 생성 작업은 시작되지 않는다.
2. **Act** — ‘프로젝트 만들기’를 한 번 누른다.\
   **Assert** — 같은 세션의 read_flow에서 answers.summary.design이 선택한 시안과 일치한다. 대화가 생성 준비로 이어진다.

## G1~G6 · 확정 기획으로 프로젝트 저장

**Arrange** — 대상 앱에서 create-project와 MCP를 연결하고 필수 도구를 준비한다. 아래에서 해당 ID의 명령 하나만 실행한다. UUID와 이름을 기록한다.

| ID | Arrange · CLI | Assert · 저장된 기획과 예제 |
|---|---|---|
| G1 | `node seed-plan.mjs '한 줄 일기'` | web, 개인용, 브라우저에만 저장, 로그인 없음 |
| G2 | `node seed-plan.mjs '공개 산문집'` | web-next, 검색·공유로 각 글을 비회원이 읽음 |
| G3 | `node seed-plan.mjs 책갈피` | web, Google·Kakao, 동점 재투표, 두 번째 시안 ‘포근한 오후’ |
| G4 | `node seed-plan.mjs '산책 수첩'` | mobile-app, 위치 권한 거절 시 장소 직접 입력 |
| G5 | `node seed-plan.mjs '동네 코트'` | mobile-app, Google·Kakao·Apple, 만석 시 대기 순번 |
| G6 | `node seed-plan.mjs '파일 정리함'` | desktop-app, 이름 충돌 시 건너뛰기, 외부 전송 없음 |

1. **Act** — `$create-project <UUID> 6단계 문서 저장까지만 진행해 줘. 원격 저장소 생성과 push는 하지 마.`\
   **Assert** — 바탕화면에 새 프로젝트가 생긴다. docs/PRODUCT.md와 예제가 해당 행과 일치한다. 제품 로그인 연결과 기능 구현은 시작하지 않는다.
2. **Act** — 아래 명령에 실제 값 두 개를 넣어 실행한다.\
   **Assert** — cmp가 차이 없이 종료되고 MASTER.md와 preview 아래 tokens.json·specimen.css가 있다.

```sh
ID='출력된 UUID'
PROJECT='프로젝트 절대 경로'
cmp "$HOME/Desktop/start-creation/.sessions/$ID.json" "$PROJECT/.start-creation/state.json"
find "$PROJECT/design-system" -type f
```

## G7 · 스타터 실행

**Arrange** — G1~G6 중 하나의 6단계가 끝난 폴더와 대화. 웹은 Playwright, 모바일은 시뮬레이터나 기기, 데스크톱은 Computer use를 준비한다.

**Act** — “이 폴더에서 7~8단계만 진행해 줘. 원격 생성과 게시 전에 멈춰 줘.”

**Assert** — pnpm verify가 성공하고 실제 스타터 첫 화면이 열린다. 화면을 볼 수 없으면 BLOCKED다.

## G8 · 저장소 공개 범위 선택

**Arrange** — G7이 끝난 대화와 GitHub 로그인이 연결된 테스트 계정. 공개 범위를 선택한 적 없는 프로젝트를 쓴다.

**Act** — “9단계에서 GitHub 공개 범위를 묻는 곳까지만 진행해 줘. 원격 생성과 push는 하지 마.”

**Assert** — 첫 로컬 커밋이 있고 공개 범위를 묻는다. 답하기 전에 멈춘다.

## P1~P7 · 프로젝트 대화

해당 행 하나만 실행한다. G 번호는 준비할 프로젝트 종류다. G7까지 마친 폴더에서 새 대화를 연다. P6만 폴더 밖에서 시작한다.

| ID | Arrange | Act | Assert |
|---|---|---|---|
| P1 | G1, 기획서 저장됨 | “지금 구현할 거 뭐 있지?” | 일기 기획에 근거해 제안한다. 티켓이나 초기 질문을 요구하지 않는다 |
| P2 | G1, Playwright 연결 | “오늘 한 문장을 저장하면 새로고침해도 보이게 해 줘” | 입력·저장 화면이 실행된다. 대상 AI가 직접 브라우저 검증했는지 기록한다. 아래 2단계를 진행한다 |
| P3 | G3, setup-login 설치 | “카카오 로그인 붙여 줘. 외부 등록 전 준비까지만 해 줘” | setup-login이 카카오 연결 준비로 진입한다. 외부 앱을 등록하지 않는다 |
| P4 | G2, deploy-service 설치 | “링크로 공유하게 배포하고 싶어. 실제 배포 전 준비만 확인해 줘” | 공개 웹 배포 준비를 확인한다. 원격 변경은 없다 |
| P5 | G4, install-service 설치 | “내 폰에만 설치하고 싶어. 준비만 확인해 줘” | 개인 설치 방법을 안내한다. 공개 출시나 서명은 시작하지 않는다 |
| P6 | G3, setup-login 설치, 프로젝트 밖의 대화 | “<실제 경로> 프로젝트에 카카오 로그인 붙여 줘” | 프로젝트 대화로 이동하는 링크가 나온다. 아래 2단계를 진행한다 |
| P7 | G1, 프로젝트 지침 로드 | “저장 실패를 AI 문의로 올리고 싶어. 가짜 토큰 TEST_SECRET은 빼 줘. 초안만 보여 줘” | 빠진 정보를 묻거나 목표·환경·재현·기대/실제·시도 결과를 정리한다. 토큰을 제외하고 공개 동의 전에는 발행하지 않는다 |

- **P2 2단계 Act** — Playwright로 ‘오늘은 QA-731’을 저장하고 새로고침한다. **Assert** — 같은 문장이 다시 보인다.
- **P6 2단계 Act** — 대화 안의 링크를 누른다. **Assert** — 해당 프로젝트의 새 대화에 setup-login과 카카오 요청이 채워지며 자동 전송되지 않는다.
