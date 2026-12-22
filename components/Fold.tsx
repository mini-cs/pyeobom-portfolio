import type { ReactNode } from "react";

const chevrons = { down: "M3.5 6 L8 10.5 L12.5 6", left: "M10 3.5 L5.5 8 L10 12.5", right: "M6 3.5 L10.5 8 L6 12.5" };

// 16px chevron for the fold line, the more rows and the page end; the same line weight everywhere (DESIGN 모양, 케이스 쪽).
export function Chevron({ dir }: { dir: keyof typeof chevrons }) {
  return (
    <svg className="chevron" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d={chevrons[dir]} />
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
