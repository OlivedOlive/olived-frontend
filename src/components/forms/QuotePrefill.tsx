"use client";

import type { ReactNode } from "react";
import { readDraft, writeDraft, type FormValues } from "@/lib/form-draft";
import { packLine, unpackLine } from "./OrderLines";
import { bulkProduct } from "./order-kinds";

/** The lines of bulk oil already written take the grade or the format of the link in their last line. */
function lines({ organicPreference, format }: FormValues): FormValues {
  const written = readDraft().bulkOrder;
  if (!Array.isArray(written) || (!organicPreference && !format)) return {};
  const last = unpackLine(written.at(-1)!);
  return { bulkOrder: [...written.slice(0, -1), packLine({ ...last, product: bulkProduct(String(organicPreference ?? "")) || last.product, format: String(format || last.format) })] };
}

/** A link to the quote form of the same page that also fills in what the page already knows. */
export function PrefillLink({ prefill, to = "#quote", className, children }: { prefill: FormValues; to?: string; className?: string; children: ReactNode }) {
  return (
    <a href={to} className={className} onClick={() => writeDraft({ ...prefill, ...lines(prefill) })}>
      {children}
    </a>
  );
}
