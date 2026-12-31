# Which Node runs the project

Every command you run starts a new shell, and that shell may not load nvm. Then another Node answers, often the one that comes with the app. That one cannot load the project's native modules: builds and checks fail with a code signature error ("different Team IDs"). It looks like a broken computer, but it is only the wrong Node.

On macOS, begin every command that runs `node`, `pnpm` or `npx`, or a Git command with hooks (`git commit`, `git push`), with this, in the project folder:

```sh
source ~/.nvm/nvm.sh && nvm use >/dev/null &&
```

On Windows use the project version from .nvmrc. If current Node matches and is a trusted development installation, keep it. Otherwise locate that version under NVM_HOME and prepend its folder to this process's PATH. Resolve a different manager layout first. Run nvm install only when the required version is confirmed missing. Verify node --version and node -p process.execPath. Do not switch the global link. Never run the project with the app's own Node, and never report such an error as a limit of the computer.
