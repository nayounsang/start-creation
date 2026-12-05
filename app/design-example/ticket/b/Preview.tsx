import { useState, type FormEvent } from "react";

const first = [
  { id: 1, text: "아침 약 챙겨 먹기", time: "오전 8:00", done: true },
  { id: 2, text: "빨래 널기", time: "오전 10:00", done: false },
  { id: 3, text: "친구에게 답장하기", time: "오후 2:00", done: false },
  { id: 4, text: "산책 20분", time: "오후 6:00", done: false },
];

// Option B of the sample ticket "할 일 목록 화면": one card per task and a card to add a new one.
export default function Preview() {
  const [items, setItems] = useState(first);
  const [text, setText] = useState("");
  const toggle = (id: number) =>
    setItems((list) =>
      list.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    );
  const add = (event: FormEvent) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    setItems((list) => [...list, { id: Date.now(), text: value, time: "시간 정하기", done: false }]);
    setText("");
  };
  return (
    <main className="screen">
      <h1>오늘 할 일</h1>
      <p className="sub">{items.filter((item) => !item.done).length}개가 남았어요.</p>
      <div className="cards">
        {items.map((item) => (
          <article key={item.id} className={item.done ? "card done" : "card"}>
            <span className="chip">{item.time}</span>
            <h2>{item.text}</h2>
            <button type="button" aria-pressed={item.done} onClick={() => toggle(item.id)}>
              {item.done ? "다시 할래요" : "다 했어요"}
            </button>
          </article>
        ))}
        <form className="card add" onSubmit={add}>
          <label htmlFor="new-task">새 할 일</label>
          <input id="new-task" value={text} onChange={(e) => setText(e.target.value)} placeholder="작은 일부터 적어도 좋아요" />
          <button type="submit">추가하기</button>
        </form>
      </div>
    </main>
  );
}
