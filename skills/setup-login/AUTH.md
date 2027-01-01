# Social login apps

Used by `setup-login` for development sign-in (section "Development") and by `deploy-service` step 3 (section "Production"). `~/.start-creation/docs/PROJECT_CREATION.md` ("로그인") is the source for which methods exist and their conditions. Build only the methods in `answers.summary` of `.start-creation/state.json` (`google`, `kakao`, `apple` set to `yes`).

Same message rules as `create-project`'s `SETUP.md`: plain Korean (해요체), one idea per sentence, each service in its own `##` section, buttons named from the current screen, no promise of when you will ask again. Replace every `{...}` from the current screen. Never ask for a key, secret or password in chat.

## Development

The AI registers the apps itself in the provider consoles. The user does only what the AI cannot: sign in to each console, verify their identity or pay where the provider asks (Kakao identity check, Apple developer membership), and make the secret values (press the create and download buttons for Google and Apple, the copy button for Kakao). Consoles are websites, so drive them with the in-app browser of the host, the same tools as "Browser steps" in `skills/start-creation/design/preview.md` (Codex: `cua.createBrowserTab("iab", ...)`; Claude Code Desktop: `mcp__Claude_Browser__*`). Use computer use only for native apps, never for these sites. The user signs in inside that same browser, so the session stays there.

1. Check that the in-app browser tools are callable now (Codex: the computer-use tool with `cua.createBrowserTab`; Claude Code Desktop: `mcp__Claude_Browser__*`, loaded with one ToolSearch call). Nothing earlier in the flow turns them on for this project. In Claude Code Desktop the tools come with the app and need no setting; L0 is then only for a hidden pane (check `tabs_context` before asking the user to sign in). If they are not callable, send message L0 for the user's client, wait for the reply and check again. If they are still not callable, stop and say so plainly; do not switch to computer use, another browser or a manual walkthrough.
2. Prepare what needs no account:
   - Read only the chosen provider modules: `AUTH/providers/google.md`, `AUTH/providers/kakao.md`, and `AUTH/providers/apple.md`. They own provider-specific console steps, callback settings, secret handling and exceptions. Apply their development instructions here and their production instructions in `Production`.
   - In `supabase/config.toml`, add an `[auth.external.<provider>]` block per chosen method with `enabled = true`, `client_id = "env(...)"` and `secret = "env(...)"`, and the local redirect address.
   - Mobile and desktop apps: also add the app's own return address (its scheme, `<scheme>://**`; for Expo the `scheme` in `app.json`) to `[auth] additional_redirect_urls`, or sign-in never comes back to the app. On an Android emulator run `adb reverse tcp:54321 tcp:54321` first, so the callback address reaches this computer.
   - Preserve existing settings and credentials. Add only missing entries to the ignored `supabase/.env` (two per method), `SUPABASE_AUTH_EXTERNAL_<GOOGLE|KAKAO|APPLE>_CLIENT_ID=` and `..._CLIENT_SECRET=`, and use these names in `config.toml`. Write and check it with shell commands that print no value, never with your file tools: a file you opened with them can be shown to you again after the user changes it. Check that Git ignores it before writing; add it to `.gitignore` if not.
   - The callback address to register is `http://127.0.0.1:54321/auth/v1/callback`. Check it against `supabase status`.
3. Open each chosen console in the in-app browser and send message L1. Wait for the reply.
4. Register the apps yourself using the chosen `AUTH/providers/google.md`, `kakao.md` and `apple.md` modules. Read each provider's current official setup page and Supabase's guide for it first. Do not ask before any of it: L1 told the user you would, and their reply covers it. The table "Buttons in the consoles" below says which buttons you press and which you leave. Choose every name, type and address yourself, and put none of them in a question. Never fill or submit a payment, identity or password screen.
5. **Stop before any secret appears.** Do not click the button that creates or reveals a client secret or key, and do not take a screenshot or read the page while one is shown. Never ask whether to create it (for Google: fill in the whole client form and leave its create button unpressed). Leave each console on the screen just before the secret (Kakao is the one exception, below) and send message L2 as written.
   - Apply each chosen provider module's "Stop before secret" instructions. Leave its console on the screen the module specifies, then send L2.
6. When the user replies, each Google or Apple file is already in Downloads, because L2 had the user press the download button too. Do not take a screenshot or read the page while a secret is on the screen: close that window by clicking its close button by name. Put each file in with the tool. It prints no secret; never open or print the file yourself.
   - Run the selected provider module's secret transfer instructions. Never open or print a secret.
   - A tool got no value (no file arrived either way, or still no secret on the clipboard after asking for the copy once more): send message L3.
   Then check that every line of `supabase/.env` has a value without printing it, restart local Supabase and sign in with each method in the running app. A method that fails is not done.
7. Follow each selected provider module's remaining checks and exceptions. A provider's review or conversion wait must not block methods that are ready.

### Buttons in the consoles

The user's reply to L1 is their approval for every row marked "you". Do not ask for it again, do not ask "may I continue?" between screens, and do not report between screens: one message when you stop (L2).

| Button or screen | Who | Rule |
| --- | --- | --- |
| Fields: names, types, callback and site addresses | you | Choose them yourself; put none of them in a question. |
| Save, create (project, app, identifier, client), add, enable, next, continue | you | Press without asking. |
| The provider's required terms that block the work | you | L1 covers it. |
| Submitting Kakao's business app conversion, after the user's identity check | you | Step 7. |
| The button that creates or reveals a client secret or key (Google and Apple: create, then download the file; Kakao: copy) | the user | Step 5: leave it unpressed. |
| Sign-in, identity check, payment, password | the user | Never fill or submit them. |
| Moving a Google app from testing to production | not now | `deploy-service` does it ("Production"). |
| Deleting or overwriting something that already exists in the console, or anything that costs | ask | `ASKING.md`. |
| A permission prompt of the host app (for example to allow the browser or a download) | the user | Not yours to answer. |

### L0

Read and use `AUTH/turns/L0-enable-browser.md` when this user response is needed. It contains the only message for that turn.

### L1

Read and use `AUTH/turns/L1-sign-in.md` when this user response is needed. It contains the only message for that turn.

### L2

Read and use `AUTH/turns/L2-get-secrets.md` when this user response is needed. It contains the only message for that turn.

### L3

Read and use `AUTH/turns/L3-retry-missing-values.md` when this user response is needed. It contains the only message for that turn.

## Production

Run from `deploy-service` after the production address exists. Read the selected provider modules' production instructions. Register a second app per method in the in-app browser (do not reuse the development app) with the production Supabase callback `https://<project-ref>.supabase.co/auth/v1/callback` and the production site address, and stop before any secret. Use L1 and L2 for user turns.

- Transfer values with the chosen provider module. If a tool cannot transfer a value, use that module's L3 fallback.

Never put production values in a file in the project.

Then finish each selected provider's production checks from its module.

Check sign-in on the production address with each method before reporting the deployment done. Send the sign-in and secret messages in the same style as L1 and L2.
