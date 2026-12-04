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
  required?: boolean;
  group?: string;
  options?: Option[];
};
export type Step = {
  session_id: string;
  stage: string;
  title: string;
  description: string;
  colors?: string[];
  next?: string;
  progress?: { index: number; total: number };
  fields: Field[];
};
export type StageProps = {
  step: Step;
  values: Record<string, string>;
  update: (id: string, value: string) => void;
  imageEnabled: boolean;
  onImage: (file?: File) => void;
};
