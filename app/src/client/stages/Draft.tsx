import { appleAccount, nextSteps } from "../nextSteps";
import { AppleLoginHint } from "../components/AppleLoginHint";
import { previewStyle } from "../../server/previewStyle";
import { PersonaAvatar } from "./PersonaAvatar";
import { useRef, useState } from "react";
import type { Draft } from "../../server/idea";
import { DesktopPublicNotice } from "../components/DesktopPublicNotice";

const sections = ["overview", "features", "design", "next"];
const forms = { web: "웹사이트", mobile: "모바일 앱", desktop: "데스크톱 앱" };
const names = { google: "구글", kakao: "카카오", apple: "애플" };
function Showcase({ theme }: { theme: Draft["designs"][number] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [toast, setToast] = useState(0);
  function notify() {
    setToast((n) => n + 1);
  }
  return (
    <div className="specimen" style={previewStyle(theme)}>
      <section className="sample-type">
        <div>
          <b>안녕하세요</b>
          <p>한눈에 읽히는 글자와 편안한 여백</p>
          <small>가나다라　Aa Bb　0123456789</small>
        </div>
        <div className="sample-colors" aria-label="색상 조합">
          {[
            theme.background,
            theme.surface,
            theme.text,
            theme.accent,
            theme.onAccent,
          ].map((color, i) => (
            <span
              key={i}
              style={{ background: color }}
              aria-label={color}
              role="img"
            />
          ))}
        </div>
      </section>
      <section>
        <h3>버튼과 선택</h3>
        <div className="sample-line">
          <button
            type="button"
            className="sample-button primary"
            onClick={() => dialog.current?.showModal()}
          >
            확인창 열기
          </button>
          <button type="button" className="sample-button" onClick={notify}>
            알림 보기
          </button>
          <span className="sample-badge">새 소식</span>
        </div>
        <div className="sample-line">
          <label>
            <input type="checkbox" defaultChecked />
            선택
          </label>
          <label>
            <input type="checkbox" role="switch" defaultChecked />
            켜기
          </label>
        </div>
      </section>
      <section>
        <h3>입력과 목록</h3>
        <input
          type="text"
          aria-label="글자 입력 예시"
          placeholder="글자를 입력해 보세요"
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
        />
        <div className="sample-row">
          <span>첫 번째 항목</span>
          <span className="sample-badge">선택됨</span>
        </div>
        <div className="sample-row">
          <span>두 번째 항목</span>
          <span aria-hidden="true">›</span>
        </div>
      </section>
      <dialog ref={dialog} aria-labelledby="sample-question">
        <h3 id="sample-question">변경한 내용을 저장할까요?</h3>
        <div className="sample-line">
          <button
            type="button"
            className="sample-button"
            onClick={() => dialog.current?.close()}
          >
            취소
          </button>
          <button
            type="button"
            className="sample-button primary"
            onClick={() => {
              dialog.current?.close();
              notify();
            }}
          >
            저장
          </button>
        </div>
      </dialog>
      <div role="status">
        {toast > 0 && (
          <div
            key={toast}
            className="sample-alert"
            onAnimationEnd={() => setToast(0)}
          >
            ✓　저장했어요.
          </div>
        )}
      </div>
    </div>
  );
}

export function DraftStage({
  draft: d,
  disabled,
}: {
  draft: Draft;
  disabled: boolean;
}) {
  const [page, setPage] = useState(
    Math.max(0, sections.indexOf(d.section || "")),
  );
  const [selected, setChoice] = useState(d.choice ?? 0);
  const choice = d.designs[selected] ? selected : 0;
  const [editing, setEditing] = useState(false);
  const [feedback, setFeedback] = useState(sections.map(() => ""));
  const storeRelease = d.form === "mobile" && d.purpose === "public";
  const heading = useRef<HTMLOListElement>(null);
  function move(next: number) {
    setEditing(false);
    setPage(next);
    heading.current?.focus();
    heading.current?.scrollIntoView({ block: "nearest" });
  }
  return (
    <fieldset className="draft" disabled={disabled}>
      <input type="hidden" name="revision" value={d.revision} />
      <input type="hidden" name="section" value={sections[page]} />
      <input
        type="hidden"
        name="decision"
        value={editing ? "change" : "accept"}
      />
      <input type="hidden" name="choice" value={choice} />
      <ol
        className="draft-steps"
        aria-label="초안 검토 단계"
        tabIndex={-1}
        ref={heading}
      >
        {["서비스 소개", "주요 기능", "디자인", "다음 작업"].map((name, i) => (
          <li key={name}>
            <button
              type="button"
              aria-current={i === page ? "step" : undefined}
              onClick={() => move(i)}
            >
              {name}
            </button>
          </li>
        ))}
      </ol>
      {page === 0 && (
        <div className="overview">
          <p className="tagline">{d.description}</p>
          {d.keywords?.length > 0 && (
            <div className="idea-chips" aria-label="키워드">
              {d.keywords.map((word, i) => (
                <span key={i} className="draft-role">
                  {word}
                </span>
              ))}
            </div>
          )}
          <h2>이런 사람이 이용할 거예요.</h2>
          <article className="persona">
            <header>
              {d.persona.avatar && <PersonaAvatar {...d.persona.avatar} />}
              <div>
                <strong>{d.persona.name}</strong>
                <span>{d.audience}</span>
              </div>
            </header>
            <p>{d.persona.story}</p>
          </article>
          <h2>어떤 불편함이 있나요?</h2>
          <p>{d.problem}</p>
          {!!d.alternatives?.length && (
            <>
              <h2>비슷한 서비스와 도구</h2>
              {d.alternatives.map((item, i) => (
                <p key={i}>
                  <strong>{item.name}</strong>　{item.description}
                </p>
              ))}
            </>
          )}
          <h2>이용 방식</h2>
          <strong>
            {d.purpose === "public" ? "다른 사람도" : "나만"} 사용하는{" "}
            {forms[d.form]}
          </strong>
          <p>{d.form_reason}</p>
          {storeRelease && (
            <p className="draft-hint">
              스토어에 공개하려면 개발자 등록비와 심사 기간이 필요해요. 계정에
              따라 구글 플레이는 최소 14일의 비공개 테스트도 필요해요.
            </p>
          )}
          {d.form === "mobile" && !storeRelease && (
            <p className="draft-hint">
              이 방식으로 아이폰에 설치하려면 {appleAccount} 계정이 필요해요.
              안드로이드는 스토어 등록 없이 설치할 수 있어요.
            </p>
          )}
          <DesktopPublicNotice purpose={d.purpose} form={d.form} />
        </div>
      )}
      {page === 1 && (
        <>
          {d.features.map((f, i) => (
            <details
              key={f.name + i}
              open={
                i === 0 ||
                (d.features.length <= 3 &&
                  !d.features.some((f) => f.branches?.length))
              }
            >
              <summary>
                {f.name}{" "}
                {f.roles?.map((role) => (
                  <span className="draft-role" key={role}>
                    {role}
                  </span>
                ))}
              </summary>
              <p>{f.description}</p>
              {f.flow && <p className="feature-flow">{f.flow.join(" → ")}</p>}
              {f.bullets && <ul>{f.bullets.map((item, j) => <li key={j}>{item}</li>)}</ul>}
              {f.steps && <ol>{f.steps.map((item, j) => <li key={j}>{item}</li>)}</ol>}
              {f.branches?.map((branch, j) => (
                <p className="branch" key={j}>
                  <strong>{branch.when}</strong> {branch.result}
                </p>
              ))}
              {f.scenario && <p className="scenario"><strong>예를 들어</strong><br />{f.scenario}</p>}
            </details>
          ))}
          <h2>로그인</h2>
          <p>
            {d.providers.length
              ? d.providers.map((p) => names[p]).join(", ") +
                " 계정으로 로그인해요."
              : "로그인 없이 이용할 수 있어요."}
          </p>
          {(d.providers.includes("apple") || d.providers.includes("kakao")) && (
            <aside className="draft-hint">
              {d.form === "mobile" &&
                d.providers.includes("apple") &&
                d.providers.some((p) => p !== "apple") && (
                  <p>
                    <AppleLoginHint />
                  </p>
                )}
              {d.providers.includes("apple") && (
                <p>애플 로그인을 연결하려면 {appleAccount} 계정이 필요해요.</p>
              )}
              {d.providers.includes("kakao") && (
                <p>
                  카카오에서 이메일을 필수로 받으려면 비즈 앱 전환(카카오에서 앱
                  운영자 정보를 확인받는 절차)이 필요해요. 개인 개발자는
                  본인인증을 진행해요.
                </p>
              )}
            </aside>
          )}
          {!!d.requirements.length && (
            <>
              <h2>세부 조건</h2>
              {typeof d.requirements === "string" ? (
                <p>{d.requirements}</p>
              ) : (
                d.requirements.map((group, i) => (
                  <details key={i}>
                    <summary>{group.title}</summary>
                    <ul>
                      {group.rules.map((rule, j) => (
                        <li key={j}>{rule}</li>
                      ))}
                    </ul>
                  </details>
                ))
              )}
            </>
          )}
        </>
      )}
      {page === 2 && (
        <>
          <p>
            이런 디자인으로 서비스를 만들 예정이에요. 마음에 드는 시안을 눌러
            선택하거나 피드백을 주세요.
          </p>
          <div className="idea-chips">
            {d.designs.map((t, i) => (
              <button
                type="button"
                key={i}
                aria-pressed={choice === i}
                onClick={() => setChoice(i)}
              >
                {String.fromCharCode(65 + i)}. {t.name}
              </button>
            ))}
          </div>
          <Showcase theme={d.designs[choice]} />
        </>
      )}
      {page === 3 && (
        <section className="draft-next">
          <h2>프로젝트 준비와 이후에 필요한 계정</h2>
          <p>먼저 개발 환경을 준비해요. 그다음 프로젝트 대화에서 원하는 기능을 요청하세요. 아래 계정은 해당 작업을 요청할 때 안내해 드려요.</p>
          <ol>
            {nextSteps(d).map(({ title, detail, accounts }) => (
              <li key={title}>
                <strong>{title}</strong>
                <p>{detail}</p>
                {accounts.length > 0 && <small>{accounts.join(" · ")}</small>}
              </li>
            ))}
          </ol>
          {storeRelease && (
            <aside className="draft-hint">
              <strong>출시 전 테스트와 심사</strong>
              <p>
                <b>구글 플레이</b>　2023년 11월 13일 이후 만든 개인 개발자
                계정이라면 테스터 12명 이상이 비공개 테스트에 14일 연속 참여해야
                해요. 이후 정식 출시 권한을 신청해요.
              </p>
              <p>
                <b>앱스토어</b>　TestFlight로 외부 테스터를 초대하려면 첫 버전이
                베타 심사를 통과해야 해요. 정식 출시 심사는 별도로 진행돼요.
              </p>
            </aside>
          )}
          {(d.purpose === "public" ||
            d.form === "mobile" ||
            d.providers.includes("apple")) && (
            <p className="fee-note">
              금액은 미국 달러 기준이에요. 실제 요금은 지역과 사용량에 따라
              달라질 수 있어요.
            </p>
          )}
        </section>
      )}
      {editing && (
        <label>
          피드백을 주세요.
          <textarea
            autoFocus
            required
            name="feedback"
            maxLength={2000}
            value={feedback[page]}
            onChange={(e) =>
              setFeedback(
                feedback.map((text, i) => (i === page ? e.target.value : text)),
              )
            }
          />
        </label>
      )}
      <div className="draft-actions">
        <button type="button" onClick={() => setEditing(!editing)}>
          {editing ? "취소" : "피드백 주기"}
        </button>
        {editing || page === 3 ? (
          <button
            key="submit"
            type="submit"
            disabled={editing && !feedback[page].trim()}
          >
            {editing ? "수정 요청" : "프로젝트 만들기"}
          </button>
        ) : (
          <button key="next" type="button" onClick={() => move(page + 1)}>
            {page === 2 ? "다음 작업 보기 →" : "좋아요 →"}
          </button>
        )}
      </div>
    </fieldset>
  );
}
