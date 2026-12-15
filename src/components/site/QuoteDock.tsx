"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * On small screens, where the header has no room for its quote button: a slim "Request a quote ·
 * Request a sample" bar that appears once the visitor has scrolled
 * past the opening screen, on every page. It steps aside while a form or the footer is on
 * screen (the visitor is already there), on the contact page and in OLIVED Studio.
 */
export function QuoteDock({
  homeHref,
  contactHref,
  quoteLabel,
  sampleLabel,
}: {
  homeHref: string;
  contactHref: string;
  quoteLabel: string;
  sampleLabel: string;
}) {
  const pathname = usePathname() ?? "";
  const isHome = pathname === homeHref || pathname === `${homeHref}/`;
  const hiddenHere = pathname.includes("/studio") || pathname.startsWith(contactHref);
  const [scrolled, setScrolled] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    if (hiddenHere) return;
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const inView = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) inView.add(e.target);
        else inView.delete(e.target);
      }
      setBlocked(inView.size > 0);
    });
    document.querySelectorAll("main form, footer").forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, [hiddenHere, pathname]);

  if (hiddenHere) return null;
  const visible = scrolled && !blocked;
  const quoteHref = isHome ? "#quote" : contactHref;
  const sampleHref = `${contactHref}?interest=sample#enquiry`;

  return (
    <div className={`ux-dock${visible ? " is-visible" : ""}`} aria-hidden={!visible}>
      <a href={quoteHref} className="ux-dock-main" tabIndex={visible ? 0 : -1}>
        {quoteLabel}
        <span aria-hidden="true">→</span>
      </a>
      <a href={sampleHref} className="ux-dock-alt" tabIndex={visible ? 0 : -1}>
        {sampleLabel}
      </a>
    </div>
  );
}
