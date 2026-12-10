---
name: work-ticket
description: Build the next task (ticket) of a project made by create-project. Use whenever the user asks in plain words to build, continue or finish the next feature, for example "다음 기능 만들어줘", "이어서 해줘", "작업 목록 진행해줘", "3번 기능 해줘", or just "다음" after a finished task, or names a task in tickets/. For tasks that change the screen, shows up to three screen options in a chat card first and gets the user's approval, then builds the approved option, checks it on screen and merges it.
---

# Work a ticket

**First, once per conversation:** follow `~/.start-creation/skills/start-creation/UPDATE.md`, which checks for a newer start-creation.

**Before you ask the user anything:** follow `~/.start-creation/skills/start-creation/ASKING.md`.

**Before you run `node`, `pnpm`, `npx` or `git commit` in the project:** follow `~/.start-creation/skills/start-creation/NODE.md`.

**Before any work in the project:** follow `~/.start-creation/skills/start-creation/PROJECT_CHAT.md`.

Run this inside a project made by `create-project`. Tickets are `tickets/NNN-<name>.md`; the format is in `~/.start-creation/docs/PROJECT_CREATION.md` ("tickets"). The user is a non-developer: no technical questions. Choose defaults yourself, record assumptions in the ticket, and report them. Write user-facing text in the plan's language, in short plain sentences, without development terms. Dependabot pull requests and a failing `Security` check never hold a ticket back: do not read, merge or fix them here. `security-update` handles them when the user asks.

The cards need the `start-creation` MCP tools (`show_ticket_design`, `prepare_ticket_design`, `read_flow`). If a UI ticket needs them and they are not callable, stop and tell the user. Do not replace them with another tool.

## Finish in one go

The user sees only the result. Once a ticket starts, end your turn only at one of these: the design card (step 2), a message of `AUTH.md` or `SETUP.md` that needs the user's own hands (sign-in, secret, payment, password, a permission window), or the ticket merged on `main` with the app open (step 3.5). A status report ("아직 마무리되지 않았어요", what is left, what failed, what is undecided) is never an end: do the next thing instead.

| What happens | You do |
| --- | --- |
| A detail of the plan or ticket is open (for example what happens to posts when an account is deleted) | Choose what similar services usually do, build it, and write it in the ticket as an assumption. At the end tell the user in one line, and that they can change it by just saying so (it becomes a ticket through `add-ticket`). Never ask first. |
| A technical choice: keys and their rotation, libraries, structure, security settings | Yours. Decide, do it in this turn, record it in the ticket. Never put it in a question or leave it "undecided" in a message. |
| A key may have been shown (in a log, the chat or a screenshot) | A local Supabase key works only with the local Supabase on this computer: nothing to do. A key of a real online project: make a new one yourself in its dashboard or CLI, update the env files and the production settings, and go on. |
| A command fails because of the environment (sandbox, network, Keychain, port, file-watch limit, a missing tool) | Find the cause, fix it, run it again. In Codex, and in Claude Code when its command sandbox is on, run `gh`, `git push`, `supabase`, builds, checks and the dev server outside the sandbox from the first try: inside it the network, the Keychain and local ports are blocked, so its errors, "not signed in" included, are not results. Never ask the user to sign in again because of an error from inside the sandbox. |
| Pull request, CI and merge | `gh` only, outside the sandbox (Codex, and Claude Code with its sandbox on). Never open GitHub in the browser for approval and never run `gh auth login` yourself. Ask for a sign-in (`SETUP.md` P2) only when `gh auth status` outside the sandbox says not signed in. |
| A step needs something no connected tool does (for example deploying a Supabase Edge Function) | Use the official CLI the project already has (`supabase functions deploy`), outside the sandbox in Codex. |
| Still failing after you tried two different fixes | Finish everything else of the ticket first. Then one short message in plain words: what does not work yet on screen, and what the user can do, if anything. No technical terms, no error text. |

## 1. Pick the ticket

- Connect GitHub first, doing only what is missing: if `gh` is not signed in (check as `create-project`'s `SETUP.md` "Checking a sign-in yourself" says), ask for the sign-in with the terminal and GitHub parts of `SETUP.md` P2; if git has no name or email, set them from the GitHub account; if the project has no `origin` remote, create the private repository and push as `create-project` step 9 says.
- First update `main` with a fast-forward pull and read the tickets there: a ticket is done only when `status: done` is on `main`. Pick the ticket as PROJECT_CREATION.md ("작업 티켓", "고르는 순서") says: the one the user names (if its `depends_on` are not all done, say which comes first and do that one), otherwise one in progress, otherwise the lowest-numbered `todo` whose dependencies are all done. Never take a `done` ticket. A request that is not a ticket yet (a new feature, a change, a problem) goes to `add-ticket` first.
- Follow the project's `AGENTS.md` and the global Git workflow: make one branch per ticket from the updated `main`, `feat/ticket-NNN-<name>` (`fix/ticket-NNN-<name>` for a problem report). Continue an existing branch only when its commits belong to this ticket.
- Read the ticket, `docs/agent/product.md`, `design-system/<name>/MASTER.md` and `AGENTS.md`.
- The card needs a session UUID. Use the one in `.start-creation/ticket-session`; if the file is missing, create it with a new UUID (`.start-creation/` is already ignored by Git). Do not use the planning session: its file may be gone after the push.

## 2. UI options (only when `ui_change: true`)

A ticket with `ui_change: false` skips to step 3. When unsure, treat it as `true`. For a UI ticket the design card is the first thing you make after reading the ticket: before the login-app registration of `AUTH.md`, before any install, dependency or Xcode work, and before any code of step 3. The options are mockups: the user judges how the screen looks and flows, not whether it works.

1. Set `status: design`. Say once: "시안을 만들고 있어요. 몇 분 걸릴 수 있어요." Say it again before each rebuild.
2. Decide 1 to 3 options. They must differ in layout or flow, not only in color, and they must stay inside the design system in `MASTER.md`. **Option A is the one you recommend most**: make it the best fit for this ticket and the user's plan. The card marks A as "추천" and selects it when it opens. Always include A. Use one option when only one sensible layout exists. Never more than three.
3. Call `prepare_ticket_design` with the session UUID, the ticket number (`001`) and the option ids (`a`, `b`, `c`). It returns one folder and one build command per option. In each folder write `Preview.tsx` (default-exports a React component) and `preview.css`, following the rules of the `start-creation` skill, "Generate the design preview": self-contained, only React and installed Base UI, no network calls, descriptive labels, visible focus, enough contrast. Each option is **one screen of this ticket and nothing else**. Do not build the two tabs ("기본 UI 요소", "예시 페이지") that the planning preview has, and no design-system specimen: the design system is already approved. Show the real screen with realistic sample content, in the states that matter (empty, filled, error when relevant), as a mockup: show the states with sample content and switch only what is needed to see them (a tab, an open dialog); put no data, login or network behind it. For the format see `app/design-example/ticket/` in `~/.start-creation`. Run each build command and fix errors. A screen with sign-in buttons also follows `LOGIN_UI.md` in this skill's folder, in the previews too.
4. Do not inspect the options in a browser first: the build renders each option once, so an empty screen fails there, and the user judges the design on the card. Write each option to read well on a narrow screen.
5. Call `show_ticket_design` with the same session and ticket, `title` set to the feature name from the ticket (the card itself asks "어떤 화면으로 구현할까요?" and says which feature it is), and for each option an `id`, a `name` of two or three plain words and a one-line `summary`. The card appears in the chat. Never fill in or submit it for the user. After the user submits, call `read_flow` and read `answers.tickets[NNN]`.
6. If the card does not appear or cannot submit, call `open_browser_ticket_design` with the same arguments and follow "Browser steps" in the `start-creation` skill (open the URL in the in-app browser yourself, then call `wait_browser_step` until it returns `submitted`).

Reading the result:

- `decision: change`: `feedback` is one free text and no `choice` is saved: the tab that was open when the user submitted says nothing about which options the opinion is about. The user names options in the text ("A안", "B안"); text that names none applies to all options. If `image_path` exists, look at that image first. Rebuild **every option the feedback touches** (up to all three) and leave the others as they are. Edit the folder's files in place, build again, inspect again, and call `show_ticket_design` again. Mark each changed option `revised: true`. Repeat until the user accepts. There is no round limit. The feedback is the user's own answer to your card and also arrives in their message: apply it at once. Never end the turn with a summary of it or a question about whether to go on. If something blocks you (for example a logo file you cannot get), use the best you have, say in one line what is a stand-in, and show the card anyway.
- `decision: accept`: `choice` is the option the user accepted (A unless they picked another tab) and `design_path` holds its saved source and build. Copy `Preview.tsx`, `preview.css` and `preview.html` from `design_path` to `design/tickets/NNN/` in the project. Set the ticket's `status: approved` and `design_path: design/tickets/NNN`. Do not claim approval if `design_path` is missing.

## 3. Build it

The login ticket also follows `AUTH.md` in this skill's folder: it registers the development apps with the user after the design is accepted and before you build. Every screen with sign-in buttons follows `LOGIN_UI.md`: the provider buttons keep each provider's official look, and `MASTER.md` styles only the rest of the screen.

1. Set `status: doing`. Implement the ticket in the project's own components and structure, following the approved option and `MASTER.md` tokens. The preview is a picture to follow, not code to paste. Add nothing the ticket does not ask for.
2. Run the project's verification commands from `AGENTS.md`. A failed check is not done.
3. Start the app and do the ticket's "how to check on screen" steps with the project's browser tools. For a UI ticket, compare the result with the approved option at desktop and narrow width. A mobile app on a Mac without a ready Xcode: send the Xcode message of `create-project`'s `SETUP.md` ("Mobile tools": P2 "Xcode" when it is not installed, X1 when it is) and wait before the iPhone check.
4. Set `status: done` in the last commit of the branch. Commit, open the pull request and merge it after CI passes, as `AGENTS.md` says. The ticket is done only when that merge is on `main`; if it cannot be merged, fix the cause and do not report it as done.
5. Leave the app running with the changed screen open for the user: in the app's in-app browser for web, the app window for desktop, the simulator for mobile. Never stop it, even when an older `AGENTS.md` says to. Then tell the user, in plain words, what they can now do on that screen and any assumption you made. When the latest finished `Security` run on `main` failed (`gh run list --workflow Security --branch main --status completed --limit 1`), add one line saying so and that `"보안 업데이트 해줘"` fixes it, in the plan's language, and do not fix it yourself. When another ticket can start now, end with these two lines, in the plan's language: `다음 작업: **{작업 이름}**` and `이어서 만들려면 "다음"이라고, 고칠 점이 있으면 그대로 말해 주세요.` When no ticket is left, read `answers.summary.purpose` and `form` in `.start-creation/state.json`: for a public service, offer to put it online with `deploy-service`; for a personal service, offer to set it up for everyday use on their computer or phone with `install-service`. If `docs/agent/deploy.md` exists, the service is already online: say that this change went online with the merge. For a desktop app, raise the `package.json` version in the ticket's pull request (patch for a fix, minor for a feature) so the merge publishes a new download. If `docs/agent/install.md` exists, run the "update" part of `install-service` step 3 for the new `main` and say that the change is on their device. Ask the user only for what you cannot do yourself: log in, grant a permission, approve a cost, or operate a device.
