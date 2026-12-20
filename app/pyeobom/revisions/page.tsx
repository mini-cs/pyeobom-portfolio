import Chapter from "@/components/Chapter";
import ChapterSections from "@/components/ChapterSections";
import revisions from "@/content/revisions.json";

export default function Page() {
  return (
    <Chapter href="/pyeobom/revisions" lead={revisions.lead} refs={revisions.refs}>
      <ChapterSections sections={revisions.sections} />
    </Chapter>
  );
}
