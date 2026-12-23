"use client";

import { useId, useState } from "react";
import type { SiteCopy } from "@/content/copy";
import { Choices } from "./ContainerPlanner";
import { ToolFoot } from "./tool-kit";

type Material = "glass" | "pet" | "tin";

/** EU packaging rules: the buyer's role and the papers to have, by packaging, brand and place. */
export function PackagingRules({ l, materials, quoteHref }: { l: SiteCopy["packagingRules"]; materials: Record<Material, string>; quoteHref: string }) {
  const id = useId();
  const [material, setMaterial] = useState<Material>("glass");
  const [brand, setBrand] = useState<"own" | "orzeta">("own");
  const [place, setPlace] = useState<"eu" | "outside">("eu");
  const papers = [l.papers.declaration, l.papers.technical, l.papers.metals, l.papers.pfas, l.papers.identity, ...(material === "pet" ? [l.papers.recycled] : [])];
  return (
    <div className="calc tool-rules">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.planTitle}</h3>
        <Choices<Material> name={`${id}-m`} legend={l.material} options={(["glass", "pet", "tin"] as const).map((v) => ({ value: v, label: materials[v] }))} value={material} onChange={setMaterial} />
        <Choices<"own" | "orzeta"> name={`${id}-b`} legend={l.brand} options={(["own", "orzeta"] as const).map((v) => ({ value: v, label: l.brands[v] }))} value={brand} onChange={setBrand} />
        <Choices<"eu" | "outside"> name={`${id}-p`} legend={l.place} options={(["eu", "outside"] as const).map((v) => ({ value: v, label: l.places[v] }))} value={place} onChange={setPlace} />
        <div aria-live="polite" className="tool-role">
          <h4 className="tool-sub">{l.roleTitle}</h4>
          <p>{l.roles[brand]}</p>
          <p>{l.roles[place]}</p>
        </div>
      </section>
      <section className="calc-card" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.papersTitle}</h3>
        <ol className="co-checks">
          {papers.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
        <p className="tool-ok">{l.tip[material]}</p>
        <p className="tool-line">{l.keep}</p>
      </section>
      <ToolFoot note={l.note} href={quoteHref} label={l.quote} />
    </div>
  );
}
