import { useCallback, useState } from "react";
import { DesignPreview } from "../components/DesignPreview";
import { ChoiceField, Hint, ImageInput, TextField } from "../components/Fields";
import { loadOption } from "../transport";
import type { StageProps } from "../types";

// Up to three UI options for one ticket. One option is shown at a time under tabs. "좋아요" picks the option on screen (the label names it, "B안이 좋아요");
// "맘에 드는 게 없어요" opens one opinion box, as on the elements card; the user names the options in it.
export function TicketDesignStage({
  step,
  values,
  update,
  imageEnabled,
  onImage,
}: StageProps) {
  const [narrow, setNarrow] = useState(false);
  const options = step.options ?? [];
  const active = options.find((o) => o.id === values.choice) ?? options[0];
  const field = (id: string) => step.fields.find((f) => f.id === id);
  const changing = values.decision === "change";
  const activeId = active?.id;
  const load = useCallback(
    () => loadOption(step, activeId ?? ""),
    [step, activeId],
  );
  const decision = field("decision");
  // The label names the option on screen, so it is clear which one is accepted.
  const decisionField = decision && {
    ...decision,
    options: decision.options?.map((o) =>
      o.value === "accept"
        ? { ...o, label: `${(activeId ?? "").toUpperCase()}안이 좋아요` }
        : o,
    ),
  };
  const feedback = field("feedback");
  if (!active || !decisionField) return null;
  return (
    <>
      <div className="ticket-tabs" role="tablist" aria-label="시안 고르기">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            id={`ticket-tab-${o.id}`}
            aria-selected={o.id === active.id}
            aria-controls="ticket-panel"
            onClick={() => update("choice", o.id)}
          >
            {o.id.toUpperCase()}안 · {o.name}
            {o.id === "a" && <span className="ticket-recommended">추천</span>}
          </button>
        ))}
      </div>
      <div
        id="ticket-panel"
        role="tabpanel"
        aria-labelledby={`ticket-tab-${active.id}`}
      >
        <p className="ticket-summary">
          {active.summary}
          {active.revised && <span className="ticket-badge">수정됨</span>}
        </p>
        <button
          type="button"
          className="ticket-width"
          aria-pressed={narrow}
          onClick={() => setNarrow(!narrow)}
        >
          {narrow ? "넓은 화면으로 보기" : "모바일 폭으로 보기"}
        </button>
        <DesignPreview
          load={load}
          title={`${active.id.toUpperCase()}안 미리보기`}
          className={narrow ? "ticket-preview narrow" : "ticket-preview"}
        />
      </div>
      <ChoiceField
        field={decisionField}
        value={values.decision}
        update={update}
      />
      {changing && feedback && (
        <div className="feedback-field">
          <label htmlFor={feedback.id}>{feedback.label}</label>
          <Hint field={feedback} />
          <TextField
            field={feedback}
            value={values[feedback.id] || ""}
            update={update}
          />
          <ImageInput enabled={imageEnabled} onImage={onImage} />
        </div>
      )}
    </>
  );
}
