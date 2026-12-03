---
name: shadcn
description: Use when adding or updating a shadcn component in this project's Tailwind and Base UI setup.
---

# shadcn components

Read `components.json`, the existing component source, and the approved design tokens before adding a component. Use the installed CLI through `pnpm ui:add <component>` and place shared UI in the configured `@/shared/ui` location.

Use Base UI components and the project's Tailwind utility classes. Reuse the approved CSS variables and existing variants. Keep component styling in `className`; do not add one-off CSS class names or a second stylesheet for a component. Use the existing `cn` and variant helpers when composition needs them.

Do not run `npx`, `curl`, or an unpinned `latest` command to install or inspect shadcn. Do not replace the configured component library or token setup.
