import { App } from "@modelcontextprotocol/ext-apps";
import type { Step } from "./types";

export const browser = location.protocol === "http:";
const app = browser
  ? null
  : new App({ name: "Start creation planning", version: "0.1.0" });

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

export async function save(
  step: Step,
  answers: Record<string, string>,
  file?: File,
) {
  if (browser) {
    if (file && file.size > 5000000)
      throw Error("이미지는 5MB 이하여야 합니다.");
    const image = file
      ? await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(Error("이미지를 읽지 못했습니다."));
          reader.readAsDataURL(file);
        })
      : undefined;
    const response = await fetch("submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers, image }),
    });
    const result = await response.json();
    if (!response.ok) throw Error(result.error);
  } else if (app) {
    const result = await app.callServerTool({
      name: "submit_step",
      arguments: { session_id: step.session_id, stage: step.stage, answers },
    });
    if (result.isError)
      throw Error(
        result.content?.find((item) => item.type === "text")?.text ||
          "저장 실패",
      );
  }
}

export async function continueConversation(step: Step) {
  if (!app) return;
  const response = await app.sendMessage({
    role: "user",
    content: [
      {
        type: "text",
        text: `기획 답변을 제출했습니다. 세션 ${step.session_id}, 단계 ${step.stage}. read_flow로 확인하고 start-creation 지침에 따라 다음 단계로 진행해 주세요.`,
      },
    ],
  });
  if (response.isError) throw Error("대화에 전달하지 못했습니다");
}
