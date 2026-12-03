---
name: electron-security
description: Use when creating or changing Electron main, preload, IPC, navigation, permissions, protocols, or packaged app security.
---

# Electron security

Read the current official Electron guidance before changing a security boundary:

- https://www.electronjs.org/docs/latest/tutorial/security/
- https://www.electronjs.org/docs/latest/tutorial/process-model
- https://www.electronjs.org/docs/latest/tutorial/context-isolation
- https://www.electronjs.org/docs/latest/tutorial/ipc
- https://www.electronjs.org/docs/latest/api/protocol
- https://www.electronjs.org/docs/latest/tutorial/fuses

Keep the main process, preload, and renderer separate. Keep context isolation, sandboxing, and web security enabled. Do not give the renderer Node.js access. Expose one narrow function per approved action through `contextBridge`; never expose `ipcRenderer` itself.

Validate every IPC input with Zod in the main process. Check that the sender is the expected local app page. Keep unapproved routes, windows, and permissions blocked. Open external pages only with HTTPS, an explicit host allowlist, and the operating system browser. Do not pass unchecked input to `shell.openExternal`.

Serve packaged files through the secure custom protocol. Resolve paths inside the packaged renderer directory and reject any path that escapes it. Set a restrictive Content Security Policy. Keep the Electron Fuses that disable unused Node and inspection entry points.

After a boundary change, run `pnpm verify`, inspect the diff, and launch the packaged app. Add a small check for each new IPC action or allowed navigation rule.
