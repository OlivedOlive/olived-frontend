"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/** What the visitor chose. "system" follows the device's light or dark setting, live. */
type Pref = "light" | "dark" | "system";

const KEY = "theme";
const media = () => window.matchMedia("(prefers-color-scheme: dark)");

function readPref(): Pref {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Private mode: nothing saved, so the device decides.
  }
  return "system";
}

/** Puts the theme on <html data-theme>, where every dark rule is keyed. */
function apply(pref: Pref) {
  const theme = pref === "system" ? (media().matches ? "dark" : "light") : pref;
  document.documentElement.setAttribute("data-theme", theme);
}

// The choice lives in localStorage; components re-read it when it changes.
const listeners = new Set<() => void>();
function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}
const serverPref = (): Pref => "system";

function choose(pref: Pref) {
  try {
    if (pref === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, pref);
  } catch {
    // Private mode: the choice applies to this page only.
  }
  apply(pref);
  listeners.forEach((l) => l());
}

const icons = {
  light: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  dark: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
  system: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="18" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8.5 20h7M12 16.5V20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
};

export function ThemeToggle({ labels }: { labels: { label: string; light: string; dark: string; system: string } }) {
  const pref = useSyncExternalStore(subscribe, readPref, serverPref);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // With "system", follow the device when it switches between light and dark.
  useEffect(() => {
    if (pref !== "system") return;
    const mq = media();
    const onChange = () => apply("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [pref]);

  // Close on a click outside or on Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const options: Pref[] = ["light", "dark", "system"];

  return (
    <div className="theme-menu" ref={root}>
      <button type="button" className="theme-toggle" onClick={() => setOpen((o) => !o)} aria-label={labels.label} title={labels.label} aria-haspopup="true" aria-expanded={open}>
        {/* Both icons render; CSS shows the one matching the theme in effect, so there is no flash. */}
        <svg className="theme-icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
        <svg className="theme-icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <div className="theme-menu-list" role="group" aria-label={labels.label}>
          {options.map((o) => (
            <button
              key={o}
              type="button"
              aria-pressed={pref === o}
              className={pref === o ? "is-on" : undefined}
              onClick={() => {
                choose(o);
                setOpen(false);
              }}
            >
              {icons[o]}
              <span>{labels[o]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
