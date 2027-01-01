# Web

| Form | Example on GitHub |
| --- | --- |
| Web | `https://github.com/nayounsang/start-creation/tree/main/examples/web` |
| Web, public pages are the core | `https://github.com/nayounsang/start-creation/tree/main/examples/web-next` |

**Choosing the web example.** Decide it yourself from the confirmed plan, as PROJECT_CREATION.md says ("SPA와 Next.js 중 고르기"). Use `web-next` only when the form is web, the purpose is `public`, and a core feature is a page that a visitor who is not signed in reads after arriving from search or a shared link (a landing page, a blog, a page per product or post). Otherwise, and when unsure, use `web`. If the user names one of the two themselves, follow it. This choice is internal: do not ask about it, explain it or report it. Write the example you used in `docs/agent/product.md`.

## Step 7 — MCP and plugins

| Form | Servers in the example's two files | Also install |
| --- | --- | --- |
| Web (`web`) | `playwright`, `chrome-devtools` | Playwright browsers |
| Web (`web-next`) | `chrome-devtools` | Playwright browsers; the browser of the project's `agent-browser` (step 8) |
