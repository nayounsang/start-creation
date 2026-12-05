import type { Field } from "./types";

// A field with `show_when` follows another field of the same card. Its value stays in the form while it is
// hidden (so it is back when shown again), but a hidden field is never submitted.
export const isVisible = (field: Field, values: Record<string, string>) =>
  !field.show_when || values[field.show_when.field] === field.show_when.equals;
