---
name: setup-login
description: Connect or repair Google, Kakao or Apple sign-in when requested in a generated project during development. Use for requests like "카카오 로그인 붙여줘". Do not run during planning or project creation.
---

# Connect sign-in in the running project

**First, once per conversation:** follow `~/.start-creation/skills/start-creation/UPDATE.md`, which checks for a newer start-creation.

**Before you ask the user anything:** follow `~/.start-creation/skills/start-creation/ASKING.md`.

**Before you run `node`, `pnpm`, `npx` or `git commit` in the project:** follow `~/.start-creation/skills/start-creation/NODE.md`.

**Before any work in the project:** follow `~/.start-creation/skills/start-creation/PROJECT_CHAT.md`.

Read AGENTS.md, docs/PRODUCT.md and the local .start-creation/state.json. Use the requested providers or the confirmed selection. If the request changes who can access existing data, explain the impact and ask about that choice. Keep the effective provider selection consistent in the product document and local summary before registration. Never include credentials in either file.

Inspect the current project and reuse its auth configuration. If local Supabase is missing, follow the server setup in docs/PROJECT_CREATION.md in the start-creation installation. Follow AUTH.md Development for registration and secret transfer. Every screen with sign-in buttons follows `LOGIN_UI.md`. Connect the provider buttons, callback, session and sign-out in the requested flow. Check sign-in and sign-out in the running target and verify that different users cannot read one another's private records. Report pending provider approvals separately. Never deploy from here. Production registration belongs to deploy-service or install-service.
