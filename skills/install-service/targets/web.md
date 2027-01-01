### Web

1. Build the app from `main` with the remote values (step 2) into `.start-creation/installed/` (`vite build --outDir`). `.start-creation/` is already ignored by Git.
2. Make a launcher on the operating system's real Desktop, named after the service: `<name>.command` on macOS, `<name>.cmd` on Windows. It runs `vite preview --outDir .start-creation/installed --port <fixed free port> --strictPort` in the project folder through `nvm` and opens the address in the default browser. Use the same fixed port every time, because login redirects and saved browser data depend on it.
3. Double-click the launcher yourself once (or run it) and check the main flow with the project's browser tools.
4. Update: build into `.start-creation/installed/` again. The launcher stays.
