import { App } from "@modelcontextprotocol/ext-apps";
import { ticketHandoff } from "./handoff";
import type { Step, Attachment } from "./types";

export const browser = location.protocol === "http:";
const app = browser
  ? null
  : new App({ name: "Start creation planning", version: "0.1.0" });

// A card in the conversation runs in a sandbox that cannot open pages, so the host is asked to open links.
// Resolves to false when the host refuses. Browser pages follow their links themselves (`null`).
export const openLink = app
  ? (url: string) =>
      app.openLink({ url }).then(
        (result) => !result.isError,
        () => false,
      )
  : null;

export async function connect(onStep: (step: Step) => void) {
  if (browser) {
    const response = await fetch("step");
    if (!response.ok) throw Error("화면을 불러오지 못했습니다.");
    onStep(await response.json());
  } else if (app) {
    app.ontoolresult = (result) => onStep(result.structuredContent as Step);
    await app.connect();
  }
}

const fileTypes = ["image/png", "image/jpeg", "image/webp", "application/pdf"];

const toDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(Error("파일을 읽지 못했습니다."));
    reader.readAsDataURL(file);
  });

// `file` is the image of the mood card (a card in the conversation or a browser page) or of the elements card
// (browser pages only), or the reference file of the features card (images or PDF). Cards send it to `submit_step`.
export async function save(
  step: Step,
  answers: Record<string, string>,
  file?: File,
  attachments: Attachment[] = [],
) {
  if (file && file.size > 5_000_000) throw Error("파일은 5MB 이하여야 합니다.");
  const reference = step.stage === "features";
  if (file && reference && !fileTypes.includes(file.type))
    throw Error("PNG, JPEG, WebP 이미지나 PDF를 선택해 주세요.");
  const files = [];
  for (const { field, file, description } of attachments) {
    const video = ["video/mp4", "video/quicktime", "video/webm"].includes(
      file.type,
    );
    if (!video && !fileTypes.includes(file.type))
      throw Error(file.name + " 파일은 지원하지 않는 형식이에요.");
    if (file.size > (video ? 25_000_000 : 5_000_000))
      throw Error(
        file.name +
          (video
            ? " 동영상은 25MB 이하여야 합니다."
            : " 파일은 5MB 이하여야 합니다."),
      );
    files.push({
      field,
      name: file.name,
      description: description.trim(),
      data: await toDataUrl(file),
    });
  }
  const references = files.length ? { attachments: files } : {};
  const data = file ? await toDataUrl(file) : undefined;
  if (browser) {
    const response = await fetch("submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        answers,
        ...references,
        ...(reference ? { file: data } : { image: data }),
      }),
    });
    const result = await response.json();
    if (!response.ok) throw Error(result.error);
  } else if (app) {
    const attached =
      data &&
      (reference || step.stage === "mood" || step.stage === "ticket_design");
    const fail = (message: string) =>
      Error(attached ? `${message} 파일 없이 다시 눌러 보세요.` : message);
    let result;
    try {
      result = await app.callServerTool({
        name: "submit_step",
        arguments: {
          session_id: step.session_id,
          stage: step.stage,
          ...(step.ticket ? { ticket: step.ticket } : {}),
          answers,
          ...references,
          ...(attached ? { file: data } : {}),
        },
      });
    } catch (error) {
      throw fail(error instanceof Error ? error.message : String(error));
    }
    if (result.isError)
      throw fail(
        result.content?.find((item) => item.type === "text")?.text ||
          "저장 실패",
      );
  }
}

// Loads one built ticket option: from the page's own server in a browser tab, from the card's app-only tool in the chat.
export async function loadOption(step: Step, option: string) {
  if (browser) {
    const response = await fetch(`preview/${option}`);
    if (!response.ok) throw Error(`preview ${response.status}`);
    return {
      html: await response.text(),
      policy: response.headers.get("content-security-policy"),
    };
  }
  if (!app) throw Error("not connected");
  const result = await app.callServerTool({
    name: "read_ticket_option",
    arguments: { session_id: step.session_id, ticket: step.ticket, option },
  });
  const text = result.content?.find((item) => item.type === "text")?.text;
  if (result.isError || !text) throw Error(text || "preview failed");
  return JSON.parse(text) as { html: string; policy: string | null };
}

export async function continueConversation(
  step: Step,
  answers: Record<string, string>,
) {
  if (!app) return;
  const response = await app.sendMessage({
    role: "user",
    content: [
      {
        type: "text",
        text:
          step.stage === "ticket_design"
            ? ticketHandoff(step, answers)
            : step.stage === "draft" && answers.decision === "change"
              ? `초안을 수정해 주세요. ${answers.feedback} (세션 ${step.session_id}) read_flow로 해당 부분을 확인하고 show_draft로 다시 보여 주세요.`
              : `기획 답변을 제출했습니다. 세션 ${step.session_id}, 단계 ${step.stage}. read_flow로 확인하고 start-creation 지침에 따라 다음 단계로 진행해 주세요.`,
      },
    ],
  });
  if (response.isError) throw Error("대화에 전달하지 못했습니다");
}
