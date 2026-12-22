import type { ReactNode } from "react";

// 16px chevron for the fold line and the more rows; the same line weight in both places (DESIGN 모양, 케이스 쪽).
export function Chevron({ dir }: { dir: "down" | "right" }) {
  return (
    <svg className="chevron" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d={dir === "down" ? "M3.5 6 L8 10.5 L12.5 6" : "M6 3.5 L10.5 8 L6 12.5"} />
    </svg>
  );
}

// "자세히 보기 · N" line over the original text; works without script (details/summary).
// Only one label is drawn at a time, so the line reads "자세히 보기 · N" when closed and "접기" when open.
export default function Fold({ count, children }: { count: number; children: ReactNode }) {
  return (
    <details className="fold">
      <summary>
        <span className="fold-closed">자세히 보기 · {count}</span>
        <span className="fold-open">접기</span>
        <Chevron dir="down" />
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}
