// The six mood styles. `colors` are the background, content (text) and UI (accent) colors; the same values
// are listed in skills/start-creation/SKILL.md, which the skill must use for each option (a test keeps both in step).
export type MoodPreset = {
  name: string;
  colors: [string, string, string];
};

export const moodPresets: Record<string, MoodPreset> = {
  cafe: { name: "따뜻하고 포근한", colors: ["#f5f0e8", "#302820", "#a64f28"] },
  // Minimal stays achromatic and follows the light look of vercel.com (checked 2026-12-05): page #fafafa,
  // primary text and primary button #171717.
  minimal: { name: "차분한 미니멀", colors: ["#fafafa", "#171717", "#171717"] },
  nature: { name: "싱그러운 자연", colors: ["#ffffff", "#4b4b4b", "#5cd602"] },
  blue: { name: "깔끔하고 시원한", colors: ["#f4f8fd", "#14233a", "#2563eb"] },
  soft: { name: "귀엽고 말랑한", colors: ["#fff3f7", "#3a2348", "#6d4fcf"] },
  city: { name: "밤의 도시", colors: ["#201c2d", "#eeeaf5", "#ab417a"] },
};
