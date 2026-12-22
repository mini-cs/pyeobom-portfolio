import Link from "next/link";
import { Chevron } from "@/components/Fold";

// One link row inside `ul.more-list`: name, a line under it if there is one, chevron on the right; the whole row is the link (site pages through Link).
export default function MoreRow({ href, title, sub }: { href: string; title: string; sub?: string }) {
  const inner = (
    <>
      <span className="more-text">
        <span className="more-title">{title}</span>
        {sub && <span className="more-sub">{sub}</span>}
      </span>
      <Chevron dir="right" />
    </>
  );
  return (
    <li>
      {href.startsWith("/") ? (
        <Link className="more-row" href={href}>
          {inner}
        </Link>
      ) : (
        <a className="more-row" href={href}>
          {inner}
        </a>
      )}
    </li>
  );
}
