import Link from "next/link";
import { nav, subChapters } from "@/content/chapters";

// Phone only (hidden above 720px): table of contents at the page end, then the bar that sticks to the bottom.
export default function PageEnd({ action }: { action?: { href: string; label: string } }) {
  const [first, ...rest] = nav;
  return (
    <>
      <footer id="toc" className="site-toc">
        <h2>목차</h2>
        <ul>
          <li>
            <Link href={first.href}>{first.label}</Link>
            <ul>
              {subChapters.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </li>
          {rest.map(({ href, label }) => (
            <li key={href}>
              <Link href={href}>{label}</Link>
            </li>
          ))}
        </ul>
      </footer>
      <nav className="page-bar" aria-label="쪽 이동">
        <a href="#toc">목차</a>
        {action && (
          <Link className="page-bar-go" href={action.href}>
            {action.label}
          </Link>
        )}
      </nav>
    </>
  );
}
