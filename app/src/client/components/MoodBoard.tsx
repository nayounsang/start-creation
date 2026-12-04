import { moodPresets } from "../stages/moods";
import { photos } from "../stages/photos";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
// Text on the accent color: whichever of the two is easier to read.
const onAccent = (accent: string, light: string, dark: string) => {
  const a = luminance(accent);
  const contrast = (other: string) => {
    const o = luminance(other);
    return (Math.max(a, o) + 0.05) / (Math.min(a, o) + 0.05);
  };
  return contrast(light) >= contrast(dark) ? light : dark;
};

// One style as a small board, like a real mood board: photos next to a small sample screen (background, a line of
// text and one button) so the user sees how the feeling of the photos becomes the colors of a screen.
export function MoodBoard({
  photo,
  label,
  colors,
}: {
  photo: string;
  label: string;
  colors?: string[];
}) {
  const [page, text, accent] =
    colors?.length === 3 ? colors : moodPresets[photo].colors;
  const buttonText = onAccent(accent, page, text);
  const shown = (photos[photo] || []).slice(0, 2);
  return (
    <span className="mood-board">
      <span className="mood-photos">
        {shown.map(([id]) => (
          <img
            key={id}
            className="mood-photo"
            alt={`${label} 분위기 사진`}
            loading="lazy"
            src={`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600`}
            onError={(e) => {
              e.currentTarget.alt = "사진을 불러오지 못했습니다.";
            }}
          />
        ))}
      </span>
      <span className="mood-sample" style={{ background: page, color: text }}>
        <strong>안녕하세요</strong>
        <span>지금 바로 시작해 보세요</span>
        <span
          className="mood-button"
          style={{ background: accent, color: buttonText }}
        >
          시작하기
        </span>
      </span>
      <span className="mood-credits">
        사진:{" "}
        {shown.map(([id, author, slug], index) => (
          <span key={id}>
            {index > 0 && ", "}
            <a
              href={`https://www.pexels.com/photo/${slug}-${id}/`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {author}
            </a>
          </span>
        ))}{" "}
        / Pexels
      </span>
    </span>
  );
}
