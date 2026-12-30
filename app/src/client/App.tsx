import { DraftDebug } from "./DraftDebug";
import { browser } from "./transport";

if (!browser) document.documentElement.dataset.host = "mcp";
import { usePlanner } from "./usePlanner";
import { DraftStage } from "./stages/Draft";
import { IdeaStage } from "./stages/Idea";
import { AudienceStage } from "./stages/Audience";
import { FeaturesStage } from "./stages/Features";
import { MoodStage } from "./stages/Mood";
import { ElementsStage } from "./stages/Elements";
import { TicketDesignStage } from "./stages/TicketDesign";
import { IdentityStage } from "./stages/Identity";
import { OperatorStage } from "./stages/Operator";
import { LoginStage } from "./stages/Login";
import { SummaryStage } from "./stages/Summary";
import { Fields } from "./components/Fields";
import { Description } from "./components/Description";
import { Progress } from "./components/Progress";
import type { StageProps } from "./types";

const stages: Record<string, React.ComponentType<StageProps>> = {
  audience: AudienceStage,
  features: FeaturesStage,
  identity: IdentityStage,
  mood: MoodStage,
  elements: ElementsStage,
  ticket_design: TicketDesignStage,
  operator: OperatorStage,
  login: LoginStage,
  summary: SummaryStage,
};

export function App() {
  const {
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
    previewDraft,
    submit,
  } = usePlanner();
  const Stage = step && (stages[step.stage] || Fields);
  return (
    <>
      {browser && (step?.stage === "idea" || step?.stage === "draft") && (
        <nav className="planning-preview" aria-label="개발 미리보기">
          <a
            href="/idea/"
            aria-current={step.stage === "idea" ? "page" : undefined}
          >
            사용자 요청 질문지
          </a>
          <a
            href="/draft/"
            aria-current={step.stage === "draft" ? "page" : undefined}
          >
            AI 초안
          </a>
          {["/idea/", "/draft/"].includes(location.pathname) && (
            <a href="/setup/">프로젝트 준비</a>
          )}
        </nav>
      )}
      {browser && step?.debug && step.draft && (
        <DraftDebug
          examples={step.debug}
          initial={step.draft}
          update={previewDraft}
        />
      )}
      {step?.progress && <Progress {...step.progress} />}
      <h1 id="title">
        {done && browser
          ? "답변을 저장했어요"
          : step?.title || "질문을 불러오는 중…"}
      </h1>
      <Description
        text={
          done && browser
            ? "이 탭을 닫고 대화로 돌아가 주세요. 다음 단계를 준비하고 있어요."
            : step?.description
        }
      />
      <form id="form" hidden={done && browser} onSubmit={submit}>
        <div id="fields">
          {step?.stage === "idea" ? (
            <IdeaStage
              step={step}
              values={values}
              update={update}
              attachments={attachments}
              setAttachments={setAttachments}
            />
          ) : step?.draft ? (
            <DraftStage
              key={step.draft.revision}
              draft={step.draft}
              disabled={!connected || done || busy}
            />
          ) : (
            step &&
            Stage && (
              <Stage
                key={step.stage}
                step={step}
                values={values}
                update={update}
                imageEnabled={
                  browser ||
                  step.stage === "mood" ||
                  step.stage === "ticket_design"
                }
                onImage={setImage}
              />
            )
          )}
        </div>
        <button
          hidden={!!step?.draft}
          type="submit"
          disabled={!step || !connected || busy || done}
        >
          {step?.stage === "idea" ? "초안 만들기 →" : "계속"}
        </button>
        {step?.next && <p id="next">{step.next}</p>}
      </form>
      <p id="status" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
