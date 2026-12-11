"use client";

import { useEffect } from "react";

/** What fades up into view while scrolling: section heads, cards, rows, panels. */
const REVEAL = [
  ".ux-head",
  ".ux-tile",
  ".ux-feature-media",
  ".ux-feature-copy",
  ".ux-figures > div",
  ".ux-photo-copy > *",
  ".ux-photo-media",
  ".ux-range li",
  ".ux-numbered li",
  ".ux-contact > *",
  ".ux-cta-inner > *",
  ".s-steps li",
  ".s-faq details",
  ".s-table",
  ".s-facts > div",
  ".s-cert",
  ".s-docs li",
  ".s-timeline li",
  ".s-region",
  ".s-format",
  ".s-panel",
  ".s-split > *",
  ".s-callout",
  ".o3d-section",
  ".ux-carousel",
  ".bulk-analysis > *",
  ".ux-guide-head h3",
  ".ux-guide-list li",
  ".ux-subhead",
  ".ux-dl-row",
].join(",");

/** "1,500 ha" -> 1500 and " ha"; "40+" -> 40 and "+". Text that does not start with a number is left alone. */
function parseFigure(text: string) {
  const m = /^(\d[\d,]*)([^]*)$/.exec(text.trim());
  if (!m) return null;
  const value = Number(m[1]!.replace(/,/g, ""));
  return Number.isFinite(value) ? { value, grouped: m[1]!.includes(","), rest: m[2]! } : null;
}

/**
 * The motion of the site's design (src/components/site/ui.tsx). It only adds classes and inline
 * styles, so every page stays plain server-rendered markup that reads fine without it:
 *
 * - cards, rows and section heads fade up as they enter the screen, a little apart from their siblings
 * - `.ux-parallax` photos drift slower than the page
 * - key figures count up the first time they are seen
 *
 * Nothing moves when the visitor asks for reduced motion.
 */
export function UxEffects() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".ux");
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    // Reveal on scroll (the hero animates on its own, in CSS).
    const items = Array.from(root.querySelectorAll<HTMLElement>(REVEAL)).filter((el) => !el.closest(".ux-hero"));
    for (const el of items) {
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
      const index = Math.min(siblings.indexOf(el), 6);
      el.style.setProperty("--rv-delay", `${Math.max(index, 0) * 90}ms`);
      el.classList.add("ux-rv");
    }
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("ux-in");
          reveal.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((el) => reveal.observe(el));

    // Figures count up once.
    const figures = Array.from(root.querySelectorAll<HTMLElement>(".ux-figures dd, .s-facts dd"));
    const count = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          count.unobserve(entry.target);
          const el = entry.target as HTMLElement;
          const original = el.textContent ?? "";
          const figure = parseFigure(original);
          if (!figure || figure.value < 2) continue;
          const start = performance.now();
          const duration = 1400;
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            const n = Math.round(figure.value * eased);
            el.textContent = (figure.grouped ? n.toLocaleString("en-US") : String(n)) + figure.rest;
            if (t < 1) requestAnimationFrame(tick);
            else el.textContent = original;
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.6 },
    );
    figures.forEach((el) => count.observe(el));

    // Parallax on large photos.
    const parallax = Array.from(root.querySelectorAll<HTMLElement>(".ux-parallax"));
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of parallax) {
        const box = el.parentElement?.getBoundingClientRect();
        if (!box || box.bottom < 0 || box.top > vh) continue;
        const progress = (box.top + box.height / 2 - vh / 2) / (vh + box.height);
        el.style.transform = `translate3d(0, ${(progress * -12).toFixed(2)}%, 0) scale(1.14)`;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    if (parallax.length) {
      update();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    }

    return () => {
      reveal.disconnect();
      count.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
