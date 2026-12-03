---
name: supply-chain-risk-auditor
description: Use when adding, removing, or updating a project dependency.
---

# Dependency review

Read `package.json`, `pnpm-lock.yaml`, and the dependency's official package information. Confirm the exact version, supported runtime, and install scripts. Use the dependency and security checks already configured in the project, including `pnpm audit` and OSV-Scanner when available. Do not infer that a dependency is safe because a scan has no findings; report the tools used and any coverage limits without writing a separate report file.
