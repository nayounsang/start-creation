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

## Turn files

The sections above decide which user turn is needed and when to continue. Read only the selected turn file below for the complete user message and its execution steps. Keep the message intact.

- `P1` — `SETUP/turns/P1-install-and-sign-up.md`
- `P2` — `SETUP/turns/P2-install-and-sign-in.md`
- `P3` — `SETUP/turns/P3-repository-visibility.md`
- `P4` — `SETUP/turns/P4-setup-result.md`
