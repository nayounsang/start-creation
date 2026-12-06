# Social login apps

Used by `work-ticket` for the login ticket (section "Development") and by `deploy-service` step 3 (section "Production"). `~/.start-creation/docs/PROJECT_CREATION.md` ("로그인") is the source for which methods exist and their conditions. Build only the methods in `answers.summary` of `.start-creation/state.json` (`google`, `kakao`, `apple` set to `yes`).

Same message rules as `create-project`'s `SETUP.md`: plain Korean (해요체), one idea per sentence, each service in its own `##` section, buttons named from the current screen, no promise of when you will ask again. Replace every `{...}` from the current screen. Never ask for a key, secret or password in chat.

## Development

The AI registers the apps itself in the provider consoles. The user does only what the AI cannot: sign in to each console, verify their identity or pay where the provider asks (Kakao identity check, Apple developer membership), and handle the secret values. Consoles are websites, so drive them with the in-app browser of the host, the same tools as "Browser steps" in the `start-creation` skill (Codex: `cua.createBrowserTab("iab", ...)`; Claude Code Desktop: `mcp__Claude_Browser__*`). Use computer use only for native apps, never for these sites. The user signs in inside that same browser, so the session stays there.

1. Check that the in-app browser tools are callable now (Codex: the computer-use tool with `cua.createBrowserTab`; Claude Code Desktop: `mcp__Claude_Browser__*`, loaded with one ToolSearch call). Nothing earlier in the flow turns them on for this project. In Claude Code Desktop the tools come with the app and need no setting; L0 is then only for a hidden pane (check `tabs_context` before asking the user to sign in). If they are not callable, send message L0 for the user's client, wait for the reply and check again. If they are still not callable, stop and say so plainly; do not switch to computer use, another browser or a manual walkthrough.
2. Prepare what needs no account:
   - In `supabase/config.toml`, add an `[auth.external.<provider>]` block per chosen method with `enabled = true`, `client_id = "env(...)"` and `secret = "env(...)"`, and the local redirect address. Kakao requests `account_email` (required consent) with the profile items.
   - Create `supabase/.env` with one empty line per value (`SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=` and so on). Check that Git ignores it before writing; add it to `.gitignore` if not.
   - The callback address to register is `http://127.0.0.1:54321/auth/v1/callback`. Check it against `supabase status`.
3. Open each chosen console in the in-app browser and send message L1. Wait for the reply.
4. Register the apps yourself: project and consent screen (Google), app and Kakao Login with the callback (Kakao), identifier with Sign in with Apple (Apple). Read each provider's current official setup page and Supabase's guide for it first. Never fill or submit a payment, identity or password screen.
5. **Stop before any secret appears.** Do not click the button that creates or reveals a client secret or key, and do not take a screenshot or read the page while one is shown. Client IDs that the console shows on its normal pages are not secret, but treat every value in `supabase/.env` the same: the user pastes them. Leave each console on the screen just before the secret, open `supabase/.env` in the system text editor (`open -e` on macOS, `notepad` on Windows) and send message L2.
6. When the user replies, check that every line of `supabase/.env` has a value without printing it, restart local Supabase and sign in with each method in the running app. A method that fails is not done.
7. Kakao: start its business app conversion in step 4 when the identity check is done; it can take days. Do not wait: finish the ticket with the other methods, keep the Kakao code behind its config and record it in the ticket. When it is approved, turn email to required consent and check again. If it is refused, connect Kakao without email: set "Allow users without an email" in the Kakao provider settings, ask the email on first sign-in if the service needs it, and record the assumption.
8. Apple on the web needs a signing key file. Let the user download it and keep it outside the project; follow Supabase's current Apple guide to turn it into the secret without opening the key file yourself. Not yet verified in a real run. Apple inside the mobile app needs no secret.

### L0. Turn on the in-app browser

Send only the part for the user's client and operating system. Name the menu and switch from the current screen.

````markdown
로그인 앱 등록은 제가 앱 안의 브라우저로 할게요. 그러려면 브라우저 기능을 켜야 해요.

## 브라우저 기능 켜기
1. {Codex: 설정 > 'Computer Use'를 켜는 순서 / Claude Code 데스크톱: 브라우저 창을 보이게 하는 키(맥 Command+Shift+B, 윈도우 Ctrl+Shift+B) 또는 옆 창의 지구본 버튼}
2. 컴퓨터가 허용을 물으면 '{허용 버튼 이름}' 버튼을 눌러 주세요.

켰으면 "다 했어요"라고 알려 주세요.
````

### L1. Sign in to the consoles

Keep only the chosen methods, in this order.

````markdown
로그인이 필요해요. 이후엔 제가 진행할 수 있어요. 제가 앱 안의 브라우저에 화면을 열어 두었어요.

## 구글
1. 열린 Google Cloud 화면에서 구글 계정으로 로그인해 주세요.

## 애플
1. 열린 Apple Developer 화면에서 로그인해 주세요.
2. 개발자 계정(유료)이 없으면 화면의 안내대로 가입해 주세요. 보안으로 인해 결제는 AI가 진행하면 안 되고 직접 해 주셔야 해요.

## 카카오
1. 열린 카카오 디벨로퍼스 화면에서 카카오 계정으로 로그인해 주세요.
2. 본인인증을 물으면 직접 해 주세요. 카카오의 승인에 필요해요.

모두 끝나면 "다 했어요"라고 알려 주세요.
````

### L2. Put in the secret values

Keep only the chosen methods. Name each button and value from the current screen.

````markdown
앱 등록을 마쳤어요. 마지막으로 비밀 값을 넣어 주세요. 비밀 값은 본인만 알아야 해요. AI에게 보내지 마세요.

## 구글
1. 브라우저의 구글 화면에서 '{만들기 버튼 이름}' 버튼을 눌러 주세요.
2. 나온 '{ID 이름}'과 '{비밀 값 이름}'을 복사해 주세요.

## 애플
1. {키 파일을 내려받는 버튼 순서}
2. {키 파일을 비밀 값으로 바꾸는 순서}

## 카카오
1. 브라우저의 카카오 화면에서 '{비밀 값 이름}'을 만들고 복사해 주세요.

## 값 넣기
1. 제가 {편집기 이름}에 빈칸을 열어 두었어요: {파일 위치}
2. 각 줄의 `=` 뒤에 맞는 값을 붙여 넣고 저장해 주세요({붙여넣기 키}, 저장은 {저장 키}).
3. 이 파일은 이 컴퓨터에만 있고 인터넷에 올라가지 않아요.

모두 끝나면 "다 했어요"라고 알려 주세요.
````

## Production

Run from `deploy-service` after the production address exists. Same division of work as "Development": the AI registers a second app per method in the in-app browser (do not reuse the development app) with the production Supabase callback `https://<project-ref>.supabase.co/auth/v1/callback` and the production site address, and stops before any secret. The user signs in, then copies each secret into the Supabase dashboard's provider settings (Authentication > Providers), which you open for them. Never put production values in a file in the project.

Then, per method:

- Google: move the app from testing to production on its audience screen. Basic profile and email need no Google review; check the current rule first.
- Kakao: the production app needs the same personal developer business app conversion for email.
- Apple: add the production domain and callback to the Services ID (web). For the mobile app, the store build uses the same identifier.

Check sign-in on the production address with each method before reporting the deployment done. Send the sign-in and secret messages in the same style as L1 and L2, with the Supabase dashboard in place of "값 넣기".
