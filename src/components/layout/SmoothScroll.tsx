"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Smooth inertia scrolling (Lenis) on every website page, including for in-page links such as
 * #export-enquiry. The header stays on screen the whole time. Skipped when the visitor asks for
 * reduced motion. Mounted once in the root layout.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, []);

  return null;
}
