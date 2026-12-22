import Image from "next/image";
import { Fragment } from "react";
import Fold from "@/components/Fold";
import IPhoneFrame from "@/components/IPhoneFrame";
import { RefMark } from "@/components/Refs";
import StackTable from "@/components/StackTable";
import Zoom from "@/components/Zoom";

export type SectionItem = { text: string; ref?: number };
export type SectionPair = { label: string; text: string; ref?: number };
export type SectionScreen = { caption: string; src: string; width: number; height: number; alt: string; zoomLabel: string; ref?: number };
export type ChapterSection = {
  title: string;
  date?: string;
  when?: string;
  items?: SectionItem[];
  pairs?: SectionPair[];
  table?: { columns: string[]; rows: string[][]; numeric?: boolean };
  closeLabel?: string;
  screens?: SectionScreen[];
  notes?: SectionItem[];
};

const Ref = ({ id }: { id?: number }) => (id ? <RefMark id={id} /> : null);

function Pairs({ pairs, className = "pair" }: { pairs: SectionPair[]; className?: string }) {
  return (
    <dl className={className}>
      {pairs.map((p) => (
        <Fragment key={p.label}>
          <dt>{p.label}</dt>
          <dd>
            {p.text}
            <Ref id={p.ref} />
          </dd>
        </Fragment>
      ))}
    </dl>
  );
}

// Dated section: date on the timeline, then the first pair as the big line and the rest folded (DESIGN 모양, 개정 이력).
function Version({ title, date, when, pairs = [] }: ChapterSection) {
  const rest = pairs.slice(1);
  return (
    <section className="rev">
      <p className="rev-when">
        <time dateTime={date}>{when}</time>
      </p>
      <div>
        <h2>{title}</h2>
        <Pairs pairs={pairs.slice(0, 1)} className="rev-lead" />
        {rest.length > 0 && (
          <Fold count={rest.length}>
            <Pairs pairs={rest} />
          </Fold>
        )}
      </div>
    </section>
  );
}

// Sub-chapter body drawn from JSON: each section is a heading and then, in this order,
// folded list → folded label/value list → table → phone pictures → small print. Tables and small print are never folded.
export default function ChapterSections({ sections }: { sections: ChapterSection[] }) {
  return (
    <>
      {sections.map((s) =>
        s.date ? (
          <Version key={s.title} {...s} />
        ) : (
          <section key={s.title}>
            <h2>{s.title}</h2>
            {s.items && (
              <Fold count={s.items.length}>
                <ul>
                  {s.items.map((i) => (
                    <li key={i.text}>
                      {i.text}
                      <Ref id={i.ref} />
                    </li>
                  ))}
                </ul>
              </Fold>
            )}
            {s.pairs && (
              <Fold count={s.pairs.length}>
                <Pairs pairs={s.pairs} />
              </Fold>
            )}
            {s.table && (
              <StackTable
                caption={s.title}
                numeric={s.table.numeric}
                columns={s.table.columns.map((label, i) => ({ key: `c${i}`, label }))}
                rows={s.table.rows.map((row) => Object.fromEntries(row.map((cell, i) => [`c${i}`, cell])))}
              />
            )}
            {s.screens && (
              <div className="screens">
                {s.screens.map((sc) => (
                  <figure key={sc.src}>
                    <Zoom label={sc.zoomLabel} closeLabel={s.closeLabel ?? ""} src={sc.src} alt={sc.alt} width={sc.width} height={sc.height}>
                      <IPhoneFrame className="screens-frame">
                        <Image src={sc.src} alt={sc.alt} width={sc.width} height={sc.height} />
                      </IPhoneFrame>
                    </Zoom>
                    <figcaption className="note">
                      {sc.caption}
                      <Ref id={sc.ref} />
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
            {s.notes?.map((n) => (
              <p key={n.text} className="note">
                {n.text}
                <Ref id={n.ref} />
              </p>
            ))}
          </section>
        ),
      )}
    </>
  );
}
