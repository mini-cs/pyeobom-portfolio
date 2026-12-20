"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

// Picture that opens a larger copy in a window over the page, never the image file (DESIGN 하지 말 것 9).
// The button lies over the picture rather than inside it, so the focus outline is not clipped by the phone screen.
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

  // ESC and the close button both end in the dialog's close event; focus goes back to the picture.
  useEffect(() => {
    const d = dialog.current!;
    const back = () => button.current?.focus();
    d.addEventListener("close", back);
    return () => d.removeEventListener("close", back);
  }, []);

  return (
    <div className="zoom-target">
      {children}
      <button ref={button} type="button" className="zoom-open" aria-label={label} onClick={() => dialog.current?.showModal()} />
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
