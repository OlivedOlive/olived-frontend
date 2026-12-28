"use client";

import type Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** The parts of a page that rise into place: section titles, and what stands under them. */
const BLOCKS = [
  ".ux-figures", ".ux-head-main", ".ux-head-side", ".ux-content > *", ".co-head > *", ".co-section > :not(.co-head)",
  ".ux-photo-copy > *", ".world-cards", ".ux-cta-grid > *", ".info-end", ".price-top > *",
].join(",");
/** A list shows its items one after the other, not as one block. Longer lists (glossary, countries) stay one block. */
const MOST_ITEMS = 16;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Where the item stands in its own row: the next one starts a little later. */
function placeInRow(el: HTMLElement) {
  let n = 0;
  for (let x = el.previousElementSibling; x instanceof HTMLElement && x.offsetTop === el.offsetTop; x = x.previousElementSibling) n++;
  return Math.min(n, 5);
}

/**
 * The movement of the website while scrolling: a soft, gliding mouse wheel (Lenis), and parts that rise into place when
 * they enter the screen. Photos and the opening move in CSS (site.css, "Scroll movement").
 * Nothing is hidden before its turn: a part is animated from the moment its edge enters, so a page without JavaScript, a
 * printed page or a search engine always has the whole text. Off for visitors who ask their device for less motion.
 */
export function ScrollMotion() {
  const pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seen = new WeakSet<Element>();
    // Parts already on the screen when the page opens stay still.
    const waiting = new WeakSet<Element>();
    const watch = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting) {
          waiting.add(target);
          continue;
        }
        watch.unobserve(target);
        // Not when the visitor comes back up: that part was read already.
        if (!waiting.has(target) || boundingClientRect.top < 0) continue;
        target.animate(
          { opacity: [0, 1], translate: ["0 44px", "0 0"] },
          { duration: 900, delay: 60 + placeInRow(target as HTMLElement) * 90, easing: EASE, fill: "backwards" },
        );
      }
    });
    const add = (el: Element) => {
      if (seen.has(el)) return;
      seen.add(el);
      watch.observe(el);
    };
    const main = document.getElementById("main");
    const scan = () => {
      for (const block of main?.querySelectorAll(BLOCKS) ?? []) {
        const items = block.matches("ul, ol, dl") && block.childElementCount > 1 && block.childElementCount <= MOST_ITEMS;
        if (items) for (const item of block.children) add(item);
        else add(block);
      }
    };
    scan();
    // The next page arrives in the same <main>.
    let timer = 0;
    const changes = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(scan, 120);
    });
    if (main) changes.observe(main, { childList: true, subtree: true });

    // Phones and tablets already glide by themselves.
    let gone = false;
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      void import("lenis").then(({ default: Glide }) => {
        if (gone) return;
        lenis.current = new Glide({
          autoRaf: true,
          lerp: 0.11,
          allowNestedScroll: true,
          // Not under an open menu or search, nor over a 3D model that uses the wheel to zoom.
          virtualScroll: ({ event }) => !event.defaultPrevented && document.body.style.overflow !== "hidden",
        });
      });
    }
    return () => {
      gone = true;
      window.clearTimeout(timer);
      watch.disconnect();
      changes.disconnect();
      lenis.current?.destroy();
      lenis.current = null;
    };
  }, []);

  // A link or a key moves the page by itself: the glide of the wheel ends there.
  useEffect(() => {
    const rest = () => {
      lenis.current?.stop();
      lenis.current?.start();
    };
    rest();
    window.addEventListener("click", rest, true);
    window.addEventListener("keydown", rest, true);
    return () => {
      window.removeEventListener("click", rest, true);
      window.removeEventListener("keydown", rest, true);
    };
  }, [pathname]);

  return null;
}
