# Install the desktop app (for chats outside Codex and Claude Code)

In an ordinary desktop chat, skip D1. For a skill invocation follow the desktop handoff in `SKILL.md`. For an installation request follow the desktop handoff in `INSTALL.md`. Stop after the handoff.

This file is for an AI that is **not** inside Codex or Claude Code Desktop, for example a web chat. The user asked to start `start-creation` there. The planning flow only runs inside a desktop app, so help the user install one and hand them over. The message is Korean (해요체) and fixed. Do not translate or reshape it.

Read it from `https://github.com/nayounsang/start-creation/blob/main/skills/start-creation/DESKTOP.md`.

## Rules

- Send this only when the user is not already in Codex or Claude Code Desktop. If they already are, do not send it and do not mention it: read `https://github.com/nayounsang/start-creation/blob/main/INSTALL.md` and follow it, taking the user's message as the install request. Send it once.
- Do not ask about the idea. The user sends the same message again in the app, and the app's AI takes the idea from it.
- The user is not a developer. Do not use these words with the user: CLI, 명령어, 토큰, 인증, OAuth, 터미널.
- Say only what the user must do and what can block them (a missing plan, no account, a permission window, a choice of file). No background and no explanation of how things work.
- Send D1 as one message, as written, with its headings and lists. Never split it. Never ask the user to confirm a step in between.
- If the user already said which app they use, send only that app's `##` section and drop the other. If they already said their operating system, keep only that system's line, with its sub-lines, in step 1 of the Claude section and drop the other (the Codex link is the same for both). Change nothing else.
- Do not say which app is better. Do not choose a plan or tell the user to buy one. Say only what the official pages say, as written in D1.
- Never ask for a password or a key in the chat.
- Never ask the user to run a command. The only thing they send again is their own first message, in the message box of the app.
- The order in each app section is install, plan, sign in, then the tab or menu, so a user on a free plan learns about the cost before they sign in.
- The names of tabs and menus in D1 come from the official pages (see "Checked facts"). If the user says the screen looks different, ask what they see and answer from that. Do not insist.
- After D1 the user sends their first message again in the app, and the app's AI takes over with `INSTALL.md`. If the user comes back to this chat with a question, answer it in plain words. Do not continue the planning here.

Use the exact HTTPS image URLs in D1. If embedding is unavailable, provide a clickable link to the same URL. Keep images outside the copyable text.

## D1. Install the app (one message)

````markdown
Claude 앱이나 ChatGPT 앱(Codex) 중 하나만 있으면 돼요. 이미 쓰는 앱이 있다면 그 앱의 설명은 건너뛰고 '시작하기'로 가 주세요.

## Claude
1. 내 컴퓨터에 맞는 앱을 내려받아 설치해 주세요.
   - macOS: [Claude 앱 내려받기](https://claude.ai/claude-code/desktop-download?platform=mac)
   - Windows: 먼저 PC 종류를 확인해 주세요. 시작 버튼을 마우스 오른쪽 버튼으로 눌러 '설정'을 고르고, '시스템'과 '정보'를 차례로 눌러 주세요. '장치 사양' 아래 '시스템 유형'에서 확인해요.
     - 'ARM'이라는 글자가 있으면: [Claude 앱 내려받기(ARM용)](https://claude.ai/claude-code/desktop-download?platform=win-arm64)
     - 'ARM'이라는 글자가 없으면(보통 'x64 기반 프로세서'): [Claude 앱 내려받기](https://claude.ai/claude-code/desktop-download?platform=win-x64)
2. 'Code' 탭은 유료 요금제(Pro 이상)에서만 쓸 수 있어요. 요금제가 없으면 [요금제 보기](https://claude.com/pricing)에서 골라 주세요.
3. 앱을 열고 Claude 계정으로 로그인해 주세요. 계정이 없으면 같은 화면에서 만들 수 있어요.
4. 사이드바 상단의 `</>`(Code) 버튼을 눌러 주세요.

![Claude 사이드바 상단의 Code 버튼](https://raw.githubusercontent.com/nayounsang/start-creation/0b53066c3eb510ef1d1b933307eabaa9d4ac5ae7/skills/start-creation/assets/claude-code.png)

## Codex
1. Codex는 ChatGPT 앱 안에 있어요. [ChatGPT 앱 내려받기](https://chatgpt.com/download/)에서 내 컴퓨터(macOS, Windows)에 맞는 앱을 설치해 주세요.
2. 무료 계정과 Go 요금제는 가벼운 코딩 작업용이라 서비스를 끝까지 만들기엔 부족할 수 있어요. 더 필요하면 [요금제 보기](https://learn.chatgpt.com/docs/pricing)에서 골라 주세요.
3. 앱을 열고 ChatGPT 계정으로 로그인해 주세요. 계정이 없으면 같은 화면에서 만들 수 있어요.
4. 왼쪽 위 **ChatGPT** 메뉴를 눌러 **Codex**를 선택해 주세요.

![ChatGPT 메뉴에서 Codex 선택](https://raw.githubusercontent.com/nayounsang/start-creation/0b53066c3eb510ef1d1b933307eabaa9d4ac5ae7/skills/start-creation/assets/codex.png)

## 시작하기
앱이 준비되면, 앱의 새 대화에 처음 보내신 메시지를 그대로 다시 보내 주세요.
````

## Checked facts

Checked on 2026-12-04 against the official pages. Check them again before you change D1, because the apps are renamed and reorganized often.

- Claude: the Code tab is in the Claude desktop app, at the top of the sidebar. It needs a Pro, Max, Ultra, Team or Enterprise plan. The free plan is not listed. Downloads: macOS (Intel and Apple Silicon in one build), Windows x64, Windows ARM64. Sources: `https://code.claude.com/docs/en/desktop-quickstart`, `https://support.claude.com/en/articles/10065433-install-claude-desktop`.
- Codex: it is a mode of the ChatGPT desktop app, not a separate app. Download `https://chatgpt.com/download/`, sign in with a ChatGPT account, then pick Codex in the sidebar (navigation rechecked 2026-12-30). The pricing page lists a Free plan ("Explore Codex capabilities on quick coding tasks") and a Go plan ("Use Codex for lightweight coding tasks"). The old `developers.openai.com/codex/app` address redirects to `learn.chatgpt.com/docs/app`. Sources: `https://learn.chatgpt.com/docs/app`, `https://learn.chatgpt.com/docs/quickstart`, `https://learn.chatgpt.com/docs/pricing`.
- `codex` command: the docs list the Codex CLI as a separate install, and the app and the CLI share `~/.codex/config.toml`. The ChatGPT app on macOS carries its own copy at `ChatGPT.app/Contents/Resources/codex-cli/bin/codex`, which is not on PATH. `INSTALL.md` uses it when `codex` is missing, so the user does not install anything extra. Not run on a clean machine or on Windows. Sources: `https://learn.chatgpt.com/docs/extend/mcp`, `https://learn.chatgpt.com/docs/codex/cli`.
- Windows PC type (x64 or ARM64): Microsoft's pages say to right-click Start, choose Settings, then System, then About, and read System type under Device specifications. The Korean screen calls it '시스템 유형' (not '시스템 종류'). The pages do not print the value, so D1 tells the user to look for the letters 'ARM' and not for an exact phrase. Sources: `https://support.microsoft.com/ko-kr/windows/experience/compatibility/32-bit-and-64-bit-windows-frequently-asked-questions`, `https://support.microsoft.com/en-us/windows/experience/find-information-about-your-windows-device`.
- Not opened: the Claude download links return 403 to a plain `curl`, so they were copied from the official page.
