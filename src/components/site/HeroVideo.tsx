"use client";

import { useEffect, useRef, useState } from "react";

export type VideoSource = { src: string; type: string; media?: string };

/**
 * A silent film over its photo (its first frame), which shows at once. At the top of a page the
 * film starts loading when the page has loaded, or after 1.5 s at the latest; further down
 * (`later`) only when it comes near the screen. It fades in when it plays, and pauses while it is
 * scrolled out of view. A button pauses and plays it. Visitors who
 * ask for less motion or for saving data get the photo, and the button to start the film themselves.
 */
export function HeroVideo({ sources, labels, later = false }: { sources: VideoSource[]; labels: { pause: string; play: string }; later?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [playing, setPlaying] = useState(false);
  // Shown from its first frame played on, also while paused.
  const [shown, setShown] = useState(false);
  // The visitor's own choice: once paused by hand, scrolling never restarts the film.
  const [wanted, setWanted] = useState(true);
  const wantedRef = useRef(true);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (still || saveData) {
      wantedRef.current = false;
      const id = window.setTimeout(() => setWanted(false), 0);
      return () => window.clearTimeout(id);
    }
    if (later) {
      const video = ref.current;
      if (!video) return;
      const near = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        setLoad(true);
      }, { rootMargin: "300px 0px" });
      near.observe(video);
      return () => near.disconnect();
    }
    // Never before the page itself, so the film does not slow the first paint; never later than 1.5 s.
    const start = () => setLoad(true);
    if (document.readyState === "complete") {
      const id = window.setTimeout(start, 150);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(start, 1500);
    window.addEventListener("load", start, { once: true });
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("load", start);
    };
  }, [later]);

  useEffect(() => {
    const video = ref.current;
    if (!load || !video) return;
    video.load();
    const tryPlay = () => {
      if (wantedRef.current) video.play().catch(() => undefined);
    };
    video.addEventListener("canplay", tryPlay);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) tryPlay();
      else video.pause();
    });
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.removeEventListener("canplay", tryPlay);
    };
  }, [load]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (playing) {
      wantedRef.current = false;
      setWanted(false);
      video.pause();
    } else {
      wantedRef.current = true;
      setWanted(true);
      if (!load) setLoad(true);
      else video.play().catch(() => undefined);
    }
  };

  return (
    <>
      <video
        ref={ref}
        className={shown ? "ux-hero-video is-playing" : "ux-hero-video"}
        muted
        loop
        playsInline
        autoPlay={wanted}
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setPlaying(true);
          setShown(true);
        }}
        onPause={() => setPlaying(false)}
      >
        {load && sources.map((s) => <source key={s.src} src={s.src} type={s.type} media={s.media} />)}
      </video>
      <button type="button" className="ux-film-toggle" onClick={toggle} aria-label={playing ? labels.pause : labels.play} title={playing ? labels.pause : labels.play}>
        {playing ? (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <rect x="4" y="3" width="3" height="10" rx="1" />
            <rect x="9" y="3" width="3" height="10" rx="1" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5z" />
          </svg>
        )}
      </button>
    </>
  );
}
