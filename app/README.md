# 서비스 기획

Codex 또는 Claude Code Desktop에서 `start-creation` 스킬을 실행해 사용자와 대화하며 서비스 기획을 정리하는 MCP 앱입니다. 대상, 문제와 핵심 기능, 이름과 형태, 무드보드, 화면 요소를 단계별로 입력하고 마지막에 하나의 기획안으로 확인합니다. 화면은 React와 TypeScript로 만들었고, Vite가 대화 카드용 단일 HTML을 빌드합니다.

## 개발 워크플로우

명령은 모두 이 `app/` 디렉터리에서 실행합니다. Node.js 26 LTS(26.14.0 이상)를 사용합니다. `.nvmrc`에 권장 버전이 지정되어 있습니다.

```sh
nvm install
nvm use
npm ci
npm run dev
```

개발 미리보기는 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)에서 확인합니다. 미리보기는 단계별 예시 데이터를 사용하며 답변을 저장하지 않습니다. 소스 수정은 미리보기를 새로고침해 확인합니다. `/setup/`에서는 `skills/create-project/SETUP.md`의, `/desktop/`에서는 `skills/start-creation/DESKTOP.md`의 안내 메시지를 마크다운으로 렌더링해 보여주며, 파일을 저장하면 자동으로 새로고침됩니다.

변경 사항을 확인할 때는 다음 명령을 사용합니다.

```sh
npm run typecheck
npm test
npm run build
```

`npm test`는 빌드 후 MCP 응답 저장, 브라우저 제출, 시안 빌드 흐름을 확인합니다. `npm run build`는 TypeScript 검사와 서버·도구 컴파일, 클라이언트 단일 HTML 생성을 수행합니다. 결과는 `dist/`에 생성되므로 직접 수정하지 않습니다.

실제 MCP 흐름을 확인하려면 먼저 `npm run build`를 실행하고 아래 [서버 등록](#서버-등록)을 마친 뒤 앱을 재시작합니다. MCP 서버는 `dist/server/server.js`에서 시작하며, 기획 세션과 첨부 파일은 기본적으로 `~/Desktop/start-creation/.sessions/`에 저장됩니다.

## 서버 등록

등록 방법은 루트의 [INSTALL.md](../INSTALL.md)를 따릅니다. 이 저장소를 직접 수정하며 개발할 때는 `~/.start-creation` 대신 작업 사본을 쓰므로, INSTALL.md 3단계의 `SERVER`를 작업 사본의 `app/dist/server/server.js`로 바꿔 등록합니다. 서버 코드(`src/server/`)를 바꾸면 앱을 재시작하고, 화면(`src/client/`)만 바꿨다면 `npm run build` 후 새 세션을 시작합니다.

## 코드 구조

- `src/client/`: React 앱, 단계별 화면, 입력 컴포넌트, 상태와 스타일
- `src/server/`: MCP 도구, 브라우저 제출 처리, 세션 저장
- `src/dev/`: 로컬 화면 미리보기 서버
- `src/scripts/`: 앱과 사용자 시안 빌드 스크립트
- `src/tests/`: MCP 및 미리보기 흐름 테스트
- `design-example/`: 화면 요소 미리보기 예시. `ticket/a`·`b`·`c`는 기능별 시안 카드의 한 화면짜리 예시
- `tsconfig/`: 앱, 서버, 도구별 TypeScript 설정과 Vite 설정

화면 요소 단계에서 `prepare_design`이 세션별 작업 폴더와 빌드 명령을 제공합니다. `Preview.tsx`와 `preview.css`로 시안을 만든 뒤 안내된 명령으로 빌드하면, 사용자가 확인하고 선택한 시안이 기획 세션에 저장됩니다.
