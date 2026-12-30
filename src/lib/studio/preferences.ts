"use client";

import { useSyncExternalStore } from "react";
import { SETTINGS_KEY as KEY, THEME_KEY } from "./preferences-script";

/**
 * Studio settings kept in this browser (localStorage). The theme uses the website's key ("theme"),
 * so a choice made on either side holds on both.
 */
export type ThemeChoice = "light" | "dark" | "system";
export type StudioPreferences = {
  theme: ThemeChoice;
  /** Larger text across the Studio pages (not on the label itself). */
  largeText: boolean;
  /** Fewer animations and transitions. */
  reduceMotion: boolean;
  /** Folds, safe margin and panel names drawn over the label in the editor. */
  guides: boolean;
  /** Blocks snap to the edges and centres of other blocks and panels while dragged. */
  snap: boolean;
  /** How far the arrow keys move a block, in mm (Shift moves ten times as far). */
  nudge: 0.5 | 1 | 2;
  /** Red and amber outlines on blocks that overlap or sit on a fold. */
  warnOutlines: boolean;
  /** Alerts of the phone or computer itself when news arrives (lib/studio/device-alerts). */
  desktopAlerts: boolean;
  /** A short sound when news arrives. */
  sound: boolean;
};

export const DEFAULT_PREFERENCES: StudioPreferences = {
  theme: "system",
  largeText: false,
  reduceMotion: false,
  guides: true,
  snap: true,
  nudge: 0.5,
  warnOutlines: true,
  desktopAlerts: false,
  sound: false,
};
const EVENT = "olived-studio-settings";

function read(): StudioPreferences {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<StudioPreferences>;
    const theme = localStorage.getItem(THEME_KEY);
    return {
      ...DEFAULT_PREFERENCES,
      ...saved,
      theme: theme === "dark" || theme === "light" ? theme : "system",
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

// One object per saved value, so useSyncExternalStore sees the same snapshot until something changes.
let cached: { raw: string; value: StudioPreferences } | null = null;
function snapshot(): StudioPreferences {
  let raw = "";
  try { raw = `${localStorage.getItem(KEY)}|${localStorage.getItem(THEME_KEY)}`; } catch { /* private mode */ }
  if (!cached || cached.raw !== raw) cached = { raw, value: read() };
  return cached.value;
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === KEY || event.key === THEME_KEY) onChange(); };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  // Back from the website, where the theme may have changed while the browser kept this page aside.
  window.addEventListener("pageshow", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", onChange);
  };
}

/** The settings, live: components update as soon as a setting changes (in this tab or another). */
export function usePreferences(): StudioPreferences {
  return useSyncExternalStore(subscribe, snapshot, () => DEFAULT_PREFERENCES);
}

/** The settings right now, for event handlers. */
export const getPreferences = (): StudioPreferences => (typeof window === "undefined" ? DEFAULT_PREFERENCES : snapshot());

/** Saves some settings and applies the ones that change the page at once. */
export function setPreferences(change: Partial<StudioPreferences>) {
  const next = { ...getPreferences(), ...change };
  try {
    const { theme, ...rest } = next;
    localStorage.setItem(KEY, JSON.stringify(rest));
    if (theme === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private mode: the settings hold until the page closes.
  }
  applyPreferences(next);
  window.dispatchEvent(new Event(EVENT));
}

export function resetPreferences() {
  try { localStorage.removeItem(KEY); localStorage.removeItem(THEME_KEY); } catch { /* private mode */ }
  applyPreferences(DEFAULT_PREFERENCES);
  window.dispatchEvent(new Event(EVENT));
}

export const systemTheme = () => (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light");

/** Puts the theme, text size and motion on <html>, where the Studio's CSS reads them. */
export function applyPreferences(p: StudioPreferences) {
  const html = document.documentElement;
  html.setAttribute("data-theme", p.theme === "system" ? systemTheme() : p.theme);
  html.toggleAttribute("data-large-text", p.largeText);
  html.toggleAttribute("data-reduce-motion", p.reduceMotion);
}
