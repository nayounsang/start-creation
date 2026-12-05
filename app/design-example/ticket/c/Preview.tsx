import { useState, type FormEvent } from "react";

const first = [
  { id: 1, text: "아침 약 챙겨 먹기", time: "오전 8:00", done: true },
  { id: 2, text: "빨래 널기", time: "오전 10:00", done: false },
  { id: 3, text: "친구에게 답장하기", time: "오후 2:00", done: false },
  { id: 4, text: "산책 20분", time: "오후 6:00", done: false },
];

// Option C of the sample ticket "할 일 목록 화면": a table to compare many tasks at once.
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
      <div className="scroll">
        <table>
          <caption className="visually-hidden">오늘 할 일 목록</caption>
          <thead>
            <tr><th scope="col">할 일</th><th scope="col">시간</th><th scope="col">상태</th></tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className={item.done ? "done" : ""}>
                <td>{item.text}</td>
                <td>{item.time}</td>
                <td>
                  <button type="button" aria-pressed={item.done} onClick={() => toggle(item.id)}>
                    {item.done ? "완료" : "하는 중"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form className="add" onSubmit={add}>
        <label htmlFor="new-task">새 할 일</label>
        <input id="new-task" value={text} onChange={(e) => setText(e.target.value)} placeholder="작은 일부터 적어도 좋아요" />
        <button type="submit">추가</button>
      </form>
    </main>
  );
}
