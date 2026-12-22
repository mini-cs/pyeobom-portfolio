import type { ReactNode } from "react";

// Verdict mark drawn as a line shape so ○ △ × are the same size (in Pretendard 400 the × glyph is about 0.6 of ○: 46 vs 79px wide at 100px, measured 12/22).
const shapes: Record<string, ReactNode> = {
  "○": <circle cx="8" cy="8" r="6.5" />,
  "△": <path d="M8 1.5 L14.5 14 H1.5 Z" />,
  "×": <path d="M2.5 2.5 L13.5 13.5 M13.5 2.5 L2.5 13.5" />,
};

export default function Mark({ mark }: { mark: string }) {
  return (
    <span className="mark" aria-hidden="true" data-mark={mark}>
      <svg viewBox="0 0 16 16" focusable="false">
        {shapes[mark]}
      </svg>
    </span>
  );
}
