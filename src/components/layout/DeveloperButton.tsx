"use client";

import { openDeveloperCard } from "@/lib/developer-card";

/** A button that opens the card about the developer of the website. */
export function DeveloperButton({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={openDeveloperCard}>
      {children}
    </button>
  );
}
