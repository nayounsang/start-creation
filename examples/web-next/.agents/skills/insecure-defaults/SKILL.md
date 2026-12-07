---
name: insecure-defaults
description: Use when changing authentication, permissions, browser policies, redirects, file handling, or other security boundaries.
---

# Insecure defaults

Inspect the current behavior and its trust boundary before changing security-sensitive code. Do not weaken validation, access checks, browser policies, or secret handling to make a flow work. Check that errors do not expose private values, redirects cannot leave the expected site, and file inputs have type and size limits. Reuse the project's existing validation and security tools. Report what was checked; do not create a duplicate security checklist.
