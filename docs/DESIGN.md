# 기술 설계: Desktop 대화의 인터랙티브 UI

상태: 후보 설계 · 2026-12-01  
제품 흐름: [SPEC.md](SPEC.md) · 프로젝트 생성 단일 기준: [PROJECT_CREATION.md](PROJECT_CREATION.md)

## 결정하고 싶은 것

사용자가 ChatGPT 앱의 Codex 또는 Claude Code Desktop에서 AI와 대화할 때, 질문과 선택지, 무드보드, 화면 시안을 **대화 안에서 직접 조작**하도록 한다. 대화에 HTML 코드를 텍스트로 출력하는 것이 아니라, Desktop이 제공하는 UI 표시 영역에 HTML 기반 인터페이스를 렌더링해야 한다.

**구현 후보는 MCP Apps의 도구 결과 위젯이다.** 스킬이 MCP 도구를 호출하면 Desktop 호스트가 해당 도구에 연결된 UI를 대화 영역의 카드로 표시하고, 사용자의 선택을 MCP 도구에 전달하는 구조다. 단, 아래에서 설명하듯 두 코딩 Desktop에서 실제로 지원하는지는 아직 검증되지 않았다. 따라서 이것은 확정된 호환성 주장이 아니라 우선 검증할 구체적인 설계다.

## 조사 결과와 권장 표면

인터랙티브 HTML은 **MCP Apps 위젯에 임베딩**하거나, **Desktop 내장 브라우저에서 웹 페이지로 표시**할 수 있다. 둘은 다르다. 전자는 도구 결과에 연결된 샌드박스 iframe이고, 후자는 대화 옆 브라우저 패널이다. 단순히 AI 응답에 HTML 코드를 출력하는 것만으로 어느 쪽이든 실행된다고 가정하지 않는다.

- **Codex 내장 브라우저**: OpenAI는 [대화 옆 내장 브라우저에 사이트를 띄우고 화면 요소에 주석을 달아 피드백하는 사용 사례](https://developers.openai.com/blog/how-i-stay-in-the-flow-with-ultrafast)를 소개한다. 화면 시안과 영역 피드백에 적합한 구체적인 Desktop 표면이다. 이 자료는 임의 로컬 페이지의 자동 개방이나 모든 배포 환경을 보장하지 않는다.
- **Claude Code Desktop Browser pane**: [공식 Desktop 문서](https://code.claude.com/docs/en/desktop#preview-your-app)에 따르면 로컬 세션에서 개발 서버를 열어 실행 중인 웹 앱을 직접 조작할 수 있다. 채팅의 HTML 파일 경로도 열 수 있으며, SSH/WSL에는 별도 제한이 있다. [Anthropic의 데모](https://www.youtube.com/watch?v=UCD7Hnx_THQ)는 미리보기 요소를 선택해 피드백하는 경험도 보여준다.
- **Claude Code 탭의 MCP Apps**: [Claude Code MCP 문서](https://code.claude.com/docs/en/mcp)는 `ui://`와 MCP Apps HTML을 호스트가 렌더링하는 리소스로 구분한다. 실제 Code 탭에서 위젯은 표시되지만 앱에서 서버로 도구 호출이 실패한 [버그 보고](https://github.com/anthropics/claude-code/issues/106708)가 있다. 이는 Code 탭 렌더링의 실제 사례이지만, 모든 버전·설정의 정상 작동을 보증하지는 않는다.
- **Codex 대화 내 임베딩**: [MCP Apps 표준](https://apps.extensions.modelcontextprotocol.io/api/documents/overview.html)과 [OpenAI UI 가이드](https://developers.openai.com/plugins/build/chatgpt-ui)는 임베디드 HTML 위젯의 구조를 설명하지만, 후자는 ChatGPT를 명시한다. ChatGPT 앱의 Codex에 대한 [렌더링 이슈](https://github.com/openai/codex/issues/28912)와 [앱 도구 이슈](https://github.com/openai/codex/issues/55167)는 버전별 제약을 보여준다.

**권장 설계**: 대화 안의 MCP Apps 임베딩을 목표로 하되, 시각적으로 큰 무드보드·시안은 각 Desktop의 내장 브라우저 패널도 사용한다. 내장 패널에서 여는 페이지 역시 인터랙티브 HTML이다. 호스트가 위젯 또는 내장 패널의 필수 기능을 지원하지 않을 때만 외부 브라우저를 사용한다. Desktop별 위젯 지원과 열기·제출 동작은 아래 표처럼 구분한다.

## 어떤 Desktop UI를 사용하는가

| Desktop | 사용하려는 UI | 확인 상태 |
| --- | --- | --- |
| ChatGPT 앱의 Codex | MCP 도구 결과에 연결된 **대화 내 MCP Apps 위젯**. 간단한 질문은 카드, 시안처럼 공간이 많이 필요하면 호스트가 허용하는 확장 화면을 요청한다. | ChatGPT 앱의 Codex에서 임의 MCP Apps의 렌더링과 상호작용을 공식 문서만으로 확정하지 못했다. [렌더링 관련 이슈](https://github.com/openai/codex/issues/28912)와 [앱 제공 도구 관련 이슈](https://github.com/openai/codex/issues/55167)가 있어 대상 버전에서 실험이 필요하다. 이슈는 모든 버전의 현재 지원 상태를 뜻하지 않는다. |
| Claude Code Desktop | 동일하게 **대화 내 MCP Apps 위젯**을 우선 시도한다. | Claude Code 탭에서 위젯이 표시된 [사례](https://github.com/anthropics/claude-code/issues/106708)가 있으나 같은 보고에서 서버 도구 호출 오류도 제기됐다. 대상 버전에서 표시와 제출을 함께 검증한다. |

[MCP Apps 표준](https://apps.extensions.modelcontextprotocol.io/api/documents/overview.html)은 호스트가 UI 리소스를 iframe으로 렌더링하고 UI와 도구가 통신하는 방식을 정의한다. OpenAI의 [UI 가이드](https://developers.openai.com/plugins/build/chatgpt-ui)는 ChatGPT의 MCP Apps UI를 설명한다. 어느 문서도 여기서 요구하는 두 Desktop의 모든 기능을 보장하지는 않는다.

## 대화 안에서 어떻게 동작하는가

1. 사용자가 Desktop에서 제작 스킬을 시작한다.
2. AI가 질문 또는 시안을 준비하고 UI를 표시하는 MCP 도구를 호출한다.
3. 도구는 `_meta.ui.resourceUri`로 HTML UI 리소스를 연결한다. 호스트가 MCP Apps를 지원하면 도구 결과 위치에 UI를 표시한다.
4. 사용자가 카드·입력란·이미지에서 선택하고 제출한다. UI는 MCP Apps 브리지를 통해 서버 측 제출 도구를 호출한다.
5. 제출 결과를 저장하고 에이전트가 읽을 수 있게 전달한다. AI가 결과를 확인해 다음 질문이나 피드백 반영으로 진행한다. 이때 사용자의 클릭만으로 AI의 다음 턴이 자동 시작되는지, 호스트별 추가 조작이 필요한지는 실험으로 확인한다.

UI는 공통 MCP Apps 브리지부터 사용한다. 특정 호스트 전용 API, 앱 내부에서만 제공하는 도구, 임의 HTML의 자동 실행에 의존하지 않는다. 결과가 실제로 에이전트의 다음 행동에 전달되는지까지 확인해야 성공이다. UI가 표시되기만 하는 것은 충분하지 않다.

## 단계별 화면

| 단계 | 사용할 화면 | 사용자에게 보여줄 UI와 행동 |
| --- | --- | --- |
| 앱 설치 안내 | **웹 채팅의 대화 메시지** | Codex·Claude Code 밖에서 시작한 사용자에게 두 앱의 설치·요금제·로그인과 앱에서 처음 보낸 메시지를 다시 보내 달라는 말을 한 메시지로 안내한다. 안내문은 `DESKTOP.md`가 정한다. |
| 시작·환경 준비 | **대화와 필요한 경우 Desktop 내장 브라우저** | AI가 기준에 따라 시작 환경을 준비하고 결과를 알린다. 브라우저 로그인과 사용자가 직접 해야 하는 권한만 안내한다. |
| 아이디어 입력 | 대화 내 MCP Apps 위젯 | ‘나만’·‘다른 사람도’ 선택과 아이디어는 필수다. 입력 안내는 항상 보인다. 추가 질문은 한 열로 배치하고 바로 아래에 답한다. 아이디어와 추가 질문 모두 여러 자료를 첨부하고 파일마다 활용 방법을 적거나 삭제할 수 있다. |
| 초안 검토 | 대화 내 MCP Apps 위젯 | 서비스 소개, 주요 기능, 디자인, 다음 작업을 자유롭게 넘긴다. 각 단계에서 의견을 보내고 수정한 부분으로 돌아온다. |
| 디자인 선택 | 초안의 세 번째 화면 | 1~3개 안에서 같은 내용과 조작 상태를 유지한다. 첫 입력의 취향을 반영한 색상, 글씨, 여백, 모양을 비교한다. |
| 다음 작업 | 초안의 마지막 화면 | 환경 설정, 필요한 경우 로그인 기능 연결, 배포 또는 개인 기기 설치 순으로 필요한 계정과 비용을 안내한다. 공개 모바일 앱은 계정별 테스트 및 심사 조건을 구분한다. 선택한 안으로 프로젝트 생성을 요청한다. |
| 프로젝트 준비 | **대화와 필요한 경우 Desktop 내장 브라우저** | AI가 [프로젝트 생성 단일 기준](PROJECT_CREATION.md)에 따라 준비하고 결과나 실패한 단계를 알린다. 로그인과 사용자가 직접 해야 하는 권한만 안내한다. |
| 기능별 시안 | **대화 안의 카드(MCP Apps 위젯)**, 카드가 안 뜨거나 제출이 안 되는 호스트는 내장 브라우저 | 프로젝트 준비가 끝난 뒤, 기능을 구현할 때 부른다. 프로젝트 준비 마지막 안내(`SETUP/turns/P3-repository-visibility.md`)가 이를 미리 알린다. 화면이 바뀌는 티켓마다 구현 전에 시안을 최대 3개 보여 준다. A·B·C 탭으로 한 번에 하나씩 보고(A는 사용자 원문과 승인된 디자인을 가장 충실히 따른 안으로 "추천" 표시가 붙고 처음에 선택돼 있다)(모바일 폭 보기 가능), "A안이 좋아요"처럼 보고 있는 안의 이름이 붙은 선택지로 그 안을 고르거나 "맘에 드는 게 없어요"로 의견 한 칸(화면 요소 카드와 같음, 안 이름은 사용자가 직접 적음)과 이미지를 보낸다. 열려 있던 탭은 의견의 대상으로 저장하지 않는다. 안 이름이 없으면 모든 안에 대한 의견이다. 의견이 닿은 안은 모두 다시 만들어 "수정됨"으로 다시 보여 주고 승인될 때까지 반복한다. 시안 HTML은 카드가 앱 전용 도구 `read_ticket_option`으로 한 개씩 불러와 `srcdoc` iframe에 넣는다. 결정은 세션 JSON의 `answers.tickets[번호]`에 저장된다. 카드 안 렌더링은 Codex(ChatGPT 앱)에서 2026-12-05에 확인했고(탭 전환, 제출, 저장, 대화로 자동 전달), Claude Code Desktop은 아직 확인하지 못했다. |
| 새 작업 | **대화 내 MCP Apps 위젯** | 조사 서브스킬이 찾은 사례 링크·설명과 이를 참고한 추천안을 보고, 읽기 쉬운 작업 초안을 검토·수정·저장한다. |

입력 카드는 `계속` 버튼 아래에 다음 단계를 알리는 짧은 한 문장(`show_step`의 `next`)을 보여주고, 맨 위에 대략적인 진행 막대를 보여준다. 진행 위치는 서버가 `show_step`·`open_browser_step` 결과에 `progress`로 넣으며(공개 서비스만 운영자 정보 단계를 센다), 스킬이 보내지 않는다. 요약 카드의 구역은 필드의 `group` 값으로 나눈다. 핵심 기능 카드는 기능 입력칸을 하나만 보여주고 '기능 추가'로 늘린다.

MCP Apps 위젯은 채팅의 일반 텍스트 출력이 아니라 호스트가 도구 결과에 임베딩하는 HTML이다. 위젯에서 필수 제출 기능이 동작하지 않는 Desktop은 해당 단계도 내장 브라우저 HTML로 처리한다. 내장 브라우저를 사용할 수 없으면 외부 브라우저를 사용한다.

이미지 첨부, 시안 안의 요소 지정과 각 Desktop에서 위젯 제출 결과를 대화로 전달하는 방법은 검증 전이다.

## 이 프로젝트의 구조

```text
start-creation/
├── skills/
│   ├── start/             # 대상부터 프로젝트 준비까지 진행하는 스킬
│   ├── perform-work/      # 시안 선택 후 기능을 구현하는 스킬
│   ├── create-work/       # 사용자의 설명을 작업 초안으로 정리하는 스킬
│   └── find-examples/     # 유사 서비스의 링크와 간단한 설명을 찾는 스킬
├── ui/                    # 질문 위젯과 내장 브라우저용 HTML 화면
├── server/                # MCP 도구, 화면 제출 및 진행 상태 처리
├── SPEC.md
└── DESIGN.md
```

위 구조는 이 도구의 배포 단위를 설명하는 제안이다. 사용자가 만들 서비스의 저장소 구조가 아니다. 시작·작업 수행·작업 생성 스킬은 공통 UI와 서버를 호출하고, 유사 서비스 조사 서브스킬은 핵심 기능과 작업 생성 단계에서 호출한다. 두 Desktop의 스킬·MCP 등록 방법은 각각에 맞게 제공한다. `ui/`의 단계별 화면은 앞 표를 따른다. 내장 브라우저와 대화 위젯은 가능한 화면 코드를 공유하되, 호스트와의 연결 방식은 구분한다.

## 기준 문서와 책임 범위

`SPEC.md`는 제품 동작과 사용자가 경험하는 프로젝트 준비 결과를 정의한다. `PROJECT_CREATION.md`는 생성 프로젝트의 위치·구조·기술·설치·외부 연동·보안·검증 방법을 정하는 단일 기준이다. 이 문서는 해당 준비 과정에서 Desktop이 정보를 표시하고 제출하는 UI 표면만 설계하며, 프로젝트 구성과 설치 절차를 다시 정의하지 않는다.

## 사용할 API와 연결 방식

| 용도 | 사용할 API 또는 표면 | 적용 방식과 확인할 경계 |
| --- | --- | --- |
| 대화에 위젯 표시 | **MCP Apps** `ui://` 리소스와 `_meta.ui.resourceUri` | 스킬이 MCP 표시 도구를 호출하고, Desktop 호스트가 연결된 HTML을 렌더링한다. 호스트별 지원은 아직 확정되지 않았다. [MCP Apps 개요](https://apps.extensions.modelcontextprotocol.io/api/documents/overview.html) |
| 위젯 입력 제출 | **MCP Apps 브리지** `tools/call` | 사용자의 입력과 선택을 서버 측 MCP 도구에 전달한다. 에이전트가 결과를 읽고 대화를 이어가는 경로는 Desktop별로 확인한다. [MCP Apps 통신](https://apps.extensions.modelcontextprotocol.io/api/documents/overview.html) |
| 위젯에서 모델에 맥락 전달 | **MCP Apps 브리지** `ui/update-model-context` | 사용자의 선택이나 수정 내용을 모델이 볼 맥락으로 전달하는 후보. 제출을 이것에만 의존하지 않고 서버에 기록한다. 다음 턴을 자동으로 시작하는 기능이라고 가정하지 않는다. [MCP Apps 통신](https://apps.extensions.modelcontextprotocol.io/api/documents/overview.html) |
| 무드보드·시안 표시 | **Desktop 내장 브라우저 + 로컬 HTTP** | 서버가 인터랙티브 HTML을 제공하고 Desktop 내장 브라우저에서 연다. 사용자의 선택과 피드백을 서버에 제출한다. Claude의 [Browser pane](https://code.claude.com/docs/en/desktop#preview-your-app)과 Codex의 [내장 브라우저 사용 사례](https://developers.openai.com/blog/how-i-stay-in-the-flow-with-ultrafast)를 근거로 한다. 자동 열기와 결과 전달은 각 환경에서 확인한다. |
| 시안 특정 영역 피드백 | **Desktop의 미리보기 주석 기능 우선** | Codex의 내장 브라우저 주석과 Claude의 미리보기 요소 선택을 사용한다. 구조화된 결과를 스킬이 어떤 형태로 받는지는 검증한다. 필요 시 HTML 자체의 영역 선택을 대안으로 검토한다. |
| 이미지 첨부 | **브라우저 파일 입력** 및 호스트에서 제공하는 첨부 기능 | 내장 브라우저에서는 HTML 파일 입력을 후보로 삼는다. 위젯의 첨부·전달 지원은 호스트별로 확인한다. 특정 호스트 전용 API를 공통 지원으로 가정하지 않는다. |
| 유사 서비스 검색 | **에이전트의 웹 검색 도구** | 확인 가능한 출처를 찾아 링크와 짧은 설명을 반환하는 후보. Desktop별 검색 도구의 제공 여부와 접근 방식은 확인한다. |
| UI를 사용할 수 없는 경우 | **외부 로컬 브라우저** | 내장 위젯·브라우저를 사용할 수 없으면 동일한 HTML 화면을 외부 브라우저에 표시하고 결과를 도구에 전달한다. |

스킬과 서버 간 입력·결과의 데이터 형식(단계별 필드 id, 선택값, 저장되는 답)은 `docs/DEV_CARDS.md`의 "Fields and saved answers" 표가 정하고 테스트가 미리보기 예시와 맞는지 확인한다(2026-12-05). 서버 설치는 저장소 루트의 `INSTALL.md`를 사용자의 AI가 따르는 방식으로 정했다(2026-12-02). 설정 편집은 문서의 명령이 하고, 설치 스크립트나 레지스트리 배포는 이 방식으로 부족할 때 다시 검토한다. 서버 기동은 Desktop 설정에 Node 실행 파일의 절대 경로와 `dist/server/server.js`를 직접 적는 방식으로 정했다. 시스템 셸을 거치는 기동은 저장소가 바탕화면 아래일 때 막혔다(아래 실험 결과). 그래서 `INSTALL.md`는 Node 경로를 직접 등록한다. `INSTALL.md`는 서버와 스킬 외에 UI UX Pro Max도 설치한다. 1단계는 프로젝트와 상관없는 기반 도구(Homebrew, Git, nvm, Python 3, gh, Betterleaks, OSV-Scanner)를, 3단계는 pnpm을 설치하고, 스킬은 시작할 때 같은 확인을 다시 한다(2026-12-04). 공식 설치기(`ui-ux-pro-max-cli`, 버전 고정)를 `~/.start-creation/vendor` 안에서 실행하고, 필요한 `ui-ux-pro-max` 폴더만 Codex·Claude의 스킬 폴더에 연결한다. 설치기의 `--global` 옵션은 쓰지 않는다. 사용자의 개인 스킬 폴더에 부속 스킬 6개까지 쓰기 때문이다. OpenAI나 Anthropic의 모델 API를 이 UI 연결에 별도로 호출한다는 전제는 없다.

## 대화 내 UI가 안 될 때

먼저 같은 Desktop의 **내장 브라우저 패널**에서 로컬 작업 화면을 연다. 내장 패널을 사용할 수 없는 환경에서는 같은 스킬이 **외부 로컬 브라우저의 작업 화면**을 연다. Plannotator나 complex-prompt처럼 브라우저에서 입력하고 결과를 에이전트에 돌려주는 방식이다. 내장 패널은 대화 카드가 아니지만 Desktop 안에서 대화와 나란히 볼 수 있다. 외부 브라우저는 별도 창으로 이동한다. Plannotator의 [Markdown 주석 방식](https://github.com/backnotprop/plannotator/blob/main/apps/portal/ANNOTATE.md)은 참고 사례이며, 그 도구가 화면 시안 주석을 제공한다고 전제하지 않는다.

브라우저에서도 위 단계별 화면을 제공하고 제출 결과를 에이전트에 전달한다. 대화 내 위젯이 표시되지 않거나 필수 조작이 동작하지 않는 Desktop에서는 이 경로를 사용한다. UI 표시 여부만으로 제출·다음 턴까지 동작한다고 판단하지 않는다.

## 구현 순서 결정 (2026-12-01)

본 구현 전에 아래 실험용 최소 MCP Apps 예제를 먼저 만들고, 두 Desktop의 결과를 기록한 뒤 UI 경로를 확정한다. 진행 상태는 JSON 파일로 저장한다. 무드보드는 생활 속 분위기를 보여주는 Pexels 무료 라이선스 사진과 출처를 제공한다(SPEC 참고).

## 가장 먼저 확인할 실험

각 Desktop에서 동일한 작은 MCP Apps 예제를 실행하고 **Desktop 이름, 버전, OS, 설정**과 결과를 기록한다.

1. MCP 도구 결과에 입력란과 선택 버튼이 실제 대화 카드로 표시되는가?
2. 사용자의 선택이 서버 측 도구에 도착하고, AI가 그 결과를 읽어 다음 질문을 이어가는가? 추가 제출 조작이 필요한가?
3. 이미지 표시·첨부와 시안의 특정 영역 지정이 가능한가? 확장 화면을 요청할 수 있는가?
4. UI를 닫거나 Desktop을 재시작한 뒤 다시 열 수 있는가? 키보드로 선택과 제출이 가능한가?
5. 위 기능이 부족할 때 브라우저 화면에서 제출하고 같은 대화를 이어갈 수 있는가?

1~2번이 실패하면 해당 Desktop은 브라우저 경로를 사용한다. 3~4번에서 일부만 실패하면 해당 작업을 브라우저로 옮길 수 있는지 확인한다. 실험 결과가 나오기 전에는 두 Desktop 모두에서 대화 내 UI가 된다고 약속하지 않는다.

## 실험 결과 (2026-12-02)

### Claude Code Desktop

환경은 Claude Desktop 18.19841.1, macOS(Darwin 25.6.0), Code 세션이다. 서버는 `app/dist/server/server.js`이고 등록 위치에 따라 결과가 달랐다. 아래는 직접 확인한 내용이며 원인 설명은 구분해 적었다.

| 질문 | 결과 |
| --- | --- |
| 1. 대화 카드로 표시되는가 | 된다. `show_step`은 대화 카드로, `open_browser_step`은 "브라우저 패널에서 열림" 카드로 표시된다. |
| 2-1. 위젯의 선택이 서버 도구에 도착하는가 | `claude_desktop_config.json`에 등록하면 된다. `~/.claude.json`(CLI 등록)에 등록하거나 플러그인의 `.mcp.json`으로 제공하면(2026-12-02 확인) 카드는 표시되지만 제출 시 `IPC not available for MCP tool call`로 실패한다. 이 차이의 원인은 Desktop 번들 코드를 읽고 추정한 것이고 런타임에서는 확인하지 못했다. |
| 2-2. AI가 이어서 진행하는가 | 자동으로는 이어지지 않는다. `ui/message`(`app.sendMessage`)는 오류 없이 응답하지만 Code 세션에서는 메시지를 입력창에 채우기만 하고 전송하지 않는다. 사용자가 Enter를 눌러야 다음 턴이 시작된다. 첫 제출에서 거부되어 위젯에 "대화에 전달하지 못했습니다"가 표시되고, 다시 누르면 채워지는 경우가 있었다. `ui/update-model-context`도 같은 클릭 조건이 있다(번들 코드에서 확인, 런타임 미검증). |
| 3. 시안 표시 | 대화 카드가 아니라 브라우저 패널에서 연다. 패널은 `sandbox="allow-scripts"`(불투명 origin) iframe을 URL로 이동하면 요청을 보내기 전에 차단해 빈 화면이 됐다. 시안을 `srcdoc`으로 넣고 서버의 CSP 헤더를 `<meta>`로 다시 붙이면 같은 sandbox에서 렌더링과 탭 조작이 모두 동작한다. 이미지 첨부와 영역 지정은 확인하지 못했다. |
| 4. 다시 열기 | 위젯 HTML은 세션별로 고정된다. 기존 세션은 이전 빌드를 유지하고 새 세션은 새 빌드를 받는다. Desktop 재시작 후 같은 카드를 다시 여는 경우는 확인하지 못했다. |
| 5. 브라우저 화면 제출 | 패널에서 제출하면 답변이 세션 JSON에 저장된다. 사용자 채팅 메시지는 생기지 않으므로 에이전트는 `wait_browser_step`으로 제출을 기다린다. |

결론은 두 가지다. 대화 내 위젯은 서버를 `claude_desktop_config.json`에 등록해야 쓸 수 있고, 제출 뒤 다음 단계는 사용자의 Enter가 필요하다. 위젯은 제출 뒤 Enter를 안내하도록 바꿨다. 무드보드는 2026-12-05부터 대화 카드로 옮겼다(아래 표). 시안은 브라우저 경로를 쓴다.

### 서버 기동 (Claude Code Desktop, macOS)

저장소가 `~/Desktop` 아래에 있을 때 같은 서버를 세 방식으로 등록해 비교했다.

| 방식 | 결과 |
| --- | --- |
| `/bin/bash`가 저장소 안의 스크립트를 실행 | 실패. `Operation not permitted`로 종료 |
| `/bin/bash`가 저장소 밖의 스크립트를 실행 | 스크립트는 실행되지만, 그 안에서 저장소의 `.nvmrc`와 `dist`를 읽는 순간 같은 오류 |
| Node(v26.14.0) 실행 파일을 직접 지정 | 정상. 저장소 파일을 읽고 MCP 초기화에 응답 |
| 밖의 스크립트가 `exec`로 Node를 실행 | Node가 시작된 뒤에는 저장소 파일을 읽고 응답 |

원인은 macOS의 폴더 접근 권한으로 추정하며, 시스템 로그에서는 확인하지 못했다. 따라서 `.nvmrc`를 읽어 Node 버전을 고르는 셸 런처는 이 위치에서 쓸 수 없다. nvm 호환은 등록할 때 `.nvmrc` 버전으로 전환한 Node의 절대 경로(`node -p process.execPath`)를 적는 방식으로 한다(`INSTALL.md`). 앱을 `~/.start-creation`처럼 바탕화면·문서·다운로드 밖에 설치하므로 셸 런처를 다시 검토할 수 있으나 시험하지 않았다.

### Codex

사용자가 직접 실행해 전체 흐름이 동작하는 것을 확인했다. 이후 2026-12-02에 Codex(ChatGPT 앱 안의 Codex)를 재시작하고 전체 흐름을 한 번 더 실행했다.

| 항목 | 결과 |
| --- | --- |
| 서버 | 등록한 Node v26.14.0으로 실행. 폴더 접근 오류 없음 |
| 카드(audience → problem → features → identity → summary) | 제출하면 다음 카드가 자동으로 이어짐. Enter 입력이 필요 없음 |
| 분위기(mood) | 내장 브라우저에 사진 카드가 열리고, 제출 내용이 `wait_browser_step`으로 대화에 전달됨 |
| 화면 시안(elements) | `srcdoc` 방식 시안이 Codex 내장 브라우저에서 렌더링됨. 탭 전환, 대화상자, "변경하고 싶어요" 선택 시 피드백 입력란 표시 모두 동작 |
| UI UX Pro Max | 새 링크(`~/.codex/skills/ui-ux-pro-max`)로 스킬을 읽고 `search.py`를 실행함 |
| 최종 응답 | 기획 요약과 `design_path`를 보여주고 프로젝트 생성은 하지 않았다고 밝힘 |
| 토큰 URL | `wait_browser_step`과 `cua.createBrowserTab`에만 쓰임. 대신 제출한 흔적 없음 |

확인된 불편은 두 가지다. 작은 화면에서의 시안 검증은 Codex가 "완료하지 못했다"고 밝혔다. 시안 iframe의 첫 클릭이 포커스만 잡은 것처럼 보인 경우가 한 번 있었으나, 화면 캡처 시점 문제인지 구분하지 못했다.


## 서브에이전트 작업 위임

먼저 각 결과에 필요한 결정과 근거, 선행 작업을 정한다. 서로의 결과가 필요 없는 작업만 병렬로 실행한다. 앞선 결정이 바뀌면 영향을 받는 결과를 다시 검토한다.

[최초 초안](../skills/start-creation/planning/idea.md)에서는 메인이 사용자 여정과 기능을 기획하는 동안 [유사 서비스 조사](../skills/start-creation/planning/agents/service-researcher.md)를 진행한다. 둘을 종합한 뒤에만 [디자인 토큰 시안](../skills/start-creation/design/agents/design-planner.md)을 병렬로 만든다. 모두 원문, 레퍼런스 원본과 적용 범위, 기획 전체, 유사 UI의 관찰 근거와 확인하지 못한 부분을 받는다. A는 사용자 의도에 집중하고 B·C는 허용된 범위에서만 변화를 준다. 메인이 결과를 비교한 뒤 완성된 초안을 한 번에 표시한다.

Codex와 Claude Code의 기본 서브에이전트가 [공통 실행 규칙](../skills/shared/agents/dispatch.md)을 따른다. 별도 등록 없이 부모 모델을 상속하고, 위임이 불가능하면 메인이 같은 명세를 실행한다.

- [시안 제작](../skills/work-ticket/agents/preview-builder.md)에서는 메인이 사용자 원문, 원본 레퍼런스와 적용 범위, 확정 디자인, 티켓을 공통으로 전달한다. A에는 추가 방향을 주지 않는다. B와 C에는 사용자가 열어 둔 범위에서 서로 다른 배치나 상호작용을 하나씩 지정한다. 각자 자기 폴더에서 병렬로 빌드한다. 메인이 지시 준수, 완성도, 차별성 순으로 비교한 뒤 카드를 표시한다.
- [티켓 설계](../skills/shared/agents/ticket-planner.md)는 프로젝트 생성과 작업 추가에서 공용으로 쓴다. 초안과 의존성을 반환하고 메인이 검토 후 저장한다.

환경 사전 진단의 OS별 판정과 검증 계획은 [macOS·Windows 환경 진단 설계](ENVIRONMENT_CHECKER.md)에 정리했다.
