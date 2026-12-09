---
name: security-update
description: Update the packages a project made by create-project depends on, apart from building tasks: merge the open Dependabot pull requests and fix a failing `Security` check. Use when the user says in plain words "보안 업데이트 해줘", "패키지 업데이트 해줘", "업데이트 PR 처리해줘", "보안 점검이 실패했대요", or when a finished task told them to. Never part of work-ticket: a task is never held back for it.
---

# Security update

**First, once per conversation:** follow `~/.start-creation/skills/start-creation/UPDATE.md`, which checks for a newer start-creation.

**Before you ask the user anything:** follow `~/.start-creation/skills/start-creation/ASKING.md`.

**Before you run `node`, `pnpm`, `npx` or `git commit` in the project:** follow `~/.start-creation/skills/start-creation/NODE.md`.

Run this inside a project made by `create-project` (its folder holds `AGENTS.md`). This is not a ticket: do not create, change or finish tickets, and do not change how a screen looks or works. The user is a non-developer: no technical questions. Choose yourself, and write what the user sees in the plan's language, in short plain sentences, without package names or version numbers. Do one pass: only the pull requests and findings that exist when you start. Leave an app that is already running as it is.

## 1. See what is there

1. Connect GitHub as the `work-ticket` skill says under "Pick the ticket" (only what is missing). Then update `main` with a fast-forward pull.
2. List the open pull requests of Dependabot (`gh pr list --author "app/dependabot"`) and the latest finished `Security` run on `main` (`gh run list --workflow Security --branch main --status completed --limit 1`). A project without a `Security` workflow has only the pull requests.
3. When the run failed, read what it found (`gh run view <id> --log-failed`): which package, and the version that fixes it.
4. If no pull request is open and the check passed or does not exist, say `지금 처리할 업데이트가 없어요.` and stop.

## 2. Fix what the check found

Do this first, one finding at a time, on a branch `fix/security-<package>` from the updated `main`:

- When a Dependabot pull request already raises that package, use it in step 3 instead.
- Raise the package to the fixed version. When only another package pulls it in, raise that package, or pin the fixed version with a pnpm override and a comment that says why and when to remove it.
- When no fixed version exists, leave it if the package ships in the app. When it is only a build or development tool, add an exception for that advisory to `osv-scanner.toml` with `ignoreUntil` at most 30 days ahead and a `reason`, as `examples/desktop-app/osv-scanner.toml` does, and say so in the report.
- Run the project's verification command from `AGENTS.md`, open the pull request and merge it after CI passes, as `AGENTS.md` says.

## 3. Merge the pull requests

Security ones first, then the rest, oldest first, one at a time:

1. When the checks pass, merge it as `AGENTS.md` says. A project without CI has no checks: run the verification command from `AGENTS.md` on the pull request branch yourself and merge only when it passes.
2. When it fails or conflicts, comment `@dependabot rebase` once and wait for the new run. When it still fails, fix the branch only if the cause is small and clearly the update's (for example one renamed option). Otherwise go to 3 or 4.
3. When another tool does not support a major update yet, do not force it: comment `@dependabot ignore this major version`, close it, and say so in the report.
4. When an update would change how the app looks or works for the user, do not merge it. Leave it open and say so in one line.

Do not wait for pull requests that open while you work.

## 4. Report

Tell the user in plain words: how many updates are in, which security problems are fixed or still waiting and why, and what you left open and why. Ask nothing unless you need a login or a permission you cannot do yourself.
