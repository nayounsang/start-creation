import { useEffect, useState } from "react";

const escapeAttribute = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

// The generated preview is untrusted code, so it runs in a sandboxed frame with an opaque origin.
// Some hosts (the Claude Desktop browser pane) refuse to navigate such a frame by URL, so the
// document is fetched and embedded through srcdoc instead. srcdoc frames get no response headers,
// so the server's CSP header is read here and re-applied as a <meta> tag. If either piece is
// missing, nothing is rendered: the preview never runs without its policy.
async function loadPreview() {
  const response = await fetch("preview");
  if (!response.ok) throw new Error(`preview ${response.status}`);
  const policy = response.headers.get("content-security-policy");
  if (!policy) throw new Error("preview has no content security policy");
  const html = await response.text();
  const meta = `<meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policy)}">`;
  if (!/<head[^>]*>/i.test(html)) throw new Error("preview has no <head>");
  return html.replace(/<head[^>]*>/i, (head) => head + meta);
}

export function DesignPreview() {
  const [doc, setDoc] = useState<string>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    loadPreview().then(
      (html) => current && setDoc(html),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, []);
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
      className="design-preview"
      title="생성된 화면 요소 미리보기"
      srcDoc={doc}
      sandbox="allow-scripts"
    />
  );
}
