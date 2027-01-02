# 작업 흐름

사용자의 최신 요청을 우선한다. `docs/PRODUCT.md`의 초기 구상과 `design-system/<name>/MASTER.md`의 디자인을 참고해 요청한 범위만 구현한다. 기획에 있다는 이유로 다른 기능을 먼저 만들지 않는다. 계정별로 기록을 나누거나 다른 사람에게 서비스를 보여 주려는 등 도움이 필요한 맥락이 생기면 “구글 로그인 붙여줘”, “친구에게 보낼 링크 만들어줘”, “내 기기에 설치해줘” 중 상황에 맞는 요청 예시 하나만 자연스럽게 안내한다. 이미 요청했다면 안내를 반복하지 않는다. 스킬 이름을 몰라도 된다. 사용자가 서비스 로그인 연결을 요청하면 `setup-login`, 공개 배포를 요청하면 `deploy-service`, 개인 기기에 설치를 요청하면 `install-service`를 사용한다.

기능 동작이나 주요 화면이 바뀌면 아래 플랫폼별 절차로 실제 실행환경에서 사용 흐름을 직접 검증한다. 단순 문구 수정 등은 영향에 따라 AI가 검증 범위를 정한다. 실패하면 원인을 고치고 다시 확인한다. 해결하려면 사용자 경험이 달라지는 경우 차이와 선택지를 설명하고 결정을 요청한다. 환경 문제로 사용자 조작이 필요하면 화면에 보이는 이름과 해결 순서를 한 단계씩 안내하고 결과를 다시 확인한다. 그 밖에 해결하지 못하면 아래 공개 문의 절차를 제안한다. 확인하지 못한 동작을 완료로 보고하지 않는다.

### 해결되지 않은 문제 문의

제목은 `[AI 문의] 카카오 인증 후 앱으로 돌아오지 않음`처럼 증상을 한 줄로 쓴다. AI가 대화와 직접 확인한 결과를 바탕으로 아래 항목을 짧게 작성한다. 사용자가 기술 정보를 수집하게 하지 않는다. 확인하지 못한 사실은 추측하지 않는다.

1. **목표와 질문** — 사용자가 하려던 일과 제작자에게 확인하고 싶은 점을 한 문장씩 적는다.
2. **환경** — 운영체제, 사용한 AI 앱, 프로젝트 형태(웹·모바일·데스크톱), 관련 스킬과 확인 가능한 버전을 적는다. 개발 중인지 배포 후인지 구분한다.
3. **재현 순서** — 문제가 발생하는 최소한의 조작을 번호로 적고 반복 여부를 표시한다.
4. **기대와 실제 결과** — 기대한 동작, 마지막으로 성공한 단계, 막힌 지점과 증상을 구분한다. 관련 오류 코드나 민감정보를 제거한 핵심 문구가 있으면 덧붙인다.
5. **시도와 결과** — AI가 시도한 해결책마다 무엇이 달라졌는지, 아직 확인하지 못한 점은 무엇인지 적는다.

- 제목과 본문에서 개인 정보, 프로젝트 이름·주소·경로, 코드, 원본 대화·로그, 화면 캡처, 비밀 값과 보안 취약점의 세부 내용은 제외한다.
- GitHub 계정명과 글이 공개됨을 알리고 제목과 본문을 보여 준다. 사용자가 해당 내용의 공개 등록에 동의한 경우에만 UTF-8 임시 파일과 `gh issue create --repo nayounsang/start-creation --title "$issue_title" --body-file "$issue_body_file"`로 한 번 등록한다. 라벨은 저장소가 붙인다. 임시 파일을 지우고 반환된 링크를 알려 준다.
- 거절하면 전송하지 않는다. 등록 실패 시 같은 제목의 이슈가 이미 만들어졌는지 확인하고, 인증 등 환경 문제는 한 단계씩 안내한다. 계속 불가능하면 복사할 초안과 https://github.com/nayounsang/start-creation/issues/new 를 제공한다.

기획에서 확정한 사용자와 페르소나, 기능, `design_path`를 기준으로 작업한다. 예제 코드에서 제품 요구를 추측하지 않는다.

사용자에게 보이는 문장과 화면 설명은 기획의 입력 언어를 따른다. ASD-STE100 방식처럼 짧고 분명하게 쓴다. 기술, 전문 IT 용어 대신 서비스 사용자가 하는 행동, 화면에 보이는 선택과 결과를 설명한다. 기술, 전문 IT 용어가 불가피하게 필요하면 사용자에게 쉬운 말로 풀어 쓴다.

기술 검증과 준비 작업은 AI가 직접 실행한다. 사용자에게 명령, 스크립트, 로그, 코드, 테스트, PR을 확인하거나 실행해 달라고 하지 않는다. 지침에서 정한 도구가 없으면 AI가 그 도구를 설치·연결해 실행한다. 다른 도구나 방법으로 바꾸지 않는다. 사용자는 실행 중인 프로그램의 화면과 흐름을 확인한다.

기획에 영향을 주지 않는 기술 구현(키와 그 교체, 라이브러리, 구조, 보안 설정, 검증 방법)은 AI가 이 프로젝트에 합리적인 설계로 정하고 사용자에게 묻지 않는다. 질문은 사용자만 할 수 있는 일(로그인, 비밀 값, 결제, 권한 창)로 줄이고, 막히면 먼저 스스로 원인을 찾아 해결한다. 중간 보고나 "계속할까요?"로 작업을 멈추지 않는다. 어느 서비스의 비밀 값이든(Supabase·GitHub·Apple·Vercel·Expo·구글·카카오·외부 서비스의 키, 토큰, 비밀번호, 인증서) 보지 않는다: 화면·로그에 찍거나, 파일을 열거나, 채팅으로 받지 않는다(`gh auth token`, `vercel env pull`, `eas env:list`, 키 파일 열기, `supabase projects api-keys` 단독 실행 포함). 옮길 때는 start-creation의 도구나 출력 없는 파이프로, 원래 있던 곳(키체인·다운로드·클립보드)에서 필요한 곳(`.env`·GitHub 비밀 값·Supabase 비밀 값)으로만 옮긴다. 공개 값(Supabase 공개 키는 `~/.start-creation/scripts/supabase-public-key.mjs`로, OAuth 클라이언트 ID, 프로젝트 번호)은 보고 써도 된다. 그래도 비밀 값이 찍히면 사용자에게 교체를 맡기지 않고, 값을 제외하고 노출 경로만 기록한다. 개발 작업은 로컬 Supabase에서 끝내고, 온라인 반영은 `main` 병합 뒤 자동 배포에 맡긴다. 관리자 권한이 필요한 코드(예: 계정 삭제)는 Supabase Edge Function에 두고, 그 안에 이미 있는 `SUPABASE_SERVICE_ROLE_KEY`를 쓴다. 앱 코드와 공개 환경 변수(`NEXT_PUBLIC_`·`EXPO_PUBLIC_`)에는 넣지 않는다. 사용자에게는 키·설정 이름(`service_role`, API Keys 같은 말)을 쓰지 않고, 쉬운 이름과 화면에서 누를 순서로 안내한다.

Node가 필요한 명령(`node`, `pnpm`, `npx`, 훅이 도는 `git commit`·`git push`)은 매번 프로젝트 폴더에서 `source ~/.nvm/nvm.sh && nvm use >/dev/null &&`로 시작한다. Windows에서는 먼저 `nvm use <.nvmrc의 버전>`을 실행한다. 앱에 함께 들어 있는 Node는 쓰지 않는다. 네이티브 모듈을 불러오지 못해 서명 오류가 나며, 컴퓨터의 문제가 아니다.

0. **초기화** - 작업 시작시 local main은 origin main과 동일한 상태로 맞춘 뒤 브랜치를 만든다.
1. **문제 이해** — 현재 요청, 확정 기획을 읽는다. `product-context`와 `Superpowers`를 사용할 수 있으면 요구와 완료 조건을 정리한다. 결과를 사용자 행동과 눈에 보이는 변화로 표현한다.
2. **설계** — 저장한 `design-system/<name>/preview/`와 페르소나를 따른다. 화면은 `ui-ux-pro-max`, `frontend-design`, shadcn 스킬을 사용하고, React 구성은 `composition-patterns`를 참고한다. FSD 위치를 정한 뒤 `pnpm architecture`를 실행한다. 루트 `app/`에는 라우트 파일만 두고 화면은 `src/pages`에서 다시 내보낸다. 루트 `pages/`는 비워 둔다. SOLID 5원칙(단일 책임, 개방-폐쇄, 리스코프 치환, 인터페이스 분리, 의존 역전)에 기반한 코드 설계를 한다.
3. **구현** — `Ponytail`과 `Superpowers`를 사용해 필요한 만큼만 구현한다. 기존 코드와 설치된 의존성을 먼저 읽는다. Next.js 코드는 `node_modules/next/dist/docs/`의 해당 안내를 읽고 작성한다.
   - 서버 컴포넌트를 기본으로 하고 `"use client"`는 누르기·입력처럼 브라우저가 필요한 부분에만 둔다.
   - 검색과 공유로 읽는 내용은 서버에서 읽어 화면에 담는다. 브라우저 요청은 사용자의 조작 뒤에 바뀌는 내용에만 쓴다.
   - 비밀 키는 Next.js 서버와 호스팅 환경 변수에 두지 않는다. 비밀 키가 필요한 일은 Supabase Edge Functions에 둔다. Next.js 서버는 공개 키와 RLS 범위에서만 Supabase를 부른다.
   - 공개 페이지마다 제목과 설명(`metadata`)을 넣고 `app/sitemap.ts`에 주소를 추가한다.
     인증·개인정보·비밀값을 다룰 때는 `security-baseline`과 `insecure-defaults`를 사용한다. 커밋은 시맨틱 커밋을 사용한다.
4. **리뷰** — 변경 내용을 직접 읽고 코드 품질은 `code-review-and-quality`, 보안 영향은 `differential-review`와 `security-and-hardening`으로 검토한다. 성능에 영향을 주는 변경은 `next-performance`와 `next-bundle-optimizer`, 의존성 변경은 `supply-chain-risk-auditor`, 보안 경계 변경은 `insecure-defaults`를 사용한다.
5. **검증**
   - 먼저 `pnpm verify`를 실행한다. 이 명령은 타입 검사, 정적 검사, 테스트와 빌드를 실행한다.
   - 기능이나 주요 화면을 바꾼 경우 검사가 통과한 뒤와 사용자 리뷰 전에 `pnpm dev`로 개발 서버를 시작하고 `next-dev-loop`로 확인한다. `agent-browser`는 프로젝트에 설치돼 있으니 `pnpm exec agent-browser`로 실행한다(처음 한 번, 그리고 브라우저가 오래됐다는 경고가 나올 때 `pnpm exec agent-browser install`). 승인된 사용자 흐름을 데스크톱(1280×800)과 휴대폰(390×844) 화면에서 실행하고 콘솔 오류와 요청 실패를 확인한다.
   - `pnpm e2e`는 빌드한 결과물을 Playwright Test로 확인한다. 바뀐 흐름에 테스트가 없으면 요청한 동작에 맞춰 테스트를 추가한다. 시작 확인 테스트만 통과한 결과는 흐름 검증으로 보지 않는다. 접근성은 `@axe-core/playwright`로 확인한다.
   - 공개 페이지를 바꾸면 Chrome DevTools MCP의 Lighthouse 검사로 검색·접근성 점수를 확인한다. 첫 화면이나 화면 이동이 느리면 `next-cache-components-optimizer`, `next-partial-prefetching-optimizer`를 사용한다. 확인이 끝나도 개발 서버는 끄지 않는다. 사용자가 화면을 볼 수 있게 켠 채 두고, 이 프로젝트의 것이 이미 켜져 있으면 그대로 쓴다.
   - 필요한 MCP가 없으면 AI가 연결한 뒤 사용한다. Supabase MCP와 ego lite는 해당 연결이 있고 작업에 필요할 때만 사용한다.
6. **제출** — `git diff --check`와 `git status --short`를 실행한다. 출시 작업이면 `release-readiness`를 사용한다. PR과 CI는 AI가 확인하고 처리한다. 사용자에게는 실행 중인 프로그램에서 확인할 화면과 행동을 안내한다. CI가 성공하면 병합하고 실패하면 원인을 수정해 PR을 갱신한다.

스킬과 MCP는 프로젝트에 실제 포함되거나 연결된 항목만 사용한다. 필요한 도구가 없으면 지침에 지정된 도구를 AI가 설치·연결해 실행한다. 다른 도구나 방법으로 대체하지 않는다. 스크립트는 읽고 끝내지 말고 AI가 직접 실행해 결과를 확인한다. 사용자 동작이 꼭 필요한 경우는 로그인, 권한 허용, 계정·대상 선택, 비용 승인, 실제 기기 조작처럼 AI가 대신할 수 없는 일로 제한한다. 이때 현재 화면에서 보이는 앱·페이지·메뉴·버튼 이름을 확인하고, 사용자가 할 조작을 한 번에 하나씩 정확한 순서로 안내한다. 사용자가 조작을 마치면 결과를 다시 확인하고 남은 일을 이어서 처리한다. 확인은 비용, 데이터 삭제처럼 되돌리기 어려운 일, 제품의 모습과 동작에 대해서만 받는다. 기술 선택이나 동의 말고는 길이 없는 일은 묻지 않고 처리한다.

dependabot이 만든 PR과 `Security` 검사 실패는 작업을 막지 않는다. 작업 중에는 확인하거나 병합하지 않고, 사용자가 보안 업데이트를 요청하면 따로 처리한다.

PR 생성·CI 확인·병합은 `gh`로 한다. Codex와 샌드박스를 켠 Claude Code에서는 처음부터 샌드박스 밖에서 실행한다. 브라우저로 GitHub 승인을 요청하거나 `gh auth login`을 직접 실행하지 않는다. 샌드박스 밖의 `gh auth status`가 로그인되지 않았다고 할 때만 `create-project`의 `SETUP.md` P2로 로그인을 요청한다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
