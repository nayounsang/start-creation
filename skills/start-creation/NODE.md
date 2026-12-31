# Which Node runs the project

Every command you run starts a new shell, and that shell may not load nvm. Then another Node answers, often the one that comes with the app. That one cannot load the project's native modules: builds and checks fail with a code signature error ("different Team IDs"). It looks like a broken computer, but it is only the wrong Node.

On macOS, begin every command that runs `node`, `pnpm` or `npx`, or a Git command with hooks (`git commit`, `git push`), with this, in the project folder:

```sh
source ~/.nvm/nvm.sh && nvm use >/dev/null &&
```

On Windows use the process-local selection from INSTALL W2. Read the project's .nvmrc, trim whitespace and the leading v. If the current Node already matches and is a trusted development installation, keep it. Otherwise locate that exact version under NVM_HOME, verify node.exe exists and prepend its folder to this process's PATH. If the manager uses a different layout, resolve its installed version directory first. Only install a confirmed missing version with `nvm install`. Verify `node --version` and `node -p process.execPath` before continuing. Do not switch the global link. Never run the project with the app's own Node, and never report such an error as a limit of the computer.
