# Work in a conversation opened in the project folder

An app reads a project's own tools (its MCP servers) and skills only in a conversation opened in the project folder. A conversation on the Desktop does not have them, so the screen checks cannot run and the work stops half done.

## Check before any work

The screen check servers are the ones among `playwright`, `chrome-devtools` and `maestro` that the project lists in `.codex/config.toml` (Codex) or `.mcp.json` (Claude Code). Their tools must be callable now (Claude Code: look for them with one ToolSearch call). Check this before you change anything.

- This conversation did not start in the project folder (a Git worktree of it counts): send message C1 and stop, even when tools with those names are callable. They are not the project's, and its skills are missing.
- It did, and the tools are callable: go on.
- It did, but they are not callable: find out why (folder not trusted, server not approved, server failed to start), fix what you can and say the exact step on their screen for the rest. Do not send C1 again.

## 작업 스킬 누락

Use this section when the user asks to work on a ticket but the current app does not list `work-ticket` as an available skill. The app's current skill list, the installed source, the app-specific link, the project folder and the required tools are separate checks. The start-creation MCP server cannot report which skills the host app loaded. Do not begin ordinary implementation before obtaining the ticket instructions.

1. Keep the user's original ticket request, including its number. Check that this conversation is in the project folder, or a worktree of it. If it is not, prepare C1 with the original request. Check the project's screen-check tools as described above. For a UI ticket, also check that `show_ticket_design`, `prepare_ticket_design` and `read_flow` are callable. A working file link does not prove that the current conversation loaded a skill or a tool.
2. Check for `~/.start-creation/skills/work-ticket/SKILL.md` and this installation's `INSTALL.md`. Confirm that the installed repository's `origin` is `nayounsang/start-creation` before trusting its instructions. Check only the current app's link: Codex uses `~/.codex/skills/work-ticket`; Claude Code uses `~/.claude/skills/work-ticket`. On macOS it must resolve to the installed skill folder through a symbolic link; on Windows it must be a junction to that folder. Do not change the other app's links or replace a real directory. If the source exists and the link is missing or points elsewhere, follow `INSTALL.md` step 5 (Windows W5) for this app. If the source is absent, use the installed `INSTALL.md` step 2 and then step 5 (Windows W2 and W5); if the whole installation is absent or its origin cannot be verified, obtain `https://github.com/nayounsang/start-creation/blob/main/INSTALL.md` and follow its installation steps. Preserve existing user files and settings as that document requires.
3. If the installed source is available and this app permits reading it directly, read `~/.start-creation/skills/work-ticket/SKILL.md` and follow it for the original request in this conversation when the project folder and tools are ready. Read its referenced instructions, including `AUTH.md` for a login ticket. Check the ticket and saved design decision before resuming. Check actual login registration before implementation; never infer it from design approval or read a secret. Continue from the first unfinished step.
4. If a restart or a new conversation is needed for the repaired link or tools, give one message with the current app's name, the project's actual folder, the user's original request to copy, and the action needed on their screen. For a missing start-creation MCP connection, follow `INSTALL.md` step 4 (Windows W4) and step 7 (Windows W7); for missing project tools, check the project's `.codex/config.toml` or `.mcp.json`, then name the trust or approval control shown by this app. Do what can be repaired now. If the current folder is already correct and no restart is needed, do not send C1 or ask the user to move folders.

When a new conversation is necessary, use this message with the actual values. If installation or a link still cannot be repaired, state what failed and keep the same return point. Do not ask for passwords, keys or secret files in chat.

````markdown
작업을 이어가려면 {현재 앱에서 필요한 조치}가 필요해요.

1. {앱 이름}에서 {필요한 재시작·신뢰·연결 조치}를 해 주세요.
2. 새 대화를 열고 작업 폴더로 **{프로젝트의 실제 경로}**를 선택해 주세요.
3. 아래 글을 그대로 붙여 넣고 Enter를 눌러 주세요.
   ```
   {사용자의 원래 티켓 요청}
   ```

그러면 미완료된 화면 선택이나 로그인 연결 단계부터 확인하고 이어갈게요.
````

## C1. Continue in the project's own conversation

The link opens a new conversation with the folder chosen and the command typed but not sent. `<folder>` is the project's full path, encoded with `node -e 'console.log(encodeURIComponent(process.argv[1]))' "<path>"`. `<skill>` is the skill to run next, such as `work-ticket`. The new conversation knows nothing of this one: when the user asked for something specific (a task number, a repair), add `%20<request>` to the end of the link, their words encoded the same way, and show the same words after `{명령}`.

| App | `{링크}` | `{명령}` | `{신뢰 버튼 이름}` |
| --- | --- | --- | --- |
| Codex | `codex://new?path=<folder>&prompt=%24<skill>` | `$<skill>` | 폴더 신뢰 |
| Claude | `claude://code/new?folder=<folder>&q=%2F<skill>` | `/<skill>` | 작업 공간 신뢰 |

Both links and button names were checked on macOS. The Claude link is not in its documentation. Not yet verified: a click on the link inside the chat, and Windows. Send the message as the last one of your turn.

````markdown
이어서 만들려면 새 대화가 필요해요.

1. [새 대화에서 이어 만들기]({링크})를 눌러 주세요.
2. 폴더를 믿을지 물으면 '{신뢰 버튼 이름}' 버튼을 눌러 주세요.
3. 입력창에 `{명령}`이 있는지 보고(없으면 입력하고) Enter를 눌러 주세요.{Claude만:  주의하라는 안내가 보여도 정상이에요.}

눌러도 안 열리면, 새 대화를 시작하고 작업할 폴더로 **바탕화면 → {프로젝트}** 를 고른 뒤 `{명령}`을 입력해 주세요.
````
