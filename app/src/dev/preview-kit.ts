import { marked } from 'marked';

// Shared by the SETUP.md and DESKTOP.md previews: markdown messages rendered like a chat, with a small page shell.
export const esc = (s: string) => s.replace(/[&<>"]/g, c => (({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }) as Record<string, string>)[c]);
export type Mode = { hit: (value: string) => string; miss: (name: string) => string };
export const shown: Mode = { hit: v => `<mark>${esc(v)}</mark>`, miss: k => `<mark class="missing">${esc(k)}</mark>` };
export const plain: Mode = { hit: v => v, miss: k => k };
export const fill = (text: string, values: Record<string, string>, mode: Mode) =>
  text.replace(/\{([^}\n]+)\}/g, (all, key) => (key in values ? mode.hit(values[key]) : mode.miss(all)));

export const css = `
:root{color-scheme:light;--page:#f7f7f5;--surface:#fff;--text:#202321;--muted:#626b65;--border:#dce1dd;--accent:#315e4b;--accent-soft:#f0f6f2;--code:#eef1ee;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Apple SD Gothic Neo",sans-serif;color:var(--text)}
*{box-sizing:border-box}
body{max-width:52rem;margin:0 auto;padding:clamp(24px,4vw,56px) clamp(16px,4vw,32px) 72px;background:var(--page);font-size:16px;line-height:1.6}
h1{margin:0;font-size:1.5rem;line-height:1.3}
.lede{margin:6px 0 24px;color:var(--muted)}
.controls{display:flex;flex-direction:column;gap:12px;background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:16px;margin-bottom:28px}
.controls fieldset{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px 20px;align-items:center}
.controls legend{float:left;width:6.5rem;padding:0;font-weight:600;font-size:.88rem}
.controls label{display:inline-flex;align-items:center;gap:6px;font-size:.93rem}
.controls label.off{opacity:.5}
.warn{margin:0 0 20px;padding:10px 14px;border-radius:8px;background:#fdecec;color:#8a1f1f;font-size:.92rem}
.chat{display:flex;flex-direction:column;gap:20px}
.turn{display:flex;flex-direction:column;gap:8px}
.turn-label{font:600 .75rem ui-monospace,Menlo,monospace;color:var(--muted)}
.msg{background:var(--surface);border:1px solid var(--border);border-left:3px solid var(--accent);border-radius:8px;padding:14px 18px}
.head{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.tag{font:600 .75rem ui-monospace,Menlo,monospace;background:var(--accent-soft);color:var(--accent);padding:1px 7px;border-radius:4px}
.note{font-size:.78rem;color:var(--muted)}
.md>:first-child{margin-top:0}.md>:last-child{margin-bottom:0}
.md h2{margin:18px 0 6px;font-size:1.08rem;line-height:1.4}
.md blockquote{margin:1em 0;padding:12px 16px;border-left:3px solid var(--accent);background:var(--accent-soft);border-radius:6px}
.md blockquote>:last-child{margin-bottom:0}
.md p{margin:0 0 .7em}
.md ol,.md ul{margin:.2em 0 .8em;padding-left:1.5em}
.md li{margin:.25em 0}
.md code{background:var(--code);border-radius:4px;padding:.1em .35em;font:.84em ui-monospace,Menlo,monospace;overflow-wrap:anywhere}
.md pre{margin:.4em 0 .6em;padding:10px 12px;background:var(--code);border-radius:6px;overflow-x:auto}
.md pre code{padding:0;background:none;overflow-wrap:normal;white-space:pre}
.md a{color:var(--accent);text-underline-offset:2px}
mark{background:#fff1b8;color:#4a3a00;border-radius:3px;padding:0 3px}
mark.missing{background:#fbd0d0;color:#7a1414}
details{margin-top:12px;font-size:.85rem;color:var(--muted)}
details pre{margin:8px 0 0;padding:10px 12px;background:var(--code);border-radius:6px;overflow-x:auto;white-space:pre-wrap;font:.8rem/1.55 ui-monospace,Menlo,monospace;color:var(--text)}
.work{font:.8rem ui-monospace,Menlo,monospace;color:var(--muted);border:1px dashed var(--border);border-radius:6px;padding:6px 10px}
.aside{font-size:.82rem;color:var(--muted);text-align:center}
.user{align-self:flex-end;max-width:85%;display:flex;flex-direction:column;align-items:flex-end;gap:2px}
.user .bubble{background:var(--accent);color:#fff;padding:8px 14px;border-radius:14px 14px 4px 14px}
.user .label{font:600 .72rem ui-monospace,Menlo,monospace;color:var(--muted)}
`;

// Returns the ````markdown message blocks of every section whose heading matches, keyed by the id the pattern captures.
// A fence stays open until a line of the same or longer backtick run, so ```` blocks may hold ``` code blocks.
export function sectionBlocks(md: string, heading: RegExp) {
  const sections: Record<string, string[]> = {};
  let current = '';
  let fence = 0;
  for (const line of md.split('\n')) {
    const ticks = line.match(/^(`{3,})/)?.[1] ?? '';
    if (!fence && !ticks && line.startsWith('## ')) {
      current = line.match(heading)?.[1] ?? '';
      if (current) sections[current] = [];
      continue;
    }
    if (ticks) { if (!fence) fence = ticks.length; else if (ticks.length >= fence && line.trim() === ticks) fence = 0; }
    if (current) sections[current].push(line);
  }
  return Object.fromEntries(Object.entries(sections).map(([id, lines]) => [id, [...lines.join('\n').matchAll(/^````markdown\n([\s\S]*?)\n````$/gm)].map(m => m[1])]));
}

export const radios = (name: string, list: string[][], value: string) => list.map(([v, label]) => `<label><input type="radio" name="${name}" value="${v}"${v === value ? ' checked' : ''}>${label}</label>`).join('');

export function message(tag: string, note: string, text: (mode: Mode) => string) {
  const rendered = marked.parse(text(shown), { async: false }) as string;
  return { rendered, html: `<article class="msg"><div class="head"><span class="tag">${tag}</span><span class="note">${esc(note)}</span></div><div class="md">${rendered}</div><details><summary>보낸 마크다운 원문</summary><pre>${esc(text(plain))}</pre></details></article>` };
}

export const turn = (n: number, items: string[]) => `<div class="turn"><div class="turn-label">AI 턴 ${n}</div>${items.join('')}</div>`;
export const user = (text: string, example = false) => `<div class="user"><span class="label">사용자${example ? ' · 예시 답변' : ''}</span><span class="bubble">${esc(text)}</span></div>`;
export const work = (text: string) => `<div class="work">${esc(text)}</div>`;
export const aside = (text: string) => `<div class="aside">${esc(text)}</div>`;

export const shell = (title: string, nav: string, head: string, body: string) =>
  `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>${css}</style></head><body>${nav}${head}${body}</body></html>`;
