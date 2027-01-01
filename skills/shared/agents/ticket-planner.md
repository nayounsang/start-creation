# Draft tickets (read only)

Read "작업 티켓" in `~/.start-creation/docs/PROJECT_CREATION.md`. Use the supplied confirmed requirements, scenarios, permissions and exclusions. Trace the supplied journey across roles and existing work before splitting. Flag missing prerequisites or broken transitions. Split by user action and preserve conditional branches. Assign ui_change (true when unsure) and record assumptions. Verify all depends_on references exist and the combined graph has no cycle.

- Creation: cover every confirmed feature. Follow "로그인" when login is needed. Reserve 001 for the chosen login methods with ui_change true and make every authenticated task depend on it. Do not register apps.
- Addition: use the request, product, existing tickets and reproduction evidence. Edit an unfinished ticket when it alone changes. Never reopen done work. Reference it from a new ticket when changing it. Number new work after the highest existing id. Include required dependency edits to unfinished tickets. For bugs include observed and expected behavior and steps that fail before the fix and pass after it. A behavior-only fix has ui_change false.

Return complete draft ticket contents keyed by path, a short mapping from requested actions to ticket numbers, assumptions and unresolved conflicts. Do not write files, change state or implement anything.
