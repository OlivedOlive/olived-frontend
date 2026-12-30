export type Role = "CLIENT_MEMBER" | "CLIENT_ADMIN" | "OLIVED_REVIEWER" | "OLIVED_ADMIN" | "OLIVED_DIRECTOR";
export type DesignStatus = "DRAFT" | "SUBMITTED" | "CHANGES_REQUESTED" | "APPROVED";

export type BusinessType = "IMPORTER" | "DISTRIBUTOR" | "RETAILER" | "BRAND_OWNER" | "FOOD_SERVICE" | "OTHER";

export const BUSINESS_TYPE_LABEL: Record<BusinessType, string> = {
  IMPORTER: "Importer",
  DISTRIBUTOR: "Distributor / wholesaler",
  RETAILER: "Retailer / supermarket",
  BRAND_OWNER: "Brand owner",
  FOOD_SERVICE: "Restaurant / food service",
  OTHER: "Other",
};

export type StudioUser = { id: string; email: string; name: string; username: string | null; avatarUrl: string | null };

/** The company of the logged-in user, with the business details its admin keeps up to date. */
export type Company = {
  id: string;
  name: string;
  legalName: string | null;
  businessType: BusinessType | null;
  taxId: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  country: string | null;
  phone: string | null;
  website: string | null;
};

export type Me = {
  user: StudioUser;
  organization: Company;
  role: Role;
  /** Studio pages and sections of the admin dashboard the director closed; always empty for the director. */
  closed: string[];
};

export type Template = {
  id: string;
  kind: string;
  name: string;
  widthMm: string;
  heightMm: string;
  zones?: { format?: string; caseCount?: number | null; geometry?: string };
};

export type Variant = { id: string; name: string; sku: string; volumeMl: number; templates: Template[] };
export type Product = { id: string; slug: string; name: string; description: string | null; variants: Variant[] };
export type Market = {
  id: string;
  code: string;
  name: string;
  languages: string[];
  /** The market's label template text, from its published rules. */
  copy?: Record<string, string>;
  /** Not verified yet: wording to confirm before use. */
  draft?: boolean;
};

export type DesignContent = {
  fields: Record<string, string>;
  colors: { primary: string; secondary: string };
  artwork?: Artwork;
};

export type PackagePart = "unit" | "retail" | "case";
export type PanelFace = "front" | "back" | "left" | "right" | "top" | "bottom";
export type Panel = { text: string; x: number; y: number; size: number };
/** One file of a label designed elsewhere. `src` is the picture shown; `original` the file to print, when it is another. */
export type ReadyFile = {
  place: "wrap" | "front" | "back";
  name: string;
  src: string;
  original?: string;
  widthPx: number;
  heightPx: number;
  /** The finished label, after cutting. */
  widthMm: number;
  heightMm: number;
  bleedMm: number;
  /** A PDF or SVG: texts and lines have no resolution. */
  vector: boolean;
};
/** An uploaded label: its files, the words read on it, and the items the client says are there. */
export type ReadyLabel = { files: ReadyFile[]; text: string; read: "file" | "ocr" | "none"; confirmed: string[] };
export type Artwork = {
  font: "serif" | "sans" | "mono";
  logo?: string;
  logoPlacement?: { x: number; y: number; size: number };
  labelFit?: { offset: number; height: number };
  panels: Partial<Record<PackagePart, Partial<Record<PanelFace, Panel>>>>;
  /** The client's own arrangement of the unit label (see layout.ts). Without it, the market template's. */
  layout?: { unit?: import("./layout").Layout };
  /** Set when the label was designed elsewhere and uploaded; the layout then holds its picture. */
  ready?: ReadyLabel;
  /** The shipping carton (see carton.ts). */
  carton?: Carton;
};

export type CartonSign = "up" | "fragile" | "dry" | "heat" | "stack" | "recycle";
/** The shipping carton of a design: how the bottles stand in it and what is printed on it. */
export type Carton = {
  cols: number;
  rows: number;
  /** Outside size in millimetres; without it, worked out from the bottles. */
  size?: { length: number; width: number; height: number };
  board: "kraft" | "white" | "brand";
  ink: string;
  logo?: string;
  title: string;
  subtitle: string;
  note: string;
  gtin: string;
  lot: string;
  bestBefore: string;
  netKg?: number;
  grossKg?: number;
  signs: CartonSign[];
  stack?: number;
};

/** A check message as an id and its values, so the Studio can show it in the reader's language. */
export type CheckSay = { id: string; values?: Record<string, string | number> };
export type Issue = { field: string; message: string; severity?: "warning"; say?: CheckSay };
export type CheckResult = {
  label: string;
  status: "pass" | "error" | "warning" | "unverified";
  message: string;
  field?: string;
  say?: CheckSay;
  /** The check is named after this field (or is a layout check: "fold", "margin"). */
  labelKey?: string;
  /** "notPlaced": the field has its text but no block on the label. "textSize": blocks too small. */
  code?: "notPlaced" | "textSize" | "readyMissing" | "readyConfirmed";
  /** For "textSize": the point size each field's block needs in its typeface. */
  sizes?: Record<string, number>;
};
export type RequiredField = { key: string; label: string };

type TemplateWithProduct = Template & { variant: Variant & { product: Product } };

export type DesignSummary = {
  id: string;
  name: string;
  status: DesignStatus;
  updatedAt: string;
  market: Market;
  template: TemplateWithProduct;
};

export type DesignDetail = DesignSummary & {
  market: Market & { ruleSets: { rules: { requiredFields: RequiredField[]; checks?: { kind: string; mm?: number; field?: string }[]; referenceOnly?: boolean; source?: string | null; copy?: Record<string, string>; draft?: boolean } }[] };
  versions: {
    id: string;
    number: number;
    content: DesignContent;
    validationResults: { passed: boolean; issues: Issue[] }[];
    approvals: { decision: "APPROVED" | "CHANGES_REQUESTED"; comment: string | null }[];
  }[];
};

export type ReviewDesign = DesignDetail & { organization: { name: string } };

/** One saved version in a design's history. */
export type VersionEntry = {
  id: string;
  number: number;
  content: DesignContent;
  createdAt: string;
  createdBy: { name: string };
  validationResults: { passed: boolean }[];
  approvals: { decision: "APPROVED" | "CHANGES_REQUESTED"; comment: string | null; createdAt: string }[];
};

/** A read-only link to a design. */
export type DesignShare = {
  id: string;
  token: string;
  expiresAt: string;
  views: number;
  lastViewAt: string | null;
  createdAt: string;
  createdBy: { name: string };
};

/** What a share link shows to someone without an account. */
export type SharedDesign = {
  share: { expiresAt: string };
  design: {
    name: string;
    status: DesignStatus;
    company: string;
    market: { code: string; name: string };
    template: TemplateWithProduct;
    version: { number: number; createdAt: string; content: DesignContent } | null;
  };
};

export type OrderStatus = "RECEIVED" | "CONFIRMED" | "CANCELLED";

/** An order request for an approved design. */
/** A paper of an order, added by the OLIVED team. */
export type OrderPaper = { id: string; name: string; sizeBytes: number; createdAt: string };

export type DesignOrder = {
  id: string;
  quantity: number;
  country: string;
  city: string;
  address: string;
  incoterm: string;
  wantedBy: string | null;
  notes: string | null;
  status: OrderStatus;
  staffNote: string | null;
  createdAt: string;
  design: {
    id: string;
    name: string;
    status: DesignStatus;
    market: { code: string; name: string };
    template: { name: string; kind: string; variant: { name: string; volumeMl: number; product: { name: string } } };
  };
  version: { number: number };
  createdBy: { name: string; email: string };
  documents: OrderPaper[];
  track: Track | null;
  organization?: { name: string; country: string | null };
};

/** The steps of an order, in order (olived-backend: tracking.ts). A sample is only prepared, sent and received. */
export const TRACK_STEPS = ["CONFIRMED", "PRODUCTION", "LAB", "SHIPPED", "DELIVERED"] as const;
export const SAMPLE_STEPS = ["CONFIRMED", "SHIPPED", "DELIVERED"] as const;
export type TrackStep = (typeof TRACK_STEPS)[number];

/** How far an order is: `at` holds the day of each step reached. */
export type Track = {
  step: TrackStep | null;
  at: Partial<Record<TrackStep, string>>;
  container: string;
  eta: string | null;
  note: string | null;
  documents: OrderPaper[];
};

type RequestBase = {
  id: string;
  reference: string;
  receivedAt: string;
  interests: unknown;
  volume: string;
  oilCategory: string;
  format: string;
  /** For samples only, not for an order. */
  sample: boolean;
  track: Track | null;
};
/** What a website request says, taken apart: the lines of an order, the other answers and the own words. */
export type RequestParts = {
  volume: string;
  oilCategory: string;
  organicPreference: string;
  format: string;
  targetSpec: string;
  items: { product: string; format: string; size: string; quantity: number | null; unit: string }[];
  facts: { key: string; label: string; value: string }[];
  words: string;
};
/** A request sent from the website, as its buyer sees it: the lines of an ORZETA order, the other answers and the own words apart. */
export type MyRequest = RequestBase & RequestParts & {
  state: "RECEIVED" | "ANSWERED" | "ORDER" | "CLOSED";
};
/** The same request, as the OLIVED team sees it. */
export type AdminRequest = RequestBase & RequestParts & { fullName: string; company: string; email: string; country: string; status: string; account: boolean };

export const INCOTERMS = ["EXW", "FCA", "FOB", "CFR", "CIF", "DAP", "DDP"] as const;
