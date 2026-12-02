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
    placeholder: field.placeholder,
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

export function ChoiceField({
  field,
  value,
  update,
}: {
  field: Field;
  value: string;
  update: StageProps["update"];
}) {
  return (
    <fieldset>
      <legend>{field.label}</legend>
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
