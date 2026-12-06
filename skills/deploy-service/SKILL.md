---
name: deploy-service
description: Put a public service made by create-project online after all its core feature tickets are done. Deploys Supabase, the web app on Vercel or the mobile app through EAS to internal testing, connects automatic deployment from GitHub, and tells the user what is still needed for store review.
---

# Deploy the service

Run this inside a project made by `create-project`. `~/.start-creation/docs/PROJECT_CREATION.md` ("배포") is the single source; do not invent other hosts or tools. The user is a non-developer: no technical questions. Choose defaults yourself, record assumptions in `docs/agent/deploy.md`, and report them. Write user-facing text in the plan's language, in short plain sentences, without development terms. Ask the user only for what you cannot do: sign up, log in, grant a permission, approve a cost, or operate a device.

## 1. Can this project be deployed?

Read `.start-creation/state.json` (`answers.summary.purpose` and `form`) and the project layout.

| Project | What to do |
| --- | --- |
| `purpose` is not `public` | Do not deploy. Say in one line that a personal service stays on this computer. Stop. |
| Uses Nest (`apps/api/`), any client | Do not deploy anything, not even the web app. Send the message below. Stop. |
| Desktop app | Send the message below. Stop. |
| Web | Steps 2, 3, 4 and 6. |
| Mobile app | Steps 2, 3, 5 and 6. |

The message for Nest and desktop, as one line:

> 서비스를 인터넷에 올리는 기능은 지원 예정이에요. nayounsang722@gmail.com으로 요청해주세요.

Then check that every ticket in `tickets/` has `status: done`. If one is not done, say which feature is left and offer `work-ticket` for it instead. If `docs/agent/deploy.md` already exists, the service is online and merging into `main` deploys it: say so and stop, unless the user asks to fix a broken deployment.

## 2. Checks before anything goes online

1. Follow the global Git workflow: update `main` with a fast-forward pull and work on `chore/deploy`.
2. `nvm use`, `pnpm install`, `pnpm verify`. Run `scripts/check-inventory.mjs` if the project has it. A failed check stops the deployment; fix it first.
3. The privacy policy and terms drafts in `docs/legal/` exist and match `docs/legal/data-inventory.md`. If they are missing, write them as PROJECT_CREATION.md says before going on.
4. Read each service's current free limits and prices from the official pages and update `docs/agent/costs.md` (Supabase, Vercel or EAS, and for mobile the Apple and Google developer fees).

## 3. Supabase (only when the project has `supabase/`)

1. Before creating the remote project, tell the user what it costs (free plan first) and wait for approval. Create it on the free plan in the region closest to the plan's audience; record the region as an assumption. Never put the database password in chat or in files; let the CLI generate and keep it.
2. `supabase link`, then `supabase db push` and `supabase functions deploy`, always with `--agent no`. Set function secrets with `supabase secrets set`; never commit them.
3. Set the Auth site URL and redirect URLs to the production address once it is known (step 4 or 5), and turn on CAPTCHA for sign-up as PROJECT_CREATION.md says.
4. If the project has social login, register the production apps and finish each provider's public step with `AUTH.md` of `work-ticket` (section "Production"), after the production address is known. Login does not work for the public before this is done.
5. Run `supabase db advisors` against the remote project and fix every security finding.

Development keeps using the local Supabase (`supabase start`). There is one remote project, the production one. No preview databases.

## 4. Web on Vercel

1. Check `vercel whoami`. If it fails, ask for the sign-in with the terminal and Vercel parts of `create-project`'s `SETUP.md` P2, then continue.
2. Add `vercel.json` with the security headers PROJECT_CREATION.md lists (CSP, HSTS, frame-ancestors, X-Content-Type-Options) and a rewrite of every path to `index.html` for the router.
3. `vercel link --yes`, then add only public values (`VITE_` variables such as the Supabase URL and public key) with `vercel env add` for production. Never add a server key to Vercel.
4. `vercel deploy --prod`. Open the production address with the project's browser tools and walk through every ticket's "how to check on screen" steps. Check the headers and the console. A failure is not done.
5. Automatic deployment: `vercel git connect`, production branch `main`. Turn preview deployments off: there is no preview database.

## 5. Mobile through EAS

1. Check `eas whoami`. If it fails, ask for the Expo sign-in from `SETUP.md` P2.
2. `eas init`, `eas build:configure` and `eas update:configure`. Use the plan's name for the bundle identifier and package (already set by `create-project`).
3. Send the store accounts message from `STORE.md` (S1). The Apple and Google developer accounts cost money and only the user can buy them. Continue with what does not need them; never wait in silence.
4. `eas build --platform all --profile production`. When the accounts are ready, `eas submit` to TestFlight internal testing and the Google Play internal testing track. Google requires the very first Android upload in Play Console by hand; follow `STORE.md` for that step.
5. Install the build from internal testing on the user's device only with their help (`STORE.md` S2), and walk through the main flow with Maestro on a simulator first.
6. Automatic deployment: add an EAS Workflow in `.eas/workflows/` that runs on pushes to `main`. When only JavaScript changed (the native fingerprint is the same), it sends an EAS Update; when the native side changed, it builds and submits to internal testing. Copy the job structure from Expo's current official workflow example; do not invent job types. The user connects the GitHub repository on expo.dev once (S2).
7. Then send `STORE.md` S3 about testers and store review. Do not submit for review yourself.

## 6. Automatic deployment from GitHub and finishing

1. Supabase migrations: ask the user to connect the GitHub repository in the Supabase dashboard with deployment to production on `main` (one screen; name its buttons from what you see). Add `scripts/check-migrations.mjs` to `pnpm verify`: it fails when a new migration drops, truncates, renames or deletes, or alters a column type, unless the file has a `-- confirmed-destructive: <YYYY-MM-DD>` line. Add that line only after the user approved that exact change in plain words (what data changes and that it cannot be undone).
2. Write `docs/agent/deploy.md`: the production address, the Supabase project ref and region, the Vercel project or EAS project, what deploys automatically on `main`, and every assumption. No keys or passwords.
3. Commit, open the pull request as `AGENTS.md` says, and merge only through the normal flow.
4. Tell the user: the address anyone can open (web) or how testers get the app (mobile), that every finished feature now goes online when it is merged, the costs from `docs/agent/costs.md`, and the assumptions. A custom domain is not supported yet; do not offer it.
