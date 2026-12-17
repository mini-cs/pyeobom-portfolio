"use client";

import { useEffect, useRef } from "react";

const label =
  "펴봄에서 질문을 적어 보내면 설명서를 펴 보는 중 표시 뒤 답이 나오고, 근거 보기를 누르면 사용설명서 38쪽 원문이 펼쳐지는 장면. 실제 화면 코드로 재생했고 답은 저장된 실제 답";

export default function SearchSceneVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (reduce.matches) {
        // load() stops and shows the poster again; pause() alone would leave a frozen frame.
        if (!video.paused || video.currentTime > 0) video.load();
      } else {
        // Autoplay may be refused (e.g. data saver); the poster stays then.
        video.play().catch(() => {});
      }
    };
    sync();
    reduce.addEventListener("change", sync);
    return () => reduce.removeEventListener("change", sync);
  }, []);

  return (
    <video ref={ref} poster="/media/pyeobom-search-poster.jpg" muted loop playsInline preload="auto" aria-label={label}>
      <source src="/media/pyeobom-search.mp4" type="video/mp4" />
      <source src="/media/pyeobom-search.webm" type="video/webm" />
    </video>
  );
}
