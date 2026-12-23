import type { Metadata } from "next";
import { CompanyDeck } from "@/components/site/CompanyDeck";
import { getPageContext } from "@/lib/page-context";

export const metadata: Metadata = { robots: { index: false, follow: true } };

/** The presentation alone, one slide a page: `npm run presentation` prints it to public/downloads/presentation. */
export default async function SlidesPage() {
  return <div className="deck-print"><CompanyDeck ctx={await getPageContext()} eager /></div>;
}
