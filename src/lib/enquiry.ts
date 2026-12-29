import { apiUrl } from "./site";
import { currentVisit } from "./visit";

export type EnquirySource = "home" | "contact" | "bulk" | "harvest" | "newsletter" | "fair" | "call" | "tender";
export type Interest = "bulk" | "packaged" | "privateLabel" | "distributor" | "sample" | "general";
/** The one interest of each buyer-lead form (harvest report, newsletter, trade fair meeting, call, tender). */
export type LeadInterest = "harvestReport" | "newsletter" | "meeting" | "call" | "tender";

export type DetailKey =
  | "subject" | "products" | "destination" | "port" | "incoterm" | "requiredBy" | "formats" | "businessType"
  | "capacity" | "artwork" | "territory" | "channels" | "experience" | "companySite" | "purpose" | "futureVolume"
  | "fair" | "meetingDay" | "consent" | "callDay" | "callTime" | "callVia" | "callTopic"
  | "tenderRef" | "offerBy" | "certificates" | "order" | "rhythm" | "use" | "brand" | "address" | "outlets" | "about";
export const DETAIL_MAX = 300;

export interface EnquiryPayload {
  source: EnquirySource;
  fullName: string;
  company: string;
  email: string;
  phone?: string;
  country: string;
  interests?: (Interest | LeadInterest)[];
  volume?: string;
  oilCategory?: string;
  organicPreference?: string;
  format?: string;
  targetSpec?: string;
  message?: string;
  /** The category's own questions; names and limits as in olived-backend enquiry-details.ts. */
  details?: Partial<Record<DetailKey, string>>;
  /** The receipt of a file sent just before (uploadFile). */
  artworkToken?: string;
  /** One id per request: sent twice, it is saved once. */
  requestId?: string;
  website?: string;
  /** Milliseconds between the form appearing and being sent; tells a person from a bot. */
  fillMs?: number;
}

export type FieldErrors = Partial<Record<keyof EnquiryPayload | "artwork" | "form" | "order", string>>;

export type SubmitResult =
  | { ok: true; mailed: boolean; reference?: string; confirmed?: boolean }
  | { ok: false; fields: FieldErrors; rateLimited: boolean };

export async function submitEnquiry(payload: EnquiryPayload): Promise<SubmitResult> {
  let res: Response;
  try {
    res = await fetch(`${apiUrl}/api/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // The page the request is sent from, and where the visit began.
      body: JSON.stringify({ ...payload, ...currentVisit() }),
    });
  } catch {
    return { ok: false, fields: {}, rateLimited: false };
  }

  let data: { success?: boolean; mailed?: boolean; reference?: string; confirmed?: boolean; fields?: FieldErrors } = {};
  try {
    data = await res.json();
  } catch {
    // Non-JSON response (proxy error page, etc.)
  }

  if (res.ok && data.success) {
    return { ok: true, mailed: Boolean(data.mailed), reference: data.reference, confirmed: Boolean(data.confirmed) };
  }
  return { ok: false, fields: data.fields ?? {}, rateLimited: res.status === 429 };
}

/** The artwork a buyer may attach; the backend checks the type again from the file's own bytes. */
export const ARTWORK_TYPES = ["application/pdf", "image/png", "image/jpeg"];
const ARTWORK_MAX_BYTES = 10 * 1024 * 1024;
export const isArtwork = (file: File) => ARTWORK_TYPES.includes(file.type) && file.size > 0 && file.size <= ARTWORK_MAX_BYTES;

/** A tender may also come as Word or Excel. The type is read from the name: a browser without Office does not know it. */
const SPEC_TYPES: Record<string, string> = {
  pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};
export const SPEC_ACCEPT = Object.keys(SPEC_TYPES).map((ext) => `.${ext}`).join(",");
/** The type of a specification file, or nothing when it cannot be sent. */
export const specType = (file: File) => (file.size > 0 && file.size <= ARTWORK_MAX_BYTES ? SPEC_TYPES[file.name.split(".").pop()!.toLowerCase()] : undefined);

export type UploadResult = { ok: true; token: string } | { ok: false; reason: "file" | "rateLimit" | "network" };

/** Sends a file (label artwork, a specification) ahead of the enquiry that names it. */
export async function uploadFile(file: File, type = file.type): Promise<UploadResult> {
  try {
    const res = await fetch(`${apiUrl}/api/enquiries/artwork`, {
      method: "POST",
      headers: { "Content-Type": type, "X-File-Name": encodeURIComponent(file.name.slice(-120)) },
      body: file,
    });
    if (res.status === 429) return { ok: false, reason: "rateLimit" };
    if (res.status === 413 || res.status === 415 || res.status === 422) return { ok: false, reason: "file" };
    const data: { success?: boolean; token?: string } = await res.json();
    return res.ok && data.success && data.token ? { ok: true, token: data.token } : { ok: false, reason: "network" };
  } catch {
    return { ok: false, reason: "network" };
  }
}

/** Absent on pages served over plain HTTP; the backend then treats every send as a new request. */
export const newRequestId = () => (typeof crypto.randomUUID === "function" ? crypto.randomUUID() : undefined);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Same limits as olived-backend/src/enquiry-schema.ts. */
const MAX_LENGTH = {
  fullName: 120,
  company: 160,
  email: 254,
  phone: 40,
  country: 120,
  volume: 80,
  targetSpec: 300,
  message: 5000,
} as const;

export type ValidationMessages = Record<
  | "fullName"
  | "company"
  | "email"
  | "country"
  | "interests"
  | "message"
  | "tooLong",
  string
>;

/** Mirrors the backend rules so most mistakes are caught before a round trip. Messages come from the dictionary. */
export function validateEnquiry(p: EnquiryPayload, m: ValidationMessages): FieldErrors {
  const errors: FieldErrors = {};
  if (!p.fullName) errors.fullName = m.fullName;
  if (!p.company) errors.company = m.company;
  if (!p.email || !EMAIL_RE.test(p.email)) errors.email = m.email;
  if (!p.country) errors.country = m.country;

  if (!p.interests?.length) errors.interests = m.interests;
  // A question without its text cannot be answered.
  if (p.interests?.length === 1 && p.interests[0] === "general" && !p.message) errors.message = m.message;

  for (const [field, max] of Object.entries(MAX_LENGTH) as [keyof typeof MAX_LENGTH, number][]) {
    if ((p[field]?.length ?? 0) > max) errors[field] = m.tooLong;
  }
  return errors;
}
