"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LabelThumb } from "@/components/studio/LabelThumb";
import { bottleArtwork } from "@/lib/studio/bottle-artwork";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { getPackaging } from "@/lib/studio/label-artwork";
import type { DesignContent, DesignSummary } from "@/lib/studio/types";

const BottleScene = dynamic(() => import("./BottleScene").then((module) => module.BottleScene), {
  ssr: false,
  loading: () => <div className="studio-model-canvas" aria-hidden="true" />,
});

export type Comparable = DesignSummary & { content: DesignContent };
type View = { yaw: number; pitch: number; zoom: number };
type Artwork = Awaited<ReturnType<typeof bottleArtwork>>;
const START: View = { yaw: 0, pitch: 0, zoom: 100 };
const VIEWS = [["front", 0], ["left", 90], ["right", -90], ["back", 180]] as const;

/** Two designs side by side on their bottles. Turning one turns the other, so the same side is always compared. */
export function CompareDesigns({ designs, first, second }: { designs: Comparable[]; first: string; second: string }) {
  const { m } = useStudioI18n();
  const t = m.designs;
  const views = useEditorText().preview.views;
  const [chosen, setChosen] = useState([first, second]);
  const [view, setView] = useState(START);
  const names = [t.compareFirst, t.compareSecond];

  return (
    <div className="grid gap-4">
      <div className="studio-segment flex-wrap justify-self-center">
        {VIEWS.map(([name, yaw]) => (
          <button key={name} type="button" aria-pressed={(view.yaw - yaw) % 360 === 0 && Math.abs(view.pitch) <= 1} onClick={() => setView((v) => ({ ...v, yaw, pitch: 0 }))}>{views[name]}</button>
        ))}
      </div>
      <div className="studio-compare">
        {chosen.map((id, side) => {
          const design = designs.find((d) => d.id === id)!;
          return (
            <section key={side} className="card" aria-label={names[side]}>
              <label className="grid gap-1">
                <span className="text-sm font-semibold">{names[side]}</span>
                <select className="input" value={id} onChange={(e) => setChosen((now) => now.map((x, i) => (i === side ? e.target.value : x)))}>
                  {designs.filter((d) => d.id === id || !chosen.includes(d.id)).map((d) => <option key={d.id} value={d.id}>{d.market.name} · {d.name.replace(` · ${d.market.name}`, "")}</option>)}
                </select>
              </label>
              <Bottle key={id} design={design} view={view} onView={setView} />
              <LabelThumb key={`${id}-label`} content={design.content} template={design.template} label={t.thumb} />
              <div className="studio-compare-foot">
                <span><strong>{design.market.name}</strong> · {design.template.variant.product.name} · {design.template.variant.name}<br />{t.state[design.status].label}</span>
                <Link href={`/studio/designs/${id}`} className="btn btn-outline">{t.compareOpen}</Link>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Bottle({ design, view, onView }: { design: Comparable; view: View; onView: (next: (view: View) => View) => void }) {
  const { content, template } = design;
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const { format, volume } = getPackaging(template);
  useEffect(() => {
    let live = true;
    void bottleArtwork(content, template).then((made) => { if (live) setArtwork(made); });
    return () => { live = false; };
  }, [content, template]);
  return (
    <div className="studio-stage">
      {artwork ? (
        <BottleScene format={format} volume={volume} part="unit" artwork={artwork.faces} labels={artwork.own}
          offset={content.artwork?.labelFit?.offset ?? 7} labelHeight={content.artwork?.labelFit?.height ?? 84}
          yaw={view.yaw} pitch={view.pitch} zoom={view.zoom}
          onRotate={(yaw, pitch) => onView((v) => ({ ...v, yaw, pitch }))} onZoom={(zoom) => onView((v) => ({ ...v, zoom }))} onReset={() => onView(() => START)} />
      ) : <div className="studio-model-canvas" aria-hidden="true" />}
    </div>
  );
}
