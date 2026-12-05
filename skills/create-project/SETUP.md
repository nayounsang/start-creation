# Setup before the project is created

Run this after the plan is confirmed and before any folder is created. Finish it before `create-project` continues. Only sign-ins can be skipped. Installs cannot.

Setup is three conversation turns: P1, P2, P3. Each P is one turn and one message. Send the message once, as written, with its headings and lists. Never split a P into several messages, and never ask the user to confirm a step in between (no "열었어요" replies). The user replies once after P1 and once after P2. After P3 reports success, project creation starts at once in the same turn, with no reply needed.

## Rules

- The user is not a developer. Use plain Korean (해요체), one idea per sentence. Say what you do, why it helps them, and what happens next.
- Do not use these words with the user: CLI, 명령어, 토큰, 인증, OAuth. Say 프로그램, 허용, 확인, 로그인 instead. Say "터미널" only where the messages below do, and explain it once as "글자만 나오는 창".
- Name each button exactly as it appears on the current screen. Look at the screen before you describe it.
- Send each message as the markdown shown below. Replace every `{...}` with a real value. When a P says to drop a part, drop it and renumber the list. Every service gets its own `##` section; never merge two services into one list.
- Never ask for a password or a key in the chat. If the computer asks for its own password, tell the user to type it themselves.
- Never ask the user to run a command, with one exception: the sign-in lines in P2. For those, tell the user how to open the app's terminal and give exactly one line to paste per step.
- Never promise when or how you will ask again.

## Build the list first

Read the plan and PROJECT_CREATION.md's "시작 환경 준비" tables. GitHub is always on the list. Supabase only if the plan needs a server. Expo only for mobile. Vercel only for a public service whose form is web and that does not use Nest (the services `deploy-service` can put online). Do not copy the tables here. A service that is not on the list gets no line in P1, no section in P2 and no line in P3. Git, Node, pnpm, Python 3, `gh`, Betterleaks and OSV-Scanner are already installed at the start (`INSTALL.md` section 1). Check them with `--version` and install only what is missing. The other installs of the plan (the Supabase CLI and Docker for a server, the Expo tools for mobile, the Vercel CLI when Vercel is on the list, the Playwright browsers for web and desktop) belong to P1.

## Pick the terminal wording

Find your client (Codex in the ChatGPT app, or Claude Code) and the operating system. Fill `{터미널 여는 안내}` and `{붙여넣기 키}` from this table. Where a cell is an English instruction, write the Korean sentence yourself from what you see on the current screen.

| Client | OS | `{터미널 여는 안내}` | `{붙여넣기 키}` |
| --- | --- | --- | --- |
| Claude Code desktop | macOS | Control 키와 Esc 키 바로 아래 키(숫자 1 왼쪽)를 함께 눌러 주세요. | Command+V |
| ChatGPT app (Codex) | macOS | Control 키와 Esc 키 바로 아래 키(숫자 1 왼쪽)를 함께 눌러 주세요. | Command+V |
| Claude Code desktop | Windows | Name the terminal button on the current screen. No shortcut is verified. | Ctrl+V |
| ChatGPT app (Codex) | Windows | Ctrl 키와 Esc 키 바로 아래 키(숫자 1 왼쪽)를 함께 눌러 주세요. | Ctrl+V |

## Checking a sign-in yourself

You cannot see the user's terminal. After the user's reply to P2, check every service on the list with your own shell and never tell the user the sign-in failed because of a blocked network.

- GitHub: `gh auth status`. In Codex's sandbox the network is blocked and this reports a false "token is invalid". There, read the account name with `gh config get user -h github.com` instead, and run `gh auth status` only after the user allows network access.
- Supabase: `supabase projects list`. It needs the network, so ask for network access in Codex. No offline check is verified yet.
- Expo: `eas whoami`. Same network rule. No offline check is verified yet.
- Vercel: `vercel whoami`. Same network rule. No offline check is verified yet. The terminal text in P2 was checked with Vercel CLI 50.1.3 on 2026-12-05 (a device sign-in: it prints a `Visit https://vercel.com/oauth/device?user_code=…` line and "Press [ENTER] to open the browser"; the code is already in the address). The browser page was not checked; name its button from the screen.
- Run Supabase commands in your own shell with `--agent no`. Supabase refuses to prompt when it detects an AI agent. The pasted line in P2 already has it.
- If a check fails for another reason, use the second message in P3.

## P1. Install and sign up (turn 1)

Send this message first. Then install everything on the list yourself, in the same turn, and end the turn only when every install is done. If an install needs the user (a permission prompt), the message already tells them what to do. Keep the Supabase, Expo and Vercel lines only for services on the list.

````markdown
프로젝트를 만들기 전에 준비할 게 있어요. 필요한 프로그램은 제가 모두 설치할게요. 설치하는 동안 아래 서비스에 가입해 주세요.

## 설치
1. 프로그램을 설치할게요. 몇 분 걸려요.
2. 컴퓨터가 허용을 물으면 '{허용 버튼 이름}' 버튼을 눌러 주세요.
3. 컴퓨터 암호를 물으면 직접 입력해 주세요. 저는 암호를 볼 수 없어요.

## 가입
1. 아래 서비스에 가입해 주세요. 이미 계정이 있는 서비스는 건너뛰어도 돼요.
   - [GitHub](https://github.com/signup): 만든 앱의 파일을 안전하게 보관하고, 바뀐 내용을 기록해요.
   - [Supabase](https://supabase.com/dashboard/sign-up): 회원 정보나 앱에 저장할 내용을 보관해요.
   - [Expo](https://expo.dev/signup): 휴대폰에서 앱을 열어 보고, 앱스토어에 올릴 때 필요해요.
   - [Vercel](https://vercel.com/signup): 완성한 웹사이트를 누구나 링크로 열 수 있게 올려 줘요. GitHub 계정으로 가입하면 편해요.
2. 이메일 주소와 비밀번호를 정해 가입해 주세요.
3. 메일함에 온 확인 메일에서 확인 버튼이나 링크를 눌러 주세요.

가입을 마치면 "다 했어요"라고 알려 주세요. 다음은 로그인이에요. 로그인은 프로젝트를 만들고 작업하는 동안 필요한 설정이에요. 지금 하지 않아도 나중에 필요할 때 다시 요청드릴 수 있어요.
````

## P2. Sign in (turn 2)

Send this one message. Give each service on the list its own `##` section, in this order: GitHub, Supabase, Expo, Vercel. The user does the sections one after another in the same terminal and replies once at the end.

````markdown
설치를 마쳤어요. 이제 로그인할 차례예요. 로그인에는 '터미널'이 필요해요. 터미널은 글자만 나오는 창이에요. 위에서부터 차례로 해 주세요. 한 서비스가 끝나면 같은 터미널에서 다음 서비스로 넘어가 주세요.

## 터미널 열기
1. {터미널 여는 안내}

## GitHub
1. 아래 한 줄을 복사해서 터미널에 붙여 넣고({붙여넣기 키}) Enter를 눌러 주세요.
   ```
   gh auth login --hostname github.com --git-protocol https --scopes repo,workflow --web --skip-ssh-key --clipboard
   ```
2. 터미널에 확인 코드가 나오고, 코드는 자동으로 복사돼요. Enter를 한 번 더 누르면 브라우저가 열려요.
3. 브라우저의 입력칸에 확인 코드를 붙여 넣어 주세요({붙여넣기 키}).
4. GitHub 화면의 안내를 따라 '{허용 버튼 이름}' 버튼까지 눌러 주세요.

## Supabase
1. 같은 터미널에 아래 한 줄을 붙여 넣고 Enter를 눌러 주세요.
   ```
   supabase login --agent no
   ```
2. 터미널에 "Press Enter to open browser…"라고 나오면 Enter를 한 번 더 눌러 주세요.
3. 브라우저가 열리면 Supabase에 로그인해 주세요.
4. 브라우저 화면에 '확인 코드'가 나와요. 그 코드를 복사해서 터미널의 "Enter your verification code" 자리에 붙여 넣고({붙여넣기 키}) Enter를 눌러 주세요.

## Expo
1. 같은 터미널에 아래 한 줄을 붙여 넣고 Enter를 눌러 주세요.
   ```
   eas login --browser
   ```
2. 브라우저가 저절로 열려요. 열리지 않으면 터미널에 나온 "visit this link" 뒤의 주소를 브라우저에 붙여 넣어 주세요.
3. Expo에 로그인해 주세요. 터미널에 글자를 입력할 필요는 없어요.

## Vercel
1. 같은 터미널에 아래 한 줄을 붙여 넣고 Enter를 눌러 주세요.
   ```
   vercel login
   ```
2. 터미널에 "Press [ENTER] to open the browser"라고 나오면 Enter를 한 번 더 눌러 주세요. 브라우저가 열려요. 열리지 않으면 터미널의 "Visit" 뒤에 나온 주소를 브라우저에 붙여 넣어 주세요.
3. Vercel에 로그인하고 '{허용 버튼 이름}' 버튼을 눌러 주세요. 터미널에 글자를 입력할 필요는 없어요.

모두 끝나면 "다 했어요"라고 알려 주세요.
````

## P3. Result (turn 3)

Check every service on the list as described above. Then send exactly one of the two messages below.

**Every service is connected, or the user said to skip it** (in the reply or earlier). A skipped service is not an error:

````markdown
준비가 끝났어요. 터미널은 닫아도 돼요.

- GitHub: 연결됐어요. {계정 이름} 계정으로 확인했어요.
- Supabase: 연결됐어요.
- Expo: 연결됐어요.
- Vercel: 연결됐어요.

이제 프로젝트를 만들게요. 몇 분 걸려요.
기능을 만들 때 화면 시안을 보여 드리려고 다시 부를게요.
````

For a skipped service, write its line as `- {서비스 이름}: 지금은 건너뛰었어요. ({P1에 쓴 용도 한 줄}) 필요할 때 다시 요청드릴 수 있어요.` instead of "연결됐어요".

This message is not a stopping point. Do not end the turn after it and do not wait for the user to answer it (no "알겠습니다" needed). Start `SKILL.md` step 3 right away, in the same turn.

**A service is not connected and the user did not say to skip it.** First find the cause from your own check and fix what you can. If your check shows what is missing (for example the sign-in was not finished), say in plain words which step to do again. If you still cannot tell what is wrong, send:

````markdown
아직 {서비스 이름} 연결이 끝나지 않은 것 같아요.
지금 화면에 무엇이 보이는지 알려 주세요. 터미널과 브라우저 중 어느 쪽에 어떤 말이 나오는지 말로 설명해 주셔도 돼요.
````

This message ends the turn. After the user answers, fix it, check again and send P3 again. Never ask the user to copy terminal text or read logs. Do not paste raw error text into the message.
