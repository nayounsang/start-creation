import { useState } from "react";
import Markdown from "react-markdown";
import { openLink } from "../transport";

// The text under the title is written by the AI in markdown (for example links to similar services).
// Raw HTML is shown as text, images are dropped and only web addresses become links.
export function Description({ text }: { text?: string }) {
  // Kept with the text it belongs to, so the notice does not carry over to the next card.
  const [refused, setRefused] = useState<{ url: string; text?: string }>();
  return (
    <div id="step-description">
      <Markdown
        disallowedElements={["img"]}
        components={{
          a: ({ href, children }) =>
            href && /^https?:\/\//i.test(href) ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => {
                  if (!openLink) return;
                  event.preventDefault();
                  setRefused(undefined);
                  openLink(href).then((opened) => {
                    if (!opened) setRefused({ url: href, text });
                  });
                }}
              >
                {children}
              </a>
            ) : (
              <>{children}</>
            ),
        }}
      >
        {text}
      </Markdown>
      {refused && refused.text === text && (
        <p role="status">
          링크를 열지 못했어요. 이 주소를 복사해서 브라우저에 붙여 넣어 주세요:{" "}
          {refused.url}
        </p>
      )}
    </div>
  );
}
