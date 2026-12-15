"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

/** What a page already knows about the buyer's project; the quote form opens with it filled in. */
export interface QuotePrefillValues {
  organicPreference?: string;
  format?: string;
}

const QuotePrefillContext = createContext<{ values: QuotePrefillValues; set: (patch: QuotePrefillValues) => void } | null>(null);

/** Lets "Request this oil" and "Ask about this format" fill in the quote form on the same page. */
export function QuotePrefillProvider({ children }: { children: ReactNode }) {
  const [values, setValues] = useState<QuotePrefillValues>({});
  return <QuotePrefillContext value={{ values, set: (patch) => setValues((v) => ({ ...v, ...patch })) }}>{children}</QuotePrefillContext>;
}

export const useQuotePrefill = () => useContext(QuotePrefillContext)?.values;

/** A link to the quote form of the same page that also fills it in. */
export function PrefillLink({ prefill, className, children }: { prefill: QuotePrefillValues; className?: string; children: ReactNode }) {
  const ctx = useContext(QuotePrefillContext);
  return (
    <a href="#quote" className={className} onClick={() => ctx?.set(prefill)}>
      {children}
    </a>
  );
}
