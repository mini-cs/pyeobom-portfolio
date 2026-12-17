import Link from "next/link";
import { nav } from "@/content/chapters";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/">펴봄 설명서</Link>
      <nav aria-label="목차">
        {nav.map(({ href, label }) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
