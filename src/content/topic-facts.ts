/**
 * Numbers, dates and official sources of the buyer topic pages (content/topics). All read at the
 * source on TOPICS_CHECKED_ON. To be checked again by OLIVED each January, and before each date below.
 */
export const TOPICS_CHECKED_ON = "2026-12-24";

/** Commission Regulation (EU) 2026/2695, Annex, 5.5.2.4 and 5.5.2.6: mg/kg, sum of MOAH C10 to C50. */
export const MOAH = {
  unit: "mg/kg",
  limits: [
    { oil: "olive", mgPerKg: 4, from: "2027-03-01" },
    { oil: "olive", mgPerKg: 2, from: "2028-01-01" },
    { oil: "pomace", mgPerKg: 10, from: "2028-03-01" },
    { oil: "pomace", mgPerKg: 5, from: "2029-03-01" },
    { oil: "pomace", mgPerKg: 2, from: "2030-01-01" },
  ],
  sources: [
    { name: "Regulation (EU) 2026/2695 · EUR-Lex", url: "https://eur-lex.europa.eu/eli/reg/2026/2695/oj" },
    { name: "Regulation (EU) 2023/915 · EUR-Lex", url: "https://eur-lex.europa.eu/eli/reg/2023/915/oj" },
  ],
} as const;

/** Announcement No. 5 [2026] of the Customs Tariff Commission; the codes are lines 1087–1090 of its annex. */
export const CHINA = {
  codes: ["1509.20.00", "1509.30.00", "1509.40.00", "1509.90.00"],
  ratePercent: 0,
  sources: [
    { name: "Ministry of Finance of China · Zero-tariff announcement, 28 April 2026", url: "https://www.mof.gov.cn/en/Policies/202605/t20260514_3989884.htm" },
    { name: "GACC Decree 280 (PDF)", url: "https://se.china-embassy.gov.cn/eng/zgxw_0/202604/P020260421041766154064.pdf" },
    { name: "USDA FAS · GB 7718-2025", url: "https://www.fas.usda.gov/data/china-prepackaged-food-labeling-standards-finalized" },
  ],
} as const;

/** The duty: Gecex, 13 March 2025, in force on 14 March. The imports: International Olive Council, crop year 2024/25. */
export const BRAZIL = {
  code: "1509.20.00",
  dutyPercent: 0,
  importsTonnes: 80_768,
  sources: [
    { name: "Gecex · Deliberações de 13/03/2025", url: "https://www.gov.br/mdic/pt-br/assuntos/camex/outros-documentos/deliberacoes/deliberacoes-da-1a-reuniao-extraordinaria-de-2025-do-comite-executivo-de-gestao-gecex-de-13-03-2025" },
    { name: "MAPA · Importadores de azeite de oliva", url: "https://www.gov.br/agricultura/pt-br/assuntos/inspecao/produtos-vegetal/registro-importacao-e-exportacao-1/registro/registro-de-estabelecimentos/registro-estabelecimento-produtos-vegetais-no-cgc-mapa-1/Importador_Azeite_Oliva" },
    { name: "ANVISA · Rotulagem", url: "https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem" },
    { name: "Tunisie Numérique · IOC figures, 2024/25", url: "https://news-tunisia.tunisienumerique.com/tunisia-ranks-among-the-top-10-suppliers-to-brazils-olive-oil-market/" },
  ],
} as const;

/**
 * The import guides that share one page layout (components/site/ImportGuide). `figures` are the three big numbers, in
 * the order a, b, c of the texts: a string is shown as written, a number in the reader's language. No duty or tax is
 * given for Saudi Arabia: no official page with the rate was found.
 */
const IMPORT_GUIDES_CHECKED_ON = "2026-12-25";
/** The guides of the second series were read later. */
const LATER_GUIDES_CHECKED_ON = "2026-12-30";
const LATER = ["importFrance", "importItaly", "importSpain", "importNetherlands", "importKorea", "importEmirates"];
export const guideCheckedOn = (guide: string) => (LATER.includes(guide) ? LATER_GUIDES_CHECKED_ON : IMPORT_GUIDES_CHECKED_ON);
export const IMPORT_GUIDES = {
  importUk: {
    code: "GB",
    figures: [7_723, { percent: 0 }, "£170"],
    next: ["/global-export/duty-free-quotas", "/global-export/united-kingdom", "/solutions/landed-cost"],
    sources: [
      { name: "GOV.UK · Notice to Traders 92/26", url: "https://www.gov.uk/government/publications/notice-to-traders-9226-imports-of-olive-oil-from-tunisia-under-statutory-instrument-2020-no-1432/notice-to-traders-9226-imports-of-olive-oil-from-tunisia-under-statutory-instrument-2020-no-1432" },
      { name: "GOV.UK · Olive oil: labelling, packaging and inspections", url: "https://www.gov.uk/guidance/olive-oil-regulations-and-inspections" },
    ],
  },
  importCanada: {
    code: "CA",
    figures: [{ percent: 0 }, "1509.20.00", 2],
    next: ["/global-export/canada", "/private-label/label-checker", "/solutions/landed-cost"],
    sources: [
      { name: "CBSA · Customs Tariff 2026, chapter 15", url: "https://www.cbsa-asfc.gc.ca/trade-commerce/tariff-tarif/2026/html/00/ch15-eng.html" },
      { name: "CFIA · Food licences", url: "https://inspection.canada.ca/en/food-licences/obtain-licence" },
      { name: "CFIA · Olive oil", url: "https://inspection.canada.ca/en/food-labels/labelling/industry/fats-and-oils/olive-oil" },
    ],
  },
  importJapan: {
    code: "JP",
    figures: [{ percent: 0 }, "1509.20", 1],
    next: ["/global-export/japan", "/private-label/label-checker", "/solutions/landed-cost"],
    sources: [
      { name: "Japan Customs · Tariff schedule, 1 April 2026, chapter 15", url: "https://www.customs.go.jp/english/tariff/2026_04_01/data/e_15.htm" },
      { name: "MHLW · Imported foods", url: "https://www.mhlw.go.jp/english/topics/importedfoods/index.html" },
      { name: "Consumer Affairs Agency · Food labelling", url: "https://www.caa.go.jp/en/policy/food_labeling/" },
    ],
  },
  importGermany: {
    code: "DE",
    figures: [56_700, "09.4032", "LUCID"],
    next: ["/global-export/duty-free-quotas", "/global-export/germany", "/private-label/eu-packaging-rules"],
    sources: [
      { name: "Regulation (EU) 2020/761 · EUR-Lex", url: "https://eur-lex.europa.eu/eli/reg_impl/2020/761/oj/eng" },
      { name: "ZSVR · LUCID Packaging Register", url: "https://www.verpackungsregister.org/en/" },
      { name: "ZSVR · What changed on 12 August 2026", url: "https://www.verpackungsregister.org/en/i-want-to-know-what-changed-on-12-august-2026" },
    ],
  },
  importSaudi: {
    code: "SA",
    figures: [2, "Ghad", "1509.20"],
    next: ["/global-export/saudi-arabia", "/private-label/label-checker", "/global-export/shipping-times"],
    sources: [
      { name: "SFDA · Conditions and requirements for food clearance (PDF)", url: "https://sfda.gov.sa/sites/default/files/2025-04/ConditionsRequirementsFoodClearanceE.pdf" },
      { name: "SFDA · Questions about importing", url: "https://frcs.sfda.gov.sa/FAQ.aspx" },
    ],
  },
  importFrance: {
    code: "FR",
    figures: [56_700, "09.4032", "SYDEREP"],
    next: ["/global-export/duty-free-quotas", "/global-export/france", "/private-label/eu-packaging-rules"],
    sources: [
      { name: "Regulation (EU) 2020/761 · EUR-Lex", url: "https://eur-lex.europa.eu/eli/reg_impl/2020/761/oj/eng" },
      { name: "FranceAgriMer · Import licences (AGRIM)", url: "https://www.franceagrimer.fr/Accompagner/International/Certificats-Export-Import/Certificats-d-importation-AGRIM" },
      { name: "ADEME · Unique identification number of packaging producers", url: "https://filieres-rep.ademe.fr/en/identifiant-unique" },
    ],
  },
  importItaly: {
    code: "IT",
    figures: [56_700, "09.4032", "CONAI"],
    next: ["/global-export/duty-free-quotas", "/global-export/italy", "/private-label/eu-packaging-rules"],
    sources: [
      { name: "Regulation (EU) 2020/761 · EUR-Lex", url: "https://eur-lex.europa.eu/eli/reg_impl/2020/761/oj/eng" },
      { name: "Ministero degli Affari Esteri · Olio di oliva dalla Tunisia", url: "https://www.esteri.it/it/temi/politica_commerciale//import-export/agroalimentare/settore-olio-importazioni-di-olio-di-oliva-dalla-tunisia-in-regime-di-contingente-tariffario" },
      { name: "CONAI · Who joins and how", url: "https://www.conai.org/en/companies/services-for-managing-consortium-obligations-and-business-opportunities/mandatory-subjects-and-enrollment-procedures/" },
    ],
  },
  importSpain: {
    code: "ES",
    figures: [56_700, "09.4032", "RPP"],
    next: ["/global-export/duty-free-quotas", "/global-export/spain", "/private-label/eu-packaging-rules"],
    sources: [
      { name: "Regulation (EU) 2020/761 · EUR-Lex", url: "https://eur-lex.europa.eu/eli/reg_impl/2020/761/oj/eng" },
      { name: "Secretaría de Estado de Comercio · AGRIM", url: "https://comercio.gob.es/ImportacionExportacion/Regimenes/Paginas/informaciongeneral.aspx" },
      { name: "MITECO · Registro de Productores de Producto, envases", url: "https://www.miteco.gob.es/es/calidad-y-evaluacion-ambiental/temas/prevencion-y-gestion-residuos/registro-productores-producto/registro-productores-producto-seccion-envases.html" },
    ],
  },
  importNetherlands: {
    code: "NL",
    figures: [56_700, "09.4032", "Verpact"],
    next: ["/global-export/duty-free-quotas", "/global-export/netherlands", "/private-label/eu-packaging-rules"],
    sources: [
      { name: "Regulation (EU) 2020/761 · EUR-Lex", url: "https://eur-lex.europa.eu/eli/reg_impl/2020/761/oj/eng" },
      { name: "RVO · 09.4032, olijfolie uit Tunesië", url: "https://www.rvo.nl/tariefcontingenten/094032-olijfolie-uit-tunesie" },
      { name: "Business.gov.nl · Packaging waste management fee", url: "https://business.gov.nl/regulations/packaging-waste-management-contribution/" },
    ],
  },
  importKorea: {
    code: "KR",
    figures: ["MFDS", 3, "1509.20"],
    next: ["/global-export/south-korea", "/private-label/label-checker", "/global-export/shipping-times"],
    sources: [
      { name: "MFDS · Imported food safety", url: "https://www.mfds.go.kr/eng/wpge/m_11/de011002l001.do" },
      { name: "Special Act on Imported Food Safety Control", url: "https://elaw.klri.re.kr/eng_service/lawViewContent.do?hseq=72691" },
    ],
  },
  importEmirates: {
    code: "AE",
    figures: ["GAFTA", "Montaji+", "1509.20"],
    next: ["/global-export/united-arab-emirates", "/private-label/label-checker", "/global-export/shipping-times"],
    sources: [
      { name: "International Trade Administration (US) · UAE trade agreements", url: "https://www.trade.gov/country-commercial-guides/united-arab-emirates-trade-agreements" },
      { name: "International Trade Administration (US) · UAE labelling", url: "https://www.trade.gov/knowledge-product/united-arab-emirates-labelingmarking-requirements" },
      { name: "Dubai Municipality · Digital food safety services, Gulfood 2026", url: "https://www.dm.gov.ae/?p=374592" },
    ],
  },
} as const;
export type ImportGuideKey = keyof typeof IMPORT_GUIDES;

/** The full import guide of a country, linked from its export page (import-to-china has no country page). */
export const IMPORT_GUIDE_OF: Partial<Record<string, string>> = {
  US: "/global-export/import-to-usa", BR: "/global-export/import-to-brazil", GB: "/global-export/import-to-uk", CA: "/global-export/import-to-canada",
  JP: "/global-export/import-to-japan", DE: "/global-export/import-to-germany", SA: "/global-export/import-to-saudi-arabia",
  FR: "/global-export/import-to-france", IT: "/global-export/import-to-italy", ES: "/global-export/import-to-spain",
  NL: "/global-export/import-to-netherlands", KR: "/global-export/import-to-south-korea", AE: "/global-export/import-to-uae",
};

/** European Court of Auditors, special report 01/2026, paragraphs 65 and 66. */
export const FRAUD_SOURCES = [
  { name: "European Court of Auditors · Special report 01/2026 (PDF)", url: "https://www.eca.europa.eu/ECAPublications/SR-2026-01/SR-2026-01_EN.pdf" },
] as const;

/** How exporters and importers pay each other, and how to check bank details. */
export const PAYMENT_SOURCES = [
  { name: "International Trade Administration (US) · Methods of payment", url: "https://www.trade.gov/methods-payment" },
  { name: "International Trade Administration (US) · Letter of credit", url: "https://www.trade.gov/letter-credit" },
] as const;
export const INVOICE_FRAUD_SOURCES = [
  { name: "National Crime Agency (UK) · Invoice fraud (PDF)", url: "https://www.nationalcrimeagency.gov.uk/who-we-are/publications/787-invoice-fraud-infosheet/file" },
] as const;

export const STORAGE_SOURCES = [
  { name: "Heliyon 2018 · Tin and glass at 6 °C and 26 °C, 125 days", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6218649/" },
  { name: "Foods 2021 · Light and temperature, 12 months", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8466157/" },
] as const;

/** Fernández-Lobato et al., 2022: extensive groves and three-phase extraction, cradle to gate, without biogenic carbon. */
export const CARBON = {
  kgPerKg: 3.29,
  /** Kilograms in a litre of olive oil, as in the other tools. */
  density: 0.916,
  source: { name: "University of Málaga · Life cycle assessment of olive oil production in Tunisia, 2022", url: "https://hdl.handle.net/10630/34236" },
} as const;

/** The film page's film (public/videos/film-*): where each step of copy.topics.films.chapters starts, in seconds, just after the cut. */
export const FILM = { seconds: 55, uploaded: "2026-12-25", chapters: [0, 4.95, 13.1, 18.2, 24.6, 30, 36.5, 43.4, 47.1] } as const;

// --- The checks of the storage tool -----------------------------------------------------------------------

export const PACKS = ["tin", "dark", "clear", "tank"] as const;
export const LIGHTS = ["none", "shop", "sun"] as const;
export const HEATS = ["cool", "room", "hot"] as const;
export type Storage = { pack: (typeof PACKS)[number]; light: (typeof LIGHTS)[number]; heat: (typeof HEATS)[number] };

/** A simple reading of the two studies: how much light reaches the oil, plus how warm it is. */
export function storageRisk({ pack, light, heat }: Storage) {
  const reaches = pack === "tin" || pack === "tank" ? 0 : light === "none" ? 0 : light === "shop" ? (pack === "dark" ? 1 : 2) : pack === "dark" ? 2 : 3;
  // The sun also warms a pack that lets no light through.
  const warm = Math.max(heat === "cool" ? 0 : heat === "room" ? 1 : 3, light === "sun" ? 2 : 0);
  const score = Math.max(reaches, warm);
  const level = score >= 3 ? "high" : score === 2 || reaches + warm >= 2 ? "mid" : "low";
  const advice = [
    ...(reaches > 0 || light === "sun" ? (["light"] as const) : []),
    ...(warm > 1 ? (["heat"] as const) : []),
    ...(pack === "tank" ? (["air"] as const) : []),
  ];
  return { level, advice: advice.length ? advice : (["good"] as const) } as const;
}
