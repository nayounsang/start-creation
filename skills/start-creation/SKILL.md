---
name: start-creation
description: Guide ChatGPT and Claude chat users to the desktop coding mode. Run the start-creation planning flow in Codex or Claude Code Desktop using interactive MCP cards, ending at the confirmed plan, then handing off to the create-project skill. Also use when the user asks to update start-creation itself.
---

# Start creation planning

## Check the current chat before anything else

For a new planning or resume request, apply the first matching rule before updates or setup. Never ask the user which tab is selected or inspect private session files.

- Our card submission or a user who already confirmed the coding tab in this conversation (including “여기서 계속”) → proceed to “Before planning in the coding mode”.
- Web chat → follow the adjacent `DESKTOP.md` D1, preserving the original idea. Stop.
- Claude Chat or Cowork → show the Claude handoff below and stop. In Claude Code or when the installed local Claude skill is invoked, proceed directly without diagnosis.
- ChatGPT desktop (including Codex) → always call the connected `diagnose_client` once with no arguments, even when the app identifies itself as Codex. Never start a shell client. If `matchedTab` is `codex`, proceed directly. If `chatgpt`, show the ChatGPT handoff below and stop. If unavailable, failed or null, report the start-creation MCP connection issue and suggest restarting the app. Stop.

**Handoff** — Use the matching wording verbatim.

- ChatGPT: start-creation은 Codex에서 사용 가능해요. 현재 Codex가 아닌 다른 곳(ChatGPT, 웹사이트)에서 명령을 내린 것으로 보여요. 왼쪽 위 **ChatGPT** 메뉴를 눌러 **Codex**를 선택하고 새 대화에 아래 내용을 붙여 넣어 주세요.
- ChatGPT confirmation: 이미 Codex에서 열었다면 “**여기서 계속**”이라고 답해 주세요.
- Claude: 사이드바 상단의 **`</>`(Code)** 버튼을 누르고 새 대화에 아래 내용을 붙여 넣어 주세요.
- Claude confirmation: 이미 Code에서 열었다면 ‘여기서 계속’이라고 답해 주세요.

Show the matching screenshot between the navigation text and the copyable block. Use the exact HTTPS image Markdown below, never a local path. Include a clickable “이미지 크게 보기” link to the same URL so users can open it even if the chat hides embedded images. Show only the relevant app unless the app is unknown.

- ChatGPT: ![ChatGPT 메뉴에서 Codex 선택](https://raw.githubusercontent.com/nayounsang/start-creation/0b53066c3eb510ef1d1b933307eabaa9d4ac5ae7/skills/start-creation/assets/codex.png)
- Claude: ![Claude 사이드바 상단의 Code 버튼](https://raw.githubusercontent.com/nayounsang/start-creation/0b53066c3eb510ef1d1b933307eabaa9d4ac5ae7/skills/start-creation/assets/claude-code.png)

Give one copyable code block per app containing only the matching command and the original request, preserving the user's words and line breaks. Replace the original skill mention or Markdown skill link including its local path. If empty, give only the command. Never add a mode declaration, confirmation or instructions to the copied text. Place the matching confirmation line after the block. Do not repeat the installation guide.

- ChatGPT: `$start-creation {original request}`
- Claude: `/start-creation {original request}`

## Before planning in the coding mode

**Once per conversation:** follow `~/.start-creation/skills/start-creation/UPDATE.md`, which checks for a newer start-creation.

**Before you ask the user anything:** follow `~/.start-creation/skills/start-creation/ASKING.md`.

## Check the base tools first

Before step 1, check the base tools, silently. Run the checks of `~/.start-creation/INSTALL.md` section 1 (Windows: W1) in one shell command, then the `pnpm --version` check of section 3. Skip `codex`: the app does not need it after the install. If every check passes, say nothing about it and go on to step 1.

For each tool that fails, install it with the method in that section. Send the install message of that section first, once. On a Mac without Homebrew, send the Homebrew message of that section and wait for the user's reply before anything else. Run the checks again after installing and go on only when all pass. Never ask the user to install anything, except that one terminal step.

## Planning

Use `planning/idea.md` for new ideas and card submissions. For a resume request, call `list_flows`, let the user choose if ambiguous, then call `read_flow` with the saved UUID. Keep that UUID. Continue from the first unanswered step using `answers.idea`, the saved draft and latest feedback. Never repeat a submitted card. If the user already chose create and `answers.summary` exists, continue with `create-project`.

Only for ticket preview generation or browser fallback, see `design/preview.md`.
