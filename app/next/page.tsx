import Chapter from "@/components/Chapter";
import { RefMark } from "@/components/Refs";
import next from "@/content/next.json";

// JSON rows mix lines with and without `ref`; read them through these types (PR 8 계획 Task 2).
type Line = { text: string; ref?: number };
type Build = { when: string; title: string; text: string; metric: string; ref?: number };
type Fact = { label: string; lines: Line[] };

const builds: Build[] = next.builds;
const facts: Fact[] = next.facts;
const Ref = ({ id }: { id?: number }) => (id ? <RefMark id={id} /> : null);

export default function Page() {
  return (
    <Chapter href="/next" lead={next.lead} refs={next.refs}>
      <p className="plan-goal">{next.goal}</p>
      <ol className="plan-board" aria-label={next.buildsTitle}>
        {builds.map((b) => (
          <li key={b.when}>
            <p className="plan-when">{b.when}</p>
            <h2>{b.title}</h2>
            <p>{b.text}</p>
            <p className="note">
              {b.metric}
              <Ref id={b.ref} />
            </p>
          </li>
        ))}
      </ol>
      <p className="note">
        {next.buildsNote.text}
        <RefMark id={next.buildsNote.ref} />
      </p>
      <h2 className="visually-hidden">{next.factsTitle}</h2>
      <dl className="plan-facts">
        {facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>
              {f.lines.map((l) => (
                <p key={l.text}>
                  {l.text}
                  <Ref id={l.ref} />
                </p>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <p className="note">
        {next.note.text}
        <RefMark id={next.note.ref} />
      </p>
    </Chapter>
  );
}
