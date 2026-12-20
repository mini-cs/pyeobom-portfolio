export type RefItem = { id: number; links: { text: string; href: string }[] };

// Superscript number next to a fact; jumps to the same id in the list at the panel end.
export function RefMark({ id }: { id: number }) {
  return (
    <sup className="ref-mark">
      <a href={`#ref-${id}`} aria-label={`근거 ${id}`}>
        {id}
      </a>
    </sup>
  );
}

export function RefList({ refs }: { refs: RefItem[] }) {
  if (refs.length === 0) return null;
  return (
    <section className="refs" aria-labelledby="refs-title">
      <h2 id="refs-title">근거</h2>
      <ol>
        {refs.map(({ id, links }) => (
          <li key={id} id={`ref-${id}`} value={id}>
            {links.map((link, i) => (
              <span key={link.href}>
                {i > 0 && ", "}
                <a href={link.href}>{link.text}</a>
              </span>
            ))}
          </li>
        ))}
      </ol>
    </section>
  );
}
