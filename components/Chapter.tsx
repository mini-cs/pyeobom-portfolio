import type { ReactNode } from "react";
import PageEnd from "@/components/PageEnd";
import { RefList, type RefItem } from "@/components/Refs";
import { nextAction, readingOrder } from "@/content/chapters";

// Chapter page shell: one white panel (title, lead, body, evidence list), then the page end.
export default function Chapter({
  href,
  lead,
  refs = [],
  children,
}: {
  href: string;
  lead?: string;
  refs?: RefItem[];
  children?: ReactNode;
}) {
  const chapter = readingOrder.find((c) => c.href === href);
  if (!chapter) throw new Error(`not in reading order: ${href}`);
  return (
    <>
      <main className="page">
        <article className="panel">
          <h1 className="chapter-title">{chapter.label}</h1>
          {lead && <p className="lead">{lead}</p>}
          {children}
          <RefList refs={refs} />
        </article>
      </main>
      <PageEnd action={nextAction(href)} />
    </>
  );
}
