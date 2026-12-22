"use client";

import { useEffect, useRef, useState } from "react";
import { useCasePages } from "@/components/CasePages";
import { PlayPauseIcon } from "@/components/SearchSceneVideo";

type Film = {
  name: string;
  length: string;
  play: string;
  pause: string;
  label: string;
  src: string;
  poster: string;
  width: number;
  height: number;
};

// Has sound, so it plays only when asked. Without script: the browser's own controls and no button.
export default function IntroFilm({ film }: { film: Film }) {
  const ref = useRef<HTMLVideoElement>(null);
  // null = script has not run yet.
  const [paused, setPaused] = useState<boolean | null>(null);
  const [started, setStarted] = useState(false);
  // It belongs to the first page of the case.
  const { ids, paged, current, turned } = useCasePages();
  const away = paged && current !== ids[0];

  // It may already be playing: the controls work before the script does.
  useEffect(() => {
    const video = ref.current!;
    const sync = () => {
      setPaused(video.paused);
      setStarted(!video.paused || video.currentTime > 0);
    };
    sync();
  }, []);

  useEffect(() => {
    if (away) ref.current!.pause();
  }, [away]);

  const toggle = () => {
    const video = ref.current!;
    // A refused play leaves the picture and the play button as they are.
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <figure className={turned ? "film turned" : "film"} hidden={away}>
      <video
        ref={ref}
        src={film.src}
        poster={film.poster}
        width={film.width}
        height={film.height}
        preload="none"
        playsInline
        controls={paused === null || started}
        aria-label={film.label}
        // Once the controls are drawn, the browser handles clicks on the picture itself.
        onClick={paused === null || started ? undefined : toggle}
        onPlay={() => {
          setPaused(false);
          setStarted(true);
        }}
        onPause={() => setPaused(true)}
      />
      <figcaption>
        {paused !== null && (
          <button type="button" className="icon-button" onClick={toggle}>
            <PlayPauseIcon paused={paused} />
            <span className="visually-hidden">{paused ? film.play : film.pause}</span>
          </button>
        )}
        <span>
          <span className="film-name">{film.name}</span>
          <span className="film-length">{film.length}</span>
        </span>
      </figcaption>
    </figure>
  );
}
