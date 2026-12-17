import Link from "next/link";
import ChapterStub from "@/components/ChapterStub";
import { subChapters } from "@/content/chapters";

export default function Page() {
  return (
    <ChapterStub title="1장 펴봄">
      <ul>
        {subChapters.map(({ href, label }) => (
          <li key={href}>
            <Link href={href}>{label}</Link>
          </li>
        ))}
      </ul>
    </ChapterStub>
  );
}
