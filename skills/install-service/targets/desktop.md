### Desktop

1. `pnpm make` from `main`. Do not sign or notarize; a build made on this computer opens without the download warning. Check the result yourself: on macOS run `codesign --verify` and `spctl` on the `.app`; if the system would block it, sign it ad hoc (`codesign --force --deep -s -`).
2. macOS: copy the `.app` to `~/Applications` (no admin password needed). Windows: run the built installer for the current user. Then open it yourself and check the main flow with Playwright Electron.
3. Tell the user where to find it (Launchpad or Start menu) and that only this computer can open it.
4. Update: make and copy or install again, after closing the running app.
