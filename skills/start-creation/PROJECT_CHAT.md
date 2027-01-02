# Work in a conversation opened in the project folder

An app reads a project's own tools (its MCP servers) and skills only in a conversation opened in the project folder. A conversation on the Desktop does not have them, so the screen checks cannot run and the work stops half done.

## Check before any work

The screen check servers are the ones among `playwright`, `chrome-devtools` and `maestro` that the project lists in `.codex/config.toml` (Codex) or `.mcp.json` (Claude Code). Their tools must be callable now (Claude Code: look for them with one ToolSearch call). Check this before you change anything.

- This conversation did not start in the project folder (a Git worktree of it counts): send message C1 and stop, even when tools with those names are callable. They are not the project's, and its skills are missing.
- It did, and the tools are callable: go on.
- It did, but they are not callable: find out why (folder not trusted, server not approved, server failed to start), fix what you can and say the exact step on their screen for the rest. Do not send C1 again.

For the end of project creation use `../create-project/PROJECT_READY.md` instead. C1 resumes an explicitly requested support skill only.

## C1. Continue in the project's own conversation

The link opens a new conversation with the folder chosen and the command typed but not sent. `<folder>` is the project's full path, encoded with `node -e 'console.log(encodeURIComponent(process.argv[1]))' "<path>"`. `<skill>` is the skill to run next, such as `setup-login`. The new conversation knows nothing of this one: when the user asked for something specific (a provider, a repair), add `%20<request>` to the end of the link, their words encoded the same way, and show the same words after `{명령}`.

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
