import { useState } from "react";
import type { Draft } from "../server/idea";
import { draftSettings } from "../server/draftSettings";

const forms = { web: "웹사이트", mobile: "모바일 앱", desktop: "데스크톱 앱" };
const methods = { google: "구글", kakao: "카카오", apple: "애플" };

export function DraftDebug({
  examples,
  initial,
  update,
}: {
  examples: Draft[];
  initial: Draft;
  update: (d: Draft) => void;
}) {
  const [index, setIndex] = useState(
    Math.max(
      0,
      examples.findIndex((d) => d.name === initial.name),
    ),
  );
  const [raw, setRaw] = useState(initial);
  const [json, setJson] = useState<string>();
  const [error, setError] = useState("");
  const settings = draftSettings(raw);
  const autoApple =
    raw.form === "mobile" && raw.providers.some((p) => p !== "apple");
  function apply(d: Draft) {
    setRaw(d);
    setJson(undefined);
    setError("");
    update({ ...d, ...draftSettings(d) });
  }
  async function applyJson() {
    try {
      const response = await fetch("/draft/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: json,
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error);
        return;
      }
      apply(data);
    } catch {
      setError("미리보기 서버를 확인해 주세요.");
    }
  }
  return (
    <details
      className="draft-debug"
      open={matchMedia("(min-width: 1160px)").matches}
    >
      <summary>초안 디버그</summary>
      <div>
        <label>
          서비스 예시
          <select
            value={index}
            onChange={(e) => {
              const i = Number(e.target.value);
              setIndex(i);
              apply(examples[i]);
            }}
          >
            {examples.map((d, i) => (
              <option key={i} value={i}>
                {d.name} · {forms[d.form]}
              </option>
            ))}
          </select>
        </label>
        <label>
          이용 범위
          <select
            value={raw.purpose}
            onChange={(e) => apply({ ...raw, purpose: e.target.value })}
          >
            <option value="personal">나만</option>
            <option value="public">다른 사람도</option>
          </select>
        </label>
        <label>
          서비스 형태
          <select
            value={raw.form}
            onChange={(e) =>
              apply({ ...raw, form: e.target.value as Draft["form"] })
            }
          >
            {Object.entries(forms).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div>소셜 로그인</div>
        <div className="debug-methods">
          {(Object.keys(methods) as Draft["providers"]).map((p) => (
            <label key={p}>
              <input
                type="checkbox"
                checked={settings.providers.includes(p)}
                disabled={p === "apple" && autoApple}
                onChange={(e) =>
                  apply({
                    ...raw,
                    providers: e.target.checked
                      ? [...raw.providers, p]
                      : raw.providers.filter((v) => v !== p),
                  })
                }
              />
              {methods[p]}
            </label>
          ))}
        </div>
        {autoApple && (
          <small>모바일 소셜 로그인에 애플이 자동으로 포함돼요.</small>
        )}
        <label className="debug-storage">
          <input
            type="checkbox"
            checked={settings.needs_server}
            disabled={!!raw.providers.length}
            onChange={(e) => apply({ ...raw, needs_server: e.target.checked })}
          />
          서버 사용
        </label>
        {!!raw.providers.length && <small>로그인에는 서버가 필요해요.</small>}
        <small>설정만 바꾸면 예시 글은 유지돼요.</small>
        <details>
          <summary>초안 JSON 편집</summary>
          <textarea
            aria-label="초안 JSON"
            spellCheck={false}
            value={json ?? JSON.stringify(raw, null, 2)}
            onChange={(e) => setJson(e.target.value)}
          />
          {error && <p role="alert">{error}</p>}
          <button type="button" disabled={!json} onClick={applyJson}>
            적용
          </button>
        </details>
        <button type="button" onClick={() => apply(examples[index])}>
          예시 초기화
        </button>
      </div>
    </details>
  );
}
