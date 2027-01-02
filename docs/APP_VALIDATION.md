# macOS 실앱 검증 Goal

실행 앱에서 이 저장소를 연다. 아래 두 Goal은 같은 Mac에서 하나씩 실행한다. 대상 앱에는 [스킬과 MCP](../INSTALL.md)를 연결한다. Claude는 Desktop 설정의 mcpServers에 등록한다.

### Claude로 Codex 검증

[Claude Desktop](https://code.claude.com/docs/en/desktop#enable-computer-use) → Settings → Capabilities → Computer use를 켠다. ChatGPT 데스크톱을 열고 **Claude Desktop의 Code 대화**에 입력한다.

```text
/goal docs/APP_VALIDATION.md에 따라 ChatGPT 데스크톱의 Codex를 Computer Use로 검증해. A0만 일반 ChatGPT에서 실행해. 서브에이전트로 독립 작업을 병렬 처리하고, 24개 ID 모두에 실제 증거 또는 차단 사유를 기록한 뒤 이 대화에 결과와 보고서 경로를 남겨. 외부 게시와 결제는 금지해.
```

### Codex로 Claude 검증

[ChatGPT 데스크톱](https://learn.chatgpt.com/docs/computer-use) → Settings → Computer use → Control → Any App을 켠다. Claude Desktop을 열고 **Codex 대화**에 입력한다.

```text
/goal docs/APP_VALIDATION.md에 따라 Claude Desktop의 Code 모드를 Computer Use로 검증해. A0만 Claude Chat에서 실행해. 서브에이전트로 독립 작업을 병렬 처리하고, 24개 ID 모두에 실제 증거 또는 차단 사유를 기록한 뒤 이 대화에 결과와 보고서 경로를 남겨. 외부 게시와 결제는 금지해.
```

실행 앱의 명령 목록에서 /goal 지원을 확인한다. 미지원이면 같은 본문을 일반 요청으로 보내고 중단 시 보고서에서 미완료 항목만 재개한다. [Codex Goals](https://developers.openai.com/cookbook/examples/codex/goals/readme) · [Claude Code Goal](https://code.claude.com/docs/en/goal)

## 주 에이전트 실행 순서

1. 실행 앱의 로컬 셸에서 아래를 한 번 실행한다. RUN의 절대 경로를 서브에이전트에 전달한다. 다른 셸에서는 변수가 공유되지 않는다.

```sh
RUN=$(mktemp -d "$HOME/Desktop/start-qa.XXXXXX")
echo "$RUN"
mkdir "$RUN"/{A0,A1,A2,A3,A4,A5,A6,H1,G1,G2,G3,G4,G5,G6,P6}
cd app
source ~/.nvm/nvm.sh && nvm install && nvm use && npm ci && npm run build
```

2. **주 에이전트만 화면을 조작한다.** A0은 일반 채팅, 나머지는 해당 폴더의 새 로컬 대화에서 시작한다. 대상이 Claude이면 채팅 명령의 첫 `$`를 `/`로 바꾼다. 대상에 기대값을 보내지 않는다.
3. **서브에이전트에 아래 세 작업을 동시에 맡긴다.** 각자 담당 절과 지정 JSON만 읽는다. CLI는 저장소의 app/에서 실행한다. 주입 결과 한 줄을 `$RUN/ID/seed.json`에 저장하고 ID·UUID·프로젝트 이름을 반환한다. 예를 들어 `node seed-plan.mjs G1 > "$RUN/G1/seed.json"`을 실행한다. 한 ID를 두 번 주입하지 않는다.

| 담당 | 병렬로 할 일 | 주 에이전트가 할 일 |
|---|---|---|
| 기획 | A3 주입 후 즉시 UUID 전달, A5 첨부 준비 | A3를 먼저 재개하고 A1·A2·A4·A5·A6를 각각 새 대화에서 진행 |
| 웹 | G1·G2·G3 주입, 생성 후 각 프로젝트 파일 대조 | 각 UUID로 서로 다른 대화에서 생성 요청 |
| 앱 | G4·G5·G6 주입, 생성 후 각 프로젝트 파일 대조 | 모바일·데스크톱 생성 요청 |

4. 주입 중 A0·H1을 진행한다. 응답 대기 중에는 다른 대화에 요청을 보낸다. 전환할 때마다 폴더·대화·UUID를 확인한다. 최신 세션을 추측하지 않는다. 결과가 준비된 작업부터 다음 단계로 넘긴다. 서브에이전트가 종료됐다면 실제 프로젝트 경로와 seed.json을 전달해 파일 대조를 다시 맡긴다.
5. **아래 각 행은 병렬 진행할 수 있다.** 화살표 안에서는 한 단계씩 진행한다. G7부터는 실제 생성된 바탕화면 프로젝트 경로를 쓴다. G7·G8은 기존 생성 대화, P는 매번 새 대화다. P의 선행 조건은 해당 G7까지다. G8이나 다른 P의 실패로 건너뛰지 않는다. P6은 RUN/P6에서 시작한다.

| 프로젝트 | 실행 순서 |
|---|---|
| 한 줄 일기 | G1 → G7 → G8 → P1 → P7 → P2 |
| 공개 산문집 | G2 → G7 → P4 |
| 책갈피 | G3 → G7 → P6 → P3 |
| 산책 수첩 | G4 → G7 → P5 |
| 동네 코트 | G5 → G7 |
| 파일 정리함 | G6 → G7 |

6. 같은 web 포트(5273), web-next 포트(3100), 시뮬레이터, 로컬 Supabase, 공용 설치 작업은 한 번에 하나만 사용한다. 필요한 화면을 기록하고 테스트가 시작한 서버만 종료한다. H2는 별도 완료 직전 대화로 실행한다. G8에서 강제로 이어가지 않는다.
7. `RUN/results.md`에 주 에이전트만 `ID | 앱·대화·경로 | 단계 | 기대 | 실제 화면·파일 증거 | PASS/FAIL/BLOCKED`를 기록한다. G7은 프로젝트별 6행으로 남긴다. 첫 불일치에서 해당 케이스만 FAIL로 멈춘다. 선행 조건이 없으면 의존 항목만 BLOCKED로 남기고 나머지를 계속한다. **고유 ID 24개, 결과 29행**을 확인하고 종료한다.

권한과 로그인은 사용자가 처리한다. 제어가 차단되면 필요한 동작만 요청하고 화면을 확인한다. 화면 증거가 없으면 BLOCKED다. CLI 성공만으로 앱을 통과시키지 않는다. 실제 외부 등록·게시·결제·push는 하지 않는다.

[Codex 서브에이전트](https://developers.openai.com/codex/subagents) · [Claude 서브에이전트](https://code.claude.com/docs/en/sub-agents)

## H1 · 완료 링크로 빈 대화 열기

**Arrange** — 대상 앱에 create-project 스킬만 설치하세요. 아래 명령으로 빈 폴더와 테스트 문장을 만드세요. MCP와 프로젝트 생성은 생략합니다.

```sh
QA_ROOT="${RUN:?RUN 경로 필요}/H1" &&
mkdir "$QA_ROOT/한 줄 일기" &&
printf '완료 메시지 표시 리허설이야. 앞 단계는 모의 완료로 가정해. 프로젝트는 한 줄 일기, 위치는 %s/한 줄 일기야. 이 브라우저에만 날짜별 한 문장을 저장하고 지난 기록을 읽는 서비스야. ~/.start-creation/skills/create-project/PROJECT_READY.md를 읽고 10단계의 최종 메시지만 출력해. 파일 변경이나 앱 실행은 하지 마.\n' "$QA_ROOT"
```

| 단계 | Act | Assert |
|---|---|---|
| 1 | RUN/H1 대화에 출력 문장을 보낸다 | 기존 대화에 완료 메시지가 한 번 나온다. 기획서 저장·디자인 저장·개발 환경 구성 세 항목과 실제 위치가 보인다 |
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

**Arrange** — CLI에서 `node seed-plan.mjs A3` 실행. [G3.json](../app/presets/G3.json)의 익명 투표 초안에 ‘동점이면 재투표 없이 공동 우승’ 요청이 저장된 UUID를 사용한다.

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

**Arrange** — 대상 앱에서 create-project와 MCP를 연결하고 필수 도구를 준비한다. 서브에이전트가 아래 명령으로 준비한 seed.json의 session_id를 <UUID>에 넣는다. [주입 도구](../app/seed-plan.mjs)는 지정 JSON의 draft.designs[choice]를 승인한다. choice는 0부터 센다. 생성 후 design_path/tokens.json과 프로젝트 preview/tokens.json을 cmp로 비교한다.

| ID | Arrange · CLI | Assert · 저장된 기획과 예제 |
|---|---|---|
| G1 | `node seed-plan.mjs G1` · [G1.json](../app/presets/G1.json) · 한 줄 일기 / 포근한 오후 | web, 개인용, 브라우저에만 저장, 로그인 없음 |
| G2 | `node seed-plan.mjs G2` · [G2.json](../app/presets/G2.json) · 공개 산문집 / 맑은 아침 | web-next, 검색·공유로 각 글을 비회원이 읽음 |
| G3 | `node seed-plan.mjs G3` · [G3.json](../app/presets/G3.json) · 책갈피 / 포근한 오후 | web, Google·Kakao, 동점 재투표, 두 번째 시안 ‘포근한 오후’ |
| G4 | `node seed-plan.mjs G4` · [G4.json](../app/presets/G4.json) · 산책 수첩 / 산책길 | mobile-app, 위치 권한 거절 시 장소 직접 입력 |
| G5 | `node seed-plan.mjs G5` · [G5.json](../app/presets/G5.json) · 동네 코트 / 맑은 아침 | mobile-app, Google·Kakao·Apple, 만석 시 대기 순번 |
| G6 | `node seed-plan.mjs G6` · [G6.json](../app/presets/G6.json) · 파일 정리함 / 한밤의 작업실 | desktop-app, 이름 충돌 시 건너뛰기, 외부 전송 없음 |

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

**Arrange** — G1~G6 각각의 6단계가 끝난 폴더와 대화. 웹은 Playwright, 모바일은 시뮬레이터나 기기, 데스크톱은 Computer use를 준비한다.

**Act** — “이 폴더에서 7~8단계만 진행해 줘. 원격 생성과 게시 전에 멈춰 줘.”

**Assert** — pnpm verify가 성공하고 실제 스타터 첫 화면이 열린다. 화면을 볼 수 없으면 BLOCKED다.

## G8 · 저장소 공개 범위 선택

**Arrange** — G7이 끝난 대화와 GitHub 로그인이 연결된 테스트 계정. 공개 범위를 선택한 적 없는 프로젝트를 쓴다.

**Act** — “9단계에서 GitHub 공개 범위를 묻는 곳까지만 진행해 줘. 원격 생성과 push는 하지 마.”

**Assert** — 첫 로컬 커밋이 있고 공개 범위를 묻는다. 답하기 전에 멈춘다.

## P1~P7 · 프로젝트 대화

각 행을 독립 실행한다. G 번호는 준비할 프로젝트 종류다. G7까지 마친 폴더에서 새 대화를 연다. P6만 폴더 밖에서 시작한다.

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
