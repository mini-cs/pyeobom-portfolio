"use client";

import { useCasePages } from "@/components/CasePages";

// Wide-screen step index (1024px and up). With script each link turns to that page; without it, it jumps down the long page.
export default function StepIndex({ title, items }: { title: string; items: { id: string; label: string }[] }) {
  const { paged, current } = useCasePages();
  return (
    <nav className="step-index" aria-label={title}>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={paged && current === i.id ? "location" : undefined}>
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
