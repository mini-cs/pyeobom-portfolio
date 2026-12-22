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

// Grey band over folded text; works without script (details/summary). Only the label for the current state is drawn.
// `rest`: the first line is already in view above, so the band names what is left.
export default function Fold({ count, rest, children }: { count: number; rest?: boolean; children: ReactNode }) {
  return (
    <details className="fold">
      <summary>
        <span className="fold-closed">{rest ? `나머지 ${count}개 더 보기` : `자세히 보기 · ${count}`}</span>
        <span className="fold-open">접기</span>
        <Chevron dir="down" />
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}

// Sub-pages and specs (DESIGN 모양): up to two lines are all in view; from three, the first stays out and the rest fold.
export function FoldRest<T>({ lines, list }: { lines: T[]; list: (lines: T[]) => ReactNode }) {
  if (lines.length <= 2) return list(lines);
  return (
    <>
      {list(lines.slice(0, 1))}
      <Fold count={lines.length - 1} rest>
        {list(lines.slice(1))}
      </Fold>
    </>
  );
}
