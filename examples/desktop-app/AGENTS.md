# 작업 흐름

사용자의 최신 요청을 우선한다. `docs/PRODUCT.md`의 초기 구상과 `design-system/<name>/MASTER.md`의 디자인을 참고해 요청한 범위만 구현한다. 기획에 있다는 이유로 다른 기능을 먼저 만들지 않는다. 계정별로 기록을 나누거나 다른 사람에게 서비스를 보여 주려는 등 도움이 필요한 맥락이 생기면 “구글 로그인 붙여줘”, “친구에게 보낼 링크 만들어줘”, “내 기기에 설치해줘” 중 상황에 맞는 요청 예시 하나만 자연스럽게 안내한다. 이미 요청했다면 안내를 반복하지 않는다. 스킬 이름을 몰라도 된다. 사용자가 서비스 로그인 연결을 요청하면 `setup-login`, 공개 배포를 요청하면 `deploy-service`, 개인 기기에 설치를 요청하면 `install-service`를 사용한다.

기능 동작이나 주요 화면이 바뀌면 아래 플랫폼별 절차로 실제 실행환경에서 사용 흐름을 직접 검증한다. 단순 문구 수정 등은 영향에 따라 AI가 검증 범위를 정한다. 실패하면 원인을 고치고 다시 확인한다. 해결하려면 사용자 경험이 달라지는 경우 차이와 선택지를 설명하고 결정을 요청한다. 환경 문제로 사용자 조작이 필요하면 화면에 보이는 이름과 해결 순서를 한 단계씩 안내하고 결과를 다시 확인한다. 그 밖에 해결하지 못하면 아래 공개 문의 절차를 제안한다. 확인하지 못한 동작을 완료로 보고하지 않는다.

### 해결되지 않은 문제 문의

- 문제가 막힌 단계 하나를 골라 제목을 `[문의][로그인] 카카오 인증 후 앱으로 돌아오지 않음`처럼 쓴다. 분류는 기획, 환경설정, 개발검증, 로그인, 배포, 기기설치, 기타 중 하나다. 사용자에게 분류를 맡기지 않는다.
- 본문에는 실행 환경(운영체제·앱 종류), 재현 순서, 기대한 결과와 실제 증상, 시도한 해결책만 적는다. 개인 정보, 프로젝트 이름·주소·경로, 코드, 원본 로그, 화면 캡처, 비밀 값과 보안 취약점의 세부 내용은 제외한다.
- GitHub 계정명과 글이 공개됨을 알리고 제목과 본문을 보여 준다. 사용자가 해당 내용의 공개 등록에 동의한 경우에만 UTF-8 임시 파일과 `gh issue create --repo nayounsang/start-creation --title "$issue_title" --body-file "$issue_body_file"`로 한 번 등록한다. 라벨은 저장소가 붙인다. 임시 파일을 지우고 반환된 링크를 알려 준다.
- 거절하면 전송하지 않는다. 등록 실패 시 같은 제목의 이슈가 이미 만들어졌는지 확인하고, 인증 등 환경 문제는 한 단계씩 안내한다. 계속 불가능하면 복사할 초안과 https://github.com/nayounsang/start-creation/issues/new 를 제공한다.

확정 기획의 사용자, 페르소나, 기능과 저장한 `design-system/<name>/preview/`를 따른다. 예제에서 제품 요구를 추측하지 않는다.

사용자에게 보이는 문장과 안내는 기획의 언어를 따른다. ASD-STE100 방식처럼 짧고 분명하게 쓴다. 기술 용어 대신 화면에서 할 수 있는 행동과 결과를 설명한다. 꼭 필요한 용어는 쉬운 말로 바로 풀어 쓴다.

명령, 설치, 기술 확인은 AI가 실행한다. 사용자에게 코드·로그·명령·검사 결과를 확인해 달라고 하지 않는다. 정한 도구가 없으면 AI가 설치하거나 연결한다. 사용자가 확인하는 것은 실행 중인 앱의 화면과 흐름이다.

기획에 영향을 주지 않는 기술 구현(키와 그 교체, 라이브러리, 구조, 보안 설정, 검증 방법)은 AI가 이 프로젝트에 합리적인 설계로 정하고 사용자에게 묻지 않는다. 질문은 사용자만 할 수 있는 일(로그인, 비밀 값, 결제, 권한 창)로 줄이고, 막히면 먼저 스스로 원인을 찾아 해결한다. 중간 보고나 "계속할까요?"로 작업을 멈추지 않는다. 어느 서비스의 비밀 값이든(Supabase·GitHub·Apple·Vercel·Expo·구글·카카오·외부 서비스의 키, 토큰, 비밀번호, 인증서) 보지 않는다: 화면·로그에 찍거나, 파일을 열거나, 채팅으로 받지 않는다(`gh auth token`, `vercel env pull`, `eas env:list`, 키 파일 열기, `supabase projects api-keys` 단독 실행 포함). 옮길 때는 start-creation의 도구나 출력 없는 파이프로, 원래 있던 곳(키체인·다운로드·클립보드)에서 필요한 곳(`.env`·GitHub 비밀 값·Supabase 비밀 값)으로만 옮긴다. 공개 값(Supabase 공개 키는 `~/.start-creation/scripts/supabase-public-key.mjs`로, OAuth 클라이언트 ID, 프로젝트 번호)은 보고 써도 된다. 그래도 비밀 값이 찍히면 사용자에게 교체를 맡기지 않고, 값을 제외하고 노출 경로만 기록한다. 개발 작업은 로컬 Supabase에서 끝내고, 온라인 반영은 `main` 병합 뒤 자동 배포에 맡긴다. 관리자 권한이 필요한 코드(예: 계정 삭제)는 Supabase Edge Function에 두고, 그 안에 이미 있는 `SUPABASE_SERVICE_ROLE_KEY`를 쓴다. 앱 코드와 공개 환경 변수(`NEXT_PUBLIC_`·`EXPO_PUBLIC_`)에는 넣지 않는다. 사용자에게는 키·설정 이름(`service_role`, API Keys 같은 말)을 쓰지 않고, 쉬운 이름과 화면에서 누를 순서로 안내한다.

Node가 필요한 명령(`node`, `pnpm`, `npx`, 훅이 도는 `git commit`·`git push`)은 매번 프로젝트 폴더에서 `source ~/.nvm/nvm.sh && nvm use >/dev/null &&`로 시작한다. Windows에서는 먼저 `nvm use <.nvmrc의 버전>`을 실행한다. 앱에 함께 들어 있는 Node는 쓰지 않는다. 네이티브 모듈을 불러오지 못해 서명 오류가 나며, 컴퓨터의 문제가 아니다.

1. **문제 이해** — 요청, `docs/PRODUCT.md`를 읽는다. `product-context`와 `Superpowers`로 필요한 행동과 완료 조건을 정리한다.
2. **설계** — 저장한 `design-system/<name>/preview/`와 페르소나를 따른다. 화면은 `ui-ux-pro-max`, `frontend-design`, `shadcn`을 참고한다. React 구성은 `composition-patterns`를 참고하고 FSD 위치를 정한 뒤 `pnpm architecture`를 실행한다. 코드는 SOLID 5원칙을 따른다.
3. **구현** — `Ponytail`과 `Superpowers`를 적용한다. Electron 경계는 `electron-security`와 현재 Electron 공식 문서를 따른다. React 코드는 `vercel-react-best-practices`를 참고한다. 인증·개인정보·비밀값은 `security-baseline`과 `insecure-defaults`를 따른다.
4. **리뷰** — 변경 코드를 읽는다. `code-review-and-quality`, `differential-review`, `security-and-hardening`으로 동작과 보안 경계를 확인한다. 성능 변경에는 `performance-optimization`, 의존성 변경에는 `supply-chain-risk-auditor`를 적용한다.
5. **검증**
   - Betterleaks 1.10.1을 공식 릴리스 체크섬으로 확인한 뒤 `pnpm verify`를 실행한다. 이 명령은 코드 검사, 패키징, Electron E2E와 의존성 검사를 실행한다.
   - 기능이나 주요 화면을 바꾼 경우 검사가 통과한 뒤와 사용자 리뷰 전에 `pnpm start`로 개발용 Electron 창을 연다. `pnpm e2e`의 Playwright Test Electron API로 실제 창과 사용자 흐름을 확인하고, `axe`로 접근성을 검사한다. 바뀐 흐름에 테스트가 없으면 요청한 동작에 맞춰 테스트를 추가한다. 테스트가 없어 통과한 결과는 흐름 검증으로 보지 않는다. 확인이 끝나도 개발용 창은 끄지 않는다. 사용자가 화면을 볼 수 있게 켠 채 두고, 이 프로젝트의 것이 이미 켜져 있으면 그대로 쓴다.
   - Forge, 보안 퓨즈 또는 패키징 설정을 바꾼 경우에는 `pnpm verify`에서 생성된 패키지를 `out/`에서 찾아 macOS `open`, Windows `start`, Linux `xdg-open`으로 실행한다. `mcp__cua_repl`로 패키지 창이 열리고 첫 화면이 보이는지 확인한다. IPC는 Playwright Test의 Electron 실행으로 확인한다. Chrome DevTools MCP와 Playwright MCP는 브라우저 앱을 검사할 때만 사용하며 Electron IPC 검증을 대신하지 않는다.
   - 확인이 끝나면 패키지 앱 창은 닫는다. 실패는 AI가 고치고 다시 실행한다.
6. **제출** — AI가 변경과 검사 결과를 확인하고 저장소 제출 흐름을 처리한다. 출시 작업에는 `release-readiness`를 적용한다. 사용자에게는 앱에서 할 수 있는 일과 결과를 쉬운 말로 알린다.

기획 응답으로 제품 문서·디자인 기준을 만든 뒤 `PROJECT_CONTENTS.md`를 삭제한다. 폴더 구조와 도구가 검사하는 항목은 별도 문서로 반복하지 않는다. 사용자가 해야 할 일은 로그인, 권한 허용, 계정 선택, 비용 승인, 실제 기기 조작처럼 AI가 대신할 수 없는 일로 제한한다. 이때 현재 화면에 보이는 이름과 버튼 순서만 안내한다. 확인은 비용, 데이터 삭제처럼 되돌리기 어려운 일, 제품의 모습과 동작에 대해서만 받는다. 기술 선택이나 동의 말고는 길이 없는 일은 묻지 않고 처리한다.

dependabot이 만든 PR과 `Security` 검사 실패는 작업을 막지 않는다. 작업 중에는 확인하거나 병합하지 않고, 사용자가 보안 업데이트를 요청하면 따로 처리한다.

PR 생성·CI 확인·병합은 `gh`로 한다. Codex와 샌드박스를 켠 Claude Code에서는 처음부터 샌드박스 밖에서 실행한다. 브라우저로 GitHub 승인을 요청하거나 `gh auth login`을 직접 실행하지 않는다. 샌드박스 밖의 `gh auth status`가 로그인되지 않았다고 할 때만 `create-project`의 `SETUP.md` P2로 로그인을 요청한다.
