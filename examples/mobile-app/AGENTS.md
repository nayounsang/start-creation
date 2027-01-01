# 작업 흐름

사용자의 최신 요청을 우선한다. `docs/PRODUCT.md`의 초기 구상과 `design-system/<name>/MASTER.md`의 디자인을 참고해 요청한 범위만 구현한다. 기획에 있다는 이유로 다른 기능을 먼저 만들지 않는다. 사용자가 서비스 로그인 연결을 요청하면 `setup-login`, 공개 배포를 요청하면 `deploy-service`, 개인 기기에 설치를 요청하면 `install-service`를 사용한다.

기능 동작이나 주요 화면이 바뀌면 아래 플랫폼별 절차로 실제 실행환경에서 사용 흐름을 직접 검증한다. 단순 문구 수정 등은 영향에 따라 AI가 검증 범위를 정한다. 실패하면 원인을 고치고 다시 확인한다. 해결하려면 사용자 경험이 달라지는 경우 차이와 선택지를 설명하고 결정을 요청한다. 환경 문제로 사용자 조작이 필요하면 화면에 보이는 이름과 해결 순서를 한 단계씩 안내하고 결과를 다시 확인한다. 그 밖에 해결하지 못하면 start-creation 제작자(nayounsang722@gmail.com)에게 문의하도록 안내하고 증상, 재현 순서, 시도한 조치를 민감정보 없이 복사할 수 있게 정리한다. 확인하지 못한 동작을 완료로 보고하지 않는다.

기획에서 확정한 사용자, 페르소나, 기능, `design_path`를 기준으로 작업한다. 예제에서 제품 요구를 추측하지 않는다.

사용자에게 보이는 글과 설명은 기획의 페르소나와 언어를 따른다. ASD-STE100 방식처럼 짧고 분명하게 쓴다. 개발·IT 용어 대신 사용자의 행동, 화면의 선택, 결과를 설명한다. 전문 용어가 꼭 필요하면 쉬운 말로 바로 설명한다.

명령, 설치, 기술 확인은 AI가 실행한다. 사용자에게 코드·로그·명령·검사 결과를 확인해 달라고 하지 않는다. 정해진 도구가 없으면 AI가 그 도구를 설치하거나 연결한다. 다른 도구로 바꾸지 않는다. 사용자가 확인하는 것은 실행 중인 앱의 화면과 흐름이다.

기획에 영향을 주지 않는 기술 구현(키와 그 교체, 라이브러리, 구조, 보안 설정, 검증 방법)은 AI가 이 프로젝트에 합리적인 설계로 정하고 사용자에게 묻지 않는다. 질문은 사용자만 할 수 있는 일(로그인, 비밀 값, 결제, 권한 창)로 줄이고, 막히면 먼저 스스로 원인을 찾아 해결한다. 중간 보고나 "계속할까요?"로 작업을 멈추지 않는다. 어느 서비스의 비밀 값이든(Supabase·GitHub·Apple·Vercel·Expo·구글·카카오·외부 서비스의 키, 토큰, 비밀번호, 인증서) 보지 않는다: 화면·로그에 찍거나, 파일을 열거나, 채팅으로 받지 않는다(`gh auth token`, `vercel env pull`, `eas env:list`, 키 파일 열기, `supabase projects api-keys` 단독 실행 포함). 옮길 때는 start-creation의 도구나 출력 없는 파이프로, 원래 있던 곳(키체인·다운로드·클립보드)에서 필요한 곳(`.env`·GitHub 비밀 값·Supabase 비밀 값)으로만 옮긴다. 공개 값(Supabase 공개 키는 `~/.start-creation/scripts/supabase-public-key.mjs`로, OAuth 클라이언트 ID, 프로젝트 번호)은 보고 써도 된다. 그래도 비밀 값이 찍히면 사용자에게 교체를 맡기지 않고, 값을 제외하고 노출 경로만 기록한다. 개발 작업은 로컬 Supabase에서 끝내고, 온라인 반영은 `main` 병합 뒤 자동 배포에 맡긴다. 관리자 권한이 필요한 코드(예: 계정 삭제)는 Supabase Edge Function에 두고, 그 안에 이미 있는 `SUPABASE_SERVICE_ROLE_KEY`를 쓴다. 앱 코드와 공개 환경 변수(`NEXT_PUBLIC_`·`EXPO_PUBLIC_`)에는 넣지 않는다. 사용자에게는 키·설정 이름(`service_role`, API Keys 같은 말)을 쓰지 않고, 쉬운 이름과 화면에서 누를 순서로 안내한다.

Node가 필요한 명령(`node`, `pnpm`, `npx`, 훅이 도는 `git commit`·`git push`)은 매번 프로젝트 폴더에서 `source ~/.nvm/nvm.sh && nvm use >/dev/null &&`로 시작한다. Windows에서는 먼저 `nvm use <.nvmrc의 버전>`을 실행한다. 앱에 함께 들어 있는 Node는 쓰지 않는다. 네이티브 모듈을 불러오지 못해 서명 오류가 나며, 컴퓨터의 문제가 아니다.

1. **문제 이해** — 요청, `docs/PRODUCT.md`를 읽는다. `product-context`와 `Superpowers`로 요구와 완료 조건을 정리한다. 결과는 사용자 행동과 화면에서 보이는 변화로 표현한다.
2. **설계** — 저장한 `design-system/<name>/preview/`와 페르소나를 따른다. 화면에는 `expo-design-system`, `expo-native-ui`, `frontend-design`, `ui-ux-pro-max`를 적용한다. Expo·라우팅은 `expo-overview`, `expo-project-structure`, `expo-router`를 읽고, 동작은 `vercel-react-native-skills`와 `expo-animation`을 참고한다. FSD 위치는 Steiger로 확인한다. 코드는 SOLID 5원칙을 따른다.
3. **구현** — `Ponytail`과 `Superpowers`를 사용해 필요한 만큼만 만든다. Expo API는 현재 SDK의 공식 문서를 확인한다. React Compiler를 추가하지 않는다. 로그인·개인정보·비밀값에는 `security-baseline`, `insecure-defaults`를 적용한다.
4. **리뷰** — 변경 코드를 읽는다. `code-review-and-quality`, `differential-review`, `security-and-hardening`을 적용한다. 성능 변경에는 `performance-optimization`, 의존성 변경에는 `supply-chain-risk-auditor`를 적용한다.
5. **검증**
   - 먼저 `pnpm verify`를 실행한다. 이 명령은 코드 검사, Expo Doctor와 iOS·Android·Web 번들 생성을 실행한다. React Native Reusables 컴포넌트를 추가하거나 바꾸면 `pnpm ui:doctor`도 실행한다.
   - 기능이나 주요 화면을 바꾼 경우 검사가 통과한 뒤와 사용자 리뷰 전에 실제 가상 기기에서 앱을 연다. iOS는 `pnpm ios`, Android는 `pnpm android`를 실행한다. Expo CLI가 시뮬레이터나 에뮬레이터를 켜고 앱을 연다. 두 플랫폼을 지원하는 화면 변경은 iOS와 Android에서 모두 확인하고, 한 플랫폼만 바뀌면 해당 기기만 켠다. Windows에서는 iOS 화면 확인을 생략하고 Android만 확인한다. iOS는 `pnpm verify`의 번들 생성까지만 확인한다. 이 사실은 프로젝트를 만들 때 한 번 알렸으므로 작업마다 다시 말하지 않는다. 가상 기기나 Maestro CLI가 없으면 AI가 설치·설정한다. 사용자는 실제 기기 권한이 필요할 때만 안내한다.
   - Metro가 실행 중인 동안 Maestro CLI(`maestro test <flow.yaml>`)로 요청한 사용자 흐름과 화면 결과를 확인한다. 필요한 흐름 파일이 없으면 요청한 동작만 테스트로 만든다. 초기 시작 화면은 앱이 열리고 첫 화면이 보이는지 확인한다. Web 번들 검사는 네이티브 기기 실행을 대신하지 않는다.
   - Expo Go에 없는 네이티브 모듈이나 네이티브 설정을 바꾼 경우에는 `pnpm exec expo run:ios` 또는 `pnpm exec expo run:android`로 개발 앱을 빌드해 연 뒤 Maestro를 실행한다. 확인이 끝나도 Metro와 가상 기기는 끄지 않는다. 사용자가 화면을 볼 수 있게 켠 채 두고, 이 프로젝트의 것이 이미 켜져 있으면 그대로 쓴다. 필요한 권한이나 실제 기기 조작만 사용자에게 요청한다. 실패하면 AI가 원인을 고치고 다시 실행한다.
6. **제출** — AI가 변경을 정리하고 가능한 저장소 제출·자동 검사 흐름을 처리한다. 출시 작업에는 `release-readiness`를 적용한다. 사용자는 실행 중인 앱에서 확인할 화면과 행동만 안내받는다.

스킬과 연결 도구는 설치된 항목만 사용한다. 필요한 MCP가 없으면 AI가 연결한 뒤 사용한다. 스크립트는 읽기만 하지 말고 AI가 직접 실행한다. 사용자가 해야 할 일은 로그인, 권한 허용, 계정·대상 선택, 비용 승인, 실제 기기 조작처럼 AI가 대신할 수 없는 일로 제한한다. 이때 현재 화면의 앱·페이지·메뉴·버튼 이름을 확인하고 정확한 순서로 안내한다. 사용자가 마치면 결과를 다시 확인하고 남은 일을 처리한다. 확인은 비용, 데이터 삭제처럼 되돌리기 어려운 일, 제품의 모습과 동작에 대해서만 받는다. 기술 선택이나 동의 말고는 길이 없는 일은 묻지 않고 처리한다.

dependabot이 만든 PR과 `Security` 검사 실패는 작업을 막지 않는다. 작업 중에는 확인하거나 병합하지 않고, 사용자가 보안 업데이트를 요청하면 따로 처리한다.

PR 생성·CI 확인·병합은 `gh`로 한다. Codex와 샌드박스를 켠 Claude Code에서는 처음부터 샌드박스 밖에서 실행한다. 브라우저로 GitHub 승인을 요청하거나 `gh auth login`을 직접 실행하지 않는다. 샌드박스 밖의 `gh auth status`가 로그인되지 않았다고 할 때만 `create-project`의 `SETUP.md` P2로 로그인을 요청한다.
