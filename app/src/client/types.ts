export type Option = {
  value: string;
  label: string;
  photo?: string;
  colors?: string[];
};
export type Field = {
  id: string;
  label: string;
  kind: "text" | "textarea" | "choice";
  value?: string;
  placeholder?: string;
  // A short line shown under the label.
  hint?: string;
  required?: boolean;
  group?: string;
  // Shown only while the field `field` of the same card holds `equals` (used by the summary's operator fields).
  show_when?: { field: string; equals: string };
  options?: Option[];
};
export type Step = {
  debug?: import("../server/idea").Draft[];
  draft?: import("../server/idea").Draft;
  session_id: string;
  stage: string;
  title: string;
  description: string;
  colors?: string[];
  next?: string;
  progress?: { index: number; total: number };
  // Login card only: the form chosen earlier (web, mobile, desktop), added by the server.
  form?: string;
  // Identity card only: the purpose saved earlier (personal, public), added by the server.
  purpose?: string;
  fields: Field[];
  // Ticket design card only: the ticket number and the options (a, b, c) to compare.
  ticket?: string;
  options?: TicketOption[];
};
export type TicketOption = {
  id: string;
  name: string;
  summary: string;
  revised?: boolean;
};
export type StageProps = {
  step: Step;
  values: Record<string, string>;
  update: (id: string, value: string) => void;
  imageEnabled: boolean;
  onImage: (file?: File) => void;
};

export type Attachment = { field: string; file: File; description: string };
