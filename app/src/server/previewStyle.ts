import type { Draft } from "./idea.js";

const fonts = {
  sans: "system-ui, sans-serif",
  serif: '"AppleMyungjo", "Batang", serif',
  rounded: 'ui-rounded, "Arial Rounded MT Bold", "Gulim", sans-serif',
};

export function previewStyle(theme: Draft["designs"][number]) {
  return {
    background: theme.background,
    color: theme.text,
    fontFamily: fonts[theme.font],
    fontSize: theme.size + "px",
    lineHeight: 1.55,
    padding: theme.spacing + "px",
    "--paper": theme.surface,
    "--ink": theme.text,
    "--accent": theme.accent,
    "--on-accent": theme.onAccent,
    "--radius": theme.radius + "px",
    "--gap": theme.spacing + "px",
    "--weight": theme.weight,
    "--shadow": theme.shadow ? "0 4px 16px #0001" : "none",
  };
}
