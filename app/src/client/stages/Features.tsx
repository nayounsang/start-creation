import { TextField } from "../components/Fields";
import type { Field, StageProps } from "../types";

const isFeature = (field: Field) => /^feature_\d$/.test(field.id);

// One card for the problem, the solution (up to three features) and an optional free description.
// The feature inputs are grouped under the solution question. A div is used instead of a fieldset
// because fieldset labels are styled as option cards.
export function FeaturesStage({ step, values, update }: StageProps) {
  const first = step.fields.findIndex(isFeature);
  const textField = (field: Field) => (
    <div className="field" key={field.id}>
      <label htmlFor={field.id}>{field.label}</label>
      <TextField field={field} value={values[field.id] || ""} update={update} />
    </div>
  );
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
                만들 서비스에 들어갈 가장 중요한 기능을 하나 이상 적어주세요. 세
                개를 모두 채우지 않아도 돼요.
              </p>
            </div>
            {step.fields.filter(isFeature).map(textField)}
          </div>
        );
      })}
    </>
  );
}
