"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt, intlLocale } from "@/lib/studio/i18n/format";
import {
  cutLabel, labelHeight, LABEL_ACCEPT, LabelFileError, MAX_LABEL_MM, MIN_LABEL_MM, openLabel, readLabel, saveLabelFile, suggestSize,
  type LabelFileProblem, type OpenedLabel,
} from "@/lib/studio/ready-label";
import type { ReadyFile, ReadyLabel } from "@/lib/studio/types";

/** One file of the label as the form holds it: opened, with the size its owner gives it. */
type Slot = { opened: OpenedLabel; width: string; bleed: string };
type Place = ReadyFile["place"];

const numberOf = (text: string) => Number(text.trim().replace(",", "."));
const sizeOf = (slot: Slot) => {
  const widthMm = numberOf(slot.width);
  const bleedMm = Math.min(10, Math.max(0, numberOf(slot.bleed) || 0));
  const heightMm = widthMm > 0 ? labelHeight(slot.opened, widthMm, bleedMm) : 0;
  return { widthMm, bleedMm, heightMm, valid: [widthMm, heightMm].every((mm) => mm >= MIN_LABEL_MM && mm <= MAX_LABEL_MM) };
};

/** What the file must be, so a client can ask their designer for the right one. */
export function LabelNeeds({ market, languages }: { market: string; languages: string[] }) {
  const text = useEditorText();
  const t = text.ready;
  const { locale } = useStudioI18n();
  const names = new Intl.DisplayNames([intlLocale(locale)], { type: "language" });
  const wanted = languages.map((l) => names.of(l) ?? l).join(", ") || text.editor.languagesToConfirm;
  const items = [t.needs.format, t.needs.size, t.needs.bleed, t.needs.sharp, { ...t.needs.language, text: fmt(t.needs.language.text, { market, languages: wanted }) }, t.needs.other];
  return (
    <section className="ready-needs">
      <h3>{t.needTitle}</h3>
      <dl>
        {items.map((item) => (
          <div key={item.title}><dt>{item.title}</dt><dd>{item.text}</dd></div>
        ))}
      </dl>
    </section>
  );
}

/**
 * The upload of a ready label: one label round the bottle, or a front with an optional back. The file is
 * opened at once for the preview; saving sends it to the company's files and reads its words.
 */
export function LabelUpload({ area, languages, brand: firstBrand, firstFile, onPreview, onSave, onBack, backLabel }: {
  /** The bottle's label area in millimetres, when its supplier confirmed it. */
  area: { width: number; height: number } | null;
  /** The market's label languages. */
  languages: string[];
  brand: string;
  /** A label already chosen on the website. */
  firstFile?: File;
  /** The files as they would be on the bottle, or null when none can be shown yet. */
  onPreview?: (files: ReadyFile[] | null) => void;
  /** Saves the project; answers with a message when it could not. */
  onSave: (ready: ReadyLabel, brand: string) => Promise<string | void>;
  onBack?: () => void;
  backLabel?: string;
}) {
  const t = useEditorText().ready;
  const id = useId();
  const [pair, setPair] = useState(false);
  const [slots, setSlots] = useState<Partial<Record<Place, Slot>>>({});
  const [opening, setOpening] = useState<Place | null>(null);
  const [problem, setProblem] = useState<{ place: Place; kind: LabelFileProblem } | null>(null);
  const [brand, setBrand] = useState(firstBrand);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const places: Place[] = pair ? ["front", "back"] : ["wrap"];

  async function pick(place: Place, file: File | undefined) {
    if (!file) return;
    setProblem(null);
    setError("");
    setOpening(place);
    try {
      const opened = await openLabel(file);
      const { widthMm, bleedMm } = suggestSize(opened, place === "wrap" ? area : null);
      setSlots((all) => ({ ...all, [place]: { opened, width: widthMm === null ? "" : String(widthMm), bleed: String(bleedMm) } }));
    } catch (e) {
      setProblem({ place, kind: e instanceof LabelFileError ? e.problem : "broken" });
    }
    setOpening(null);
  }

  // The label brought from the website is opened once.
  const started = useRef(false);
  useEffect(() => {
    if (!firstFile || started.current) return;
    started.current = true;
    void pick("wrap", firstFile);
  }, [firstFile]); // eslint-disable-line react-hooks/exhaustive-deps

  // The preview follows the files and their sizes. Only the number matters: the area is a new object each time.
  const areaWidth = area?.width;
  const show = useRef(onPreview);
  useEffect(() => { show.current = onPreview; });
  useEffect(() => {
    const shown = (pair ? (["front", "back"] as const) : (["wrap"] as const)).flatMap((place) => {
      const slot = slots[place];
      const size = slot && sizeOf(slot);
      // Without a width yet, a picture is still shown, at the usual width of a label.
      if (!slot || (slot.width.trim() && !size!.valid)) return [];
      const widthMm = size!.widthMm || areaWidth || (place === "wrap" ? 170 : 70);
      const bleedMm = size!.bleedMm;
      return [{ place, slot, widthMm, bleedMm }];
    });
    let live = true;
    const urls: string[] = [];
    const timer = setTimeout(async () => {
      const files = await Promise.all(shown.map(async ({ place, slot, widthMm, bleedMm }): Promise<ReadyFile> => {
        const blob = await new Promise<Blob | null>((resolve) => cutLabel(slot.opened, widthMm, bleedMm, 2400).toBlob(resolve, "image/webp", .95));
        const src = URL.createObjectURL(blob ?? new Blob());
        urls.push(src);
        return {
          place, name: slot.opened.file.name, src, widthPx: slot.opened.widthPx, heightPx: slot.opened.heightPx, widthMm,
          heightMm: labelHeight(slot.opened, widthMm, bleedMm), bleedMm, vector: slot.opened.vector,
        };
      }));
      if (live) show.current?.(files.length && files[0]!.place !== "back" ? files : null);
    }, 250);
    return () => {
      live = false;
      clearTimeout(timer);
      // The preview may still be drawing the old picture.
      setTimeout(() => urls.forEach((url) => URL.revokeObjectURL(url)), 5000);
    };
  }, [slots, pair, areaWidth]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const chosen = places.flatMap((place) => (slots[place] ? [{ place, slot: slots[place], size: sizeOf(slots[place]) }] : []));
    if (!chosen.length || chosen[0]!.place === "back") return setError(t.errors.missing);
    if (chosen.some(({ size }) => !size.valid)) return setError(t.errors.width);
    setError("");
    setBusy(fmt(t.reading, { n: 0 }));
    const { text, read } = await readLabel(chosen.map(({ slot }) => slot.opened), languages, (done) => setBusy(fmt(t.reading, { n: Math.round(done * 100) })));
    setBusy(t.uploading);
    try {
      const files: ReadyFile[] = [];
      for (const { place, slot, size } of chosen) files.push(await saveLabelFile(slot.opened, place, size.widthMm, size.bleedMm));
      const failed = await onSave({ files, text, read, confirmed: [] }, brand.trim());
      if (!failed) return;
      setError(failed);
    } catch (e) {
      setError((e as Error).message || t.errors.broken);
    }
    setBusy("");
  }

  return (
    <form className="grid gap-5" onSubmit={submit}>
      <fieldset className="ready-kind" disabled={Boolean(busy)}>
        <legend>{t.kind}</legend>
        {[false, true].map((value) => (
          <label key={String(value)}>
            <input type="radio" name={`${id}-kind`} checked={pair === value} onChange={() => setPair(value)} />
            <span>{value ? t.pair : t.wrap}</span>
          </label>
        ))}
      </fieldset>

      {places.map((place) => {
        const slot = slots[place];
        const size = slot && sizeOf(slot);
        const name = place === "wrap" ? t.file : t[place];
        return (
          <fieldset key={place} className="grid gap-3" disabled={Boolean(busy)}>
            <label className="ready-drop" data-filled={Boolean(slot) || undefined}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void pick(place, e.dataTransfer.files[0]); }}>
              <span className="ready-drop-name">{name}</span>
              <span className="ready-drop-file" role="status">{opening === place ? t.opening : slot ? slot.opened.file.name : <><b>{t.choose}</b> {t.drop}</>}</span>
              {slot && <b>{t.change}</b>}
              <input type="file" className="sr-only" accept={LABEL_ACCEPT} aria-label={name}
                onChange={(e) => { void pick(place, e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            {problem?.place === place && <p role="alert" className="text-sm text-danger">{t.errors[problem.kind]}</p>}
            {slot && size && (
              <>
                {slot.opened.pages > 1 && <p className="text-sm text-gold">{fmt(t.pages, { n: slot.opened.pages })}</p>}
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="field">{t.width}
                    <input className="input" inputMode="decimal" required value={slot.width}
                      onChange={(e) => setSlots((all) => ({ ...all, [place]: { ...slot, width: e.target.value } }))} />
                  </label>
                  <label className="field">{t.bleed}
                    <input className="input" inputMode="decimal" value={slot.bleed}
                      onChange={(e) => setSlots((all) => ({ ...all, [place]: { ...slot, bleed: e.target.value } }))} />
                  </label>
                </div>
                <p className="text-xs text-mid">
                  {size.widthMm > 0 ? fmt(t.height, { h: size.heightMm }) : t.heightEmpty}{slot.opened.pageMm ? ` ${t.fromPdf}` : ""}
                </p>
              </>
            )}
          </fieldset>
        );
      })}

      <label className="field">{t.brand}
        <input className="input" value={brand} maxLength={80} required disabled={Boolean(busy)} onChange={(e) => setBrand(e.target.value)} />
      </label>
      <p className="text-xs text-mid">{t.private}</p>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        {onBack && <button type="button" className="btn btn-outline" disabled={Boolean(busy)} onClick={onBack}>{backLabel}</button>}
        <button type="submit" className="btn" disabled={Boolean(busy || opening)}>{t.save}</button>
        {busy && <p role="status" className="text-sm text-mid">{busy}</p>}
      </div>
    </form>
  );
}
