"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import orzeta from "@/assets/images/orzeta-grove.webp";
import oussoul from "@/assets/images/studio/oussoul.webp";
import privateLabel from "@/assets/images/studio/private-label-bottle.webp";
import { LabelNeeds, LabelUpload } from "@/components/studio/LabelUpload";
import { PackagingPreview } from "@/components/studio/PackagingPreview";
import { labelArea } from "@/components/studio/ReadyLabelProject";
import { READY_STEPS, Steps } from "@/components/studio/Steps";
import { packModelFor } from "@/lib/studio/bottle-models";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt } from "@/lib/studio/i18n/format";
import { fillCopy, getPackaging } from "@/lib/studio/label-artwork";
import { postJson } from "@/lib/studio/post";
import { emptyLabel, forgetLabel, keptLabel, withReadyLabel } from "@/lib/studio/ready-label";
import type { DesignContent, Market, PanelFace, Product, ReadyFile, ReadyLabel } from "@/lib/studio/types";

/** The brand paths; their titles and descriptions are in the editor catalog. */
const PATHS = [
  { id: "orzeta", image: orzeta },
  { id: "oussoul", image: oussoul },
  // A product photo on white: its white background is blended into the panel colour (studio.css).
  { id: "private", image: privateLabel, white: true },
] as const;

const CHANNELS = ["Retail", "Online", "Food service", "Wholesale"];

const PALETTES: Record<string, { primary: string; secondary: string }> = {
  "orzeta-sun": { primary: "#f65318", secondary: "#102c23" },
  "orzeta-grove": { primary: "#073b2f", secondary: "#fff3df" },
  "orzeta-organic": { primary: "#f2e8d9", secondary: "#243b2b" },
  oussoul: { primary: "#191817", secondary: "#d8b461" },
};

export function NewDesignForm({ userId, products, markets }: { userId: string; products: Product[]; markets: Market[] }) {
  const text = useEditorText();
  const t = text.newDesign;
  const router = useRouter();
  const [path, setPath] = useState<string>(PATHS.find(({ id }) => products.some((p) => p.slug.startsWith(id)))?.id ?? "catalog");
  const [productId, setProductId] = useState("");
  const [variantId, setVariantId] = useState("");
  const [marketId, setMarketId] = useState(markets[0]?.id ?? "");
  const [packagingId, setPackagingId] = useState("");
  const [face, setFace] = useState<PanelFace>("front");
  const [step, setStep] = useState<"product" | "details" | "label">("product");
  // "Upload a ready label" opens this page with that choice made; a label tried on the website is taken along.
  const [ready, setReady] = useState(useSearchParams().get("label") === "ready");
  const [kept, setKept] = useState<File | undefined>();
  const [shown, setShown] = useState<DesignContent | null>(null);
  useEffect(() => {
    let live = true;
    void keptLabel(userId).then((file) => { if (live && file) { setKept(file); setReady(true); } });
    return () => { live = false; };
  }, [userId]);
  const [name, setName] = useState("");
  const [saleLocation, setSaleLocation] = useState("");
  const [salesChannel, setSalesChannel] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const available = products.filter((item) => item.variants.some((v) => v.templates.length) && (path === "catalog" || item.slug.startsWith(path)));
  const product = available.find((item) => item.id === productId) ?? available[0];
  const variants = product?.variants.filter((item) => item.templates.length) ?? [];
  const variant = variants.find((item) => item.id === variantId) ?? variants[0];
  const market = markets.find((item) => item.id === marketId);
  const template = variant?.templates.find((item) => item.id === packagingId) ?? variant?.templates[0];
  // The design starts with the market's legal wording, sized for this bottle. Organic-only lines are left
  // out for other oils, and private-label clients start without a brand name.
  const marketCopy = fillCopy(market?.copy ?? {}, variant?.volumeMl ?? 750);
  if (!product?.slug.includes("organic")) delete marketCopy.organicControl;
  const content: DesignContent = {
    fields: {
      ...marketCopy,
      brandName: path === "orzeta" ? "ORZETA" : path === "oussoul" ? "Oussoul" : "",
    },
    colors: PALETTES[product?.slug ?? ""] ?? { primary: "#243b2b", secondary: "#f1e5ce" },
    artwork: { font: "serif", panels: {} },
  };

  const area = template ? labelArea(template) : null;
  const packaging = template && variant && product ? getPackaging({ ...template, variant: { ...variant, product } }) : null;
  const model = packaging && packModelFor(packaging.format, packaging.volume);

  /** Saves the project and opens it; answers with a message when it could not. */
  async function create(next: DesignContent): Promise<string | void> {
    if (!product || !template || !market) return t.noCatalog;
    const result = await postJson<{ design: { id: string } }>("/designs", {
      name: name.trim() || `${(next.artwork?.ready && next.fields.brandName) || product.name} · ${market.name}`, templateId: template.id, marketId, content: next,
    });
    if (!result.ok) return Object.values(result.fields)[0] ?? result.error;
    router.push("/studio/designs/" + encodeURIComponent(result.data.design.id));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ready) {
      setStep("label");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setBusy(true);
    setError("");
    const failed = await create({ ...content, fields: { ...content.fields, saleLocation, salesChannel } });
    if (!failed) return;
    setError(failed);
    setBusy(false);
  }

  /** An uploaded label prints its own words: the project keeps only what is about the sale. */
  async function saveReady(label: ReadyLabel, brandName: string) {
    const { destinationCountry } = marketCopy;
    const failed = await create(withReadyLabel({
      fields: { brandName, saleLocation, salesChannel, ...(destinationCountry ? { destinationCountry } : {}) }, colors: content.colors,
    }, label));
    if (!failed) void forgetLabel();
    return failed;
  }
  const showFiles = (next: ReadyFile[] | null) => setShown(next && withReadyLabel({ fields: {}, colors: { primary: "#ffffff", secondary: "#1c1a16" } }, { files: next, text: "", read: "none", confirmed: [] }));
  const bottle = template && variant && product ? { ...template, variant: { ...variant, product } } : null;

  function saveEmptyLabel() {
    if (!area || !packaging) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([emptyLabel(area)], { type: "image/svg+xml" }));
    link.download = `olived-label-${packaging.format.split(" ")[0]!.toLowerCase()}-${packaging.volume}ml-${area.width}x${area.height}mm.svg`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }

  const bottleInfo = packaging && variant && (
    <section className="ready-bottle">
      <h3>{t.bottleInfo}</h3>
      <dl>
        <div><dt>{t.format}</dt><dd>{variant.name}</dd></div>
        <div><dt>{t.capacity}</dt><dd>{packaging.volume >= 1000 ? `${packaging.volume / 1000} L` : `${packaging.volume} ml`}</dd></div>
        <div><dt>{t.labelArea}</dt><dd>{area ? `${area.width} × ${area.height} mm` : t.sizeOpen}</dd></div>
        <div><dt>{t.bottleSize}</dt><dd>{model?.size && model.volume === packaging.volume ? fmt(t.sizeAbout, { w: model.size.widthMm, h: model.size.heightMm }) : t.sizeOpen}</dd></div>
        {template?.zones?.caseCount ? <div><dt>{t.perCase}</dt><dd>{template.zones.caseCount}</dd></div> : null}
      </dl>
    </section>
  );

  const preview = template && variant && product && (
    <PackagingPreview key={template.id} content={content} template={{ ...template, variant: { ...variant, product } }}
      part="unit" face={face} onFace={setFace} marketCode={market?.code} initialView="3d" initialYaw={-35} />
  );

  const bar = (
    <div className="card studio-steps-bar">
      {ready || step === "label"
        ? <Steps steps={READY_STEPS} current={step} onSelect={(next) => next !== "result" && setStep(next)} available={step === "label" ? ["product", "details"] : ["product"]} />
        : <Steps current={step} onSelect={(next) => next === "product" && setStep("product")} available={["product"]} />}
    </div>
  );

  if (step === "label" && market && bottle) {
    return (
      <div className="grid gap-6">
        {bar}
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="grid gap-6">
          <div className="card grid gap-5">
            <h2 className="text-3xl">{text.ready.title}</h2>
            <p className="text-sm text-mid">{fmt(text.ready.lead, { market: market.name })}</p>
            <LabelUpload area={area} languages={market.languages} brand={content.fields.brandName ?? ""} firstFile={kept}
              onPreview={showFiles} onSave={saveReady} onBack={() => setStep("details")} backLabel={t.back} />
          </div>
          <div className="card grid gap-4">
            <LabelNeeds market={market.name} languages={market.languages} />
            {area && <button type="button" className="btn btn-outline justify-self-start" onClick={saveEmptyLabel}>{text.ready.template}</button>}
          </div>
          </div>
          <div className="grid gap-6">
            {shown && <PackagingPreview key={bottle.id} content={shown} template={bottle} part="unit" face={face} onFace={setFace} initialView="3d" initialYaw={-20} />}
            <div className="card">{bottleInfo}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-6">
      {bar}
      {step === "product" && (<>
        <fieldset className="grid gap-3 sm:grid-cols-3">
          <legend className="mb-3 text-sm font-semibold">{t.chooseBrand}</legend>
          {PATHS.map((item) => (
            <button key={item.id} type="button" aria-pressed={path === item.id}
              disabled={!products.some((p) => p.slug.startsWith(item.id) && p.variants.some((v) => v.templates.length))}
              onClick={() => { setPath(item.id); setProductId(""); setVariantId(""); }}
              className="studio-brand-card text-start">
              <div className={"white" in item ? "studio-brand-image is-white" : "studio-brand-image"}>
                <Image src={item.image} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" />
              </div>
              <span className="block text-lg font-semibold">{t.paths[item.id].title}</span>
              <span className="text-sm text-mid">{t.paths[item.id].description}</span>
            </button>
          ))}
        </fieldset>
        {path === "catalog" && <p className="text-sm text-mid">{t.noCatalog}</p>}
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="card grid gap-5">
            <h2 className="text-2xl">{t.chooseProduct}</h2>
            <label className="field">{t.product}
              <select className="input" value={product?.id ?? ""} onChange={(e) => { setProductId(e.target.value); setVariantId(""); }}>
                {available.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label className="field">{t.format}
              <select className="input" value={variant?.id ?? ""} onChange={(e) => { setVariantId(e.target.value); setPackagingId(""); }}>
                {variants.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label className="field">{t.packaging}
              <select className="input" value={template?.id ?? ""} onChange={(e) => setPackagingId(e.target.value)}>
                {variant?.templates.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            {product?.description && <p className="text-sm text-mid">{product.description}</p>}
            {bottleInfo}
            <button type="button" className="btn justify-self-start" disabled={!variant || !template} onClick={() => setStep("details")}>
              {t.nextDetails}
            </button>
          </div>
          {preview}
        </div>
      </>)}
      {step === "details" && (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="card grid gap-5">
            <h2 className="text-2xl">{t.whereSell}</h2>
            <p className="text-sm text-mid">{product?.name} · {variant?.name} · {template?.name}</p>
            <label className="field">{t.market}
              <select className="input" value={marketId} onChange={(e) => setMarketId(e.target.value)} required>
                {markets.map((item) => <option value={item.id} key={item.id}>{item.name}{item.draft ? t.draft : ""}</option>)}
              </select>
              <span className="text-xs text-mid">{market?.languages.length ? fmt(t.marketHintLanguages, { languages: market.languages.join(" / ") }) : t.marketHint}</span>
            </label>
            <label className="field">{text.editor.saleLocation}
              <input className="input" value={saleLocation} onChange={(e) => setSaleLocation(e.target.value)} maxLength={160} required placeholder={text.editor.saleLocationPlaceholder} />
            </label>
            <label className="field">{text.editor.salesChannel}
              <select className="input" value={salesChannel} onChange={(e) => setSalesChannel(e.target.value)} required>
                <option value="" disabled>{text.channels.choose}</option>
                {CHANNELS.map((channel) => <option key={channel} value={channel}>{text.channels[channel] ?? channel}</option>)}
              </select>
            </label>
            <label className="field">{t.projectName} <span className="font-normal text-mid">{t.optional}</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={160}
                placeholder={product && market ? `${product.name} · ${market.name}` : t.projectExample} />
            </label>
            <fieldset className="ready-choice">
              <legend>{t.haveLabel}</legend>
              {([true, false] as const).map((value) => (
                <label key={String(value)}>
                  <input type="radio" name="have-label" checked={ready === value} onChange={() => setReady(value)} />
                  <span><strong>{(value ? t.ready : t.design).title}</strong>{(value ? t.ready : t.design).description}</span>
                </label>
              ))}
            </fieldset>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn btn-outline" onClick={() => setStep("product")}>{t.back}</button>
              <button type="submit" className="btn" disabled={busy || !variant}>{busy ? t.creating : ready ? t.nextReady : t.nextFront}</button>
            </div>
          </div>
          {preview}
        </div>
      )}
    </form>
  );
}
