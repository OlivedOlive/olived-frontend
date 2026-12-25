"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useState } from "react";

type Shot = { caption: string; alt: string };

/** One framed Studio screen with step tabs; plays through the steps until the visitor picks one. */
export function StudioShowcase({ shots, images, first = false }: { shots: Shot[]; images: StaticImageData[]; /** On the first screen of the page: its first picture loads at once. */ first?: boolean }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % shots.length), 5000);
    return () => window.clearInterval(timer);
  }, [auto, shots.length]);

  const pick = (i: number) => {
    setAuto(false);
    setActive(i);
  };

  return (
    <div className="plb-show">
      <div className="plb-show-stage">
        <div className="plb-show-frame">
          <div className="plb-show-bar" aria-hidden="true">
            <span><i /><i /><i /></span>
            <b>olived.tn/studio</b>
          </div>
          <div className="plb-show-screens">
            {shots.map((shot, i) => (
              <Image
                key={shot.caption}
                src={images[i]!}
                alt={shot.alt}
                sizes="(max-width: 1000px) 100vw, 60vw"
                className={i === active ? "is-on" : undefined}
                aria-hidden={i !== active}
                {...(first && i === 0 ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="plb-show-tabs" role="tablist">
        {shots.map((shot, i) => (
          <button
            key={shot.caption}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={`plb-show-tab${i === active ? " is-on" : ""}${i === active && auto ? " is-auto" : ""}`}
            onClick={() => pick(i)}
          >
            <span className="plb-show-n">{i + 1}</span>
            <span className="plb-show-cap">{shot.caption.replace(/^\s*\d+\s*[·.]\s*/, "")}</span>
            <span className="plb-show-progress" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
