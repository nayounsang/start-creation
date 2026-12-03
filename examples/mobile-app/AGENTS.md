# 작업 흐름

기획에서 확정한 사용자, 페르소나, 기능, `design_path`를 기준으로 작업한다. 예제에서 제품 요구를 추측하지 않는다.

사용자에게 보이는 글과 설명은 기획의 페르소나와 언어를 따른다. ASD-STE100 방식처럼 짧고 분명하게 쓴다. 개발·IT 용어 대신 사용자의 행동, 화면의 선택, 결과를 설명한다. 전문 용어가 꼭 필요하면 쉬운 말로 바로 설명한다.

명령, 설치, 기술 확인은 AI가 실행한다. 사용자에게 코드·로그·명령·검사 결과를 확인해 달라고 하지 않는다. 정해진 도구가 없으면 AI가 그 도구를 설치하거나 연결한다. 다른 도구로 바꾸지 않는다. 사용자가 확인하는 것은 실행 중인 앱의 화면과 흐름이다.

1. **문제 이해** — 요청, 관련 티켓, `docs/agent/product.md`를 읽는다. `product-context`와 `Superpowers`로 요구와 완료 조건을 정리한다. 결과는 사용자 행동과 화면에서 보이는 변화로 표현한다.
2. **설계** — 승인된 `design_path`와 페르소나를 따른다. 화면에는 `expo-design-system`, `expo-native-ui`, `frontend-design`, `ui-ux-pro-max`를 적용한다. Expo·라우팅은 `expo-overview`, `expo-project-structure`, `expo-router`를 읽고, 동작은 `vercel-react-native-skills`와 `expo-animation`을 참고한다. FSD 위치는 Steiger로 확인한다. 코드는 SOLID 5원칙을 따른다.
3. **구현** — `Ponytail`과 `Superpowers`를 사용해 필요한 만큼만 만든다. Expo API는 현재 SDK의 공식 문서를 확인한다. React Compiler를 추가하지 않는다. 로그인·개인정보·비밀값에는 `security-baseline`, `insecure-defaults`를 적용한다.
4. **리뷰** — 변경 코드를 읽는다. `code-review-and-quality`, `differential-review`, `security-and-hardening`을 적용한다. 성능 변경에는 `performance-optimization`, 의존성 변경에는 `supply-chain-risk-auditor`를 적용한다.
5. **검증** — `pnpm verify`와 `pnpm doctor`를 실행한다. `jest-expo`와 React Native Testing Library로 필요한 동작을 확인한다. React Native Reusables 컴포넌트를 추가하거나 바꾸면 `pnpm ui:doctor`도 실행한다. 실제 앱 흐름은 Maestro로 실행한다. 실패하면 AI가 원인을 고치고 다시 실행한다.
6. **제출** — AI가 변경을 정리하고 가능한 저장소 제출·자동 검사 흐름을 처리한다. 출시 작업에는 `release-readiness`를 적용한다. 사용자는 실행 중인 앱에서 확인할 화면과 행동만 안내받는다.

스킬과 연결 도구는 설치된 항목만 사용한다. 필요한 MCP가 없으면 AI가 연결한 뒤 사용한다. 스크립트는 읽기만 하지 말고 AI가 직접 실행한다. 사용자가 해야 할 일은 로그인, 권한 허용, 계정·대상 선택, 비용 승인, 실제 기기 조작처럼 AI가 대신할 수 없는 일로 제한한다. 이때 현재 화면의 앱·페이지·메뉴·버튼 이름을 확인하고 정확한 순서로 안내한다. 사용자가 마치면 결과를 다시 확인하고 남은 일을 처리한다.
