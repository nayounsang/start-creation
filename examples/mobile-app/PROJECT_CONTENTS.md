# Generated project documents

Use this guide once, while creating a project from this example. Create the documents and tickets from the accepted planning result. Do not copy the conversation transcript or invent missing decisions.

## `docs/agent/product.md`

Record the final accepted answers from the planning steps:

- Chosen use and intended users or persona
- User's problem and confirmed core features
- Selected mood and feedback on the example screen elements
- Project name, app type, and intended use
- Approved `design_path` and final confirmed summary

Keep the user's meaning. If the AI summarized an answer, include the version the user accepted. Put public operator details only in `docs/legal/operator.md` when that document is required; do not copy them into product notes or tickets.

## `tickets/`

Create one ticket for each confirmed core feature. Write each ticket for the selected persona and describe:

- When the user starts the flow
- What the user does
- What the interface shows or lets the user choose
- What result the user gets
- How to tell from the interface that the flow is complete

Use short sentences and familiar words. Follow the user's language and the ASD-STE100 writing approach. Avoid development, IT, and product-domain terms. Keep implementation choices in code. Do not add features that were not confirmed.

## Other documents

- Create `design-system/{project}/MASTER.md` from the approved `design_path`; do not reuse a design document from this example.
- Create `docs/agent/backend.md`, `docs/agent/costs.md`, or `docs/legal/data-inventory.md` only when the generated project needs them. Record decisions and project-specific facts there.
- Do not create folder maps or descriptions of checks that existing code and tools already provide. Run `pnpm architecture` and `pnpm verify` instead.

After generating and reviewing the project documents and tickets, delete this file from the generated project before implementation and submission.
