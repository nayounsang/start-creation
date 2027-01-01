## 5D. Desktop: signed download

Signing is what lets other people install the app without a warning. It costs money and only the user can buy it. `../DESKTOP.md` in this skill's folder has the messages and what to buy; check prices and conditions on the official pages first.

1. Send `../DESKTOP.md` D1: the cost of signing for Mac and Windows, and the choice of which computers to support. Wait for the user's choice and approval. A platform they do not pay for is not offered for download; say so plainly. Continue with what does not need the accounts; never wait in silence.
2. Guide the purchase with D2 (Mac) and D3 (Windows), one screen at a time. Keys, certificates and passwords never go into chat or files: the user saves them where D2 and D3 say, and you store them as GitHub Actions secrets with `gh secret set` reading from that place, without printing them.
3. Downloads must be public while the code repository stays private: create a public repository `<name>-releases` with only a short README, and publish there.
4. Configure Electron Forge from its official docs: `osxSign` and `osxNotarize` (notarytool with an App Store Connect API key) for Mac, Windows signing with the chosen service (`@electron/windows-sign`), and `@electron-forge/publisher-github` to `<name>-releases` as a draft. Keep the example's makers and Fuses.
5. Add a GitHub Actions workflow that runs on pushes to `main` when `package.json`'s version changed: build on `macos-latest` and `windows-latest`, sign, notarize and publish, then turn the draft into a release. Raise the version in the same pull request as each released change (patch for fixes, minor for features); `work-ticket` does this for later tickets once `docs/agent/deploy.md` exists.
6. Run the first release. Download each file from the public release page on this computer, install it, and check that the system shows no warning (`spctl -a -vv` on Mac; the signature in the file's properties on Windows) and that the main flow works with Playwright Electron. A warning is not done.
7. Do not set up automatic updates inside the installed app, and do not mention them to the user; the operator handles that.
