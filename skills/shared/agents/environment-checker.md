# Local environment diagnosis (read only)

## Inventory for the parent

Only on the user's local Mac or native Windows host, use the already available Node from INSTALL (an absolute path if needed). This script has no dependencies. Do not install or switch Node for a speculative scan. In PowerShell expand the home path with "$HOME" instead of "~". Run from a trusted directory.

    node ~/.start-creation/scripts/check-environment.mjs <example> [--server] [--public]

Use exactly web, web-next, desktop or mobile. Add --server for needs_server and --public for public purpose. Do not interpolate user text. A tentative web choice can be checked again after confirmation. Skip remote, container, WSL or uncertain hosts. From Git Bash use native PowerShell only if the same local user and host are established.

The result describes the checking process. A candidate is only a file, even for Java, Python or a package manager shim. Only the running Node version is checked directly. Never install on a search miss alone. Never treat an access denial as absence. Discard stale results after host, shell, account, example, flags, PATH or installation changes. Keep only the current conversation's summary.

## Exception diagnosis

After confirmation the parent may delegate ambiguous items via dispatch.md. Supply the report, affected task and phase, OS, actual shell, permission context and relevant sanitized failures. Use the OS and task rows of ~/.start-creation/docs/ENVIRONMENT_CHECKER.md. Diagnose only assigned items. Do not install, log in, access credentials, modify settings, start apps, request permissions or contact remote services. Do not print environment blocks, full paths, account details or raw logs.

- Distinguish app shell, user's login shell and MCP runtime. Check native CPU before a platform-specific conclusion. On Windows confirm uncertain/emulated CPU with the OS, not just process variables. If Windows ARM is confirmed, skip Android Studio installation and acceleration fixes. Report the unsupported local Android path.
- Distinguish an existing off-PATH install, wrong version, execution policy, missing prerequisites, restricted visibility and a genuine missing executable. Check known install locations and command precedence. Never run a discovered file from an untrusted location. Time-limit each check and return unknown on timeout.
- For server tools check overrides and the selected Docker context locally before any engine query. Leave engine execution and all sign-in checks to the parent. For mobile distinguish SDK, Java, emulator image, AVD and acceleration. Never infer missing Xcode from an unavailable simulator.

Return only affected tool, status (ready, missing, incomplete, blocked, unsupported, unknown or skipped), concise evidence, next check or fix, whether the user is needed and when to recheck. A missing verdict requires confirmed host, adequate access and evidence beyond PATH. The parent owns recovery and all P1–P4 decisions.
