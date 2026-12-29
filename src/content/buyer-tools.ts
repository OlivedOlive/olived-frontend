/**
 * Facts behind the buyer tools and the fact pages: the container planner, the order planner, the
 * import duty finder, the Tunisian olive oil page, the comparison guides and the certificate reader.
 *
 * Only language-neutral facts live here (numbers, codes, links). Every figure names its source;
 * the estimates are marked as such on the pages. To be checked by OLIVED management once a year.
 */
import { packaging } from "@/content/catalog";

/** Olive oil density used for every estimate, in kg per litre (the same as the volume calculator). */
export const OIL_DENSITY = 0.916;

// --- Container planner ------------------------------------------------------------------------------

/**
 * Dry containers. Floor size and payload are the usual values given by forwarders (DHL freight
 * guide); the payload of each box depends on its tare, and road rules can allow less.
 * `positions` is the number of pallets that fit on the floor: EUR (120 × 80 cm) and standard
 * (120 × 100 cm), the figures forwarders work with.
 */
export const CONTAINERS = [
  { id: "20", name: "20′", length: 5.9, width: 2.35, height: 2.39, payload: 28200, positions: { eur: 11, std: 10 }, flexitank: true },
  { id: "40", name: "40′", length: 12.03, width: 2.35, height: 2.39, payload: 26700, positions: { eur: 24, std: 21 }, flexitank: false },
  { id: "40hc", name: "40′ HC", length: 12.03, width: 2.35, height: 2.69, payload: 26300, positions: { eur: 24, std: 21 }, flexitank: false },
] as const;
export type ContainerId = (typeof CONTAINERS)[number]["id"];
export const CONTAINER_SOURCE = "https://www.dhl.com/gb-en/home/global-forwarding/freight-forwarding-education-center/cargo-container-sizes-and-types.html";

/** What the container carries. Bulk units match the formats page (t.bulk.formats). */
export const LOADS = ["pallets", "ibc", "totes", "drums", "flexitank"] as const;
export type LoadId = (typeof LOADS)[number];

/** Bulk units: litres each, empty weight (estimate) and units per pallet position on one level. */
export const BULK_UNITS = {
  ibc: { litres: 1000, tare: 60, perPosition: 1, tiers: 1 },
  totes: { litres: 1000, tare: 40, perPosition: 1, tiers: 1 },
  drums: { litres: 208, tare: 18, perPosition: 4, tiers: 2 },
} as const;

/** One flexitank per 20′ container, as on the formats page (20–23 t). */
export const FLEXITANK = { min: 16000, max: 24000, step: 500, standard: 22000 } as const;

/** Retail packs from the catalogue, with the usual units per carton and an estimated empty weight per unit (kg). */
export const TARE: Record<string, Record<number, number>> = {
  glass: { 250: 0.25, 500: 0.4, 750: 0.5, 1000: 0.6 },
  pet: { 1000: 0.05, 3000: 0.12, 5000: 0.18 },
  tin: { 1000: 0.12, 3000: 0.3, 5000: 0.45 },
};
export const PER_CARTON = (ml: number) => (ml <= 250 ? 24 : ml < 1000 ? 12 : ml === 1000 ? 6 : 2);

/**
 * Outside size of one bottle or tin in metres: width, depth and height to the top of the cap.
 * Typical sizes for each format (glass: the square Marasca bottle), to plan with: estimates, to be
 * checked by OLIVED management against the supplier sheets.
 */
export const UNIT_SIZE: Record<string, Record<number, { width: number; depth: number; height: number }>> = {
  glass: {
    250: { width: 0.056, depth: 0.056, height: 0.21 },
    500: { width: 0.066, depth: 0.066, height: 0.275 },
    750: { width: 0.074, depth: 0.074, height: 0.298 },
    1000: { width: 0.08, depth: 0.08, height: 0.315 },
  },
  pet: {
    1000: { width: 0.085, depth: 0.085, height: 0.28 },
    3000: { width: 0.16, depth: 0.1, height: 0.3 },
    5000: { width: 0.19, depth: 0.125, height: 0.32 },
  },
  tin: {
    1000: { width: 0.095, depth: 0.06, height: 0.2 },
    3000: { width: 0.16, depth: 0.1, height: 0.22 },
    5000: { width: 0.165, depth: 0.11, height: 0.3 },
  },
};
/** How the units stand in a carton: columns along the carton length, rows across it. */
export const CARTON_GRID: Record<number, { cols: number; rows: number }> = {
  24: { cols: 6, rows: 4 },
  12: { cols: 4, rows: 3 },
  6: { cols: 3, rows: 2 },
  2: { cols: 2, rows: 1 },
};
/** Carton walls (both sides together), the dividers between glass bottles and the room above the caps, in metres. */
export const CARTON_WALLS = 0.01;
export const CARTON_DIVIDER = 0.004;
export const CARTON_HEADROOM = { glass: 0.015, other: 0.01 };
const mm = (v: number) => Math.ceil(v * 1000) / 1000;

export type Size = { length: number; width: number; height: number };
export type UnitShape = "square" | "round" | "jug" | "tin";

export const PACKS = packaging.flatMap((p) =>
  // A size without a known weight and carton (the newer tins) waits until OLIVED confirms them.
  [...new Set<number>(p.shapes.flatMap((s) => [...s.sizes]))].filter((ml) => TARE[p.id]?.[ml]).map((ml) => {
    const perCarton = PER_CARTON(ml);
    const unit = UNIT_SIZE[p.id]?.[ml] ?? { width: 0.08, depth: 0.08, height: 0.3 };
    const grid = CARTON_GRID[perCarton] ?? { cols: perCarton, rows: 1 };
    const glass = p.id === "glass";
    const divider = glass ? CARTON_DIVIDER : 0;
    const carton: Size = {
      length: mm(grid.cols * unit.width + (grid.cols - 1) * divider + CARTON_WALLS),
      width: mm(grid.rows * unit.depth + (grid.rows - 1) * divider + CARTON_WALLS),
      height: mm(unit.height + (glass ? CARTON_HEADROOM.glass : CARTON_HEADROOM.other)),
    };
    const shape: UnitShape = glass ? "square" : p.id === "tin" ? "tin" : ml <= 1000 ? "round" : "jug";
    return { id: `${p.id}-${ml}`, material: p.id, ml, perCarton, tare: TARE[p.id]?.[ml] ?? 0.3, unit, shape, grid, carton };
  }),
);
export type Pack = (typeof PACKS)[number];
export const CARTON_TARE = 0.3;
export const PALLET_TARE = 25;

/** Pallet footprints in metres, and the height of an empty pallet. */
export const PALLETS = {
  eur: { length: 1.2, width: 0.8 },
  std: { length: 1.2, width: 1.0 },
} as const;
/** Four drums of 58.5 cm on a standard pallet stand out a little over its 1.0 m side. */
const FOOTPRINTS = { ...PALLETS, drums: { length: 1.2, width: 1.17 } } as const;
export const PALLET_HEIGHT = 0.144;
/**
 * Loading rules to plan with (estimates): a pallet on one level stays under 1.8 m and 1,000 kg for safe
 * handling; on two levels each pallet keeps 4 cm under the roof, so two fit one above the other.
 */
export const MAX_PALLET_HEIGHT = 1.8;
export const MAX_PALLET_KG = 1000;
const ROOF_ROOM = 0.08;

/** Bulk units on one pallet position: outside size in metres (estimates, as on the formats page). */
export const BULK_SIZE: Record<keyof typeof BULK_UNITS, Size> = {
  ibc: { length: 1.2, width: 1.0, height: 1.16 },
  totes: { length: 1.2, width: 1.0, height: 1.2 },
  drums: { length: 0.585, width: 0.585, height: 0.88 },
};

/** One pallet place on the container floor: its centre, and its size along and across the container. */
export type Slot = { x: number; z: number; along: number; across: number };

/**
 * Where the pallets stand: lanes along the container, each lane with the pallets turned the same way,
 * choosing the lanes that fit the most. The count is never above the forwarders' figure.
 */
export function floorLayout(containerId: ContainerId, footprint: keyof typeof FOOTPRINTS): Slot[] {
  const box = CONTAINERS.find((c) => c.id === containerId) ?? CONTAINERS[0];
  const p = FOOTPRINTS[footprint];
  const turns = [
    { across: p.length, along: p.width },
    { across: p.width, along: p.length },
  ];
  let best: { across: number; along: number }[] = [];
  let bestCount = 0;
  const tryLanes = (lanes: { across: number; along: number }[], used: number) => {
    const count = lanes.reduce((sum, lane) => sum + Math.floor(box.length / lane.along), 0);
    if (count > bestCount) {
      best = lanes;
      bestCount = count;
    }
    for (const t of turns) if (used + t.across <= box.width) tryLanes([...lanes, t], used + t.across);
  };
  tryLanes([], 0);
  const spare = (box.width - best.reduce((sum, lane) => sum + lane.across, 0)) / (best.length + 1);
  const slots: Slot[] = [];
  let z = 0;
  for (const lane of best) {
    z += spare;
    const n = Math.floor(box.length / lane.along);
    for (let i = 0; i < n; i++) slots.push({ x: (i + 0.5) * lane.along, z: z + lane.across / 2, along: lane.along, across: lane.across });
    z += lane.across;
  }
  slots.sort((a, b) => a.x - b.x || a.z - b.z);
  return slots.slice(0, Math.min(slots.length, box.positions[footprint === "eur" ? "eur" : "std"]));
}
/** Pallets that fit on the floor of a container. */
export const palletPositions = (containerId: ContainerId, footprint: keyof typeof PALLETS) => floorLayout(containerId, footprint).length;

/** A loaded pallet: how the cartons stand on it, its size and its weight. */
export type PalletStack = {
  pack: Pack;
  pallet: { length: number; width: number };
  /** Cartons in a layer: along the pallet length and across it; `turned` when the carton length runs across. */
  cols: number;
  rows: number;
  turned: boolean;
  perLayer: number;
  layers: number;
  maxLayers: number;
  cartons: number;
  bottles: number;
  size: Size;
  kg: number;
  /** The height the layers may reach, and the weight a pallet may have. */
  maxHeight: number;
  maxKg: number;
};

/** Stack cartons of one pack on one pallet, layer by layer, under the height and weight rules. */
export function stackPallet(packId: string, footprint: keyof typeof PALLETS, containerId: ContainerId, tiers: 1 | 2, layers = 0): PalletStack {
  const box = CONTAINERS.find((c) => c.id === containerId) ?? CONTAINERS[0];
  const pack = PACKS.find((p) => p.id === packId) ?? PACKS[0]!;
  const pallet = PALLETS[footprint];
  const c = pack.carton;
  const straight = { cols: Math.floor(pallet.length / c.length), rows: Math.floor(pallet.width / c.width), turned: false };
  const across = { cols: Math.floor(pallet.length / c.width), rows: Math.floor(pallet.width / c.length), turned: true };
  const best = across.cols * across.rows > straight.cols * straight.rows ? across : straight;
  const perLayer = Math.max(1, best.cols * best.rows);
  const cartonKg = pack.perCarton * ((pack.ml / 1000) * OIL_DENSITY + pack.tare) + CARTON_TARE;
  const maxHeight = tiers === 2 ? (box.height - ROOF_ROOM) / 2 : Math.min(MAX_PALLET_HEIGHT, box.height - ROOF_ROOM);
  const byHeight = Math.floor((maxHeight - PALLET_HEIGHT) / c.height);
  const byWeight = Math.floor((MAX_PALLET_KG - PALLET_TARE) / (perLayer * cartonKg));
  const maxLayers = Math.max(1, Math.min(byHeight, byWeight));
  const used = layers > 0 ? Math.min(layers, maxLayers) : maxLayers;
  const cartons = perLayer * used;
  const pl = best.turned ? c.width : c.length;
  const pw = best.turned ? c.length : c.width;
  return {
    pack,
    pallet,
    cols: best.cols,
    rows: best.rows,
    turned: best.turned,
    perLayer,
    layers: used,
    maxLayers,
    cartons,
    bottles: cartons * pack.perCarton,
    size: {
      length: Math.max(pallet.length, best.cols * pl),
      width: Math.max(pallet.width, best.rows * pw),
      height: PALLET_HEIGHT + used * c.height,
    },
    kg: cartons * cartonKg + PALLET_TARE,
    maxHeight,
    maxKg: MAX_PALLET_KG,
  };
}

export type PlanInput = {
  container: ContainerId;
  load: LoadId;
  pallet: "eur" | "std";
  tiers: 1 | 2;
  pack: string;
  /** Layers of cartons on each pallet; 0 for the most that fit. */
  layers: number;
  flexitankLitres: number;
};

export type Plan = {
  /** Pallet positions on the floor, and how many are used on the first and the second level. */
  positions: number;
  level1: number;
  level2: number;
  /** Units loaded: pallets, IBCs, totes, drums or one flexitank. */
  units: number;
  bottles: number;
  litres: number;
  oilKg: number;
  grossKg: number;
  payload: number;
  /** What stops the loading: the floor, the weight, or nothing (flexitank). */
  limit: "floor" | "weight" | "tank";
  /** A flexitank goes in a 20′ only. */
  flexitankInvalid: boolean;
  /** The shapes behind the figures, for the floor plan and the 3D view. */
  box: Size;
  slots: Slot[];
  stack?: PalletStack;
  /** The size of one bulk unit, and of the filled flexitank. */
  unit?: Size;
  tank?: Size;
};

/** The container plan: how much fits, by floor space and by weight. An estimate. */
export function planContainer(input: PlanInput): Plan {
  const box = CONTAINERS.find((c) => c.id === input.container) ?? CONTAINERS[0];
  const inside: Size = { length: box.length, width: box.width, height: box.height };
  if (input.load === "flexitank") {
    const litres = box.flexitank ? input.flexitankLitres : 0;
    const oilKg = litres * OIL_DENSITY;
    const length = box.length - 0.4;
    const width = box.width - 0.2;
    return {
      positions: 0, level1: 0, level2: 0, units: box.flexitank ? 1 : 0, bottles: 0, litres, oilKg, grossKg: oilKg,
      payload: box.payload, limit: "tank", flexitankInvalid: !box.flexitank, box: inside, slots: [],
      tank: box.flexitank ? { length, width, height: Math.min(box.height - 0.3, litres / 1000 / (length * width)) } : undefined,
    };
  }
  const footprint = input.load === "pallets" ? input.pallet : input.load === "drums" ? "drums" : "std";
  const slots = floorLayout(box.id, footprint);
  const positions = slots.length;
  let perPositionKg: number;
  let litresPerPosition: number;
  let unitsPerPosition: number;
  let bottlesPerPosition = 0;
  let stack: PalletStack | undefined;
  let unit: Size | undefined;
  if (input.load === "pallets") {
    stack = stackPallet(input.pack, input.pallet, box.id, input.tiers, input.layers);
    bottlesPerPosition = stack.bottles;
    litresPerPosition = (stack.bottles * stack.pack.ml) / 1000;
    perPositionKg = stack.kg;
    unitsPerPosition = 1;
  } else {
    const u = BULK_UNITS[input.load];
    unit = BULK_SIZE[input.load];
    unitsPerPosition = u.perPosition;
    litresPerPosition = u.litres * u.perPosition;
    perPositionKg = u.perPosition * (u.litres * OIL_DENSITY + u.tare) + (input.load === "drums" ? PALLET_TARE : 0);
  }
  const slotsTotal = positions * input.tiers;
  const byWeight = Math.floor(box.payload / perPositionKg);
  const loaded = Math.min(slotsTotal, byWeight);
  const level1 = Math.min(loaded, positions);
  const level2 = Math.max(0, loaded - positions);
  const litres = loaded * litresPerPosition;
  return {
    positions,
    level1,
    level2,
    units: loaded * unitsPerPosition,
    bottles: loaded * bottlesPerPosition,
    litres,
    oilKg: litres * OIL_DENSITY,
    grossKg: loaded * perPositionKg,
    payload: box.payload,
    limit: byWeight < slotsTotal ? "weight" : "floor",
    flexitankInvalid: false,
    box: inside,
    slots,
    stack,
    unit,
  };
}

// --- Order planner ------------------------------------------------------------------------------------

/**
 * Example durations in weeks, to plan with. Not a promise: OLIVED confirms the dates of each order
 * with the quote. To be checked by OLIVED management.
 */
export const ORDER_OFFERS = ["bulk", "packaged", "privateLabel"] as const;
export type OrderOffer = (typeof ORDER_OFFERS)[number];
export const ORDER_REGIONS = ["europe", "americas", "gulf", "asia", "oceania"] as const;
export type OrderRegion = (typeof ORDER_REGIONS)[number];
export const ORDER_STEPS = ["samples", "approval", "order", "artwork", "production", "shipping", "arrival"] as const;
export type OrderStep = (typeof ORDER_STEPS)[number];
export const STEP_WEEKS: Record<Exclude<OrderStep, "production" | "shipping" | "arrival">, number> = { samples: 2, approval: 1, order: 1, artwork: 3 };
export const PRODUCTION_WEEKS: Record<OrderOffer, number> = { bulk: 1, packaged: 2, privateLabel: 4 };
/** Sea transit from Tunisia, door to port, in weeks: an example to plan with. */
export const TRANSIT_WEEKS: Record<OrderRegion, number> = { europe: 2, americas: 4, gulf: 4, asia: 6, oceania: 7 };
/** The Tunisian harvest runs from October to February (USDA FAS, see TUNISIA.source). Months are 1–12. */
export const HARVEST_MONTHS = [10, 11, 12, 1, 2] as const;

// --- Import duty finder ---------------------------------------------------------------------------------

/**
 * Official tariff tools where a buyer looks up the duty on olive oil. Checked in December 2026;
 * some services refuse automatic checks, so the team should open them once a year.
 */
export const TARIFF_TOOLS = {
  eu: { name: "TARIC (European Commission)", url: "https://ec.europa.eu/taxation_customs/dds2/taric/measures.jsp?Lang=en&Taric=1509200000&Area=TN" },
  euAccess: { name: "Access2Markets (European Commission)", url: "https://trade.ec.europa.eu/access-to-markets/en/results?product=150920&origin=TN&destination={code}" },
  gb: { name: "UK Trade Tariff (GOV.UK)", url: "https://www.trade-tariff.service.gov.uk/commodities/1509200000" },
  ch: { name: "Tares (Swiss customs)", url: "https://www.tares.admin.ch/" },
  ru: { name: "EAEU Common Customs Tariff", url: "https://eec.eaeunion.org/comission/department/catr/ett/" },
  us: { name: "Harmonized Tariff Schedule (USITC)", url: "https://hts.usitc.gov/search?query=1509.20" },
  ca: { name: "Customs Tariff (CBSA)", url: "https://www.cbsa-asfc.gc.ca/trade-commerce/tariff-tarif/menu-eng.html" },
  jp: { name: "Japan's Tariff Schedule (Japan Customs)", url: "https://www.customs.go.jp/english/tariff/" },
  kr: { name: "UNI-PASS (Korea Customs Service)", url: "https://unipass.customs.go.kr/" },
  au: { name: "Working Tariff, Schedule 3 (ABF)", url: "https://www.abf.gov.au/importing-exporting-and-manufacturing/tariff-classification/current-tariff/schedule-3" },
  macmap: { name: "Market Access Map (ITC)", url: "https://www.macmap.org/" },
  wto: { name: "Tariff & Trade Data (WTO)", url: "https://ttd.wto.org/" },
} as const;
export type TariffToolId = keyof typeof TARIFF_TOOLS;

/** The tariff tool of each market; markets without their own official tool use Market Access Map. */
export function tariffToolsOf(code: string, region: string): TariffToolId[] {
  const own: Partial<Record<string, TariffToolId[]>> = {
    GB: ["gb"], CH: ["ch"], RU: ["ru"], US: ["us"], CA: ["ca"], JP: ["jp"], KR: ["kr"], AU: ["au"],
  };
  if (own[code]) return own[code];
  if (["FR", "DE", "ES", "IT", "PT", "NL", "BE", "AT"].includes(code)) return ["eu", "euAccess"];
  return region === "gulf" || ["TR", "BR", "TW"].includes(code) ? ["macmap", "wto"] : ["macmap"];
}
export const tariffUrl = (id: TariffToolId, code: string) => TARIFF_TOOLS[id].url.replace("{code}", code);

// --- Tunisian olive oil ---------------------------------------------------------------------------------

/**
 * Tunisia in figures, from the USDA Foreign Agricultural Service report "Tunisia: Oilseeds and
 * Products Annual" (TS2026-0002, 4 March 2026). Marketing years run from November to October.
 * 2025/26 is the post estimate, 2026/27 the forecast. Update it each spring with the new report.
 */
export const TUNISIA = {
  source: {
    name: "USDA FAS · Tunisia: Oilseeds and Products Annual (TS2026-0002, 4 March 2026)",
    url: "https://apps.fas.usda.gov/newgainapi/api/Report/DownloadReportByFileName?fileName=Oilseeds+and+Products+Annual_Tunis_Tunisia_TS2026-0002.pdf",
  },
  areaHa: 2_100_000,
  trees: 100_800_000,
  mills: 930,
  bottledShare: 13,
  irrigatedHa: 130_000,
  irrigatedGoalHa: 170_000,
  productionGoal: 300_000,
  goalYear: 2035,
  agingShare: 20,
  years: [
    { season: "2024/25", production: 340_000, exports: 287_000, forecast: false },
    { season: "2025/26", production: 470_000, exports: 400_000, forecast: false },
    { season: "2026/27", production: 250_000, exports: 240_000, forecast: true },
  ],
  markets: [
    { key: "europe", share: 60 },
    { key: "us", share: 28 },
  ],
} as const;

/** Spain's 2025/26 production: final estimate of the Spanish Ministry of Agriculture (MAPA), 13 April 2026. */
export const SPAIN = {
  production: 1_290_000,
  source: {
    name: "MAPA · Producción de aceite de oliva (13 April 2026)",
    url: "https://www.mapa.gob.es/dam/mapa/contenido/prensa/notas-de-prensa/documentos/documentos-2026/26-04-13-producci-n-aceite-de-oliva-hasta-marzo.pdf",
  },
} as const;

/** The IOC World Olive Catalogue pages behind the variety comparison. */
export const VARIETY_SOURCES = [
  { name: "IOC World Olive Catalogue · Chemlali Sfax", url: "https://worldolivecatalogue.internationaloliveoil.org/en/variety/tunisia/chemlali-sfax" },
  { name: "IOC World Olive Catalogue · Chétoui", url: "https://worldolivecatalogue.internationaloliveoil.org/en/variety/tunisia/chetoui" },
  { name: "IOC World Olive Catalogue · Picual", url: "https://worldolivecatalogue.internationaloliveoil.org/en/variety/spain/picual" },
] as const;

// --- Certificate of analysis reader -----------------------------------------------------------------------

/**
 * The lines of a typical certificate, with the extra virgin limit of the IOC trade standard
 * (COI/T.15/NC No 3/Rev. 22) and an example value. The example values are for learning only:
 * they are not the result of an OLIVED lot.
 */
export const CERTIFICATE_LINES = [
  { key: "acidity", unit: "%", example: "0.32", limit: "≤ 0.80" },
  { key: "peroxide", unit: "meq O₂/kg", example: "8.4", limit: "≤ 20.0" },
  { key: "k232", unit: "", example: "1.86", limit: "≤ 2.50" },
  { key: "k268", unit: "", example: "0.14", limit: "≤ 0.22" },
  { key: "deltaK", unit: "", example: "0.002", limit: "≤ 0.01" },
  { key: "ethylEsters", unit: "mg/kg", example: "9", limit: "≤ 35" },
  { key: "waxes", unit: "mg/kg", example: "62", limit: "≤ 150" },
  { key: "oleic", unit: "%", example: "66.1", limit: "55.00 – 85.00" },
  { key: "linolenic", unit: "%", example: "0.62", limit: "≤ 1.00" },
  { key: "defects", unit: "", example: "0.0", limit: "= 0" },
  { key: "fruity", unit: "", example: "3.6", limit: "> 0" },
] as const;
export type CertificateLine = (typeof CERTIFICATE_LINES)[number]["key"];
/** The parts of the certificate around the results. */
export const CERTIFICATE_PARTS = ["lab", "lot", "dates", "method", "verdict"] as const;
