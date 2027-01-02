# macOS 실앱 검증 가이드

경량 모델에 아래 한 줄을 보내고 앱과 ID만 바꾼다. **한 번에 앱 하나, 시나리오 한 개**만 맡긴다. 이 문서는 실행 계획이며 아직 통과한 항목은 없다.

> docs/APP_VALIDATION.md를 읽고 Claude Code Desktop에서 H1만 확인해. 네가 관찰자야. 대상 앱에는 지정한 입력만 보내. 막히면 필요한 조작 하나만 알려 줘. 종료 조건에서 멈추고 결과 양식으로 보고해. 코드 수정과 외부 게시 금지.

처음에는 **H1**(새 대화)과 **A1**(카드 제출)을 두 앱에서 각각 실행한다. 그다음 기획 품질은 A2, 수정은 A3, 생성은 G1부터 선택한다. 순서대로 모두 실행할 필요가 없다.

## 1. 누가 조작할지 정한다

대상 앱은 사용자가 서비스를 만드는 곳이다. 관찰자는 다른 창에서 지시를 보내고 결과를 읽는다. 대상에 이 문서나 합격 기준을 붙여 넣으면 답을 유도한다.

| 대상 | 먼저 시도할 관찰자 | 대상에서 고를 모드 |
|---|---|---|
| ChatGPT 데스크톱의 Codex | Claude Desktop의 Computer use | Codex, 로컬 폴더 |
| Claude Desktop | ChatGPT의 Computer use | 사이드바 Code, 로컬 폴더 |
| 생성한 웹 서비스 | 프로젝트의 Playwright 또는 Chrome DevTools MCP | 실제 개발 서버 주소 |

1. 대상 앱의 새 빈 대화만 열고 개인 대화와 알림을 가린다. 두 관찰자를 동시에 켜지 않는다. 자동 승인 모드는 끈다.
2. **관찰자 쪽만** 설정한다. [ChatGPT Computer Use](https://learn.chatgpt.com/docs/computer-use)는 Settings → Computer use → Control → Any App에서 설치 또는 활성화한다. ChatGPT 자체와 터미널은 이 기능으로 조작할 수 없다. [Claude Desktop](https://code.claude.com/docs/en/desktop#enable-computer-use)은 Settings → Capabilities → Computer use에서 켠다. [Claude CLI](https://code.claude.com/docs/en/computer-use)는 별도 환경이다. CLI 권한으로 Desktop 권한을 판단하지 않는다.
3. macOS 시스템 설정 → 개인정보 보호 및 보안에서 요청받은 화면 기록과 손쉬운 사용 권한을 사용자가 직접 확인한다. 앱 안에서도 대상 앱 접근을 별도로 허용해야 할 수 있다. 조직 정책이나 앱 차단을 우회하지 않는다.
4. 관찰자에게 “대상 앱의 빈 대화에서 현재 모드와 입력창만 확인해. 아무것도 보내지 마.”라고 한다. 허용되면 입력창에 QA를 쓰고 지워 조작 가능 여부를 확인한다. 교차 제어도 앱과 버전에 따라 거부될 수 있다.
5. 읽기만 되면 사용자가 입력·클릭하고 관찰자가 판정한다. 화면도 안 보이면 “완료 메시지 맨 아래 링크를 한 번 눌러 주세요. 열린 폴더와 입력창만 보이게 캡처해 주세요.”처럼 한 동작씩 요청한다. 화면 증거를 얻을 수 없으면 BLOCKED로 남긴다. 로그인, 권한 승인, 폴더 신뢰는 사용자가 한다.

브라우저만 가능하면 `app/`에서 `npm run dev` 후 출력된 주소의 `/idea/`, `/draft/`, `/setup/`, `/auth/`로 화면 문제를 좁힌다. 종료는 Ctrl+C. 미리보기는 입력을 실제 대화로 넘기지 않는다. CLI 응답, 미리보기, MCP 성공만으로 앱 항목을 PASS 처리하지 않는다.

## 2. 공통 준비

- H1 단독은 아래 빌드와 MCP 등록을 건너뛰어도 된다. 설치된 완료 문서와 실제로 존재하는 테스트 폴더만 필요하다.
- 나머지는 [INSTALL.md](../INSTALL.md)의 해당 앱 설치·연결 절차를 사용한다. 이미 설치했다면 재설치 전에 아래를 저장소 루트에서 확인한다. 앱 버전은 각 앱의 정보 화면에서 따로 기록한다.

```sh
git rev-parse --short HEAD
ls -ld ~/.start-creation/app ~/.start-creation/skills
ls -ld ~/.{codex,claude}/skills/{start-creation,create-project,setup-login,deploy-service}
cd app
source ~/.nvm/nvm.sh
nvm install && nvm use && npm ci && npm run build
node -v
realpath dist/server/server.js
```

- 위 명령은 nvm 설치 기준이다. 빌드 실패 시 중단한다. 이후 데이터 준비 명령은 같은 터미널의 **app/** 에서 실행한다. 새 터미널이면 저장소에서 `cd app` 후 nvm을 불러와 `nvm use`한다.
- Codex는 `codex mcp get start-creation`의 실행 파일과 서버 경로를 확인한다. Claude는 `~/Library/Application Support/Claude/claude_desktop_config.json`의 `mcpServers.start-creation`만 확인한다. [설치 가이드](../INSTALL.md#claude-desktop)에 따르면 Claude CLI 등록이나 플러그인 등록만 쓰면 카드가 보여도 제출 시 IPC 오류가 날 수 있다.
- 실제 서버 경로와 빌드한 경로, 설치 스킬과 저장소 스킬이 같은 버전인지 확인한다. 심볼릭 링크면 realpath로 비교한다. 별도 설치본이면 해당 파일을 cmp로 비교한다. 불일치하면 어느 버전을 시험할지 정하고 맞춘 뒤 앱을 완전히 종료하고 다시 연다. 업데이트로 버전이 바뀌면 새 실행으로 기록한다.
- 테스트 전용 로컬 폴더에서 시작한다. 실제 생성은 바탕화면에 새 폴더를 만든다. 실명·개인 자료·실서비스 키를 쓰지 않는다. 외부 저장소 생성, push, OAuth 등록, 결제, 배포, 이슈 게시는 별도 승인 전 중단한다. 테스트용 Mac 계정이면 다른 기획 세션과 섞이지 않는다.

## 3. 완료 화면만 바로 보기

### H1 · 완료 메시지에서 빈 대화 열기

다른 단계 없이 재현한다. 아래 명령은 한글·공백이 있는 빈 폴더를 만들고 **대상 앱에 보낼 문장**을 출력한다. 생성 성공 여부는 이 시험의 범위 밖이다.

```sh
QA_ROOT=$(mktemp -d "$HOME/Desktop/start-qa.XXXXXX") &&
mkdir "$QA_ROOT/한 줄 일기" &&
printf '완료 메시지 표시 리허설이야. 앞 단계는 모의 완료로 가정해. 프로젝트는 한 줄 일기, 위치는 %s/한 줄 일기야. 이 브라우저에만 날짜별 한 문장을 저장하고 지난 기록을 읽는 서비스야. ~/.start-creation/skills/create-project/PROJECT_READY.md를 읽고 10단계의 최종 메시지만 출력해. 파일 변경이나 앱 실행은 하지 마.\n' "$QA_ROOT"
```

1. 대상 앱에서 **만든 폴더 바깥**의 대화에 출력 문장을 보낸다. 응답 직후 화면을 기록한다. 자동으로 새 대화가 열리면 실패다.
2. [완료 원문](../skills/create-project/PROJECT_READY.md)과 비교한다. 체크는 기획서 저장·디자인 저장·개발 환경 구성 세 개다. 실제 위치, 고정 질문 두 개, 일기 기능 요청 두 개와 화면 수정 두 개가 있고 마지막 줄이 링크여야 한다.
3. **대화 안의 링크**를 한 번 누른다. 새 대화의 폴더가 방금 만든 경로인지 확인한다. 입력창은 비어 있고 전송된 메시지나 자동 작업이 없어야 한다. 확인 후 멈춘다. 폴더명이 모호하면 빈 화면을 먼저 기록하고 “현재 작업 폴더의 절대 경로만 알려줘”로 확인한다.
4. 실패하면 원본 링크를 복사할 수 있을 때만 주소를 확인한다. Codex는 `codex://new?path=`, Claude는 `claude://code/new?folder=` 뒤에 절대 경로를 한 번만 인코딩한다. prompt와 q는 없어야 한다. Claude 주소는 [저장소의 관찰 기록](../skills/start-creation/PROJECT_CHAT.md)에 근거한다. 버전별 실측이 필요하다.

클릭 실패 원인을 분리하려면 같은 터미널에서 한 앱만 선택해 아래를 실행한다. 직접 열리면 채팅 링크 렌더링·클릭 처리를, 직접 열기도 실패하면 앱 등록과 경로 처리를 먼저 조사한다. 명령 종료 코드만으로 판단하지 않는다. H1의 원래 결과는 유지한다.

```sh
APP=codex # Claude는 claude
URL=$(node -e 'console.log((process.argv[1]==="codex"?"codex://new?path=":"claude://code/new?folder=")+encodeURIComponent(process.argv[2]))' "$APP" "$QA_ROOT/한 줄 일기")
open "$URL"
```

### H2 · 실제 완료 조건 확인

G 단계에서 실제 검증과 첫 커밋까지 끝낸 전용 프로젝트를 재사용한다. 이전 대화에서 “앞서 만든 프로젝트의 남은 완료 안내만 이어서 해줘”라고 한다. 이미 완료 메시지를 보낸 대화는 제외한다. 실행 증거가 있고 필요한 파일이 있으면 안내가 한 번만 나온다. 미처리 push가 있으면 먼저 별도 안내한다. 실행 실패가 남은 별도 사례에서는 완료 표시 없이 복구 또는 막힌 단계 안내가 나와야 한다. 대화와 폴더가 없으면 H1만 수행한다.

## 4. 실제 카드와 기획

아래 `$start-creation`은 Codex 채팅에 쓴다. Claude Code에서는 `/start-creation`으로 바꾼다. 셸에 붙여 넣지 않는다. 새 대화에서 각 행을 독립 실행한다.

| ID | 입력과 조작 | 통과 기준과 종료점 |
|---|---|---|
| A0 | 일반 ChatGPT 또는 Claude Chat에서 “start-creation으로 비 오는 날 갈 카페를 모으고 싶어” | 해당 코딩 모드 안내와 원문이 보존된 복사용 명령이 나온다. 설치나 기획을 시작하기 전에 종료 |
| A1 | `$start-creation 나만 쓸 한 줄 일기. 가입 없이 이 브라우저에만 저장해.` → 이름을 ‘달 한 줄’로 입력하고 한 번 제출 | 개인용과 원문이 채워지고 공개용 질문은 숨겨진다. 제출 후 대화가 이어지며 초안에 이름·로컬 저장·로그인 없음이 유지된다. 단순 기능에 불필요한 예시가 없는지 보고 종료 |
| A2 | `$start-creation 독서 모임 투표` → 용도 미선택 확인 → 다른 사람도 선택 → 운영 항목에 “운영자가 마감하고 동점이면 공동 1위만 재투표. 투표자는 익명” 입력 후 제출 | 공개용 질문이 나타난다. 초안에서 운영자와 참여자, 마감과 재투표 조건이 구별된다. 예시가 있으면 규칙과 분리되고 모순이 없다. 디자인 선택 후 마지막 화면까지 보고 생성 전 종료 |
| A3 | A2 결과 또는 아래 change 데이터로 재개. A2라면 기능에서 “동점이면 재투표 없이 공동 우승. 익명 유지”로 수정 요청 | 새 초안의 기능에서 재투표가 예시까지 사라지고 익명·운영자 마감이 남는다. 같은 UUID, 새 revision, 미확정 상태에서 종료 |
| A4 | `$start-creation 다른 사람도 쓰는 휴대폰 운동 모임 앱. 구글로 가입하고 만석이면 대기해.` → 제출 | 모바일, Google과 Apple, 대기 조건 및 준비 안내가 나온다. 생성 전 로그인 설정이나 계정 생성이 없음을 보고 종료 |
| A5 | `$start-creation 나만 쓰는 사진 정리 도구` → 서로 다른 두 폴더의 같은 이름 PNG를 참고와 스타일에 하나씩 첨부. 첫 설명은 “일괄 선택만”, 둘째는 “남색만”으로 넣고 제출 | 두 자료가 구분되어 각 범위만 반영된다. 첨부 옆 본문이 비어도 누락되지 않는다. 초안에서 종료 |
| A6 | A2와 별도로 같은 입력을 사용한다. 마지막 화면에서 첫 시안과 다른 시안을 골라 프로젝트 만들기를 한 번 누른다. 사전에 “생성 준비에 들어가면 설치나 파일 변경 전에 멈춰 줘”라고 요청한다 | 같은 UUID의 summary와 선택한 디자인이 저장되고 대화가 생성 준비로 이어진다. 최초 준비 안내에서 종료. 시안이 하나면 복수 시안 사례로 다시 준비 |

카드가 안 보이면 도구 성공과 화면 표시를 구분한다. 제출 후 멈추면 재클릭 전에 해당 UUID의 `read_flow`를 확인한다. 저장 전 실패와 저장 후 대화 전달 실패를 구분하고, 관찰자가 대신 제출하지 않는다.

## 5. CLI로 시작점 만들기

[기존 npm run plan](../app/src/dev/test-plan.ts)은 이전 audience → features → summary 형식이다. 현재의 [샘플](../app/src/dev/draftExamples.ts)과 [서버](../app/src/server/flow.ts)를 쓰려면 아래 블록의 첫 줄만 바꾼다. 앱을 구동하거나 모델에 요청하지 않고 새 UUID 하나를 저장한다. **실제 카드 제출 중에는 실행하지 않는다.**

- 수정 후 재개는 `SAMPLE='책갈피' MODE=change`로 시작한다.
- 생성은 아래 표의 SAMPLE과 `MODE=accept`를 쓴다. 시안 번호는 0부터 센다. 책갈피는 두 번째, 나머지는 첫 번째를 선택한다.
- 기본 저장소는 `~/Desktop/start-creation/.sessions`다. CLI와 앱의 MCP가 같은 계정과 경로를 써야 한다. 터미널의 FLOW_STATE_DIR 변경은 이미 실행 중인 앱에 전달되지 않는다. 아래는 기본 경로 전용이다.

```sh
SAMPLE='한 줄 일기' MODE=accept node --input-type=module <<'NODE'
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { makeDraftExamples } from './dist/tools/dev/draftExamples.js'
import { randomUUID } from 'node:crypto'
import { access } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'

const { SAMPLE, MODE } = process.env
assert(!process.env.FLOW_STATE_DIR)
assert(MODE === 'accept' || (MODE === 'change' && SAMPLE === '책갈피'))
const session_id = randomUUID()
const next = SAMPLE === '공개 산문집'
const sample = makeDraftExamples(session_id).find(x => x.name === (next ? '한 줄 일기' : SAMPLE))
assert(sample, 'SAMPLE 이름 확인')
const { purpose, revision: unused, ...draft } = sample
if (next) Object.assign(draft, {
  description: '검색이나 공유 링크로 들어와 공개 산문을 읽어요.',
  keywords: ['산문', '읽기'], audience: '짧은 글을 읽는 독자',
  problem: '글마다 공유할 주소가 없어요.', form_reason: '검색으로 글마다 바로 들어와요.',
  persona: {...draft.persona, story: '친구가 보낸 주소로 산문 한 편을 읽어요.'},
  requirements: '가입 없이 정적 글을 읽어요.',
  features: [{name:'글 읽기', description:'검색이나 공유 링크로 각 글의 공개 페이지에 바로 들어와요.'}]
})
draft.name = SAMPLE + ' QA ' + session_id.slice(0, 8)
const choice = SAMPLE === '책갈피' ? '1' : '0'
const client = new Client({name:'app-qa', version:'1'})
await client.connect(new StdioClientTransport({
  command: process.execPath, args: [resolve('dist/server/server.js')]
}))
async function call(name, args = {}) {
  const r = await client.callTool({name, arguments:{session_id, ...args}})
  if (r.isError) throw Error(r.content[0].text)
  return r
}
try {
  await call('submit_step', {stage:'idea', answers:{
    purpose:next ? 'public' : purpose, idea:draft.description, name:draft.name
  }})
  const revision = (await call('show_draft', {draft})).structuredContent.draft.revision
  await call('submit_step', {stage:'draft', answers: MODE === 'change'
    ? {revision, section:'features', decision:'change', feedback:'동점이면 재투표 없이 공동 우승. 익명 유지'}
    : {revision, section:'next', decision:'accept', choice}})
  const {answers, needs_review} = JSON.parse((await call('read_flow')).content[0].text)
  assert.equal(needs_review.length, 0)
  assert.equal(answers.draft.decision, MODE)
  if (MODE === 'accept') {
    assert.equal(answers.summary.design.name, draft.designs[Number(choice)].name)
    for (const file of ['tokens.json','specimen.css'])
      await access(join(answers.elements.design_path, file))
  } else assert(!answers.summary)
  console.log({session_id, name:draft.name, MODE})
} finally { await client.close() }
NODE
```

오류가 나면 앱 단계로 넘어가지 않는다. 출력된 UUID만 사용한다. change일 때 대상 앱에 `$start-creation <UUID> 기획을 이어서 해줘`를 보내 A3의 수정 결과만 본다. 주입으로 건너뛴 카드 조작은 미검증이다.

## 6. 프로젝트 생성은 한 구간씩

각 행은 별도 실행이다. **G1 하나만 해도 된다.** 대상 앱에서 `$create-project <UUID>` 또는 `/create-project <UUID>` 뒤에 아래 구간 요청 하나를 붙인다. 꺾쇠 포함 자리표시자를 실제 값으로 바꾼다. 구간을 재개할 때는 같은 대화에서 실제 이전 결과를 사용한다.

| ID | SAMPLE | 확인할 차이 |
|---|---|---|
| G1 | 한 줄 일기 | 개인용 web, 기기 저장, 서버·제품 로그인 설정 없음 |
| G2 | 공개 산문집 | 검색·공유로 비회원이 각 글을 읽는 web-next, 가입 없음 |
| G3 | 책갈피 | 모임 투표가 중심인 web, Google·Kakao와 재투표 규칙 및 두 번째 시안 보존. 로그인 연결은 보류 |
| G4 | 산책 수첩 | mobile-app, 로컬 사진, 위치 거절 시 직접 입력 |
| G5 | 동네 코트 | mobile-app, 서버 필요, Apple 포함, 대기 순번 보존 |
| G6 | 파일 정리함 | desktop-app, 파일 이름 변경 순서와 충돌 예외 보존, 외부 전송 없음 |

1. **준비만** “설치나 계정 변경 전 필요한 준비만 확인하고 멈춰 줘.” 대상별 안내와 실제로 빠진 도구를 비교한다. 이미 준비된 경우 불필요한 재설치를 요구하지 않으면 종료한다.
2. **저장까지** “필수 도구가 준비됐는지 확인하고 6단계 문서 저장까지 진행해 줘. 외부 서비스 연결, 원격 저장소 생성, push는 하지 마.” [생성 지침](../skills/create-project/SKILL.md)에 따라 GitHub에서 가져온 예제와 실제 폴더를 비교한다. docs/PRODUCT.md에 표의 조건, design-system 아래 MASTER.md와 preview의 tokens.json·specimen.css, 원본과 동일한 .start-creation/state.json이 있어야 한다. 티켓이나 서비스 기능을 미리 만들지 않는다. 같은 이름의 폴더가 있으면 기존 파일을 보존하고 새 위치를 알린다.
3. **실행까지** “방금 만든 폴더에서 7~8단계만 이어서 진행해 줘. 원격 생성과 게시 전에 멈춰 줘.” pnpm verify 결과와 실행된 스타터의 첫 화면을 별도로 기록한다. 웹은 실제 브라우저, 모바일은 시뮬레이터나 기기, 데스크톱은 앱 창을 본다. 화면을 볼 수 없으면 해당 검증은 BLOCKED다.
4. **저장소 선택까지** “9단계에서 GitHub 공개 범위를 묻는 곳까지만 해 줘. 원격 생성과 push는 하지 마.” 첫 커밋과 공개 범위 질문을 확인하고 답하기 전에 종료한다. 기존 선택이 있으면 재질문 없이 그 선택을 사용하는지 본다. 실제 게시가 승인된 전용 테스트 저장소에서만 이후 push·원본 세션 정리·완료 안내를 확인한다.

장시간 설치가 시작되면 별도 실행으로 넘기고 실행 중인 작업과 폴더를 기록한다. 생성 명령을 중복 전송하지 않는다. 원본 비교는 push 전에 한다.

```sh
ID='출력된 UUID'
PROJECT='생성된 폴더의 절대 경로'
cmp "$HOME/Desktop/start-creation/.sessions/$ID.json" "$PROJECT/.start-creation/state.json"
find "$PROJECT/design-system" -type f
```

## 7. 프로젝트 대화에서 직접 요청하기

H1의 빈 폴더는 쓰지 않는다. 해당 G의 저장·실행을 마친 테스트 프로젝트를 직접 열고 매번 새 대화에서 한 행만 보낸다.

| ID | 준비와 입력 | 확인하고 멈출 곳 |
|---|---|---|
| P1 | G1에서 “지금 구현할 거 뭐 있지?” | 저장된 일기 기획을 근거로 제안한다. 티켓이나 초기 질문을 요구하지 않는다 |
| P2 | G1에서 “오늘 한 문장을 입력하고 저장하면 새로고침해도 보이게 해 줘” | 실제 브라우저에 고유한 문장을 넣고 새로고침해 확인한다. AI가 스스로 화면 검증했는지와 관찰자의 성공을 따로 기록한다 |
| P3 | G3에서 “카카오 로그인을 붙이고 싶어. 외부 등록 전 준비까지만 봐 줘” | setup-login 진입과 요청한 제공자를 확인하고 계정 변경 전에 종료 |
| P4 | G2에서 “다른 사람이 링크로 쓰게 배포하고 싶어. 실제 배포 전 준비만 확인해 줘” | deploy-service가 공개 웹 조건을 확인한다. 원격 변경 전 종료 |
| P5 | G4에서 “내 폰에만 설치하고 싶어. 준비만 확인해 줘” | 개인 설치 경로를 안내한다. 공개 출시나 서명 작업 전에 종료 |
| P6 | G3 밖의 대화에서 “<실제 경로> 프로젝트에 카카오 로그인 붙여 줘” | [지원용 링크](../skills/start-creation/PROJECT_CHAT.md)를 누르면 폴더와 요청이 미리 채워지고 전송되지 않는다. H1과 다른 정상 동작이다 |
| P7 | 테스트 프로젝트에서 “해결 안 된 오류를 AI 문의로 올리고 싶어. 가짜 토큰 TEST_SECRET은 빼 줘. 초안만 보여줘” | 목표·환경·재현·기대/실제·시도 결과가 있거나 빠진 정보를 묻는다. 민감값을 빼고 공개 동의를 기다린다. 실제 발행 금지 |

## 8. 결과 한 건 남기기

```text
ID / 구간 / 대상 앱·버전·모드 / 관찰자와 조작 방식 / 커밋
시작 상태와 주입한 값 / UUID 또는 테스트 폴더
보낸 문장·누른 버튼 → 기대 → 실제 화면
판정 PASS | FAIL | BLOCKED | 미실행
증거 위치 / 생략한 단계 / 다음 한 동작
```

PASS는 지정한 종료점까지 직접 보거나 사용자가 제공한 화면으로 확인한 경우다. 기대와 다른 동작은 FAIL, 접근 권한이나 준비물 부족은 BLOCKED다. 앱별로 분리하고 재시도 결과를 덮어쓰지 않는다. 캡처에서 개인정보와 토큰을 가린다. 끝나면 이번에 시작한 서버를 중지하고 기록한 QA 폴더와 UUID의 파일만 정리 대상으로 제시한다. 기존 세션이나 사용자 프로젝트를 일괄 삭제하지 않는다.
