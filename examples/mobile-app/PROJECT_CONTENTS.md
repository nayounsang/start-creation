# 생성 프로젝트 문서

이 안내는 예제에서 새 프로젝트를 만들 때 한 번 사용한다. 확정 기획의 응답을 사용하고, 대화를 그대로 복사하거나 정하지 않은 내용을 만들지 않는다.

## `docs/agent/product.md`

기획에서 최종 승인한 사용자와 페르소나, 해결할 문제, 확정 기능, 자유 설명(적은 경우), 선택한 분위기와 화면 요소 의견, 프로젝트 이름과 형태, 승인된 `design_path`, 최종 요약을 기록한다. 사용자가 고친 답변은 승인된 표현으로 남긴다. 공개 운영자 정보는 필요한 경우에만 `docs/legal/operator.md`에 기록한다.

## `tickets/`

확정 기능마다 티켓 하나를 만든다. 사용자가 언제 시작하고, 화면에서 무엇을 선택하거나 입력하며, 어떤 결과를 받는지 쓴다. 끝난 것을 화면에서 확인하는 방법도 적는다. 짧고 익숙한 말로 쓰고, 기획에서 정하지 않은 기능을 더하지 않는다.

파일 이름은 `tickets/NNN-<기능 이름>.md`이고 NNN은 001부터 센다. 맨 위에 다음 앞머리를 둔다. `ui_change`는 AI가 기능을 보고 정하며 애매하면 `true`로 둔다. 사용자에게 묻지 않는다. `design_path`는 비워 둔다.

```
---
status: todo
ui_change: true
design_path:
---
```

`status`는 `todo`, `design`(시안 확인 중), `approved`(시안 승인), `doing`, `done` 순서로 바뀐다. 화면이 바뀌지 않는 티켓(`ui_change: false`)은 `design`과 `approved`를 건너뛴다. 티켓은 `work-ticket` 스킬이 처리한다.

## 다른 문서

- 승인된 `design_path`에서 `design-system/{project}/MASTER.md`를 만든다.
- 필요한 제품에서만 `docs/agent/backend.md`, `docs/agent/costs.md`, `docs/legal/data-inventory.md`를 만든다.
- 폴더 설명이나 도구가 검사하는 내용을 문서로 복제하지 않는다. `pnpm architecture`와 `pnpm verify`를 실행한다.

문서와 티켓을 만든 뒤 검토를 마치면, 구현을 시작하기 전에 생성된 프로젝트에서 이 파일을 삭제한다.
