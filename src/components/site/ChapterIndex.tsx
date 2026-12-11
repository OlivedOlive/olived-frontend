"use client";

import { useEffect, useState } from "react";

/**
 * The home page's chapters, 01 to 10, pinned to the side on wide screens: shows where the
 * visitor is in the story and jumps to any chapter. Hidden on smaller screens (CSS).
 */
export function ChapterIndex({ label, items }: { label: string; items: { id: string; n: number; title: string }[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    // A chapter is "current" when it crosses the middle band of the screen.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav className={`ux-chapters${active ? " is-visible" : ""}`} aria-label={label}>
      <ol>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined}>
              <span className="ux-chapters-n">{String(i.n).padStart(2, "0")}</span>
              <span className="ux-chapters-t">{i.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
