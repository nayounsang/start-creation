# Keep start-creation up to date

Every start-creation skill sends you here before it does anything else. Check once in a conversation: if you already checked, or the user already answered, go on with the skill.

## Check

Call the `check_update` tool. Use the tool, not your own git commands: in Codex your shell would need network permission for this.

- `current`, `unknown` (GitHub could not be reached), or the tool is not there: say nothing about it and go on with the skill.
- `available`: send the question below in the user's language and end the turn.

```markdown
새 버전이 나왔어요. 업데이트하면 앱을 다시 열어야 해요.

업데이트하려면 "업데이트해 줘", 지금 그대로 하려면 "계속해 줘"라고 답해 주세요.
```

If the user wants to go on without updating, continue with their first request and do not ask again in this conversation.

## Update

Do this when the user says yes to the question, or asks to update start-creation on their own. In the second case skip the check and start no other work.

1. `git -C "$HOME/.start-creation" pull --ff-only`. If it fails, tell the user in one plain sentence that it could not update, and go on with the current version.
2. Read `~/.start-creation/INSTALL.md` again, because the pull may have changed it. Do its "업데이트" section (Windows: "Windows 업데이트와 제거"), including the message there. If the build fails, find the cause and fix it; do not say it is updated before the check passes.
3. End the turn. Do not continue the work in this conversation: the running app is still the old one while the instructions are already new.

In Codex these commands need network access and write outside the project folder. Ask for that permission; do not work around it.
