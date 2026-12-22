"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

// Case page, one step at a time (DESIGN 모양, 쪽 넘기기). Only from 1024px and with script; otherwise the page stays long.
// The address hash is the page: links change it, and back, forward and direct addresses come through the same way.
const WIDE = "(min-width: 1024px)";

type Pages = { ids: string[]; paged: boolean; current: string; turned: boolean };
const PagesContext = createContext<Pages>({ ids: [], paged: false, current: "", turned: false });
export const useCasePages = () => useContext(PagesContext);

export function CasePages({ ids, children }: { ids: string[]; children: ReactNode }) {
  const [paged, setPaged] = useState(false);
  const [current, setCurrent] = useState(ids[0]);
  const [turned, setTurned] = useState(false);
  const shown = useRef(ids[0]);
  const arrive = useRef<"open" | "turn" | null>(null);

  useEffect(() => {
    const wide = matchMedia(WIDE);
    // Not a step (an evidence number): the page stays as it is.
    const read = () => {
      const id = location.hash.slice(1) || ids[0];
      if (!ids.includes(id) || id === shown.current) return false;
      shown.current = id;
      setCurrent(id);
      return true;
    };
    const onWide = () => setPaged(wide.matches);
    const onHash = () => {
      if (!read()) return;
      arrive.current = "turn";
      setTurned(true);
    };
    if (read()) arrive.current = "open";
    onWide();
    wide.addEventListener("change", onWide);
    window.addEventListener("hashchange", onHash);
    return () => {
      wide.removeEventListener("change", onWide);
      window.removeEventListener("hashchange", onHash);
    };
  }, [ids]);

  // Folds stay open while pages turn, and go back to closed on the long page.
  useLayoutEffect(() => {
    if (!paged) return;
    const folds = [...document.querySelectorAll<HTMLDetailsElement>(".case details")];
    const setOpen = (open: boolean) => folds.forEach((d) => (d.open = open));
    document.documentElement.dataset.casePages = "on";
    setOpen(true);
    return () => {
      delete document.documentElement.dataset.casePages;
      setOpen(false);
    };
  }, [paged]);

  // After a turn: panel top back on screen, focus on the new title.
  useLayoutEffect(() => {
    const how = arrive.current;
    arrive.current = null;
    if (!paged || !how) return;
    const step = document.getElementById(current)!;
    const panel = step.closest(".panel")!;
    if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView();
    if (how === "turn") step.querySelector("h2")!.focus({ preventScroll: true });
  }, [paged, current]);

  return <PagesContext.Provider value={{ ids, paged, current, turned }}>{children}</PagesContext.Provider>;
}

// One case section; `row` puts the name in a 200px column beside the content on wide screens (problem ~ lessons, more).
// `lead` is the one big line under the name; the original text sits in a fold under it.
export function Step({ id, title, lead, row, children }: { id: string; title: string; lead?: string; row?: boolean; children?: ReactNode }) {
  const { paged, current, turned } = useCasePages();
  return (
    <section id={id} className={`step${row ? " step-row" : ""}${turned ? " turned" : ""}`} hidden={paged && current !== id}>
      <h2 tabIndex={-1}>{title}</h2>
      <div className="step-body">
        {lead && <p className="lead-line">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

// Previous page · n / 7 · next page, under the step. Links, because each page has its own address.
export function PageTurn({ label, prev, next }: { label: string; prev: string; next: string }) {
  const { ids, paged, current } = useCasePages();
  if (!paged) return null;
  const at = ids.indexOf(current);
  return (
    <nav className="page-turn" aria-label={label}>
      {at > 0 && <a href={`#${ids[at - 1]}`}>{prev}</a>}
      <span className="page-turn-count">
        {at + 1} / {ids.length}
      </span>
      {at < ids.length - 1 && (
        <a className="page-turn-next" href={`#${ids[at + 1]}`}>
          {next}
        </a>
      )}
    </nav>
  );
}
