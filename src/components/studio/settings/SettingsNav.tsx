"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SettingsIcon, type SettingsKey } from "./SettingsSection";

/**
 * The side menu of the settings page. The section being read is highlighted as the page scrolls,
 * and the way back to the Studio sits at the end.
 */
export function SettingsNav({ items, label, back }: { items: { key: SettingsKey; title: string }[]; label: string; back: string }) {
  const [active, setActive] = useState<SettingsKey>(items[0]!.key);
  useEffect(() => {
    const seen = new Map<string, number>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) seen.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
      // The first section from the top that is on screen.
      const first = items.find((item) => (seen.get(item.key) ?? 0) > 0);
      if (first) setActive(first.key);
    }, { rootMargin: "-80px 0px -45% 0px", threshold: [0, .1, .5] });
    for (const item of items) {
      const section = document.getElementById(item.key);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav className="set-nav" aria-label={label}>
      <div className="set-nav-list">
        {items.map((item) => (
          <a key={item.key} href={`#${item.key}`} className="set-nav-link" data-key={item.key}
            aria-current={active === item.key ? "true" : undefined} onClick={() => setActive(item.key)}>
            <span className="set-nav-icon"><SettingsIcon name={item.key} /></span>
            <span>{item.title}</span>
          </a>
        ))}
      </div>
      <Link href="/studio/designs" className="set-nav-back">
        <span className="set-back-arrow" aria-hidden="true">←</span> {back}
      </Link>
    </nav>
  );
}
