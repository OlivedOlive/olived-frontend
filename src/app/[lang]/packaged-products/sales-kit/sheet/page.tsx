import type { Metadata } from "next";
import { ProductSheet } from "@/components/site/ProductSheet";
import { getPageContext } from "@/lib/page-context";

export const metadata: Metadata = { robots: { index: false, follow: true } };

/** The product sheet alone: `npm run sales-kit` prints it to public/downloads/sales-kit. */
export default async function SheetPage() {
  return <ProductSheet ctx={await getPageContext()} />;
}
