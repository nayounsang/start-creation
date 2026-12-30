import { TextField, Hint } from "../components/Fields";
import type { StageProps, Attachment, Field } from "../types";
import { isVisible } from "../visible";

type Props = Pick<StageProps, "step" | "values" | "update"> & {
  attachments: Attachment[];
  setAttachments: (items: Attachment[]) => void;
};

export function IdeaStage({
  step,
  values,
  update,
  attachments,
  setAttachments,
}: Props) {
  const [purpose, idea, ...rest] = step.fields;
  const intro = rest.filter((f) => f.kind === "text");
  const questions = rest.filter((f) => f.kind === "textarea");
  const tags = (values.keywords || "").split(/[,，]/);
  const pending = tags.pop() || "";
  const words = [...new Set(tags.map((t) => t.trim()).filter(Boolean))];
  function setKeywords(value: string) {
    update("keywords", [...words, value].join(","));
  }
  const visible = questions.filter((q) => isVisible(q, values));

  function editor(field: Field) {
    return (
      <>
        <div className="idea-box">
          <TextField
            field={field}
            value={values[field.id] || ""}
            update={update}
          />
          <div className="idea-file">
            <label>
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M20 12 11 21a6 6 0 0 1-8-9l10-10a4 4 0 0 1 6 6L9 18a2 2 0 0 1-3-3l9-9" />
              </svg>
              자료 첨부
              <input
                type="file"
                multiple
                aria-label={field.label + " 자료 첨부"}
                accept="image/png,image/jpeg,image/webp,application/pdf,video/mp4,video/quicktime,video/webm"
                onChange={(e) => {
                  const added = Array.from(e.target.files || [], (file) => ({
                    field: field.id,
                    file,
                    description: "",
                  }));
                  setAttachments([...attachments, ...added]);
                  e.target.value = "";
                }}
              />
            </label>
            <span>파일당 이미지·PDF 5MB, 동영상 25MB까지</span>
          </div>
        </div>
        {attachments.map(
          (item, index) =>
            item.field === field.id && (
              <div className="idea-attachment" key={index}>
                <header>
                  <strong>{item.file.name}</strong>
                  <button
                    type="button"
                    onClick={() =>
                      setAttachments(attachments.filter((a) => a !== item))
                    }
                    aria-label={item.file.name + " 삭제"}
                  >
                    삭제
                  </button>
                </header>
                <label htmlFor={"file_description_" + index}>
                  AI가 이 자료를 어떻게 활용하면 될까요? <small>선택</small>
                </label>
                <textarea
                  id={"file_description_" + index}
                  maxLength={2000}
                  value={item.description}
                  placeholder="예: 화면 구성만 참고하고 색상은 더 밝게 해주세요."
                  onChange={(e) =>
                    setAttachments(
                      attachments.map((a) =>
                        a === item ? { ...a, description: e.target.value } : a,
                      ),
                    )
                  }
                />
              </div>
            ),
        )}
      </>
    );
  }
  return (
    <>
      <fieldset className="idea-purpose" aria-describedby="purpose-hint">
        <legend>
          {purpose.label} <small>필수</small>
        </legend>
        <Hint field={purpose} />
        <div>
          {purpose.options?.map((o) => (
            <label key={o.value}>
              <input
                type="radio"
                name="purpose"
                value={o.value}
                required
                checked={values.purpose === o.value}
                onChange={() => update("purpose", o.value)}
              />
              <strong>{o.label}</strong>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="idea">
          아이디어 <small>필수</small>
        </label>
        <Hint field={idea} />
        {editor(idea)}
      </div>
      {intro.length > 0 && (
        <section className="idea-extras idea-intro">
          <h2>서비스 이름과 소개</h2>
          <p>모두 선택 사항이며, 비워두면 AI가 제안해 드려요.</p>
          {intro.map((field) => (
            <div key={field.id} className="field">
              <label htmlFor={field.id}>{field.label}</label>
              <Hint field={field} />
              {field.id !== "keywords" ? (
                <TextField
                  field={field}
                  value={values[field.id] || ""}
                  update={update}
                />
              ) : (
                <>
                  <input
                    id="keywords"
                    type="text"
                    aria-describedby="keywords-hint"
                    value={pending}
                    placeholder={words.length ? "" : field.placeholder}
                    maxLength={Math.max(
                      0,
                      2000 - words.join(",").length - (words.length ? 1 : 0),
                    )}
                    onChange={(e) => setKeywords(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        if (pending.trim()) setKeywords(pending + ",");
                      }
                    }}
                    onBlur={() => {
                      if (pending.trim()) setKeywords(pending + ",");
                    }}
                  />
                  {words.length > 0 && (
                    <div className="idea-chips">
                      {words.map((word) => (
                        <button
                          key={word}
                          type="button"
                          aria-label={word + " 삭제"}
                          onClick={() =>
                            update(
                              "keywords",
                              [
                                ...words.filter((t) => t !== word),
                                pending,
                              ].join(","),
                            )
                          }
                        >
                          {word} ×
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </section>
      )}
      <section className="idea-extras">
        <h2>
          더 알려주고 싶은 것이 있나요? <small>선택</small>
        </h2>
        <p>아이디어로 표현되지 않는다면 답해보세요. 모두 선택이에요.</p>
        <div className="idea-questions">
          {visible.map((q) => {
            const count = attachments.filter((a) => a.field === q.id).length;
            return (
              <details key={q.id}>
                <summary>
                  {q.label}
                  {count ? (
                    <span>자료 {count}개</span>
                  ) : (
                    values[q.id]?.trim() && <span>작성됨</span>
                  )}
                </summary>
                <div className="idea-answer">
                  <label className="idea-answer-label" htmlFor={q.id}>
                    {q.label}
                  </label>
                  <Hint field={q} />
                  {editor(q)}
                </div>
              </details>
            );
          })}
        </div>
      </section>
    </>
  );
}
