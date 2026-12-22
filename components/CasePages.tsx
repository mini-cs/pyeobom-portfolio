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
  const arrive = useRef<"open" | "turn" | "resize" | null>(null);

  useEffect(() => {
    const wide = matchMedia(WIDE);
    const path = location.pathname;
    const show = (id: string) => {
      shown.current = id;
      setCurrent(id);
    };
    const onAddress = () => {
      const id = location.hash.slice(1) || ids[0];
      // Another chapter, or not a step (an evidence number): the page stays as it is.
      if (location.pathname !== path || !ids.includes(id) || id === shown.current) return;
      arrive.current = "turn";
      show(id);
      setTurned(true);
    };
    // The top menu drops the hash through the router, which fires no hashchange. Later, because the router is still committing.
    const onEntry = () => setTimeout(onAddress);
    // Across the width limit the reader keeps the step they were reading: the one over the middle of the screen,
    // noted while scrolling, because the layout has already changed when the width event comes.
    let reading = "";
    const middle = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (reading = e.target.id)),
      { rootMargin: "-50% 0px" },
    );
    ids.forEach((id) => middle.observe(document.getElementById(id)!));
    const onWide = () => {
      if (wide.matches && reading && reading !== shown.current) {
        show(reading);
        history.replaceState(null, "", `#${reading}`);
      }
      arrive.current = "resize";
      setPaged(wide.matches);
    };
    const start = () => {
      const id = location.hash.slice(1);
      if (ids.includes(id)) {
        arrive.current = "open";
        show(id);
      }
      setPaged(wide.matches);
    };
    start();
    const entries = (window as { navigation?: EventTarget }).navigation;
    wide.addEventListener("change", onWide);
    window.addEventListener("hashchange", onAddress);
    entries?.addEventListener("currententrychange", onEntry);
    return () => {
      middle.disconnect();
      wide.removeEventListener("change", onWide);
      window.removeEventListener("hashchange", onAddress);
      entries?.removeEventListener("currententrychange", onEntry);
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
    if (!how) return;
    const step = document.getElementById(current)!;
    if (!paged) {
      if (how === "resize" && current !== ids[0]) step.scrollIntoView();
      return;
    }
    // A zoom window left open would block the new page.
    if (how === "turn") document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach((d) => d.close());
    const panel = step.closest(".panel")!;
    if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView();
    if (how === "turn") step.querySelector("h2")!.focus({ preventScroll: true });
  }, [ids, paged, current]);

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
