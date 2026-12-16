"use client";

import type { ReactNode } from "react";
import { writeDraft } from "@/lib/form-draft";

/** A link to the quote form of the same page that also fills in what the page already knows. */
export function PrefillLink({ prefill, className, children }: { prefill: { organicPreference?: string; format?: string }; className?: string; children: ReactNode }) {
  return (
    <a href="#quote" className={className} onClick={() => writeDraft(prefill)}>
      {children}
    </a>
  );
}
