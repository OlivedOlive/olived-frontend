"use client";

import type { ReactNode } from "react";
import { writeDraft, type FormValues } from "@/lib/form-draft";

/** A link to the quote form of the same page that also fills in what the page already knows. */
export function PrefillLink({ prefill, to = "#quote", className, children }: { prefill: FormValues; to?: string; className?: string; children: ReactNode }) {
  return (
    <a href={to} className={className} onClick={() => writeDraft(prefill)}>
      {children}
    </a>
  );
}
