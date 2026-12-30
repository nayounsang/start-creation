import { AppleLoginHint } from "../components/AppleLoginHint";
import { useEffect } from "react";
import { ChoiceField, CheckboxField } from "../components/Fields";
import type { StageProps } from "../types";

const providers = ["google", "kakao", "apple"];

// The login card: whether the service needs login, then the social login methods.
// Direct sign-up (email and password) is not offered yet, so the card only says so.
// On a mobile app, we include Apple login as soon as another social login is chosen.
export function LoginStage({ step, values, update }: StageProps) {
  const need = step.fields.find((f) => f.id === "login");
  const methods = step.fields.filter((f) => providers.includes(f.id));
  const appleLocked =
    step.form === "mobile" &&
    (values.google === "yes" || values.kakao === "yes");
  useEffect(() => {
    if (appleLocked && values.apple !== "yes") update("apple", "yes");
  }, [appleLocked, values.apple]);
  return (
    <>
      {need && (
        <ChoiceField field={need} value={values.login || ""} update={update} />
      )}
      {values.login === "needed" && (
        <fieldset className="login-methods">
          <legend>어떤 로그인을 쓸까요?</legend>
          <p className="hint">
            여러 개를 골라도 돼요. 직접 가입(이메일과 비밀번호)은 지원
            예정이에요.
          </p>
          {methods.map((field) => (
            <CheckboxField
              key={field.id}
              field={field}
              value={values[field.id] || ""}
              update={update}
              locked={field.id === "apple" && appleLocked}
            />
          ))}
          {appleLocked && (
            <p className="hint" role="note">
              <AppleLoginHint />
            </p>
          )}
        </fieldset>
      )}
    </>
  );
}
