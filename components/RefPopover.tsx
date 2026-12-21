"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { RefItem } from "@/components/Refs";

// Box that shows an evidence item when a ref mark is hovered with a mouse or reached by keyboard.
// It is decoration only (aria-hidden): screen readers and Tab still follow the mark to the list.
// Touch gets no box; a tap jumps to the list as before.

const markOf = (t: EventTarget | null) =>
  t instanceof Element ? t.closest<HTMLAnchorElement>(".ref-mark a") : null;
const idOf = (a: HTMLAnchorElement) => Number(a.getAttribute("href")?.replace("#ref-", ""));

export default function RefPopover({ refs }: { refs: RefItem[] }) {
  const [mark, setMark] = useState<HTMLAnchorElement | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer: number | undefined;
    const cancel = () => window.clearTimeout(timer);
    const show = (a: HTMLAnchorElement) => {
      cancel();
      setMark(a);
    };
    const hide = () => {
      cancel();
      setMark(null);
    };
    const inBox = (t: EventTarget | null) => t instanceof Node && !!boxRef.current?.contains(t);

    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const a = markOf(e.target);
      if (a) show(a);
      else if (inBox(e.target)) cancel();
    };
    // Leaving both mark and box closes after 0.2s; coming back to either within that time keeps it.
    const onOut = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!markOf(e.target) && !inBox(e.target)) return;
      if (markOf(e.relatedTarget) || inBox(e.relatedTarget)) return;
      cancel();
      timer = window.setTimeout(() => setMark(null), 200);
    };
    // Only keyboard focus opens it; focus left by a finger or mouse press does not.
    const onFocusIn = (e: FocusEvent) => {
      const a = markOf(e.target);
      if (a?.matches(":focus-visible")) show(a);
    };
    // Focus moving from the mark into the box (a mouse press on a box link) keeps it open.
    const onFocusOut = (e: FocusEvent) => {
      if (!markOf(e.target) && !inBox(e.target)) return;
      if (markOf(e.relatedTarget) || inBox(e.relatedTarget)) return;
      hide();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };

    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", hide);
    document.documentElement.dataset.refPop = "on";
    return () => {
      cancel();
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", hide);
      delete document.documentElement.dataset.refPop;
    };
  }, []);

  // Place in page coordinates (so it scrolls with the mark): 8px below the mark, above it when
  // there is no room below, and 16px inside the visible edges.
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!mark || !box) return;
    box.style.left = "0px";
    box.style.top = "0px";
    const r = mark.getBoundingClientRect();
    const { width, height } = box.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    let top = r.bottom + 8;
    if (top + height > clientHeight - 16) top = Math.max(16, r.top - 8 - height);
    const left = Math.min(Math.max(r.left - 16, 16), clientWidth - width - 16);
    box.style.left = `${left + window.scrollX}px`;
    box.style.top = `${top + window.scrollY}px`;
  }, [mark]);

  const item = mark && refs.find((r) => r.id === idOf(mark));
  if (!item) return null;
  return createPortal(
    <div className="ref-pop" aria-hidden="true" ref={boxRef}>
      <p className="ref-pop-title">근거 {item.id}</p>
      <p>
        {item.links.map((link, i) => (
          <span key={link.href}>
            {i > 0 && ", "}
            <a href={link.href} tabIndex={-1}>
              {link.text}
            </a>
          </span>
        ))}
      </p>
    </div>,
    document.body,
  );
}
