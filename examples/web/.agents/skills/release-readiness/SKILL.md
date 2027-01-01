---
name: release-readiness
description: Use when preparing a change for review, release, or handoff.
---

# Release readiness

Read the request and relevant product context. Review the final diff, run `git diff --check`, and run the project's `pnpm verify`. Check the CI result with the connected GitHub tool. Fix failures before reporting completion.

Do not create a second verification document. Run technical checks for the agent's decision. Tell the user what they can now do in the program. Mention a blocker only when the user must take an action; give the exact visible screen and click sequence. Never ask the user to run commands or review technical results. Create or update a pull request only when the user requested it or already authorized it.
