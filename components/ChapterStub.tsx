import type { ReactNode } from "react";
import PageEnd from "@/components/PageEnd";
import { nextAction, readingOrder } from "@/content/chapters";

export default function ChapterStub({ href, children }: { href: string; children?: ReactNode }) {
  const chapter = readingOrder.find((c) => c.href === href);
  if (!chapter) throw new Error(`not in reading order: ${href}`);
  return (
    <>
      <main className="page">
        <h1 className="chapter-title">{chapter.label}</h1>
        <p>이 장은 준비하고 있어요.</p>
        {children}
      </main>
      <PageEnd action={nextAction(href)} />
    </>
  );
}
