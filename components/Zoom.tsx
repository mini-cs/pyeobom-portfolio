"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";

const noop = () => () => {};

// Picture that opens a larger copy in a window over the page, never the image file (DESIGN 하지 말 것 9).
// The button lies over the picture rather than inside it, so the focus outline is not clipped by the phone screen.
// It is drawn only once the script runs: without script the picture stays, with no button that does nothing.
export default function Zoom({
  label,
  closeLabel,
  src,
  alt,
  width,
  height,
  children,
}: {
  label: string;
  closeLabel: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  children: ReactNode;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const scripted = useSyncExternalStore(noop, () => true, () => false);

  // ESC, the close button and a click on the dark backdrop all end in the close event:
  // the page scrolls again and focus goes back to the picture.
  useEffect(() => {
    const d = dialog.current!;
    const back = () => {
      document.documentElement.style.overflow = "";
      button.current?.focus();
    };
    const outside = (e: MouseEvent) => {
      if (e.target === d) d.close();
    };
    d.addEventListener("close", back);
    d.addEventListener("click", outside);
    return () => {
      d.removeEventListener("close", back);
      d.removeEventListener("click", outside);
    };
  }, []);

  const open = () => {
    document.documentElement.style.overflow = "hidden";
    dialog.current?.showModal();
  };

  return (
    <div className="zoom-target">
      {children}
      {scripted && <button ref={button} type="button" className="zoom-open" aria-label={label} onClick={open} />}
      <dialog ref={dialog} className="zoom" aria-label={label}>
        <div className="zoom-panel">
          <button type="button" className="zoom-close" onClick={() => dialog.current?.close()}>
            {closeLabel}
          </button>
          <Image src={src} alt={alt} width={width} height={height} />
        </div>
      </dialog>
    </div>
  );
}
