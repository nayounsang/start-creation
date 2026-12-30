import type { Field, StageProps } from "../types";

export function TextField({
  field,
  value,
  update,
  onFocus,
  type = "text",
  autoComplete,
}: {
  field: Field;
  value: string;
  update: (id: string, value: string) => void;
  onFocus?: () => void;
  type?: "text" | "email" | "tel";
  autoComplete?: string;
}) {
  const props = {
    id: field.id,
    name: field.id,
    maxLength: 2000,
    required: field.id === "idea",
    placeholder: field.placeholder,
    "aria-describedby": field.hint ? `${field.id}-hint` : undefined,
    value,
    onFocus,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      update(field.id, e.target.value),
  };
  return field.kind === "textarea" ? (
    <textarea {...props} />
  ) : (
    <input {...props} type={type} autoComplete={autoComplete} />
  );
}

export function Hint({ field }: { field: Field }) {
  return field.hint ? (
    <p className="hint" id={`${field.id}-hint`}>
      {field.hint}
    </p>
  ) : null;
}

// A choice with one option that is not required is a checkbox: checked stores the option's value,
// unchecked stores nothing. The checkbox text is the field's label (used for login methods).
export const isCheckbox = (field: Field) =>
  field.kind === "choice" &&
  field.options?.length === 1 &&
  field.required === false;

export function CheckboxField({
  field,
  value,
  update,
  locked,
}: {
  field: Field;
  value: string;
  update: StageProps["update"];
  locked?: boolean;
}) {
  const option = field.options![0]!.value;
  return (
    <fieldset className="checkbox">
      <label>
        <input
          type="checkbox"
          name={field.id}
          checked={locked || value === option}
          disabled={locked}
          aria-describedby={field.hint ? `${field.id}-hint` : undefined}
          onChange={(e) => update(field.id, e.target.checked ? option : "")}
        />
        <span className="option-text">
          {field.label}
          {field.hint && (
            <span className="hint" id={`${field.id}-hint`}>
              {field.hint}
            </span>
          )}
        </span>
      </label>
    </fieldset>
  );
}

export function ChoiceField({
  field,
  value,
  update,
}: {
  field: Field;
  value: string;
  update: StageProps["update"];
}) {
  if (isCheckbox(field))
    return <CheckboxField field={field} value={value} update={update} />;
  return (
    <fieldset aria-describedby={field.hint ? `${field.id}-hint` : undefined}>
      <legend>{field.label}</legend>
      <Hint field={field} />
      {field.options?.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={field.id}
            value={option.value}
            checked={value === option.value}
            onChange={() => update(field.id, option.value)}
          />
          <span className="option-text">{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Fields({ step, values, update }: StageProps) {
  return (
    <>
      {step.fields.map((field) =>
        field.kind === "choice" ? (
          <ChoiceField
            key={field.id}
            field={field}
            value={values[field.id]}
            update={update}
          />
        ) : (
          <div className="field" key={field.id}>
            <label htmlFor={field.id}>{field.label}</label>
            <Hint field={field} />
            <TextField
              field={field}
              value={values[field.id] || ""}
              update={update}
            />
          </div>
        ),
      )}
    </>
  );
}

export function FileInput({ onFile }: { onFile: (file?: File) => void }) {
  return (
    <>
      <label htmlFor="reference-file">
        참고 파일 첨부 (선택, 이미지나 PDF, 5MB 이하)
      </label>
      <input
        id="reference-file"
        type="file"
        accept="image/png,image/jpeg,image/webp,application/pdf"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
    </>
  );
}

export function ImageInput({
  enabled,
  onImage,
}: {
  enabled: boolean;
  onImage: (file?: File) => void;
}) {
  if (!enabled) return null;
  return (
    <>
      <label htmlFor="feedback-image">참고 이미지 첨부 (선택, 5MB 이하)</label>
      <input
        id="feedback-image"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => onImage(e.target.files?.[0])}
      />
    </>
  );
}
