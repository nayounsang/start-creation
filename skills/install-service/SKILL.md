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
| Uses Nest (`apps/api/`) | Send: "내 기기에서 쓰는 기능은 지원 예정이에요. nayounsang722@gmail.com으로 요청해주세요." Stop. |
| Personal web | Steps 2, 3 (web), 4. |
| Personal desktop app | Steps 2, 3 (desktop), 4. |
| Personal mobile app | Steps 2, 3 (mobile), 4. |

If `docs/agent/install.md` already exists, the service is set up: run only the "update" part of its step 3 for the current `main`, then report. Not every ticket has to be done: say which are left and that they arrive with each update.

## 2. Checks and real data

1. Connect GitHub as the `work-ticket` skill says under "Pick the ticket" (only what is missing). Update `main` with a fast-forward pull. Work on `chore/install` for the files this skill adds. `pnpm install`, `pnpm verify`, with the Node of `NODE.md`. A failed check stops here; fix it first.
2. If the project has `supabase/`: the user's real data must not live in the development database, which tickets may reset. Create one remote Supabase project for it exactly as `deploy-service` step 3 items 1, 2, 3 and 6 say (free plan; ask only if it costs money). Set the Auth site URL and redirect URLs to the address of step 3. If the project has social login, register the apps for that address with `AUTH.md` of `work-ticket` ("Production"). Tell the user that a free project can pause when nobody uses it for a while, and that opening the Supabase dashboard resumes it; check that rule on the official page first.

## 3. Set it up

### Web

1. Build the app from `main` with the remote values (step 2) into `.start-creation/installed/` (`vite build --outDir`). `.start-creation/` is already ignored by Git.
2. Make a launcher on the operating system's real Desktop, named after the service: `<name>.command` on macOS, `<name>.cmd` on Windows. It runs `vite preview --outDir .start-creation/installed --port <fixed free port> --strictPort` in the project folder through `nvm` and opens the address in the default browser. Use the same fixed port every time, because login redirects and saved browser data depend on it.
3. Double-click the launcher yourself once (or run it) and check the main flow with the project's browser tools.
4. Update: build into `.start-creation/installed/` again. The launcher stays.

### Desktop

1. `pnpm make` from `main`. Do not sign or notarize; a build made on this computer opens without the download warning. Check the result yourself: on macOS run `codesign --verify` and `spctl` on the `.app`; if the system would block it, sign it ad hoc (`codesign --force --deep -s -`).
2. macOS: copy the `.app` to `~/Applications` (no admin password needed). Windows: run the built installer for the current user. Then open it yourself and check the main flow with Playwright Electron.
3. Tell the user where to find it (Launchpad or Start menu) and that only this computer can open it.
4. Update: make and copy or install again, after closing the running app.

### Mobile

1. Check `eas whoami` as `create-project`'s `SETUP.md` "Checking a sign-in yourself" says; if it fails, ask for the Expo sign-in from `create-project`'s `SETUP.md` P2. `eas init` and `eas update:configure`. Add a `personal` build profile with `"distribution": "internal"`, channel `personal`, and `"android": { "buildType": "apk" }`. If the app uses the server, set its `EXPO_PUBLIC_` values for the remote project in EAS as `deploy-service` step 5 says, and give this profile `"environment": "production"`.
2. Android: `eas build --platform android --profile personal`. Send the install link or QR code from the build page and tell the user how to allow the install on their phone (one step at a time, from what their screen shows).
3. iPhone: this needs a paid Apple Developer account (yearly fee). Tell the user the cost and ask whether they want it. If yes, guide the purchase (only they can do it), then `eas device:create` to register their iPhone (they open the link on the phone), then `eas build --platform ios --profile personal` and send the install link. Tell them to turn on Developer Mode on the iPhone when it asks. If they do not want the cost, say: "아이폰에서 쓰는 방법은 지원 예정이에요." and finish Android only.
4. Update: if the app uses the server, first make sure the `personal` profile has `"environment": "production"` and EAS holds every `EXPO_PUBLIC_` value the app needs now (item 1; an earlier install may lack both, and a new feature may add a value). Then, when only JavaScript changed (the native fingerprint is the same), `eas update --channel personal --environment production`; the app gets it on the next start. When the native side changed, build again and send the new install link. Read the current free build limits on Expo's pricing page and note them in `docs/agent/costs.md`.

## 4. Finish

1. Write `docs/agent/install.md`: which way (web, desktop, mobile), the launcher or app location, the fixed port, the Supabase project ref and region when present, the EAS project and channel, how to update, and every assumption. No keys or passwords.
2. Commit, open the pull request and merge it as `AGENTS.md` says.
3. Tell the user how to open the service from now on (the Desktop launcher, the app icon, or the app on their phone), where their data is kept, the costs, and that every finished feature reaches their device when `work-ticket` merges it.
