import { Fragment } from "react";
import AnswerShot from "@/components/AnswerShot";
import { CasePages, PageTurn, Step } from "@/components/CasePages";
import Chapter from "@/components/Chapter";
import Fold from "@/components/Fold";
import IntroFilm from "@/components/IntroFilm";
import MoreRow from "@/components/MoreRow";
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

export default function Page() {
  const { answer, problem, role, process, result, lessons, more } = pyeobom;
  const ids = pyeobom.index.map((i) => i.id);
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
  const pageSub = new Map(more.pages.map((p) => [p.href, p.sub]));

  return (
    <CasePages ids={ids}>
      <Chapter
        href="/pyeobom"
        lead={pyeobom.lead}
        refs={pyeobom.refs}
        index={<StepIndex title={pyeobom.indexTitle} items={pyeobom.index} />}
      >
        <IntroFilm film={pyeobom.film} />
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
          <Step id="problem" title={problem.title} lead={problem.lead} row>
            <Fold count={problem.items.length}>
              <Items items={problem.items} />
              <p className="note">
                {problem.note}
                <RefMark id={problem.noteRef} />
              </p>
            </Fold>
          </Step>
          <Step id="role" title={role.title} lead={role.lead} row>
            <Fold count={role.items.length}>
              <Items items={role.items} />
            </Fold>
          </Step>
          <Step id="process" title={process.title} lead={process.lead} row>
            <Fold count={process.groups.reduce((n, g) => n + g.items.length, 0)}>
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
            </Fold>
          </Step>
          <Step id="result" title={result.title} lead={result.lead} row>
            <StackTable caption={result.title} columns={columns} rows={rows} />
            {result.notes.map((n) => (
              <p key={n} className="note">
                {n}
              </p>
            ))}
          </Step>
          <Step id="lessons" title={lessons.title} lead={lessons.lead} row>
            <Fold count={lessons.items.length}>
              <Items items={lessons.items} />
              <ul className="more-list">
                <MoreRow href={lessons.link.href} title={lessons.link.text} />
              </ul>
            </Fold>
          </Step>
          <Step id="more" title={more.title} row>
            <ul className="more-list">
              {subChapters.map(({ href, label }) => (
                <MoreRow key={href} href={href} title={label} sub={pageSub.get(href)!} />
              ))}
            </ul>
            <ul className="more-list">
              {more.links.map((l) => (
                <MoreRow key={l.href} {...l} />
              ))}
            </ul>
          </Step>
        </div>
        <PageTurn {...pyeobom.turn} />
      </Chapter>
    </CasePages>
  );
}
