# 프로젝트 생성 보완 계획: 형태별 하네스와 기본 프로젝트

상태: 계획 · 2026-12-02 조사 기준  
관련: [SPEC.md](SPEC.md)의 "프로젝트 준비", "자동 설정할 스킬과 검증 도구", "기본 의존성과 검증 구성" · [DESIGN.md](DESIGN.md)

## 목적

기획 흐름은 요약 확인에서 끝난다. 다음 기능은 확정된 기획으로 실제 프로젝트를 만드는 것이다. 이 문서는 그 전에 웹·모바일 앱·데스크톱 앱 프로젝트에 넣을 두 가지를 정한다.

- **하네스**: AI가 따르는 지침, 스킬, 실행 도구와 자동 검사
- **기본 프로젝트**: 기술 스택, 보안 설정, 디자인 시스템, 의존성

사용자는 개발 용어를 모르는 비개발자다(SPEC "대상과 제공 가치"). 목표는 사용자가 기술을 **고려할 필요 자체를 없애는 것**이다. 초기 제품은 요구 범위가 좁으므로, 형태마다 하나로 정한 구성(골든 패스)을 쓰면 가능하다. 사용자는 경험과 디자인만 고른다. 스택, 라이브러리, 보안 설정은 생성기가 정하고 사용자에게 묻지 않는다.

## 현재 부족한 점

- SPEC은 도구 이름을 나열하지만 형태별 설치 대상, 버전, 순서를 정하지 않았다. 웹 프레임워크, 모바일 스타일링, 데스크톱 빌드 도구가 미정이다.
- 스킬이 디자인과 검증에 치우쳐 있다. SEO, 보안, 성능, 문구, 개인정보, 출시 준비를 맡는 스킬이 없다.
- 기획에서 고른 무드·색·시안(`design_path`)을 프로젝트의 디자인 시스템으로 옮기는 방법이 없다. 저장된 시안 두 개(`app/.generated/`)를 확인해 보니 `preview.css`가 색을 CSS 변수 없이 직접 적고 있어, 그대로는 테마로 옮길 수 없다.
- 보안이 "RLS와 비밀 키 보관" 원칙 수준이다. 공급망, 비밀 키 커밋, 보안 헤더와 형태별 위험(Electron IPC, 모바일 토큰 저장)이 빠졌다.
- 생성 프로젝트 안에 AI가 지킬 규칙이 없다. 매 세션 AI의 기억과 판단에 맡기게 된다.
- 브라우저 도구(ego lite, Chrome DevTools MCP, Playwright MCP)의 역할이 나뉘어 있지 않다.
- 개인정보처리방침·약관 같은 법률 문서와 비용 관리가 출시 점검표의 한 줄뿐이다.
- 백엔드가 필요할 때의 구성이 Supabase 한 가지이고, 서버 로직이 더 필요한 경우의 기준이 없다.

## 설계 원칙

1. **골든 패스**: 형태마다 스택은 하나다. 대안을 제시하지 않는다. 생성 프로젝트의 지침에도 같은 역할의 라이브러리를 추가하지 말라고 적는다.
2. **기억보다 도구**: 실수는 타입·스키마, 린트, 테스트, Git·CI 관문, 에이전트 hooks 순으로 막는다. AI가 규칙을 잊어도 검사가 실패하게 한다. 스킬과 문서는 도구로 막을 수 없는 판단에 쓴다.
3. **지침은 짧게, 세부는 참조로**: 항상 읽히는 지침은 도움이 되지만, 길어지면 맥락을 차지하고 지시를 덜 따르게 된다. Claude Code는 지침 파일을 200줄 이하로 권하고([메모리 문서](https://code.claude.com/docs/en/memory)), Codex는 합친 지침이 32 KiB를 넘으면 그 뒤를 읽지 않는다([AGENTS.md 문서](https://developers.openai.com/codex/guides/agents-md)). `AGENTS.md`에는 핵심 규칙과 "어떤 작업이면 무엇을 읽을지"의 색인만 두고, 세부는 참조 문서와 스킬에 둔다(1.8).
4. **라이브러리 지식은 설치 버전에서**: AI의 학습 시점보다 새 버전을 쓰므로, 패키지가 함께 배포하는 스킬(예: TanStack Router)과 공식 스킬(예: shadcn/ui)로 설치 버전에 맞는 사용법을 준다.
5. **스킬 개수에 상한을 두지 않는다**: 필요한 분야의 스킬은 모두 설치한다. 다만 같은 일을 하는 스킬은 하나만 두고(충돌 방지), 목록에 없는 스킬은 검토 절차(1.1)를 거쳐 추가한다.
6. **출처 신뢰 순서**: 프레임워크·서비스 제공자의 공식 스킬, 보안·품질 분야 전문 조직, 커뮤니티 순으로 고른다. 커뮤니티 스킬은 내용과 라이선스를 검토한 뒤 커밋을 고정해 쓰거나 직접 작성한다.
7. **계정과 비용은 필요한 시점에**: 기본 구성은 외부 계정 없이 로컬에서 동작한다. 외부 서비스는 그 기능이 필요할 때 연결하고, 비용과 무료 범위는 연결 시점에 확인해 알린다(SPEC 원칙 유지).
8. **재현 가능**: 의존성, 스킬, 도구는 잠금 파일이나 고정 버전으로 기록한다. 같은 기획이면 같은 프로젝트가 나온다.

## 하네스의 네 층

| 층 | 내용 | 빠지면 생기는 일 |
| --- | --- | --- |
| 1. 프로젝트 지침 | 짧은 `AGENTS.md`(Codex·Claude 공통)와 참조 문서 | AI가 맥락 없이 일반적인 코드를 쓴다 |
| 2. 자동 강제 | 타입, Zod, ESLint, 테스트, Git hooks, CI, 에이전트 hooks | 검사가 실패하고 완료로 표시하지 않는다 |
| 3. 스킬 | 라이브러리 사용법, 절차(업그레이드, 배포), 전문 검토(보안, SEO, 접근성) | 품질이 떨어진다. 일부는 자동 검사가 보완한다 |
| 4. 실행 도구 | 브라우저, 기기, Supabase를 보는 MCP와 CLI | AI가 결과를 확인하지 못했다고 밝힌다 |

## 1. AI 하네스

### 1.1 설치와 고정

- **스킬**: [skills CLI](https://github.com/vercel-labs/skills)(`npx skills`, 조사 시점 1.10.0)로 프로젝트 범위에 설치한다. 원본은 Codex가 읽는 `.agents/skills/`에 두고, Claude Code용 `.claude/skills/`에는 링크를 만든다. 설치 내역은 `skills-lock.json`에 원본 커밋과 내용 해시로 기록된다. `npx skills install --frozen-lockfile`은 기록된 커밋을 받아 복원한다. 1.9.0은 이 커밋을 무시하므로 1.10.0 이상으로 고정한다. 잠금 파일과 스킬 폴더는 저장소에 커밋한다. CLI의 익명 사용 통계는 `DISABLE_TELEMETRY=1`로 끈다.
- **패키지에 포함된 스킬**: `npx skills sync`는 설치된 npm 패키지가 함께 배포하는 스킬을 연결한다. 의존성을 올리면 스킬도 같은 버전으로 바뀐다. TanStack Router는 패키지 안에 스킬을 넣어 배포한다(`@tanstack/react-router`의 `skills/react-router`). 의존성 설치 후 이 명령을 실행한다.
- **플러그인**: MCP 서버를 함께 제공하는 공식 플러그인(Expo, Supabase)은 각 앱의 플러그인 명령으로 설치한다. Claude Code는 `--scope project`로 저장소 설정에 기록하고, Codex는 `codex plugin add`를 쓴다. DESIGN 실험에서 확인한 플러그인 MCP의 제출 실패(`IPC not available`)는 start-creation 자체 위젯의 제출에서만 확인됐다. 일반 도구 호출에도 생기는지 실험으로 확인한다.
- **MCP**: 프로젝트 범위 설정(Claude `.mcp.json`, Codex `.codex/config.toml`)에 버전을 고정해 적고 `@latest`는 쓰지 않는다. DESIGN 실험에서는 바탕화면 아래 저장소를 셸로 기동하면 폴더 접근 권한 때문에 실패했다. `npx`로 시작하는 MCP도 같은 위치에서 기동되는지 확인한다.
- **검토 절차**: 새 스킬은 SKILL.md와 포함된 스크립트를 읽는다. 실행 중 네트워크에서 지침을 받아오는지, 설치 스크립트가 있는지, 라이선스가 무엇인지 확인한다. start-creation 저장소에 사본을 넣는 것은 라이선스가 허용할 때만 한다. `vercel-labs/agent-skills`는 저장소에 라이선스 파일이 없으므로 사본을 넣지 않고, 생성 시점에 원본에서 설치한다. Trail of Bits 스킬은 CC-BY-SA-4.0이다.

### 1.2 모든 형태에 설치

| 분야 | 스킬·도구 | 출처 | 사용자가 얻는 효과 |
| --- | --- | --- | --- |
| 디자인 | `ui-ux-pro-max` | [nextlevelbuilder](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (이미 사용 중) | 제품 유형에 맞는 스타일·색·글꼴·UX 규칙과 디자인 시스템 문서(2.5) |
| 디자인 | `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) | 흔한 AI 화면처럼 보이지 않는 완성도 |
| 컴포넌트 구조 | `composition-patterns` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | 기능이 늘어도 화면 코드가 엉키지 않음 |
| 작업 흐름 | Superpowers, Ponytail | SPEC 기존 항목 | 계획·테스트·디버깅 절차, 불필요한 복잡성 억제 |
| 보안 감시 (Claude) | `security-guidance` 플러그인 | [Claude Code 공식](https://code.claude.com/docs/en/security-guidance) | 편집할 때 위험한 코드 패턴을 경고하고, 턴이 끝날 때 변경을 검토 |
| 보안 검토 | `insecure-defaults`, `supply-chain-risk-auditor`, `differential-review` | [trailofbits/skills](https://github.com/trailofbits/skills) | 설정이 빠지면 열려 버리는 기본값, 위험한 의존성 추가, 변경의 보안 영향을 찾음 |
| 자체 작성 | `product-context`, `security-baseline`, `release-readiness` | start-creation (1.6) | 기획과 어긋나지 않는 구현, 형태별 보안 기준, 출시 전 점검 |

Superpowers에는 사용자에게 설계 질문을 하는 스킬(예: brainstorming)이 있다. 비개발자에게 기술 선택을 묻지 않는다는 원칙과 부딪칠 수 있다. 생성 프로젝트의 AGENTS.md에 우선순위를 적고, 실제로 기술 질문이 사용자에게 가지 않는지 실험으로 확인한다.

### 1.3 형태별 추가

**웹 (Vite + React)**

| 분야 | 스킬·도구 | 출처 | 용도 |
| --- | --- | --- | --- |
| 라우팅 | TanStack Router 패키지 스킬 | `npx skills sync` | 설치 버전과 맞는 라우팅·데이터 로딩 사용법 |
| UI 컴포넌트 | `shadcn` 공식 스킬 | [shadcn-ui/ui](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn) | 컴포넌트 추가·수정, 테마 적용, DESIGN.md로 디자인 시스템 구성(2.5) |
| React 성능 | `react-best-practices` | vercel-labs/agent-skills | 느린 화면과 불필요한 렌더링 예방 |
| UI 검토 | `web-design-guidelines` | vercel-labs/agent-skills | 접근성·상호작용 품질 검토. 규칙이 고정 커밋으로 들어 있어 네트워크를 쓰지 않음 |
| 웹 품질 | `web-quality-audit` 외 5개(accessibility, performance, core-web-vitals, seo, best-practices) | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | Lighthouse 기준 점검 |

**모바일 앱 (Expo)**

| 분야 | 스킬·도구 | 출처 | 용도 |
| --- | --- | --- | --- |
| 프레임워크·서비스 | Expo 공식 플러그인(스킬 23개와 Expo MCP) | [Expo Skills](https://docs.expo.dev/skills/). Claude `claude plugin install expo@claude-plugins-official`, Codex `codex plugin add expo2@openai-curated-remote` | 라우팅, 네이티브 UI, 디자인 시스템, 데이터 요청, EAS 빌드·업데이트·배포 |
| 에이전트용 CLI | `@expo/agent-cli`의 `status`·`dev`·`smoke` | [SDK 58 발표](https://expo.dev/changelog/sdk-58) (실험적) | Expo Go 호환 판단, 한 명령 실행, 실행 확인 스크린샷. 실험 후 채택 |
| RN 성능 | `react-native-skills` | vercel-labs/agent-skills | 목록·이미지·애니메이션 성능 |
| 사용 흐름 검사 | Maestro(`eas-workflows` 스킬 안내) | [Expo E2E 가이드](https://docs.expo.dev/eas/workflows/examples/e2e-tests/) | 앱 실행과 주요 흐름 자동 확인 |

**데스크톱 앱 (Electron)**

렌더러는 웹과 같은 구성(Vite, React, TanStack Router, shadcn/ui)이므로 웹의 스킬을 그대로 쓴다. 추가하는 것은 하나다.

| 분야 | 스킬·도구 | 출처 | 용도 |
| --- | --- | --- | --- |
| Electron 보안 | `electron-security` (자체 작성) | [Electron 보안 점검표](https://www.electronjs.org/docs/latest/tutorial/security) 20개 항목과 [Fuses](https://www.electronjs.org/docs/latest/tutorial/fuses) 문서 | IPC, 탐색 제한, CSP, Fuses 점검. 공식 Electron 스킬은 없다. 커뮤니티 스킬 중 하나는 외부 감사에서 중간 위험으로 평가됐다 |

**백엔드가 필요할 때 (Supabase, SPEC 기존 결정)**: 공식 플러그인이 MCP와 `supabase`·`supabase-postgres-best-practices` 스킬을 제공한다. [`supabase` 스킬](https://github.com/supabase/agent-skills)에는 RLS, 공개용과 비밀 키의 구분, `security_invoker` 뷰, `SECURITY DEFINER` 함수, `user_metadata` 권한 판단 금지 같은 보안 함정과 `supabase db advisors` 점검이 들어 있다.

**서버 로직이 더 필요할 때 (Turborepo + NestJS, 2.7의 2단계)**

| 분야 | 스킬·도구 | 출처 | 용도 |
| --- | --- | --- | --- |
| 모노레포 | `turborepo` | [vercel/turborepo](https://github.com/vercel/turborepo/tree/main/skills/turborepo) 공식(MIT). `npx skills add vercel/turborepo` | 작업 그래프·캐시 설정, 패키지 경계 |
| NestJS | `nestjs-best-practices` | 커뮤니티([Kadajett/agent-nestjs-skills](https://github.com/Kadajett/agent-nestjs-skills) 등). NestJS 공식 스킬은 없다 | 모듈·의존성 주입·오류 처리·보안·테스트 규칙. 라이선스 파일이 없으므로 사본을 넣지 않고, 검토 후 생성 시점에 원본에서 설치한다 |
| 서버 구성 | `backend-conventions`(자체 작성) | start-creation | 1.6 참고 |

### 1.4 용도별 추가

용도(개인용·조직용·공개 서비스)는 기획에서 이미 받는다. 형태와 함께 이 값으로 스킬과 설정을 고른다.

| 용도 | 추가 스킬 | 추가 설정 |
| --- | --- | --- |
| 개인용 | 없음 | 로그인·분석·SEO는 기본 생략. 검색엔진 수집 차단(`noindex`) |
| 조직용 | 없음(Supabase 스킬 범위) | 초대 기반 가입, 조직 단위 권한(RLS에 조직 ID), 검색엔진 수집 차단 |
| 공개 서비스 | `seo-audit`, `schema`, `ai-seo`, `site-architecture`, `copywriting` ([marketingskills](https://github.com/coreyhaines31/marketingskills)). 모바일은 출시 때 `aso` | 공개 페이지 정적 생성(2.1), 사이트맵, robots, 공유 미리보기 이미지, 구조화 데이터, 개인정보처리방침·이용약관, 가입 CAPTCHA, 출시 시점의 오류·사용 분석 |

marketingskills에는 스킬이 50개가 넘는다. 위에 적은 것을 설치하고, 나머지(광고, 이메일 마케팅, 가격 등)는 해당 작업이 생길 때 추가한다.

### 1.5 기능별 스킬

티켓에 결제, 이메일, AI 기능 같은 외부 서비스가 필요하면 그 티켓을 수행할 때 1.1의 검토 절차를 거쳐 공식 스킬을 추가한다. 프로젝트 생성 시점에는 설치하지 않는다.

| 기능 | 공식 스킬 |
| --- | --- |
| 결제 | [stripe/ai](https://github.com/stripe/ai) `stripe-best-practices` |
| 이메일 | [resend/resend-skills](https://github.com/resend/resend-skills) `email-best-practices`, `react-email` |
| 오류 추적 | [getsentry/sentry-for-ai](https://github.com/getsentry/sentry-for-ai) |
| 사용 분석 | [posthog/skills](https://github.com/posthog/skills) |
| AI 기능 | Anthropic `claude-api` 스킬 |

### 1.6 자체 작성 스킬

공식 스킬이 없거나, 기획 데이터와 연결해야 하는 일은 start-creation이 직접 스킬을 제공한다.

| 스킬 | 내용 |
| --- | --- |
| `product-context` | `.start-creation/state.json`, 기획 문서, 티켓을 읽고 대상·문제·기능·무드와 어긋나는 구현을 막는다. 결과를 사용자 언어로 쉽게 보고하는 규칙을 포함한다 |
| `security-baseline` | 2.4의 형태별 보안 점검표와 확인 명령. Claude의 `security-guidance`가 없는 Codex에도 같은 기준을 준다 |
| `electron-security` | Electron 공식 보안 점검표를 근거로 한 점검과 수정 방법 |
| `release-readiness` | 출시 전 점검: 법률 문서와 수집 항목 일치(2.8), 비용 상한(2.9), 계정 삭제(앱스토어 요구), 오류 추적, 스토어 개인정보 답변과 메타데이터 |
| `privacy-and-legal` | 수집 항목 목록(`docs/legal/data-inventory.md`)을 만들고 갱신하며, 그 목록으로 개인정보처리방침·약관 초안과 스토어 개인정보 답변 초안을 쓴다. 법률 자문이 아니라 초안과 확인 항목을 제공한다(2.8) |
| `cost-guard` | 유료 서비스나 비용이 늘 수 있는 기능을 추가할 때 `docs/agent/costs.md`를 갱신하고, 서비스 쪽 상한과 앱 쪽 제한을 설정한다(2.9) |
| `backend-conventions` | 서버가 있을 때(2단계): 계약 패키지 사용, 기본 거부 인증 가드, 입력 검증, Supabase 권한 경계(2.7) |

디자인 시스템은 자체 스킬을 만들지 않고 널리 쓰이는 스킬(ui-ux-pro-max, shadcn, Expo의 `expo-design-system`)을 조합한다(2.5).

### 1.7 브라우저와 검증 도구의 역할

SPEC의 도구를 유지하되 같은 역할에는 하나만 쓴다. 다른 브라우저 도구는 추가하지 않는다.

| 도구 | 역할 | 적용 |
| --- | --- | --- |
| Playwright MCP | AI가 화면을 조작하며 사용 흐름 확인 | 웹 |
| Chrome DevTools MCP | 성능 추적, Lighthouse, 네트워크·콘솔 분석. Electron 렌더러에 원격 디버깅 포트로 연결할 수 있는지 실험 | 웹, 데스크톱 |
| ego lite | 사용자의 로그인 상태가 필요한 외부 화면(서비스 대시보드 등) | 필요할 때 |
| Playwright Test와 axe | 저장소에 남는 자동 테스트 | 웹, 데스크톱 |
| Maestro, `@expo/agent-cli` | 기기·시뮬레이터 실행과 흐름 확인 | 모바일 |

### 1.8 생성 프로젝트의 AGENTS.md

`AGENTS.md`는 항상 읽히므로 짧게 유지한다. 목표는 100줄 이하이고, 생성기 테스트가 상한을 검사한다. 세부는 아래 참조 문서와 스킬에 두고, `AGENTS.md`에는 무엇을 언제 읽을지 적는다.

```text
AGENTS.md                        핵심 규칙과 참조 색인 (항상 읽힘)
CLAUDE.md                        @AGENTS.md 한 줄
docs/agent/product.md            기획 요약: 대상, 문제, 핵심 기능, 무드, 용도, 형태
docs/agent/architecture.md       폴더 역할과 의존 방향 (린트가 강제하는 경계와 같게)
docs/agent/testing.md            테스트 종류, 위치, 완료 기준
design-system/<slug>/MASTER.md   디자인 규칙 (2.5에서 생성)
docs/legal/data-inventory.md     수집하는 개인정보 목록 (2.8)
docs/agent/costs.md              서비스별 비용 요인과 상한 (2.9)
docs/agent/backend.md            서버 구성과 권한 경계 (2.7, 서버가 있을 때)
tickets/                         작업 티켓
```

`AGENTS.md`에 들어가는 것은 다음뿐이다.

- 제품 한 줄 요약
- 사용자 소통 규칙: 기술 선택을 묻지 않는다, 결과를 쉬운 말로 알린다, 비용 발생과 되돌리기 어려운 작업만 확인받는다(SPEC 원칙). Superpowers 같은 질문형 스킬보다 이 규칙이 우선한다
- 골든 패스: 라이브러리 이름 목록과 "같은 역할의 라이브러리를 추가하지 않는다. 새 의존성이 꼭 필요하면 `supply-chain-risk-auditor`로 검토한다"
- 명령과 완료 기준: `pnpm check`, `pnpm verify`, 실패는 완료가 아니다
- 참조 색인: "화면을 만들 때는 `design-system/<slug>/MASTER.md`", "인증·데이터를 다룰 때는 `security-baseline` 스킬", "개인정보를 받거나 서비스를 연결할 때는 `privacy-and-legal`·`cost-guard` 스킬"처럼 작업과 읽을 파일·스킬을 짝지은 표

주의할 점:

- `CLAUDE.md`는 `@AGENTS.md`만 가져온다. Claude Code는 `@경로` 가져오기를 시작할 때 펼쳐 맥락에 넣는다. `AGENTS.md` 안의 `@`도 펼쳐지므로, 참조 문서는 `@` 없이 백틱 경로로 적어 필요할 때만 읽게 한다.
- 하위 폴더의 지침 파일은 두 앱의 동작이 다르다. Codex는 프로젝트 루트에서 작업 폴더까지의 경로에 있는 파일만 읽고, Claude는 하위 폴더 파일을 건드릴 때 읽는다. 그래서 루트 색인을 주 수단으로 삼고 하위 폴더 지침에 의존하지 않는다.
- Claude의 경로별 규칙(`.claude/rules/`의 `paths`)은 Claude 전용이고, 일부 버전에서 동작하지 않는다는 보고가 있다. 두 앱에 공통인 색인 방식을 쓴다.

### 1.9 에이전트 hooks

두 앱이 같은 스크립트(`scripts/agent/*.mjs`)를 호출하게 한다.

| 시점 | 동작 |
| --- | --- |
| 파일 편집 후 | 바뀐 파일만 포맷하고 ESLint 자동 수정 |
| 턴 종료 전 | 타입 검사와 바뀐 파일 린트. 실패하면 AI에게 오류를 돌려줘 고치게 한다. 무한 반복을 막는 장치를 둔다(Claude는 `stop_hook_active`) |
| 명령·파일 접근 전 | `.env*` 읽기·쓰기, 강제 push, 프로젝트 밖 삭제를 차단 |

- **Claude**: `.claude/settings.json`에 hooks와 `permissions.deny`(`Read(./.env)`, `Read(./.env.*)`)를 적고 `security-guidance` 플러그인을 켠다.
- **Codex**: `<repo>/.codex/hooks.json`에 같은 스크립트를 등록한다. Codex는 신뢰한 프로젝트의 hook만 읽고, hook 정의도 검토·신뢰해야 실행한다. 정의가 바뀌면 다시 신뢰할 때까지 건너뛴다([Codex hooks](https://developers.openai.com/codex/hooks)). Desktop에서 이 신뢰 단계에 사용자 행동이 필요한지 확인한다.

## 2. 기본 프로젝트

### 2.1 형태별 골든 패스

버전은 2026-12-02 기준이다. 생성기는 정확한 버전을 템플릿에 고정하고 7장의 생성기 CI로 갱신한다.

| 항목 | 웹 | 모바일 앱 | 데스크톱 앱 |
| --- | --- | --- | --- |
| 기반 | Vite + React 단일 페이지 앱(`shadcn init --template vite`) | Expo SDK 58, Expo Router (`create-expo-app` 기본 템플릿) | Electron 45, Electron Forge 8 Vite 템플릿, React |
| TypeScript | 템플릿 버전 | 템플릿 버전(현재 6.0) | 템플릿 버전 |
| 스타일 | Tailwind CSS 4 | Tailwind 4 CSS 기반 RN 엔진: Uniwind 후보(NativeWind v5와 실험으로 확정) | Tailwind CSS 4 |
| 컴포넌트 | [shadcn/ui](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default)(2026-07부터 Base UI 기본) | `@expo/ui`(SwiftUI·Jetpack Compose)와 토큰 기반 자체 컴포넌트 | shadcn/ui (Base UI) |
| 화면 이동 | TanStack Router(파일 기반, 자동 코드 분할) | Expo Router | TanStack Router |
| 서버 데이터 | TanStack Query 5, supabase-js. 서버 로직은 Supabase Edge Functions | TanStack Query 5, supabase-js | TanStack Query 5, 타입이 있는 IPC |
| 폼 | React Hook Form, Zod | React Hook Form, Zod | React Hook Form, Zod |
| 환경 변수 | `@t3-oss/env-core`(`VITE_` 접두사) | Zod로 `EXPO_PUBLIC_*` 검증 | `@t3-oss/env-core` |
| 아이콘·알림 | lucide-react, sonner | expo-symbols | lucide-react, sonner |
| 애니메이션 | motion | Reanimated 4(템플릿 포함) | motion |
| 유틸 | es-toolkit, date-fns | es-toolkit, date-fns | es-toolkit, date-fns |
| 테스트 | Vitest, Testing Library, Playwright Test, `@axe-core/playwright`, MSW | jest-expo, React Native Testing Library, Maestro | Vitest, Playwright `_electron` 또는 WebdriverIO(실험으로 확정) |

이렇게 정한 이유:

- **웹은 Next.js 대신 Vite 단일 페이지 앱**: 초기 제품의 서버 쪽 일은 Supabase(데이터베이스, 인증, Edge Functions)가 맡는다. Next.js가 더하는 서버 렌더링, 서버·클라이언트 컴포넌트 구분, 캐시 정책은 대부분의 초기 제품에 필요 없고 개념과 실패 지점만 늘린다. Vite 앱은 정적 파일로 배포되고, 데스크톱 렌더러와 같은 구성이다. start-creation 자체도 Vite를 쓴다. 서버 로직이 더 필요할 때의 기준은 2.7이다.
- **SEO는 공개 서비스의 공개 페이지에만**: 개인용·조직용은 검색 수집을 막으므로 필요 없다. 공개 서비스는 랜딩, 소개, 법적 문서 같은 공개 페이지만 빌드할 때 정적 HTML로 만든다. AI 검색 수집기는 JavaScript를 실행하지 않는 경우가 많아 정적 HTML이 필요하다. 방법은 TanStack Start의 [SPA 모드와 정적 생성](https://tanstack.com/start/latest/docs/framework/react/guide/spa-mode)과 Vite 정적 생성 플러그인 중 실험(E5)으로 정한다.
- **shadcn/ui (Base UI)**: 기획 단계 시안이 이미 `@base-ui/react`로 만들어진다. 고른 시안의 컴포넌트를 거의 그대로 옮길 수 있고, 접근성은 Base UI가 처리한다. shadcn CLI가 Vite 템플릿으로 프로젝트를 바로 만들고, 공식 스킬이 디자인 시스템 적용 절차를 제공한다(2.5).
- **Electron Forge**: Electron 공식 도구이고, Vite 템플릿에 Fuses 보안 설정이 기본으로 들어 있다(`forge.config.mts`의 `FusesPlugin`).
- **TypeScript 7은 쓰지 않는다**: 2026-07에 나왔지만 컴파일러 API가 없어 typescript-eslint가 아직 지원하지 않는다([#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940)). 생태계가 따라오기에는 이르다. 템플릿이 고정한 버전을 쓰고, typescript-eslint와 각 템플릿이 7.x를 공식 지원하면 다시 검토한다.
- **모바일 테스트는 Expo 공식 도구**: 단위 테스트는 [jest-expo](https://docs.expo.dev/develop/unit-testing/)와 RNTL, 사용 흐름은 Maestro를 쓴다. SPEC에 반영했다.
- **데스크톱 테스트**: Electron 문서는 WebdriverIO를 먼저 안내하고 Playwright의 Electron 지원은 실험적이라고 적는다([Electron 자동 테스트](https://www.electronjs.org/docs/latest/tutorial/automated-testing)).

### 2.2 공통 품질 도구

- **TypeScript**: `strict`, `noUncheckedIndexedAccess`
- **ESLint(flat config)**: 프레임워크 공식 설정(Expo 설정 등) + typescript-eslint `recommendedTypeChecked` + `eslint-plugin-react-hooks`(React Compiler 규칙 포함) + `@tanstack/eslint-plugin-query` + `eslint-plugin-jsx-a11y` + `eslint-plugin-boundaries`(아키텍처 경계) + `eslint-plugin-better-tailwindcss`(등록되지 않은 클래스 금지)
- **포맷**: Prettier, `prettier-plugin-tailwindcss`
- **죽은 코드와 안 쓰는 의존성**: Knip
- **Git hooks**: Lefthook. 커밋 전에 바뀐 파일의 포맷·린트와 비밀 키 검사를 한다
- **React Compiler**: 빌드 설정에서 켠다. 수동 메모이제이션을 줄인다
- **명령**: `pnpm check`(타입, 린트, Knip, 단위 테스트, 빌드)와 `pnpm verify`(check에 E2E 추가). AI, Git hooks, CI가 같은 명령을 쓴다
- **실행 환경 고정**: `.nvmrc`, `engines`, `packageManager`. 실행 중인 pnpm 버전이 `packageManager`와 다르면 pnpm이 선언된 버전을 받아 실행한다(`pmOnFail: download` 기본값). Node 25부터 corepack이 포함되지 않으므로 pnpm은 생성기가 직접 설치한다
- **Oxlint**: 속도는 장점이지만 JS 플러그인 지원이 아직 알파다([Oxlint JS 플러그인](https://oxc.rs/docs/guide/usage/linter/js-plugins)). 지금은 쓰지 않고 다시 검토한다

### 2.3 의존성으로 막는 개발 중 문제

AI의 주의력에 맡기지 않고 패키지와 설정이 막는 문제들이다.

| 문제 | 해결 | 형태 |
| --- | --- | --- |
| 환경 변수 누락·오타로 실행 후에야 실패 | t3-env·Zod로 시작과 빌드 시 검증 | 전체 |
| 비밀 키가 화면 코드로 새어 나감 | 화면 코드에는 공개 접두사(`VITE_`, `EXPO_PUBLIC_`) 변수만 들어간다. t3-env가 접두사 없는 변수를 화면 코드에서 쓰지 못하게 한다. 비밀은 Edge Functions 환경 변수에만 둔다 | 전체 |
| 잘못된 입력·외부 응답으로 런타임 오류 | 화면, IPC, Edge Functions 경계마다 Zod 검증 | 전체 |
| DB와 코드의 타입 불일치 | `supabase gen types`로 타입 생성, CI에서 생성 결과가 최신인지 비교 | 백엔드 |
| 데이터가 다른 사용자에게 노출(RLS 누락) | `supabase db advisors`를 CI에서 실행, pgTAP으로 RLS 정책 테스트(`supabase test db`) | 백엔드 |
| 로딩·오류·캐시 처리 반복과 누락 | TanStack Query와 Query 린트 규칙 | 전체 |
| 잘못된 주소·화면 이동 오류 | TanStack Router의 타입이 있는 경로와 검색 파라미터(Zod 검증) | 웹, 데스크톱 |
| 폼 검증과 오류 메시지 불일치 | React Hook Form + Zod 스키마 하나로 검증과 메시지 | 전체 |
| 키보드·스크린리더 접근성 누락 | Base UI 컴포넌트, jsx-a11y, Playwright + axe, RNTL의 역할 기반 조회 | 전체 |
| 디자인 일관성 붕괴(하드코딩 색·간격) | Tailwind 테마(2.5)와 등록되지 않은 Tailwind 클래스 금지 | 전체 |
| 글자와 배경의 대비 부족 | 디자인 시스템 화면을 axe로 검사(색 대비 규칙 포함) | 웹, 데스크톱 |
| 쓰지 않는 코드·의존성 누적 | Knip | 전체 |
| 폴더 간 의존이 뒤엉킴 | eslint-plugin-boundaries | 전체 |
| 악성·취약 패키지 설치 | pnpm 공급망 설정(2.4), OSV-Scanner, Dependabot | 전체 |
| 비밀 키 커밋 | Betterleaks(커밋 전 + CI), AI의 `.env` 접근 차단 | 전체 |
| HTML 주입(XSS) | React 기본 이스케이프, `dangerouslySetInnerHTML` 린트 금지, 필요할 때만 DOMPurify | 웹, 데스크톱 |
| 보안 헤더 누락 | 호스팅 설정 파일에 CSP·HSTS 등 기본 헤더(2.4) | 웹 |
| 무차별 로그인·가입 스팸 | Supabase Auth 기본 요청 제한, 공개 서비스 가입에 Cloudflare Turnstile | 백엔드 |
| 한 화면 오류로 앱 전체가 멈춤 | TanStack Router 라우트별 오류 화면, `react-error-boundary` | 전체 |
| 오류가 나도 모름 | 출시 시점에 Sentry(웹·데스크톱) 또는 Expo Observe·Sentry(모바일) | 전체 |
| 느린 화면 | React Compiler, 라우트 단위 자동 코드 분할, `expo-image`, 공개 웹은 Lighthouse CI 기준값 | 전체 |
| SEO 누락 | 공개 페이지 정적 생성, 라우트별 `head`, 정적 sitemap·robots, `schema-dts`로 타입이 있는 JSON-LD, E2E에서 메타 태그 확인 | 웹(공개) |
| 라이브러리 업그레이드 부담 | `npx skills sync`로 패키지 스킬 갱신, `expo-upgrade` 스킬과 `npx expo install --fix`, Dependabot 묶음 갱신 | 전체 |
| 기능 회귀 | 티켓의 기대 결과를 E2E로 작성, 고른 시안을 기준으로 주요 화면 스크린샷 비교(`toHaveScreenshot`) | 전체 |
| "내 컴퓨터에서는 되는데" | 실행 환경 고정, CI의 `pnpm install --frozen-lockfile` | 전체 |
| Electron 권한 탈출 | Fuses, 컨텍스트 격리·샌드박스 기본값, IPC 데이터 Zod 검증과 보낸 쪽 확인, `file://` 대신 커스텀 프로토콜 | 데스크톱 |
| 모바일 로그인 토큰 노출 | `expo-secure-store`를 Supabase 인증 저장소로 사용 | 모바일 |
| 앱스토어 심사 탈락(계정 삭제 없음) | 계정을 만드는 앱은 앱 안 계정 삭제를 기본 제공(Supabase Edge Function) | 모바일 |
| 방침에 없는 개인정보 수집·제3자 제공 | `data-inventory.md`와 설치된 SDK·DB 스키마를 비교하는 검사(2.8), 불일치하면 CI 실패 | 전체 |
| 예상치 못한 비용(호출 폭주, 트래픽, 파일) | 서비스 쪽 상한과 앱 쪽 제한(요청 한도, 업로드 크기, 사용자별 AI 호출 한도), `costs.md` 검사(2.9) | 전체 |
| 앱과 서버의 요청·응답 타입 불일치 | `packages/contracts`의 Zod 스키마를 앱과 API가 함께 사용(2.7) | 서버 있음(2단계) |
| 서버 API의 인증·입력 검증 누락 | 전역 기본 거부 인증 가드, `nestjs-zod` 검증, 인증 없는 경로는 명시 표시(2.4, 2.7) | 서버 있음(2단계) |

### 2.4 보안 기본 설정

**공급망**

- pnpm 11 이상의 기본값을 유지한다. 새로 배포된 버전은 하루 뒤에 설치하고(`minimumReleaseAge`), 간접 의존성이 Git·URL 출처를 쓰지 못하게 막는다(`blockExoticSubdeps`). 추가로 `trustPolicy: no-downgrade`를 켜서 이전보다 신뢰 수준이 낮아진 배포를 거부한다([pnpm 공급망 보안](https://pnpm.io/supply-chain-security)).
- 의존성 설치 스크립트는 기본 차단하고, 필요한 패키지만 `allowBuilds`에 허용한다. pnpm 11부터 이 설정들은 `pnpm-workspace.yaml`에 둔다.
- CI에서 OSV-Scanner와 `pnpm audit`을 실행한다. Dependabot 경보와 보안 업데이트를 켠다.
- 설치 시점의 악성 패키지 차단은 [Socket Firewall Free](https://docs.socket.dev/docs/socket-firewall-free)(`sfw pnpm install`, 확인된 악성만 차단)를 후보로 실험한다.

**비밀 정보**

- `.env*`는 Git에서 제외하고 `.env.example`만 커밋한다.
- [Betterleaks](https://github.com/betterleaks/betterleaks)를 커밋 전 hook과 CI에서 실행한다. 비공개 저장소는 GitHub의 비밀 정보 검사가 유료라서 로컬 검사가 필요하다.
- AI는 hooks와 권한 설정으로 `.env*`를 읽거나 쓰지 못한다.

**웹**

- 단일 페이지 앱의 화면 코드는 모두 공개된다. 권한 검사는 화면이 아니라 Supabase RLS와 Edge Functions에서만 한다.
- 보안 헤더(CSP, HSTS, `frame-ancestors`, `X-Content-Type-Options`)는 호스팅 설정 파일로 적용한다. Vite 빌드 결과에 인라인 스크립트가 없으면 CSP를 `script-src 'self'`로 단순하게 유지할 수 있다. 다크 모드 깜빡임 방지 같은 인라인 스크립트가 필요하면 해시로 허용한다.

**모바일**: 토큰은 `expo-secure-store`에 저장하고, 공개 환경 변수에 비밀을 넣지 않는다. OTA 업데이트는 fingerprint 기반 런타임 버전으로 호환되지 않는 업데이트를 막는다.

**데스크톱**: Electron 보안 점검표를 따른다. 템플릿의 Fuses 설정을 유지하고, 렌더러에는 `contextBridge`로 좁힌 API만 노출한다. 외부 링크는 허용 목록을 거쳐 `shell.openExternal`로만 연다. 페이지 탐색과 새 창 생성을 막는다.

**Supabase**: 노출된 스키마의 모든 테이블에 RLS를 켠다. 앱에는 공개용 키만 넣고, 비밀 키는 Edge Functions에만 둔다. 뷰는 `security_invoker`를 쓴다. 마이그레이션마다 advisors를 실행한다. 공개 서비스는 가입에 CAPTCHA를 켠다.

**서버가 있을 때 (NestJS, 2단계)**: 모든 경로는 기본적으로 로그인이 필요하고(전역 가드), 로그인 없이 열 경로는 명시적으로 표시한다. 입력은 `nestjs-zod`로 검증하고, 보안 헤더(helmet), 허용 출처 목록 CORS, 요청 제한(`@nestjs/throttler`)을 기본으로 켠다. Nest가 서비스 권한으로 DB에 접근하면 Supabase RLS가 적용되지 않으므로, 데이터 권한은 서비스 코드에서 검사하고 테스트로 확인한다(`backend-conventions`). 로그에 토큰과 개인정보를 남기지 않는다.

**저장소와 CI**: GitHub Actions는 커밋 SHA로 고정하고 `permissions: contents: read`를 기본으로 둔다. 워크플로 보안은 [zizmor](https://github.com/zizmorcore/zizmor)로 검사한다. CodeQL은 공개 저장소에서만 무료이므로 비공개 저장소에서는 위 로컬 검사로 보완한다(SPEC의 "사용할 수 없으면 이유를 알린다" 유지).

### 2.5 디자인 시스템 생성

디자인 시스템은 새로 만든 도구 대신 널리 쓰이는 디자인 시스템 스킬과 의존성을 조합해, 기획 답변을 바탕으로 만든다.

| 단계 | 사용하는 것 | 입력과 결과 |
| --- | --- | --- |
| 1. 디자인 규칙 생성 | `ui-ux-pro-max`의 `--design-system --persist` | 입력: 대상·문제·기능(제품 유형), 무드 사진·색·직접 설명. 슬라이더 `--variance`·`--motion`·`--density`는 무드와 기능 성격에서 정한다. 결과: `design-system/<slug>/MASTER.md`(패턴, 스타일, 색, 글꼴, 효과, 피할 것) |
| 2. 시안 확인 | 기획의 `elements` 단계 | 시안이 MASTER.md를 따르고, 색·모서리·글꼴을 shadcn/ui 변수 이름(`--background`, `--primary` 등)의 CSS 변수로만 쓴다. 사용자가 승인한 MASTER.md와 시안이 원본이 된다 |
| 3. 웹·데스크톱 테마 | `shadcn` 공식 스킬의 "DESIGN.md로 디자인 시스템 만들기" 절차 | MASTER.md를 DESIGN.md로 삼아 `:root`·`.dark` 변수와 Tailwind 4 `@theme inline`에 연결하고, 컴포넌트를 설치한 뒤 디자인 시스템 화면을 만든다 |
| 4. 모바일 테마 | Expo `expo-design-system`, `expo-native-ui` 스킬 | 같은 CSS 변수를 Uniwind의 `global.css`에 두고, 네이티브 관례는 `expo-native-ui`를 따른다 |
| 5. 자동 검증 | axe, Playwright 스크린샷, `eslint-plugin-better-tailwindcss` | 디자인 시스템 화면의 색 대비를 axe로 검사하고, 그 화면을 스크린샷 기준으로 삼는다. 테마에 없는 값은 린트가 막는다 |

- **기획 단계 보완**: `elements` 단계에서 `--design-system --persist`를 세션 폴더에 실행하고, 시안 CSS를 shadcn 변수 이름으로 쓰도록 SKILL.md의 시안 지침과 `prepare_design`을 고친다. 승인되면 `design_path`에 MASTER.md도 함께 저장한다.
- **화면별 규칙**: 티켓에서 특정 화면을 만들 때는 같은 명령의 `--page`로 `pages/<화면>.md`를 추가한다. MASTER.md는 바꾸지 않는다. AGENTS.md 색인에서 "화면을 만들 때 MASTER.md와 해당 page 파일을 읽는다"고 안내한다.
- **쓰지 않는 것**: UI UX Pro Max 묶음의 `design-system` 스킬은 Tailwind 3 설정 파일(`tailwind.config.ts`)을 출력하므로 쓰지 않는다. 초기 제품에는 DTCG 토큰 파일과 변환 도구도 두지 않는다. 세 형태가 같은 CSS 변수를 공유하는 것으로 충분하다.
- **모바일 시안의 한계**: 모바일 시안 미리보기는 지금 웹(Base UI)으로 렌더링되어 실제 모바일 화면과 다르다. 모바일은 MASTER.md와 CSS 변수만 이어받고, 첫 기능 티켓의 시안 단계에서 실제 화면으로 다시 확인한다.
- **Storybook**: Storybook 10의 MCP 애드온은 아직 미리보기 단계이고 React만 지원한다([Storybook AI 문서](https://storybook.js.org/docs/ai/mcp/overview)). 기본 구성에는 넣지 않고, 컴포넌트가 늘어난 프로젝트에서 다시 검토한다.

### 2.6 테스트와 완료 기준

티켓 하나를 완료로 표시하려면 다음을 모두 통과해야 한다.

1. `pnpm check` 통과
2. 티켓의 기대 결과를 담은 E2E(웹·데스크톱 Playwright, 모바일 Maestro) 통과
3. 웹 화면은 axe 검사와 넓은 화면·좁은 화면 스크린샷 확인
4. `security-baseline` 점검에서 해당 항목 확인
5. 사용자에게 할 수 있게 된 일과 확인 방법을 쉬운 말로 보고

CI(GitHub Actions)는 1~2와 공급망·비밀 정보 검사를 실행한다. 실패하면 완료로 표시하지 않는다(SPEC 유지).

### 2.7 서버가 필요할 때

서버가 필요한지는 AI가 기획의 핵심 기능에서 판단하고, 이유를 `docs/agent/backend.md`에 기록한다. 사용자에게 기술 선택을 묻지 않는다.

| 단계 | 조건 | 구성 |
| --- | --- | --- |
| 0 | 기기 안에서만 동작 | 서버 없음 |
| 1 (기본) | 저장, 로그인, 파일, 결제 웹훅·이메일 발송 같은 요청-응답 수준의 서버 로직 | Supabase(DB, 인증, 파일, RLS) + Edge Functions. 앱이 Supabase에 직접 연결(SPEC 기존 결정) |
| 2 | Edge Functions의 한계를 넘는 서버 로직, 또는 여러 앱이 공유하는 규칙을 RLS로 표현하기 어려운 경우 | Turborepo 모노레포 + NestJS API |
| 2의 예외 | 공개 웹이면서 사용자가 만든 콘텐츠가 개별 주소로 검색에 노출돼야 함(동적 SEO) | Next.js 한 앱에 화면과 서버. 웹 전용 |

Edge Functions의 한계는 메모리 256MB, 작업자당 CPU 시간 2초, 요청 대기 150초다([Supabase 제한](https://supabase.com/docs/guides/functions/limits)). Supabase에 Cron과 Queues도 있으므로, 예약 작업이나 큐만 필요하다고 2단계로 올리지 않는다.

**Next.js를 예외로 좁힌 이유**: 웹만 있는 제품이면 Next.js 한 앱으로 화면과 서버를 함께 만들 수 있다. 그러나 이 제품은 모바일과 데스크톱도 만든다. 이 앱들에는 웹 프레임워크의 서버와 무관한 API가 필요하고, 서버가 웹 배포에 묶이면 형태를 추가할 때 구조를 다시 짜야 할 수 있다. 서버 렌더링이 꼭 필요한 동적 SEO에만 Next.js를 쓰고, 이 경우에도 모바일·데스크톱 앱을 함께 만들면 2단계 구성을 쓴다.

**2단계 구성**

```text
apps/api            NestJS 서버
apps/web            Vite + React (만드는 형태에 따라 apps/mobile, apps/desktop)
packages/contracts  Zod 스키마와 API 타입: 앱과 서버가 같은 파일을 사용
packages/config     tsconfig, ESLint 공통 설정
```

- **작업 실행**: Turborepo(`turbo run check`)로 바뀐 패키지만 검사한다. 로컬 캐시는 git worktree 사이에 공유된다([Turborepo AI 가이드](https://turborepo.dev/docs/guides/ai)).
- **계약**: API의 입력·출력은 `packages/contracts`의 Zod 스키마 하나로 정의한다. 서버는 `nestjs-zod`로 검증하고, 앱은 같은 스키마로 응답을 검증한다.
- **DB와 인증**: Supabase를 DB와 인증 호스팅으로 유지해 SPEC의 Supabase MCP·CLI·스킬을 재사용한다. Nest는 Supabase 로그인 토큰을 검증하는 가드로 로그인을 확인한다. 스키마와 마이그레이션의 원본은 Supabase CLI의 SQL 한 곳이다. Nest의 DB 접근 도구는 Drizzle이 후보다.
- **권한 경계**: Nest가 서비스 권한으로 DB에 접근하면 RLS가 적용되지 않는다. 데이터 권한은 Nest 서비스 코드에서 검사하고 통합 테스트로 확인한다(2.4).
- **테스트**: Nest의 기본 테스트 도구는 Jest다. SPEC의 Vitest를 쓸 수 있는지(데코레이터 메타데이터 처리)는 실험 E10에서 확인하고, 안 되면 Nest는 Jest를 쓴다.
- **확인이 필요한 점**: `nestjs-zod`의 Zod 4 지원, Expo를 모노레포에 넣을 때의 번들러 설정, Drizzle과 Supabase 마이그레이션의 공존. 모두 E10에서 확인한다.

### 2.8 개인정보·약관 등 법률 문서

공개 서비스를 출시하려면 개인정보처리방침과 이용약관이 필요하다. 한국에서는 개인정보를 처리하면서 방침이 없으면 개인정보 보호법 제30조 위반이라는 설명이 있다([법률 상담 사례](https://www.lawtalk.co.kr/posts/163300), 과태료 수준은 법령 원문으로 확인한다). AI는 법률 자문을 하지 않는다. **초안과 근거, AI가 둔 가정의 목록**을 만든다. 사용자에게 법적 판단이나 입력을 요구하지 않고, 최종 보고에서 공개 서비스는 게시 전 전문가 검토를 권한다고 한 줄로 알린다(AI가 쓴 법률 문서가 틀릴 수 있다는 위험 고지다).

1. **원본은 수집 항목 목록이다**: `docs/legal/data-inventory.md`에 수집하는 정보, 목적, 저장 위치, 보관 기간, 제3자(Supabase, Sentry, PostHog 등), 국외 이전 여부를 적는다. AI가 코드(설치된 SDK, DB 스키마, 입력 폼)와 연결한 서비스에서 만들고, 기능이 바뀔 때마다 갱신한다.
2. **문서는 원본에서 쓴다**: 방침과 약관 초안은 이 목록으로 쓴다. 목록에 없는 내용은 쓰지 않는다. 보관 기간처럼 정해야 하는 내용은 AI가 일반적인 기본값(예: 계정 삭제 시까지)을 정하고, 목록 맨 아래 "가정"에 기록한 뒤 최종 보고에서 알린다. 사용자에게 묻지 않는다.
3. **이용자 지역은 AI가 추론한다**: 사용자가 쓴 언어, 대상 설명, 서비스 형태로 판단한다. 판단할 근거가 없으면 한국 이용자를 기준으로 하고, 대상 설명에 해외 이용자가 있으면 해당 법령도 확인한다. 이 가정도 "가정"에 기록해 알린다. 사용자에게 지역을 묻지 않는다.
4. **연락처와 사업자 정보는 요약 직전 단계에서 선택으로 받는다**: 방침에 들어가는 전화번호, 이메일, 주소, 사업자 정보는 AI가 만들어낼 수 없다. 용도가 공개 서비스일 때만 요약 직전에 전용 단계(SPEC 8단계)를 띄워 선택 입력으로 받고, 개인용·조직용은 이 단계를 건너뛴다. 요약에는 이 정보도 함께 보여준다. 요약 필드가 9개에서 최대 13개가 되므로 `flow.ts`의 카드당 필드 수 한도와 답변 항목 수 한도를 10에서 30(`maxFields`)으로 올렸다. 이 한도는 설계 제약이 아니라 임의로 정한 값이었다. 단계와 요약 표시는 구현되어 있다. 입력값은 프로젝트 생성 때 `docs/legal/operator.md`로 옮겨 법률 문서에만 쓰고, `AGENTS.md`와 외부 서비스에는 넣지 않는다. 비워 두면 자리표시자를 두고, 서비스를 실제로 공개하는 단계(웹 호스팅 연결, 스토어 제출) 직전에 `release-readiness`가 비어 있는 값만 한 번 요청한다. 개발과 프로젝트 생성은 막지 않는다.
5. **불일치를 자동 검사한다**: `scripts/check-inventory.mjs`가 설치된 서비스 SDK와 DB 컬럼을 목록과 비교한다. 목록에 없는 수집(예: 분석 SDK가 설치됐는데 목록에 없음)이 있으면 CI와 `release-readiness`가 실패한다.

| 용도 | 산출물 |
| --- | --- |
| 개인용 | 없음. 본인 외의 개인정보를 받지 않는지만 확인 |
| 조직용 | 구성원에게 알릴 수집 항목 안내 초안 |
| 공개 서비스 | 개인정보처리방침, 이용약관, 계정 삭제 경로, 유료이면 환불·청약철회 안내, 추적·분석을 쓰면 동의 안내. 웹은 `/privacy`, `/terms` 정적 페이지로 두고 푸터·설정에서 링크 |

**앱스토어 요구**(확인함)

- Apple: 앱의 개인정보 수집 답변을 App Store Connect에 제출하고, 처리 방식이 바뀌면 갱신한다. 제3자 SDK는 개인정보 매니페스트로 선언한다([Apple 안내](https://developer.apple.com/support/app-privacy-on-the-app-store)).
- Google Play: Data safety 양식을 작성한다. 계정 생성이 있으면 앱 안 삭제 경로와 웹 링크를 모두 제공해야 하고, 삭제 관련 답변에 문제가 있으면 새 제출과 업데이트가 거절된다([Google 안내](https://support.google.com/googleplay/android-developer/answer/13327111)).
- `release-readiness`가 데이터 목록으로 두 스토어의 답변 초안을 만든다.

**한국 법령에서 확인할 목록(조사 필요, 아직 검증하지 않음)**: 만 14세 미만 이용자의 보호자 동의, 위치정보 수집 시 신고·고지, 유료 판매 시 전자상거래법의 통신판매 신고와 청약철회 고지, 국외 이전 고지, EU 이용자가 있을 때 GDPR. `privacy-and-legal`이 초안을 쓰기 전에 최신 법령 원문을 직접 확인해 반영한다. 확인하지 못한 항목은 "가정"에 남기고 최종 보고에서 알린다.

**외부 스킬을 쓰지 않는 이유**: 커뮤니티의 약관·GDPR 초안 스킬은 한국 법령을 다루는지와 품질을 확인할 수 없고, 대부분 변호사 검토를 전제로 한다. 그래서 `privacy-and-legal`을 자체 작성한다.

### 2.9 비용 관리

목표는 사용자가 예상하지 못한 청구를 받지 않게 하는 것이다. 비용이 늘 수 있는 곳마다 **서비스 쪽 상한**과 **앱 쪽 제한**을 함께 건다. 서비스가 상한을 제공하지 않는 항목은 앱 쪽 제한이 유일한 방어선이다.

`docs/agent/costs.md`에 서비스, 무료 범위, 비용이 커지는 요인, 상한 설정 여부, 확인한 날짜를 적는다. 가격과 무료 범위는 바뀌므로 숫자를 문서에 고정하지 않고, 연결 시점에 공식 문서로 확인해 기록한다.

**Supabase**(확인함): Pro에서 지출 상한이 기본으로 켜져 있고, 컴퓨트는 상한 대상이 아니다. 항목별 예산이나 임계값 알림은 없고, 할당량을 넘으면 이메일로 알린다. 상한을 끄면 초과분이 청구된다([Supabase 비용 관리](https://supabase.com/docs/guides/platform/spend-cap)). 그래서 파일 업로드 크기·형식 제한, 목록 페이지네이션, 큰 파일 반복 다운로드 방지, 인증 요청 제한을 앱에서 건다.

| 비용 요인 | 기본 가드 |
| --- | --- |
| AI 모델 호출 | 제공자가 지원하면 월 지출 한도 설정, 로그인 필수, 사용자별 일일 호출 한도, 출력 길이 제한, 같은 질문의 응답 캐시 |
| 파일·이미지 | 업로드 크기·형식 제한, 이미지 크기 변환, 임시 파일 정리 |
| 외부 API(지도, 문자, 결제) | 호출 전에 서버에서 사용자별 한도 확인, 서비스 쪽 월 한도 |
| 오류·분석 서비스 | 샘플링 비율과 월 이벤트 한도 설정 |
| 서버 호스팅(2단계) | 최소 사양으로 시작, 자동 확장 상한 지정 |
| 스토어·서명 등 고정비 | 4장 표로 사전 안내 |

`cost-guard`는 유료 서비스나 비용이 늘 수 있는 기능을 추가할 때 실행한다. `costs.md`를 갱신하고, 월 예상 범위와 상한 설정을 쉬운 말로 알리며, 비용이 발생하는 설정 변경은 사용자에게 확인받는다(SPEC). `check-inventory.mjs`는 새 유료 서비스 SDK가 `costs.md`에 없으면 실패한다.

## 3. 생성 절차

1. **사전 확인**: 형태에 맞는 Node를 nvm으로 준비하고 pnpm을 설치한다. 모바일은 Expo Go 또는 EAS로 실행하는 방법을 고르고, 큰 설치(Xcode, Android Studio)는 실제로 필요할 때만 안내한다.
2. **공식 템플릿 생성**: 웹은 `shadcn init --template vite --base base`, 모바일은 `create-expo-app`, 데스크톱은 `create-electron-app`(Vite 템플릿) 뒤 렌더러에 `shadcn init`을 비대화형 옵션으로 실행한다. 바탕화면 `start-creation/<프로젝트>` 위치와 같은 이름 처리 규칙은 SPEC을 따른다.
3. **골든 패스 적용**: start-creation 저장소의 `templates/<형태>/`(설정 파일, 스크립트, hooks, AGENTS.md와 참조 문서 생성기)를 적용하고 고정 버전으로 의존성을 설치한다.
4. **디자인 시스템 적용**: 2.5의 3~5단계
5. **하네스 설치**: 스킬(잠금 파일, `skills sync`), 플러그인, MCP, hooks. 형태·용도에 맞는 것만
6. **서버와 서비스 연결**: 2.7의 단계를 정하고 SPEC의 Supabase 절차와 2.4의 설정을 적용한다. 연결한 서비스는 `docs/legal/data-inventory.md`와 `docs/agent/costs.md`에 기록한다(2.8, 2.9)
7. **검증**: `pnpm verify`, 앱 실행, 브라우저 또는 기기 스크린샷. 실패한 단계는 완료로 표시하지 않고 이유와 다음 행동을 알린다
8. **저장소**: 첫 커밋, GitHub 비공개 저장소, CI 등록
9. **보고**: 무엇이 준비됐는지와 다음에 할 일(첫 기능 티켓)을 쉬운 말로 알린다

## 4. 외부 서비스와 비용이 생기는 시점

| 서비스 | 필요한 시점 | 사용자 행동 |
| --- | --- | --- |
| GitHub | 시작 | 로그인(SPEC 기존) |
| Supabase | 백엔드가 필요한 기능 | 계정 생성·로그인, 프로젝트 비용 확인 |
| 정적 웹 호스팅(Vercel, Cloudflare 등) | 웹을 인터넷에 공개할 때 | 계정 연결 |
| Expo(EAS) | 모바일 앱 빌드·내부 배포 | 계정 생성 |
| Apple Developer(연간 유료), Google Play(1회 등록비) | 스토어 출시 | 결제와 본인 확인 |
| 코드 서명(macOS 공증, Windows 서명) | 데스크톱 앱 배포 | 인증서 구매 또는 서비스 가입 |
| Sentry, PostHog | 공개 출시 | 계정 연결, 무료 범위 확인 |
| 서버 호스팅(2단계의 NestJS API) | 서버가 필요한 기능 | 계정 연결, 월 비용과 상한 확인(2.9) |
| 연락처·사업자 정보 | 기획 흐름의 요약 직전(공개 서비스만, 선택). 비워 두면 공개 직전에 빈 값만 | 법률 문서에 들어갈 정보(2.8). 전문가 검토는 권고 사항 |

데스크톱 자동 업데이트의 무료 서비스(update.electronjs.org)는 공개 GitHub 저장소만 지원한다. 비공개 저장소의 업데이트 배포 방법은 출시 계획에서 정한다. 무료 범위와 가격은 바뀌므로 문서에 적지 않고 연결 시점에 확인해 알린다.

## 5. 결정 사항 (2026-12-02)

| 항목 | 결정 | SPEC |
| --- | --- | --- |
| 모바일 테스트 | Vitest 대신 jest-expo와 RNTL, 사용 흐름은 Maestro | 반영함 |
| 웹 프레임워크 | 기본은 Next.js 없이 Vite + React 단일 페이지 앱과 TanStack Router. 서버 로직이 더 필요하면 Turborepo + NestJS(2.7의 2단계). Next.js는 동적 SEO가 필요한 웹 전용 제품에만 | 반영함 |
| 스킬 개수 | 상한을 두지 않는다. 같은 일을 하는 스킬만 하나로 한다 | 변경 없음 |
| 법률 문서 | 수집 항목 목록을 원본으로 방침·약관 초안과 스토어 답변 초안을 만들고, 불일치를 CI로 검사. 법률 자문이 아니며 전문가 검토를 권고. 사용자에게 묻지 않고 AI가 가정을 정해 기록·보고하며, 연락처·사업자 정보는 요약 직전 단계에서 공개 서비스일 때만 선택 입력하고 요약에도 표시(2.8) | 반영함 |
| 비용 관리 | 서비스 쪽 상한과 앱 쪽 제한을 함께 설정하고 `costs.md`로 기록(2.9) | 반영함 |
| 브라우저 도구 | SPEC의 도구를 1.7의 역할로 나눈다. 프레임워크 전용 브라우저 도구는 추가하지 않는다 | 변경 없음 |
| AGENTS.md | 100줄 이하의 핵심 규칙과 참조 색인. 세부는 참조 문서와 스킬 | 변경 없음 |
| 디자인 시스템 | 널리 쓰이는 스킬(ui-ux-pro-max, shadcn, Expo)과 기존 의존성을 조합. 자체 생성 도구는 만들지 않음 | 변경 없음 |
| TypeScript 7 | 쓰지 않음. 생태계 지원 후 재검토 | 변경 없음 |

남은 SPEC 정리: 스킬 목록을 1.2~1.6의 형태·용도별 목록으로 바꾸는 일은 6장 실험으로 설치를 확인한 뒤 한다.

## 6. 먼저 할 실험

| 번호 | 확인할 것 | 성공 기준 |
| --- | --- | --- |
| E1 | 형태별 골든 패스를 macOS에서 생성. Electron 렌더러의 `shadcn init` 포함 | 세 형태 모두 `pnpm verify` 통과, 앱 실행 |
| E2 | 스킬·플러그인·MCP를 두 Desktop에 설치 | 프로젝트 범위로 인식되고, 바탕화면 아래에서 MCP가 기동되며, 대표 요청에 맞는 스킬이 선택됨. `skills sync`로 TanStack Router 스킬 연결 |
| E3 | 저장된 두 기획 세션으로 2.5 실행 | MASTER.md 생성, shadcn 테마 적용, 디자인 시스템 화면 axe 통과, 시안과 눈에 띄는 차이 없음 |
| E4 | Uniwind와 NativeWind v5 | 같은 CSS 변수로 iOS·Android·웹 렌더링, `expo-doctor` 통과 |
| E5 | 공개 페이지 정적 생성: TanStack Start SPA 모드와 Vite 정적 생성 플러그인 | 공개 페이지가 JavaScript 없이 내용·메타 태그를 보여주고, 나머지는 단일 페이지 앱으로 동작. 구성이 더 단순한 쪽 채택 |
| E6 | Electron 테스트 도구와 Chrome DevTools MCP 연결 | 앱 시작과 주요 흐름 자동 검사, 렌더러 검사 가능 여부 |
| E7 | 두 Desktop의 hooks | 편집 후 포맷, 턴 종료 검사, `.env` 차단 동작. Codex 신뢰 절차에 필요한 사용자 행동 |
| E8 | Superpowers와 비개발자 흐름 | 사용자에게 기술 질문이 가지 않음 |
| E9 | 생성된 AGENTS.md와 참조 문서 | 100줄 이하, 대표 작업에서 AI가 색인을 따라 참조 문서를 읽음 |
| E10 | 2단계 모노레포(Turborepo + NestJS + Vite React, 모바일·데스크톱 포함) | 세 형태 모두 `turbo run verify` 통과, 계약 패키지 공유, Nest에서 Vitest 사용 가능 여부, Expo 모노레포 설정, Supabase 토큰 검증 가드와 권한 테스트 |
| E11 | 수집 항목·비용 검사 스크립트 | 분석 SDK나 유료 서비스 SDK를 추가하면 CI 실패, 문서 갱신 후 통과. 초안이 목록 밖의 내용을 쓰지 않음 |

## 7. 구현 순서

1. **웹 골든 패스**: 템플릿, 품질 도구, `pnpm check`, AGENTS.md와 참조 문서 생성기
2. **디자인 시스템**: 기획 `elements` 단계 보완과 2.5의 적용 절차
3. **하네스 설치기**: 스킬 잠금 파일, `skills sync`, 플러그인, MCP, hooks, 자체 작성 스킬
4. **보안과 CI**: 공급망·비밀 정보 검사, 호스팅 보안 헤더, CI 워크플로
5. **Supabase 연결**: SPEC 절차와 RLS·advisors 검증
6. **개인정보·비용**: 수집 항목 목록, `check-inventory.mjs`, `privacy-and-legal`·`cost-guard` 스킬, 운영자 정보 단계와 요약 표시(구현됨: `flow.ts`의 `operator` 단계와 한도 30, `SKILL.md`, `Operator.tsx`)
7. **서버 2단계 구성**: Turborepo + NestJS 템플릿(2.7)
8. **모바일 골든 패스**
9. **데스크톱 골든 패스**
10. **생성기 CI**: start-creation 저장소에서 매주 세 형태를 생성해 `pnpm verify`를 돌린다. 상위 도구가 바뀌어 생기는 문제를 사용자보다 먼저 발견한다
