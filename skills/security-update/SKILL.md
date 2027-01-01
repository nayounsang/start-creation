---
name: security-update
description: Update the packages a project made by create-project depends on, apart from building tasks: merge the open Dependabot pull requests and fix a failing `Security` check. Use when the user says in plain words "보안 업데이트 해줘", "패키지 업데이트 해줘", "업데이트 PR 처리해줘", "보안 점검이 실패했대요", or when a finished task told them to. Never part of work-ticket: a task is never held back for it.
---

# Security update

**First, once per conversation:** follow `~/.start-creation/skills/start-creation/UPDATE.md`, which checks for a newer start-creation.

**Before you ask the user anything:** follow `~/.start-creation/skills/start-creation/ASKING.md`.

**Before you run `node`, `pnpm`, `npx` or `git commit` in the project:** follow `~/.start-creation/skills/start-creation/NODE.md`.

Run this inside a project made by `create-project` (its folder holds `AGENTS.md`). Never part of `work-ticket`: a ticket never waits on this flow. Do not create, change or finish tickets, and do not change how a screen looks or works. The user is a non-developer: no technical questions. Choose yourself, and write what the user sees in the plan's language, in short plain sentences, without package names or version numbers. Do one pass over only the pull requests and findings that exist when you start. Leave an app that is already running as it is.

## 1. Read the starting state

1. Connect GitHub as `work-ticket` says under "Pick the ticket" (only what is missing). Update `main` with a fast-forward pull.
2. Capture the open Dependabot pull requests with `gh pr list --author "app/dependabot"` and the latest finished `Security` run on `main` with `gh run list --workflow Security --branch main --status completed --limit 1`. A project without a `Security` workflow has only the pull requests.
3. If that run failed, read its findings with `gh run view <id> --log-failed`.
4. If there is no open pull request and the run passed or does not exist, say `지금 처리할 업데이트가 없어요.` and stop.

## 2. Follow the matching flow

- For each finding in the failed `Security` run, read `FINDING.md`. If an open Dependabot pull request already updates the same package, use that pull request and process it through `DEPENDABOT.md` instead of creating a second fix.
- Process the open Dependabot pull requests using `DEPENDABOT.md`, security ones first and then the rest, oldest first, one at a time.
- Do not add pull requests that opened after the starting snapshot.

Both execution documents use the project's `AGENTS.md` for verification, pull request and merge rules. This security flow stays separate from `work-ticket` and never holds a ticket back.

## 3. Report

Tell the user in plain words how many updates were merged, which security problems were fixed or still waiting and why, and what you left open and why. Ask nothing unless you need a login or a permission you cannot do yourself.
