"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import { DateField } from "@/components/DateField";
import { fill, type SiteCopy } from "@/content/copy";
import { CARBON, HEATS, LIGHTS, PACKS, storageRisk, type Storage } from "@/content/topic-facts";
import { writeDraftFor } from "@/lib/form-draft";
import { Choices } from "./ContainerPlanner";
import type { VideoSource } from "./HeroVideo";
import { amount, Field, NumberField, ToolFoot } from "./tool-kit";

type Topics = SiteCopy["topics"];
const noop = () => () => {};

/** Opens the contact form of `url` with what the buyer chose here already written in it. */
function useRequest() {
  const router = useRouter();
  return (url: string, values: Parameters<typeof writeDraftFor>[1]) => {
    writeDraftFor(new URL(url, window.location.origin).search, values);
    router.push(url);
  };
}

const GRADES = ["evoo", "organic", "both"] as const;
const PACKINGS = ["bulk", "orzeta", "label"] as const;
type Grade = (typeof GRADES)[number];
type Packing = (typeof PACKINGS)[number];

/** The season request: a grade, a quantity and the delivery months, sent with the contact form. */
export function ReserveOil({ l, locale, contact }: { l: Topics["reserve"]; locale: string; contact: Record<Packing, string> }) {
  const id = useId();
  const request = useRequest();
  const [grade, setGrade] = useState<Grade>("evoo");
  const [packing, setPacking] = useState<Packing>("bulk");
  const [quantity, setQuantity] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  // The months depend on the visitor's day: the server renders none.
  const today = useSyncExternalStore(noop, () => new Date().toISOString().slice(0, 7), () => "");
  const monthLater = (n: number) => {
    const [y, m] = today.split("-").map(Number) as [number, number];
    return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
  };
  const isMonth = (v: string) => /^\d{4}-\d{2}$/.test(v);
  const first = isMonth(from) ? from : today ? monthLater(2) : "";
  const last = isMonth(to) ? to : today ? monthLater(8) : "";
  const serial = (v: string) => Number(v.slice(0, 4)) * 12 + Number(v.slice(5));
  const months = first && last ? serial(last) - serial(first) + 1 : 0;
  const tonnes = amount(quantity);
  const ready = tonnes > 0 && months > 0;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const name = (v: string) => (v ? new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${v}-01T00:00:00Z`)) : "");
  const rows = [
    [l.grade, l.grades[grade]],
    [l.packing, l.packings[packing]],
    [l.quantity, number.format(tonnes)],
    [l.first, name(first)],
    [l.last, name(last)],
  ] as const;

  return (
    <div className="calc tool-spec tool-reserve">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.formTitle}</h3>
        <Choices<Grade> name={`${id}-grade`} legend={l.grade} options={GRADES.map((v) => ({ value: v, label: l.grades[v] }))} value={grade} onChange={setGrade} />
        <Choices<Packing> name={`${id}-packing`} legend={l.packing} options={PACKINGS.map((v) => ({ value: v, label: l.packings[v] }))} value={packing} onChange={setPacking} />
        <NumberField id={`${id}-quantity`} label={l.quantity} value={quantity} onChange={setQuantity} />
        <div className="calc-fields">
          <Field id={`${id}-from`} label={l.first}>
            <DateField kind="month" id={`${id}-from`} className="form-control" min="today" value={first} clearable={false} locale={locale} onChange={setFrom} />
          </Field>
          <Field id={`${id}-to`} label={l.last}>
            <DateField kind="month" id={`${id}-to`} className="form-control" min={first || undefined} value={last} clearable={false} locale={locale} onChange={setTo} />
          </Field>
        </div>
      </section>
      <section className="calc-card tool-sheet-card" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.summaryTitle}</h3>
        {tonnes > 0 && months < 1 && <p className="tool-warn">{l.wrongDates}</p>}
        {tonnes === 0 && <p className="tool-empty">{l.empty}</p>}
        {ready && (
          <>
            <dl className="topic-summary">
              {rows.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            {months > 1 && <p className="tool-ok">{fill(l.perMonth, { tonnes: number.format(tonnes / months) })}</p>}
            <div className="ux-actions">
              <button
                type="button"
                className="ux-button ux-button-primary"
                onClick={() => request(contact[packing], { attached: [l.summaryTitle, ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n"), requiredBy: first })}
              >
                <span>{l.send}</span>
                <i aria-hidden="true">→</i>
              </button>
            </div>
          </>
        )}
        <p className="calc-hint">{l.note}</p>
      </section>
    </div>
  );
}

/**
 * Checks before paying a supplier, ticked by the buyer. Nothing is stored.
 * `send` puts the questions in the message to OLIVED. Without it, the list stays with the buyer.
 */
export function SupplierCheck({ l, askHref, send = true }: { send?: boolean; l: Pick<Topics["fake"], "checks" | "toolHint" | "done" | "results" | "ask" | "reset">; askHref: string }) {
  const id = useId();
  const request = useRequest();
  const [ticked, setTicked] = useState<ReadonlySet<number>>(new Set());
  const total = l.checks.length;
  const n = ticked.size;
  const level = n === total ? "high" : n >= 6 ? "mid" : "low";
  const toggle = (i: number) =>
    setTicked((s) => {
      const next = new Set(s);
      if (!next.delete(i)) next.add(i);
      return next;
    });
  return (
    <div className="calc topic-checks">
      <section className="calc-card" aria-labelledby={`${id}-t`}>
        <div className="tool-check-head">
          <h3 id={`${id}-t`}>{l.toolHint}</h3>
          <p className="tool-progress" aria-live="polite" data-done={n === total}>{fill(l.done, { n, total })}</p>
        </div>
        <div className="tool-meter-bar" aria-hidden="true"><span style={{ width: `${(n / total) * 100}%` }} /></div>
        <ul className="tool-checklist topic-two">
          {l.checks.map((c, i) => (
            <li key={c}>
              <label><input type="checkbox" checked={ticked.has(i)} onChange={() => toggle(i)} /><span>{c}</span></label>
            </li>
          ))}
        </ul>
        <p className={level === "high" ? "tool-ok" : "tool-warn"} data-level={level}>{l.results[level]}</p>
        <div className="ux-actions">
          <button type="button" className="ux-button ux-button-primary" onClick={() => request(askHref, send ? { attached: l.checks.map((c, i) => `${i + 1}. ${c}`).join("\n") } : {})}>
            <span>{l.ask}</span>
            <i aria-hidden="true">→</i>
          </button>
          <button type="button" className="ux-button ux-button-secondary" onClick={() => setTicked(new Set())}><span>{l.reset}</span></button>
        </div>
      </section>
    </div>
  );
}

/** Four questions about the customers, then a taste, the oil to start with and a sample request already written. */
export function TasteFinder({ l, names, contact }: {
  l: Topics["taste"];
  names: Record<"sun" | "grove" | "organic" | "evoo" | "organicEvoo", string>;
  contact: string;
}) {
  const id = useId();
  const request = useRequest();
  const [use, setUse] = useState<keyof typeof l.uses | "">("");
  const [taste, setTaste] = useState<keyof typeof l.tastes | "">("");
  const [organic, setOrganic] = useState<keyof typeof l.organics | "">("");
  const [sale, setSale] = useState<keyof typeof l.sales | "">("");
  const options = <T extends string>(all: Record<T, string>) => (Object.keys(all) as T[]).map((value) => ({ value, label: all[value] }));
  const result = use && taste && organic && sale ? l.results[taste] : null;
  const oil = sale === "orzeta"
    ? organic === "yes" ? names.organic : use === "finish" ? names.grove : names.sun
    : organic === "yes" ? names.organicEvoo : names.evoo;
  return (
    <div className="calc tool-finder topic-taste">
      <section className="calc-card" aria-label={l.title}>
        <Choices<keyof typeof l.uses | ""> name={`${id}-use`} legend={`1 · ${l.use}`} options={options(l.uses)} value={use} onChange={setUse} />
        <Choices<keyof typeof l.tastes | ""> name={`${id}-taste`} legend={`2 · ${l.taste}`} options={options(l.tastes)} value={taste} onChange={setTaste} />
        <Choices<keyof typeof l.organics | ""> name={`${id}-organic`} legend={`3 · ${l.organic}`} options={options(l.organics)} value={organic} onChange={setOrganic} />
        <Choices<keyof typeof l.sales | ""> name={`${id}-sale`} legend={`4 · ${l.sale}`} options={options(l.sales)} value={sale} onChange={setSale} />
      </section>
      <section className="calc-card tool-result" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.resultTitle}</h3>
        {!result ? <p className="calc-hint">{l.empty}</p> : (
          <div className="topic-taste-out">
            {/* How strong the taste is, on three steps. */}
            <div className="topic-taste-bar" data-level={taste} aria-hidden="true"><i /><i /><i /></div>
            <strong>{result.title}</strong>
            <p>{result.text}</p>
            <p className="topic-taste-start"><span>{l.start}</span> {oil}</p>
            {use !== "all" && <p>{use === "cook" ? l.cookNote : l.finishNote}</p>}
            {organic === "yes" && <p>{l.organicNote}</p>}
            <button type="button" className="ux-button ux-button-primary" onClick={() => request(contact, {
              attached: [l.message, `- ${l.start}: ${oil}`, `- ${result.title}`, `- ${l.use} ${l.uses[use as keyof typeof l.uses]}`, `- ${l.organic} ${l.organics[organic as keyof typeof l.organics]}`, `- ${l.sale} ${l.sales[sale as keyof typeof l.sales]}`].join("\n"),
            })}>
              <span>{l.sample}</span>
              <i aria-hidden="true">→</i>
            </button>
          </div>
        )}
      </section>
      <div className="calc-foot">
        <p>{l.note}</p>
        <div className="ux-actions">
          <button type="button" className="ux-button ux-button-secondary" onClick={() => { setUse(""); setTaste(""); setOrganic(""); setSale(""); }}><span>{l.reset}</span></button>
        </div>
      </div>
    </div>
  );
}

/** The supplier file: the buyer ticks the documents, and asks for them with the contact form. */
export function SupplierFile({ l, contact }: { l: Topics["supplierFile"]; contact: string }) {
  const id = useId();
  const request = useRequest();
  const [chosen, setChosen] = useState<ReadonlySet<number>>(new Set());
  const all = l.items.map((_, i) => i);
  const toggle = (i: number) =>
    setChosen((s) => {
      const next = new Set(s);
      if (!next.delete(i)) next.add(i);
      return next;
    });
  const names = all.filter((i) => chosen.has(i)).map((i) => l.items[i]!.title);
  return (
    <div className="calc topic-checks">
      <section className="calc-card" aria-labelledby={`${id}-t`}>
        <div className="tool-check-head">
          <h3 id={`${id}-t`}>{l.toolTitle}</h3>
          <p className="tool-progress" aria-live="polite" data-done={names.length > 0}>{fill(l.chosen, { n: names.length })}</p>
        </div>
        <ul className="topic-docs">
          {l.items.map((x, i) => (
            <li key={x.title}>
              <label data-on={chosen.has(i)}>
                <input type="checkbox" checked={chosen.has(i)} onChange={() => toggle(i)} />
                <span><strong>{x.title}</strong><small>{x.text}</small></span>
              </label>
            </li>
          ))}
        </ul>
        <p className="calc-hint">{l.note}</p>
        <div className="ux-actions">
          <button type="button" className="ux-button ux-button-primary" disabled={names.length === 0} onClick={() => request(contact, { attached: [l.message, ...names.map((x) => `- ${x}`)].join("\n") })}>
            <span>{l.send}</span>
            <i aria-hidden="true">→</i>
          </button>
          <button type="button" className="ux-button ux-button-secondary" onClick={() => setChosen(names.length === all.length ? new Set() : new Set(all))}>
            <span>{names.length === all.length ? l.none : l.all}</span>
          </button>
        </div>
      </section>
    </div>
  );
}

/** Pack, light and temperature: the risk for the oil and what to change (content/topic-facts.ts). */
export function StorageCheck({ l }: { l: Topics["storage"] }) {
  const id = useId();
  const [s, setS] = useState<Storage>({ pack: "clear", light: "shop", heat: "room" });
  const { level, advice } = storageRisk(s);
  return (
    <div className="calc tool-spec">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.toolTitle}</h3>
        <Choices<Storage["pack"]> name={`${id}-pack`} legend={l.pack} options={PACKS.map((v) => ({ value: v, label: l.packs[v] }))} value={s.pack} onChange={(pack) => setS({ ...s, pack })} />
        <Choices<Storage["light"]> name={`${id}-light`} legend={l.light} options={LIGHTS.map((v) => ({ value: v, label: l.lights[v] }))} value={s.light} onChange={(light) => setS({ ...s, light })} />
        <Choices<Storage["heat"]> name={`${id}-heat`} legend={l.heat} options={HEATS.map((v) => ({ value: v, label: l.heats[v] }))} value={s.heat} onChange={(heat) => setS({ ...s, heat })} />
      </section>
      <section className="calc-card tool-sheet-card" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.resultTitle}</h3>
        <div className="topic-risk" data-level={level}>
          <span aria-hidden="true"><i /><i /><i /></span>
          <strong>{l.levels[level]}</strong>
        </div>
        <ul className="co-checks">
          {advice.map((a) => <li key={a}>{l.advice[a]}</li>)}
        </ul>
        <p className="calc-hint">{l.note}</p>
      </section>
    </div>
  );
}

/** Tonnes of oil to tonnes of CO₂e with the figure of the Tunisian study. */
export function CarbonEstimate({ l, locale, askHref }: { l: Topics["carbon"]; locale: string; askHref: string }) {
  const id = useId();
  const [quantity, setQuantity] = useState("20");
  const tonnes = amount(quantity);
  const number = (digits: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits });
  return (
    <div className="calc tool-spec">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.toolTitle}</h3>
        <NumberField id={`${id}-q`} label={l.quantity} value={quantity} onChange={setQuantity} />
      </section>
      <section className="calc-card" aria-live="polite">
        {tonnes === 0 ? <p className="tool-empty">{l.empty}</p> : (
          <p className="topic-big"><strong dir="ltr">{number(1).format(tonnes * CARBON.kgPerKg)}</strong><span>{l.result}</span></p>
        )}
        <p className="co-text">{fill(l.perLitre, { kg: number(1).format(CARBON.kgPerKg * CARBON.density) })}</p>
      </section>
      <ToolFoot note={l.note} href={askHref} label={l.ask} />
    </div>
  );
}

/**
 * The company film with its steps and its own controller: play, a timeline with a mark for each step, the
 * time and full screen. A step starts the film there, and the step being shown is marked. The film has no
 * sound, so there is no volume.
 */
export function FilmChapters({ l, starts, seconds, poster, sources }: { l: Topics["films"]; starts: readonly number[]; seconds: number; poster: string; sources: readonly VideoSource[] }) {
  const video = useRef<HTMLVideoElement>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [length, setLength] = useState<number>(seconds);
  const [full, setFull] = useState(false);
  const [muted, setMuted] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  // The timeline moves with every picture shown, not four times a second as timeupdate does.
  useEffect(() => {
    if (!playing) return;
    let id = requestAnimationFrame(function tick() {
      if (video.current) setAt(video.current.currentTime);
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [playing]);
  useEffect(() => {
    const change = () => setFull(document.fullscreenElement !== null && document.fullscreenElement === screen.current);
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  // A link from a search engine opens the film at its step (?t=24.6).
  useEffect(() => {
    const t = Number(new URLSearchParams(window.location.search).get("t"));
    if (!video.current || !(t > 0 && t < seconds)) return;
    video.current.currentTime = t;
    const id = window.setTimeout(() => setAt(t), 0);
    return () => window.clearTimeout(id);
  }, [seconds]);
  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
  };
  const seek = (second: number) => {
    const v = video.current;
    const to = Math.min(Math.max(second, 0), length);
    if (v) v.currentTime = to;
    setAt(to);
  };
  const toggleFull = () => {
    if (document.fullscreenElement) return void document.exitFullscreen();
    // The iPhone opens only the video itself in full screen, with its own controller.
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (screen.current?.requestFullscreen) void screen.current.requestFullscreen().catch(() => undefined);
    else v?.webkitEnterFullscreen?.();
  };
  const current = starts.findLastIndex((s) => at >= s - 0.05);
  const go = (second: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = second;
    setAt(second);
    void v.play().catch(() => undefined);
  };
  const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  return (
    <div className="topic-film">
      <div className="topic-film-screen" ref={screen} data-playing={playing}>
        {/* It starts only when the visitor asks, so with its sound; the English subtitles are part of the picture. */}
        <video
          ref={video} muted={muted} playsInline preload="none" poster={poster} aria-label={l.title}
          onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setLength(e.currentTarget.duration)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onClick={toggle} onDoubleClick={toggleFull}
        >
          {sources.map((s) => <source key={s.src} {...s} />)}
        </video>
        {!playing && at === 0 && (
          <button type="button" className="topic-film-start" tabIndex={-1} aria-hidden="true" onClick={toggle}>
            <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
          </button>
        )}
        {/* Time runs from left to right in every language. */}
        <div className="topic-film-bar" dir="ltr">
          <button type="button" aria-label={playing ? l.pause : l.play} title={playing ? l.pause : l.play} onClick={toggle}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}</svg>
          </button>
          <span className="topic-film-time">{time(at)} / {time(length)}</span>
          <div className="topic-film-line" style={{ "--at": `${(at / length) * 100}%` } as CSSProperties}>
            {starts.slice(1).map((s) => <i key={s} aria-hidden="true" style={{ left: `${(s / length) * 100}%` }} />)}
            <input
              type="range" min={0} max={length} step={0.1} value={at} aria-label={l.timeline}
              aria-valuetext={`${time(at)} · ${l.chapters[Math.max(current, 0)]}`}
              onChange={(e) => seek(Number(e.target.value))}
              onKeyDown={(e) => {
                const by = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
                if (!by) return;
                e.preventDefault();
                seek(at + by);
              }}
            />
          </div>
          <button type="button" aria-label={muted ? l.soundOn : l.soundOff} title={muted ? l.soundOn : l.soundOff} onClick={() => setMuted(!muted)}>
            <svg viewBox="0 0 24 24" aria-hidden="true" data-line="true"><path d={muted ? "M4 10v4h3l5 4V6L7 10zM16 9.5l5 5M21 9.5l-5 5" : "M4 10v4h3l5 4V6L7 10zM15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10"} /></svg>
          </button>
          <button type="button" aria-label={full ? l.exitFullScreen : l.fullScreen} title={full ? l.exitFullScreen : l.fullScreen} onClick={toggleFull}>
            <svg viewBox="0 0 24 24" aria-hidden="true" data-line="true"><path d={full ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"} /></svg>
          </button>
        </div>
      </div>
      <ol>
        {l.chapters.map((c, i) => (
          <li key={c}>
            <button type="button" aria-current={i === current && (playing || at > 0) ? "step" : undefined} onClick={() => go(starts[i]!)}>
              <span dir="ltr">{time(starts[i]!)}</span>
              <strong>{c}</strong>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A text to quote, with a button that copies it. */
export function CopyText({ text, label, done, rows = 2, name = label }: { text: string; label: string; done: string; rows?: number; name?: string }) {
  const [copied, setCopied] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Without the permission the text is selected, ready for Ctrl+C.
      area.current?.select();
    }
  };
  return (
    <div className="topic-copy">
      <textarea ref={area} className="form-control" rows={rows} readOnly value={text} aria-label={name} onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="ux-button ux-button-primary" onClick={copy}><span>{copied ? done : label}</span> <i aria-hidden="true">{copied ? "✓" : "→"}</i></button>
      <span className="sr-only" role="status">{copied ? done : ""}</span>
    </div>
  );
}
