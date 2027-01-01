---
name: deploy-service
description: Put a public service made by create-project online after all its tickets are done. Use whenever the user asks in plain words to publish, launch or share the service, for example "서비스 올려줘", "배포해줘", "다른 사람도 쓰게 해줘", "출시하고 싶어", or says the online address does not open at all. A feature that works wrongly is a problem for `add-ticket`, not this skill. Deploys Supabase, the web app on Vercel, the mobile app through EAS to internal testing, or the signed desktop app as a public download, connects automatic deployment from GitHub, and tells the user what is still needed for store review.
---

# Deploy the service

**First, once per conversation:** follow `~/.start-creation/skills/start-creation/UPDATE.md`, which checks for a newer start-creation.

**Before you ask the user anything:** follow `~/.start-creation/skills/start-creation/ASKING.md`.

**Before you run `node`, `pnpm`, `npx` or `git commit` in the project:** follow `~/.start-creation/skills/start-creation/NODE.md`.

**Before any work in the project:** follow `~/.start-creation/skills/start-creation/PROJECT_CHAT.md`.

Run this inside a project made by `create-project`. `~/.start-creation/docs/PROJECT_CREATION.md` ("배포") is the single source; do not invent other hosts or tools. The user is a non-developer: no technical questions. Choose defaults yourself, record assumptions in `docs/agent/deploy.md`, and report them. Write user-facing text in the plan's language, in short plain sentences, without development terms. Ask the user only for what you cannot do: sign up, log in, grant a permission, approve a cost, or operate a device.

## 1. Can this project be deployed?

Read `.start-creation/state.json` (`answers.summary.purpose` and `form`) and the project layout.

| Project | What to do |
| --- | --- |
| `purpose` is not `public` | Do not deploy. Say in one line that a personal service is not put online, and offer `install-service` to use it every day on their computer or phone. Stop. |
| Desktop app | Steps 2, 3, 5D and 6. |
| Web | Steps 2, 3, 4 and 6. |
| Mobile app | Steps 2, 3, 5 and 6. |

Then connect GitHub as the `work-ticket` skill says under "Pick the ticket" (only what is missing), update `main` with a fast-forward pull and check that every ticket in `tickets/` there has `status: done`. If one is not done, say which feature is left and offer `work-ticket` for it instead. If `docs/agent/deploy.md` already exists, the service is online and merging into `main` deploys it: say so and stop, unless the user asks to fix a broken deployment.

## 2. Checks before anything goes online

Run every sign-in check below (`supabase`, `vercel`, `eas`) as `create-project`'s `SETUP.md` "Checking a sign-in yourself" says. In Codex a check from the sandbox is not a result.

1. Follow the global Git workflow: update `main` with a fast-forward pull and work on `chore/deploy`.
2. `pnpm install`, `pnpm verify`, with the Node of `NODE.md`. Run `scripts/check-inventory.mjs` if the project has it. A failed check stops the deployment; fix it first.
3. If public contact or business details are missing, offer to include them now in the legal drafts. They are optional. Never invent or publish personal details without the user providing them for publication. The privacy policy and terms drafts in `docs/legal/` exist and match `docs/legal/data-inventory.md`. If they are missing, write them as PROJECT_CREATION.md says before going on.
4. Web only: run the project's `seo-audit` skill on the public pages and fix what it finds, so a shared link shows the service's title, description and preview image (meta tags, Open Graph, `robots`, sitemap). Make the preview image from the approved design.
5. Read each service's current free limits and prices from the official pages and update `docs/agent/costs.md` (Supabase, Vercel or EAS, for mobile the Apple and Google developer fees, and for desktop the Apple fee and the Windows signing service or certificate).

For deployment, group missing account requests for Supabase (if the project has `supabase/`) and Vercel (web only) after checking existing connections. Reuse only their relevant P1 and P2 instructions from `create-project/SETUP.md` and its `SETUP/turns/P1-install-and-sign-up.md` and `SETUP/turns/P2-install-and-sign-in.md` files. Skip connected accounts.

## 3. Supabase (only when the project has `supabase/`)

Read `~/.start-creation/skills/shared/SUPABASE.md` in `public deployment` mode. It owns the shared remote project setup and its public-only GitHub deployment branch. Do not create a second remote project.

## Platform deployment

Read and execute only the selected procedure, then return here for step 6.

- 4. Web on Vercel — `targets/web.md`
- 5. Mobile through EAS — `targets/mobile.md`
- 5D. Desktop: signed download — `targets/desktop.md`

## 6. Automatic deployment from GitHub and finishing

1. Supabase migrations: ask the user to connect the GitHub repository in the Supabase dashboard with deployment to production on `main` (one screen; name its buttons from what you see). Add `scripts/check-migrations.mjs` to `pnpm verify`: it fails when a new migration drops, truncates, renames or deletes, or alters a column type, unless the file has a `-- confirmed-destructive: <YYYY-MM-DD>` line. Add that line only after the user approved that exact change in plain words (what data changes and that it cannot be undone).
2. Write `docs/agent/deploy.md`: the production address (for desktop, the release page), the Supabase project ref and region, the Vercel project, EAS project or releases repository and signing services, what deploys automatically on `main`, and every assumption. No keys or passwords.
3. Commit, open the pull request as `AGENTS.md` says, and merge only through the normal flow.
4. Tell the user: the address anyone can open (web), how testers get the app (mobile), or the download page (desktop), that every finished feature now goes online when it is merged, the costs from `docs/agent/costs.md`, and the assumptions. A custom domain is not supported yet; do not offer it.
