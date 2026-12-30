import type { Draft } from "./idea.js";

export function keywordList(value = "") {
  return [
    ...new Set(
      value
        .split(/[,，]/)
        .map((word) => word.trim())
        .filter(Boolean),
    ),
  ];
}

export function serviceIntro(
  draft: Pick<Draft, "name" | "description" | "keywords">,
  idea: Record<string, string>,
) {
  const keywords = keywordList(idea.keywords);
  return {
    name: idea.name?.trim() || draft.name,
    description: idea.description?.trim() || draft.description,
    keywords: keywords.length ? keywords : draft.keywords,
  };
}

export function draftSettings({
  form,
  providers,
  needs_server,
}: Pick<Draft, "form" | "providers" | "needs_server">) {
  const methods = [...new Set(providers)];
  if (form === "mobile" && methods.length && !methods.includes("apple"))
    methods.push("apple");
  return {
    providers: methods,
    needs_server: needs_server || methods.length > 0,
  };
}
