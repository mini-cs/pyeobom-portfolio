import type { ReactNode } from "react";
import PageEnd from "@/components/PageEnd";
import PageNav from "@/components/PageNav";
import RefPopover from "@/components/RefPopover";
import { RefList, type RefItem } from "@/components/Refs";
import { nextAction, readingOrder } from "@/content/chapters";

// Chapter page shell: one white panel (title, lead, body, evidence list, previous/next), then the page end.
// With `index`, the panel gets a left column for it on wide screens (hidden at 1023px and below).
export default function Chapter({
  href,
  lead,
  refs = [],
  index,
  children,
}: {
  href: string;
  lead?: string;
  refs?: RefItem[];
  index?: ReactNode;
  children?: ReactNode;
}) {
  const chapter = readingOrder.find((c) => c.href === href);
  if (!chapter) throw new Error(`not in reading order: ${href}`);
  const body = (
    <>
      <h1 className="chapter-title">{chapter.label}</h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
      <RefList refs={refs} />
      {refs.length > 0 && <RefPopover refs={refs} />}
      <PageNav href={href} />
    </>
  );
  return (
    <>
      <main className="page">
        {index ? (
          <article className="panel has-index">
            <div className="panel-index">{index}</div>
            <div className="panel-main">{body}</div>
          </article>
        ) : (
          <article className="panel">{body}</article>
        )}
      </main>
      <PageEnd action={nextAction(href)} />
    </>
  );
}
