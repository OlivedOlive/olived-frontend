"use client";

import { useStudioI18n } from "@/lib/studio/i18n/client";

/** Placeholder shown while studio data streams in from the API. */
export function Loading({ label, lines = 3 }: { label?: string; lines?: number }) {
  const { m } = useStudioI18n();
  return (
    <div role="status" aria-live="polite" className="grid gap-3">
      <span className="sr-only">{label ?? m.common.loading}</span>
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} aria-hidden className="h-16 animate-pulse border border-line bg-white" />
      ))}
    </div>
  );
}
