# Social login apps

Used by `work-ticket` for the login ticket (section "Development") and by `deploy-service` step 3 (section "Production"). `~/.start-creation/docs/PROJECT_CREATION.md` ("로그인") is the source for which methods exist and their conditions. Build only the methods in `answers.summary` of `.start-creation/state.json` (`google`, `kakao`, `apple` set to `yes`).

Same message rules as `create-project`'s `SETUP.md`: plain Korean (해요체), one idea per sentence, each service in its own `##` section, buttons named from the current screen, no promise of when you will ask again. Replace every `{...}` from the current screen. Never ask for a key, secret or password in chat.

## Development

The AI registers the apps itself in the provider consoles. The user does only what the AI cannot: sign in to each console, verify their identity or pay where the provider asks (Kakao identity check, Apple developer membership), and make the secret values (press the create button for Google and Apple, the copy button for Kakao). Consoles are websites, so drive them with the in-app browser of the host, the same tools as "Browser steps" in the `start-creation` skill (Codex: `cua.createBrowserTab("iab", ...)`; Claude Code Desktop: `mcp__Claude_Browser__*`). Use computer use only for native apps, never for these sites. The user signs in inside that same browser, so the session stays there.

1. Check that the in-app browser tools are callable now (Codex: the computer-use tool with `cua.createBrowserTab`; Claude Code Desktop: `mcp__Claude_Browser__*`, loaded with one ToolSearch call). Nothing earlier in the flow turns them on for this project. In Claude Code Desktop the tools come with the app and need no setting; L0 is then only for a hidden pane (check `tabs_context` before asking the user to sign in). If they are not callable, send message L0 for the user's client, wait for the reply and check again. If they are still not callable, stop and say so plainly; do not switch to computer use, another browser or a manual walkthrough.
2. Prepare what needs no account:
   - In `supabase/config.toml`, add an `[auth.external.<provider>]` block per chosen method with `enabled = true`, `client_id = "env(...)"` and `secret = "env(...)"`, and the local redirect address. Kakao requests `account_email` (required consent) with the profile items.
   - Mobile and desktop apps: also add the app's own return address (its scheme, `<scheme>://**`; for Expo the `scheme` in `app.json`) to `[auth] additional_redirect_urls`, or sign-in never comes back to the app. On an Android emulator run `adb reverse tcp:54321 tcp:54321` first, so the callback address reaches this computer.
   - Create `supabase/.env` with two empty lines per method, `SUPABASE_AUTH_EXTERNAL_<GOOGLE|KAKAO|APPLE>_CLIENT_ID=` and `..._CLIENT_SECRET=`, and use these names in `config.toml`. Write and check it with shell commands that print no value, never with your file tools: a file you opened with them can be shown to you again after the user changes it. Check that Git ignores it before writing; add it to `.gitignore` if not.
   - The callback address to register is `http://127.0.0.1:54321/auth/v1/callback`. Check it against `supabase status`.
3. Open each chosen console in the in-app browser and send message L1. Wait for the reply.
4. Register the apps yourself: project and consent screen (Google), app and Kakao Login with the callback (Kakao), identifier with Sign in with Apple (Apple). Read each provider's current official setup page and Supabase's guide for it first. Do not ask before any of it: L1 told the user you would, and their reply covers it. The table "Buttons in the consoles" below says which buttons you press and which you leave. Choose every name, type and address yourself, and put none of them in a question. Never fill or submit a payment, identity or password screen.
5. **Stop before any secret appears.** Do not click the button that creates or reveals a client secret or key, and do not take a screenshot or read the page while one is shown. Never ask whether to create it (for Google: fill in the whole client form and leave its create button unpressed). Leave each console on the screen just before the secret (Kakao is the one exception, below) and send message L2 as written.
   - Google and Apple: the user only presses the button that creates the value; you download the file and the tool puts it in (step 6). Do not open `supabase/.env` for them.
   - Kakao has no file: the user presses the copy button of the client secret and the tool takes it from the clipboard (step 6). Do not press it yourself: the in-app browser keeps its own clipboard, which the tool cannot read (from Codex's documentation; not verified). In the REST API key's edit window the secret does not show at first, only after saving and opening the window again. So enter the callback there, save, and note the REST API key (not secret); then, as your very last step, open the window again by clicking by name, with no snapshot or screenshot, and leave it open for the user.
6. When the user replies, download each Google or Apple file yourself with the in-app browser, by clicking the download button by its name only: take no snapshot or screenshot and read nothing while a secret is on the screen, then close that window. L2 told the user you would, so their reply is the approval for these files: do not ask again, and never ask the user to press the download button before you have clicked it yourself. The table "Getting the file" below says what to do when the file does not arrive. Put each file in with the tool. It prints no secret; never open or print the file yourself.
   - Google: `node ~/.start-creation/scripts/put-login-secret.mjs google <the new client_secret_*.json in Downloads> supabase/.env`. The tool removes the downloaded file; if it says it could not, remove that one file.
   - Apple: `node ~/.start-creation/scripts/put-login-secret.mjs apple <the new AuthKey_*.p8> supabase/.env --team-id <Team ID> --client-id <Services ID>`. Then move the key file out of Downloads to a folder outside the project.
   - Kakao: `node ~/.start-creation/scripts/put-kakao-secret.mjs supabase/.env --client-id <REST API key>`. It saves what the user copied and empties the clipboard. In Codex run it outside the sandbox: inside it the clipboard cannot be read. Never read the clipboard yourself.
   - A tool got no value (no file arrived either way, or still no secret on the clipboard after asking for the copy once more): send message L3.
   Then check that every line of `supabase/.env` has a value without printing it, restart local Supabase and sign in with each method in the running app. A method that fails is not done.
7. Kakao: start its business app conversion in step 4 when the identity check is done; it can take days. Do not wait: finish the ticket with the other methods, keep the Kakao code behind its config and record it in the ticket. When it is approved, turn email to required consent and check again. If it is refused, connect Kakao without email: set "Allow users without an email" in the Kakao provider settings, ask the email on first sign-in if the service needs it, and record the assumption.
8. Apple on the web needs a signing key file; the tool of step 6 turns it into the secret. The secret expires after six months: write the date the tool prints in the ticket and tell the user in one line. Not yet verified with a real Apple account. Apple inside the mobile app needs no secret, key file or `.env` line: put the app's bundle identifier in `client_id` yourself (`config.toml`, and the production project) and leave Apple out of L2.

### Buttons in the consoles

The user's reply to L1 is their approval for every row marked "you". Do not ask for it again, do not ask "may I continue?" between screens, and do not report between screens: one message when you stop (L2).

| Button or screen | Who | Rule |
| --- | --- | --- |
| Fields: names, types, callback and site addresses | you | Choose them yourself; put none of them in a question. |
| Save, create (project, app, identifier, client), add, enable, next, continue | you | Press without asking. |
| The provider's required terms that block the work | you | L1 covers it. |
| Submitting Kakao's business app conversion, after the user's identity check | you | Step 7. |
| The button that creates or reveals a client secret or key (Google and Apple: create; Kakao: copy) | the user | Step 5: leave it unpressed. |
| The download button of the file that holds it (Google: JSON download; Apple: the key's download) | you | Step 6, after the user's reply to L2. Not the row above: the secret is already made. |
| Sign-in, identity check, payment, password | the user | Never fill or submit them. |
| Moving a Google app from testing to production | not now | `deploy-service` does it ("Production"). |
| Deleting or overwriting something that already exists in the console, or anything that costs | ask | `ASKING.md`. |
| A permission prompt of the host app (for example to allow the browser, or to allow a download) | the user | Not yours to answer: ask for it in one line, then go on ("Getting the file"). |

### Getting the file

| What you see after clicking the download button | You do |
| --- | --- |
| The host app asks to allow a download | Ask the user in one line to press its allow button. This is not a failure. After their reply, look in Downloads first (file names only): the file often arrives by itself. Click the button again only if no new file is there. |
| A new `client_secret_*.json` (Google) or `AuthKey_*.p8` (Apple) in Downloads | Run the tool of step 6. |
| You could not click the button (Claude Code Desktop: not verified), or a second click brought no file | Only now ask the user to press the download button, naming it from the screen, in one line. Apple: a key downloads once; if it is gone, L3 says to create a new one. |
| You have not clicked it yet | Do not ask the user to press it. Click it. |

### L0. Turn on the in-app browser

Send only the part for the user's client and operating system. Name the menu and switch from the current screen.

````markdown
로그인 앱 등록은 제가 앱 안의 브라우저로 할게요. 그러려면 브라우저 기능을 켜야 해요.

## 브라우저 기능 켜기
1. {Codex: 설정 → 'Computer Use'를 켜는 순서 / Claude Code 데스크톱: 브라우저 창을 보이게 하는 키(맥 Command+Shift+B, 윈도우 Ctrl+Shift+B) 또는 옆 창의 지구본 버튼}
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

모두 끝나면 "다 했어요"라고 알려 주세요. 그러면 입력과 '저장'·'만들기'·'다음' 같은 버튼 누르기, 꼭 필요한 약관 동의까지 제가 이어서 해요. 비밀 값을 만드는 버튼과 결제는 직접 해 주셔야 해요.
````

### L2. Get the secret values

Keep only the chosen methods. Name each button and value from the current screen.

````markdown
앱 등록을 마쳤어요. 마지막으로 비밀 값이 필요해요. 비밀 값은 본인만 알아야 해요. AI에게 보내지 마세요.

## 구글
1. 브라우저의 구글 화면에서 '{만들기 버튼 이름}' 버튼을 눌러 주세요.
2. 나온 창은 닫지 말고 그대로 두세요. '{다운로드 버튼 이름}' 버튼은 제가 눌러 파일을 받을게요.

## 애플
1. {키를 만드는 버튼 순서}
2. 다음 화면은 그대로 두세요. '{다운로드 버튼 이름}' 버튼은 제가 눌러 파일을 받을게요.

## 카카오
1. 열려 있는 카카오 창에서 **클라이언트 시크릿 → 카카오 로그인 → 코드**를 복사해 주세요.
2. 다른 것을 복사하지 말고 바로 진행해 주세요.

모두 끝나면 "다 했어요"라고 알려 주세요. 파일을 받을 때 앱이 허용을 물으면 '{허용 버튼 이름}' 버튼을 눌러 주세요.
````

Keep the last sentence only when Google or Apple is chosen.

### L3. Only when a tool got no value

Google and Kakao only. Apple has no value to copy, because its secret is made from the key file: ask the user to press the key's download button themselves and run the tool on that file. A key can be downloaded once; if the file is lost, have them create a new key.

First open `supabase/.env` in the system text editor (`open -e` on macOS, `notepad` on Windows). In Codex run that command outside the sandbox (ask for that permission): inside it, it fails. Check that it succeeded. A file path alone is not an instruction: if the editor did not open, open the folder with the file selected instead (`open -R <full path>` on macOS, `explorer /select,<full path>` on Windows; in Codex outside the sandbox too) and use the by-hand lines. Repeat lines 1 and 3 for each value that is still empty.

````markdown
비밀 값을 직접 넣어 주세요. AI에게는 보내지 마세요.

1. 브라우저에서 '{비밀 값 이름}'을 복사해 주세요.
2. 제가 {편집기 이름}에 빈칸을 열어 두었어요: {파일 위치}
3. `{변수 이름}=` 뒤에 붙여 넣고 저장해 주세요({붙여넣기 키}, 저장은 {저장 키}). 이 파일은 이 컴퓨터에만 있고 인터넷에 올라가지 않아요.

끝나면 "다 했어요"라고 알려 주세요.
````

By hand, only when the editor did not open: put these in place of the "제가 … 열어 두었어요" line and renumber. If the folder did not open either, write the first line as "Finder를 열고 Command+Shift+G를 누른 뒤 `{supabase 폴더 위치}`를 붙여 넣고 Enter를 눌러 주세요." On macOS a double click opens `.env` in 텍스트 편집기 (its default app, checked on macOS 26.6.2). On Windows write 파일 탐색기, and as the second line "`.env` 파일을 두 번 누르고, 무엇으로 열지 물으면 '메모장'을 골라 주세요." (not verified).

````markdown
1. 제가 파일이 있는 폴더를 열었어요.
2. `.env` 파일을 두 번 눌러 열어 주세요. 파일이 안 보이면 Command+Shift+. 을 먼저 눌러 주세요.
````

## Production

Run from `deploy-service` after the production address exists. Same division of work as "Development": the AI registers a second app per method in the in-app browser (do not reuse the development app) with the production Supabase callback `https://<project-ref>.supabase.co/auth/v1/callback` and the production site address, and stops before any secret. The user signs in and presses the create and copy buttons. Then:

- Google and Apple: download the file as in step 6 and send it straight to the production project: `node ~/.start-creation/scripts/put-login-secret.mjs <google|apple> <file> supabase:<project ref>` (Apple with the same two options and the same key file as development). It changes only that sign-in method and prints no secret. In Codex run it outside the sandbox.
- Kakao: `node ~/.start-creation/scripts/put-kakao-secret.mjs supabase:<project ref> --client-id <production REST API key>`, outside the sandbox in Codex. It turns "Allow users without an email" off, so turn it on afterwards when step 7 needs it.
- A tool got no value: for Google and Kakao open the Supabase dashboard's provider settings (Authentication > Providers) for the user to paste it there; for Apple get the key file as L3 says.

Never put production values in a file in the project.

Then, per method:

- Google: move the app from testing to production on its audience screen. Basic profile and email need no Google review; check the current rule first.
- Kakao: the production app needs the same personal developer business app conversion for email.
- Apple: add the production domain and callback to the Services ID (web). For the mobile app, the store build uses the same identifier.

Check sign-in on the production address with each method before reporting the deployment done. Send the sign-in and secret messages in the same style as L1 and L2.
