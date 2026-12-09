# 프로젝트 생성 단일 기준

상태: 기준안 · 실제 레퍼런스 프로젝트 검증 전 · 조사 기준일: 2026-12-02

이 문서는 생성되는 프로젝트에 **무엇을 넣고 어떤 순서로 만드는지**를 정하는 단일 기준(SOT)이다. [SPEC.md](SPEC.md)는 사용자가 경험하는 프로젝트 준비 요구를, [DESIGN.md](DESIGN.md)는 Desktop UI 표현을 다룬다. 프로젝트 파일·기술·의존성·스킬·외부 연동·검증 방식은 이 문서만 기준으로 삼고 다른 문서에 중복 정의하지 않는다. 라이브러리 버전과 외부 도구 호환성은 실제 레퍼런스를 만들 때 공식 출처에서 다시 확인하고 잠금 파일에 고정한다.

| 생성 대상 | 기준 구성 |
| --- | --- |
| 웹 | React + Vite SPA. 검색이나 공유 링크로 읽는 공개 페이지가 핵심이면 Next.js |
| 모바일 앱 | React Native + Expo |
| 데스크톱 앱 | Electron + React |
| 복잡한 서버 | Turborepo + NestJS. 레퍼런스에는 클라이언트를 두지 않고, 실제 제품 생성 때 LLM이 확정 기획에 맞는 클라이언트 레퍼런스를 가져와 적용한다. |

기획에서 고르는 것은 제품 경험과 화면 형태다. 라이브러리와 기술 구성은 아래 기준으로 정하고 사용자에게 기술 선택을 요구하지 않는다. 서버는 기획에 필요한 경우에만 추가한다.

레퍼런스는 프로젝트 이름이 아니라 형태별로 둔다. 각 레퍼런스에는 공식 스캐폴드, 기술 스택 설정, 검증 도구, 구현 위치 디렉터리만 둔다. 제품 구현과 제품별 디자인 시스템은 넣지 않는다. 프로젝트 생성은 알맞은 레퍼런스의 내용물을 가져와 기획에 맞게 채우는 방식으로 시작한다. 스킬은 해당 레퍼런스를 선택해 가져오고, 기술 구성과 구현 위치는 예제 파일을 따른다.

| 경로 | 내용 |
| --- | --- |
| examples/web/ | React + Vite SPA |
| examples/web-next/ | Next.js App Router |
| examples/mobile-app/ | React Native + Expo |
| examples/desktop-app/ | Electron + React |
| examples/complex-nest-server/ | Turborepo + NestJS API와 공유 패키지만 둔다. 클라이언트는 비워 두며, 실제 생성 때 LLM이 `examples/web/`, `examples/mobile-app/`, `examples/desktop-app/` 중 확정 기획에 맞는 레퍼런스를 가져와 적용한다. |

이 저장소의 앱과 예제 버전은 `.github/`에서 관리한다. Dependabot이 올린 PR은 `verify-examples.yml`이 예제를 새 프로젝트처럼 꺼내 검증하고 사람이 병합한다. Dependabot이 보지 못하는 고정 버전(MCP, 스킬, Node, pnpm, 예제 워크플로)은 `check-pins.yml`이 이슈 하나에 모은다. 취약점은 `security.yml`이 찾는다.

## 공통 구성

### 모든 프로젝트에 들어가는 것

| 항목 | 구성 |
| --- | --- |
| 프로젝트 지침 | Codex와 Claude Code가 함께 읽는 AGENTS.md(100줄 이하), 이를 가져오는 CLAUDE.md |
| 제품 맥락 | docs/agent/product.md는 확정 기획에서 만든다. 서버가 있으면 backend.md를 필요한 범위에서 둔다. 코드와 도구가 이미 제공하는 구조·검사 설명 문서는 만들지 않는다. |
| 디자인 기준 | 실제 프로젝트 생성 때 확정 기획의 승인된 design_path에서 만드는 design-system/{제품}/MASTER.md. 형태별 레퍼런스에는 넣지 않는다. |
| 한글 글꼴 | 한국어 UI에는 Pretendard Variable을 앱에 포함하고 `font-sans` 토큰에 연결한다. 승인된 design_path의 글꼴 선택이 있으면 이를 따른다. |
| 기획 이력 | 사용자 행동 단위의 기대 결과를 담은 tickets/. 형식·쪼개기·의존·완료는 아래 "작업 티켓"을 따르고 `work-ticket` 스킬이 한 장씩 처리한다. 화면이 바뀌는 티켓은 구현 전에, 다른 준비보다 먼저 시안을 최대 3개 보여 주고 사용자의 피드백과 승인을 받는다. 시안은 동작하는 화면이 아니라 눈으로 보는 목업이면 된다. |
| 설치된 스킬 | .agents/skills/ 원본, .claude/skills/ 연결, skills-lock.json의 고정 정보 |
| 실행 설정 | 필요한 프로젝트 범위 MCP·플러그인 설정, hooks와 CI |
| 런타임·패키지 | package.json, 잠금 파일, tsconfig, ESLint·Prettier·Lefthook 설정. 형태별 Node 버전을 .nvmrc와 engines에 고정하고 packageManager로 패키지 관리자를 고정한다. |
| 품질·검증 | 타입 검사, 린트, 포맷, 사용하지 않는 코드·의존성 검사, 단위 테스트, 빌드, CI, 실행 중 직접 동작 확인 |
| 보안 | 비밀값 제외, 의존성·비밀값 검사, 입력 경계 검증, 권한 기본 거부 |
| 보고 | AI가 준비와 기술 검증을 처리한다. 사용자에게는 실행 중인 프로그램에서 할 수 있는 일과 결과를 쉬운 말로 알린다. 확인이 끝나도 앱은 끄지 않고 바뀐 화면을 열어 둔다. 사용자가 직접 해야 하는 동작이 남으면 현재 화면의 정확한 조작 순서만 안내한다. |

AGENTS.md에는 문제 이해 → 설계 → 구현 → 리뷰 → 검증 → 제출 흐름과 각 단계에서 참고할 기획 정보·스킬·MCP·검사 명령을 둔다. 명령·스크립트·설치·기술 검증은 AI가 직접 실행하며 사용자에게 맡기지 않는다. 지침에서 정한 도구가 없으면 AI가 해당 도구를 설치·연결하고 다른 도구로 바꾸지 않는다. FSD 구조는 Steiger로 검증하고, 검사 도구가 확인하는 항목은 문서에 반복하지 않는다. 사용자에게 보이는 설명은 기획의 페르소나와 사용 언어를 따른다. ASD-STE100 방식처럼 짧고 분명한 문장을 쓰고, 개발·IT 용어 대신 사용자 흐름과 화면에서 할 수 있는 행동·결과로 설명한다. 전문 용어를 피할 수 없으면 내부 구현에만 두거나 쉬운 말로 바로 풀어 쓴다. 사용자의 조작이 꼭 필요하면 현재 보이는 앱·페이지·메뉴·버튼을 확인하고 정확한 순서로 한 번에 하나씩 안내한다. CLAUDE.md는 AGENTS.md만 가져온다.

서버·개인정보·비용 문서는 필요할 때만 만든다.

- 개인정보를 처리하면 docs/legal/data-inventory.md를 만들고 실제 화면·SDK·DB와 맞춘다.
- 비용이 발생하거나 늘 수 있는 서비스를 쓰면 docs/agent/costs.md에 요인·상한·확인일을 기록한다.
- 공개 서비스는 기획에서 받은 운영자 정보를 docs/legal/operator.md에 보관하고 법률 문서에만 사용한다. 값을 AI가 만들거나 AGENTS.md·외부 서비스에 넣지 않는다.
- 인증·데이터 경계를 다루면 docs/agent/backend.md에 권한과 데이터 흐름을 적는다.
- scripts/check-inventory.mjs로 수집 SDK·DB 필드를 data-inventory.md와, 유료 서비스 SDK를 costs.md와 대조한다. 문서에 없는 항목이 있으면 CI를 실패시킨다.

### 작업 티켓

`tickets/NNN-<이름>.md` 하나가 작업 하나다. `create-project`가 확정 기능에서 처음 티켓을 만들고, `add-ticket`이 기능 추가·변경·문제 신고를 티켓으로 더하고, `work-ticket`이 한 장씩 처리한다. 세 스킬 모두 이 절을 기준으로 삼는다.

**쪼개기.** 업무를 나눌 때 흔히 쓰는 수직 분할(vertical slice)을 따른다. 티켓 하나는 사용자가 화면에서 시작해 결과를 받기까지 끝까지 동작하는 행동 하나다. 화면·저장·서버처럼 층으로 나누지 않는다. 각 티켓은 INVEST(독립적, 범위를 조정할 수 있음, 사용자에게 가치가 있음, 작업량을 가늠할 수 있음, 작음, 확인할 수 있음)를 만족해야 한다. 너무 크면 SPIDR의 경로(다른 흐름), 화면(입력 방식·기기), 데이터(종류·범위), 규칙(조건·제한) 순서로 나눈다. 하나의 확정 기능이 여러 티켓이 될 수 있다. 나누는 기준은 AI가 정하고 사용자에게 묻지 않는다. 결과만 "게시판을 글쓰기, 목록, 댓글 세 가지로 나눴어요."처럼 한 줄로 알린다. 기획에 없는 기능을 쪼개기로 더하지 않는다.

**본문.** 사용자가 언제 시작하고, 화면에서 무엇을 선택하거나 입력하며, 어떤 결과를 받는지 쓴다. 끝난 것을 화면에서 확인하는 방법도 적는다. 짧고 익숙한 말로 쓴다.

**앞머리.**

```
---
status: todo
ui_change: true
design_path:
depends_on: []
---
```

- `status`: `todo`, `design`(시안 확인 중), `approved`(시안 승인), `doing`, `done` 순서로 바뀐다. 화면이 바뀌지 않는 티켓은 `design`과 `approved`를 건너뛴다.
- `ui_change`: AI가 정하고 애매하면 `true`로 둔다.
- `design_path`: 비워 두고 시안 승인 때 `work-ticket`이 채운다.
- `depends_on`: 먼저 끝나야 하는 티켓 번호 목록(예: `["001", "003"]`). 그 티켓의 결과 없이는 이 티켓을 화면에서 확인할 수 없을 때만 적는다. 로그인 티켓(`001`)은 로그인한 사용자가 쓰는 티켓의 의존이다. 티켓들은 순환 없는 그래프(DAG)여야 한다. 티켓을 더하거나 고친 뒤 AI가 순환과 없는 번호가 없는지 확인한다.

**완료.** 티켓은 `status: done`이 `main`에 병합되었을 때만 끝난 것이다. `work-ticket`은 작업 브랜치의 마지막 커밋에서 `done`으로 바꾸고, 프로젝트 `AGENTS.md`의 제출 흐름대로 CI 통과 후 병합한다. 병합되지 않으면 끝난 것이 아니다. 완료 여부는 항상 최신 `main`의 티켓으로 판단한다.

**고르는 순서.** 사용자가 고른 티켓이 있으면 그 티켓을 한다. 그 티켓의 의존이 끝나지 않았으면 먼저 할 티켓을 알리고 그것부터 한다. 고른 티켓이 없으면 진행 중인 티켓(`design`, `approved`, `doing`), 그다음 의존이 모두 끝난 `todo` 중 번호가 가장 낮은 티켓을 한다. 문제 신고라고 앞당기지 않는다.

### 공통 도구와 의존성

프로젝트를 만들기 전의 설치와 로그인은 아래 "시작 환경 준비"를 따른다. 모든 TypeScript 프로젝트는 strict와 noUncheckedIndexedAccess를 켜고, 입력·환경 변수·서비스 응답 등 신뢰 경계에서 Zod 검증을 한다. 클라이언트 앱은 [Feature-Sliced Design(FSD)](https://feature-sliced.design/docs/get-started/overview)을 기본 디렉터리 아키텍처로 사용한다. 공통 개발 도구는 다음과 같다.

- ESLint flat config, typescript-eslint의 타입 기반 권장 규칙, Prettier와 Tailwind 정렬 플러그인
- 사용하지 않는 코드·의존성을 찾는 Knip
- FSD 레이어·슬라이스 규칙은 `steiger`와 `@feature-sliced/steiger-plugin`으로 검사한다([공식 저장소](https://github.com/feature-sliced/steiger)). Steiger는 베타이므로 실제 예제에서 규칙과 CI 동작을 확인하고 버전을 고정한다. `eslint-plugin-boundaries`는 필요한 모노레포 패키지 경계에만 사용한다.
- React Hooks·TanStack Query 규칙, JSX 접근성 규칙, Tailwind 미등록 클래스 검사. React 앱에는 [`@bam.tech/eslint-plugin`](https://www.npmjs.com/package/%40bam.tech/eslint-plugin)의 `@bam.tech/require-named-effect`만 오류 규칙으로 켜 `useEffect` 콜백에 이름을 요구한다. 해당 플러그인의 나머지 프리셋은 적용하지 않고, 대상 ESLint 설정에서 규칙 동작을 검증한다.
- Lefthook: 커밋 전 포맷·린트·비밀값 검사
- Betterleaks, OSV-Scanner, pnpm audit, Dependabot, 지원되는 저장소의 GitHub Code Scanning
- GitHub Actions: SHA 고정, 최소 권한, zizmor 검사
- pnpm 12 잠금 파일에는 Dependabot 보안 알림과 보안 업데이트가 만들어지지 않는다(버전 업데이트는 된다. [지원 범위](https://docs.github.com/en/code-security/reference/supply-chain-security/supported-ecosystems-and-repositories)). 취약점은 프로젝트의 `security.yml`(OSV-Scanner)로 찾는다.
- Dependabot PR과 `Security` 검사 실패는 작업 티켓을 막지 않는다. `work-ticket`은 건드리지 않고, 사용자가 요청하면 `security-update` 스킬이 따로 처리한다. `work-ticket`은 `main`의 `Security`가 실패해 있을 때 끝 안내에 한 줄로만 알린다.
- 프로젝트 CI와 에이전트가 함께 쓰는 pnpm check와 pnpm verify
- React 프로젝트에는 React Hooks 규칙을 적용한다.

pnpm 설정은 최소 배포 경과 시간, 출처가 불분명한 의존성 차단, 신뢰 수준 하향 거부, 설치 스크립트 허용 목록을 포함한다. 사용할 pnpm 버전에서 각 설정이 지원되는지 확인한 뒤 고정한다. .env*는 저장소와 에이전트 접근에서 제외하고 .env.example만 커밋한다. 비밀값 검사는 커밋 전과 CI에서 모두 실행한다.

프로젝트에 설정된 검증 명령을 실행한다: `pnpm check`, `pnpm verify`, 서버 모노레포의 `turbo run verify`, FSD 프로젝트의 `pnpm architecture`. 도구가 확인하는 항목을 문서에서 다시 설명하거나 수동 체크리스트로 복제하지 않는다. 실패한 검증은 완료로 처리하지 않는다.

실행 중인 제품 흐름은 형태별 기준에 정한 도구로 AI가 확인한다. 도구가 없으면 AI가 설치·연결한 뒤 실행한다. 실행 결과는 사용자가 할 수 있는 일로 설명하고, 사용자 조작이 꼭 필요한 경우에만 현재 화면을 기준으로 안내한다. 결과를 별도 검증 문서에 복제하지 않는다.

### 프로젝트 지침, 스킬, 플러그인과 실행 도구

기획에 따라 달라지지 않고 별도 계정이나 설치 절차가 필요하지 않은 스킬은 형태별 예제에 함께 넣는다. Codex용 `.agents/skills/`를 원본으로 두고 Claude Code용 `.claude/skills/`에서 연결한다. 새 프로젝트를 만들 때 사용자가 skills CLI나 별도 설치 스크립트를 실행하지 않아도 이 스킬들을 사용할 수 있어야 한다. 외부 스킬은 `skills-lock.json`에 원본과 고정 정보를 기록하고, 자체 작성 스킬은 예제 파일로 관리한다. 스킬을 추가하거나 갱신할 때 지침·스크립트·실행 중 네트워크 접근·설치 스크립트·라이선스를 확인한다.

웹 예제에는 화면과 개발 흐름에 공통으로 필요한 스킬을 미리 포함한다.

- 기획과 사용자 흐름: `product-context`, `Superpowers`
- 화면 설계와 구현: `ui-ux-pro-max`, `frontend-design`, `shadcn`, `composition-patterns`, `vercel-react-best-practices`, `web-design-guidelines`
- 검토와 검증: `Ponytail`, `systematic-debugging`, `verification-before-completion`, `web-quality-audit`, `code-review-and-quality`, `differential-review`, `security-and-hardening`, `performance-optimization`, `insecure-defaults`, `supply-chain-risk-auditor`, `security-baseline`, `release-readiness`
- 개인정보·비용 관련 기능은 해당 기능이 확정된 프로젝트에만 `privacy-and-legal`, `cost-guard`를 추가한다.

Next.js 예제는 `performance-optimization` 대신 Next.js 저장소의 공식 스킬(`next-dev-loop`, `next-performance`, `next-bundle-optimizer`, `next-cache-components-optimizer`, `next-partial-prefetching-optimizer`)을 설치한 `next`와 같은 버전 태그에서 받아 넣는다. 프레임워크 지식은 `next` 패키지의 내장 문서와 `next dev`가 AGENTS.md에 쓰는 블록을 따른다. `adoption` 스킬은 기존 앱 전환용이라 넣지 않는다.

기능별 스킬은 해당 기능을 구현할 때만 추가한다. 로그인, 권한 또는 별도 계정이 필요한 플러그인과 MCP는 예제에 인증 정보를 넣지 않는다. 해당 기능이 확정되고 연결 권한을 받은 뒤 사용한다.

| 기능 | 스킬 |
| --- | --- |
| 결제 | Stripe stripe-best-practices |
| 이메일 | Resend email-best-practices, react-email |
| 오류 추적 | Sentry sentry-for-ai |
| 사용 분석 | PostHog 스킬 |
| AI 기능 | Anthropic claude-api 등 제공자 공식 API 스킬 |

Claude의 security-guidance는 Claude Code 프로젝트에서만 추가한다. Expo·Supabase 같은 공식 플러그인과 MCP는 해당 기술을 쓰는 프로젝트에만 설치한다. 플러그인·MCP는 프로젝트 범위와 고정 버전을 사용하고 같은 서버를 중복 등록하지 않는다. 프로젝트 범위의 MCP와 스킬은 프로젝트 폴더에서 연 대화만 읽으므로, 생성이 끝나면 그 폴더의 새 대화를 여는 링크로 넘어가고 티켓 작업·배포·설치는 시작할 때 화면 확인 도구가 있는지 본다(`skills/start-creation/PROJECT_CHAT.md`). 로그인이나 권한이 필요한 도구는 연결 시 사용자가 직접 처리할 부분과 접근 범위를 알린다.

도구는 역할에 따라 나눈다.

| 도구 | 적용 |
| --- | --- |
| Playwright MCP | 웹(SPA)·데스크톱 화면을 에이전트가 직접 확인할 때 |
| `next-dev-loop`와 agent-browser | Next.js 화면과 개발 서버 상태를 에이전트가 직접 확인할 때. agent-browser는 프로젝트의 개발 의존성이다. |
| Chrome DevTools MCP | 웹·데스크톱의 성능, 네트워크, 콘솔 조사 |
| Playwright Test와 axe | 저장소에 남기는 웹·데스크톱 흐름 및 접근성 검사 |
| Maestro | 모바일 시뮬레이터·기기에서 주요 흐름을 자동화하고 직접 실행 확인 |
| HTTP 클라이언트 또는 API 도구 | Nest 서버 실행 후 주요 API의 정상·오류·권한 동작 확인 |
| ego lite | 로그인된 외부 대시보드처럼 사용자 브라우저 상태가 필요한 작업 |
| Supabase 플러그인·MCP·CLI | 프로젝트에 Supabase를 연결할 때 |
| GitHub Code Scanning | 지원되는 저장소에서 AI가 켜고 결과를 확인한다. 계정·저장소 권한이 필요하면 AI가 현재 GitHub 화면에서 사용자가 할 조작을 정확히 안내한다. |

템플릿을 고정하기 전에는 Codex와 Claude Code 양쪽에서 프로젝트 스킬·플러그인·MCP 설치, hooks의 포맷·비밀값 차단, AGENTS.md 100줄 제한과 참조 색인, 개인정보·비용 검사 동작을 확인한다. FSD 검사와 named-effect ESLint 규칙을 CI에서 확인한다. 웹·데스크톱의 shadcn/Base UI 구성과 모바일의 React Native Reusables/Uniwind가 디자인 토큰을 적용하고 실제 플랫폼에서 렌더링되는지도 확인한다. Superpowers가 사용자에게 기술 선택을 요구하지 않는지도 확인한다.

### 클라이언트 디렉터리 아키텍처

FSD는 웹, 모바일 앱, Electron 렌더러에 적용한다. 실제 레퍼런스의 디렉터리와 코드가 배치 기준이며, 구조 설명을 문서에 복제하지 않는다. `pnpm architecture`로 Steiger 검사를 실행한다. NestJS 서버와 Electron main·preload에는 FSD를 적용하지 않는다. Expo Router의 필수 경로 파일은 `src/pages/` 화면으로 연결하는 얇은 어댑터로 둔다.

Electron에서는 `src/renderer/`를 FSD 루트로 삼는다. main과 preload는 `src/main/`, `src/preload/`에 보안 경계와 IPC 계약에 따라 따로 구성한다.

### 디자인 시스템 적용

`design-system/{제품}/MASTER.md`는 승인된 `design_path` 시안이 실제로 쓰는 값을 옮겨 적은 기록이다. 모든 값은 시안과 확정 기획에서 가져온다. ui-ux-pro-max는 기획 단계에서 시안을 만들 때 이미 사용했으므로 생성 단계에서 `--persist` 생성기를 다시 실행하지 않는다. 범용 팔레트가 승인된 시안과 어긋나기 때문이다. 섹션은 출처, 원시 값인 primitive 토큰, 의미별 semantic 토큰, 컴포넌트별 component 토큰과 상태·변형, 타이포그래피, 접근성 순서로 고정해 프로젝트마다 같은 모양이 되게 한다. 시안에 없는 상태는 semantic 토큰에서 유도하고 '유도'로 표시한다. 이는 승인된 디자인 규칙의 원본이다.

웹과 Electron 렌더러는 [shadcn/ui](https://ui.shadcn.com/docs/installation/vite)의 Base UI 구성으로 시작한다. shadcn CLI로 실제 쓰는 컴포넌트 소스를 프로젝트에 추가하고, Base UI가 접근성 동작을 맡으며 Tailwind CSS 4와 CSS 변수로 제품 디자인을 입힌다. Base UI는 스타일을 강제하지 않는 접근성 기반 컴포넌트이며 shadcn의 현재 신규 프로젝트 기본 선택이다([Base UI](https://base-ui.com/react/overview/about), [shadcn Base UI 기본값](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default)). Electron은 Chromium 렌더러가 이 구성을 그대로 쓴다.

모바일은 [React Native Reusables](https://reactnativereusables.com/docs/installation/manual)을 사용해 프로젝트 소유 컴포넌트 소스를 넣고, [Uniwind](https://uniwind.dev/)와 Tailwind CSS 4로 MASTER.md의 semantic 토큰을 모바일 테마에 연결한다. React Native Reusables는 shadcn/ui에 영감을 받은 Expo용 구성 요소이며 Uniwind를 지원한다([지원 내역](https://reactnativereusables.com/docs/changelog)). `@expo/ui`는 SwiftUI·Jetpack Compose 방식의 플랫폼 고유 컨트롤이 기획에 필요할 때 보완용으로 쓴다. Expo 문서도 이를 고정된 디자인 키트가 아닌 네이티브 UI 프리미티브로 설명한다([Expo UI](https://docs.expo.dev/versions/latest/sdk/ui/)).

실제 프로젝트는 승인된 기획의 semantic 색상·간격·타이포그래피·모서리 토큰을 기준으로 하되, 웹 CSS 변수와 모바일 테마 표현은 각 플랫폼에 맞게 둔다. 화면별 임의 토큰은 만들지 않는다. 웹과 Electron의 화면은 Tailwind 유틸리티 클래스를 JSX에서 직접 사용하고, CSS 파일에는 디자인 토큰·전역 기본값·폰트 로딩만 둔다. 별도 화면별 CSS 클래스나 `@apply`로 Tailwind를 우회하지 않는다. 한국어 UI의 기본 sans 글꼴은 공식 Pretendard Variable을 로컬 의존성으로 포함하고 Tailwind의 `font-sans` 토큰에 연결한다. 승인된 `design_path`가 다른 글꼴을 지정하면 해당 기준을 따른다([Pretendard 공식 저장소](https://github.com/orioncactus/pretendard)). 형태별 레퍼런스에는 제품 디자인 토큰 대신 이 글꼴과 Tailwind를 쓸 수 있는 기본 설정만 둔다.

대안으로 Material UI는 생산에 바로 쓸 수 있는 성숙한 React 컴포넌트를 제공하지만 Material Design을 기본으로 삼는다([공식 개요](https://mui.com/material-ui/getting-started/)). 이 프로젝트는 기획별 고유한 디자인을 적용하므로 스타일 없는 Base UI와 소스 소유형 shadcn을 선택한다. 모바일에서는 gluestack UI도 복사해 수정하는 범용 후보지만, 각 형태의 UI 코드는 플랫폼별로 두고 semantic 토큰만 공유하므로 Expo용 shadcn 계열인 React Native Reusables를 선택한다([gluestack 소개](https://gluestack.io/ui/docs/home/overview/introduction)).

### 시작 환경 준비

프로젝트와 상관없는 기반 도구(Git, nvm과 Node, pnpm, Python 3, gh, Betterleaks, OSV-Scanner)는 `INSTALL.md` 1~3단계가 처음에 설치하고 스킬을 시작할 때 다시 확인한다. 아래는 프로젝트를 만들기 직전, 확정 기획을 읽은 뒤 한 번에 처리한다. 기반 도구는 `--version`으로 확인만 하고 없는 것만 설치한다. 이 준비는 프로젝트 생성과 분리된 별도 흐름이며 `create-project` 스킬의 `SETUP.md`가 절차를 정한다. AI가 설치하고 사용자에게는 가입·로그인·권한 화면 조작만 안내한다. 맥에서 컴퓨터 암호가 필요한 설치(Docker 등)는 AI의 셸에 입력할 곳이 없으므로 사용자가 터미널에서 직접 하고, AI는 우회하지 않는다. 안내는 많아야 대화 세 번(설치와 가입, 로그인, 결과)으로 끝내고, 각 안내는 한 메시지에 서비스별 제목과 번호 목록으로 모아 보낸다. 안내 전에 AI가 로그인 상태를 확인해, 이미 연결된 서비스(GitHub는 repo·workflow 권한까지 있을 때)는 가입·로그인 안내에서 빼고 결과에만 적는다. 답을 받아야 하는 안내는 요약하거나 앞 메시지를 가리키지 않고 그 턴의 마지막 메시지에 전체를 담는다. 설치 안내만 설치 전에 먼저 보내고, 가입 안내는 설치가 끝난 뒤 보낸다. 시작 때 사용자에게 연결할 계정과 용도를 알리고, 로그인은 프로젝트를 만들고 작업하는 동안 필요한 설정이며 지금 하지 않아도 필요할 때 다시 요청드릴 수 있다고 안내한다. 설치는 건너뛰지 않는다. 로그인은 건너뛰었거나 실패해도 프로젝트 생성을 멈추지 않고, 그 로그인이 필요한 단계에서 다시 요청한다. 로그인은 입력 터미널이 있어야 되는 도구가 있어(GitHub, 서버가 필요하면 Supabase, 모바일이면 Expo, Nest를 쓰지 않는 공개 서비스 웹이면 Vercel) 사용 중인 앱(Codex·Claude Code)의 터미널을 열게 하고 AI가 정한 한 줄을 붙여 넣게 안내한다. 이 로그인과 암호가 필요한 설치가 사용자에게 명령을 맡기지 않는다는 원칙의 예외다. 안내를 보내기 전에 AI는 사용자의 터미널과 같은 조건의 새 셸에서 로그인 프로그램이 실행되는지 확인한다. 이 안내 문구는 `SETUP.md`의 P1~P3 메시지를 따른다. 다시 요청하는 시점이나 방식을 약속하지 않는다. 끝나면 AI가 `--version`과 로그인 상태 명령으로 확인한다. Codex에서는 로그인 확인을 네트워크 허용(샌드박스 밖 실행)을 받아 한다. 네트워크가 막힌 샌드박스는 macOS 키체인도 읽지 못해, 성공한 로그인이 없는 것으로 보인다. macOS는 Homebrew, Windows는 winget을 기본 설치 경로로 쓰고, 정확한 명령은 각 공식 안내에서 확인한다. 이미 설치·로그인되어 있으면 건너뛴다.

**항상 필요한 것**

| 구분 | 항목 |
| --- | --- |
| 런타임 (시작 때 설치) | Git(Windows는 Git for Windows와 Git Bash), nvm(Windows는 nvm-windows)과 예제 `.nvmrc`의 Node, corepack으로 고정한 pnpm(Node 26에는 corepack이 없어 `npm install -g corepack`과 `corepack enable`을 먼저 한다), Python 3(ui-ux-pro-max 스크립트에 필요). 새 언어를 쓰는 스킬이나 도구를 추가하면 그 런타임도 함께 설치한다. |
| 계정 | GitHub 가입 후 `gh auth login`(repo·workflow 권한). `gh` 설치는 시작 때 한다. git user.name·user.email도 GitHub 계정에서 읽어 설정한다. |
| 검사 도구 (시작 때 설치) | Betterleaks, OSV-Scanner(`pnpm verify`와 Lefthook이 실행한다) |
| 스킬 연결 | `.claude/skills/`는 `.agents/skills/`를 가리키는 심볼릭 링크다. Windows에서 링크가 만들어지지 않아 일반 파일로 내려받아지면, 사용자에게 개발자 모드를 요구하지 않고 `.claude/skills/{스킬}`을 `.agents/skills/{스킬}` 원본의 복사본으로 바꾼다. 스킬을 추가하거나 갱신할 때도 같은 복사를 다시 한다. Codex는 `.agents/skills/`를 직접 읽는다. |

**형태별로 필요한 것**

| 형태 | 항목 |
| --- | --- |
| 웹·데스크톱 (클라이언트가 있는 Nest 포함) | Playwright 브라우저. Playwright MCP와 Chrome DevTools MCP는 예제의 `.mcp.json`(Claude)과 `.codex/config.toml`(Codex)에 서버 이름 `playwright`, `chrome-devtools`로 들어 있다. 같은 서버는 중복 등록하지 않는다. 데스크톱 실행 확인은 Playwright Electron을 쓴다. Next.js 웹은 Playwright MCP 없이 `chrome-devtools`만 넣고, `pnpm install` 뒤 `pnpm exec agent-browser install`로 확인용 브라우저를 받는다. |
| 모바일 | Expo 가입과 `eas login`, Expo 공식 플러그인(Claude Code `claude plugin install expo@claude-plugins-official --scope project`, Codex `codex plugin add expo@openai-curated`), Android Studio·에뮬레이터·JDK, Maestro CLI. Maestro MCP(`maestro mcp`)는 예제의 `.mcp.json`과 `.codex/config.toml`에 `maestro`로 들어 있다. macOS는 Xcode와 iOS 시뮬레이터도 설치한다. Windows에서는 iOS 화면 확인을 생략하고(`pnpm verify`의 iOS 번들 생성은 한다), 준비가 끝날 때 한 번만 알리며 실제 아이폰에서 보는 공식 안내 링크를 준다. 설치 방법과 사용자가 할 일은 `create-project`의 `SETUP.md` "Mobile tools"가 정한다. Xcode는 받는 데 오래 걸려 프로젝트 생성을 막지 않고, 아이폰 화면이 필요할 때 마저 설정한다. |
| Nest | 클라이언트를 함께 만들면 해당 클라이언트 항목을 모두 적용한다. 테스트에 쓰는 HTTP 클라이언트는 `pnpm`으로 받는다. |

**기획에 따라 판단해 추가하는 것**

| 조건 | 항목 |
| --- | --- |
| 서버가 필요함 | Supabase 가입(요금제를 물으면 Free) 후 Supabase CLI 설치와 `supabase login`, Docker 런타임(로컬 Supabase), Supabase 공식 플러그인·MCP(대상 프로젝트로 제한), `supabase`·`supabase-postgres-best-practices` 스킬, 원격 Supabase 프로젝트 생성·연결(무료 플랜은 묻지 않고, 돈이 들 때만 알리고 확인받은 뒤) |
| 공개 서비스 | 웹 SEO 스킬(seo-audit, schema, ai-seo, site-architecture, copywriting), 모바일 aso 스킬, privacy-and-legal, 가입 CAPTCHA 제공자 |
| 공개 서비스이고 웹이며 Nest를 쓰지 않음 | Vercel 가입, Vercel CLI 설치와 `vercel login`. 배포는 아래 "배포"에서 한다. |
| 기능별 | 위 기능별 스킬 표. 해당 기능을 구현할 때 계정과 키를 연결한다. |
| 비용 발생 | cost-guard 스킬과 `docs/agent/costs.md` |
| Claude Code | security-guidance |

추가하는 스킬은 `.agents/skills/`에 원본을 두고 `.claude/skills/`에서 연결(Windows는 복사)하며 `skills-lock.json`에 고정한다.

### 기획과 공통 설정을 적용하는 순서

예제 원본은 GitHub의 `https://github.com/nayounsang/start-creation/tree/main/examples/{web|web-next|mobile-app|desktop-app|complex-nest-server}`다.

1. 확정 기획에서 페르소나, 사용자 답변, 핵심 기능, 자유 설명과 첨부 파일(`answers.features.file_path`), 형태와 승인된 `design_path`를 읽는다. 다시 확인이 필요한 단계가 남아 있으면 기획으로 돌아간다.
2. 기획에 맞는 기준 예제를 고른다. 서버 필요 여부와 복잡도도 기능과 자유 설명의 조건(가입 없이 쓰기 등)에서 판단하고, 판단 내용은 가정으로 기록해 알린다. 웹 예제 두 가지 중 무엇을 쓸지는 아래 "SPA와 Next.js 중 고르기"를 따르고 알리지 않는다.
3. 위 "시작 환경 준비"를 한 번에 처리한다.
4. 운영체제의 실제 바탕화면(macOS `~/Desktop`, Windows는 OneDrive로 옮겨진 경우를 포함해 `[Environment]::GetFolderPath('Desktop')`) 아래에 새 프로젝트 폴더를 만든다. 기존 폴더는 덮어쓰지 않고 다른 이름을 정해 알린다. GitHub 저장소는 기본 비공개로 만든다.
5. GitHub에서 해당 예제를 받아 통째로 프로젝트 시작점으로 쓴다. 받기는 `gh`(sparse checkout) 또는 웹 fetch(저장소 아카이브에서 해당 경로만 추출)만 쓰고, 이 컴퓨터의 로컬 사본이나 캐시는 쓰지 않는다. 실패하면 원인(네트워크 권한, `gh` 미설치·미로그인, 차단된 주소)을 찾아 사용자 화면 기준으로 해결 방법을 안내하고 다시 받는다. 이후에는 확정 기획과 승인된 디자인 시스템만 적용하고 예제의 코드·설정·스크립트·규칙·테스트·CI·스킬과 `AGENTS.md` 본문은 그대로 둔다. `AGENTS.md`에는 `product.md`·`MASTER.md`·`tickets/` 참조만 덧붙인다. Nest는 서버 예제를 받고, 확정 형태의 클라이언트 예제를 `apps/{형태}/`에 넣는다. 클라이언트의 스킬·`skills-lock.json`·Lefthook·CI·`.github` 설정은 루트 하나로 합친다.
6. 프로젝트 이름과 식별자(`package.json`의 name, Expo `app.json`의 name·slug·bundleIdentifier·package, Electron productName)를 확정한 이름으로 바꾼다.
7. 예제의 `PROJECT_CONTENTS.md`를 읽고, 확정된 단계별 답변으로 제품 문서·기능 티켓과 디자인 시스템을 만든다. 승인된 `design_path` 시안을 `design-system/{제품}/preview/`로 복사하고, 시안의 값을 옮겨 `MASTER.md`를 만든다. 기획 세션 파일은 내용을 바꾸지 않고 그대로 프로젝트의 `.start-creation/state.json`으로 복사한다. 생성한 내용을 검토한 뒤 이 안내 파일을 새 프로젝트에서 삭제한다.
8. 예제에 포함된 스킬을 사용한다. "기획에 따라 판단해 추가하는 것"을 AI가 설치·연결한다. 서버와 외부 서비스는 필요한 경우에만 연결하고, 비용과 권한이 생기는 단계는 연결 직전에 공식 정보를 확인한다.
9. 확정 티켓 순서로 기능을 구현하고, 페르소나가 실제로 보는 흐름과 화면을 만든다.
10. 정해 둔 검증 명령과 플랫폼 도구를 AI가 직접 실행한다. 실패하면 원인을 수정하고 다시 실행한다. 사용자가 직접 해야 하는 조작이 남을 때만 현재 화면 기준의 정확한 순서를 안내한다.
11. 제출 전 AI가 변경 내용과 실행 결과를 확인한다. 첫 커밋을 만들어 GitHub 저장소로 올리고, Dependabot과 지원되는 저장소의 Code Scanning을 켠다. 사용자에게는 실행 중인 프로그램에서 할 수 있는 일과 첫 작업 목록을 쉬운 말로 알린다.

### 용도별 적용

- 개인용: 로그인·분석·SEO를 기본으로 넣지 않고 검색 수집을 막는다.
- 로그인: 기획의 `login` 답을 따른다. 아래 "로그인"을 본다.
- 공개 서비스: 공개 페이지에는 SEO·공유 미리보기·구조화 데이터가 필요할 때 적용한다. 가입에는 CAPTCHA를 검토한다. 수집 항목에 맞춰 개인정보처리방침·약관 초안을 준비하고, 계정 생성 기능에는 계정 삭제 경로를 둔다. 분석·오류 추적은 추후 지원하며 지금은 넣지 않는다.

개인정보 목록은 실제 수집 코드와 연결된 서비스에서 만든다. 방침·약관은 목록에 없는 수집을 쓰지 않는다. AI가 판단해야 하는 보관 기간·이용 지역은 가정으로 기록해 알린다. 공개 서비스의 연락처·사업자 정보는 기획에서 선택으로 받은 값만 쓴다. 개인정보 관련 법률 내용은 초안으로 제공하며 게시 전에 전문가 검토를 권한다.

비용이 생길 수 있는 기능에는 서비스 쪽 상한과 앱 쪽 사용 제한을 함께 둔다. 파일 크기·요청 빈도·사용자별 AI 호출량 등을 제한하고, 가격·무료 범위는 변할 수 있으므로 연결할 때 공식 자료로 확인한다.

## 웹

### SPA와 Next.js 중 고르기

AI가 확정 기획으로 정한다. 사용자에게 묻거나 설명하거나 보고하지 않고, 쓴 예제만 `docs/agent/product.md`에 적는다. 다음을 모두 만족하면 Next.js(`examples/web-next/`)다.

- 형태가 웹이고 공개 서비스다.
- Nest를 쓰지 않는다.
- 로그인하지 않은 방문자가 검색이나 공유 링크로 들어와 읽는 화면이 핵심 기능이다(랜딩 페이지, 블로그, 상품·글마다 주소가 있는 페이지).

그 밖의 경우와 애매한 경우는 React SPA(`examples/web/`)다. 사용자가 둘 중 하나를 직접 지정하면 따른다.

### SPA 구성

shadcn의 Vite 템플릿으로 React SPA를 만든다. React Router의 Declarative mode로 경로를 구성하고, 서버 데이터 상태는 TanStack Query가 맡는다. 웹과 Electron 렌더러가 화면 구성을 공유하고, 초기 제품의 서버 기능은 Supabase에 둔다. 공통 설정을 적용한 뒤 라우트, UI 컴포넌트, 환경 변수, 테스트 파일을 제품 기능에 맞게 만든다. React Router의 [mode 안내](https://reactrouter.com/start/modes)를 따른다.

| 역할 | 설치 구성 |
| --- | --- |
| 앱·라우팅 | Vite, React, TypeScript, React Router Declarative mode |
| 화면·스타일 | Tailwind CSS 4, shadcn/ui의 Base UI 컴포넌트, 앱에 포함한 Pretendard Variable |
| 서버 데이터·HTTP | TanStack Query 5와 Axios. Query는 요청 상태·캐시를 관리하고 Axios는 Nest·외부 REST API 전송을 맡는다. Supabase는 supabase-js를 사용한다. |
| 폼·검증 | React Hook Form, Zod |
| 환경 변수 | @t3-oss/env-core, VITE_ 공개 접두사 검사 |
| 알림 | sonner. |
| 선택 의존성 | 아이콘(lucide-react), 애니메이션(motion), 날짜(date-fns), 유틸(es-toolkit)은 기획 기능이 필요할 때만 추가한다. |

공식 Vite 템플릿의 실행 설정을 유지하고, FSD 구조는 레퍼런스와 `pnpm architecture`로 확인한다. Axios 인스턴스와 Supabase 클라이언트는 실제 기능이 연결될 때 기존 공통 설정을 사용한다. shadcn CLI는 프로젝트 UI 경로를 alias로 받아 Base UI 컴포넌트 소스를 추가한다.

정확한 버전은 공식 템플릿과 프레임워크·린트 도구의 호환성을 확인한 뒤 고정한다.

### Next.js 구성

`create-next-app`의 기본 구성(App Router, Cache Components, Partial Prefetching, Turbopack)을 따른다. SPA와 다른 것만 적는다.

| 역할 | 구성 |
| --- | --- |
| 앱·라우팅 | App Router. 루트 `app/`에는 라우트 파일만 두고 `src/pages`의 화면을 다시 내보낸다. 빈 루트 `pages/`는 Next.js가 `src/pages`를 라우팅 폴더로 읽지 않게 한다. |
| 서버 데이터 | 서버 컴포넌트와 `fetch`. TanStack Query와 Axios는 넣지 않는다. 브라우저 요청은 사용자의 조작 뒤에 바뀌는 내용에만 쓴다. |
| 환경 변수 | @t3-oss/env-nextjs, NEXT_PUBLIC_ 공개 접두사 |
| 글꼴 | `next/font/local`로 Pretendard Variable |
| 흐름 검사 | 빌드한 결과물에 Playwright Test([공식 안내](https://nextjs.org/docs/app/guides/testing/playwright)의 권장) |
| 검색·공유 | `metadata`, `app/sitemap.ts`, `app/robots.ts`, 고정 이미지 `app/opengraph-image.png`. `ImageResponse`는 woff2 글꼴을 읽지 못해 쓰지 않는다. |

서버 규칙은 SPA와 같다. 비밀 키는 Supabase Edge Functions에만 둔다. Next.js 서버(서버 컴포넌트, Server Action)는 공개 키와 RLS 범위에서만 Supabase를 부르고, 호스팅 환경 변수에는 `NEXT_PUBLIC_` 값만 넣는다.

보안 헤더는 `next.config.ts`에 둔다. nonce 방식 CSP는 모든 페이지를 요청마다 그리게 하므로 쓰지 않고 인라인 스크립트를 허용한다. 구조화 데이터(JSON-LD)는 `<`를 이스케이프한 JSON을 넣을 때만 `dangerouslySetInnerHTML` 금지의 예외다.

### 웹 전용 스킬과 검사

- shadcn 공식 스킬로 컴포넌트와 테마를 적용한다.
- react-best-practices, web-design-guidelines를 웹 화면 작업과 검토에 사용한다.
- web-quality-audit 및 접근성·성능·Core Web Vitals·SEO·모범 사례 스킬을 적용한다.
- Vitest, Testing Library, Playwright Test, axe, MSW로 단위·흐름·접근성·API 시나리오를 확인한다.
- 공개 페이지가 있는 서비스는 정적 HTML, 메타 태그, 사이트맵, robots, JSON-LD와 Lighthouse 기준을 확인한다.
- 공개 서비스의 웹 페이지에는 seo-audit, schema, ai-seo, site-architecture, copywriting 스킬을 추가한다. 공개 페이지를 검색에 노출하지 않으면 SEO 도구는 넣지 않는다.

### 웹 보안과 디자인

브라우저 코드는 공개된다고 가정한다. 권한 검사는 화면에서 하지 않고 서버의 RLS와 Edge Functions에서 처리한다. 비밀 키는 브라우저 번들에 넣지 않는다. 호스팅에는 CSP, HSTS, frame-ancestors, X-Content-Type-Options를 설정한다. dangerouslySetInnerHTML은 금지하고 필요한 HTML 변환에만 검토된 정화 도구를 쓴다.

기획의 MASTER.md를 shadcn의 :root·.dark CSS 변수와 Tailwind 4 @theme inline에 연결한다. 테마 외 색상·간격을 임의로 추가하지 않는다. 디자인 시스템 화면은 axe와 넓은 화면·좁은 화면 스크린샷으로 확인한다. 공개 서비스의 공개 페이지를 검색에 노출해야 할 때만 SEO 구성을 추가한다.

웹 화면과 동작은 승인 기획에서 정한 사용자 흐름으로 구현한다. SPA의 실행 확인에는 Playwright MCP를, 화면 오류와 요청 확인에는 Chrome DevTools MCP를 사용한다. Next.js는 `next-dev-loop`로 실행·오류·요청을 확인하고 Chrome DevTools MCP는 Lighthouse 확인에 쓴다.

## 앱: 모바일·데스크톱

### 모바일 앱

create-expo-app 공식 템플릿으로 Expo 앱을 만든다. Expo SDK와 Expo Router 버전은 템플릿이 지원하는 안정 조합을 확인해 고정한다.

- UI 컴포넌트는 React Native Reusables를 프로젝트에 복사해 사용한다.
- 라우팅은 Expo Router를 사용한다.
- 데이터·HTTP 통신에는 TanStack Query와 Axios를 쓴다. Supabase 연동에는 supabase-js를 쓴다.
- 폼은 React Hook Form과 Zod를 쓴다. EXPO_PUBLIC_ 환경 변수는 Zod로 검사한다.
- 아이콘은 expo-symbols, 이미지에는 expo-image, 애니메이션은 Expo 템플릿과 호환되는 Reanimated를 쓴다.
- 인증을 사용하는 경우 토큰은 expo-secure-store에 저장한다.
- 스타일과 디자인 토큰은 Uniwind + Tailwind CSS 4로 적용한다. 플랫폼 고유 컨트롤이 기획에 필요할 때만 @expo/ui를 추가한다.

create-expo-app이 만든 실행 설정을 유지한다. FSD 디렉터리는 레퍼런스와 Steiger로 확인한다. React Native Reusables CLI의 UI alias를 설정하고, Axios와 Supabase 연결은 실제 기능에서 공통 설정을 사용한다.

Expo 공식 스킬은 플랫폼 동작과 SDK 사용에 적용한다. React Native Reusables의 컴포넌트 CLI와 doctor로 구성 요소와 프로젝트 설정을 확인한다. react-native-skills는 목록·이미지·애니메이션 성능에 적용하고, Maestro는 앱의 주요 흐름에 적용한다. Expo Agent CLI는 SDK와 호환성이 검증될 때만 채택한다.

검증에는 jest-expo, React Native Testing Library, Expo Doctor, iOS·Android의 Maestro 흐름을 사용한다. 테스트 통과 뒤 에뮬레이터나 기기에서 앱을 열어 핵심 흐름을 직접 실행한다. 계정을 만드는 앱에는 앱 내 계정 삭제 기능을 포함한다. 공개 앱 출시에는 aso 스킬을 추가한다. 스토어 등록·서명·EAS 비용은 아래 "배포"에서 확인한다.

### 데스크톱 앱

Electron Forge의 Vite 템플릿에 React 렌더러를 구성한다. 렌더러에는 웹 프로젝트와 같은 React Router Declarative mode, FSD, 스타일·데이터·폼 의존성을 적용한다. Axios는 Nest·외부 REST API 통신에, supabase-js는 Supabase에 사용한다. 비밀이 필요한 작업은 Edge Functions 또는 Nest 서버로 보낸다. 메인·렌더러 통신은 타입이 있는 좁은 IPC API로 제한하고 IPC 입력은 Zod로 검증한다.

Electron Forge의 Vite 템플릿과 shadcn CLI의 Base UI 구성을 사용한다. 렌더러 구조는 레퍼런스와 Steiger로 확인한다. IPC 경계와 입력 검증은 Electron 구성 및 정적 검사 도구로 확인하고 기존 Fuses 설정을 유지한다.

보안 기준은 다음과 같다.

- Electron Fuses와 템플릿의 보안 설정을 유지한다.
- 컨텍스트 격리와 샌드박스를 켜고 contextBridge로 필요한 API만 노출한다.
- 페이지 이동과 임의 새 창을 막는다. 외부 링크는 허용 목록을 거쳐 운영체제 브라우저로 연다.
- file:// 대신 제한된 커스텀 프로토콜을 사용한다.
- CSP와 탐색·권한 경계를 확인한다.

electron-security 자체 스킬을 설치한다. 웹 공통 스킬과 FSD 검사를 적용한다. 앱 실행·주요 흐름 자동화와 접근성 검사는 **Playwright Electron(`_electron`)과 axe 하나로 정했다**. 웹과 같은 도구라 예제가 이미 `pnpm e2e`로 통과하고 IPC 제한·접근성까지 확인한다. WebdriverIO의 Electron 서비스는 패키징한 앱에 테스트용 훅을 넣어야 하고 실행 시 Chromedriver를 내려받아 Fuses·샌드박스 보안 기준과 공급망 기준에 맞지 않아 쓰지 않는다. 두 도구를 함께 설치하지 않는다. Playwright의 Electron 지원은 실험 기능이므로 Playwright를 올릴 때 `pnpm e2e`로 다시 확인한다. Chrome DevTools MCP는 Electron 렌더러 연결을 확인한 뒤 적용한다. 자동 검사 뒤 실제 앱을 실행해 주요 흐름과 IPC 동작을 확인한다.

## 서버: Supabase

기기 안에서만 끝나는 기능에는 서버를 만들지 않는다. 서버가 필요하면 가능한 한 Supabase를 기본값으로 삼는다. PostgreSQL, Auth와 RLS, Storage, Realtime, Database Functions, Edge Functions, Cron, Queues로 요구를 충족할 수 있는 동안 NestJS를 추가하지 않는다. Edge Functions는 HTTP 엔드포인트·웹훅·외부 서비스 연동·WebSocket을 처리할 수 있다. 데이터와 같은 트랜잭션 안에서 끝나는 규칙은 Database Functions와 트리거에 두고, 요청 단위 서버 로직은 Edge Functions에 둔다. [Edge Functions](https://supabase.com/docs/guides/functions), [Database Functions](https://supabase.com/docs/guides/database/functions), [Auth와 RLS](https://supabase.com/docs/guides/auth), [WebSockets](https://supabase.com/docs/guides/functions/websockets)

| 포함 항목 | 구성 |
| --- | --- |
| 데이터·인증·파일 | Supabase Database, Auth, Storage와 RLS |
| HTTP API·웹훅·외부 연동 | Supabase Edge Functions. Deno 호환 런타임과 실행 한도 안에서 처리한다. |
| 데이터와 함께 실행할 규칙 | PostgreSQL Functions와 트리거. 데이터 변경과 원자적으로 처리할 규칙에 사용한다. |
| 실시간 연결 | Supabase Realtime 또는 Edge Functions WebSocket. 연결 방식과 인증을 검증한다. |
| 예약·비동기 작업 | Supabase Cron과 Queues를 우선 사용하고, Edge Functions로 처리 가능한 크기로 작업을 나눈다. |
| 앱 연결 | 각 클라이언트에는 공개 키와 supabase-js만 둔다. 서버 권한 키는 Edge Functions 또는 Nest를 쓰는 경우 해당 서버의 비밀값 저장소에만 둔다. |
| 개발 기록 | SQL 마이그레이션과 생성 타입을 저장소에 둔다. CI에서 타입 생성 결과가 최신인지 확인한다. |
| 도구 | Supabase 공식 플러그인/MCP와 프로젝트 범위 CLI |
| 스킬 | 공식 supabase, supabase-postgres-best-practices |
| 검사 | supabase db advisors, pgTAP RLS 테스트, 인증·권한·함수 통합 테스트 |

저장소에는 supabase/config.toml, supabase/migrations/, supabase/functions/와 생성 타입을 둔다. 생성 타입은 CI에서 최신 상태를 검사한다. AI가 공식 Supabase 플러그인으로 프로젝트 범위 MCP와 작업 스킬을 연결하고, CLI는 로컬 개발·마이그레이션·타입 생성에 사용한다. 기존 MCP 연결이 있으면 중복 등록하지 않는다. MCP와 CLI의 OAuth 로그인이나 권한 허용만 사용자가 직접 한다. AI는 현재 로그인 화면에서 앱·페이지·버튼 이름을 확인해 조작을 한 번에 하나씩 안내하고, 사용자가 돌아오면 연결과 권한을 확인해 계속 진행한다. CLI 명령과 스크립트는 AI가 실행한다. 인증 정보는 문서·저장소에 기록하지 않는다.

연결 전 대상 계정·조직·프로젝트를 식별하고 MCP 접근을 해당 프로젝트로 제한한다. 대상이 불명확하거나 비용이 생기는 선택만 사용자에게 묻는다. 새 프로젝트를 위한 원격 설정은 적용 후 결과를 알린다. 기존 데이터 변경·삭제 등 되돌리기 어렵거나 비용이 발생하는 원격 작업은 대상과 영향을 설명하고 먼저 확인받는다.

로컬 Supabase가 필요하면 Docker Desktop을 설치하고 실행한다. 맥에서는 설치에 컴퓨터 암호가 필요해 `SETUP.md` P2에서 사용자가 터미널로 설치한다. 운영체제 권한이나 약관 동의처럼 사용자만 할 수 있는 조작은 현재 화면 기준으로 정확히 안내한다. 설치·연결·접근이 실패하면 AI가 원인을 확인하고 Docker 설정을 바로잡아 다시 실행한다. 사용자 조작만 남았을 때는 그 조작을 마친 뒤 이어서 진행할 수 있게 안내한다.

노출된 모든 테이블에 RLS를 켠다. 뷰는 security_invoker를 사용하고 SECURITY DEFINER 함수와 user_metadata를 통한 권한 판단을 금지한다. 공개 서비스 가입에는 CAPTCHA를 둔다. 업로드 크기, 요청 빈도와 목록 페이지네이션을 제한하고 서비스 비용 상한도 확인한다.

예약 실행과 큐가 필요하다는 이유만으로 Nest를 추가하지 않는다. Supabase Cron은 SQL·Database Function·HTTP 요청을 실행할 수 있고, Queues는 메시지를 저장하고 소비자에게 전달한다. Edge Function은 제한 시간 안에 끝나는 작업의 소비자로 쓸 수 있다. 작업만으로 조건을 충족하는지 먼저 확인한다. [Cron](https://supabase.com/docs/guides/cron), [Queues](https://supabase.com/docs/guides/queues), [Edge Function 소비자 예시](https://supabase.com/docs/guides/queues/consuming-messages-with-edge-functions)

## NestJS를 쓰는 기준과 구성

### 언제 쓰는가

NestJS는 기본 백엔드 선택지가 아니라, Supabase 기능으로 충족할 수 없는 **검증된 런타임 요구에 대한 예외**다. 선택 전에 `docs/agent/backend.md`에 필요한 기능, Supabase에서 이를 처리할 제품(예: Edge Functions, Database Functions, Cron, Queues), 제외하는 구체적 이유와 검증 결과를 기록한다. 짧은 작업 분할·큐잉·지원되는 런타임 대체로 해결할 수 있으면 Supabase 안에서 구현한다. 한 기능의 런타임만 부족하다면 그 부분만 Nest에 두고 데이터·인증·파일 등 나머지는 Supabase에 유지한다. NestJS는 프레임워크이므로, 해당 부하를 실제로 감당할 호스팅 런타임도 함께 확인한다.

다음 중 하나가 실제 요구와 맞고 Supabase 기능으로 우회할 수 없을 때만 NestJS API 또는 worker를 추가한다.

- **Edge Runtime에서 실행 불가**: 제품 기능이 Web Worker API, Node `vm`, 네이티브 멀티스레딩처럼 Edge Runtime이 지원하지 않는 런타임 기능이나 바이너리를 반드시 요구하고, 지원되는 대체 라이브러리·외부 서비스가 없다. [Edge 제한](https://supabase.com/docs/guides/functions/limits)
- **작업의 필수 자원 초과**: 작업을 나누거나 큐에 넣어도 단일 작업이 실제 사용 플랜의 CPU·메모리·실행 시간 상한을 넘는다. 현재 공식 호스팅 한도 예시는 함수 worker당 CPU 2초, 메모리 256MB, wall-clock 시간 무료 150초·유료 400초, 요청 idle timeout 150초다. 수치는 플랜과 시점에 따라 바뀔 수 있으므로 선택 시 공식 한도를 다시 확인하고, 레퍼런스에서 작업 부하를 측정한다. [Edge 제한](https://supabase.com/docs/guides/functions/limits)
- **지속 실행 프로세스 필요**: 요청이 끝난 뒤에도 계속 돌아야 하는 자체 프로세스가 필수이고, Supabase Queues/Cron과 제한된 Edge worker 조합으로 제품이 요구하는 프로세스 수명·동시성·재시도 보장을 만들 수 없다. 이때 Nest를 상시 실행 API/worker로 배포한다.

다음은 단독으로 Nest를 선택할 이유가 아니다: 여러 클라이언트가 같은 API를 사용함, REST API나 명시적 계약이 필요함, 도메인 규칙이 복잡함, 인증·권한·웹훅·결제·이메일·AI 연동이 필요함, 예약 작업이나 큐가 필요함. Supabase는 HTTP 엔드포인트·Auth/RLS·Edge Function·Cron·Queues로 이 요구를 처리할 수 있다. WebSocket도 Edge Functions가 지원하므로 WebSocket 요구만으로 Nest를 추가하지 않는다. [Edge Functions](https://supabase.com/docs/guides/functions), [Queues](https://supabase.com/docs/guides/queues), [WebSockets](https://supabase.com/docs/guides/functions/websockets)

Supabase의 리전·호스팅·규정 준수·서비스 한도 자체가 요구사항을 충족하지 못한다면 Nest를 덧붙이는 것으로 해결되지 않는다. Supabase를 DB로 계속 쓰면 그 데이터 계층은 여전히 Supabase 제약을 받으므로, 이 경우에는 백엔드 플랫폼 선택을 다시 검토한다.

### 포함할 것

Nest 기준은 Turborepo 모노레포다. Turborepo는 workspace의 앱과 공유 패키지 작업을 구성한다. 루트에는 pnpm-workspace.yaml, turbo.json, package.json, 잠금 파일과 공통 TypeScript·ESLint 구성을 둔다. [Nest 공식 모듈 구조](https://docs.nestjs.com/modules)에 따라 서버 코드는 도메인별 module·controller·provider로 나눈다.

| 경로 | 역할 |
| --- | --- |
| apps/api/src/main.ts, app.module.ts | NestJS 부트스트랩과 루트 모듈 |
| apps/api/src/{domain}/ | 도메인별 `{domain}.module.ts`, controller, service, schema 및 테스트 |
| apps/api/test/ | API 통합·E2E 테스트 |
| apps/worker/ | API와 독립 배포·확장이 필요한 지속 실행 작업자가 실제 요구일 때만 추가한다. Supabase Queues 메시지를 소비할 수 있다. |
| packages/contracts/src/ | 서버와 생성된 클라이언트가 공유하는 Zod 요청·응답 스키마와 타입 |
| packages/config/ | TypeScript·ESLint 공통 설정 |
| apps/{web,mobile-app,desktop-app}/ | 클라이언트가 필요한 실제 제품에서만 추가한다. LLM이 확정 기획에 맞는 `examples/` 레퍼런스를 가져와 적용하고 API 계약에 연결한다. |

레퍼런스 `examples/complex-nest-server/`에는 API와 공유 패키지만 둔다. `apps/`의 클라이언트 앱은 비워 둔다. 클라이언트 앱이나 시안을 이 레퍼런스에서 미리 고르거나 구현하지 않는다.

요청은 Nest의 내장 [StandardSchemaValidationPipe](https://docs.nestjs.com/techniques/validation)로 검증하고 Zod 스키마를 `packages/contracts`와 공유한다. 별도 `nestjs-zod` 어댑터는 추가하지 않는다. 환경 변수는 `@nestjs/config`에서 읽고 스키마로 검증한다. 인증 가드는 Supabase 로그인 토큰을 검증하고 기본적으로 모든 경로에 인증을 요구하며 공개 경로만 명시한다. `helmet`, 허용 출처 CORS, 요청 제한을 설정한다. 외부 서비스로 나가는 HTTP 요청이 있을 때는 Nest의 `@nestjs/axios`를 추가한다. 서비스 권한 키로 DB에 접근하면 Supabase RLS가 적용되지 않으므로 Nest 서비스에서 데이터 권한을 확인하고 테스트한다. 로그에 토큰·개인정보를 남기지 않는다. 관련 기준은 Nest의 [인증](https://docs.nestjs.com/security/authentication), [구성](https://docs.nestjs.com/techniques/configuration), [보안 헤더](https://docs.nestjs.com/security/helmet), [요청 제한](https://docs.nestjs.com/security/rate-limiting) 문서를 따른다.

Supabase를 DB·인증·마이그레이션 원본으로 유지한다. 데이터베이스 접근 ORM은 아직 확정하지 않았으며, Supabase SQL 마이그레이션과 함께 사용할 후보를 검증한 뒤 고른다. 앱과 API는 packages/contracts의 같은 Zod 스키마를 사용한다.

테스트는 `@nestjs/testing`과 Supertest를 사용해 인증, 입력 검증, 권한, 데이터 접근을 확인한다. 테스트 러너는 공통 도구인 Vitest를 적용하고, 레퍼런스 검증 때 Nest 모듈·테스트 유틸리티 호환성을 확인한다. Nest 문서가 제공하는 testing module과 provider override 방식을 기준으로 한다([Nest testing](https://docs.nestjs.com/fundamentals/testing)). CI 명령은 `turbo run verify`다. 실행 중인 서버에도 정상 입력, 잘못된 입력, 미인증 요청, 권한 경계 요청을 보내 결과를 직접 확인한다.

서버 전용 지침은 자체 `backend-conventions` 스킬로 관리하고 Nest·Turborepo의 공식 문서를 기준으로 유지한다. 출처와 유지 상태를 확인하지 않은 커뮤니티 Nest 스킬은 기본 설치 대상에 포함하지 않는다.

Nest 레퍼런스를 고정하기 전에 다음을 검증한다.

- Turborepo workspace 안에서 Nest API와 공유 패키지가 독립 실행·빌드되는지
- Nest 내장 Standard Schema 검증이 공유 Zod 계약과 타입을 유지하는지
- 앱 클라이언트를 추가할 때 web·Expo·Electron 빌드와 workspace 경계가 동작하는지
- 공유 contracts 타입이 실제 앱과 API 빌드에서 유지되는지
- Supabase 토큰 검증, 서버 권한 검사와 데이터 접근 테스트
- Drizzle 등 DB 접근 도구와 Supabase CLI 마이그레이션의 공존 여부

## 로그인

로그인은 Supabase Auth의 소셜 로그인만 쓴다. 기획의 로그인 카드에서 고른 방식(`answers.summary`의 `login`과 `google`·`kakao`·`apple`)을 그대로 따르고, 직접 가입(이메일과 비밀번호)과 네이버는 지원 예정이다. 로그인이 필요하면 서버(Supabase)가 필요한 것으로 본다. `create-project`는 로그인을 핵심 기능 티켓 하나로 만들고(`ui_change: true`, 다른 기능 티켓보다 앞 번호), 각 서비스의 앱 등록은 그 티켓을 작업할 때 AI가 앱 안의 브라우저로 직접 하고(`work-ticket`의 `AUTH.md`), 사용자는 콘솔 로그인·본인인증·결제와, 비밀 값 버튼(Google·Apple의 만들기, 카카오의 복사) 누르기만 한다. AI는 비밀 값이 나오는 화면 직전에서 멈추고 그 화면을 보지 않는다. 개발용 값은 Google·Apple이면 AI가 앱 안의 브라우저로 내려받은 파일을(화면은 읽지 않는다) `scripts/put-login-secret.mjs`가 값을 출력하지 않고 `supabase/.env`에 옮기고, 파일이 없는 카카오는 사용자가 복사 버튼만 누르면 `scripts/put-kakao-secret.mjs`가 클립보드에서 옮기고 클립보드를 비운다. 프로젝트 생성 때 미리 등록하지 않는다. 등록 중에는 허락을 묻지 않는다. 콘솔 로그인 안내에서 입력과 저장·만들기 같은 버튼 누르기, 필수 약관 동의까지 AI가 한다고 한 번 알리고(그 답이 승인이므로 화면마다 다시 묻지 않는다. 누가 어떤 버튼을 누르는지는 `AUTH.md`의 표가 정한다), 비밀 값이 생기는 버튼은 사용자에게 누를 버튼으로 안내한다.

| 방식 | 조건 |
| --- | --- |
| 구글 | 가장 많이 쓰여 기본으로 고른다. 개발 중에는 '테스트' 상태로 쓰고, 공개 전환은 배포 때 안내한다. |
| 카카오 | 이메일은 필수 동의로 받는다. 사업자 없이 "개인 개발자 비즈 앱 전환"(카카오 계정 본인인증 필요, 검수로 며칠 걸릴 수 있음)으로 가능하다. 전환을 기다리는 동안 다른 방식을 먼저 만들고, 끝내 전환되지 않으면 이메일 없이 붙이고 가정으로 기록한다(Supabase의 "Allow users without an email"). |
| 애플 | 모바일 앱에서 구글이나 카카오를 쓰면 필수다(App Store 심사 지침 4.8). 기획 카드와 서버가 자동으로 넣는다. Apple 개발자 계정(유료)이 필요하다. |

개발용과 배포용 앱은 서비스마다 따로 등록한다. 개발용은 로그인 티켓 때 로컬 주소(로컬 Supabase)로 등록하고 키는 프로젝트의 `supabase/.env`에 둔다(Git에 넣지 않는다). 배포용은 `deploy-service`가 실제 주소로 등록한다. Google·Apple은 같은 CLI가 내려받은 파일을 운영 Supabase 프로젝트에 바로 넣고(그 로그인 항목만 바뀐다), 카카오도 같은 방식으로 `put-kakao-secret.mjs`가 넣는다. 키와 비밀값은 채팅으로 받지 않는다. 이메일은 필수로 받고, 사용자 식별은 이메일이 아니라 Supabase 사용자 ID로 한다. 계정 삭제 경로와 개인정보 목록(`data-inventory.md`)에 받는 항목을 기록한다. 서비스별 조건은 안내 전에 공식 문서로 다시 확인한다.

로그인 화면의 버튼은 제공사마다 디자인·브랜딩 규정이 있어서 디자인 시스템의 색과 모양으로 바꾸지 않는다. 사용자가 어떤 계정으로 들어가는지 한눈에 알아야 하기 때문이다. Google·Apple·카카오 버튼의 색, 로고, 문구, 크기 규정과 출처는 `work-ticket`의 `LOGIN_UI.md`가 정하고, 시안과 구현 모두 따른다. iOS의 Apple 버튼은 `expo-apple-authentication`의 기본 버튼을 쓴다.

## 배포

공개 서비스만 배포한다. 개인용은 배포하지 않고 아래 "내 기기에서 쓰기"를 따른다. `main`의 모든 티켓이 `done`이 되면 `work-ticket`이 배포를 제안하고, `deploy-service` 스킬이 절차를 정한다. 배포 전에 `pnpm verify`, 수집·비용 기록 검사, 개인정보처리방침·약관 초안, 웹은 `seo-audit`로 확인한 메타 태그·공유 미리보기가 통과해야 하며 하나라도 실패하면 배포하지 않는다.

| 대상 | 배포 | 자동 배포(`main`에 합칠 때) |
| --- | --- | --- |
| Supabase | 원격 프로젝트 하나(운영). 무료 플랜으로 묻지 않고 만들고 알린다. CLI로 마이그레이션·함수·비밀값을 올린다. | Supabase GitHub 연동. 데이터를 지우거나 바꾸는 마이그레이션은 `scripts/check-migrations.mjs`가 막고, 사용자가 영향을 확인한 파일만 통과한다. |
| 웹 | Vercel CLI로 운영 배포. SPA는 `vercel.json`에 보안 헤더와 경로 설정을 두고, Next.js는 `next.config.ts`의 헤더를 쓴다. 주소는 `*.vercel.app`만 쓴다. | `vercel git connect`. 미리보기 배포는 끈다. |
| 모바일 | EAS Build 후 TestFlight 내부 테스트와 Google Play 내부 테스트까지. 스토어 심사 제출은 사용자 확인 뒤에만 한다. | EAS Workflows. 네이티브가 같으면 EAS Update, 바뀌면 빌드 후 내부 테스트에 제출한다. |
| 데스크톱 | 비용을 알리고 확인받은 뒤 서명한다. 맥은 애플 개발자 계정으로 서명·공증, 윈도우는 사업자면 Azure Artifact Signing, 개인이면 클라우드 서명을 지원하는 OV 인증서. 설치 파일은 공개 저장소 `<이름>-releases`의 GitHub Releases에 올린다. 앱 안 자동 업데이트는 넣지 않고 사용자에게 안내하지 않는다(운영자가 정한다). | `package.json` 버전이 바뀐 `main` 병합 때 GitHub Actions가 맥·윈도우에서 빌드·서명·게시한다. |
| Nest를 쓰는 프로젝트(클라이언트 포함) | 배포하지 않는다. "서비스를 인터넷에 올리는 기능은 지원 예정이에요. nayounsang722@gmail.com으로 요청해주세요."라고 안내한다. | 없음 |

Vercel 무료 플랜은 [약관](https://vercel.com/legal/terms)상 개인·비상업용이다. 웹을 배포할 때 한 번 안내하고 진행은 막지 않는다.

Supabase 무료 프로젝트는 한동안 쓰지 않으면 [일시 정지](https://supabase.com/docs/guides/platform/free-project-pausing)된다. 공개 배포의 비용 안내에서 함께 알리고, 멈추지 않게 하려면 올려야 하는 요금제와 가격을 말한다. 진행은 무료 플랜으로 한다.

개발은 로컬 Supabase(`supabase start`)를 쓰고 개발용 원격 DB나 미리보기 DB는 만들지 않는다. 서명 없는 데스크톱 설치 파일은 운영체제 경고 때문에 비개발자가 설치하기 어려워 배포하지 않는다. Nest는 API 호스팅(AWS 등)이 정해지지 않았고 웹만 올리면 API에 의존하는 기능이 동작하지 않아 웹도 보류한다. 개인 도메인 연결은 추후 지원한다.

모바일 스토어 계정(Apple 연회비, Google 1회 등록비)은 사용자만 만들 수 있다. 테스터 모집과 심사 조건(Google 개인 계정의 비공개 테스트 조건, 로그인 앱의 심사용 계정 등)은 `deploy-service`의 `STORE.md`가 안내하며, 수치와 조건은 안내 전에 공식 문서로 다시 확인한다. 배포 결과(주소, 프로젝트, 자동 배포 범위, 가정)는 `docs/agent/deploy.md`에 기록하고 키·비밀번호는 넣지 않는다. 가격·무료 범위는 배포할 때 공식 자료로 확인해 `docs/agent/costs.md`에 적는다.

## 내 기기에서 쓰기

개인용 서비스는 인터넷에 올리지 않고 사용자의 컴퓨터나 휴대폰에서 계속 쓰게 한다. `install-service` 스킬이 절차를 정하고, 결과는 `docs/agent/install.md`에 기록한다. 핵심 기능이 모두 끝나지 않아도 할 수 있고, 이후 `work-ticket`이 병합할 때마다 같은 방식으로 갱신한다.

| 형태 | 방법 |
| --- | --- |
| 웹(개인용) | `main`을 빌드해 `.start-creation/installed/`에 두고, 바탕화면 실행 파일(macOS `.command`, Windows `.cmd`)이 고정 포트의 `vite preview`를 켜고 브라우저를 연다. |
| 데스크톱 | 서명 없이 `pnpm make`로 만든 앱을 이 컴퓨터에만 설치한다(macOS `~/Applications`, Windows 사용자 설치). 이 컴퓨터에서 만든 앱은 내려받은 파일이 아니라 설치 경고가 없다. 다른 컴퓨터에는 배포하지 않는다. |
| 모바일(개인용) | EAS 내부 배포. 안드로이드는 APK 설치 링크로 무료 설치한다. 아이폰은 애플 개발자 계정(유료)으로 기기를 등록해 설치하며, 비용을 원하지 않으면 지원 예정으로 안내한다. JavaScript만 바뀌면 EAS Update(`personal` 채널), 네이티브가 바뀌면 다시 빌드한다. |
| Nest를 쓰는 프로젝트 | 지원 예정으로 안내한다. |

서버가 있으면 실제 데이터를 개발 DB(티켓 작업 중 초기화될 수 있음)와 분리하기 위해 원격 Supabase 프로젝트 하나를 무료 플랜으로 묻지 않고 만들고 알린다. 무료 프로젝트의 일시 정지 조건은 공식 문서로 확인해 알린다.
