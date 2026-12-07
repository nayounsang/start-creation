import { browser } from "./transport";

if (!browser) document.documentElement.dataset.host = "mcp";
import { usePlanner } from "./usePlanner";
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
    submit,
  } = usePlanner();
  const Stage = step && (stages[step.stage] || Fields);
  return (
    <>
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
          {step && Stage && (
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
          )}
        </div>
        <button type="submit" disabled={!step || !connected || busy || done}>
          계속
        </button>
        {step?.next && <p id="next">{step.next}</p>}
      </form>
      <p id="status" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
