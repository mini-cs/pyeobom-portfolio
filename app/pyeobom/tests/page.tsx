import Chapter from "@/components/Chapter";
import ChapterSections from "@/components/ChapterSections";
import { RefMark } from "@/components/Refs";
import tests from "@/content/tests.json";

export default function Page() {
  return (
    <Chapter href="/pyeobom/tests" lead={tests.lead} refs={tests.refs}>
      <dl className="figures">
        {tests.highlights.map((h) => (
          <div key={h.label}>
            <dt>{h.label}</dt>
            <dd>
              {h.value}
              <RefMark id={h.ref} />
            </dd>
          </div>
        ))}
      </dl>
      <ChapterSections sections={tests.sections} />
    </Chapter>
  );
}
