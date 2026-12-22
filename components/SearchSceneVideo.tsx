"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

const label =
  "펴봄에서 질문을 적어 보내면 설명서를 펴 보는 중 표시 뒤 답이 나오고, 근거 보기를 누르면 사용설명서 38쪽 원문이 펼쳐지는 장면. 실제 화면 코드로 재생했고 답은 저장된 실제 답";
const REDUCE = "(prefers-reduced-motion: reduce)";

// null = script has not run yet (the video cannot play, so no button is drawn).
type Scene = { paused: boolean | null; setPaused: (paused: boolean) => void };
const SceneContext = createContext<Scene>({ paused: null, setPaused: () => {} });

export function SearchScene({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState<boolean | null>(null);
  return <SceneContext.Provider value={{ paused, setPaused }}>{children}</SceneContext.Provider>;
}

export function PlayPauseIcon({ paused }: { paused: boolean }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      {paused ? <path d="M4 2l10 6-10 6z" /> : <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" />}
    </svg>
  );
}

export function VideoToggle() {
  const { paused, setPaused } = useContext(SceneContext);
  if (paused === null) return null;
  return (
    <button type="button" className="icon-button" onClick={() => setPaused(!paused)}>
      <PlayPauseIcon paused={paused} />
      <span className="visually-hidden">{paused ? "영상 재생" : "영상 멈춤"}</span>
    </button>
  );
}

export default function SearchSceneVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const { paused, setPaused } = useContext(SceneContext);

  // The motion setting decides the start, and a later change of it wins over the button.
  useEffect(() => {
    const reduce = matchMedia(REDUCE);
    const sync = () => setPaused(reduce.matches);
    sync();
    reduce.addEventListener("change", sync);
    return () => reduce.removeEventListener("change", sync);
  }, [setPaused]);

  useEffect(() => {
    const video = ref.current;
    if (!video || paused === null) return;
    if (!paused) {
      // Autoplay may be refused (e.g. data saver); the poster stays and the button offers play.
      video.play().catch(() => setPaused(true));
    } else if (matchMedia(REDUCE).matches) {
      // load() stops and shows the poster again; pause() alone would leave a frozen frame.
      if (!video.paused || video.currentTime > 0) video.load();
    } else {
      video.pause();
    }
  }, [paused, setPaused]);

  return (
    <video ref={ref} poster="/media/pyeobom-search-poster.jpg" muted loop playsInline preload="auto" aria-label={label}>
      <source src="/media/pyeobom-search.mp4" type="video/mp4" />
      <source src="/media/pyeobom-search.webm" type="video/webm" />
    </video>
  );
}
