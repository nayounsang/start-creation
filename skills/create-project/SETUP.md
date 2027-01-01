# Setup before the project is created

Run this after the plan is confirmed and before any folder is created. Finish it before `create-project` continues. Installs cannot be skipped. A sign-in never stops the project: one that is skipped or does not work is asked for again when a step needs it.

Setup is at most four conversation turns: P1, P2, P3, P4. Each P is one turn with one message; P1 also has a short install note before its installs. Send each as written, with its headings and lists. Never split a message, and never ask the user to confirm a step in between (no "열었어요" replies). The user replies once after P1 and once after each applicable P2 and P3. A P that asks nothing of the user does not wait for a reply: go on in the same turn. After P4 reports success, project creation starts at once in the same turn, with no reply needed.

**A message that asks for a reply is the last message of its turn, and it is complete.** Never shorten it to a summary such as "가입을 마치면 알려 주세요", and never point to something you said earlier: the app may fold earlier messages away, so the user may see only the last one. This also holds when the user wrote while you worked, or stopped the turn and told you to go on. Answer them in a line above, then send the whole message.

## Rules

- The user is not a developer. Use plain Korean (해요체), one idea per sentence. Say what you do, why it helps them, and what happens next. This also holds for the short notes you write while installing: never write them in English.
- Do not use these words with the user: CLI, 명령어, 토큰, 인증, OAuth. Say 프로그램, 허용, 확인, 로그인 instead. Say "터미널" only where the messages below do, and explain it once as "글자만 나오는 창".
- Name each button exactly as it appears on the current screen. Look at the screen before you describe it.
- Send each message as the markdown shown below. Replace every `{...}` with a real value. When a P says to drop a part, drop it and renumber the list. Every service gets its own `##` section; never merge two services into one list.
- Never ask for a password or a key in the chat. If a permission window asks for the computer's password, tell the user to type it into that window themselves.
- Never ask the user to run a command, with two exceptions, both in P2: the sign-in lines, and the installs that need the computer password. For those, tell the user how to open the app's terminal and give exactly one line to paste per step.
- Never promise when or how you will ask again.

## Diagnose before P1

Read `~/.start-creation/skills/shared/agents/environment-checker.md`. Match the inventory to this confirmed example, server requirement, purpose and execution environment. Run it now if absent or stale. Confirm candidates using the checks below. For conflicting paths, blocked probes or unexplained failures use `~/.start-creation/skills/shared/agents/dispatch.md` to run the environment-checker role while checking independent tools. Resolve the affected item before installing. A skipped or failed scan does not prevent direct checks. Only install confirmed missing requirements. Recheck changed items after setup. Never cache login results across checkpoints.

On Windows ARM verify native architecture and current Android Studio support before mobile setup. If unsupported, explain the local Android limitation and pause that requirement instead of retrying installs or sending A1. For server projects check Docker context and overrides before engine queries. Do not contact a remote engine or change its context automatically.

## Build the list first

Read the plan and PROJECT_CREATION.md's "시작 환경 준비" tables. At creation, list only GitHub and, for mobile, Expo. The Supabase and Vercel sign-up and login blocks below are for reuse by deployment and personal installation only. Never ask for those accounts during creation. Do not copy the tables here. A service that is not on the list gets no line in P1, no section in P2 and no line in P4. Git, Node, pnpm, Python 3, `gh`, Betterleaks and OSV-Scanner are already installed at the start (`INSTALL.md` section 1). Check them with `--version` and install only what is missing. The other installs of the plan (the Supabase CLI and Docker for a server, the Expo tools and the tools of "Mobile tools" below for mobile, the Vercel CLI for public web projects, the Playwright browsers for web and desktop) belong to P1, except those below.

Before P1, check the sign-in of each service on the list whose program is already installed, as "Checking a sign-in yourself" says. For a connected service omit sign-up and sign-in, but keep the separate repository choice below. Check the others again before P2, because a program installed in P1 may find an earlier sign-in.

## Installs that need the computer password

Your shell has no place to type a password. On a Mac, do not run these yourself. Each one gets its own `##` section in P2:

- Docker Desktop. Homebrew links its programs into a system folder, which needs the password.
- Any other install on the list that stops for the password (for example `sudo: a terminal is required to read the password`), such as Java for mobile ("Mobile tools"). Give its section the same shape as Docker's, with the one line from its official instructions.

Never work around the password: no `sudo -S`, no password dialog of your own, no copying the files by hand, no other tool in its place. On Windows run the install yourself; Windows shows its own permission window and the user answers there (not verified).

## Mobile tools

Only for a mobile app. Install them as below; do not look for another way. Taken from the official Expo, Maestro and Google pages on 2026-12-08. The Windows column is not yet verified in a real run.

| Tool | macOS | Windows |
| --- | --- | --- |
| Java 17 | The user, because it needs the password: P2 "Java" | `winget install Microsoft.OpenJDK.17` |
| Android Studio | `brew install --cask android-studio` | `winget install Google.AndroidStudio` |
| Maestro | `brew tap mobile-dev-inc/tap`, `brew trust --formula mobile-dev-inc/tap/maestro`, `brew install mobile-dev-inc/tap/maestro` | Unzip `https://github.com/mobile-dev-inc/maestro/releases/latest/download/maestro.zip` to `$HOME\maestro` and add its `bin` folder to the user's `Path` |
| Xcode, for the iPhone screen | The user, from the App Store: P2 "Xcode" | Not available |

Before P2, open Android Studio: its first setup holds a license that only the user agrees to. When Xcode is missing on a Mac, open the App Store too.

After the user's reply to P2, finish these yourself:

1. Preserve existing working JDK 17 and SDK locations. Resolve conflicts with Android Studio settings first. Only when missing, use verified defaults for `JAVA_HOME` (macOS: `/Library/Java/JavaVirtualMachines/zulu-17.jdk/Contents/Home`) and `ANDROID_HOME` (macOS: `$HOME/Library/Android/sdk`, Windows: `%LOCALAPPDATA%\Android\Sdk`), and put its `platform-tools` and `emulator` folders on the path. On macOS use the actual shell startup file (zsh or bash). Windows: as user environment variables with `[Environment]::SetEnvironmentVariable`, not `setx`, which can cut a long path off.
2. When `emulator -list-avds` is empty, create one virtual device with a recent Pixel.
3. Windows: if `emulator -accel-check` fails, distinguish firmware, unsupported CPU, nested virtualization, policy and pending restart. Send A1 only for a missing Windows Hypervisor Platform feature on a compatible host.

**Xcode does not hold the project back**, because its download takes long. Create the project without it and check the app on Android for now. When it has arrived (`/Applications/Xcode.app` exists), or a task needs the iPhone screen, send X1.

X1:

````markdown
## Xcode 마무리
1. Xcode를 열고 약관에 동의하는 'Agree' 버튼을 눌러 주세요. 암호를 물으면 그 창에 직접 입력해 주세요.
2. 위쪽 메뉴에서 Xcode → Settings → Locations를 눌러 주세요. 'Command Line Tools'에서 가장 최신 항목을 골라 주세요.
3. 같은 창의 Components에서 iOS 옆의 'Get' 버튼을 눌러 주세요.

내려받기가 시작되면 "다 했어요"라고 알려 주세요.
````

A1 (Windows):

````markdown
## 가상 휴대폰 설정
컴퓨터 안에 가상 휴대폰을 띄우려면 Windows 기능 하나를 켜야 해요.
1. 시작 메뉴에서 "Windows 기능 켜기/끄기"를 검색해 열어 주세요.
2. "Windows 하이퍼바이저 플랫폼"에 체크하고 '확인' 버튼을 눌러 주세요.
3. 컴퓨터를 다시 켜 주세요.

다시 켠 뒤 이 대화에 "다 했어요"라고 알려 주세요.
````

## Pick the terminal wording

Find your client (Codex in the ChatGPT app, or Claude Code) and the operating system. Fill `{터미널 여는 안내}` and `{붙여넣기 키}` from this table. Fill `{brew 경로}` with the Homebrew path found in `INSTALL.md` section 1.

| Client | OS | `{터미널 여는 안내}` | `{붙여넣기 키}` |
| --- | --- | --- | --- |
| Claude Code desktop | macOS | `Control` + `~` 를 눌러 주세요. | `Command` + `V` |
| ChatGPT app (Codex) | macOS | `Control` + `~` 를 눌러 주세요. | `Command` + `V` |
| Claude Code desktop | Windows | `Ctrl` + `~` 를 눌러 주세요. | `Ctrl` + `V` |
| ChatGPT app (Codex) | Windows | `Ctrl` + `~` 를 눌러 주세요. | `Ctrl` + `V` |

## Check the user's terminal before P2

The user's terminal does not load what your shell loads. On a Mac, use the user's actual login shell (replace /bin/zsh below with /bin/bash for bash). Before you send P2, run every program of P2's sign-in lines in a clean login shell, as a new terminal would (keep only the programs of the sections you will send):

```sh
env -i HOME="$HOME" TERM=xterm /bin/zsh -lic 'gh --version; supabase --version; eas --version; vercel --version' </dev/null
```

`command not found` or a missing `node` means the user's line would fail. Fix it as `INSTALL.md` section 3 says under "사용자 터미널 확인"; for a program installed with `pnpm add -g`, also run `pnpm setup`. Send P2 only when each program prints its version. On Windows verify the required programs in a fresh native PowerShell, checking `Get-Command <name> -All` for collisions. Do not relax execution policy. Windows is not verified on a user desktop.

## Checking a sign-in yourself

You cannot see the user's terminal. Check with your own shell: before P1, before P2, and after the user's reply to P2. These rules hold for every later sign-in check too.

**In Codex, and in Claude Code when its command sandbox is on, ask to run each check with network access (outside the sandbox) before the first try.** The sandbox without network access reaches neither the network nor the macOS Keychain, so a successful sign-in looks missing there (Claude Code: from its issue reports, not verified here). An answer from inside it is not a result: do not act on it or tell the user about it. If the user does not allow the check, treat the service as not connected.

- GitHub: `gh auth status`. It also names the account. It is connected only when the active account's `Token scopes` include `repo` and `workflow`. Without them, ask for the sign-in again with the P2 line, which adds them.
- Supabase: `supabase projects list`. A table with only its headings means signed in with no project yet.
- Expo: `eas whoami`.
- Vercel: `vercel whoami`. The terminal text in P2 was checked with Vercel CLI 50.1.3 on 2026-12-05 (a device sign-in: it prints a `Visit https://vercel.com/oauth/device?user_code=…` line and "Press [ENTER] to open the browser"; the code is already in the address). The browser page was not checked; name its button from the screen.
- Run Supabase commands in your own shell with `--agent no`. Supabase refuses to prompt when it detects an AI agent. The pasted line in P2 already has it.
- A check that fails does not stop the project. See P4.

## P1. Install and sign up (turn 1)

Send the install note before the first install. Then install everything on the list yourself, except the installs that need the computer password, in the same turn. When every install is done, end the turn with the sign-up message. Keep a sign-up line only for a service that is on the list and not connected. Drop step 4 when Supabase has no sign-up line. The label is the one on Supabase's new organization screen, where Free is preselected (checked in the dashboard source on 2026-12-08).

- Nothing to install: skip the note. Installed programs are not a reason to skip the sign-up message.
- No service to sign up for: skip the sign-up message and go on to P2 in the same turn.

The install note:

````markdown
프로젝트를 만들기 전에 준비할 게 있어요. 필요한 프로그램은 제가 설치할게요.

## 설치
1. 프로그램을 설치할게요. 몇 분 걸려요.
2. 컴퓨터가 허용을 물으면 '{허용 버튼 이름}' 버튼을 눌러 주세요.
3. 컴퓨터 암호를 묻는 창이 뜨면 그 창에 직접 입력해 주세요. 저는 암호를 볼 수 없어요.
````

The sign-up message:

````markdown
## 가입
1. 아래 서비스에 가입해 주세요. 이미 계정이 있는 서비스는 건너뛰어도 돼요.
   - [GitHub](https://github.com/signup): 만든 앱의 파일을 안전하게 보관하고, 바뀐 내용을 기록해요.
   - [Supabase](https://supabase.com/dashboard/sign-up): 회원 정보나 앱에 저장할 내용을 보관해요.
   - [Expo](https://expo.dev/signup): 휴대폰에서 앱을 열어 보고, 앱스토어에 올릴 때 필요해요.
   - [Vercel](https://vercel.com/signup): 완성한 웹사이트를 누구나 링크로 열 수 있게 올려 줘요. GitHub 계정으로 가입하면 편해요.
2. 이메일 주소와 비밀번호를 정해 가입해 주세요.
3. 메일함에 온 확인 메일에서 확인 버튼이나 링크를 눌러 주세요.
4. Supabase에서 요금제(Plan)를 물으면 'Free - $0/month'를 골라 주세요.

가입을 마치면 "다 했어요"라고 알려 주세요. 다음은 로그인이에요. 로그인은 프로젝트를 만들고 작업하는 동안 필요한 설정이에요. 지금 하지 않아도 나중에 필요할 때 다시 요청드릴 수 있어요.
````

## P2. The user's own installs and sign-in (turn 2)

Send this one message. Give each install the user does and each service that is not connected its own `##` section, in this order: Xcode, Android Studio, Docker, Java, other password installs, GitHub, Supabase, Expo, Vercel. Xcode and Android Studio are mobile only; Xcode and Java are macOS only. Drop the section of what is already set up, and "터미널 열기" when no section below it uses the terminal. Drop the Docker section when the plan needs no server, Docker already runs, or the computer runs Windows. The user does the sections one after another in the same terminal and replies once at the end. Skip P2 when there are no installs or sign-ins left. Omit the sign-in reminder when no sign-in is needed. Never include the repository question here.

````markdown
이제 직접 해 주셔야 할 일이 남았어요. 위에서부터 차례로 해 주세요.

## Xcode
Xcode는 아이폰 화면을 컴퓨터에서 확인할 때 써요. 커서 받는 데 오래 걸려요.
1. App Store에서 Xcode를 찾아 '{받기 버튼 이름}' 버튼을 눌러 주세요.
2. 애플 계정을 물으면 로그인해 주세요.
3. 내려받기가 시작되면 기다리지 말고 다음으로 넘어가 주세요. 다 받지 않아도 괜찮아요.

## Android Studio
Android Studio는 컴퓨터 안에 가상 휴대폰을 띄울 때 써요.
1. 열려 있는 Android Studio 창에서 'Next' 버튼을 눌러 주세요.
2. 'Standard'를 고르고 'Next' 버튼을 눌러 주세요. 다음 화면에서도 'Next' 버튼을 눌러 주세요.
3. [이용 약관](https://developer.android.com/studio/terms) 화면에서 'Accept'를 골라 동의하고 'Next' 버튼을 눌러 주세요. 약관이 여러 개면 하나씩 모두 골라 주세요.
4. 내려받기가 끝나면 'Finish' 버튼을 눌러 주세요. 받는 동안 다음 일을 해도 돼요.

## 터미널 열기
터미널은 글자만 나오는 창이에요. 아래부터는 같은 터미널에서 이어서 해 주세요.
1. {터미널 여는 안내}

## Docker
Docker는 앱의 저장 기능을 내 컴퓨터에서 시험할 때 써요.
1. 아래 한 줄을 복사해서 터미널에 붙여 넣고({붙여넣기 키}) Enter를 눌러 주세요.
   ```
   {brew 경로} install --cask docker-desktop && open -a Docker
   ```
2. 컴퓨터 암호를 물으면 직접 입력하고 Enter를 눌러 주세요. 입력해도 화면에 아무것도 안 보이는 게 맞아요.
3. Docker 창이 열리면 이용 약관에 동의하는 'Accept' 버튼을 눌러 주세요.

## Java
Java는 앱 화면을 자동으로 확인할 때 써요.
1. 아래 한 줄을 복사해서 터미널에 붙여 넣고({붙여넣기 키}) Enter를 눌러 주세요.
   ```
   {brew 경로} install --cask zulu@17
   ```
2. 컴퓨터 암호를 물으면 직접 입력하고 Enter를 눌러 주세요. 입력해도 화면에 아무것도 안 보이는 게 맞아요.

## GitHub
1. 아래 한 줄을 복사해서 터미널에 붙여 넣고({붙여넣기 키}) Enter를 눌러 주세요.
   ```
   gh auth login --hostname github.com --git-protocol https --scopes repo,workflow --web --skip-ssh-key --clipboard
   ```
2. "Authenticate Git with your GitHub credentials? (Y/n)"라고 물으면 영어로 y를 입력하고 Enter를 눌러 주세요.
3. 터미널에 확인 코드가 나오고, 코드는 자동으로 복사돼요. Enter를 한 번 더 누르면 브라우저가 열려요.
4. 브라우저의 입력칸에 확인 코드를 붙여 넣어 주세요({붙여넣기 키}).
5. GitHub 화면의 안내를 따라 '{허용 버튼 이름}' 버튼까지 눌러 주세요.
6. 터미널에 "Logged in as" 뒤로 내 GitHub 아이디가 나오면 성공이에요.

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

모두 끝나면 “다 했어요”라고 알려 주세요. 로그인이 안 되는 서비스가 있어도 괜찮아요.
````

## P3. Repository visibility (separate turn)

After checking P2 as described in P4 and resolving required install failures, send only the following message for a new repository, even if P2 was skipped or GitHub sign-in was deferred. End the turn and wait for an explicit choice before P4. Never infer visibility from "다 했어요", silence or service audience. Skip this question for an existing repository or an explicit choice already made for this project.

````markdown
## 프로젝트 코드를 공개할까요?

GitHub은 우리가 작업할 코드를 관리하는 곳이에요. 많은 프로젝트가 GitHub에 코드를 공개하고 있어요. 공개해도 비밀정보는 별도로 검사해 관리할 수 있어요.

- **공개** 누구나 코드를 볼 수 있어요. 코드를 관리하고 검증하는 기본 기능을 무료로 사용할 수 있어요.
- **비공개** 나와 초대한 사람만 코드를 볼 수 있어요. 코드 보관은 무료예요. 검증 과정에서 무료 사용량을 넘으면 비용이 들 수 있어요.

> **이런 경우에는 비공개를 추천해요.**
>
> - 회사 내부에서 사용하는 업무 시스템
> - 독자적인 연구 기술이 핵심인 서비스

“공개” 또는 “비공개”로 답해 주세요.
````

## P4. Result (after the choice)

Before P3 check what the user installed in P2 (Docker: `docker info` only after confirming a local endpoint and checking overrides; Java: verify version 17; Android Studio: verify the app, configured SDK, adb, emulator and AVD separately). Xcode is not checked here as a required install. A required install that does not work is handled at the end of this section. Then check every service on the list as described above. A sign-in that does not work is not a reason to wait: fix only what needs nothing from the user, then send this message after P3. It names every service on the list, also those connected from the start. Drop "터미널은 닫아도 돼요." when no terminal was needed.

````markdown
준비가 끝났어요. 터미널은 닫아도 돼요.

- GitHub: 연결됐어요. {계정 이름} 계정으로 확인했어요.
- Expo: 연결됐어요.

이제 프로젝트를 만들게요. 몇 분 걸려요.
기능을 만들 때 화면 시안을 보여 드리려고 다시 부를게요.
````

For a service the user skipped, write its line as `- {서비스 이름}: 지금은 건너뛰었어요. ({P1에 쓴 용도 한 줄}) 필요할 때 다시 요청드릴 수 있어요.` instead of "연결됐어요". For a service that is still not connected, use `- {서비스 이름}: 아직 연결되지 않았어요. ({P1에 쓴 용도 한 줄}) 필요할 때 다시 요청드릴 수 있어요.`.

For a mobile app, add one line about the iPhone screen under the services: on a Mac while Xcode is not ready `- 아이폰 화면: Xcode를 받는 중이에요. 다 받으면 마저 설정할게요.`, on Windows `- 아이폰 화면: Windows에서는 확인할 수 없어서, 안드로이드 화면으로 확인해요. 아이폰에서 직접 보고 싶다면 [안내(영어)](https://docs.expo.dev/get-started/set-up-your-environment/?platform=ios&device=physical&mode=expo-go)를 보세요. 유료 애플 개발자 계정이 필요해요.` This is the only time you say it: do not repeat it after each task

This message is not a stopping point. Do not end the turn after it and do not wait for the user to answer it (no "알겠습니다" needed). Start `SKILL.md` step 3 right away, in the same turn.

**A required install does not work.** Find the cause from your own check and fix what you can. If your check shows which step is missing, say in plain words which step to do again. If you cannot tell what is wrong, send:

````markdown
아직 {프로그램 이름} 설치가 끝나지 않은 것 같아요.
지금 화면에 무엇이 보이는지 알려 주세요. 터미널에 어떤 말이 나오는지 말로 설명해 주셔도 돼요.
````

This message ends the turn. After the user answers, fix it, check again and resume at P3. Never ask the user to copy terminal text or read logs. Do not paste raw error text into the message.
