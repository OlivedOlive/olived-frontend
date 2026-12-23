/**
 * The IOC trade standard limits of the virgin olive oil grades, for the grade checker. Taken from
 * COI/T.15/NC No 3/Rev. 22 (June 2026), sections 2.1.1 and 4. Check them again when the IOC
 * publishes a new revision. No imports: the checker runs in the browser.
 */
export const IOC_STANDARD = {
  name: "COI/T.15/NC No 3/Rev. 22",
  date: "2026-06",
  url: "https://www.internationaloliveoil.org/wp-content/uploads/2026/07/COI-T.15NC-No.-3Rev.-22-_TRADE-STANDARD-REV-22_EN.pdf",
} as const;

export type CheckKey = "acidity" | "peroxide" | "k232" | "k268" | "deltaK" | "ethylEsters" | "defects" | "fruity";
export type CheckGrade = "extraVirgin" | "virgin" | "ordinary" | "lampante";

type Limit = { label: string; ok: (v: number) => boolean };
const atMost = (max: number, label: string): Limit => ({ label: `≤ ${label}`, ok: (v) => v <= max });
const moreThanZero: Limit = { label: "> 0", ok: (v) => v > 0 };

/** The order the checker asks for the values, with their units. */
export const CHECK_KEYS: readonly { key: CheckKey; unit: string; step: string }[] = [
  { key: "acidity", unit: "%", step: "0.01" },
  { key: "peroxide", unit: "meq O₂/kg", step: "0.1" },
  { key: "k232", unit: "", step: "0.01" },
  { key: "k268", unit: "", step: "0.01" },
  { key: "deltaK", unit: "", step: "0.001" },
  { key: "ethylEsters", unit: "mg/kg", step: "1" },
  { key: "defects", unit: "", step: "0.1" },
  { key: "fruity", unit: "", step: "0.1" },
];

/**
 * The three grades fit for consumption as they are, best first. A value without a limit in a
 * grade does not count for it. Oil that meets none of them is lampante (for refining).
 * Ordinary virgin also takes a defect median of 3.5 or less with no fruity: its only panel limit
 * here is the defect median of 6.0.
 */
export const GRADE_LIMITS: readonly { grade: Exclude<CheckGrade, "lampante">; limits: Partial<Record<CheckKey, Limit>> }[] = [
  {
    grade: "extraVirgin",
    limits: {
      acidity: atMost(0.8, "0.80"),
      peroxide: atMost(20, "20.0"),
      k232: atMost(2.5, "2.50"),
      k268: atMost(0.22, "0.22"),
      deltaK: atMost(0.01, "0.01"),
      ethylEsters: atMost(35, "35"),
      defects: { label: "= 0", ok: (v) => v === 0 },
      fruity: moreThanZero,
    },
  },
  {
    grade: "virgin",
    limits: {
      acidity: atMost(2, "2.0"),
      peroxide: atMost(20, "20.0"),
      k232: atMost(2.6, "2.60"),
      k268: atMost(0.25, "0.25"),
      deltaK: atMost(0.01, "0.01"),
      defects: atMost(3.5, "3.5"),
      fruity: moreThanZero,
    },
  },
  {
    grade: "ordinary",
    limits: {
      acidity: atMost(3.3, "3.3"),
      peroxide: atMost(20, "20.0"),
      k268: atMost(0.3, "0.30"),
      deltaK: atMost(0.01, "0.01"),
      defects: atMost(6, "6.0"),
    },
  },
];

/**
 * The HS 2022 codes of olive oils (WCO nomenclature, headings 15.09 and 15.10), in the order of
 * copy.guides.items.hsCodes.table.rows. The first six digits are the same in every country.
 */
export const HS_CODES = ["1509.20", "1509.30", "1509.40", "1509.90", "1510.10", "1510.90"] as const;
export const HS_SOURCE = "https://www.wcotradetools.org/en/harmonized-system/2022/en/031509";

/**
 * The Incoterms 2020 rules used for olive oil, in the order of copy.guides.items.incoterms.table.rows.
 * Names are the ICC's, in English everywhere. `seller`: whether the seller must pay export customs,
 * the main transport, insurance and import duties (the matrix columns); `risk`: where risk passes.
 */
export const INCOTERMS = [
  { code: "EXW", name: "Ex Works", seller: [false, false, false, false], risk: "site" },
  { code: "FCA", name: "Free Carrier", seller: [true, false, false, false], risk: "carrier" },
  { code: "CPT", name: "Carriage Paid To", seller: [true, true, false, false], risk: "carrier" },
  { code: "CIP", name: "Carriage and Insurance Paid To", seller: [true, true, true, false], risk: "carrier" },
  { code: "FOB", name: "Free On Board", seller: [true, false, false, false], risk: "board" },
  { code: "CFR", name: "Cost and Freight", seller: [true, true, false, false], risk: "board" },
  { code: "CIF", name: "Cost, Insurance and Freight", seller: [true, true, true, false], risk: "board" },
  { code: "DAP", name: "Delivered at Place", seller: [true, true, false, false], risk: "destination" },
  { code: "DDP", name: "Delivered Duty Paid", seller: [true, true, false, true], risk: "destination" },
] as const satisfies readonly { code: string; name: string; seller: readonly [boolean, boolean, boolean, boolean]; risk: "site" | "carrier" | "board" | "destination" }[];
export const INCOTERMS_SOURCE = "https://iccwbo.org/business-solutions/incoterms-rules/";

/** The best grade the given values allow, or null when no value is given. */
export function gradeOf(values: Partial<Record<CheckKey, number>>): CheckGrade | null {
  const given = Object.entries(values) as [CheckKey, number][];
  if (!given.length) return null;
  const fit = GRADE_LIMITS.find((g) => given.every(([key, v]) => g.limits[key]?.ok(v) ?? true));
  return fit ? fit.grade : "lampante";
}
