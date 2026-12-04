// A rough bar, not a step counter: it shows how far along the flow is without printing numbers.
export function Progress({ index, total }: { index: number; total: number }) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label="진행 상황"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={index}
      aria-valuetext={`${total}단계 중 ${index}단계`}
    >
      <div
        className="progress-fill"
        style={{ width: `${Math.round((index / total) * 100)}%` }}
      />
    </div>
  );
}
