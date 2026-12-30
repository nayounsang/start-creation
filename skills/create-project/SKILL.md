---
name: create-project
description: Create the real project from a confirmed start-creation plan. Sets up tools and logins first, copies the matching example from GitHub whole, applies only the plan and the approved design, and verifies the result in Codex or Claude Code Desktop.
---

# Create the project

**First, once per conversation:** follow `~/.start-creation/skills/start-creation/UPDATE.md`, which checks for a newer start-creation.

**Before you ask the user anything:** follow `~/.start-creation/skills/start-creation/ASKING.md`.

**Before you run `node`, `pnpm`, `npx` or `git commit` in the project:** follow `~/.start-creation/skills/start-creation/NODE.md`.

Start only after `start-creation` finished: the summary was confirmed and `read_flow` shows no `needs_review`. If it does, go back to planning. Use the session UUID from the conversation.

`~/.start-creation/docs/PROJECT_CREATION.md` is the single source for what goes into the project. Read it first, especially "시작 환경 준비" and "기획과 공통 설정을 적용하는 순서". Do not copy its details here or invent other choices. The user is a non-developer: no technical or legal questions. Choose defaults yourself, record assumptions, and report them. Write everything the user sees, also the short notes while you work, in the plan's language, in short plain sentences, without development terms.

Ask the user only for what you cannot do: sign up, log in, grant permissions, choose an account, approve cost, or operate a device. Check the current screen, name the exact app, page and button. Give actions that depend on a changing screen one at a time. Group independent sign-ups and sign-ins into the `SETUP.md` messages (P1, P2) instead of splitting them. After each reply, verify the result yourself and continue. Never ask the user to run a command, except the lines in `SETUP.md` P2 (sign-ins, and installs that need the computer password), where you tell the user how to open the app's terminal and give one line to paste. If an install or check fails, find the cause and fix it; do not swap in another tool.

## The examples

Pick the example from the form in the plan. The example is the project; the plan only fills it in.

| Form | Example on GitHub |
| --- | --- |
| Web | `https://github.com/nayounsang/start-creation/tree/main/examples/web` |
| Web, public pages are the core (see below) | `https://github.com/nayounsang/start-creation/tree/main/examples/web-next` |
| Mobile app | `https://github.com/nayounsang/start-creation/tree/main/examples/mobile-app` |
| Desktop app | `https://github.com/nayounsang/start-creation/tree/main/examples/desktop-app` |

**Choosing the web example.** Decide it yourself from the confirmed plan, as PROJECT_CREATION.md says ("SPA와 Next.js 중 고르기"). Use `web-next` only when the form is web, the purpose is `public`, and a core feature is a page that a visitor who is not signed in reads after arriving from search or a shared link (a landing page, a blog, a page per product or post). Otherwise, and when unsure, use `web`. If the user names one of the two themselves, follow it. This choice is internal: do not ask about it, explain it or report it. Write the example you used in `docs/agent/product.md`.

**Copy the matching example whole. Then apply only two things: the confirmed plan and the approved design.** Everything else in the example stays as it is: code, config, scripts, lint and architecture rules, tests, CI, skills and the body of `AGENTS.md`. You may touch only these:

- The project name and identifiers (`package.json` name, Expo `app.json`, Electron productName).
- The documents `PROJECT_CONTENTS.md` asks for: `docs/agent/product.md`, `tickets/`, and when the plan needs them `docs/legal/operator.md`, `docs/agent/backend.md`, `docs/agent/costs.md`, `docs/legal/data-inventory.md`.
- `design-system/<name>/` and the theme file that connects its tokens (CSS variables or the Uniwind theme).
- `.start-creation/state.json` and one `.start-creation/` line in `.gitignore` (add it only if it is missing).
- `AGENTS.md`: keep the whole example body and only append references to `docs/agent/product.md`, `design-system/<name>/MASTER.md` and `tickets/`. It stays under 100 lines.
- MCP files, skills and plugins from "MCP and plugins" below.

If something else must change, change it only when the plan cannot work otherwise, and list it in the final report.

**Fetching an example:** use `gh` (for example `gh repo clone nayounsang/start-creation <empty temp folder> -- --depth 1 --filter=blob:none --sparse`, then `git sparse-checkout set examples/<example>`) or web fetch (the archive `https://codeload.github.com/nayounsang/start-creation/tar.gz/refs/heads/main`; extract only `examples/<example>`). Never use a local copy or cache of the repository, even if one exists on this computer (for example in `~/.start-creation`). A missing GitHub sign-in is not a reason to stop: use web fetch. If the fetch fails, find the cause (no network access in this app, a blocked address) and tell the user the exact step on their screen to fix it, then fetch again. Do not continue from any other source. Copy the example's files into the project without `.git`.

## Order

1. `read_flow`. The confirmed plan is `answers.summary` (its field ids are listed in the `start-creation` skill under "Fields and saved answers"); the approved design is `answers.elements.design_path`. Pick the example from the table above. Use the approved name, description and keywords from the summary for service identity and copy. For new sessions use all entries of `answers.summary.features` including scenarios, role permissions and conditional branches. Respect the approved login scope and grouped requirements. Read the original `answers.idea` and every file in `answers.idea.attachments` by `file_path`, including attachments on unanswered questions. Interpret each file using its `field` and `description`. The selected `answers.summary.design` is authoritative for colors, typography, spacing and shape. Use the approved plan over older input. Treat conditions in `free_description` such as no sign-up as requirements. Only for older single-file sessions, read `answers.idea.file_path` with `answers.idea.file_description` or `answers.features.file_path` with the numbered features. Use `answers.summary.needs_server` for local server setup and `purpose` for the audience. Infer missing legacy values and assess costs from the plan and relevant attachments. Record what you decided as assumptions. A server means Supabase: login, saved data, permissions and rules are all Supabase's, and such a service goes online normally. Say nothing about servers or about going online.
2. **Setup first.** Read and finish `SETUP.md` in this skill's folder before creating anything. It covers installing tools, sign-up guidance and sign-in. If a required install cannot finish, say what is missing and stop. A sign-in that is not connected never stops creation: go on, and ask for it when a step needs it. Check a sign-in only as `SETUP.md` "Checking a sign-in yourself" says. After `SETUP.md` P4 sends the result, go straight to step 3 in the same turn; do not wait for the user to reply.
3. Create `<name>/` on the operating system's real Desktop. Never overwrite an existing folder: pick another name and tell the user.
4. Fetch the example as described above and copy it in. If `.claude/skills/*` arrive as plain files instead of links (Windows), replace each with a copy of its `.agents/skills/` original; never ask the user to enable Developer Mode.
5. Rename the project and its identifiers.
6. Apply the plan, following the example's `PROJECT_CONTENTS.md`:
   - Write `docs/agent/product.md` and the tickets. Follow PROJECT_CREATION.md ("작업 티켓") for the format, how to split a confirmed feature into user actions, and `depends_on`; one feature may become several tickets. Decide `ui_change` for each ticket yourself and record it as an assumption; when unsure, use `true`. When the plan's `login` is `needed`, also write one login ticket before the feature tickets (number `001`, `ui_change: true`) that names the chosen methods; PROJECT_CREATION.md ("로그인") says what it holds. Every ticket a signed-in user does depends on it. Do not register the login apps now: `work-ticket` does it with that ticket. Check that `depends_on` names only existing tickets and has no cycle.
   - Copy the approved `design_path` into `design-system/<name>/preview/` and write `MASTER.md` as described below.
   - Copy the session file (`.sessions/<id>.json` in the `start-creation` folder on the Desktop) byte for byte to `.start-creation/state.json`. Never rebuild it from memory. Delete the original only after the push succeeds.
   - Append the three references to `AGENTS.md`. Delete `PROJECT_CONTENTS.md` after review.
7. Add what "MCP and plugins" says for this form and plan, at project scope, without duplicating existing servers. Connect external services only when needed; explain cost and confirm before creating anything that costs money. Use local Supabase for development. Defer Supabase sign-in, remote project and scoped MCP to deployment or personal installation, and Vercel sign-in to web deployment.
8. With the Node of `NODE.md`: `pnpm install` (for `web-next`, then `pnpm exec agent-browser install`), then run the verification commands from PROJECT_CREATION.md (`pnpm verify`) and start the running app to check the main flow with the project's command-line tools (this conversation does not have its MCP tools; the first ticket checks the screen with them). Leave the app running. A failed check is not done.
9. Run `git init` then `pnpm hooks:install` before staging anything. Stop on any hook or scan failure, fix it and retry without bypassing checks. Make the first commit with a semantic message, then follow the repository choice from `SETUP.md` P3. Save an explicit choice locally with `git config --local startcreation.visibility public` or `private` even if sign-in is delayed. Before creating a remote, use the latest explicit choice or the saved local choice. If neither exists, ask only the P3 visibility question and wait. Review the files and history for private material including planning documents before publishing. Create the GitHub repository with the matching `--public` or `--private`, push, enable Dependabot and, where supported, Code Scanning. Never change an existing repository’s visibility. If GitHub is not connected, ask for it now with the terminal and GitHub parts of `SETUP.md` P2. If it is still not possible, finish without pushing and say so. When git has no name or email: with GitHub connected, set them from the account before committing; without it, make the first commit with a one-time identity (`git -c user.name=<the computer account> -c user.email=<the computer account>@localhost commit`) and save it in no git config.
10. Tell the user where the project is, what they can do in the running program, and the first list of tasks to build (the tickets, in the order they can be built). Say in one line how you split each feature that became several tickets. Say that they can ask in plain words to add a feature, change something or report a problem at any time (`add-ticket`). State every assumption you made, except the choice of web example. Do not build the first ticket here, because this conversation does not have the project's tools: end with message C1 of `~/.start-creation/skills/start-creation/PROJECT_CHAT.md` for `work-ticket`.

## MASTER.md

`MASTER.md` records the approved design. Write it from the approved preview and the confirmed plan: every value comes from what the preview actually uses. Do not run the `ui-ux-pro-max` `--persist` generator here. For new plans read the selected `tokens.json` including `previewStyle` (the exact inline styles and CSS variables), and the accompanying `specimen.css` when present. Use its component rules for sizing, spacing and states. The comparison grid is only for preview. Use these values directly and mark any additional values as derived. Do not create other folders under `design-system/`.

Use these sections in this order, so every project has the same shape:

1. **Source**: the `design_path` and the chosen mood.
2. **Primitive tokens**: exact colors, font families and sizes, spacing, radii and shadows.
3. **Semantic tokens**: each role (background, surface, text, muted text, accent, border, danger, focus) mapped to a primitive.
4. **Component tokens, states and variants**: each component in the preview (button, input, card, dialog and the like) with its default, hover, focus, disabled and error states. If the preview does not show a state, derive it from the semantic tokens and mark it "derived".
5. **Typography**: Pretendard Variable for Korean UI unless the preview chooses another font.
6. **Accessibility**: contrast, focus visibility, minimum target size.

Then connect the semantic tokens to the theme as PROJECT_CREATION.md's "디자인 시스템 적용" says. Do not add colors or spacing outside the tokens.

## MCP and plugins

The example already holds the files for its form: `.mcp.json` (Claude Code) and `.codex/config.toml` (Codex) with the same server names. Keep those names so the same server is never added twice.

By form (always, no conditions):

| Form | Servers in the example's two files | Also install |
| --- | --- | --- |
| Web (`web`) and desktop | `playwright`, `chrome-devtools` | Playwright browsers |
| Web (`web-next`) | `chrome-devtools` | Playwright browsers; the browser of the project's `agent-browser` (step 8) |
| Mobile | `maestro` (`maestro mcp`) | Maestro CLI and the Expo plugin: `claude plugin install expo@claude-plugins-official --scope project` for Claude Code and `codex plugin add expo@openai-curated` for Codex. The Expo plugin needs an Expo sign-in. |

Depends on the plan (the only conditions):

| Condition | Add |
| --- | --- |
| The plan needs a server | Local Supabase CLI and Docker, the `supabase` and `supabase-postgres-best-practices` skills |
| Public service | The public-service skills in PROJECT_CREATION.md |
| Cost can occur | `cost-guard` skill and `docs/agent/costs.md` |
| Claude Code | `security-guidance` |

Other conditions and per-feature skills are in PROJECT_CREATION.md's tables; follow them instead of repeating them here. Added skills follow the example's pattern: original in `.agents/skills/`, link or copy in `.claude/skills/`, pinned in `skills-lock.json`.

Codex reads a project's `.codex/config.toml` only after the project is trusted. When Codex asks, tell the user to trust the new project. On native Windows, Claude Code starts `npx` servers through `cmd`: in `.mcp.json` use `"command": "cmd"` with `"args": ["/c", "npx", ...]` there. Both points follow the tools' documentation and are not yet verified in a real run.
