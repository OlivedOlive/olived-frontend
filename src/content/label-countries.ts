import type { MarketExtra } from "./catalog";

/**
 * Countries of the label checker that have no template in OLIVED Studio and no page of their own.
 * `rules` is the name of the law, null when the source gives none; `source` is the page each entry
 * was read on (December 2026): the authority itself, or the country's page in the US government's
 * Country Commercial Guides. Only what the source says is listed; the team should recheck it each year.
 */
export type LabelCountry = { code: string; languages: string[]; rules: string | null; source: string; extra: MarketExtra[] };

/** The EU rules are the same in every member state; the label is in the language of the country. */
const eu = (code: string, ...languages: string[]): LabelCountry => ({
  code, languages, rules: "Regulation (EU) 2022/2104 · Regulation (EU) No 1169/2011", source: "https://eur-lex.europa.eu/eli/reg_del/2022/2104/oj", extra: ["category"],
});

export const labelCountries: LabelCountry[] = [
  // European Union
  eu("IE", "en"),
  eu("LU", "fr", "de"),
  eu("DK", "da"),
  eu("SE", "sv"),
  eu("FI", "fi", "sv"),
  eu("GR", "el"),
  eu("PL", "pl"),
  eu("CZ", "cs"),
  eu("SK", "sk"),
  eu("HU", "hu"),
  eu("SI", "sl"),
  eu("HR", "hr"),
  eu("RO", "ro"),
  eu("BG", "bg"),
  eu("EE", "et"),
  eu("LV", "lv"),
  eu("LT", "lt"),
  eu("CY", "el"),
  eu("MT", "mt", "en"),
  // Europe outside the EU
  { code: "NO", languages: ["no"], rules: "Matinformasjonsforskriften · Regulation (EU) No 1169/2011", source: "https://lovdata.no/dokument/SF/forskrift/2014-11-28-1497", extra: [] },
  { code: "IS", languages: ["is", "en"], rules: null, source: "https://www.trade.gov/country-commercial-guides/iceland-labeling-and-marking-requirements", extra: [] },
  { code: "RS", languages: ["sr"], rules: "Rulebook on declaration, labelling and advertising of food (19/17, 16/18)", source: "https://www.trade.gov/country-commercial-guides/serbia-labelingmarking-requirements", extra: [] },
  { code: "BA", languages: ["bs", "hr", "sr"], rules: null, source: "https://www.trade.gov/country-commercial-guides/bosnia-and-herzegovina-labeling-and-marking-requirements", extra: [] },
  { code: "MK", languages: ["mk", "sq"], rules: null, source: "https://www.trade.gov/country-commercial-guides/north-macedonia-labeling-and-marking-requirements", extra: [] },
  { code: "MD", languages: ["ro"], rules: "Law on consumer protection · Law on food information", source: "https://www.trade.gov/country-commercial-guides/moldova-labeling-and-marking-requirements", extra: ["productionDate"] },
  { code: "UA", languages: ["uk"], rules: "Law No 2639-VIII on consumer information on foodstuffs", source: "https://www.trade.gov/country-commercial-guides/ukraine-labeling-and-marking-requirements", extra: [] },
  // Eurasian Economic Union, Caucasus
  { code: "BY", languages: ["be", "ru"], rules: "EAEU TR TS 022/2011", source: "https://eec.eaeunion.org/comission/department/deptexreg/tr/PischevkaMarkirovka.php", extra: ["productionDate", "eac"] },
  { code: "KZ", languages: ["kk", "ru"], rules: "EAEU TR TS 022/2011", source: "https://www.trade.gov/country-commercial-guides/kazakhstan-labelingmarking-requirements", extra: ["productionDate", "eac"] },
  { code: "KG", languages: ["ky", "ru"], rules: "EAEU TR TS 022/2011", source: "https://eec.eaeunion.org/comission/department/deptexreg/tr/PischevkaMarkirovka.php", extra: ["productionDate", "eac"] },
  { code: "AM", languages: ["hy", "ru"], rules: "EAEU TR TS 022/2011", source: "https://www.trade.gov/country-commercial-guides/armenia-labeling-marking-requirements", extra: ["productionDate", "eac"] },
  { code: "AZ", languages: ["az"], rules: null, source: "https://www.trade.gov/country-commercial-guides/azerbaijan-labeling-and-marking-requirements", extra: [] },
  { code: "GE", languages: ["ka"], rules: null, source: "https://www.trade.gov/country-commercial-guides/georgia-labeling-and-marking-requirements", extra: [] },
  // Asia and Oceania
  { code: "CN", languages: ["zh-Hans"], rules: "GB 7718 · GACC Decrees 248 and 249", source: "https://www.trade.gov/knowledge-product/china-labelingmarking-requirements", extra: ["productionDate", "plantNumber"] },
  { code: "HK", languages: ["en", "zh-Hant"], rules: "Food and Drugs (Composition and Labelling) Regulations, Cap. 132W", source: "https://www.cfs.gov.hk/english/food_leg/food_leg_lgfa.html", extra: [] },
  { code: "SG", languages: ["en"], rules: "Singapore Food Regulations", source: "https://www.sfa.gov.sg/regulatory-standards-frameworks-guidelines/food-labelling-packaging-guidelines/labelling-requirements-for-food", extra: [] },
  { code: "IN", languages: ["en", "hi"], rules: "FSSAI food labelling regulations", source: "https://www.trade.gov/country-commercial-guides/india-labelingmarking-requirements", extra: ["productionDate", "vegetarian", "maxPrice"] },
  { code: "PK", languages: ["ur", "en"], rules: "SRO 237(I)/2019", source: "https://www.trade.gov/country-commercial-guides/pakistan-labelingmarking-requirements", extra: ["halal"] },
  { code: "TH", languages: ["th"], rules: "Ministry of Public Health Notification No 450 (2024)", source: "https://www.trade.gov/country-commercial-guides/thailand-labelingmarking-requirements", extra: [] },
  { code: "VN", languages: ["vi"], rules: "Decree 43/2017/ND-CP", source: "https://www.trade.gov/country-commercial-guides/vietnam-labelingmarking-requirements", extra: ["productionDate"] },
  { code: "ID", languages: ["id"], rules: null, source: "https://www.trade.gov/country-commercial-guides/indonesia-labelingmarking-requirements", extra: [] },
  { code: "PH", languages: ["en", "fil"], rules: "Consumer Act of the Philippines", source: "https://www.trade.gov/country-commercial-guides/philippines-labelingmarking-requirements", extra: [] },
  { code: "KH", languages: ["km"], rules: "Prakas 1045 · Prakas 0059", source: "https://www.trade.gov/country-commercial-guides/cambodia-labeling-and-marking-requirements", extra: [] },
  { code: "NZ", languages: ["en"], rules: "Australia New Zealand Food Standards Code", source: "https://www.mpi.govt.nz/food-business/labelling-composition-food-drinks/", extra: [] },
  // Latin America
  { code: "MX", languages: ["es"], rules: "NOM-051-SCFI/SSA1-2010", source: "https://www.trade.gov/country-commercial-guides/mexico-labelingmarking-requirements", extra: ["frontLabel"] },
  { code: "CL", languages: ["es"], rules: "Law 20.606 · Decree 13/2015", source: "https://www.trade.gov/country-commercial-guides/chile-labeling-marking-requirements", extra: ["productionDate", "frontLabel"] },
  { code: "CO", languages: ["es"], rules: "Resolution 810/2021 · Resolution 2492/2022", source: "https://www.trade.gov/country-commercial-guides/colombia-labelingmarking-requirements", extra: ["frontLabel"] },
  { code: "AR", languages: ["es"], rules: null, source: "https://www.trade.gov/country-commercial-guides/argentina-labelingmarking-requirements", extra: ["productionDate", "frontLabel"] },
  { code: "PE", languages: ["es"], rules: "Supreme Decree 012-2018-SA", source: "https://www.trade.gov/country-commercial-guides/peru-labeling-and-marking-requirements", extra: ["frontLabel"] },
  { code: "EC", languages: ["es"], rules: "INEN labelling rules", source: "https://www.trade.gov/country-commercial-guides/ecuador-labeling-marking-requirements", extra: ["frontLabel", "regNumber"] },
  { code: "UY", languages: ["es"], rules: "Decree 315/94", source: "https://www.trade.gov/country-commercial-guides/uruguay-labelingmarking-requirements", extra: ["frontLabel"] },
  { code: "BO", languages: ["es"], rules: null, source: "https://www.trade.gov/country-commercial-guides/bolivia-labeling-and-marking-requirements", extra: ["frontLabel", "regNumber"] },
  { code: "CR", languages: ["es"], rules: "Codex Alimentarius", source: "https://www.trade.gov/country-commercial-guides/costa-rica-labelingmarking-requirements", extra: [] },
  { code: "GT", languages: ["es"], rules: "RTCA · Central American Technical Regulations", source: "https://www.trade.gov/country-commercial-guides/guatemala-labelingmarking-requirements", extra: [] },
  { code: "PA", languages: ["es"], rules: "Codex Alimentarius", source: "https://www.trade.gov/country-commercial-guides/panama-labelingmarking-requirements", extra: [] },
  { code: "DO", languages: ["es"], rules: "NORDOM 53", source: "https://www.trade.gov/country-commercial-guides/dominican-republic-labelingmarking-requirements", extra: ["regNumber"] },
  // Middle East and Africa
  { code: "MA", languages: ["ar", "fr"], rules: null, source: "https://www.trade.gov/country-commercial-guides/morocco-labelingmarking-requirements", extra: ["productionDate"] },
  { code: "DZ", languages: ["ar", "fr"], rules: null, source: "https://www.trade.gov/country-commercial-guides/algeria-labeling-and-marking-requirements", extra: ["arabicName"] },
  { code: "EG", languages: ["ar"], rules: null, source: "https://www.trade.gov/country-commercial-guides/egypt-labelingmarking-requirements", extra: ["arabicName", "productionDate"] },
  { code: "JO", languages: ["ar"], rules: "JSMO labelling rules", source: "https://www.trade.gov/country-commercial-guides/jordan-labelingmarking-requirements", extra: ["arabicName"] },
  { code: "LB", languages: ["ar", "en", "fr"], rules: null, source: "https://www.trade.gov/country-commercial-guides/lebanon-labelingmarking-requirements", extra: ["productionDate"] },
  { code: "PS", languages: ["ar"], rules: null, source: "https://www.trade.gov/country-commercial-guides/west-bank-and-gaza-labeling-and-marking-requirements", extra: ["productionDate"] },
  { code: "NG", languages: ["en"], rules: null, source: "https://www.trade.gov/country-commercial-guides/nigeria-labelingmarking-requirements", extra: ["productionDate"] },
  { code: "GH", languages: ["en"], rules: "Legislative Instrument 1541", source: "https://www.trade.gov/country-commercial-guides/ghana-labelingmarking-requirements", extra: ["productionDate"] },
  { code: "KE", languages: ["en", "sw"], rules: null, source: "https://www.trade.gov/country-commercial-guides/kenya-labelingmarking-requirements", extra: ["productionDate"] },
  { code: "TZ", languages: ["en", "sw"], rules: null, source: "https://www.trade.gov/country-commercial-guides/tanzania-labelingmarking-requirements", extra: [] },
  { code: "SN", languages: ["fr"], rules: "Codex Alimentarius", source: "https://www.trade.gov/country-commercial-guides/senegal-labeling-and-marking-requirements", extra: [] },
  { code: "CI", languages: ["fr"], rules: null, source: "https://www.trade.gov/country-commercial-guides/cote-divoire-labeling-marking-requirements", extra: ["productionDate"] },
];
