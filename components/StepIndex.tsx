"use client";

import { useEffect, useState } from "react";

// Wide-screen step index (1024px and up). Links work without script; the script only marks the section now in view.
export default function StepIndex({ title, items }: { title: string; items: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const sections = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => e !== null);
    const inBand = new Set<HTMLElement>();
    // A section counts as "now" while it crosses the top third of the screen; between sections the last one stays.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inBand.add(e.target as HTMLElement);
          else inBand.delete(e.target as HTMLElement);
        }
        const top = [...inBand].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
        if (top) setCurrent(top.id);
      },
      { rootMargin: "0px 0px -66% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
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
