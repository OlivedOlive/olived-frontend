import { bulkProduct, GRADES, labelProduct } from "@/components/forms/order-kinds";
import { signatures } from "@/content/catalog";
import { getSiteCopy } from "@/content/copy";
import { loadDictionary } from "@/i18n/get-dictionary";
import { intlLocale } from "./i18n/format";
import type { StudioLocale } from "./i18n/config";
import type { RequestParts } from "./types";

/** A request as its buyer, or the team, reads it: the lines of the order and the other answers, in their language. */
export type RequestView = {
  order: { title: string; head: [product: string, format: string, size: string, quantity: string]; rows: [string, string, string, string][]; total: string } | null;
  facts: { label: string; value: string }[];
  nextTitle: string;
};

const UNITS = /^([\d\s.,]+) (pieces|cases|pallets|MT|Litres|Containers|bottles|samples?)$/;

/**
 * The website's forms send English answers, so the sales team can read them. Here they are said again with the
 * words of the same form in the buyer's language; what the buyer typed freely stays as it is.
 */
export async function requestViews(locale: StudioLocale): Promise<(request: RequestParts) => RequestView> {
  const [copy, t] = await Promise.all([getSiteCopy(locale), loadDictionary(locale)]);
  const q = copy.quote;
  const { form } = t;
  const { ask } = q;
  const lead = copy.leads.form;
  const call = copy.bookCall;
  const tender = copy.topics.tender;
  const number = new Intl.NumberFormat(intlLocale(locale));

  const labels: Partial<Record<string, string>> = {
    subject: q.subject, products: q.products, destination: form.destinationCountry, port: q.destinationPort, incoterm: q.deliveryTerms,
    requiredBy: q.requiredBy, formats: form.preferredFormat, businessType: q.businessType, capacity: q.capacity, artwork: q.artwork,
    territory: q.territory, channels: q.channels, experience: q.experience, purpose: q.purpose, fair: lead.fair, meetingDay: lead.meetingDay,
    callDay: call.day, callVia: call.via, callTopic: call.topic, tenderRef: tender.ref, offerBy: tender.offerBy, certificates: tender.certificates,
    rhythm: ask.rhythm, use: ask.use, brand: ask.brand, address: ask.address, outlets: ask.outlets, about: ask.about,
  };
  const values: Record<string, string> = {
    ...form.options, Glass: q.glass, PET: q.pet, Tin: q.tin,
    ...Object.fromEntries(signatures.map((s) => [s.enquiry, t.packaged.collection[s.key].title])),
    ...Object.fromEntries(GRADES.flatMap((g) => [bulkProduct(g), labelProduct(g)].map((name) => [name, `${form.options["Extra Virgin Olive Oil"]} · ${form.options[g]}`]))),
    ...q.businessTypes,
    "One order": ask.rhythms.once, "Several deliveries a year": ask.rhythms.regular, "Annual contract": ask.rhythms.contract,
    Bottling: ask.uses.bottling, "Resale in bulk": ask.uses.resale, "Food production": ask.uses.food, Cosmetics: ask.uses.cosmetics,
    Tasting: ask.purposes.tasting, "Laboratory analysis": ask.purposes.analysis, "To show a customer": ask.purposes.customer, "To check the packaging": ask.purposes.packaging,
    "Prices and quotation": ask.subjects.prices, "Documents and certificates": ask.subjects.documents, "An order in progress": ask.subjects.order, "A visit or a meeting": ask.subjects.visit,
    "I already have artwork": q.artworkOptions.have, "I need design assistance": q.artworkOptions.help,
    "I want to use OLIVED Studio": q.artworkOptions.studio, "I want a quotation before preparing artwork": q.artworkOptions.quote,
  };
  const units: Record<string, string> = { ...q.order.units, ...q.unitNames, bottles: ask.bottles, sample: ask.samples, samples: ask.samples };
  /** Answers chosen from a list, one or several. */
  const said = (value: string) => Object.hasOwn(values, value) ? values[value]! : value.split(", ").map((v) => (Object.hasOwn(values, v) ? values[v] : v)).join(", ");
  /** "600 pieces + 2 pallets" */
  const amount = (value: string) =>
    value.split(" + ").map((part) => {
      const [, n, unit] = UNITS.exec(part) ?? [];
      if (!n || !unit) return part;
      // The team reads English: "1 sample". The forms have only one word for the other languages.
      const name = n === "1" && locale === "en" ? units[unit]!.replace(/s$/, "") : units[unit];
      return `${/^\d+(\.\d+)?$/.test(n) ? number.format(Number(n)) : n} ${name}`;
    }).join(" + ");
  /** "2027-03", or a whole day. */
  const month = (value: string) => {
    if (!/^\d{4}-\d{2}(-\d{2})?$/.test(value)) return value;
    const at = new Date(`${value.slice(0, 7)}-${value.slice(8) || "01"}T00:00:00Z`);
    return Number.isNaN(at.getTime()) ? value : at.toLocaleDateString(intlLocale(locale), { year: "numeric", month: "long", ...(value.length > 7 && { day: "numeric" }), timeZone: "UTC" });
  };
  const chosen = new Set(["products", "incoterm", "formats", "businessType", "artwork", "rhythm", "use", "purpose", "about"]);

  return (r) => {
    const facts: RequestView["facts"] = [];
    const add = (label: string, value: string) => { if (value) facts.push({ label, value }); };
    const bottles = /^([\d\s.,]+) bottles$/.exec(r.volume)?.[1];
    // The lines of the request say their quantities themselves.
    if (bottles && !r.items.length) add(q.units, /^\d+$/.test(bottles) ? number.format(Number(bottles)) : bottles);
    else if (!r.items.length) add(q.quantity, amount(r.volume));
    add(form.organicPreference, [r.oilCategory, r.organicPreference].filter(Boolean).map(said).join(" · "));
    add(Object.hasOwn({ Glass: 1, PET: 1, Tin: 1 }, r.format) ? q.bottleMaterial : form.preferredFormat, said(r.format));
    for (const f of r.facts) {
      if (f.key === "consent") continue;
      add(labels[f.key] ?? f.label, chosen.has(f.key) ? said(f.value) : f.key === "requiredBy" || f.key === "offerBy" ? month(f.value) : f.value);
    }
    add(form.targetSpec, r.targetSpec);
    return {
      order: r.items.length
        ? {
            title: q.order.title,
            head: [q.order.product, q.order.format, q.order.size, q.quantity],
            rows: r.items.map((i) => [said(i.product), said(i.format) || "–", said(i.size) || "–", i.quantity ? amount(`${i.quantity} ${i.unit}`) : "–"]),
            total: r.items.length > 1 && r.volume ? `${q.order.total} ${amount(r.volume)}` : "",
          }
        : null,
      facts,
      nextTitle: q.nextTitle,
    };
  };
}
