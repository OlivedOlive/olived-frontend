import type { EditorMessages } from "./i18n/editor/en";

/**
 * Help for each label field: what it is, how to write it, where it goes and what can be changed, with notes
 * for markets whose rules differ. The words are in the editor catalogs (`guides`); this file says where
 * each field goes and which note applies to which market. The wording follows the market templates the
 * checks are built on; the importer and the destination's authorities have the final say before printing.
 */
export type Side = "front" | "left" | "right" | "sale";

/** Where each field with a guide is printed. */
export const FIELD_SIDES: Record<string, Side> = {
  brandName: "front", productName: "front", productNameFr: "front", productNameAr: "front", origin: "front",
  claim: "front", netQuantity: "front",
  ingredients: "left", storage: "left", producer: "left", importer: "left", bestBefore: "left", productionDate: "left",
  lot: "left", barcode: "left", organicControl: "left", marks: "left", foodType: "left",
  nutrition: "right", categoryStatement: "right",
  destinationCountry: "sale",
};

const GULF = ["SA", "AE", "KW", "QA"];
const EU = ["DE", "FR"];
/** Fields whose Gulf note is "the label in Arabic". */
const GULF_LANGUAGE = ["productName", "productNameAr", "ingredients"];

type Guides = EditorMessages["guides"];
export type FieldGuide = { side: Side; what: string; how: string[]; edit?: string; note?: string };

/** The guide of one field for one market, in the catalog's language; null for a field without a guide. */
export function fieldGuide(guides: Guides, field: string, market: string): FieldGuide | null {
  const side = FIELD_SIDES[field];
  const words = (guides as unknown as Record<string, { what: string; how: string[]; edit?: string } & Record<string, unknown>>)[field];
  if (!side || !words?.what) return null;
  const own = (key: string) => (typeof words[key] === "string" ? (words[key] as string) : undefined);
  const note = own(market.toLowerCase())
    ?? (EU.includes(market) ? own("eu") : undefined)
    ?? (GULF.includes(market) && GULF_LANGUAGE.includes(field) ? guides.gulf : undefined)
    ?? (GULF.includes(market) && field === "bestBefore" ? guides.gulfDates : undefined);
  return { side, what: words.what, how: words.how, edit: words.edit, note };
}
