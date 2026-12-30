"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { DEVELOPER_CARD_EVENT } from "@/lib/developer-card";
import { developer } from "@/lib/site";

type Labels = Pick<Dictionary["footer"], "developedBy" | "portfolio" | "developer">;

const INITIALS = developer.name.split(" ").map((w) => w[0]).join("");
/** The leaves of the branch: where each one sits, its angle, and when it opens. */
const LEAVES = [[34, 97, -62], [58, 91, 38], [84, 80, -58], [110, 70, 34], [136, 56, -62], [162, 45, 26], [188, 29, -52], [212, 18, -8]] as const;

/** A click on a button, or a search, opens the card; it is kept once in the layout. */
export function DeveloperCard({ labels }: { labels: Labels }) {
  const pathname = usePathname();
  // Tied to the page: going to another page closes the card.
  const [openOn, setOpenOn] = useState<string | null>(null);
  useEffect(() => {
    const show = () => setOpenOn(pathname);
    window.addEventListener(DEVELOPER_CARD_EVENT, show);
    return () => window.removeEventListener(DEVELOPER_CARD_EVENT, show);
  }, [pathname]);
  return openOn === pathname ? <Card labels={labels} onClosed={() => setOpenOn(null)} /> : null;
}

function Card({ labels, onClosed }: { labels: Labels; onClosed: () => void }) {
  const l = labels.developer;
  const ref = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      dialog?.close();
    };
  }, []);

  // The card leaves with a short movement, then the window closes and the focus returns to the button.
  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => ref.current?.close(), 260);
    return () => window.clearTimeout(timer);
  }, [closing]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const close = () => setClosing(true);

  /** The card turns a little towards the mouse, and a soft light follows it. */
  const follow = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    const { style } = e.currentTarget;
    style.setProperty("--x", `${x * 100}%`);
    style.setProperty("--y", `${y * 100}%`);
    style.setProperty("--turn-x", `${(0.5 - y) * 7}deg`);
    style.setProperty("--turn-y", `${(x - 0.5) * 9}deg`);
  };
  const rest = (e: React.PointerEvent<HTMLDivElement>) => {
    for (const name of ["--turn-x", "--turn-y"]) e.currentTarget.style.removeProperty(name);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(developer.email);
      setCopied(true);
    } catch {
      // Not allowed here: the address stays on the card, as a link and as text.
    }
  };

  return (
    <dialog
      ref={ref}
      className={closing ? "dev-window is-closing" : "dev-window"}
      aria-labelledby="developer-name"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      // React runs effects twice in development: a window that is open again was not closed by the visitor.
      onClose={() => { if (!ref.current?.open) onClosed(); }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="dev-card" onPointerMove={follow} onPointerLeave={rest}>
        <span className="dev-light" aria-hidden="true" />
        <svg className="dev-branch" viewBox="0 0 240 110" aria-hidden="true">
          <path d="M4 104C70 96 150 66 226 12" pathLength={1} />
          {LEAVES.map(([x, y, turn], i) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
              <path className="dev-leaf" style={{ "--i": i } as React.CSSProperties} d="M0 0C7 -8 21 -8 29 0C21 7 7 7 0 0Z" />
            </g>
          ))}
        </svg>
        <button type="button" className="dev-close" onClick={close} aria-label={l.close}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>

        <div className="dev-badge" aria-hidden="true"><span>{INITIALS}</span></div>
        <p className="dev-eyebrow">{labels.developedBy.replace(/\s*[:：]$/, "")}</p>
        <h2 id="developer-name" dir="ltr">{developer.name}</h2>
        <p className="dev-role"><i className="code-mark" aria-hidden="true" />{l.role}</p>

        <ul className="dev-lines">
          <li>
            <a href={`mailto:${developer.email}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 6h17v12h-17zM4 6.5l8 6.5 8-6.5" /></svg>
              <span><small>{l.email}</small><b dir="ltr">{developer.email}</b></span>
            </a>
            <button type="button" className={copied ? "dev-copy is-done" : "dev-copy"} onClick={copy} aria-label={l.copy} title={l.copy}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={copied ? "M5 12.5l4.5 4.5L19 7.5" : "M9 9h11v11H9zM5 15H4V4h11v1"} /></svg>
            </button>
            <span className="dev-copied" role="status">{copied && l.copied}</span>
          </li>
          <li>
            <a href={developer.phoneHref}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 3.5l3 5-2.2 2a13 13 0 0 0 5.2 5.2l2-2.2 5 3v3.2c0 .9-.8 1.6-1.7 1.5C10.6 20.400 3.600 13.400 2.800 5.200 2.700 4.300 3.400 3.500 4.300 3.500z" /></svg>
              <span><small>{l.phone}</small><b dir="ltr">{developer.phoneDisplay}</b></span>
            </a>
          </li>
        </ul>

        <div className="dev-works">
          {developer.portfolios.map((url, i) => (
            <a key={url} href={url} target="_blank" rel="noopener">
              {labels.portfolio} {i + 1} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
    </dialog>
  );
}
