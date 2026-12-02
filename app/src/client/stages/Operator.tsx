import { TextField } from "../components/Fields";
import type { StageProps } from "../types";

const inputs: Record<
  string,
  { type?: "text" | "email" | "tel"; autoComplete?: string }
> = {
  operator_email: { type: "email", autoComplete: "email" },
  operator_phone: { type: "tel", autoComplete: "tel" },
  operator_address: { autoComplete: "street-address" },
  business_info: { autoComplete: "organization" },
};

export function OperatorStage({ step, values, update }: StageProps) {
  return (
    <>
      <aside className="notice" aria-label="공개 안내">
        <strong>여기에 적은 내용은 공개돼요</strong>
        <p>
          개인정보처리방침과 이용약관에 그대로 표시됩니다. 집 주소 대신 사업장이나
          연락용 주소를 적어 주세요.
        </p>
      </aside>
      {step.fields.map((field) => (
        <div className="field" key={field.id}>
          <label htmlFor={field.id}>
            {field.label} <span className="optional">(선택)</span>
          </label>
          <TextField
            field={field}
            value={values[field.id] || ""}
            update={update}
            {...inputs[field.id]}
          />
        </div>
      ))}
    </>
  );
}
