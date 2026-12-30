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

For deployment, group missing account requests for Supabase (if the project has `supabase/`) and Vercel (web only) after checking existing connections. Reuse only their relevant P1 and P2 instructions from `create-project/SETUP.md`. Skip connected accounts.

## 3. Supabase (only when the project has `supabase/`)

1. Check `supabase projects list --agent no`. If it fails, ask for the sign-in with the terminal and Supabase parts of `create-project`'s `SETUP.md` P2, then continue. For personal installation, include the Supabase signup from P1 if needed. Once the project exists, add the official Supabase plugin and MCP scoped to that project if missing.
2. Create the remote project on the free plan, in the region closest to the plan's audience, without asking for approval; record the region as an assumption. Tell the user once that it is free and go on without waiting. Ask first only if creating it would cost money. The database password goes only to GitHub, never to chat or files: in one shell command, generate it into `SUPABASE_DB_PASSWORD` without printing it (`node -e` with `crypto.randomBytes`), create the project with `--db-password "$SUPABASE_DB_PASSWORD" -o json`, read the project ref from that output, and run `node ~/.start-creation/scripts/put-supabase-ci-secrets.mjs --project-ref <ref>`. The tool gives the repository the Supabase CLI's own sign-in token, the password and the ref, and prints no secret. In Codex run it outside the sandbox.
3. `supabase link`, then `supabase db push` and `supabase functions deploy`, always with `--agent no`. Set function secrets with `supabase secrets set`; never commit them. Then add `.github/workflows/supabase-deploy.yml` from Supabase's official GitHub Actions guides ("Edge Functions: GitHub Actions", "Managing Environments"): on pushes to `main` that change `supabase/`, `supabase/setup-cli`, then `supabase link --project-ref ${{ vars.SUPABASE_PROJECT_ID }}`, `supabase db push` and `supabase functions deploy`, with `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD` from the secrets. From then on every database or function change goes online when it is merged; tickets never touch the online project.
4. Set the Auth site URL and redirect URLs to the production address once it is known (step 4, 5 or 5D; for mobile and desktop, the app's own sign-in return address), and turn on CAPTCHA for sign-up as PROJECT_CREATION.md says.
5. If the project has social login, register the production apps and finish each provider's public step with `AUTH.md` of `work-ticket` (section "Production"), after the production address is known. Login does not work for the public before this is done.
6. Run `supabase db advisors` against the remote project and fix every security finding.

The message of item 2 also says: "일주일 동안 거의 안 쓰면 멈출 수 있어요. 원하지 않으면 Supabase 요금제를 {가격} {플랜 이름} 플랜으로 업그레이드가 필요해요." Fill in the cheapest plan whose projects do not pause, from Supabase's current pricing page, and check the pause rule there.

Development keeps using the local Supabase (`supabase start`). There is one remote project, the production one. No preview databases.

## 4. Web on Vercel

1. Check `vercel whoami`. If it fails, ask for the sign-in with the terminal and Vercel parts of `create-project`'s `SETUP.md` P2, then continue.
2. Say this once, then go on without waiting: "Vercel 무료 요금제는 개인·비상업용이에요. 이 서비스로 돈을 번다면 유료 요금제로 바꿔야 해요." Check the current terms on Vercel's page first.
3. A project without `next.config.ts` (React SPA): add `vercel.json` with the security headers PROJECT_CREATION.md lists (CSP, HSTS, frame-ancestors, X-Content-Type-Options) and a rewrite of every path to `index.html` for the router. A project with `next.config.ts` (Next.js): add no `vercel.json`; the headers are already there. Put the preview image at `app/opengraph-image.png`.
4. `vercel link --yes`, then add only public values (`VITE_` or `NEXT_PUBLIC_` variables such as the Supabase URL and public key) with `vercel env add` for production. Get the public key only with `node ~/.start-creation/scripts/supabase-public-key.mjs <ref>`, never with `supabase projects api-keys` alone: that lists the secret keys too. Never add a server key to Vercel.
5. `vercel deploy --prod`. For Next.js, then set `NEXT_PUBLIC_SITE_URL` to the production address and deploy once more, so shared links, `robots.txt` and the sitemap use it. Open the production address with the project's browser tools and walk through every ticket's "how to check on screen" steps. Check the headers and the console. A failure is not done.
6. Automatic deployment: `vercel git connect`, production branch `main`. Turn preview deployments off: there is no preview database.

## 5. Mobile through EAS

1. Check `eas whoami`. If it fails, ask for the Expo sign-in from `SETUP.md` P2.
2. `eas init`, `eas build:configure` and `eas update:configure`. Use the plan's name for the bundle identifier and package (already set by `create-project`). EAS does not get the project's `.env` files, because Git ignores them: set every `EXPO_PUBLIC_` value the app needs in production (such as the Supabase URL and public key) with `eas env:set --name <name> --value <value> --environment production --visibility plaintext`, give the production build profile in `eas. Get the Supabase public key with `supabase-public-key.mjs` as in "Web on Vercel".json` `"environment": "production"`, and run every `eas update` with `--environment production`. A server key is never an `EXPO_PUBLIC_` value.
3. Send the store accounts message from `STORE.md` (S1). The Apple and Google developer accounts cost money and only the user can buy them. Continue with what does not need them; never wait in silence.
4. `eas build --platform all --profile production`. When the accounts are ready, `eas submit` to TestFlight internal testing and the Google Play internal testing track. Google requires the very first Android upload in Play Console by hand; follow `STORE.md` for that step.
5. Install the build from internal testing on the user's device only with their help (`STORE.md` S2), and walk through the main flow with Maestro on a simulator first. On Windows there is no iPhone simulator: walk through it on an Android emulator, and ask the user to check the iPhone build from TestFlight themselves.
6. Automatic deployment: add an EAS Workflow in `.eas/workflows/` that runs on pushes to `main`. When only JavaScript changed (the native fingerprint is the same), it sends an EAS Update; when the native side changed, it builds and submits to internal testing. Copy the job structure from Expo's current official workflow example; do not invent job types. The user connects the GitHub repository on expo.dev once (S2).
7. Then send `STORE.md` S3 about testers and store review. Do not submit for review yourself.

## 5D. Desktop: signed download

Signing is what lets other people install the app without a warning. It costs money and only the user can buy it. `DESKTOP.md` in this skill's folder has the messages and what to buy; check prices and conditions on the official pages first.

1. Send `DESKTOP.md` D1: the cost of signing for Mac and Windows, and the choice of which computers to support. Wait for the user's choice and approval. A platform they do not pay for is not offered for download; say so plainly. Continue with what does not need the accounts; never wait in silence.
2. Guide the purchase with D2 (Mac) and D3 (Windows), one screen at a time. Keys, certificates and passwords never go into chat or files: the user saves them where D2 and D3 say, and you store them as GitHub Actions secrets with `gh secret set` reading from that place, without printing them.
3. Downloads must be public while the code repository stays private: create a public repository `<name>-releases` with only a short README, and publish there.
4. Configure Electron Forge from its official docs: `osxSign` and `osxNotarize` (notarytool with an App Store Connect API key) for Mac, Windows signing with the chosen service (`@electron/windows-sign`), and `@electron-forge/publisher-github` to `<name>-releases` as a draft. Keep the example's makers and Fuses.
5. Add a GitHub Actions workflow that runs on pushes to `main` when `package.json`'s version changed: build on `macos-latest` and `windows-latest`, sign, notarize and publish, then turn the draft into a release. Raise the version in the same pull request as each released change (patch for fixes, minor for features); `work-ticket` does this for later tickets once `docs/agent/deploy.md` exists.
6. Run the first release. Download each file from the public release page on this computer, install it, and check that the system shows no warning (`spctl -a -vv` on Mac; the signature in the file's properties on Windows) and that the main flow works with Playwright Electron. A warning is not done.
7. Do not set up automatic updates inside the installed app, and do not mention them to the user; the operator handles that.

## 6. Automatic deployment from GitHub and finishing

1. Supabase migrations: ask the user to connect the GitHub repository in the Supabase dashboard with deployment to production on `main` (one screen; name its buttons from what you see). Add `scripts/check-migrations.mjs` to `pnpm verify`: it fails when a new migration drops, truncates, renames or deletes, or alters a column type, unless the file has a `-- confirmed-destructive: <YYYY-MM-DD>` line. Add that line only after the user approved that exact change in plain words (what data changes and that it cannot be undone).
2. Write `docs/agent/deploy.md`: the production address (for desktop, the release page), the Supabase project ref and region, the Vercel project, EAS project or releases repository and signing services, what deploys automatically on `main`, and every assumption. No keys or passwords.
3. Commit, open the pull request as `AGENTS.md` says, and merge only through the normal flow.
4. Tell the user: the address anyone can open (web), how testers get the app (mobile), or the download page (desktop), that every finished feature now goes online when it is merged, the costs from `docs/agent/costs.md`, and the assumptions. A custom domain is not supported yet; do not offer it.
