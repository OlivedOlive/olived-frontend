export type Role = "CLIENT_MEMBER" | "CLIENT_ADMIN" | "OLIVED_REVIEWER" | "OLIVED_ADMIN";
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
export type Artwork = {
  font: "serif" | "sans" | "mono";
  logo?: string;
  logoPlacement?: { x: number; y: number; size: number };
  labelFit?: { offset: number; height: number };
  panels: Partial<Record<PackagePart, Partial<Record<PanelFace, Panel>>>>;
  /** The client's own arrangement of the unit label (see layout.ts). Without it, the market template's. */
  layout?: { unit?: import("./layout").Layout };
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
  code?: "notPlaced" | "textSize";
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
