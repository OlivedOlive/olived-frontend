"use client";

import { useState } from "react";

/** Copies a short text, for example the reference of a request, and says so. */
export function CopyButton({ text, copy, copied, className }: { text: string; copy: string; copied: string; className?: string }) {
  const [done, setDone] = useState(false);

  async function run() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Without the permission the text is offered ready to copy by hand.
      window.prompt(copy, text);
      return;
    }
    setDone(true);
    setTimeout(() => setDone(false), 2500);
  }

  return (
    <button type="button" className={className} aria-label={`${copy}: ${text}`} onClick={run}>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {done ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M9 9h10v11H9zM15 9V4H5v11h4" />}
      </svg>
      <span role="status">{done ? copied : copy}</span>
    </button>
  );
}
