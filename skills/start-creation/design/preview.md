## Generate the design preview

Use the folders and build commands from `prepare_ticket_design`. Build only the requested ticket screen in each option. Write `Preview.tsx` (default-exporting a React component) and `preview.css` into the provided folder. Use `@base-ui/react` primitives for interactive controls where applicable; React and Base UI are installed in the app. Keep the preview self-contained in these two files; import only React and installed Base UI modules so the saved revision is reusable. The preview runs as a sandboxed browser document: avoid network calls, parent-window access, arbitrary dependencies and external assets needed for correct rendering. The generated preview is isolated from the planning form. Use descriptive accessible labels, keyboard-operable controls, clear focus states and sufficient contrast.

## Browser steps

1. If the ticket card fails, use the localhost URL returned by `open_browser_ticket_design`.
2. **Open that URL in the host's in-app browser yourself, now.** Opening the page is your job, not the user's. Pasting the link in the chat is not opening the page. Do not ask the user to open it.
   - Codex: call the computer-use tool's `cua.createBrowserTab("iab", url, { visible: true })` and follow its rules for completing the activity.
   - Claude Code Desktop: use the built-in browser tools `mcp__Claude_Browser__*` (load them with one ToolSearch call on that prefix first). Call `preview_start` with the URL, then `tabs_context`. If the pane is hidden, ask the user to show it with Cmd+Shift+B on Mac or Ctrl+Shift+B on Windows. If a site approval is pending, wait for it.
   - Confirm the tab exists. If opening fails, retry once.
   - If it failed twice, say so plainly, give the exact URL, and ask the user to paste it into the in-app browser's address bar. Do not open the system browser unless the user asks for it.
   - Open it and leave it: never click, fill in or submit anything on it. It is where the user's decision is recorded.
3. **Wait for the submission, without ending your turn.** Say one short sentence about what to do in the browser, then call `wait_browser_step` with the exact URL. Each time it returns `pending`, call it again at once, as many times as it takes. Never end your turn, never ask the user to tell you when they are done, and never assume it was submitted. A browser submission creates no chat message, so this loop is the only way you learn about it. If the user sends a chat message meanwhile, answer it briefly and go on waiting. Ending the turn here breaks the whole flow.
4. When submitted, call `read_flow` and follow "Reading the result" in `skills/work-ticket/SKILL.md` for this ticket.

The URL contains an access token. Use it only to open the page and for `wait_browser_step`, and to tell the user when opening failed twice. Do not put it in files, the confirmed plan, searches or any other tool.
