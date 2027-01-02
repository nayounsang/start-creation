# macOS 실앱 검증

실행 앱에서 저장소를 열고 대상 앱에 [스킬과 MCP](../INSTALL.md)를 연결한다. 사용자가 두 앱의 기본 모델을 미리 설정한다.

| 역할 | Codex | Claude |
|---|---|---|
| 기본 | GPT-6 Luna xhigh | Haiku 5.5 high |
| 케이스 담당 | GPT-6 Luna high | Haiku 5.5 medium |
| 파일 대조 전용 | GPT-6 Luna medium | Haiku 5.5 low |
| 판정 불가 시 재검토 | GPT-6 Luna xhigh | Sonnet 5.6 low |

시작할 때 주 에이전트 모델만 한 번 확인한다. **Astra·Sol·Opus 또는 모델 불명이면 실행을 거부한다.** 위임 시 표대로 지정한다. 지정할 수 없으면 허용 모델 상속이 확실할 때만 위임한다.

## 실행 앱에서 하나만 입력

**Claude Code → Codex** · [Claude Desktop](https://code.claude.com/docs/en/desktop#enable-computer-use) → Settings → Capabilities → Computer use 활성화

```text
/goal docs/APP_VALIDATION.md에 따라 Codex 실앱 전체를 서브에이전트 2명과 병렬 검증하고 결과와 보고서 경로를 알려줘.
```

**Codex → Claude Code** · [ChatGPT](https://learn.chatgpt.com/docs/computer-use) → Settings → Computer use → Control → Any App 활성화

```text
/goal docs/APP_VALIDATION.md에 따라 Claude Code Desktop 실앱 전체를 서브에이전트 2명과 병렬 검증하고 결과와 보고서 경로를 알려줘.
```

## 준비

```sh
RUN=$(mktemp -d "$HOME/Desktop/start-qa.XXXXXX")
echo "$RUN"
mkdir "$RUN"/{A0,A1,A2,A3,A4,A5,A6,H1,G1,G2,G3,G4,G5,G6,P6}
cd app
source ~/.nvm/nvm.sh && nvm install && nvm use && npm ci && npm run build
```

## 실행

A0은 일반 채팅에서 먼저 실행한다. 이후 각 열을 한 명씩 맡아 독립 진행한다. 마지막에 H1·H2를 실행한다.

| 큐 1 | 큐 2 |
|---|---|
| A1 → A3 → A5 | A2 → A4 → A6 |
| G1 → G7(G1) → G8 → P1 → P7 → P2 | G2 → G7(G2) → P4 |
| G4 → G7(G4) → P5 | G3 → G7(G3) → P6 → P3 |
| G6 → G7(G6) | G5 → G7(G5) |

- 주 에이전트만 Computer Use를 조작한다. 한 대화의 응답 대기 중 다른 대화를 진행한다. Claude 명령은 첫 `$`를 `/`로 바꾼다. 기대값은 보내지 않는다.
- 서브에이전트에는 RUN 절대 경로와 [담당 케이스](APP_CASES.md) 절만 전달한다. 각자 준비·실행·판정을 맡고, 화면 조작은 대화·경로·동작을 지정해 요청한다. 독립 브라우저는 직접 사용한다.
- A·G 시작은 `RUN/ID`의 새 대화다. 주입은 app/에서 한 번만 한다. 예시 `node seed-plan.mjs G1 > "$RUN/G1/seed.json"`. G7·G8은 생성 대화를 유지한다. P는 해당 G7 성공 후 프로젝트 새 대화에서 시작한다. P6만 RUN/P6에서 연다.
- 같은 프로젝트·포트·시뮬레이터·Supabase는 동시에 쓰지 않는다. 설치·빌드·verify는 합쳐서 한 건만 실행한다. 과부하 시 동시 실행을 한 건으로 줄인다.
- 권한·로그인은 사용자에게 맡긴다. 외부 등록·게시·결제·push 금지. 화면 증거가 없으면 BLOCKED다. 실패는 해당 케이스만 중단한다.

주 에이전트가 `RUN/results.md`에 `ID | 앱·경로 | 시작·종료 | 단계 | 기대 | 실제 증거 | PASS/FAIL/BLOCKED`를 기록한다. 24개 ID, 29행(G7은 6행)을 확인하고 총 소요 시간과 병렬 실행 구간을 보고한다.
