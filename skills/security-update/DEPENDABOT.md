# Process Dependabot pull requests

Process only the open pull requests captured at the start of `security-update`: security updates first, then the remaining updates, oldest first, one at a time. Do not wait for new pull requests.

1. When checks pass, merge as `AGENTS.md` says. If the project has no CI, run the verification command from `AGENTS.md` on the pull request branch yourself and merge only when it passes.
2. When checks fail or the pull request conflicts, comment `@dependabot rebase` once and wait for the new run. If it still fails, fix the branch only when the cause is small and clearly comes from the update, such as one renamed option. Otherwise leave it open and continue.
3. When another tool does not support a major update yet, comment `@dependabot ignore this major version`, close the pull request, and report that it was skipped.
4. When an update would change how the app looks or works for the user, leave it open and report why.

Use the project's `AGENTS.md` for branch, verification, pull request and merge rules. Never force-push a published non-draft pull request.
