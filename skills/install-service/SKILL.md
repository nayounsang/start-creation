---
name: install-service
description: Set up a project made by create-project for everyday use on the user's own computer or phone, without putting it online. For personal services. Use whenever the user asks in plain words to use, open, install or keep using their service, for example "내 컴퓨터에서 계속 쓰고 싶어", "폰에 설치해줘", "앱 어떻게 켜?", "바탕화면에서 바로 열고 싶어".
---

# Use the service on my own device

**First, once per conversation:** follow `~/.start-creation/skills/start-creation/UPDATE.md`, which checks for a newer start-creation.

**Before you ask the user anything:** follow `~/.start-creation/skills/start-creation/ASKING.md`.

**Before you run `node`, `pnpm`, `npx` or `git commit` in the project:** follow `~/.start-creation/skills/start-creation/NODE.md`.

**Before any work in the project:** follow `~/.start-creation/skills/start-creation/PROJECT_CHAT.md`.

Run this inside a project made by `create-project`. `~/.start-creation/docs/PROJECT_CREATION.md` ("내 기기에서 쓰기") is the single source; do not invent other tools. The user is a non-developer: no technical questions. Choose defaults yourself, record assumptions in `docs/agent/install.md`, and report them. Write user-facing text in the plan's language, in short plain sentences, without development terms. Ask the user only for what you cannot do: sign up, log in, grant a permission, approve a cost, or operate a device.

## 1. Which way?

Read `.start-creation/state.json` (`answers.summary.purpose` and `form`) and the project layout.

| Project | What to do |
| --- | --- |
| Public service | This skill is not for it: offer `deploy-service`. Stop. |
| Personal web | Steps 2, 3 (web), 4. |
| Personal desktop app | Steps 2, 3 (desktop), 4. |
| Personal mobile app | Steps 2, 3 (mobile), 4. |

If `docs/agent/install.md` already exists, the service is set up. If it has `supabase/`, read `~/.start-creation/skills/shared/SUPABASE.md` in `personal install` mode and apply only changed migrations/functions since the recorded `main` commit (or do the one-time catch-up if an older record has no commit). Then run only the "update" part of step 3 for the current `main`, record the new `main` commit and report. Not every ticket has to be done: say which are left and that they arrive with each update.

## 2. Checks and real data

1. Connect GitHub as the `work-ticket` skill says under "Pick the ticket" (only what is missing). Update `main` with a fast-forward pull. Work on `chore/install` for the files this skill adds. `pnpm install`, `pnpm verify`, with the Node of `NODE.md`. A failed check stops here; fix it first.
2. If the project has `supabase/`, the user's real data must not live in the development database, which tickets may reset. Read `~/.start-creation/skills/shared/SUPABASE.md` in `personal install` mode. It owns the one remote project, Auth return address, login provider registration and safe migration/function updates. Do not create GitHub Supabase secrets or a deployment workflow for a personal install.

## 3. Set it up

Read and execute only the selected procedure, then return here for step 4.

- Web — `targets/web.md`
- Desktop — `targets/desktop.md`
- Mobile — `targets/mobile.md`

## 4. Finish

1. Write `docs/agent/install.md`: which way (web, desktop, mobile), the `main` commit installed, the launcher or app location, the fixed port, the Supabase project ref and region when present, the EAS project and channel, how to update, and every assumption. No keys or passwords.
2. Commit, open the pull request and merge it as `AGENTS.md` says.
3. Tell the user how to open the service from now on (the Desktop launcher, the app icon, or the app on their phone), where their data is kept, the costs, and that every finished feature reaches their device when `work-ticket` merges it.
