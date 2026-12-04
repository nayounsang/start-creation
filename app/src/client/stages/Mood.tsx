import { useState } from "react";
import { ImageInput, TextField } from "../components/Fields";
import type { StageProps } from "../types";
import { MoodBoard } from "../components/MoodBoard";
import { moodPresets } from "./moods";

export function MoodStage({
  step,
  values,
  update,
  imageEnabled,
  onImage,
}: StageProps) {
  const [custom, setCustom] = useState(false);
  const selectCustom = () => {
    setCustom(true);
    update("mood", "");
  };
  return (
    <>
      {step.fields.map((field) => {
        if (field.kind === "choice")
          return (
            <fieldset key={field.id}>
              <legend>{field.label}</legend>
              {field.options?.map((option) => (
                <label key={option.value}>
                  <input
                    type="radio"
                    name={field.id}
                    value={option.value}
                    checked={values[field.id] === option.value}
                    onChange={() => {
                      update(field.id, option.value);
                      setCustom(false);
                    }}
                  />
                  {option.photo && moodPresets[option.photo] && (
                    <MoodBoard
                      photo={option.photo}
                      label={option.label}
                      colors={option.colors}
                    />
                  )}
                  <span className="option-text">{option.label}</span>
                </label>
              ))}
            </fieldset>
          );
        if (field.id === "custom_mood")
          return (
            <div className="custom-mood-card" key={field.id}>
              <label
                className="custom-mood-choice"
                htmlFor="custom-mood-choice"
              >
                <input
                  type="radio"
                  id="custom-mood-choice"
                  checked={custom}
                  onChange={selectCustom}
                />
                맘에 안드나요? 원하는 분위기를 직접 설명해 주세요
              </label>
              <div className="custom-mood-input">
                <label htmlFor={field.id}>원하는 분위기</label>
                <TextField
                  field={field}
                  value={values[field.id] || ""}
                  update={update}
                  onFocus={selectCustom}
                />
                <ImageInput
                  enabled={imageEnabled}
                  onImage={(file) => {
                    onImage(file);
                    selectCustom();
                  }}
                />
              </div>
            </div>
          );
        return (
          <div className="field" key={field.id}>
            <label htmlFor={field.id}>{field.label}</label>
            <TextField
              field={field}
              value={values[field.id] || ""}
              update={update}
            />
          </div>
        );
      })}
    </>
  );
}
