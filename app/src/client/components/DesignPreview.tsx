import { useEffect, useState } from "react";

const escapeAttribute = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

// The generated preview is untrusted code, so it runs in a sandboxed frame with an opaque origin.
// Some hosts (the Claude Desktop browser pane) refuse to navigate such a frame by URL, so the
// document is fetched and embedded through srcdoc instead. srcdoc frames get no response headers,
// so the server's CSP header is read here and re-applied as a <meta> tag. If either piece is
// missing, nothing is rendered: the preview never runs without its policy.
type Loaded = { html: string; policy: string | null };

async function loadPreview(load: () => Promise<Loaded>) {
  const { html, policy } = await load();
  if (!policy) throw new Error("preview has no content security policy");
  const meta = `<meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policy)}">`;
  if (!/<head[^>]*>/i.test(html)) throw new Error("preview has no <head>");
  return html.replace(/<head[^>]*>/i, (head) => head + meta);
}

const loadOwnPreview = async (): Promise<Loaded> => {
  const response = await fetch("preview");
  if (!response.ok) throw new Error(`preview ${response.status}`);
  return {
    html: await response.text(),
    policy: response.headers.get("content-security-policy"),
  };
};

// Renders one preview. Give `load` a new identity (or a new `key`) to show another one.
export function DesignPreview({
  load = loadOwnPreview,
  title = "생성된 화면 요소 미리보기",
  className = "design-preview",
}: {
  load?: () => Promise<Loaded>;
  title?: string;
  className?: string;
}) {
  const [doc, setDoc] = useState<string>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    setDoc(undefined);
    setFailed(false);
    loadPreview(load).then(
      (html) => current && setDoc(html),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [load]);
  if (failed)
    return (
      <p role="alert">
        시안을 불러오지 못했습니다. 이 탭을 새로고침하거나 대화에서 다시 열어
        달라고 요청해 주세요.
      </p>
    );
  if (!doc) return null;
  return (
    <iframe
      className={className}
      title={title}
      srcDoc={doc}
      sandbox="allow-scripts"
    />
  );
}
