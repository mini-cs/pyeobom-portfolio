import Chapter from "@/components/Chapter";
import ChapterSections from "@/components/ChapterSections";
import troubleshooting from "@/content/troubleshooting.json";

export default function Page() {
  return (
    <Chapter href="/pyeobom/troubleshooting" lead={troubleshooting.lead} refs={troubleshooting.refs}>
      <ChapterSections sections={troubleshooting.sections} />
    </Chapter>
  );
}
