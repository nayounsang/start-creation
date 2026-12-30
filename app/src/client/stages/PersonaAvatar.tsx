import type { Draft } from "../../server/idea";

const fringe = {
  crop: "M18 36Q12 12 37 12L32 8Q68 5 62 37L55 26L48 28L49 23Q37 31 24 26Z",
  waves:
    "M18 39Q8 31 16 23Q13 13 26 14Q30 4 42 10Q52 4 56 15Q70 15 63 30L61 39L55 25Q47 33 39 25Q33 33 23 29Z",
  bob: "M16 43Q12 10 40 10Q67 9 63 44L56 33L53 24L52 32H40L37 24L36 32H24Z",
  bun: "M18 39Q11 12 40 12Q67 12 62 39Q52 35 47 22Q41 33 22 34Z",
};

export function PersonaAvatar({
  age,
  hair,
  face,
  glasses,
}: Draft["persona"]["avatar"]) {
  const color = { young: "#482d29", adult: "#302431", older: "#8b8581" }[age];
  const skin = "#ffc69e";
  return (
    <svg
      width="76"
      height="76"
      viewBox="0 0 80 80"
      aria-hidden="true"
      style={{ borderRadius: "50%" }}
    >
      <circle cx="40" cy="40" r="40" fill="#f8dfae" />
      {hair === "bun" && (
        <ellipse cx="45" cy="12" rx="13" ry="10" fill={color} />
      )}
      {hair === "bob" && (
        <path fill={color} d="M15 33Q14 10 40 10T65 33L68 60Q40 68 12 60Z" />
      )}
      <path d="M8 84Q11 63 40 63T72 84" fill="#49746b" />
      <path d="M34 54V65Q40 76 46 65V54" fill="#ed9f78" />
      <circle cx="21" cy="43" r="5" fill={skin} />
      <circle cx="59" cy="43" r="5" fill={skin} />
      <rect
        x={face === "oval" ? 21 : 19}
        y="17"
        width={face === "oval" ? 38 : 42}
        height={face === "round" ? 43 : 46}
        rx={face === "square" ? 13 : 21}
        fill={skin}
      />
      <path fill={color} d={fringe[hair]} />
      <g fill="none" strokeLinecap="round">
        <path
          d="M27 37q4-2 7-1m12 0q4-1 7 1"
          stroke={color}
          strokeWidth={face === "square" ? 2.4 : 1.6}
        />
        <path d="M40 43l-1 4h2" stroke="#c97c61" />
        <path d="M35 52q5 5 10 0" stroke="#813d37" strokeWidth="1.8" />
        {age === "older" && (
          <path stroke="#bc795c" d="M26 47l3 1m22 0 3-1M32 51l-2 4m18-4 2 4" />
        )}
        {glasses && (
          <path
            stroke="#473647"
            strokeWidth="1.5"
            d="M37 43a7 7 0 1 1-14 0a7 7 0 1 1 14 0q3-3 6 0a7 7 0 1 1 14 0a7 7 0 1 1-14 0"
          />
        )}
      </g>
      {[30, 50].map((x) => (
        <g key={x}>
          <circle
            cx={x}
            cy="43"
            r={age === "young" ? 2.8 : 1.9}
            fill="#32202a"
          />
          <ellipse cx={x} cy="50" rx="4" ry="2" fill="#f18a75" opacity=".55" />
        </g>
      ))}
    </svg>
  );
}
