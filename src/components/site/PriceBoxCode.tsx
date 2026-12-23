"use client";

import { useId, useState } from "react";
import type { SiteCopy } from "@/content/copy";
import { localeLabel, locales, type Locale } from "@/i18n/config";
import { site } from "@/lib/site";
import { Choices } from "./ContainerPlanner";
import { Field } from "./tool-kit";

const HEIGHT = 330;

/** The price box as it will look, and the code that shows it on another website. */
export function PriceBoxCode({ l, locale, languageLabel }: { l: SiteCopy["priceBox"]; locale: Locale; languageLabel: string }) {
  const id = useId();
  const [lang, setLang] = useState<Locale>(locale);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [copied, setCopied] = useState(false);
  const address = `/embed/olive-oil-price?lang=${lang}${theme === "dark" ? "&theme=dark" : ""}`;
  const code = `<iframe src="${site.url}${address.replace("&", "&amp;")}" title="${l.boxTitle} · OLIVED" width="100%" height="${HEIGHT}" style="border:0;max-width:420px" loading="lazy"></iframe>`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Without the permission the text is selected, ready for Ctrl+C.
      document.getElementById(`${id}-code`)?.focus();
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="calc box-tool">
      <section className="calc-card" aria-labelledby={`${id}-look`}>
        <h3 id={`${id}-look`}>{l.previewTitle}</h3>
        <iframe key={address} src={address} title={l.boxTitle} height={HEIGHT} className="box-preview" />
      </section>
      <section className="calc-card" aria-labelledby={`${id}-copy`}>
        <h3 id={`${id}-copy`}>{l.codeTitle}</h3>
        <p className="calc-hint">{l.codeText}</p>
        <Field id={`${id}-lang`} label={languageLabel}>
          <select id={`${id}-lang`} className="form-control" value={lang} onChange={(e) => setLang(e.target.value as Locale)}>
            {locales.map((x) => <option key={x} value={x}>{localeLabel[x].name}</option>)}
          </select>
        </Field>
        <Choices<"light" | "dark"> name={`${id}-theme`} legend={l.colours} options={[{ value: "light", label: l.light }, { value: "dark", label: l.dark }]} value={theme} onChange={setTheme} />
        <textarea id={`${id}-code`} className="form-control box-code" dir="ltr" rows={5} readOnly aria-labelledby={`${id}-copy`} value={code} onFocus={(e) => e.currentTarget.select()} />
        <div className="ux-actions">
          <button type="button" className="ux-button ux-button-primary" onClick={copy}>
            <span>{copied ? l.copied : l.copyCode}</span> <i aria-hidden="true">{copied ? "✓" : "→"}</i>
          </button>
          <span className="sr-only" role="status">{copied ? l.copied : ""}</span>
        </div>
      </section>
    </div>
  );
}
