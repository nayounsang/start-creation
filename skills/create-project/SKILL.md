---
name: create-project
description: Create the real project from a confirmed start-creation plan. Prepares tools and logins, copies the matching example from GitHub, writes product documents and tickets, and verifies the result in Codex or Claude Code Desktop.
---

# Create the project

Start only after `start-creation` finished: the summary was confirmed and `read_flow` shows no `needs_review`. If it does, go back to planning. Use the session UUID from the conversation.

`~/.start-creation/docs/PROJECT_CREATION.md` is the single source for what goes into the project. Read it first, especially "시작 환경 준비" and "기획과 공통 설정을 적용하는 순서". Do not copy its details here or invent other choices. The user is a non-developer: no technical or legal questions. Choose defaults yourself, record assumptions, and report them. Write user-facing text in the plan's language, in short plain sentences, without development terms.

Ask the user only for what you cannot do: sign up, log in, grant permissions, choose an account, approve cost, or operate a device. Check the current screen, name the exact app, page and button, and give one action at a time. After each action, verify the result yourself and continue. Never ask the user to run a command. If an install or check fails, find the cause and fix it; do not swap in another tool.

Follow this order:
1. `read_flow`. Pick the example from the form and the features: `web`, `mobile-app`, `desktop-app`, or `complex-nest-server` (only when PROJECT_CREATION.md's Nest criteria are met; then also pick the matching client example for `apps/`).
2. Show the user one short list of what will be set up and which logins they will do. Then prepare the environment: always-needed items, the items for the chosen form, and the plan-dependent items. Support macOS and Windows. On Windows, skip iOS and say so.
3. Create `<name>/` on the operating system's real Desktop. Never overwrite an existing folder: pick another name and tell the user.
4. Get the example from `https://github.com/nayounsang/start-creation/tree/main/examples/<example>` with a shallow sparse checkout of that path only, and copy its contents into the project (no `.git` from the source). If `.claude/skills/*` arrive as plain files instead of links (Windows), replace each with a copy of its `.agents/skills/` original; never ask the user to enable Developer Mode. For Nest, merge the client's skills, `skills-lock.json`, Lefthook, CI and `.github` into the root.
5. Rename the project and its identifiers (`package.json` name, Expo `app.json`, Electron productName).
6. Follow the example's `PROJECT_CONTENTS.md`: write `docs/agent/product.md` and one ticket per confirmed feature, copy the approved `design_path` into `design-system/<name>/preview/`, and create `MASTER.md` with `ui-ux-pro-max`. Public operator details go only to `docs/legal/operator.md`. Copy the session file to `.start-creation/state.json`, add `.start-creation/` to `.gitignore`, and delete the original session file only after the push succeeds. Keep `AGENTS.md` under 100 lines and make it point to the new documents. Delete `PROJECT_CONTENTS.md` after review.
7. Install skills, plugins and MCP the plan needs, at project scope, without duplicating existing servers. Connect external services only when needed; explain cost and confirm before creating anything that costs money.
8. `nvm use`, `pnpm install`, then run the verification commands from PROJECT_CREATION.md (`pnpm verify`, or `turbo run verify` for Nest) and start the running app with the form's tool to check the main flow. A failed check is not done.
9. `git init`, first commit with a semantic message, create the private GitHub repository, push, enable Dependabot and, where supported, Code Scanning.
10. Tell the user where the project is, what they can do in the running program, and the first list of tasks to build. State every assumption you made.
