import type { ReactNode } from "react";
import Chapter from "@/components/Chapter";

// Placeholder for chapters not written yet.
export default function ChapterStub({ href, children }: { href: string; children?: ReactNode }) {
  return (
    <Chapter href={href}>
      <p>이 장은 준비하고 있어요.</p>
      {children}
    </Chapter>
  );
}
