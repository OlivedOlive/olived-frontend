"use client";

import { useEffect } from "react";
import { applyPreferences, getPreferences, usePreferences } from "@/lib/studio/preferences";

/**
 * Keeps <html> in step with the Studio settings: after a change in another tab, and when the device
 * switches between light and dark while the theme follows it.
 */
export function PreferencesSync() {
  const prefs = usePreferences();
  useEffect(() => {
    // Read again rather than use prefs: while the page hydrates, prefs are still the defaults.
    const now = getPreferences();
    applyPreferences(now);
    if (now.theme !== "system" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => applyPreferences(getPreferences());
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, [prefs]);
  return null;
}
