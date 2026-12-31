"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { DateField } from "@/components/DateField";
import { INCOTERMS } from "@/content/ioc-limits";
import { EVOO_LIMITS } from "@/content/catalog";
import { LOADS, type LoadId } from "@/content/buyer-tools";
import type { SiteCopy } from "@/content/copy";
import { writeDraftFor } from "@/lib/form-draft";
import { Choices } from "./ContainerPlanner";
import { Field, NumberField } from "./tool-kit";

const DOCS = ["coa", "specSheet", "originCert", "shippingDocs", "organicCert"] as const;
/** The enquiry form's own names of the bulk formats (catalog bulkFormats). */
const FORMAT_OF: Partial<Record<LoadId, string>> = { ibc: "IBC 1000L", totes: "Carton Totes", drums: "Food-Grade Drums", flexitank: "Flexitank" };
type Doc = (typeof DOCS)[number];
type Grade = "evoo" | "organic";

/**
 * Purchase specification builder: the buyer's choices on the left, the sheet they make on the right.
 * The sheet prints alone on A4 (site.css, @media print), or goes to the enquiry form as its message.
 */
export function PurchaseSpec({ l, locale, loads, docNames, limitNames, contact }: {
  l: SiteCopy["purchaseSpec"];
  locale: string;
  loads: Record<LoadId, string>;
  docNames: Record<Doc, string>;
  limitNames: Record<string, string>;
  contact: { conventional: string; organic: string };
}) {
  const id = useId();
  const router = useRouter();
  const [grade, setGrade] = useState<Grade>("evoo");
  const [pack, setPack] = useState<LoadId>("ibc");
  const [incoterm, setIncoterm] = useState("");
  const [text, setText] = useState({ company: "", quantity: "", destination: "", month: "", notes: "" });
  const [limits, setLimits] = useState<Record<string, string>>({});
  const [docs, setDocs] = useState<Set<Doc>>(new Set(["coa", "originCert", "shippingDocs"]));
  const type = (key: keyof typeof text) => (v: string) => setText((t) => ({ ...t, [key]: v }));
  const month = text.month && /^\d{4}-\d{2}$/.test(text.month)
    ? new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${text.month}-01T00:00:00Z`))
    : text.month;
  const rows: [string, string][] = [
    [l.company, text.company],
    [l.grade, `${l.product} · ${l.grades[grade]}`],
    [l.quantity, text.quantity],
    [l.pack, loads[pack]],
    [l.incoterm, incoterm],
    [l.destination, text.destination],
    [l.month, month],
  ];
  const limitRows = EVOO_LIMITS.map((x) => ({ key: x.key, name: limitNames[x.key]!, value: (limits[x.key] ?? "").trim() || x.limit, unit: x.unit }));
  const chosen = DOCS.filter((d) => docs.has(d));

  const send = () => {
    const url = contact[grade === "organic" ? "organic" : "conventional"];
    const message = [
      l.sheetTitle,
      ...rows.map(([k, v]) => `${k}: ${v.trim() || l.open}`),
      "",
      l.limitsTitle,
      ...limitRows.map((x) => `- ${x.name}: ${x.value} ${x.unit ?? ""}`.trimEnd()),
      "",
      `${l.docsTitle}: ${chosen.map((d) => docNames[d]).join(", ") || l.open}`,
      l.sample,
      ...(text.notes.trim() ? ["", `${l.notes}: ${text.notes.trim()}`] : []),
    ].join("\n");
    writeDraftFor(new URL(url, window.location.origin).search, {
      attached: message,
      company: text.company.trim() || undefined,
      destination: text.destination.trim() || undefined,
      quantity: text.quantity || undefined,
      requiredBy: /^\d{4}-\d{2}$/.test(text.month) ? text.month : undefined,
      format: FORMAT_OF[pack],
    });
    router.push(url);
  };

  return (
    <div className="calc tool-spec">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.formTitle}</h3>
        <Choices<Grade> name={`${id}-g`} legend={l.grade} options={(["evoo", "organic"] as const).map((v) => ({ value: v, label: l.grades[v] }))} value={grade} onChange={setGrade} />
        <div className="calc-fields">
          <Field id={`${id}-company`} label={l.company}>
            <input id={`${id}-company`} className="form-control" maxLength={100} autoComplete="organization" value={text.company} onChange={(e) => type("company")(e.target.value)} />
          </Field>
          <NumberField id={`${id}-quantity`} label={l.quantity} value={text.quantity} onChange={type("quantity")} />
          <Field id={`${id}-pack`} label={l.pack}>
            <select id={`${id}-pack`} className="form-control" value={pack} onChange={(e) => setPack(e.target.value as LoadId)}>
              {LOADS.map((x) => <option key={x} value={x}>{loads[x]}</option>)}
            </select>
          </Field>
          <Field id={`${id}-term`} label={l.incoterm}>
            <select id={`${id}-term`} className="form-control" value={incoterm} onChange={(e) => setIncoterm(e.target.value)}>
              <option value="">{l.open}</option>
              {INCOTERMS.map((x) => <option key={x.code} value={x.code}>{x.code}</option>)}
            </select>
          </Field>
          <Field id={`${id}-to`} label={l.destination}>
            <input id={`${id}-to`} className="form-control" maxLength={100} value={text.destination} onChange={(e) => type("destination")(e.target.value)} />
          </Field>
          <Field id={`${id}-month`} label={l.month}>
            <DateField kind="month" id={`${id}-month`} className="form-control" value={text.month} min="today" locale={locale} onChange={type("month")} />
          </Field>
        </div>
        <fieldset className="tool-group">
          <legend>{l.limitsTitle}</legend>
          <p className="tool-line">{l.limitsHelp}</p>
          <div className="calc-fields">
            {EVOO_LIMITS.map((x) => (
              <Field key={x.key} id={`${id}-l-${x.key}`} label={`${limitNames[x.key]}${x.unit ? ` (${x.unit})` : ""}`}>
                <input id={`${id}-l-${x.key}`} className="form-control" dir="ltr" maxLength={20} value={limits[x.key] ?? x.limit} onChange={(e) => setLimits((v) => ({ ...v, [x.key]: e.target.value }))} />
              </Field>
            ))}
          </div>
        </fieldset>
        <fieldset className="tool-group">
          <legend>{l.docsTitle}</legend>
          <ul className="tool-checklist tool-docs">
            {DOCS.map((d) => (
              <li key={d}>
                <label>
                  <input
                    type="checkbox"
                    checked={docs.has(d)}
                    onChange={() => setDocs((s) => { const next = new Set(s); if (!next.delete(d)) next.add(d); return next; })}
                  />
                  <span>{docNames[d]}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
        <Field id={`${id}-notes`} label={l.notes}>
          <textarea id={`${id}-notes`} className="form-control" rows={3} maxLength={600} value={text.notes} onChange={(e) => type("notes")(e.target.value)} />
        </Field>
      </section>

      <section className="calc-card tool-sheet-card" aria-labelledby={`${id}-sheet`}>
        <div className="buy-sheet">
          <h3 id={`${id}-sheet`}>{l.sheetTitle}</h3>
          <dl>
            {rows.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd data-open={!v.trim()}>{v.trim() || l.open}</dd></div>
            ))}
          </dl>
          <h4>{l.limitsTitle}</h4>
          <dl>
            {limitRows.map((x) => (
              <div key={x.key}><dt>{x.name}</dt><dd dir="ltr">{`${x.value} ${x.unit ?? ""}`.trim()}</dd></div>
            ))}
          </dl>
          <h4>{l.docsTitle}</h4>
          <p>{chosen.map((d) => docNames[d]).join(" · ") || l.open}</p>
          <p>{l.sample}</p>
          {text.notes.trim() && <><h4>{l.notes}</h4><p className="buy-sheet-notes">{text.notes.trim()}</p></>}
        </div>
        <div className="ux-actions">
          <button type="button" className="ux-button ux-button-primary" onClick={send}><span>{l.send}</span><i aria-hidden="true">→</i></button>
          <button type="button" className="ux-button ux-button-secondary" onClick={() => window.print()}><span>{l.print}</span></button>
        </div>
        <p className="tool-line">{l.note}</p>
      </section>
    </div>
  );
}
