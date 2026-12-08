---
name: add-ticket
description: Turn what the user wants next in a project made by create-project into tasks (tickets): a new feature, a change to something already built, or a problem. Use whenever the user says in plain words what to add, change or fix, for example "이 기능도 넣고 싶어", "버튼 색 바꿔줘", "글 목록을 날짜순으로 보여줘", "로그인이 안 돼요", "이 화면이 깨져요", even when they do not mention tasks or tickets.
---

# Add tasks

**First, once per conversation:** follow `~/.start-creation/skills/start-creation/UPDATE.md`, which checks for a newer start-creation.

**Before you ask the user anything:** follow `~/.start-creation/skills/start-creation/ASKING.md`.

**Before you run `node`, `pnpm`, `npx` or `git commit` in the project:** follow `~/.start-creation/skills/start-creation/NODE.md`.

Run this inside a project made by `create-project`. `~/.start-creation/docs/PROJECT_CREATION.md` ("작업 티켓") is the single source for the format, how to split, `depends_on` and when a ticket is done; do not copy it here. The user is a non-developer: no technical questions. Choose defaults yourself, record assumptions in the ticket, and report them. Write user-facing text in the plan's language, in short plain sentences, without development terms. Call tickets "작업" or "다음에 만들 기능" when you talk to the user.

## 1. Understand the request

1. Connect GitHub as the `work-ticket` skill says under "Pick the ticket" (only what is missing). Then update `main` with a fast-forward pull. Read `docs/agent/product.md`, `tickets/` on `main`, and `AGENTS.md`. When `docs/agent/deploy.md` or `docs/agent/install.md` exists, the service is already in use.
2. Sort the request, one or more of:
   - **New feature**: something the service cannot do yet.
   - **Change**: something built (`done`) should look or work differently. Never reopen a `done` ticket; write a new one that names it.
   - **Problem**: something does not work as its ticket says. Start the app (and the online or installed version when the problem is there) and try to reproduce it with the project's browser or device tools. Write down what you saw. If you cannot reproduce it, ask once for the screen and the steps in plain words (a screenshot is enough).
   - If the request only changes a ticket that is not `done` yet, edit that ticket instead of adding one, and say so.
3. For a new feature, look for one or two real services that solve the same thing and show them with links and one plain sentence each, kept apart from your own suggestion. If you cannot verify any, say so; never invent examples.
4. If something the ticket needs is truly missing, ask one short question with choices. Do not ask about anything you can decide yourself.

A request that conflicts with the confirmed plan (for example, sign-up in a service planned "가입 없이") is still the user's call: say the conflict in one line and follow their answer. Update `docs/agent/product.md` when the plan itself changes.

## 2. Write the tickets

1. Split the request into user actions as "작업 티켓" says. Number new tickets after the highest existing number.
2. Set `depends_on`: earlier tickets this one needs, built or not. If an existing ticket now needs a new one, add it to that ticket's `depends_on` only if that ticket is not `done`. Check that every number exists and that there is no cycle.
3. Decide `ui_change` (when unsure, `true`). A problem that only fixes behavior and keeps the screen is `false`.
4. For a problem, add what you saw, the steps to see it, and what should happen instead; the "how to check on screen" steps must fail now and pass after the fix.

## 3. Show and save

1. Show the result in plain words, not as a file: for each new task its name, what the user will be able to do, what it waits for (from `depends_on`), and how you split the request. Say "이대로 추가할게요. 바꾸고 싶은 게 있으면 말씀해 주세요." and apply any change they ask for.
2. Save on a branch `docs/tickets-<short name>` from `main`, commit, open the pull request and merge it as `AGENTS.md` says, so the tasks are on `main`.
3. Offer to start now with `work-ticket`: the first new task that can start, or the task they asked about. Follow the user's choice of order; do not move problems ahead on your own.
