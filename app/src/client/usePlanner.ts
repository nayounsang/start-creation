import { useEffect, useState } from "react";
import { browser, connect, save, continueConversation } from "./transport";
import type { Step } from "./types";
import { isVisible } from "./visible";

export function usePlanner() {
  const [step, setStep] = useState<Step>();
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [image, setImage] = useState<File>();

  useEffect(() => {
    connect(setStep)
      .then(() => setConnected(true))
      .catch((e) => setStatus(`연결하지 못했습니다: ${e.message}`));
  }, []);
  useEffect(() => {
    if (!step) return;
    document.body.dataset.stage = step.stage;
    setValues(
      Object.fromEntries(step.fields.map((f) => [f.id, f.value || ""])),
    );
    setImage(undefined);
    setDone(false);
  }, [step]);

  const update = (id: string, value: string) => {
    setValues((v) => ({ ...v, [id]: value }));
    if (!busy) setStatus("");
  };
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!step || busy || done) return;
    const answers = Object.fromEntries(
      Object.entries(values)
        .map(([key, value]) => [key, value.trim()])
        .filter(([, value]) => value),
    );
    const shown = step.fields.filter((f) => isVisible(f, values));
    for (const f of step.fields) if (!shown.includes(f)) delete answers[f.id];
    if (step.stage === "mood" && answers.mood) delete answers.custom_mood;
    if (
      (step.stage === "elements" || step.stage === "ticket_design") &&
      answers.decision !== "change"
    )
      delete answers.feedback;
    // The tab that was open says nothing about which options an opinion is about.
    if (step.stage === "ticket_design" && answers.decision !== "accept")
      delete answers.choice;
    if (step.stage === "mood" && !answers.mood && !answers.custom_mood) {
      if (image) answers.custom_mood = "첨부 이미지를 참고해 주세요.";
      else {
        setStatus("사진을 선택하거나 원하는 분위기를 적어 주세요.");
        return;
      }
    }
    if (shown.some((f) => f.required !== false && !answers[f.id])) {
      setStatus("필수 항목을 입력해 주세요.");
      return;
    }
    if (
      (step.stage === "elements" || step.stage === "ticket_design") &&
      answers.decision === "change" &&
      !image &&
      !answers.feedback
    ) {
      setStatus("바꾸고 싶은 점을 적거나 이미지를 첨부해 주세요.");
      return;
    }
    if (step.stage === "login" && answers.login !== "needed")
      for (const id of ["google", "kakao", "apple"]) delete answers[id];
    if (
      (step.stage === "login" || step.stage === "summary") &&
      answers.login === "needed" &&
      !["google", "kakao", "apple"].some((id) => answers[id])
    ) {
      setStatus("로그인 방식을 하나 이상 골라 주세요.");
      return;
    }
    if (
      step.stage === "features" &&
      !["feature_1", "feature_2", "feature_3"].some((id) => answers[id])
    ) {
      setStatus("핵심 기능을 하나 이상 적어 주세요.");
      return;
    }
    setBusy(true);
    setStatus("저장하고 다음 단계로 진행하는 중입니다…");
    let saved = false;
    try {
      await save(
        step,
        answers,
        (step.stage === "mood" && answers.mood) ||
          ((step.stage === "elements" || step.stage === "ticket_design") &&
            answers.decision !== "change")
          ? undefined
          : image,
      );
      saved = true;
      await continueConversation(step, answers);
      setDone(true);
      setStatus(
        browser
          ? ""
          : "저장했습니다. 다음 단계가 자동으로 시작되지 않으면, 입력창에 채워진 메시지를 Enter로 전송해 주세요.",
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setStatus(
        saved
          ? `답변은 저장됐지만 진행하지 못했습니다: ${message}. 다시 눌러 주세요.`
          : `저장하지 못했습니다: ${message}`,
      );
    } finally {
      setBusy(false);
    }
  }
  return {
    step,
    connected,
    status,
    busy,
    done,
    values,
    update,
    setImage,
    submit,
  };
}
