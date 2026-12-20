import Image from "next/image";
import { Fragment } from "react";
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
  table?: { columns: string[]; rows: string[][] };
  closeLabel?: string;
  screens?: SectionScreen[];
  notes?: SectionItem[];
};

const Ref = ({ id }: { id?: number }) => (id ? <RefMark id={id} /> : null);

// Sub-chapter body drawn from JSON: each section is a heading and then, in this order,
// list → label/value list → table → phone pictures → small print.
export default function ChapterSections({ sections }: { sections: ChapterSection[] }) {
  return (
    <>
      {sections.map((s) => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          {s.when && (
            <p className="note">
              <time dateTime={s.date}>{s.when}</time>
            </p>
          )}
          {s.items && (
            <ul>
              {s.items.map((i) => (
                <li key={i.text}>
                  {i.text}
                  <Ref id={i.ref} />
                </li>
              ))}
            </ul>
          )}
          {s.pairs && (
            <dl className="pair">
              {s.pairs.map((p) => (
                <Fragment key={p.label}>
                  <dt>{p.label}</dt>
                  <dd>
                    {p.text}
                    <Ref id={p.ref} />
                  </dd>
                </Fragment>
              ))}
            </dl>
          )}
          {s.table && (
            <StackTable
              caption={s.title}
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
      ))}
    </>
  );
}
