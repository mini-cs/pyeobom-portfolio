"use client";

import { useEffect, useState } from "react";

// Wide-screen step index (1024px and up). Links work without script; the script only marks the section now in view.
export default function StepIndex({ title, items }: { title: string; items: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const sections = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => e !== null);
    if (sections.length === 0) return;
    // Now = the last section whose top has passed the top third of the screen; the last one at the page end; else the first.
    const measure = () => {
      frame = 0;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let now = sections[0];
      if (atEnd) now = sections[sections.length - 1];
      else for (const s of sections) if (s.getBoundingClientRect().top <= window.innerHeight / 3) now = s;
      setCurrent(now.id);
    };
    // Scroll and resize events are folded into one measurement per frame.
    let frame = requestAnimationFrame(measure);
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);

  return (
    <nav className="step-index" aria-label={title}>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={current === i.id ? "location" : undefined}>
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
