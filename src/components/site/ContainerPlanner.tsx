"use client";

import dynamic from "next/dynamic";
import { useCallback, useId, useMemo, useState } from "react";
import {
  BULK_UNITS, CONTAINERS, FLEXITANK, LOADS, PACKS, planContainer,
  type ContainerId, type LoadId, type PlanInput, type Slot,
} from "@/content/buyer-tools";
import type { SceneView } from "@/components/site/ContainerScene";
import { formatSize } from "@/content/catalog";
import type { SiteCopy } from "@/content/copy";
import { fill } from "@/content/copy";

type Labels = SiteCopy["containerPlanner"];

/** three.js runs in the browser only, and only once the planner is on screen. */
const ContainerScene = dynamic(() => import("@/components/site/ContainerScene").then((m) => m.ContainerScene), {
  ssr: false,
  loading: () => <div className="tool-3d-stage" aria-hidden="true" />,
});
/** Unit symbols, the same in every language. */
const M = "m";
const CM = "cm";
const KG = "kg";
const TIMES = " × ";
/** Keep a number and its unit in one left-to-right piece inside a sentence, also in Arabic. */
const ltr = (text: string) => `\u2066${text}\u2069`;

/** A group of choices shown as buttons: native radios, so keyboards and screen readers know them. */
export function Choices<T extends string>({ name, legend, options, value, onChange }: {
  name: string;
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="tool-choices">
      <legend className="form-label">{legend}</legend>
      <div>
        {options.map((o) => (
          <label key={o.value} className="tool-choice">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Container loading planner: the buyer picks a container and a load and sees how much olive oil
 * fits, by floor space and by weight, with a floor plan seen from above. An estimate to plan with.
 */
export function ContainerPlanner({ l, locale, quoteHref }: { l: Labels; locale: string; quoteHref: string }) {
  const id = useId();
  const [input, setInput] = useState<PlanInput>({
    container: "20",
    load: "pallets",
    pallet: "eur",
    tiers: 1,
    pack: "glass-750",
    layers: 0,
    flexitankLitres: FLEXITANK.standard,
  });
  const [view, setView] = useState<SceneView>("container");
  const set = (patch: Partial<PlanInput>) => setInput((v) => ({ ...v, ...patch }));
  const n = useCallback(
    (v: number, digits = 0) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(v),
    [locale],
  );
  const plan = useMemo(() => planContainer(input), [input]);
  const box = CONTAINERS.find((c) => c.id === input.container)!;
  const used = Math.min(1, plan.grossKg / plan.payload);
  const isBulk = input.load === "ibc" || input.load === "totes" || input.load === "drums";
  const stack = plan.stack;
  /** Metres shown in m with two decimals, or in cm with one. */
  const format = useCallback((v: number, unit: "m" | "cm") => (unit === "m" ? `${n(v, 2)} ${M}` : `${n(v * 100, 1)} ${CM}`), [n]);
  const size3 = (a: number, b: number, c: number, unit: "m" | "cm") =>
    unit === "m" ? `${n(a, 2)}${TIMES}${n(b, 2)}${TIMES}${n(c, 2)} ${M}` : `${n(a * 100, 1)}${TIMES}${n(b * 100, 1)}${TIMES}${n(c * 100, 1)} ${CM}`;
  const views: SceneView[] = input.load === "flexitank" ? ["container"] : input.load === "pallets" ? ["container", "pallet", "carton"] : ["container", "pallet"];
  const shown: SceneView = views.includes(view) ? view : "container";
  const sceneSize =
    shown === "carton" && stack
      ? size3(stack.pack.carton.length, stack.pack.carton.width, stack.pack.carton.height, "cm")
      : shown === "pallet" && stack
        ? size3(stack.size.length, stack.size.width, stack.size.height, "m")
        : size3(plan.box.length, plan.box.width, plan.box.height, "m");

  return (
    <div className="calc tool-plan">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.planTitle}</h3>
        <Choices<ContainerId>
          name={`${id}-box`}
          legend={l.container}
          options={CONTAINERS.map((c) => ({ value: c.id, label: c.name }))}
          value={input.container}
          onChange={(container) => set({ container })}
        />
        <Choices<LoadId>
          name={`${id}-load`}
          legend={l.load}
          options={LOADS.map((x) => ({ value: x, label: l.loads[x] }))}
          value={input.load}
          onChange={(load) =>
            set({
              load,
              tiers: load === "pallets" || load === "flexitank" ? 1 : BULK_UNITS[load].tiers,
              ...(load === "flexitank" ? { container: "20" } : {}),
            })
          }
        />
        {input.load === "pallets" && (
          <div className="calc-fields calc-fields-3">
            <div className="calc-field">
              <label className="form-label" htmlFor={`${id}-pack`}>{l.pack}</label>
              <select id={`${id}-pack`} className="form-control" value={input.pack} onChange={(e) => set({ pack: e.target.value })}>
                {PACKS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {`${l.materials[p.material]} · ${formatSize(p.ml)} · ${fill(l.perCarton, { n: p.perCarton })}`}
                  </option>
                ))}
              </select>
            </div>
            <div className="calc-field">
              <label className="form-label" htmlFor={`${id}-pallet`}>{l.pallet}</label>
              <select id={`${id}-pallet`} className="form-control" value={input.pallet} onChange={(e) => set({ pallet: e.target.value as PlanInput["pallet"] })}>
                <option value="eur">{l.pallets.eur}</option>
                <option value="std">{l.pallets.std}</option>
              </select>
            </div>
            <div className="calc-field">
              <label className="form-label" htmlFor={`${id}-layers`}>{l.layers}</label>
              <select
                id={`${id}-layers`}
                className="form-control"
                value={stack && input.layers > 0 && input.layers < stack.maxLayers ? input.layers : 0}
                onChange={(e) => set({ layers: Number(e.target.value) })}
              >
                <option value={0}>{fill(l.layersMax, { n: stack?.maxLayers ?? 1 })}</option>
                {Array.from({ length: Math.max(0, (stack?.maxLayers ?? 1) - 1) }, (_, i) => (
                  <option key={i} value={i + 1}>{n(i + 1)}</option>
                ))}
              </select>
            </div>
          </div>
        )}
        {(input.load === "pallets" || isBulk) && (
          <Choices<"1" | "2">
            name={`${id}-tiers`}
            legend={l.tiers}
            options={[{ value: "1", label: l.tierOptions[0]! }, { value: "2", label: l.tierOptions[1]! }]}
            value={String(input.tiers) as "1" | "2"}
            onChange={(v) => set({ tiers: v === "2" ? 2 : 1 })}
          />
        )}
        {input.load === "flexitank" && (
          <div className="calc-field tool-range">
            <label className="form-label" htmlFor={`${id}-flexi`}>
              {l.flexitankLitres}: <bdi dir="ltr">{n(input.flexitankLitres)} L</bdi>
            </label>
            <input
              id={`${id}-flexi`}
              type="range"
              min={FLEXITANK.min}
              max={FLEXITANK.max}
              step={FLEXITANK.step}
              value={input.flexitankLitres}
              onChange={(e) => set({ flexitankLitres: Number(e.target.value) })}
            />
          </div>
        )}
        {!plan.flexitankInvalid && (
          <figure className="tool-floor">
            <figcaption>{l.floorPlan}</figcaption>
            <FloorPlan
              length={box.length}
              width={box.width}
              slots={plan.slots}
              level1={plan.level1}
              level2={plan.level2}
              tank={input.load === "flexitank"}
              label={`${box.name} · ${n(box.length, 2)}${TIMES}${n(box.width, 2)} ${M}`}
            />
            <p className="tool-floor-label" dir="ltr">{`${box.name} · ${n(box.length, 2)}${TIMES}${n(box.width, 2)} ${M}`}</p>
            {input.load !== "flexitank" && (
              <p className="tool-legend">
                <span><i data-level="1" aria-hidden="true" /> {l.legend.one}</span>
                <span><i data-level="2" aria-hidden="true" /> {l.legend.two}</span>
              </p>
            )}
          </figure>
        )}
      </section>

      <section className="calc-card" aria-labelledby={`${id}-out`}>
        <h3 id={`${id}-out`}>{l.resultTitle}</h3>
        {plan.flexitankInvalid ? (
          <p className="tool-warn">{l.flexitankOnly}</p>
        ) : (
          <>
            <div className="tool-plan-live" aria-live="polite">
            <div className="calc-results">
              <div className="calc-result">
                <span>{l.units[input.load]}</span>
                <strong dir="ltr">{n(plan.units)}</strong>
              </div>
              {input.load === "pallets" && (
                <div className="calc-result">
                  <span>{l.bottles}</span>
                  <strong dir="ltr">{n(plan.bottles)}</strong>
                </div>
              )}
              <div className="calc-result">
                <span>{l.litres}</span>
                <strong dir="ltr">{n(plan.litres)}</strong>
              </div>
              <div className="calc-result">
                <span>{l.tonnes}</span>
                <strong dir="ltr">{n(plan.oilKg / 1000, 1)}</strong>
              </div>
            </div>
            <div className="tool-meter" data-full={plan.limit === "weight"}>
              <p>{fill(l.weight, { gross: n(plan.grossKg), payload: n(plan.payload) })}</p>
              <div className="tool-meter-bar" aria-hidden="true">
                <span style={{ width: `${Math.round(used * 100)}%` }} />
              </div>
              <p className="tool-meter-note">{l.limits[plan.limit]}</p>
            </div>
            </div>
            <div className="tool-3d" role="group" aria-labelledby={`${id}-3d`}>
              <div className="tool-3d-head">
                <h4 id={`${id}-3d`}>{l.view3d}</h4>
                <Choices<SceneView>
                  name={`${id}-view`}
                  legend={l.view3d}
                  options={views.map((v) => ({ value: v, label: l.views[v] }))}
                  value={shown}
                  onChange={setView}
                />
              </div>
              <div className="tool-3d-body">
                <div className="tool-3d-view">
                  <ContainerScene
                    plan={plan}
                    load={input.load}
                    view={shown}
                    format={format}
                    fallback={l.noWebgl}
                    label={`${l.view3d}: ${l.views[shown]}, ${sceneSize}`}
                  />
                  <p className="tool-3d-hint">{l.dragHint}</p>
                </div>
                <div className="tool-3d-side">
                  <h5>{l.sizes}</h5>
                  <dl className="tool-dims">
                    <div data-on={shown === "container"}>
                      <dt>{l.dims.container}</dt>
                      <dd dir="ltr">{size3(plan.box.length, plan.box.width, plan.box.height, "m")}</dd>
                    </div>
                    {plan.tank && (
                      <div>
                        <dt>{l.dims.tank}</dt>
                        <dd dir="ltr">{size3(plan.tank.length, plan.tank.width, plan.tank.height, "m")}</dd>
                      </div>
                    )}
                    {stack && (
                      <>
                        <div data-on={shown === "pallet"}>
                          <dt>{l.dims.pallet}</dt>
                          <dd dir="ltr">{size3(stack.size.length, stack.size.width, stack.size.height, "m")}</dd>
                        </div>
                        <div data-on={shown === "carton"}>
                          <dt>{l.dims.carton}</dt>
                          <dd dir="ltr">{size3(stack.pack.carton.length, stack.pack.carton.width, stack.pack.carton.height, "cm")}</dd>
                        </div>
                        <div>
                          <dt>{l.dims.unit}</dt>
                          <dd dir="ltr">{size3(stack.pack.unit.width, stack.pack.unit.depth, stack.pack.unit.height, "cm")}</dd>
                        </div>
                      </>
                    )}
                    {plan.unit && (
                      <div data-on={shown === "pallet"}>
                        <dt>{l.loads[input.load]}</dt>
                        <dd dir="ltr">
                          {input.load === "drums"
                            ? `⌀ ${n(plan.unit.width * 100, 1)}${TIMES}${n(plan.unit.height * 100, 1)} ${CM}`
                            : size3(plan.unit.length, plan.unit.width, plan.unit.height, "m")}
                        </dd>
                      </div>
                    )}
                  </dl>
                  {stack && (
                    <ul className="tool-3d-facts">
                      <li>{fill(l.cartonGrid, { n: stack.pack.perCarton, grid: `${stack.pack.grid.cols}${TIMES}${stack.pack.grid.rows}` })}</li>
                      <li>
                        {fill(l.stack, {
                          layers: n(stack.layers),
                          perLayer: n(stack.perLayer),
                          cartons: n(stack.cartons),
                          bottles: n(stack.bottles),
                        })}
                      </li>
                      <li>{fill(l.palletKg, { kg: ltr(`${n(stack.kg)} ${KG}`) })}</li>
                      <li>
                        {input.tiers === 2
                          ? fill(l.palletRules.two, { max: ltr(format(stack.maxHeight, "m")), roof: ltr(format(box.height, "m")) })
                          : fill(l.palletRules.one, { max: ltr(format(stack.maxHeight, "m")), kg: ltr(`${n(stack.maxKg)} ${KG}`) })}
                      </li>
                    </ul>
                  )}
                  <p className="tool-3d-note">{l.sizeNote}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      <div className="calc-foot">
        <p>{l.note}</p>
        <div className="ux-actions">
          <a className="ux-button ux-button-primary" href={quoteHref}>
            <span>{l.quote}</span>
            <i aria-hidden="true">→</i>
          </a>
        </div>
      </div>
    </div>
  );
}

/** The container floor from above: each pallet where it stands, darker where two levels stand. */
function FloorPlan({ length, width, slots, level1, level2, tank, label }: {
  length: number; width: number; slots: Slot[]; level1: number; level2: number; tank: boolean; label: string;
}) {
  const W = 1200;
  const scale = W / length;
  const L = length * scale;
  const H = width * scale;
  const gap = 6;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} direction="ltr">
      <rect className="tool-floor-box" x={1} y={1} width={L - 2} height={H - 2} rx={8} />
      {tank ? (
        <rect className="tool-floor-tank" x={gap * 2} y={gap * 2} width={L - gap * 4} height={H - gap * 4} rx={H / 2.4} />
      ) : (
        slots.map((slot, i) => {
          const level = i < level2 ? 2 : i < level1 ? 1 : 0;
          return (
            <rect
              key={i}
              className="tool-floor-cell"
              data-level={level}
              x={(slot.x - slot.along / 2) * scale + gap / 2}
              y={(slot.z - slot.across / 2) * scale + gap / 2}
              width={slot.along * scale - gap}
              height={slot.across * scale - gap}
              rx={4}
            />
          );
        })
      )}
    </svg>
  );
}
