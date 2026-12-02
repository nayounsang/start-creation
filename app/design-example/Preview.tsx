import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Select } from "@base-ui/react/select";
import { Tabs } from "@base-ui/react/tabs";
import { Checkbox } from "@base-ui/react/checkbox";

const items = [
  { value: "morning", label: "아침" },
  { value: "afternoon", label: "오후" },
  { value: "evening", label: "저녁" },
];
export default function Preview() {
  const [toast, setToast] = useState(true);
  return (
    <main className="board">
      <header>
        <div>
          <span className="eyebrow">DESIGN DIRECTION / 01</span>
          <h1>
            하루를 가볍게,
            <br />
            <em>한 걸음씩.</em>
          </h1>
          <p>
            햇살이 드는 공간처럼 따뜻하고 편안하게.
            <br />
            작은 일에 집중할 수 있는 화면을 만들어요.
          </p>
        </div>
        <div className="header-mark" aria-hidden="true">
          ✳
        </div>
      </header>
      <Tabs.Root defaultValue="elements" className="preview-tabs">
        <Tabs.List className="preview-tab-list" aria-label="시안 보기">
          <Tabs.Tab value="elements">기본 UI 요소</Tabs.Tab>
          <Tabs.Tab value="page">예시 페이지</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="elements">
          <div className="grid">
            <section className="sample type">
              <div className="sample-heading">
                <span>01</span>
                <h2>타이포그래피</h2>
              </div>
              <div className="type-main">오늘의 작은 시작</div>
              <p>
                천천히 해도 괜찮아요.
                <br />
                나에게 필요한 만큼만 채워 보세요.
              </p>
              <span className="caption">제목 · 본문 · 설명</span>
            </section>
            <section className="sample colors">
              <div className="sample-heading">
                <span>02</span>
                <h2>대표 색상</h2>
              </div>
              <div className="palette">
                <div>
                  <i className="p1" />
                  <span>배경</span>
                </div>
                <div>
                  <i className="p2" />
                  <span>표면</span>
                </div>
                <div>
                  <i className="p3" />
                  <span>강조</span>
                </div>
                <div>
                  <i className="p4" />
                  <span>텍스트</span>
                </div>
              </div>
              <p className="caption">따뜻한 바탕에 깊은 초록으로 포인트</p>
            </section>
            <section className="sample">
              <div className="sample-heading">
                <span>03</span>
                <h2>버튼</h2>
              </div>
              <p className="muted">오늘의 첫 번째 일을 시작해 볼까요?</p>
              <div className="button-row">
                <button className="primary" type="button">
                  기록 시작하기 <span>↗</span>
                </button>
                <button className="secondary" type="button">
                  나중에 할게요
                </button>
              </div>
            </section>
            <section className="sample">
              <div className="sample-heading">
                <span>04</span>
                <h2>입력</h2>
              </div>
              <label className="field-label" htmlFor="example-title">
                오늘의 할 일
              </label>
              <input
                id="example-title"
                className="input"
                placeholder="예: 산책하며 생각 정리하기"
              />
              <p className="hint">작은 일부터 적어도 좋아요.</p>
            </section>
            <section className="sample">
              <div className="sample-heading">
                <span>05</span>
                <h2>선택</h2>
              </div>
              <label className="field-label" id="time-label">
                언제 하고 싶나요?
              </label>
              <Select.Root items={items} defaultValue="morning">
                <Select.Trigger
                  className="select-trigger"
                  aria-labelledby="time-label"
                >
                  <Select.Value />
                  <Select.Icon>⌄</Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner sideOffset={6}>
                    <Select.Popup className="select-popup">
                      <Select.List>
                        {items.map((item) => (
                          <Select.Item
                            className="select-item"
                            key={item.value}
                            value={item.value}
                          >
                            <Select.ItemText>{item.label}</Select.ItemText>
                            <Select.ItemIndicator>✓</Select.ItemIndicator>
                          </Select.Item>
                        ))}
                      </Select.List>
                    </Select.Popup>
                  </Select.Positioner>
                </Select.Portal>
              </Select.Root>
              <div className="check-row">
                <Checkbox.Root
                  className="checkbox"
                  defaultChecked
                  aria-label="알림 받기"
                >
                  <Checkbox.Indicator>✓</Checkbox.Indicator>
                </Checkbox.Root>
                <span>시작할 때 알려주기</span>
              </div>
            </section>
            <section className="sample">
              <div className="sample-heading">
                <span>06</span>
                <h2>탭</h2>
              </div>
              <Tabs.Root defaultValue="today">
                <Tabs.List className="tabs" aria-label="할 일 보기">
                  <Tabs.Tab value="today">오늘</Tabs.Tab>
                  <Tabs.Tab value="week">이번 주</Tabs.Tab>
                  <Tabs.Tab value="done">완료</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel value="today" className="tab-content">
                  <span className="dot" /> 오늘의 기록을 시작해 보세요
                </Tabs.Panel>
                <Tabs.Panel value="week" className="tab-content">
                  이번 주의 작은 계획을 모아봐요
                </Tabs.Panel>
                <Tabs.Panel value="done" className="tab-content">
                  해낸 일들을 돌아봐요
                </Tabs.Panel>
              </Tabs.Root>
            </section>
            <section className="sample">
              <div className="sample-heading">
                <span>07</span>
                <h2>모달</h2>
              </div>
              <div className="modal-sample">
                <span className="modal-icon">✳</span>
                <strong>잠시 쉬어가도 좋아요</strong>
                <p>작성한 내용은 그대로 보관할게요.</p>
                <Dialog.Root>
                  <Dialog.Trigger className="text-action">
                    자세히 보기 ↗
                  </Dialog.Trigger>
                  <Dialog.Portal>
                    <Dialog.Backdrop className="backdrop" />
                    <Dialog.Popup className="dialog">
                      <Dialog.Title>잠시 쉬어가도 좋아요</Dialog.Title>
                      <Dialog.Description>
                        작성한 내용은 그대로 보관할게요.
                      </Dialog.Description>
                      <Dialog.Close className="primary">
                        확인했어요
                      </Dialog.Close>
                    </Dialog.Popup>
                  </Dialog.Portal>
                </Dialog.Root>
              </div>
            </section>
            <section className="sample">
              <div className="sample-heading">
                <span>08</span>
                <h2>알림</h2>
              </div>
              <p className="muted">작은 성취를 기분 좋게 알려줘요.</p>
              {toast ? (
                <div className="toast">
                  <span className="toast-icon">✓</span>
                  <div>
                    <strong>기록을 저장했어요</strong>
                    <small>오늘도 한 걸음 나아갔네요.</small>
                  </div>
                  <button
                    type="button"
                    onClick={() => setToast(false)}
                    aria-label="알림 닫기"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <button
                  className="text-action"
                  type="button"
                  onClick={() => setToast(true)}
                >
                  알림 다시 보기
                </button>
              )}
            </section>
          </div>
        </Tabs.Panel>
        <Tabs.Panel value="page">
          <div className="example-page">
            <div className="page-top">
              <span className="page-logo">
                <span>✳</span> 하루 한 걸음
              </span>
              <span className="page-badge">나의 공간</span>
            </div>
            <div className="page-content">
              <div className="page-intro">
                <div>
                  <span className="page-date">나의 하루</span>
                  <h2>오늘도, 나답게</h2>
                  <p>작은 시작이 모여 좋은 하루가 돼요.</p>
                </div>
                <span className="page-sun" aria-hidden="true">
                  ✳
                </span>
              </div>
              <div className="page-layout">
                <section className="page-card">
                  <div className="page-card-heading">
                    <div>
                      <span className="page-kicker">TODAY</span>
                      <h3>오늘의 할 일</h3>
                    </div>
                    <span className="page-count">3가지</span>
                  </div>
                  <div className="task-list">
                    <label>
                      <input type="checkbox" defaultChecked />
                      <span>아침에 물 한 잔 마시기</span>
                    </label>
                    <label>
                      <input type="checkbox" />
                      <span>산책하며 생각 정리하기</span>
                    </label>
                    <label>
                      <input type="checkbox" />
                      <span>잠들기 전 오늘 돌아보기</span>
                    </label>
                  </div>
                  <button
                    type="button"
                    className="secondary page-add"
                    onClick={() =>
                      document.getElementById("page-note")?.focus()
                    }
                  >
                    + &nbsp; 새로운 기록
                  </button>
                </section>
                <div className="page-aside">
                  <section className="page-card page-highlight">
                    <span className="page-kicker">A LITTLE NOTE</span>
                    <h3>
                      완벽하지 않아도
                      <br />
                      괜찮아요.
                    </h3>
                    <p>
                      오늘 할 수 있는 만큼만,
                      <br />
                      천천히 시작해 보세요.
                    </p>
                    <span className="page-flower" aria-hidden="true">
                      ✳
                    </span>
                  </section>
                  <section className="page-card">
                    <div className="page-card-heading">
                      <div>
                        <span className="page-kicker">MEMO</span>
                        <h3>나에게 남기는 메모</h3>
                      </div>
                    </div>
                    <label htmlFor="page-note" className="sr-only">
                      나에게 남기는 메모
                    </label>
                    <textarea
                      id="page-note"
                      className="page-note"
                      placeholder="지금 떠오르는 생각을 적어보세요."
                    />
                  </section>
                </div>
              </div>
            </div>
          </div>
        </Tabs.Panel>
      </Tabs.Root>
      <footer>
        <span>작은 시작을 위한 디자인</span>
        <span>따뜻함 · 여유 · 집중</span>
      </footer>
    </main>
  );
}
