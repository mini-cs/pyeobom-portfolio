import Chapter from "@/components/Chapter";
import { FoldRest } from "@/components/Fold";
import Mark from "@/components/Mark";
import { RefMark } from "@/components/Refs";
import StackTable from "@/components/StackTable";
import specs from "@/content/specs.json";

type Competency = {
  name: string;
  postings: string;
  verdict: string;
  verdictNote?: string;
  evidence: { text: string; ref: number }[];
  missing: string[];
};

const markOf = (word: string) => specs.legend.find((l) => l.word === word)!.mark;

// Visible mark for sight, the word for screen readers.
function Verdict({ word }: { word: string }) {
  return (
    <>
      <Mark mark={markOf(word)} />
      <span className="visually-hidden">{word}</span>
    </>
  );
}

export default function Page() {
  const competencies: Competency[] = specs.competencies;
  const columns = (["name", "postings", "verdict", "evidence"] as const).map((key) => ({
    key,
    label: specs.columns[key],
  }));
  const rows = competencies.map((c) => ({
    name: c.name,
    postings: c.postings,
    verdict: (
      <span className="verdict">
        <Verdict word={c.verdict} />
        {c.verdictNote && <span className="note"> {c.verdictNote}</span>}
      </span>
    ),
    evidence: (
      <>
        {c.evidence.map((e) => (
          <p key={e.ref}>
            {e.text}
            <RefMark id={e.ref} />
          </p>
        ))}
        {c.missing.length > 0 && (
          <dl className="note pair">
            <dt>{specs.missingLabel}</dt>
            <dd>{c.missing.join(", ")}</dd>
          </dl>
        )}
      </>
    ),
  }));

  return (
    <Chapter href="/specs" lead={specs.lead} refs={specs.refs}>
      <h2>{specs.postingsTitle}</h2>
      <FoldRest
        lines={specs.postings}
        list={(postings) => (
          <ul>
            {postings.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
      />
      <p className="note">{specs.postingsNote}</p>

      <h2>{specs.competenciesTitle}</h2>
      <ul className="note legend">
        {specs.legend.map((l) => (
          <li key={l.word}>
            <Verdict word={l.word} /> {l.text}
          </li>
        ))}
      </ul>
      <StackTable caption={specs.competenciesTitle} columns={columns} rows={rows} />

      <h2>{specs.nextTitle}</h2>
      {specs.next.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </Chapter>
  );
}
