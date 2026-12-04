"use client";

import Image, { type StaticImageData } from "next/image";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";

type Chapter = { year: string; title: string; text: string; alt: string };
type Stat = { value: number; unit: string; text: string };

const STEP_MS = 7000;

/**
 * The OLIVED story, on a dark panel: an intro (photo, text and figures that count up), then the
 * chapters as tall photo panels side by side. The open panel is wide and tells its chapter; the
 * others stay narrow and show their year. They move on by themselves while on screen (a lime bar
 * shows the time left) and open on hover, click or keyboard focus. On phones they stack.
 */
export function HouseStory({
  heading,
  text,
  image,
  imageAlt,
  caption,
  stats,
  storyTag,
  chapters,
  photos,
}: {
  heading: ReactNode;
  text: string;
  image: StaticImageData;
  imageAlt: string;
  caption: string;
  stats: Stat[];
  storyTag: string;
  chapters: Chapter[];
  photos: StaticImageData[];
}) {
  const panelsRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  const count = chapters.length;
  const playing = visible && !held;

  useEffect(() => {
    const el = panelsRef.current;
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

  return (
    <section className="ld-olived">
      <div className="ld-olived-head" data-rv-group>
        {heading}
      </div>

      <div className="ld-olived-intro">
        {/* The reveal watches the wrapper: the photo inside starts clipped away, and a fully
            clipped element never counts as on screen, so it would never be revealed. */}
        <div className="ld-olived-photo-wrap" data-rv>
          <figure className="ld-olived-photo">
            <Image src={image} alt={imageAlt} fill sizes="(max-width: 900px) 100vw, 55vw" data-parallax />
            <figcaption>{caption}</figcaption>
          </figure>
        </div>
        <div className="ld-olived-side" data-rv-group>
          <p className="ld-olived-lead" data-rv>
            {text}
          </p>
          <ul className="ld-olived-stats">
            {stats.map((stat) => (
              <li key={stat.unit} data-rv>
                <strong>
                  <span className="count-up" data-target={stat.value}>
                    {stat.value.toLocaleString("en-US")}
                  </span>
                  <em>{stat.unit === "+" || stat.unit === "%" ? stat.unit : ` ${stat.unit}`}</em>
                </strong>
                <span>{stat.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="ld-story-tag ld-olived-tag" data-rv>
        {storyTag}
      </p>
      <div
        ref={panelsRef}
        className="ld-olived-panels"
        data-rv
        onMouseLeave={() => setHeld(false)}
        style={{ "--step": `${STEP_MS}ms` } as CSSProperties}
      >
        {chapters.map((c, i) => {
          const open = i === active;
          return (
            <article
              key={c.year}
              className={open ? "ld-olived-panel is-open" : "ld-olived-panel"}
              onMouseEnter={() => {
                setActive(i);
                setHeld(true);
              }}
            >
              {photos[i] && <Image src={photos[i]} alt={c.alt} fill sizes="(max-width: 900px) 100vw, 60vw" />}
              <div className="ld-olived-panel-shade" />
              <button
                type="button"
                className="ld-olived-panel-hit"
                aria-expanded={open}
                aria-label={`${c.year}: ${c.title}`}
                onClick={() => setActive(i)}
                onFocus={() => {
                  setActive(i);
                  setHeld(true);
                }}
                onBlur={() => setHeld(false)}
              >
                <span className="ld-olived-panel-year" aria-hidden="true">
                  {c.year}
                </span>
                <span className="ld-olived-plus" aria-hidden="true" />
              </button>
              <div className="ld-olived-panel-body" aria-hidden={!open}>
                <p className="ld-olived-bigyear">{c.year}</p>
                <p className="ld-olived-count">
                  {String(i + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                </p>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
              {/* A new key restarts the bar for each chapter. */}
              {open && <i key={`${active}-${playing}`} className={playing ? "ld-olived-timer is-running" : "ld-olived-timer"} />}
            </article>
          );
        })}
      </div>
    </section>
  );
}
