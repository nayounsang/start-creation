---
name: work-ticket
description: Work one feature ticket of a project made by create-project. For tickets that change the UI, shows up to three UI options in a chat card first and gets the user's feedback and approval, then implements the approved option and checks it on screen.
---

# Work a ticket

Run this inside a project made by `create-project`. Tickets are `tickets/NNN-<name>.md`; the format is in `~/.start-creation/docs/PROJECT_CREATION.md` ("tickets"). The user is a non-developer: no technical questions. Choose defaults yourself, record assumptions in the ticket, and report them. Write user-facing text in the plan's language, in short plain sentences, without development terms.

The cards need the `start-creation` MCP tools (`show_ticket_design`, `prepare_ticket_design`, `read_flow`). If a UI ticket needs them and they are not callable, stop and tell the user. Do not replace them with another tool.

## 1. Pick the ticket

- Use the ticket the user names. Otherwise take one whose `status` is `design`, `approved` or `doing`, then the lowest-numbered `todo`. Never take a `done` ticket.
- Follow the project's `AGENTS.md` and the global Git workflow: update `main` with a fast-forward pull and make one branch per ticket, `feat/ticket-NNN-<name>`. Continue an existing branch only when its commits belong to this ticket.
- Read the ticket, `docs/agent/product.md`, `design-system/<name>/MASTER.md` and `AGENTS.md`.
- The card needs a session UUID. Use the one in `.start-creation/ticket-session`; if the file is missing, create it with a new UUID (`.start-creation/` is already ignored by Git). Do not use the planning session: its file may be gone after the push.

## 2. UI options (only when `ui_change: true`)

A ticket with `ui_change: false` skips to step 3. When unsure, treat it as `true`.

1. Set `status: design`. Say once: "시안을 만들고 있어요. 몇 분 걸릴 수 있어요." Say it again before each rebuild.
2. Decide 1 to 3 options. They must differ in layout or flow, not only in color, and they must stay inside the design system in `MASTER.md`. **Option A is the one you recommend most**: make it the best fit for this ticket and the user's plan. The card marks A as "추천" and selects it when it opens. Always include A. Use one option when only one sensible layout exists. Never more than three.
3. Call `prepare_ticket_design` with the session UUID, the ticket number (`001`) and the option ids (`a`, `b`, `c`). It returns one folder and one build command per option. In each folder write `Preview.tsx` (default-exports a React component) and `preview.css`, following the rules of the `start-creation` skill, "Generate the design preview": self-contained, only React and installed Base UI, no network calls, descriptive labels, visible focus, enough contrast. Each option is **one screen of this ticket and nothing else**. Do not build the two tabs ("기본 UI 요소", "예시 페이지") that the planning preview has, and no design-system specimen: the design system is already approved. Show the real screen with realistic sample content, in the states that matter (empty, filled, error when relevant), working enough to try (toggle, add, open). For the format see `app/design-example/ticket/` in `~/.start-creation`. Run each build command and fix errors.
4. Inspect each built option in the project's browser tools at a desktop and a narrow width. Fix and rebuild before showing anything. If inspection is unavailable, say so.
5. Call `show_ticket_design` with the same session and ticket, `title` set to the feature name from the ticket (the card itself asks "어떤 화면으로 구현할까요?" and says which feature it is), and for each option an `id`, a `name` of two or three plain words and a one-line `summary`. The card appears in the chat. Never fill in or submit it for the user. After the user submits, call `read_flow` and read `answers.tickets[NNN]`.
6. If the card does not appear or cannot submit, call `open_browser_ticket_design` with the same arguments and follow "Browser steps" in the `start-creation` skill (open the URL in the in-app browser yourself, then call `wait_browser_step` until it returns `submitted`).

Reading the result:

- `decision: change`: `feedback` is one free text and no `choice` is saved: the tab that was open when the user submitted says nothing about which options the opinion is about. The user names options in the text ("A안", "B안"); text that names none applies to all options. If `image_path` exists, look at that image first. Rebuild **every option the feedback touches** (up to all three) and leave the others as they are. Edit the folder's files in place, build again, inspect again, and call `show_ticket_design` again. Mark each changed option `revised: true`. Repeat until the user accepts. There is no round limit.
- `decision: accept`: `choice` is the option the user accepted (A unless they picked another tab) and `design_path` holds its saved source and build. Copy `Preview.tsx`, `preview.css` and `preview.html` from `design_path` to `design/tickets/NNN/` in the project. Set the ticket's `status: approved` and `design_path: design/tickets/NNN`. Do not claim approval if `design_path` is missing.

## 3. Build it

The login ticket also follows `AUTH.md` in this skill's folder: it registers the development apps with the user before you build.

1. Set `status: doing`. Implement the ticket in the project's own components and structure, following the approved option and `MASTER.md` tokens. The preview is a picture to follow, not code to paste. Add nothing the ticket does not ask for.
2. Run the project's verification commands from `AGENTS.md`. A failed check is not done.
3. Start the app and do the ticket's "how to check on screen" steps with the project's browser tools. For a UI ticket, compare the result with the approved option at desktop and narrow width.
4. Set `status: done`. Commit and open the pull request as `AGENTS.md` says.
5. Tell the user, in plain words, what they can now do on screen and any assumption you made. Offer the next ticket. When no ticket is left and the plan is a public service (`answers.summary.purpose` in `.start-creation/state.json`), offer to put the service online with the `deploy-service` skill instead. If `docs/agent/deploy.md` exists, the service is already online: say that this change goes online when it is merged. Ask the user only for what you cannot do yourself: log in, grant a permission, approve a cost, or operate a device.
