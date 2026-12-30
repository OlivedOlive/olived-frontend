/**
 * The products a buyer chooses in the lines of a request, as the sales team reads them; the same words as in
 * olived-backend enquiry-details.ts.
 */
export const GRADES = ["Conventional", "Organic", "No preference"] as const;
const grade = (names: Record<(typeof GRADES)[number], string>) => (value: string) => (Object.hasOwn(names, value) ? names[value as (typeof GRADES)[number]] : "");

export const bulkProduct = grade({ Conventional: "Bulk, conventional EVOO", Organic: "Bulk, organic EVOO", "No preference": "Bulk EVOO, no preference" });
export const labelProduct = grade({ Conventional: "Private label, conventional EVOO", Organic: "Private label, organic EVOO", "No preference": "Private label EVOO, no preference" });
