"use client";

import { useEffect, useRef, useState } from "react";
import type { PriceSeries } from "@/lib/market-prices";
import { usePrices } from "./PriceUnits";

const H = 380;
const EDGE = { top: 18, right: 16, bottom: 34 };
/** A round distance between two lines of the grid (1, 2 or 5, then tens, hundreds…), for about four lines. */
const roundStep = (span: number) => {
  const ten = 10 ** Math.floor(Math.log10(span / 4 || 1));
  return Math.max(1, ten * ([1, 2, 5].find((n) => n * ten >= span / 4) ?? 10));
};
const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

/** Weekly or `monthly` prices as lines, one per country, with a cross-hair that reads every line at a week. The table under it holds the same latest figures. */
export function PriceChart({ series: source, names, locale, label, monthly = false }: { series: PriceSeries[]; names: Record<string, string>; locale: string; label: string; monthly?: boolean }) {
  const plot = useRef<HTMLDivElement>(null);
  const { amount, money } = usePrices();
  const series = source.map((s) => ({ ...s, points: s.points.map((p) => ({ ...p, price: amount(p.price) })) }));
  // One unit is one pixel, so the words keep their size on every screen.
  const [W, setW] = useState(1000);
  useEffect(() => {
    if (!plot.current) return;
    const watch = new ResizeObserver(([box]) => setW(Math.max(280, Math.round(box!.contentRect.width))));
    watch.observe(plot.current);
    return () => watch.disconnect();
  }, []);
  const [at, setAt] = useState<number | null>(null);
  const weeks = [...new Set(series.flatMap((s) => s.points.map((p) => p.week)))].sort();
  const all = series.flatMap((s) => s.points.map((p) => p.price));
  const step = roundStep(Math.max(...all) - Math.min(...all));
  const low = Math.floor(Math.min(...all) / step) * step;
  const high = Math.ceil(Math.max(...all) / step) * step;
  // Room for the longest amount of the axis: "TND 12,000" needs more than "€7".
  const PAD = { ...EDGE, left: 24 + 7.5 * Math.max(money(low, true).length, money(high, true).length) };
  const first = day(weeks[0]!);
  const span = day(weeks.at(-1)!) - first || 1;
  const x = (week: string) => PAD.left + ((day(week) - first) / span) * (W - PAD.left - PAD.right);
  const y = (price: number) => PAD.top + ((high - price) / (high - low || 1)) * (H - PAD.top - PAD.bottom);
  const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const full = new Intl.DateTimeFormat(locale, { day: monthly ? undefined : "numeric", month: monthly ? "long" : "short", year: "numeric", timeZone: "UTC" });
  const ticks = Array.from({ length: Math.round((high - low) / step) + 1 }, (_, i) => low + i * step);
  const months = weeks.filter((w, i) => i > 0 && w.slice(0, 7) !== weeks[i - 1]!.slice(0, 7)).filter((_, i) => i % (W < 560 ? 3 : 1) === 0);
  const week = at === null ? null : weeks[at]!;
  const move = (dx: number) => setAt((v) => Math.min(weeks.length - 1, Math.max(0, (v ?? weeks.length - 1) + dx)));

  return (
    <div className="price-chart">
      <ul className="price-legend">
        {series.map((s) => (
          <li key={s.code} data-code={s.code}><i aria-hidden="true" />{names[s.code]} <b dir="ltr">{money(s.points.at(-1)!.price)}</b></li>
        ))}
      </ul>
      <div
        ref={plot}
        className="price-plot"
        dir="ltr"
        role="group"
        aria-label={label}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          move(e.key === "ArrowLeft" ? -1 : 1);
        }}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - box.left) / box.width) * W;
          let best = 0;
          weeks.forEach((w, i) => { if (Math.abs(x(w) - px) < Math.abs(x(weeks[best]!) - px)) best = i; });
          setAt(best);
        }}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
      >
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          {ticks.map((t) => (
            <g key={t}>
              <line className="price-grid" x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} />
              <text x={PAD.left - 10} y={y(t) + 5} textAnchor="end">{money(t, true)}</text>
            </g>
          ))}
          {months.map((w) => (
            <text key={w} x={x(w)} y={H - 8} textAnchor="middle">{month.format(day(w))}</text>
          ))}
          {week && <line className="price-cross" x1={x(week)} x2={x(week)} y1={PAD.top} y2={H - PAD.bottom} />}
          {series.map((s) => {
            const point = week ? s.points.find((p) => p.week === week) : undefined;
            return (
              <g key={s.code} data-code={s.code}>
                <polyline className="price-line" points={s.points.map((p) => `${x(p.week).toFixed(1)},${y(p.price).toFixed(1)}`).join(" ")} />
                {point && <circle cx={x(point.week)} cy={y(point.price)} r={5} />}
              </g>
            );
          })}
        </svg>
        {week && (
          <div className="price-tip" role="status" data-side={x(week) > W / 2 ? "left" : "right"} style={{ left: `${(x(week) / W) * 100}%` }}>
            <b>{full.format(day(week))}</b>
            {series.map((s) => {
              const point = s.points.find((p) => p.week === week);
              return point ? <span key={s.code} data-code={s.code}><i aria-hidden="true" />{names[s.code]}<strong>{money(point.price)}</strong></span> : null;
            })}
          </div>
        )}
      </div>
    </div>
  );
}
