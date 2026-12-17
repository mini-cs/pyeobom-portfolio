import type { ReactNode } from "react";

export default function ChapterStub({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <main className="page">
      <h1 className="chapter-title">{title}</h1>
      <p>이 장은 준비하고 있어요.</p>
      {children}
    </main>
  );
}
