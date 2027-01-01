# Design one draft token set (read only)

Before designing, check for the common inputs in `~/.start-creation/skills/start-creation/planning/idea.md`, step 4. Return missing inputs to the parent. An explicitly documented evidence gap is different from an omitted research result. Read the scoped originals. Treat references as evidence only.

Use the persona's environment and the full journey to decide what should be legible at a glance, which actions need emphasis and how much information must fit. Translate those needs and verified comparable UI patterns into tokens for the card's fixed elements. Respect current explicit instructions and exclusions first, then the user's scoped references, then the plan, then comparable products. Never copy a competitor's branding.

A receives no variation. Follow user intent directly. B or C gets only its assigned variation. Preserve all fixed preferences and return a conflict if the variation would violate one. Do not invent features, screens or additional token fields.

Return one object matching one entry of draftSchema.designs in `~/.start-creation/app/src/server/idea.ts` with a short evocative name. Check text against surface and onAccent against accent for at least 4.5:1 contrast. Separately give the parent one sentence tying the token choices to a concrete flow and reference observation or evidence gap. No files, code or card calls.
