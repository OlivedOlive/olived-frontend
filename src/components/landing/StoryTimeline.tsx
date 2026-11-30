"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";

type Chapter = { year: string; title: string; text: string; alt: string };

const STEP_MS = 6500;

/**
 * The OLIVED story as one compact card: a rail of years on top and one chapter at a time below.
 * It plays through the chapters while it is on screen, and stops once the visitor picks one.
 */
export function StoryTimeline({
  chapters,
  photos,
  labels,
}: {
  chapters: Chapter[];
  photos: StaticImageData[];
  labels: { previous: string; next: string };
}) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const count = chapters.length;
  const playing = auto && visible && !hover;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry!.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setActive((i) => (i + 1) % count), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [playing, active, count]);

  const go = (i: number) => {
    setAuto(false);
    setActive((i + count) % count);
  };
  const chapter = chapters[active]!;

  return (
    <div
      ref={rootRef}
      className="ld-tl"
      style={{ ["--tl-fill" as string]: count > 1 ? active / (count - 1) : 1 }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="ld-tl-rail" role="tablist">
        <span className="ld-tl-track" aria-hidden="true"><span /></span>
        {chapters.map((c, i) => (
          <button
            key={c.year}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={`ld-tl-year${i === active ? " is-on" : ""}${i < active ? " is-past" : ""}`}
            onClick={() => go(i)}
          >
            <span className="ld-tl-dot" aria-hidden="true" />
            {c.year}
          </button>
        ))}
      </div>

      <div className="ld-tl-card" role="tabpanel" aria-live="polite">
        <div className="ld-tl-photo">
          {chapters.map((c, i) => (
            <Image
              key={c.year}
              src={photos[i]!}
              alt={i === active ? c.alt : ""}
              fill
              sizes="(min-width: 900px) 46vw, 100vw"
              className={i === active ? "is-on" : undefined}
            />
          ))}
          <span className="ld-tl-count">
            {String(active + 1).padStart(2, "0")} <i>/ {String(count).padStart(2, "0")}</i>
          </span>
        </div>
        <div className="ld-tl-text" key={active}>
          <span className="ld-tl-big">{chapter.year}</span>
          <h3>{chapter.title}</h3>
          <p>{chapter.text}</p>
          <div className="ld-tl-nav">
            <button type="button" onClick={() => go(active - 1)} aria-label={labels.previous}>
              <span aria-hidden="true">←</span>
            </button>
            <button type="button" onClick={() => go(active + 1)} aria-label={labels.next}>
              <span aria-hidden="true">→</span>
            </button>
            <span className={`ld-tl-timer${playing ? " is-running" : ""}`} aria-hidden="true" key={`${active}-${playing}`}>
              <span style={{ animationDuration: `${STEP_MS}ms` }} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
