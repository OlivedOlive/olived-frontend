"use client";

import Image, { type StaticImageData } from "next/image";
import { useId, useState } from "react";
import type { SiteCopy } from "@/content/copy";
import { Choices } from "./ContainerPlanner";

export const FINDER_WHO = ["importers", "retail", "foodservice", "industry", "cosmetics"] as const;
export type FinderWho = (typeof FINDER_WHO)[number];
type Brand = "own" | "orzeta" | "none";
type Volume = "small" | "medium" | "large";
export type FinderResult = keyof SiteCopy["packagingFinder"]["results"];

/** The suggestion for three answers. */
export function suggest(who: FinderWho, brand: Brand, volume: Volume): FinderResult {
  if (who === "cosmetics") return "cosmetics";
  if (brand === "orzeta") return "orzeta";
  if (brand === "none") return volume === "large" ? "flexitank" : volume === "medium" ? "ibc" : "drums";
  if (volume === "small") return "trial";
  return who === "foodservice" ? "kitchen" : "retail";
}

export type FinderTarget = { photo: StaticImageData; quote: string; links: { href: string; name: string }[] };

/** Packaging finder: three questions, one suggestion with its photo, pages and quote button. */
export function PackagingFinder({ l, who: whoNames, targets }: {
  l: SiteCopy["packagingFinder"];
  who: Record<FinderWho, string>;
  targets: Record<FinderResult, FinderTarget>;
}) {
  const id = useId();
  const [who, setWho] = useState<FinderWho | "">("");
  const [brand, setBrand] = useState<Brand | "">("");
  const [volume, setVolume] = useState<Volume | "">("");
  const result = who && brand && volume ? suggest(who, brand, volume) : null;
  const target = result ? targets[result] : null;

  return (
    <div className="calc tool-finder">
      <section className="calc-card" aria-label={l.title}>
        <Choices<FinderWho | "">
          name={`${id}-who`}
          legend={`1 · ${l.who}`}
          options={FINDER_WHO.map((w) => ({ value: w, label: whoNames[w] }))}
          value={who}
          onChange={setWho}
        />
        <Choices<Brand | "">
          name={`${id}-brand`}
          legend={`2 · ${l.brand}`}
          options={(["own", "orzeta", "none"] as const).map((b) => ({ value: b, label: l.brands[b] }))}
          value={brand}
          onChange={setBrand}
        />
        <Choices<Volume | "">
          name={`${id}-volume`}
          legend={`3 · ${l.volume}`}
          options={(["small", "medium", "large"] as const).map((v) => ({ value: v, label: l.volumes[v] }))}
          value={volume}
          onChange={setVolume}
        />
      </section>

      <section className="calc-card tool-result" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.resultTitle}</h3>
        {!result || !target ? (
          <p className="calc-hint">{l.empty}</p>
        ) : (
          <div className="tool-suggest">
            <Image src={target.photo} alt="" sizes="(max-width: 900px) 100vw, 30vw" placeholder="blur" />
            <div>
              <strong>{l.results[result].title}</strong>
              <p>{l.results[result].text}</p>
              <p className="tool-see">{l.see}</p>
              <ul>
                {target.links.map((x) => (
                  <li key={x.href}>
                    <a href={x.href}>{x.name} <i aria-hidden="true">→</i></a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      <div className="calc-foot">
        <p>{l.lead}</p>
        <div className="ux-actions">
          <button type="button" className="ux-button ux-button-secondary" onClick={() => { setWho(""); setBrand(""); setVolume(""); }}>
            <span>{l.reset}</span>
          </button>
          {target && (
            <a className="ux-button ux-button-primary" href={target.quote}>
              <span>{l.quote}</span>
              <i aria-hidden="true">→</i>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
