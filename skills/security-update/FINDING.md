# Fix a failed Security check

Use only for a finding from the latest failed `Security` run captured at the start of `security-update`.

For each finding, one at a time:

1. If an open Dependabot pull request already updates the affected package, use that pull request through `DEPENDABOT.md`; do not open a duplicate.
2. Otherwise, make a branch `fix/security-<package>` from the updated `main`.
3. Raise the package to the fixed version. If only another package brings it in, raise that package or pin the fixed version with a pnpm override and a comment that says why and when to remove it.
4. If no fixed version exists, leave the package unchanged when it ships in the app. If it is only a build or development tool, add an exception for that advisory to `osv-scanner.toml` with `effectiveUntil` no more than 30 days ahead and a `reason`.
5. Run the project's verification command from `AGENTS.md`, then open and merge the pull request only after its checks pass, following `AGENTS.md`.

Do not change user-facing behavior or screen appearance as part of this flow. If a dependency update would do that, leave it open and report why.
