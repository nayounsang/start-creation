import { flushSync } from "react-dom";
import { useState } from "react";
import { FileInput, Hint, TextField } from "../components/Fields";
import type { Field, StageProps } from "../types";

const isFeature = (field: Field) => /^feature_\d$/.test(field.id);

// One card for the problem, the solution (up to three features) and an optional free description.
// Only the first feature input is shown; "기능 추가" reveals the next one, up to three. Inputs that already
// hold a value (a prefilled idea, a revisited card) are always shown. The feature inputs are grouped under
// the solution question. A div is used instead of a fieldset because fieldset labels are styled as option cards.
export function FeaturesStage({ step, values, update, onImage }: StageProps) {
  const features = step.fields.filter(isFeature);
  const filled = features.reduce((n, f, i) => (values[f.id] ? i + 1 : n), 0);
  const [added, setAdded] = useState(1);
  const shown = Math.min(features.length, Math.max(added, filled, 1));
  const first = step.fields.findIndex(isFeature);
  const textField = (field: Field) => (
    <div className="field" key={field.id}>
      <label htmlFor={field.id}>{field.label}</label>
      <Hint field={field} />
      <TextField field={field} value={values[field.id] || ""} update={update} />
      {field.id === "free_description" && <FileInput onFile={onImage} />}
    </div>
  );
  const addFeature = () => {
    const next = features[shown];
    if (!next) return;
    flushSync(() => setAdded(shown + 1));
    document.getElementById(next.id)?.focus();
  };
  return (
    <>
      {step.fields.map((field, index) => {
        if (!isFeature(field)) return textField(field);
        if (index !== first) return null;
        return (
          <div
            className="feature-group"
            role="group"
            aria-labelledby="feature-group-title"
            key="feature-group"
          >
            <div>
              <p id="feature-group-title" className="group-title">
                그 문제를 어떻게 해결해볼까요?
              </p>
              <p className="group-hint">
                가장 중요한 기능을 하나 적어 주세요. 더 있으면 추가할 수 있어요.
              </p>
            </div>
            {features.slice(0, shown).map(textField)}
            {shown < features.length && (
              <button type="button" className="add-feature" onClick={addFeature}>
                + 기능 추가
              </button>
            )}
          </div>
        );
      })}
    </>
  );
}
