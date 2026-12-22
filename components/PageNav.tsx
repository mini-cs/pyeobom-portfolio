import Link from "next/link";
import { Chevron } from "@/components/Fold";
import { prevNext } from "@/content/chapters";

// Previous and next page at the panel end. Wide screens only; phones have the contents and the bottom bar (DESIGN 모양, 쪽 끝).
export default function PageNav({ href }: { href: string }) {
  const { prev, next } = prevNext(href);
  return (
    <nav className="page-nav" aria-label="이전 · 다음 쪽">
      <Link href={prev.href}>
        <Chevron dir="left" />
        <span className="page-nav-text">
          <span className="page-nav-dir">이전</span>
          <span className="page-nav-title">{prev.label}</span>
        </span>
      </Link>
      <Link className="page-nav-next" href={next.href}>
        <span className="page-nav-text">
          <span className="page-nav-dir">다음</span>
          <span className="page-nav-title">{next.label}</span>
        </span>
        <Chevron dir="right" />
      </Link>
    </nav>
  );
}
