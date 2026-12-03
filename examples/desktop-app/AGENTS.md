# 작업 흐름

확정 기획의 사용자, 페르소나, 기능과 승인된 `design_path`를 따른다. 예제에서 제품 요구를 추측하지 않는다.

사용자에게 보이는 문장과 안내는 기획의 언어를 따른다. ASD-STE100 방식처럼 짧고 분명하게 쓴다. 기술 용어 대신 화면에서 할 수 있는 행동과 결과를 설명한다. 꼭 필요한 용어는 쉬운 말로 바로 풀어 쓴다.

명령, 설치, 기술 확인은 AI가 실행한다. 사용자에게 코드·로그·명령·검사 결과를 확인해 달라고 하지 않는다. 정한 도구가 없으면 AI가 설치하거나 연결한다. 사용자가 확인하는 것은 실행 중인 앱의 화면과 흐름이다.

1. **문제 이해** — 요청, 티켓, `docs/agent/product.md`를 읽는다. `product-context`와 `Superpowers`로 필요한 행동과 완료 조건을 정리한다.
2. **설계** — 승인된 `design_path`와 페르소나를 따른다. 화면은 `ui-ux-pro-max`, `frontend-design`, `shadcn`을 참고한다. React 구성은 `composition-patterns`를 참고하고 FSD 위치를 정한 뒤 `pnpm architecture`를 실행한다. 코드는 SOLID 5원칙을 따른다.
3. **구현** — `Ponytail`과 `Superpowers`를 적용한다. Electron 경계는 `electron-security`와 현재 Electron 공식 문서를 따른다. React 코드는 `vercel-react-best-practices`를 참고한다. 인증·개인정보·비밀값은 `security-baseline`과 `insecure-defaults`를 따른다.
4. **리뷰** — 변경 코드를 읽는다. `code-review-and-quality`, `differential-review`, `security-and-hardening`으로 동작과 보안 경계를 확인한다. 성능 변경에는 `performance-optimization`, 의존성 변경에는 `supply-chain-risk-auditor`를 적용한다.
5. **검증** — Betterleaks 1.10.1을 공식 릴리스 체크섬으로 확인한 뒤 `pnpm verify`를 실행한다. Playwright Test와 axe로 앱 화면·IPC 동작·접근성을 확인한다. 앱은 실제 실행하고, 패키지 앱도 연다. Playwright MCP와 Chrome DevTools MCP가 있으면 화면·요청·오류를 확인한다. 실패는 AI가 고치고 다시 실행한다.
6. **제출** — AI가 변경과 검사 결과를 확인하고 저장소 제출 흐름을 처리한다. 출시 작업에는 `release-readiness`를 적용한다. 사용자에게는 앱에서 할 수 있는 일과 결과를 쉬운 말로 알린다.

기획 응답으로 제품 문서·티켓·디자인 기준을 만든 뒤 `PROJECT_CONTENTS.md`를 삭제한다. 폴더 구조와 도구가 검사하는 항목은 별도 문서로 반복하지 않는다. 사용자가 해야 할 일은 로그인, 권한 허용, 계정 선택, 비용 승인, 실제 기기 조작처럼 AI가 대신할 수 없는 일로 제한한다. 이때 현재 화면에 보이는 이름과 버튼 순서만 안내한다.
