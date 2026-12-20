import Chapter from "@/components/Chapter";
import ChapterSections from "@/components/ChapterSections";
import tests from "@/content/tests.json";

export default function Page() {
  return (
    <Chapter href="/pyeobom/tests" lead={tests.lead} refs={tests.refs}>
      <ChapterSections sections={tests.sections} />
    </Chapter>
  );
}
