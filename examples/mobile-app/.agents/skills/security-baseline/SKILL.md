---
name: security-baseline
description: Use when a change handles user input, accounts, permissions, private data, secrets, files, or external services.
---

# Security baseline

Read the existing configuration and code at the affected boundary before changing it. Validate untrusted values where they enter the app. Reuse the project's Zod schemas and environment validation. Keep secrets on the server and grant each integration only the access it needs.

Use the security and dependency tools already configured in the project. Do not create a separate checklist or report that repeats their output. State which tools ran and any limits when reporting the result.
