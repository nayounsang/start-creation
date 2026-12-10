# 작업 흐름

확정 기획의 사용자, 페르소나, 기능과 승인된 `design_path`를 따른다. 예제에서 제품 요구를 추측하지 않는다.

사용자에게 보이는 설명은 기획의 언어를 따른다. ASD-STE100 방식처럼 짧고 분명하게 쓴다. 기술 용어 대신 사용자가 하는 행동과 결과를 설명하고, 꼭 필요한 용어는 쉬운 말로 바로 풀어 쓴다.

명령, 설치, 기술 확인은 AI가 실행한다. 사용자에게 코드·로그·명령·검사 결과를 확인해 달라고 하지 않는다. 정한 도구가 없으면 AI가 설치하거나 연결한다. 사용자가 확인하는 것은 실행 중인 프로그램의 화면과 흐름이다.

Node가 필요한 명령(`node`, `pnpm`, `npx`, 훅이 도는 `git commit`·`git push`)은 매번 프로젝트 폴더에서 `source ~/.nvm/nvm.sh && nvm use >/dev/null &&`로 시작한다. Windows에서는 먼저 `nvm use <.nvmrc의 버전>`을 실행한다. 앱에 함께 들어 있는 Node는 쓰지 않는다. 네이티브 모듈을 불러오지 못해 서명 오류가 나며, 컴퓨터의 문제가 아니다.

1. **문제 이해** — 요청, 티켓, `docs/agent/product.md`, 필요한 경우 `docs/agent/backend.md`를 읽는다. `product-context`와 `Superpowers`로 사용자 행동과 완료 조건을 정리한다.
2. **설계** — `backend-conventions`와 NestJS·Turborepo 공식 문서를 참고한다. Supabase로 처리할 수 없는 확인된 요구가 있는지 먼저 판단한다. 계약은 `packages/contracts`에 둔다. SOLID 5원칙에 따라 설계한다.
3. **구현** — `Ponytail`과 `Superpowers`를 적용한다. 입력·환경 변수·토큰·서비스 응답은 Zod로 확인한다. 인증은 기본 차단하고 공개 경로만 표시한다. 비밀값·개인정보에는 `security-baseline`과 `insecure-defaults`를 적용한다.
4. **리뷰** — 변경 코드를 읽는다. `code-review-and-quality`, `differential-review`, `security-and-hardening`으로 데이터와 권한 경계를 확인한다. 의존성 변경에는 `supply-chain-risk-auditor`를 적용한다.
5. **검증** — Betterleaks 1.10.1을 공식 릴리스 체크섬으로 확인한 뒤 `turbo run verify`를 실행한다. `@nestjs/testing`과 Supertest로 API 동작을 확인하고, 서버를 직접 실행해 정상·오류·미인증 요청을 보낸다. 실패는 AI가 고치고 다시 확인한다.
6. **제출** — AI가 변경과 검사 결과를 확인하고 저장소 제출 흐름을 처리한다. 출시 작업에는 `release-readiness`를 적용한다. 사용자에게는 실행 중인 프로그램에서 할 수 있는 일과 결과를 쉬운 말로 알린다.

기획 응답으로 제품 문서와 기능 티켓을 만든 뒤 `PROJECT_CONTENTS.md`를 삭제한다. 폴더 구조와 도구가 검사하는 내용을 별도 문서로 반복하지 않는다. 사용자가 해야 할 일은 로그인, 권한 허용, 계정 선택, 비용 승인처럼 AI가 대신할 수 없는 일로 제한하고, 현재 화면에서 누를 항목을 정확한 순서로 안내한다. 확인은 비용, 데이터 삭제처럼 되돌리기 어려운 일, 제품의 모습과 동작에 대해서만 받는다. 기술 선택이나 동의 말고는 길이 없는 일은 묻지 않고 처리한다.

dependabot이 만든 PR과 `Security` 검사 실패는 작업을 막지 않는다. 작업 중에는 확인하거나 병합하지 않고, 사용자가 보안 업데이트를 요청하면 따로 처리한다.

PR 생성·CI 확인·병합은 `gh`로 한다. Codex와 샌드박스를 켠 Claude Code에서는 처음부터 샌드박스 밖에서 실행한다. 브라우저로 GitHub 승인을 요청하거나 `gh auth login`을 직접 실행하지 않는다. 샌드박스 밖의 `gh auth status`가 로그인되지 않았다고 할 때만 `create-project`의 `SETUP.md` P2로 로그인을 요청한다.
