import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import AnswerShot from "@/components/AnswerShot";
import Chapter from "@/components/Chapter";
import { RefMark } from "@/components/Refs";
import StackTable from "@/components/StackTable";
import StepIndex from "@/components/StepIndex";
import { subChapters } from "@/content/chapters";
import pyeobom from "@/content/pyeobom.json";

type Item = { text: string; ref?: number };

function Items({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.text}>
          {item.text}
          {item.ref && <RefMark id={item.ref} />}
        </li>
      ))}
    </ul>
  );
}

// One case section; `row` puts the name in a 200px column beside the content on wide screens (1 ~ 5, more).
function Step({ id, title, row, children }: { id: string; title: string; row?: boolean; children?: ReactNode }) {
  return (
    <section id={id} className={row ? "step step-row" : "step"}>
      <h2>{title}</h2>
      <div className="step-body">{children}</div>
    </section>
  );
}

export default function Page() {
  const { answer, summary, problem, role, process, result, lessons, more } = pyeobom;
  const columns = (["when", "what", "value"] as const).map((key) => ({ key, label: result.columns[key] }));
  const rows = result.rows.map((r) => ({
    when: r.when,
    what: r.what,
    value: (
      <>
        {r.value}
        <RefMark id={r.ref} />
      </>
    ),
  }));

  return (
    <Chapter
      href="/pyeobom"
      lead={pyeobom.lead}
      refs={pyeobom.refs}
      index={<StepIndex title={pyeobom.indexTitle} items={pyeobom.index} />}
    >
      <div className="case">
        <Step id="answer" title={answer.title}>
          <AnswerShot {...answer.image} points={answer.points} zoomLabel={answer.zoomLabel} closeLabel={answer.closeLabel} />
          <ol>
            {answer.points.map((p) => (
              <li key={p.text}>
                {p.text}
                {p.ref && <RefMark id={p.ref} />}
              </li>
            ))}
          </ol>
        </Step>
        <Step id="summary" title={summary.title}>
          <dl className="summary">
            {summary.rows.map((r) => (
              <Fragment key={r.label}>
                <dt>{r.label}</dt>
                <dd>
                  {r.text}
                  {r.links?.map((l, i) => (
                    <span key={l.href}>
                      {i > 0 && <br />}
                      <a href={l.href}>{l.text}</a>
                    </span>
                  ))}
                </dd>
              </Fragment>
            ))}
          </dl>
        </Step>
        <Step id="problem" title={problem.title} row>
          <Items items={problem.items} />
          <p className="note">
            {problem.note}
            <RefMark id={problem.noteRef} />
          </p>
        </Step>
        <Step id="role" title={role.title} row>
          <Items items={role.items} />
        </Step>
        <Step id="process" title={process.title} row>
          <dl className="pair">
            {process.groups.map((g) => (
              <Fragment key={g.label}>
                <dt>{g.label}</dt>
                <dd>
                  <Items items={g.items} />
                </dd>
              </Fragment>
            ))}
          </dl>
        </Step>
        <Step id="result" title={result.title} row>
          <StackTable caption={result.title} columns={columns} rows={rows} />
          {result.notes.map((n) => (
            <p key={n} className="note">
              {n}
            </p>
          ))}
        </Step>
        <Step id="lessons" title={lessons.title} row>
          <Items items={lessons.items} />
          <p>
            <Link href={lessons.link.href}>{lessons.link.text}</Link>
          </p>
        </Step>
        <Step id="more" title={more.title} row>
          <ul>
            {subChapters.map(({ href, label }) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
            {more.links.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.text}</a>
              </li>
            ))}
          </ul>
        </Step>
      </div>
    </Chapter>
  );
}
