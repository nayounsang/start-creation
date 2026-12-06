import { DesktopPublicNotice } from "../components/DesktopPublicNotice";
import { Fields } from "../components/Fields";
import type { StageProps } from "../types";

// The purpose comes from the server (saved earlier); the form is the live choice on this card.
export function IdentityStage(props: StageProps) {
  return (
    <>
      <Fields {...props} />
      <DesktopPublicNotice
        purpose={props.step.purpose}
        form={props.values.form}
      />
    </>
  );
}
