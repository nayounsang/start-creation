import { keywordList, serviceIntro } from "../server/draftSettings";
import { useEffect, useState } from "react";
import { browser, connect, save, continueConversation } from "./transport";
import type { Step, Attachment } from "./types";
import { isVisible } from "./visible";

export function usePlanner() {
  const [step, setStep] = useState<Step>();
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [attachments, setAttachments] = useState<Attachment[]>([]);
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
    setAttachments([]);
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
      (step.draft
        ? Array.from(new FormData(event.currentTarget), ([k, v]) => [
            k,
            String(v),
          ])
        : Object.entries(values)
      )
        .map(([key, value]) => [key, value.trim()])
        .filter(([, value]) => value),
    );
    if (step.stage === "idea" && answers.keywords) {
      answers.keywords = keywordList(answers.keywords).join(",");
      if (!answers.keywords) delete answers.keywords;
    }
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
    if (browser && step.stage === "draft") {
      setStatus(
        answers.decision === "change"
          ? "미리보기에서는 수정 요청을 보내지 않아요. 실제 대화에서는 AI가 초안을 고쳐드려요."
          : "미리보기는 여기까지예요. 실제 프로젝트는 생성되지 않아요.",
      );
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
        attachments.filter((a) => shown.some((f) => f.id === a.field)),
      );
      saved = true;
      if (browser && step.stage === "idea") {
        const response = await fetch("../draft/step");
        if (response.ok) {
          const sample = await response.json();
          if (answers.purpose === "personal" && sample.debug) {
            sample.draft = sample.debug.find(
              (d: NonNullable<Step["draft"]>) => d.purpose === "personal",
            );
          }
          Object.assign(sample.draft, serviceIntro(sample.draft, answers));
          sample.title = sample.draft.name;
          sample.draft.purpose = answers.purpose;
          sample.draft.style =
            [
              answers.style,
              answers.reference,
              answers.exclude && "제외 · " + answers.exclude,
            ]
              .filter(Boolean)
              .join(" · ") || sample.draft.style;
          sample.description =
            "미리보기용 예시예요. 실제 AI는 대화에서 입력과 자료를 읽고 초안을 만들어요.";
          setStatus("");
          setStep(sample);
          window.scrollTo(0, 0);
          return;
        }
      }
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
    attachments,
    setAttachments,
    previewDraft(draft: NonNullable<Step["draft"]>) {
      if (!browser || !step?.debug) return;
      setStep({ ...step, title: draft.name, description: "", draft });
      setStatus("");
    },
    submit,
  };
}
