"use client";

import { type RefObject, useEffect, useState } from "react";

/**
 * Shows a part of the page on the whole screen. An iPhone has no full screen for a page, only for a video:
 * there the part covers the page instead (`data-filling` in studio.css), above everything else.
 */
export function useFullscreen(ref: RefObject<HTMLElement | null>) {
  const [full, setFull] = useState(false);
  const [filling, setFilling] = useState(false);

  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement !== null && document.fullscreenElement === ref.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [ref]);

  useEffect(() => {
    const element = ref.current;
    if (!filling || !element) return;
    // The top layer, where the browser has one, is above the page whatever its parents are.
    if ("showPopover" in element) {
      element.setAttribute("popover", "manual");
      element.showPopover();
    }
    const scroll = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setFilling(false); };
    document.addEventListener("keydown", onKey);
    return () => {
      element.removeAttribute("popover");
      document.documentElement.style.overflow = scroll;
      document.removeEventListener("keydown", onKey);
    };
  }, [filling, ref]);

  const toggle = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else if (typeof ref.current?.requestFullscreen === "function") void ref.current.requestFullscreen().catch(() => {});
    else setFilling((on) => !on);
  };
  return { fullscreen: full || filling, filling, toggle };
}
