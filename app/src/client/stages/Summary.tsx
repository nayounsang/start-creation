import { DesktopPublicNotice } from "../components/DesktopPublicNotice";
import { Fields } from "../components/Fields";
import type { Field, StageProps } from "../types";
import { isVisible } from "../visible";

// The confirmation card lists every answer as an editable field. Fields that share a `group` label
// (set by the skill) sit under one heading, so a long list reads as a few sections. A group whose
// fields are all hidden (see `show_when`) shows no heading either.
export function SummaryStage(props: StageProps) {
  const sections: { title?: string; fields: Field[] }[] = [];
  for (const field of props.step.fields.filter((f) =>
    isVisible(f, props.values),
  )) {
    const last = sections[sections.length - 1];
    if (last && last.title === field.group) last.fields.push(field);
    else sections.push({ title: field.group, fields: [field] });
  }
  return (
    <>
      {sections.map((section, index) => (
        <section
          className="summary-group"
          key={index}
          aria-labelledby={section.title ? `summary-group-${index}` : undefined}
        >
          {section.title && (
            <h2 id={`summary-group-${index}`} className="summary-title">
              {section.title}
            </h2>
          )}
          <div className="summary-fields">
            <Fields
              {...props}
              step={{ ...props.step, fields: section.fields }}
            />
          </div>
        </section>
      ))}
      <DesktopPublicNotice
        purpose={props.values.purpose}
        form={props.values.form}
      />
    </>
  );
}
