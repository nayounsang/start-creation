# 생성 프로젝트 문서

이 안내는 예제에서 새 프로젝트를 만들 때 한 번 사용한다. 확정 기획의 응답을 사용하고, 대화를 그대로 복사하거나 정하지 않은 내용을 만들지 않는다.

## `docs/agent/product.md`

기획에서 최종 승인한 사용자와 페르소나, 해결할 문제, 확정 기능, 자유 설명(적은 경우), 선택한 분위기와 화면 요소 의견, 프로젝트 이름과 형태, 승인된 `design_path`, 최종 요약을 기록한다. 사용자가 고친 답변은 승인된 표현으로 남긴다. 공개 운영자 정보는 필요한 경우에만 `docs/legal/operator.md`에 기록한다.

## `tickets/`

형식, 쪼개기, 의존(`depends_on`), 완료 기준은 `~/.start-creation/docs/PROJECT_CREATION.md`의 "작업 티켓"을 따른다. 확정 기능을 사용자 행동 단위로 나누고, 기획에서 정하지 않은 기능을 더하지 않는다. 어떻게 나눴는지는 사용자에게 한 줄로 알린다. 티켓은 `work-ticket` 스킬이 처리한다.

## 다른 문서

- 승인된 `design_path`에서 `design-system/{project}/MASTER.md`를 만든다.
- 필요한 제품에서만 `docs/agent/backend.md`, `docs/agent/costs.md`, `docs/legal/data-inventory.md`를 만든다.
- 폴더 설명이나 도구가 검사하는 내용을 문서로 복제하지 않는다. `pnpm architecture`와 `pnpm verify`를 실행한다.

문서와 티켓을 만든 뒤 검토를 마치면, 구현을 시작하기 전에 생성된 프로젝트에서 이 파일을 삭제한다.
