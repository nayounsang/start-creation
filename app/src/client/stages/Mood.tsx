import { useState } from "react";
import { ImageInput, TextField } from "../components/Fields";
import type { StageProps } from "../types";
import { photos } from "./photos";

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
                  {option.photo && photos[option.photo] && (
                    <span className="mood-gallery">
                      {photos[option.photo].map(([id, author, slug]) => (
                        <span key={id}>
                          <img
                            className="mood-photo"
                            alt={`${option.label} 분위기 사진`}
                            loading="lazy"
                            src={`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600`}
                            onError={(e) => {
                              e.currentTarget.alt =
                                "사진을 불러오지 못했습니다.";
                            }}
                          />
                          <a
                            href={`https://www.pexels.com/photo/${slug}-${id}/`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            사진: {author} / Pexels
                          </a>
                        </span>
                      ))}
                    </span>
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
