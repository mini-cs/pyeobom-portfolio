"use client";

import { useEffect, useRef, useState } from "react";

const ARROW = " → ";
const COUNT_MS = 900;

// "56분 → 23분" part way (0 ~ 1): the value after the arrow runs from the one before it, same unit and decimals.
function valueAt(value: string, progress: number) {
  const [from, to] = value.split(ARROW);
  const decimals = to.split(".")[1]?.length ?? 0;
  const now = parseFloat(from) + (parseFloat(to) - parseFloat(from)) * progress;
  return from + ARROW + now.toFixed(decimals) + to.replace(/[\d.]+/, "");
}

// Three figures on the cover. The page is built with the final values; the count runs once, when the group comes into view.
export default function CoverFigures({ figures }: { figures: { name: string; value: string; note: string }[] }) {
  const ref = useRef<HTMLDListElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    // 0.4: stacked on a phone, the first moving value is still below the screen, so its final value is not seen before the count.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.4) return;
        seen.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, Math.max(0, (now - start) / COUNT_MS));
          setProgress(1 - (1 - t) ** 3);
          if (t < 1) frame = requestAnimationFrame(step);
        };
        step(start);
      },
      { threshold: 0.4 },
    );
    seen.observe(ref.current!);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <dl className="cover-figures" ref={ref}>
      {figures.map((f) => (
        <div key={f.name}>
          <dt>{f.name}</dt>
          <dd className="cover-value">
            {f.value.includes(ARROW) ? (
              <>
                <span className="visually-hidden">{f.value}</span>
                <span aria-hidden="true">{valueAt(f.value, progress)}</span>
              </>
            ) : (
              <span>{f.value}</span>
            )}
          </dd>
          <dd>{f.note}</dd>
        </div>
      ))}
    </dl>
  );
}
