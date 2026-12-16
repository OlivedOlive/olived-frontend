import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Interest } from "./enquiry";

/**
 * The names of the six enquiry categories, the same wherever the site uses them: the forms, the
 * menu, the buttons, the product pages and the search. The keys are the backend's identifiers.
 * The backend's emails use the same English names (olived-backend enquiry-details.ts).
 */
export function categoryLabels(t: Dictionary): Record<Interest, string> {
  const { nav, categories } = t.common;
  return {
    bulk: nav.bulk,
    packaged: categories.packaged,
    privateLabel: nav.privateLabel,
    distributor: categories.distributor,
    sample: categories.sample,
    general: categories.general,
  };
}
