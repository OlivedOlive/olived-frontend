/**
 * The evidence behind OLIVED's claims, and the document library. Each body is filed under what it
 * does (food safety, certification, recognition, control, testing): they are not equivalent and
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
import sealBio from "@/assets/images/certs/seal-bio.webp";
import sealEuOrganic from "@/assets/images/certs/seal-eu-organic.webp";
import sealHalal from "@/assets/images/certs/seal-halal.webp";
import sealIoc from "@/assets/images/certs/seal-ioc.webp";
import sealIso22000 from "@/assets/images/certs/seal-iso22000.webp";
import sealOnh from "@/assets/images/certs/seal-onh.webp";
import sealSgs from "@/assets/images/certs/seal-sgs.webp";
import sealTts from "@/assets/images/certs/seal-tts.webp";
import sealUsdaOrganic from "@/assets/images/certs/seal-usda-organic.webp";
import sgsLogo from "@/assets/images/certs/sgs-logo.svg";
import ttsLogo from "@/assets/images/certs/tts-logo.png";
import { certifications, laboratories, type CertificationId } from "./catalog";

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

export type EvidenceGroup = "foodSafety" | "certification" | "halal" | "recognition" | "control" | "testing";
export type Evidence = {
  id: CertificationId | (typeof laboratories)[number]["id"];
  group: EvidenceGroup;
  name: string;
  logo?: StaticImageData;
  /** The round mark, as in the catalogue: the certification wall on the quality pages. */
  seal?: StaticImageData;
  /** The organisation's own website. */
  url: string | null;
  status: DocumentStatus;
  record: EvidenceRecord;
};

const body = (id: CertificationId) => certifications.find((c) => c.id === id)!;
const lab = (id: (typeof laboratories)[number]["id"]) => laboratories.find((l) => l.id === id)!;

/** In the order of the catalogue: the certifications, then the laboratories that verify the oil. */
export const evidence: Evidence[] = [
  { ...body("iso22000"), group: "foodSafety", logo: sealIso22000, seal: sealIso22000, status: "request", record: unconfirmed },
  { ...body("euOrganic"), group: "certification", logo: certEuOrganic, seal: sealEuOrganic, status: "request", record: unconfirmed },
  { ...body("usdaOrganic"), group: "certification", logo: certUsdaOrganic, seal: sealUsdaOrganic, status: "request", record: unconfirmed },
  { ...body("ioc"), group: "recognition", logo: iocLogo, seal: sealIoc, status: "request", record: unconfirmed },
  { ...body("bio"), group: "certification", logo: sealBio, seal: sealBio, status: "request", record: unconfirmed },
  { ...body("halal"), group: "halal", logo: sealHalal, seal: sealHalal, status: "request", record: unconfirmed },
  { ...body("onh"), group: "control", logo: onhLogo, seal: sealOnh, status: "request", record: unconfirmed },
  { ...lab("sgs"), group: "testing", logo: sgsLogo, seal: sealSgs, status: "request", record: unconfirmed },
  { ...lab("olea"), group: "testing", status: "request", record: unconfirmed },
  { ...lab("tts"), group: "testing", logo: ttsLogo, seal: sealTts, status: "request", record: unconfirmed },
];
export const evidenceGroups: EvidenceGroup[] = ["foodSafety", "certification", "halal", "recognition", "control", "testing"];
/** The certification wall: certifications first, then the bodies that verify every lot (ONH, SGS, TTS). */
export const seals = evidence.filter((e) => e.seal && e.group !== "control" && e.group !== "testing");
export const verifiers = evidence.filter((e) => e.seal && (e.group === "control" || e.group === "testing"));

/** Keys of copy.qualityDocuments.items. */
export type DocumentKey = "specSheet" | "coa" | "organicCert" | "dossier" | "originCert" | "shippingDocs" | "destinationDocs";
export type DocumentCategory = "technical" | "export";
export type LibraryDocument = {
  key: DocumentKey;
  category: DocumentCategory;
  status: DocumentStatus;
};

/** The one document library: /quality/documents shows it whole, the other pages pick from it. */
export const library: LibraryDocument[] = [
  { key: "specSheet", category: "technical", status: "request" },
  { key: "coa", category: "technical", status: "request" },
  { key: "organicCert", category: "technical", status: "request" },
  { key: "dossier", category: "technical", status: "request" },
  { key: "originCert", category: "export", status: "request" },
  { key: "shippingDocs", category: "export", status: "request" },
  { key: "destinationDocs", category: "export", status: "request" },
];
export const documentsIn = (category: DocumentCategory) => library.filter((d) => d.category === category);
/** Where a category opens in the library. */
export const libraryHref = (category: DocumentCategory) => `/quality/documents#${category}`;
