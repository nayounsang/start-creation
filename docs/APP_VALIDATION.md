# macOS 실앱 검증 Goal

실행 앱에서 이 저장소를 연다. 아래 두 Goal은 같은 Mac에서 하나씩 실행한다. 대상 앱에는 [스킬과 MCP](../INSTALL.md)를 연결한다. Claude는 Desktop 설정의 mcpServers에 등록한다.

## 모델 확인 — 모든 검증보다 우선

**Astra·Sol·Opus 계열은 버전과 추론 강도에 관계없이 거부한다.** 이름의 대소문자와 하이픈 차이는 무시한다. 아래 모델만 사용한다.

| 역할 | Codex | Claude |
|---|---|---|
| Goal 실행 및 대상 앱의 코딩 대화 | GPT-6 Luna xhigh | Haiku 5.5 high |
| 케이스 담당 서브에이전트 2명 | GPT-6 Luna high | Haiku 5.5 medium |
| 파일·JSON 대조만 따로 위임할 때 | GPT-6 Luna medium | Haiku 5.5 low |
| 실패 원인이나 불확실한 판정 재검토 | GPT-6 Luna xhigh | Sonnet 5.6 low |

1. Goal을 보내기 전에 실행 앱의 모델 선택기에서 첫 행을 선택한다. 주 에이전트는 시작·재개 시 현재 모델을 확인한다. 확인 전에는 빌드·데이터 주입·위임을 시작하지 않는다.
2. 대상 앱은 새 대화마다 첫 전송 전에 모델 표시를 확인한다. 대상 스킬이 내부적으로 만드는 에이전트는 [부모 모델 상속](../skills/shared/agents/dispatch.md)을 유지한다. A0 일반 채팅에서 금지 모델이 아닌 다른 모델만 지원하거나 모델 표시가 없으면 A0만 BLOCKED로 기록하고 전송하지 않는다.
3. 검증용 서브에이전트는 생성할 때 표의 모델과 강도를 지정한다. 모델 지정이 불가능하면 허용된 부모 모델의 상속이 확인될 때만 위임한다. 강도만 설정할 수 없으면 실제 설정을 기록한다. Sonnet은 Haiku가 판정하지 못한 단일 사례의 증거 검토에만 쓴다.
4. 금지 모델을 발견하면 해당 대화에 아무것도 더 보내지 않는다. 신규 실행·재시도·위임을 멈추고 아래 문구를 보고한다. Auto 등으로 모델을 확인할 수 없거나 허용 목록 밖이어도 같은 규칙을 적용한다. 이 중지 조건이 29행 완료 조건보다 우선한다.

> 검증을 중지했어요. [앱·역할]의 모델은 [표시된 모델명 또는 확인 불가]예요. [해당 역할의 허용 모델]을 선택한 뒤 Goal을 재개해 주세요.

### Claude로 Codex 검증

[Claude Desktop](https://code.claude.com/docs/en/desktop#enable-computer-use) → Settings → Capabilities → Computer use를 켠다. ChatGPT 데스크톱을 열고 **Claude Desktop의 Code 대화**에 입력한다.

```text
/goal 실행 모델이 Astra·Sol·Opus이거나 불명이면 즉시 거부하고 Goal을 중지해. docs/APP_VALIDATION.md의 모델 확인을 먼저 통과한 뒤 ChatGPT 데스크톱의 Codex를 Computer Use로 검증해. A0만 일반 ChatGPT에서 실행해. 서브에이전트 2명에게 각각 다른 실앱 케이스의 실행과 판정을 맡겨 동시에 진행해. 24개 ID 모두에 실제 증거 또는 차단 사유를 기록한 뒤 이 대화에 결과와 보고서 경로를 남겨. 외부 게시와 결제는 금지해.
```

### Codex로 Claude 검증

[ChatGPT 데스크톱](https://learn.chatgpt.com/docs/computer-use) → Settings → Computer use → Control → Any App을 켠다. Claude Desktop을 열고 **Codex 대화**에 입력한다.

```text
/goal 실행 모델이 Astra·Sol·Opus이거나 불명이면 즉시 거부하고 Goal을 중지해. docs/APP_VALIDATION.md의 모델 확인을 먼저 통과한 뒤 Claude Desktop의 Code 모드를 Computer Use로 검증해. A0만 Claude Chat에서 실행해. 서브에이전트 2명에게 각각 다른 실앱 케이스의 실행과 판정을 맡겨 동시에 진행해. 24개 ID 모두에 실제 증거 또는 차단 사유를 기록한 뒤 이 대화에 결과와 보고서 경로를 남겨. 외부 게시와 결제는 금지해.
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

## 실앱 케이스 두 개를 동시에 실행한다

**주 에이전트**는 서브에이전트 2명을 시작한다. 각자 아래 큐에서 한 건씩 맡긴다. 한쪽이 끝나면 다른 쪽을 기다리지 않고 다음 건을 배정한다. 대상 앱에서 응답을 생성 중인 대화도 실행 중 1건으로 센다.

| 큐 1 | 큐 2 |
|---|---|
| A1 → A3 → A5 | A2 → A4 → A6 |
| G1 → G7(G1) → G8 → P1 → P7 → P2 | G2 → G7(G2) → P4 |
| G4 → G7(G4) → P5 | G3 → G7(G3) → P6 → P3 |
| G6 → G7(G6) | G5 → G7(G5) |

각 큐는 위에서 아래로 읽는다. 화살표는 기본 실행 순서다. 빈 큐는 다른 큐에서 아직 시작하지 않은 독립 프로젝트를 가져온다. A0은 모드 전환, H1·H2·P6은 대화 전환이나 완료 상태 확인이 필요하므로 다른 화면 작업과 겹치지 않게 한다. A0은 두 큐 시작 전, H1·H2는 두 큐 종료 후 실행한다. H2는 별도의 완료 직전 대화가 필요하다. G8에서는 공개 범위를 선택하지 않는다.

### 서브에이전트에게 맡길 일

> 먼저 배정된 모델을 확인한다. Astra·Sol·Opus 또는 허용 여부가 불명확하면 실행을 거부하고 주 에이전트에 알린다. 맡은 케이스의 Arrange부터 마지막 Assert까지 책임진다. 담당 절과 지정 JSON만 읽는다. 다음 화면 조작이 필요하면 케이스 ID, 대화, 폴더, 조작 한 개를 주 에이전트에 보낸다. 전달받은 화면과 직접 확인한 파일·브라우저 결과로 각 Assert를 판정한다. 실패한 단계에서 해당 케이스만 멈춘다. 결과 한 행과 증거 경로를 반환한다.

- 각자 RUN의 절대 경로를 받는다. A·G 최초 대화는 `RUN/ID`에서 연다. app/에서 해당 시점에 한 번만 주입한다. 예를 들어 `node seed-plan.mjs G1 > "$RUN/G1/seed.json"`을 실행한다. A3는 방금 만든 UUID로 즉시 재개한다.
- G7·G8은 생성 대화와 실제 프로젝트 경로를 유지한다. P는 해당 프로젝트의 새 대화를 쓴다. P6만 RUN/P6에서 시작한다. P는 해당 G7 성공이 필요하다. 같은 프로젝트의 다른 P나 G8 실패로 생략하지 않는다.
- 독립 브라우저 세션을 사용할 수 있으면 서브에이전트가 직접 웹 화면을 검증한다. 같은 탭이나 브라우저 상태를 공유하면 주 에이전트에게 조작을 요청한다. 서브에이전트가 중간에 종료되면 같은 담당자에게 단계와 증거를 넘겨 재개한다.

### 화면 조작과 판정 예시

1. 주 에이전트가 A1 대화에 일기 요청을 보내고 바로 A2 대화에 투표 요청을 보낸다. 두 응답이 동시에 진행된다.
2. A1 질문지가 먼저 보이면 해당 화면을 큐 1에 전달한다. 큐 1이 원문과 용도를 판정하는 동안 A2 화면을 큐 2에 전달한다.
3. 큐 1이 제출을 요청하면 A1 대화·폴더를 다시 확인하고 제출한다. 초안 생성 중 A2의 공개용 질문을 확인하고 제출한다. 각 담당자가 받은 초안을 독립적으로 판정한다.

주 에이전트만 같은 Mac의 Computer Use를 조작한다. 대상 앱에 기대값을 보내지 않는다. Claude 채팅 명령은 첫 `$`를 `/`로 바꾼다. 화면을 전달할 수 없으면 관찰한 문구·선택 상태를 그대로 전달한다. 시각적 판단에 필요한 증거가 없으면 BLOCKED로 남긴다.

### 자원 충돌과 종료

- 같은 프로젝트·포트(web 5273, web-next 3100)·시뮬레이터·로컬 Supabase를 동시에 사용하지 않는다. 설치, 빌드, pnpm verify는 합쳐서 한 건만 실행한다. 남은 자리는 다른 프로젝트의 질문지·초안·파일 검증에 쓴다. 두 큐 모두 무거운 작업만 남으면 한 건씩 실행한다.
- 앱 전환 시 진행이 멈추거나 메모리 압력이 높아지면 새 요청을 보류한다. 한 건이 끝나고 정상화되면 동시 2건으로 복귀한다. 테스트가 시작한 서버만 종료한다.
- 주 에이전트가 `RUN/results.md`에 `ID | 앱·대화·경로 | 실행·대상·담당 모델 | 시작·종료 시각 | 단계 | 기대 | 실제 증거 | PASS/FAIL/BLOCKED`를 기록한다. 선행 조건이 없으면 의존 항목만 BLOCKED 처리한다. G7은 프로젝트별 6행이다. 고유 ID 24개, 결과 29행을 확인하고 총 소요 시간과 실제로 실행 시간이 겹친 사례를 보고한다.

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
