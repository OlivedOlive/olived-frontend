"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { DateField } from "@/components/DateField";
import { RequestCard } from "./RequestCard";
import { CopyButton } from "@/components/CopyButton";
import { ArrowRight } from "@/components/icons";
import type { SiteCopy } from "@/content/copy";
import { localeLabel } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import {
  ARTWORK_TYPES,
  DETAIL_MAX,
  isArtwork,
  newRequestId,
  submitEnquiry,
  uploadFile,
  validateEnquiry,
  type DetailKey,
  type EnquiryPayload,
  type EnquirySource,
  type FieldErrors,
  type Interest,
} from "@/lib/enquiry";
import { clearDraft, useFormDraft, writeDraft, type FormValues } from "@/lib/form-draft";
import { useSubmitType } from "@/lib/use-ready";

import { bulkProduct, GRADES, labelProduct } from "./order-kinds";
import { lineAnswer, lineShown, missingIn, OrderLines, orderTotal, packLine, unpackLine, type OrderChoices } from "./OrderLines";

type FormText = Dictionary["form"];
type QuoteText = SiteCopy["quote"];
type Choice = { value: string; label: string };

// Values go to the sales team in English, whatever language the buyer uses; only labels are translated.
const FORMATS = ["Carton Totes", "Food-Grade Drums", "IBC 1000L", "Flexitank", "Road Tanker", "Bulk Shipment", "Not sure yet"] as const;
const INCOTERMS = ["EXW", "FCA", "FOB", "CFR", "CIF", "DAP"];
const UNITS = ["MT", "Litres", "Containers"] as const;
const ORDER_UNITS = ["pieces", "cases", "pallets"] as const;
const BUSINESS_TYPES = ["Retailer", "Importer", "Wholesaler", "Foodservice", "Online", "Other"] as const;
const MATERIALS = [
  ["Glass", "glass"],
  ["PET", "pet"],
  ["Tin", "tin"],
] as const;
/** The four ways to start a private label; "have" is the one that takes a file. */
const ARTWORK = [
  ["I already have artwork", "have"],
  ["I need design assistance", "help"],
  ["I want to use OLIVED Studio", "studio"],
  ["I want a quotation before preparing artwork", "quote"],
] as const;
const HAVE_ARTWORK = ARTWORK[0][0];
/** The answers of the lists below, with their words in copy.quote.ask. */
const RHYTHMS = [["One order", "once"], ["Several deliveries a year", "regular"], ["Annual contract", "contract"]] as const;
const USES = [["Bottling", "bottling"], ["Resale in bulk", "resale"], ["Food production", "food"], ["Foodservice", "foodservice"], ["Cosmetics", "cosmetics"]] as const;
const PURPOSES = [["Tasting", "tasting"], ["Laboratory analysis", "analysis"], ["To show a customer", "customer"], ["To check the packaging", "packaging"]] as const;
const SUBJECTS = [["Prices and quotation", "prices"], ["Documents and certificates", "documents"], ["An order in progress", "order"], ["A visit or a meeting", "visit"]] as const;
/** Where the lines of each kind of request are kept while the buyer writes: one kind never fills another. */
const LINES = { bulk: "bulkOrder", packaged: "order", privateLabel: "labelOrder", sample: "sampleOrder" } as const;
type LineKind = keyof typeof LINES;
const hasLines = (type: Interest | null): type is LineKind => type !== null && type in LINES;
const TYPES: Interest[] = ["bulk", "packaged", "distributor", "privateLabel", "sample", "general"];

type FieldDef = {
  name: string;
  label: string;
  full?: boolean;
  required?: boolean;
  placeholder?: string;
  max?: number;
} & (
  | { kind: "text"; input?: "email" | "tel" | "url"; autoComplete?: string }
  | { kind: "month" | "textarea" | "file" }
  | { kind: "select" | "checks"; choices: Choice[] }
  | { kind: "order" }
);

type Status = { kind: "edit" } | { kind: "review" } | { kind: "sending" } | { kind: "sent"; reference?: string; confirmed: boolean; email: string; mailed: boolean };

const noSubscribe = () => () => {};
const msSince = (start: number) => Date.now() - start;

/**
 * The site's enquiry form. The buyer says what they need (one of the six categories), answers only
 * the questions of that category, gives their details, checks the summary and sends. What the buyer
 * already chose on another page arrives in the address (?interest, grade, format, product, size,
 * destination, artwork, topic) or from the same page (PrefillLink). Answers stay when the category changes, after a
 * failed sending and when the page changes language. The buyer sees a confirmation and their
 * reference only once the backend has accepted the enquiry.
 */
export function QuoteForm({
  source,
  defaultType,
  only,
  defaultTopic,
  t,
  q,
  b,
  categories,
  response,
  products,
  sizes,
  samples,
}: {
  source: EnquirySource;
  defaultType?: Interest;
  /** A page that takes one kind of enquiry (the bulk page): the form asks no category. */
  only?: Interest;
  /** The subject a page writes for the buyer, unless the address brings one. */
  defaultTopic?: string;
  t: FormText;
  q: QuoteText;
  b: SiteCopy["business"]["form"];
  categories: Record<Interest, string>;
  /** What the team commits to about answering (common.response). */
  response: string;
  products: Choice[];
  /** The sizes of each ORZETA format, by the format's English name. */
  sizes: Record<string, string[]>;
  samples: Choice[];
}) {
  const submitType = useSubmitType();
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  // The address and the page's own links choose for the buyer until they choose themselves.
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => "");
  const linked = new URLSearchParams(search);
  const { values, file } = useFormDraft(search);
  const language = usePathname().split("/")[1];
  // What a guide, a tool or a link of the site brings is a card above the questions, until the buyer removes it.
  const attached = String(values.attached ?? "");
  const linkTopic = values.noCard ? undefined : linked.get("topic")?.slice(0, 200);
  const hasCard = Boolean(linkTopic || attached);
  const topic = linkTopic ?? (values.noCard ? undefined : defaultTopic?.slice(0, 200));
  const type = only ?? TYPES.find((v) => v === linked.get("interest")) ?? defaultType ?? null;
  const product = linked.get("product");
  const orzetaFormat = Object.keys(sizes).find((f) => f === linked.get("format")) ?? "";
  const prefill: FormValues = {
    organicPreference: linked.get("grade") ?? "",
    format: linked.get("format") ?? "",
    artwork: ARTWORK.find(([, key]) => key === linked.get("artwork"))?.[0],
    destination: linked.get("destination")?.slice(0, 120),
    products: product ? [product] : undefined,
    subject: topic,
    message: !hasCard && topic && type !== "general" ? `${topic}\n\n` : undefined,
  };

  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "edit" });
  const [failure, setFailure] = useState("");
  const openedAt = useRef(0);
  const busy = useRef(false);
  const requestId = useRef<string | undefined>(undefined);
  const uploaded = useRef<{ file: File; token: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    openedAt.current = msSince(0);
  }, []);
  // Typed, or filled in by the browser, before the page's code arrived: kept, where React would empty it.
  useLayoutEffect(() => {
    const typed: FormValues = {};
    for (const el of formRef.current?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("textarea, input:not([type=radio], [type=checkbox], [type=file])") ?? []) {
      if (el.name && el.name !== "hp_ref_x7" && el.value !== el.defaultValue) typed[el.name] = el.value;
    }
    if (Object.keys(typed).length > 0) writeDraft(typed);
  }, []);
  // The summary and the confirmation replace the form: bring them into view and read them out.
  useEffect(() => {
    if ((status.kind !== "sent" && status.kind !== "review") || !panelRef.current) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panelRef.current.scrollIntoView({ block: status.kind === "sent" ? "center" : "start", behavior: still ? "auto" : "smooth" });
    panelRef.current.focus({ preventScroll: true });
  }, [status.kind]);

  const read = (name: string): string => String(values[name] ?? prefill[name] ?? "");
  const readList = (name: string): string[] => (values[name] ?? prefill[name] ?? []) as string[];
  const write = (name: string, value: string | string[]) => {
    writeDraft({ [name]: value });
    if (errors[name as keyof FieldErrors]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const pickType = (next: Interest) => {
    // The choice lives in the address, so it survives a reload and a change of language.
    const params = new URLSearchParams(window.location.search);
    params.set("interest", next);
    window.history.replaceState(null, "", `${window.location.pathname}?${params}${window.location.hash}`);
    // Also draws the form again, which reads the new address.
    setErrors({});
  };

  const removeCard = () => {
    flushSync(() => writeDraft({ attached: undefined, subject: undefined, noCard: "1" }));
    formRef.current?.querySelector<HTMLElement>(only ? "input:not([name=hp_ref_x7]), select" : "[name='buyerType']:checked, [name='buyerType']")?.focus({ preventScroll: true });
  };
  const cardTitle = hasCard ? (type === "general" && read("subject")) || topic || "" : "";

  // ----- The questions of each category -----
  const opt = (v: string) => t.options[v as keyof FormText["options"]] ?? v;
  const plain = (list: readonly string[]): Choice[] => list.map((v) => ({ value: v, label: opt(v) }));
  const notSure: Choice = { value: "Not sure yet", label: opt("Not sure yet") };
  const materials: Choice[] = MATERIALS.map(([value, key]) => ({ value, label: q[key] }));

  const said = <T extends string>(list: readonly (readonly [string, T])[], words: Record<T, string>): Choice[] => list.map(([value, key]) => ({ value, label: words[key] }));
  const ask = q.ask;
  const other: Choice = { value: "Other", label: q.businessTypes.Other };
  // The bulk page is all extra virgin: its buttons say only the category.
  const oils = (name: (grade: string) => string): Choice[] => GRADES.map((v) => ({ value: name(v), label: only ? opt(v) : `${opt("Extra Virgin Olive Oil")} · ${opt(v)}` }));
  const rhythm: FieldDef = { kind: "select", name: "rhythm", label: ask.rhythm, choices: said(RHYTHMS, ask.rhythms) };
  const businessType: FieldDef = { kind: "select", name: "businessType", label: q.businessType, choices: BUSINESS_TYPES.map((v) => ({ value: v, label: q.businessTypes[v] })) };
  const lines: FieldDef = { kind: "order", name: "order", label: q.order.title, full: true };
  const destination: FieldDef = { kind: "text", name: "destination", label: t.destinationCountry, placeholder: t.countryPlaceholder, max: 120 };
  const requiredBy: FieldDef = { kind: "month", name: "requiredBy", label: q.requiredBy };
  const additional: FieldDef = { kind: "textarea", name: "message", label: t.additional, placeholder: t.messagePlaceholder, full: true, max: 4000 };

  const questions: Record<Interest, FieldDef[]> = {
    bulk: [
      lines,
      { kind: "select", name: "use", label: ask.use, choices: [...said(USES, ask.uses), other] },
      rhythm,
      destination,
      { kind: "text", name: "port", label: q.destinationPort, placeholder: q.portPlaceholder, max: 80 },
      { kind: "select", name: "incoterm", label: q.deliveryTerms, choices: [...plain(INCOTERMS), notSure] },
      requiredBy,
      { kind: "text", name: "targetSpec", label: t.targetSpec, placeholder: t.targetSpecPlaceholder, full: true, max: 300 },
      additional,
    ],
    packaged: [
      lines,
      destination,
      businessType,
      rhythm,
      requiredBy,
      additional,
    ],
    distributor: [
      { kind: "text", name: "territory", label: q.territory, placeholder: q.territoryPlaceholder, max: 200 },
      businessType,
      { kind: "text", name: "channels", label: q.channels, placeholder: q.channelsPlaceholder, max: 200 },
      { kind: "text", name: "outlets", label: ask.outlets, placeholder: ask.outletsPlaceholder, max: 120 },
      { kind: "text", name: "experience", label: q.experience, placeholder: q.experiencePlaceholder, max: DETAIL_MAX },
      { kind: "text", name: "annualVolume", label: q.annualVolume, placeholder: q.annualPlaceholder, max: 80 },
      { kind: "checks", name: "products", label: q.products, choices: products, full: true },
      { kind: "checks", name: "formats", label: t.preferredFormat, choices: materials, full: true },
      { kind: "text", name: "companySite", label: q.companySite, input: "url", autoComplete: "url", full: true, max: 200 },
      additional,
    ],
    privateLabel: [
      lines,
      { kind: "text", name: "brand", label: ask.brand, placeholder: ask.brandPlaceholder, max: 80 },
      rhythm,
      destination,
      requiredBy,
      { kind: "select", name: "artwork", label: q.artwork, full: true, choices: ARTWORK.map(([value, key]) => ({ value, label: q.artworkOptions[key] })) },
      ...(read("artwork") === HAVE_ARTWORK ? [{ kind: "file", name: "artworkFile", label: q.artworkFile, full: true } satisfies FieldDef] : []),
      additional,
    ],
    sample: [
      lines,
      { kind: "select", name: "purpose", label: q.purpose, choices: [...said(PURPOSES, ask.purposes), other] },
      destination,
      { kind: "text", name: "address", label: ask.address, placeholder: ask.addressPlaceholder, autoComplete: "street-address", full: true, max: 200 },
      { kind: "text", name: "futureVolume", label: q.futureVolume, placeholder: q.annualPlaceholder, full: true, max: 80 },
      additional,
    ],
    general: [
      // A link that names its subject has said it already.
      ...(topic ? [] : [{ kind: "select", name: "about", label: ask.about, full: true, choices: [...said(SUBJECTS, ask.subjects), other] } satisfies FieldDef]),
      ...(hasCard ? [] : [{ kind: "text", name: "subject", label: q.subject, full: true, max: 200 } satisfies FieldDef]),
      // A link that asks for a document has written the subject already: nothing more is needed.
      { ...additional, label: hasCard ? q.card.words : t.message, required: !topic && !hasCard, max: hasCard ? Math.max(500, Math.min(4000, 4700 - attached.length)) : 4000 },
    ],
  };
  const details: FieldDef[] = [
    { kind: "text", name: "fullName", label: t.fullName, placeholder: t.fullNamePlaceholder, autoComplete: "name", required: true },
    { kind: "text", name: "company", label: t.company, placeholder: t.companyPlaceholder, autoComplete: "organization", required: true },
    { kind: "text", name: "email", label: t.email, placeholder: t.emailPlaceholder, autoComplete: "email", input: "email", required: true },
    { kind: "text", name: "country", label: t.country, placeholder: t.countryPlaceholder, autoComplete: "country-name", required: true },
    { kind: "text", name: "phone", label: t.phone, placeholder: t.phonePlaceholder, autoComplete: "tel", input: "tel", full: true, max: 40 },
  ];
  const typeText: Record<Interest, string> = {
    bulk: q.bulkText,
    packaged: q.packagedText,
    distributor: q.distributorText,
    privateLabel: q.privateLabelText,
    sample: b.sampleText,
    general: b.generalText,
  };

  // ----- The lines of the request: what each kind is chosen from, and what the address and the page's links say already -----
  const oilText = { product: t.organicPreference, error: ask.error };
  const lineChoices: Record<LineKind, OrderChoices> = {
    bulk: {
      products: oils(bulkProduct),
      formats: plain(FORMATS.filter((f) => f !== notSure.value)),
      notSure,
      units: UNITS.map((u) => ({ value: u, label: q.unitNames[u] })),
      decimals: true,
      text: { ...q.order, ...oilText, hint: ask.bulkHint, format: t.preferredFormat, quantity: q.quantity, example: "25" },
    },
    packaged: {
      products,
      formats: materials,
      sizes,
      notSure,
      units: ORDER_UNITS.map((u) => ({ value: u, label: q.order.units[u] })),
      text: { ...q.order, quantity: q.quantity, example: "600" },
    },
    privateLabel: {
      products: oils(labelProduct),
      formats: materials,
      sizes,
      notSure,
      units: [{ value: "bottles", label: ask.bottles }],
      text: { ...q.order, ...oilText, hint: ask.labelHint, format: q.bottleMaterial, size: q.capacity, quantity: q.units, example: "10000" },
    },
    sample: {
      products: samples,
      formats: materials,
      sizes,
      notSure,
      units: [{ value: "samples", label: ask.samples }],
      bare: samples.map((s) => s.value).filter((v) => !products.some((p) => p.value === v)),
      fresh: true,
      text: { ...q.order, title: b.sampleProducts, hint: ask.sampleHint, error: ask.error, quantity: ask.sampleCount, example: "1" },
    },
  };
  const choices = hasLines(type) ? lineChoices[type] : null;
  const firstLine = (kind: LineKind) => {
    const from = lineChoices[kind];
    const grade = read("organicPreference");
    const name = kind === "bulk" ? bulkProduct(grade) : kind === "privateLabel" ? labelProduct(grade) : (product ?? "");
    const format = kind === "bulk" ? read("format") : orzetaFormat;
    const known = from.products.some((c) => c.value === name) ? name : "";
    const pack = !from.bare?.includes(known) && [...from.formats, notSure].some((c) => c.value === format) ? format : "";
    return packLine({
      product: known,
      format: pack,
      size: from.sizes?.[pack]?.find((s) => s === linked.get("size")) ?? "",
      quantity: kind === "bulk" ? read("quantity") : "",
      unit: kind === "bulk" ? read("unit") : "",
    });
  };
  const order = hasLines(type) ? ((values[LINES[type]] as string[] | undefined) ?? [firstLine(type)]).map(unpackLine) : [];
  const wholeNumber = (n: number) => new Intl.NumberFormat(language).format(n);

  /** An answer as the sales team reads it: only what the category asks, so nothing hidden is sent. */
  const answer = (f: FieldDef): string => {
    if (f.kind === "checks") return f.choices.filter((c) => readList(f.name).includes(c.value)).map((c) => c.value).join(", ");
    if (f.kind === "file") return file?.name ?? "";
    if (f.kind === "order") return choices ? order.map((l) => lineAnswer(l, choices)).join("; ") : "";
    const value = read(f.name).trim();
    if (f.kind === "select" && !f.choices.some((c) => c.value === value)) return "";
    return value;
  };
  /** The same answer as the buyer reads it in the summary. */
  const shown = (f: FieldDef): string => {
    if (f.kind === "checks") return f.choices.filter((c) => readList(f.name).includes(c.value)).map((c) => c.label).join(", ");
    if (f.kind === "order") return choices ? order.map((l, i) => `${i + 1}. ${lineShown(l, choices, wholeNumber, language === "ar")}`).join("\n") : "";
    if (f.kind === "select") return f.choices.find((c) => c.value === read(f.name))?.label ?? "";
    if (f.kind === "month" && /^\d{4}-\d{2}$/.test(read(f.name))) {
      const [year, month] = read(f.name).split("-").map(Number) as [number, number];
      return new Intl.DateTimeFormat(document.documentElement.lang in localeLabel ? document.documentElement.lang : "en", { month: "long", year: "numeric" }).format(new Date(year, month - 1));
    }
    return answer(f);
  };

  function buildPayload(interest: Interest, website: string): EnquiryPayload {
    const a = Object.fromEntries(questions[interest].map((f) => [f.name, answer(f)])) as Record<string, string | undefined>;
    const keep = (...keys: DetailKey[]) => Object.fromEntries(keys.filter((k) => a[k]).map((k) => [k, a[k]!]));
    const volume = choices ? orderTotal(order, choices) : "";
    const payload: EnquiryPayload = {
      source,
      interests: [interest],
      fullName: read("fullName").trim(),
      company: read("company").trim(),
      email: read("email").trim(),
      phone: read("phone").trim(),
      country: read("country").trim(),
      message: [type === "general" ? "" : cardTitle, attached, a.message].filter(Boolean).join("\n\n"),
      requestId: requestId.current,
      website,
      fillMs: openedAt.current ? msSince(openedAt.current) : undefined,
    };
    switch (interest) {
      case "bulk":
        return {
          ...payload,
          volume,
          targetSpec: a.targetSpec,
          details: keep("order", "use", "rhythm", "destination", "port", "incoterm", "requiredBy"),
        };
      case "packaged":
        return { ...payload, volume, details: keep("order", "destination", "businessType", "rhythm", "requiredBy") };
      case "distributor":
        return { ...payload, volume: a.annualVolume, details: keep("territory", "businessType", "channels", "outlets", "experience", "products", "formats", "companySite") };
      case "privateLabel":
        return { ...payload, volume, details: keep("order", "brand", "rhythm", "destination", "artwork", "requiredBy") };
      case "sample":
        return { ...payload, volume, details: keep("order", "purpose", "destination", "address", "futureVolume") };
      case "general":
        return { ...payload, message: payload.message || cardTitle || (topic && a.subject === topic ? topic : ""), details: { ...keep("about", "subject"), ...(cardTitle && { subject: cardTitle }) } };
    }
  }

  const trap = () => String(formRef.current ? (new FormData(formRef.current).get("hp_ref_x7") ?? "") : "");

  /** Back to the questions, on the first one to correct. */
  function showErrors(found: FieldErrors) {
    // Drawn at once: the questions are hidden behind the summary, and a hidden field takes no focus.
    flushSync(() => {
      setErrors(found);
      setStatus({ kind: "edit" });
    });
    const first = Object.keys(found)[0];
    const name = first === "interests" ? "buyerType" : first === "artwork" ? "artworkFile" : first;
    // Of the order, the first choice still missing.
    formRef.current?.querySelector<HTMLElement>(first === "order" ? ".order [aria-invalid]" : `[name="${name}"]`)?.focus();
  }

  function review(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found: FieldErrors = {
      ...(choices && order.some((l) => missingIn(l, choices).length > 0) && { order: choices.text.error }),
      ...(type ? validateEnquiry(buildPayload(type, ""), t.errors) : { interests: t.errors.interests }),
    };
    setFailure("");
    if (errors.artwork) found.artwork = errors.artwork;
    if (Object.keys(found).length > 0) return showErrors(found);
    setErrors({});
    requestId.current = newRequestId();
    setStatus({ kind: "review" });
  }

  async function send() {
    if (!type || busy.current) return;
    busy.current = true;
    setFailure("");
    setStatus({ kind: "sending" });
    const payload = buildPayload(type, trap());

    if (type === "privateLabel" && file && payload.details?.artwork === HAVE_ARTWORK) {
      if (uploaded.current?.file !== file) {
        const sent = await uploadFile(file);
        if (!sent.ok) {
          busy.current = false;
          if (sent.reason === "file") {
            writeDraft({}, null);
            return showErrors({ artwork: t.errors.artwork });
          }
          setFailure(sent.reason === "rateLimit" ? t.errors.rateLimit : t.errors.network);
          setStatus({ kind: "review" });
          return;
        }
        uploaded.current = { file, token: sent.token };
      }
      payload.artworkToken = uploaded.current.token;
    }

    const result = await submitEnquiry(payload);
    busy.current = false;
    if (result.ok) {
      setStatus({ kind: "sent", reference: result.reference, confirmed: Boolean(result.confirmed), email: payload.email, mailed: result.mailed });
      clearDraft();
      uploaded.current = null;
      return;
    }
    const translated: FieldErrors = {};
    for (const key of Object.keys(result.fields) as (keyof FieldErrors)[]) {
      const name = key === "artworkToken" ? "artwork" : key;
      if (name === "order") translated.order = choices?.text.error;
      else if (name in t.errors) translated[name] = t.errors[name as keyof FormText["errors"]];
    }
    // The file is no longer held for this enquiry: it is sent again with the next try.
    if (translated.artwork) uploaded.current = null;
    if (Object.keys(translated).length > 0) {
      setFailure(t.errors.server);
      return showErrors(translated);
    }
    setFailure(result.rateLimited ? t.errors.rateLimit : t.errors.network);
    setStatus({ kind: "review" });
  }

  if (status.kind === "sent") {
    return (
      <div ref={panelRef} tabIndex={-1} role="status" className="quote-done scroll-mt-[120px] outline-none">
        <p className="font-serif font-bold text-h4">{t.thanks}</p>
        {status.reference && (
          <p className="quote-ref">
            <span>{q.reference}</span>
            <strong dir="ltr">{status.reference}</strong>
            <CopyButton text={status.reference} copy={q.copy} copied={q.copied} className="quote-copy" />
            <em>{q.referenceHint}</em>
          </p>
        )}
        <p className="quote-done-text">{status.confirmed ? q.confirmation.replace("{email}", status.email) : status.mailed ? response : t.thanksTextPending}</p>
        <p className="quote-next-title">{q.nextTitle}</p>
        <ol className="quote-next">
          {[response, q.next2, q.next3].map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="quote-track"><Link href={`/${language}/my-olived`}>{q.track} <span aria-hidden="true">→</span></Link></p>
        <button type="button" className="btn btn-outline-light mt-8" onClick={() => setStatus({ kind: "edit" })}>
          {t.another}
        </button>
      </div>
    );
  }

  // ----- One question -----
  const errorKey = (f: FieldDef): keyof FieldErrors => (f.name === "artworkFile" ? "artwork" : (f.name as keyof FieldErrors));
  const errorText = (key: keyof FieldErrors) =>
    errors[key] ? (
      <p id={id(`${key}-error`)} className="mt-1.5 text-small text-[#f0a493]">
        {errors[key]}
      </p>
    ) : null;

  function question(f: FieldDef) {
    const key = errorKey(f);
    const common = {
      id: id(f.name),
      name: f.name,
      className: "form-control",
      "aria-required": f.required || undefined,
      "aria-invalid": errors[key] ? true : undefined,
      "aria-describedby": errors[key] ? id(`${key}-error`) : undefined,
    };
    const onChange = (e: { target: { value: string } }) => write(f.name, e.target.value);

    if (f.kind === "order") {
      if (!hasLines(type) || !choices) return null;
      return (
        <OrderLines
          key={type}
          lines={order}
          onChange={(next) => {
            writeDraft({ [LINES[type]]: next.map(packLine) });
            if (errors.order) setErrors((e) => ({ ...e, order: undefined }));
          }}
          choices={choices}
          t={q.order}
          unitLabel={q.unit}
          empty={t.selectOption}
          number={wholeNumber}
          rtl={language === "ar"}
          error={errors.order}
        />
      );
    }
    if (f.kind === "checks") {
      return (
        <fieldset key={f.name} className="form-group form-full">
          <legend className="form-label mb-1.5">{f.label}</legend>
          <div className="form-checkbox-group">
            {f.choices.map((c) => {
              const on = readList(f.name);
              return (
                <label key={c.value} className="form-checkbox">
                  <input
                    type="checkbox"
                    name={f.name}
                    value={c.value}
                    checked={on.includes(c.value)}
                    onChange={(e) => write(f.name, e.target.checked ? [...on, c.value] : on.filter((v) => v !== c.value))}
                  />
                  <span>{c.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      );
    }
    if (f.kind === "file") {
      return (
        <div key={f.name} className="form-group form-full">
          {/* The browser's own file button speaks the browser's language, not the page's. */}
          <label className="form-control quote-file">
            <input
              {...common}
              type="file"
              className="sr-only"
              accept={ARTWORK_TYPES.join(",")}
              aria-describedby={`${id("artwork-hint")}${errors.artwork ? ` ${id("artwork-error")}` : ""}`}
              onChange={(e) => {
                const chosen = e.target.files?.[0] ?? null;
                const good = !chosen || isArtwork(chosen);
                writeDraft({}, good ? chosen : null);
                setErrors((all) => ({ ...all, artwork: good ? undefined : t.errors.artwork }));
                if (!good) e.target.value = "";
              }}
            />
            <span aria-hidden="true">↑</span>
            <span>{f.label}</span>
          </label>
          <p id={id("artwork-hint")} className="quote-hint">
            {file && <strong dir="auto">{file.name}</strong>}
            {q.artworkHint}
          </p>
          {errorText("artwork")}
        </div>
      );
    }
    return (
      <Group key={f.name} label={f.label} htmlFor={id(f.name)} required={f.required} full={f.full}>
        {f.kind === "select" ? (
          <select {...common} value={read(f.name)} onChange={onChange}>
            <option value="">{t.selectOption}</option>
            {f.choices.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        ) : f.kind === "textarea" ? (
          <textarea {...common} value={read(f.name)} maxLength={f.max} placeholder={f.placeholder} onChange={onChange} />
        ) : f.kind === "month" ? (
          <DateField kind="month" id={common.id} name={f.name} className="form-control" value={read(f.name)} onChange={(v) => write(f.name, v)} locale={language ?? "en"} min="today" />
        ) : f.kind === "text" ? (
          <input
            {...common}
            type={f.input === "url" ? "text" : (f.input ?? "text")}
            inputMode={f.input}
            dir={f.input ? "ltr" : undefined}
            value={read(f.name)}
            maxLength={f.max}
            placeholder={f.placeholder}
            autoComplete={f.autoComplete}
            onChange={onChange}
          />
        ) : null}
        {errorText(key)}
      </Group>
    );
  }

  const sending = status.kind === "sending";
  const editing = status.kind === "edit";
  const alert = failure && (
    <p role="alert" className="mb-4 text-center text-small text-[#f0a493]">
      {failure}
    </p>
  );
  const summary = type ? [...(hasCard ? [{ name: "card", label: q.card.label, value: editing ? "" : [cardTitle, attached].filter(Boolean).join("\n") }] : []), ...questions[type], ...details].map((f) => ("value" in f ? f : { name: f.name, label: f.label, value: editing ? "" : shown(f) })).filter((r) => r.value) : [];

  return (
    <>
      {/* Kept in the page behind the summary, so going back finds every answer, the file included. */}
      <form ref={formRef} onSubmit={review} noValidate className={only ? "quote-form quote-only" : "quote-form"} hidden={!editing}>
        <input
          type="text"
          name="hp_ref_x7"
          tabIndex={-1}
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
          aria-hidden="true"
          className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0 [clip-path:inset(50%)]"
        />

        {hasCard && <RequestCard key={attached} title={cardTitle} text={attached} t={q.card} onRemove={removeCard} />}

        {!only && (
          <fieldset className="quote-step" aria-describedby={errors.interests ? id("interests-error") : undefined}>
            <legend className="quote-step-title">
              <span>1</span> {q.stepNeed}
            </legend>
            <div className="quote-types">
              {TYPES.map((v) => (
                <label key={v} className={type === v ? "quote-type is-on" : "quote-type"}>
                  <input type="radio" name="buyerType" value={v} checked={type === v} onChange={() => pickType(v)} />
                  <strong>{categories[v]}</strong>
                  <span>{typeText[v]}</span>
                </label>
              ))}
            </div>
            {errorText("interests")}
          </fieldset>
        )}

        {type && (
          <fieldset className="quote-step">
            <legend className="quote-step-title">
              <span>{only ? 1 : 2}</span> {q.stepProject}
              {!only && <strong>{categories[type]}</strong>}
            </legend>
            <div className="form-grid">{questions[type].map(question)}</div>
          </fieldset>
        )}

        <fieldset className="quote-step">
          <legend className="quote-step-title">
            <span>{only ? 2 : type ? 3 : 2}</span> {q.stepDetails}
          </legend>
          <div className="form-grid">
            {details.map(question)}
            <div className="form-full">
              {editing && alert}
              <button type={submitType} className="btn btn-gold w-full justify-center">
                {q.review}
                <ArrowRight />
              </button>
              <p className="mt-3.5 text-center text-micro tracking-[0.04em] text-sand-pale/60">{t.variants.contact.note}</p>
            </div>
          </div>
        </fieldset>
      </form>

      {!editing && type && (
        <div ref={panelRef} tabIndex={-1} role="group" aria-labelledby={id("review")} aria-busy={sending} className="quote-review scroll-mt-[120px] outline-none">
          <p id={id("review")} className="font-serif font-bold text-h4">
            {categories[type]}
          </p>
          <p className="quote-done-text">{q.reviewLead}</p>
          <dl>
            {summary.map((r) => (
              <div key={r.name}>
                <dt>{r.label}</dt>
                <dd dir="auto">{r.value}</dd>
              </div>
            ))}
          </dl>
          {alert}
          <div className="quote-review-actions">
            <button type="button" className="btn btn-gold justify-center disabled:opacity-60" disabled={sending} onClick={send}>
              {sending ? t.sending : t.variants.contact.submit}
              {!sending && <ArrowRight />}
            </button>
            <button
              type="button"
              className="btn btn-outline-light justify-center disabled:opacity-60"
              disabled={sending}
              onClick={() => {
                flushSync(() => {
                  setFailure("");
                  setStatus({ kind: "edit" });
                });
                formRef.current?.querySelector<HTMLElement>("[name='buyerType']:checked")?.focus({ preventScroll: true });
                formRef.current?.scrollIntoView({ block: "start" });
              }}
            >
              {q.change}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function Group({ label, htmlFor, required, full, children }: { label: string; htmlFor: string; required?: boolean; full?: boolean; children: ReactNode }) {
  return (
    <div className={full ? "form-group form-full" : "form-group"}>
      <label className="form-label" htmlFor={htmlFor}>
        {label} {required && <span className="text-gold">*</span>}
      </label>
      {children}
    </div>
  );
}
