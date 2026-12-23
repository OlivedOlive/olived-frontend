"use client";

import { useEffect, useState } from "react";

type Entry = { id: string; label: string };

/**
 * "On this page": the sections of the information page, read from the page itself (each
 * section's id and heading), with the section in view marked as the reader scrolls.
 */
export function InfoToc({ label, root }: { label: string; root: string }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const main = document.getElementById(root);
    if (!main) return;
    const sections = [...main.querySelectorAll<HTMLElement>(":scope > section[id]")];
    const list = sections
      .map((s) => ({
        id: s.id,
        label: (s.dataset.toc ?? s.querySelector("h2")?.textContent ?? s.getAttribute("aria-label") ?? "").replace(/\s+/g, " ").trim(),
      }))
      .filter((e) => e.label);
    // The list depends on the page's markup, only known once it is in the document.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntries(list);
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (records) => {
        for (const r of records) seen.set(r.target.id, r.isIntersecting);
        const first = sections.find((s) => seen.get(s.id));
        if (first) setActive(first.id);
      },
      { rootMargin: "-120px 0px -55% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [root]);

  if (entries.length < 2) return null;
  return (
    <nav className="info-toc" aria-label={label}>
      <p>{label}</p>
      <ol>
        {entries.map((e, i) => (
          <li key={e.id}>
            <a href={`#${e.id}`} aria-current={active === e.id ? "location" : undefined}>
              <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              {e.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
