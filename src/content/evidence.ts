/**
 * The evidence behind OLIVED's claims, and the document library. Each body is filed under what it
 * does (recognition, control, certification, testing, registration): they are not equivalent and
 * are never shown as one list.
 *
 * `record` holds only what OLIVED management has confirmed from the document itself. `null` means
 * "not confirmed yet": the page then says the detail is available on request, never a guess. To
 * publish a certificate, fill its record, put the file in public/downloads and set its status.
 */
import type { StaticImageData } from "next/image";
import certEuOrganic from "@/assets/images/cert-eu-organic.jpg";
import certUsdaOrganic from "@/assets/images/cert-usda-organic.jpg";
import iocLogo from "@/assets/images/certs/ioc-logo.png";
import onhLogo from "@/assets/images/certs/onh-logo.png";
import sgsLogo from "@/assets/images/certs/sgs-logo.svg";
import ttsLogo from "@/assets/images/certs/tts-logo.png";
import { certifications, grades, laboratories, type CertificationId } from "./catalog";
import { commercial } from "./commercial";

/** What a buyer can do with a document. "expired" only when the date on the document has passed. */
export type DocumentStatus = "download" | "request" | "authorisation" | "review" | "expired";

export type EvidenceRecord = {
  entity: string | null;
  facility: string | null;
  reference: string | null;
  /** ISO dates, as printed on the document. */
  issued: string | null;
  expires: string | null;
  /** The issuer's page where this exact document can be checked. */
  verifyUrl: string | null;
  /** The file in public/downloads, once its publication is approved. */
  file: string | null;
};
const unconfirmed: EvidenceRecord = { entity: null, facility: null, reference: null, issued: null, expires: null, verifyUrl: null, file: null };

export type EvidenceGroup = "recognition" | "control" | "certification" | "testing" | "registration";
export type Evidence = {
  id: CertificationId | (typeof laboratories)[number]["id"];
  group: EvidenceGroup;
  name: string;
  logo?: StaticImageData;
  /** The organisation's own website. */
  url: string | null;
  status: DocumentStatus;
  record: EvidenceRecord;
};

const body = (id: CertificationId) => certifications.find((c) => c.id === id)!;
const lab = (id: (typeof laboratories)[number]["id"]) => laboratories.find((l) => l.id === id)!;

export const evidence: Evidence[] = [
  { ...body("ioc"), group: "recognition", logo: iocLogo, status: "request", record: unconfirmed },
  { ...body("onh"), group: "control", logo: onhLogo, status: "request", record: unconfirmed },
  { ...body("euOrganic"), group: "certification", logo: certEuOrganic, status: "request", record: unconfirmed },
  { ...body("usdaOrganic"), group: "certification", logo: certUsdaOrganic, status: "request", record: unconfirmed },
  { ...lab("sgs"), group: "testing", logo: sgsLogo, status: "request", record: unconfirmed },
  { ...lab("olea"), group: "testing", status: "request", record: unconfirmed },
  { ...lab("tts"), group: "testing", logo: ttsLogo, status: "request", record: unconfirmed },
  // The agency does not allow its logo to be used by registered firms; registration details are confidential.
  { ...body("fda"), group: "registration", status: "authorisation", record: unconfirmed },
];
export const evidenceGroups: EvidenceGroup[] = ["recognition", "control", "certification", "testing", "registration"];

/** Keys of copy.qualityDocuments.items. */
export type DocumentKey = "specSheet" | "coa" | "organicCert" | "dossier" | "fdaRegistration" | "originCert" | "shippingDocs" | "destinationDocs";
export type DocumentCategory = "technical" | "export";
export type LibraryDocument = {
  key: DocumentKey;
  category: DocumentCategory;
  status: DocumentStatus;
  /** One file per grade, in the reader's language. */
  files?: (locale: string) => { grade: (typeof grades)[number]["key"]; href: string }[];
};

/** The one document library: /quality/documents shows it whole, the other pages pick from it. */
export const library: LibraryDocument[] = [
  { key: "specSheet", category: "technical", status: "download", files: (locale) => grades.map((g) => ({ grade: g.key, href: commercial.specSheetHref(locale, g.slug) })) },
  { key: "coa", category: "technical", status: "request" },
  { key: "organicCert", category: "technical", status: "request" },
  { key: "dossier", category: "technical", status: "request" },
  { key: "fdaRegistration", category: "technical", status: "authorisation" },
  { key: "originCert", category: "export", status: "request" },
  { key: "shippingDocs", category: "export", status: "request" },
  { key: "destinationDocs", category: "export", status: "request" },
];
export const documentsIn = (category: DocumentCategory) => library.filter((d) => d.category === category);
/** Where a category opens in the library. */
export const libraryHref = (category: DocumentCategory) => `/quality/documents#${category}`;
