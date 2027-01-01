# Prepare Supabase data

Use this only when the project has `supabase/`. The calling skill chooses one mode: `deploy-service` means public deployment; `install-service` means personal use. Read only that mode's instructions below.

## Shared setup

1. Run Supabase and GitHub commands outside the sandbox in Codex. A sandbox sign-in error is not a result and must not trigger another user sign-in. Check `supabase projects list --agent no`; if it fails outside the sandbox, ask for the Supabase sign-in using `create-project/SETUP/turns/P2-install-and-sign-in.md`. For a personal install, also use the Supabase signup from `create-project/SETUP/turns/P1-install-and-sign-up.md` when needed. Once signed in, add the official Supabase plugin and MCP scoped to this project if missing.
2. Reuse the ref recorded in the caller's `docs/agent/deploy.md` or `docs/agent/install.md`. If no ref is recorded, look for an exact project-name match in `supabase projects list` and reuse it when there is one. If there is no exact match, create one remote project on the free plan in the region closest to the intended users. If there is more than one exact match, ask which named project belongs to this service before linking. Record the ref and region in the caller's state document. Tell the user once that a new project is free and continue without waiting. Ask first only if creating it would cost money. Never create a second remote project for a preview.
3. The database password never goes in chat or files. For a new project, generate it in `SUPABASE_DB_PASSWORD` with `node -e` and `crypto.randomBytes`, create the project with `--db-password "$SUPABASE_DB_PASSWORD" -o json`, and read its ref from the output. Keep it in the process environment while running the CLI. Never print it.
4. Link the local project to that exact ref. Apply migrations with `supabase db push --remote=<ref> --agent no` and deploy functions with `supabase functions deploy --remote=<ref> --agent no` when `supabase/functions/` exists. Set function secrets without committing or printing them. Check the CLI's current official reference before changing these commands.
5. Set the Auth site URL and allowed redirects to the selected mode's stable app address. For a personal web install, use its fixed local address; for a public web app, use its production address. For mobile and desktop, use the app's sign-in return address. If social login is used, follow `setup-login/AUTH.md` and only the selected `setup-login/AUTH/providers/<provider>.md` files for production provider setup.
6. Run `supabase db advisors` against the remote project and fix every security finding. Keep development on local Supabase (`supabase start`).

## Public deployment only

1. Add `.github/workflows/supabase-deploy.yml` using Supabase's current official GitHub Actions guidance. Run it on pushes to `main` when `supabase/` changes. Set `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD` as GitHub secrets and `SUPABASE_PROJECT_ID` as a GitHub variable by running `node ~/.start-creation/scripts/put-supabase-ci-secrets.mjs --project-ref <ref>` outside the sandbox. In the workflow, link that exact project and run `supabase db push --yes --remote="$SUPABASE_PROJECT_ID"` and `supabase functions deploy --remote="$SUPABASE_PROJECT_ID"`.
2. From then on, main deploys database and function changes automatically. Never deploy to this remote project from a feature branch.
3. Turn on CAPTCHA for sign-up as `docs/PROJECT_CREATION.md` says.
4. Tell the user that the free project may pause after a period of inactivity. Check the current Supabase pricing page and give the cheapest plan that prevents pausing, with its current price.

## Personal install only

1. Do not create GitHub Supabase secrets or a deployment workflow. Before the first install, apply pending migrations and deploy functions from the current `main`. On an update, compare `main` with the commit recorded in `docs/agent/install.md`: run `supabase db push --remote=<ref> --agent no` only when `supabase/migrations/` changed, and deploy functions only when `supabase/functions/` changed. If an older install record has no commit, do this once as a catch-up and then record the current `main` commit. After each app update, record the new `main` commit in `docs/agent/install.md`.
2. Do not turn on CAPTCHA solely for the personal install.
3. Tell the user that the free project may pause after a period of inactivity and that opening the Supabase dashboard resumes it. Check the current pause rule on Supabase's official page first.
