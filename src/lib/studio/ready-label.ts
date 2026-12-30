import { fitCanvas } from "./canvas-limit";
import type { DesignContent, PanelFace, ReadyFile, ReadyLabel } from "./types";
import type { LabelElement, Layout } from "./layout";
import { LABEL_SIZE } from "./label-artwork";

/**
 * A label designed elsewhere: opening the file, reading its words and turning it into a Studio design. All
 * of it runs in the browser with the tools in public/label-tools (scripts/label-tools.mjs); the file only
 * goes to the Studio server, when its owner saves it.
 */
export const LABEL_ACCEPT = ".pdf,.svg,.png,.jpg,.jpeg,.webp,application/pdf,image/svg+xml,image/png,image/jpeg,image/webp";
export const MAX_LABEL_BYTES = 20 * 1024 * 1024;
/** The size of a label side the Studio accepts, in millimetres. */
export const MIN_LABEL_MM = 10;
export const MAX_LABEL_MM = 700;
const TYPES: Record<string, string> = {
  pdf: "application/pdf", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp",
};
/** Longest side of a PDF or SVG drawn as a picture: 300 dpi for a label up to 40 cm. */
const DRAWN_PX = 4800;
const MIN_PX = 200;
const TOOLS = "/label-tools";

export type LabelFileProblem = "type" | "size" | "broken" | "small";
export class LabelFileError extends Error {
  constructor(readonly problem: LabelFileProblem) { super(problem); }
}

/** A label file that was opened: its picture, and what the file itself says about it. */
export type OpenedLabel = {
  file: File;
  mimeType: string;
  /** The whole page or picture, bleed included. */
  canvas: HTMLCanvasElement;
  widthPx: number;
  heightPx: number;
  vector: boolean;
  /** The page size of a PDF. */
  pageMm?: { width: number; height: number };
  pages: number;
  /** The words a PDF carries as text; empty when they are drawn as shapes, and for pictures. */
  text: string;
};

export async function openLabel(file: File): Promise<OpenedLabel> {
  // Some systems send no type for a PDF or SVG: the extension decides then.
  const mimeType = Object.values(TYPES).includes(file.type) ? file.type : TYPES[file.name.split(".").pop()?.toLowerCase() ?? ""];
  if (!mimeType) throw new LabelFileError("type");
  if (file.size > MAX_LABEL_BYTES) throw new LabelFileError("size");
  try {
    return mimeType === "application/pdf" ? await openPdf(file, mimeType) : await openImage(file, mimeType);
  } catch (error) {
    if (error instanceof LabelFileError) throw error;
    throw new LabelFileError("broken");
  }
}

async function openPdf(file: File, mimeType: string): Promise<OpenedLabel> {
  const pdf = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdf.GlobalWorkerOptions.workerSrc = `${TOOLS}/pdf/pdf.worker.min.mjs`;
  const task = pdf.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    cMapUrl: `${TOOLS}/pdf/cmaps/`, cMapPacked: true,
    standardFontDataUrl: `${TOOLS}/pdf/standard_fonts/`,
    wasmUrl: `${TOOLS}/pdf/wasm/`, iccUrl: `${TOOLS}/pdf/iccs/`,
  });
  try {
    const document_ = await task.promise;
    const page = await document_.getPage(1);
    const full = page.getViewport({ scale: 1 });
    const scale = Math.min(300 / 72, DRAWN_PX / Math.max(full.width, full.height));
    const viewport = page.getViewport({ scale: scale * fitCanvas(full.width * scale, full.height * scale) });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await page.render({ canvas, viewport }).promise;
    const content = await page.getTextContent();
    const text = content.items.map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "")).join("");
    const unit = page.userUnit || 1;
    return {
      file, mimeType, canvas, widthPx: canvas.width, heightPx: canvas.height, vector: true, pages: document_.numPages,
      pageMm: { width: full.width * unit / 72 * 25.4, height: full.height * unit / 72 * 25.4 },
      text: text.replace(/[ \t]+/g, " ").trim(),
    };
  } finally {
    void task.destroy();
  }
}

async function openImage(file: File, mimeType: string): Promise<OpenedLabel> {
  const url = URL.createObjectURL(new Blob([file], { type: mimeType }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const vector = mimeType === "image/svg+xml";
    const [w, h] = [image.naturalWidth || 1000, image.naturalHeight || 1000];
    if (!vector && Math.min(w, h) < MIN_PX) throw new LabelFileError("small");
    const wanted = vector ? DRAWN_PX / 1.5 / Math.max(w, h) : Math.min(1, 8000 / Math.max(w, h));
    const scale = wanted * fitCanvas(w * wanted, h * wanted);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { file, mimeType, canvas, widthPx: vector ? canvas.width : w, heightPx: vector ? canvas.height : h, vector, pages: 1, text: "" };
  } finally {
    URL.revokeObjectURL(url);
  }
}

const round = (mm: number) => Math.round(mm * 10) / 10;

/** The height of the finished label, from its width, its bleed and the shape of the file. */
export function labelHeight(opened: Pick<OpenedLabel, "widthPx" | "heightPx">, widthMm: number, bleedMm: number) {
  return round((widthMm + bleedMm * 2) * opened.heightPx / opened.widthPx - bleedMm * 2);
}

/**
 * The size to suggest: a PDF knows its page size, and a page that is the bottle's label plus the same margin
 * all round has that margin as bleed. A picture for a bottle with a known label area starts from its width.
 */
export function suggestSize(opened: OpenedLabel, area: { width: number; height: number } | null): { widthMm: number | null; bleedMm: number } {
  const page = opened.pageMm;
  if (page) {
    const bleed = area ? [0, 2, 2.5, 3, 4, 5].find((b) => Math.abs(page.width - 2 * b - area.width) < .6 && Math.abs(page.height - 2 * b - area.height) < .6) ?? 0 : 0;
    const widthMm = round(page.width - bleed * 2);
    // Printers and browsers round a page by a fraction of a millimetre: the label is still the bottle's.
    return { widthMm: area && Math.abs(widthMm - area.width) < .6 ? area.width : widthMm, bleedMm: bleed };
  }
  if (!area) return { widthMm: null, bleedMm: 0 };
  const ratio = opened.widthPx / opened.heightPx;
  const bleed = [0, 3].find((b) => Math.abs((area.width + 2 * b) / (area.height + 2 * b) / ratio - 1) < .004) ?? 0;
  return { widthMm: area.width, bleedMm: bleed };
}

/** The finished label: the picture with the bleed cut off, as it will be on the bottle. */
export function cutLabel(opened: OpenedLabel, widthMm: number, bleedMm: number, longest = Infinity) {
  const margin = bleedMm / (widthMm + bleedMm * 2) * opened.canvas.width;
  const w = opened.canvas.width - margin * 2;
  const h = opened.canvas.height - margin * 2;
  const scale = Math.min(1, longest / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  canvas.getContext("2d")!.drawImage(opened.canvas, margin, margin, w, h, 0, 0, canvas.width, canvas.height);
  return canvas;
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) => new Promise<Blob>((resolve, reject) =>
  canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be made."))), type, quality));

/** Sends one file to the company's private Studio files and returns its address, or the server's reason. */
async function upload(blob: Blob, name: string): Promise<string> {
  const res = await fetch("/api/studio/assets/label", {
    method: "POST", headers: { "Content-Type": blob.type, "X-File-Name": encodeURIComponent(name) }, body: blob,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "");
  return data.asset.url as string;
}

/** Saves a label's files: the picture shown in the Studio and, when that is another file, the one to print. */
export async function saveLabelFile(opened: OpenedLabel, place: ReadyFile["place"], widthMm: number, bleedMm: number): Promise<ReadyFile> {
  const same = !opened.vector && !bleedMm;
  let picture: Blob = new Blob([opened.file], { type: opened.mimeType });
  if (!same) {
    const cut = cutLabel(opened, widthMm, bleedMm);
    picture = await toBlob(cut, "image/png");
    if (picture.size > 8 * 1024 * 1024) picture = await toBlob(cut, "image/webp", .92);
  }
  const src = await upload(picture, opened.file.name);
  const original = same ? undefined : await upload(new Blob([opened.file], { type: opened.mimeType }), opened.file.name);
  return {
    place, name: opened.file.name.slice(0, 160), src, ...(original ? { original } : {}),
    widthPx: opened.widthPx, heightPx: opened.heightPx, widthMm, heightMm: labelHeight(opened, widthMm, bleedMm), bleedMm, vector: opened.vector,
  };
}

/** The recognition language of each label language. */
const OCR: Record<string, string> = {
  en: "eng", fr: "fra", de: "deu", es: "spa", it: "ita", pt: "por", nl: "nld", tr: "tur", ar: "ara", ru: "rus", ja: "jpn", ko: "kor", "zh-Hant": "chi_tra", "zh-Hans": "chi_sim",
};
/** A PDF with fewer letters than this has its texts drawn as shapes. */
const ENOUGH_TEXT = 60;
const MAX_TEXT = 12000;

/**
 * The words on the label: from the PDF when it carries them, otherwise by text recognition in the market's
 * languages. `onProgress` gets 0 to 1. A recognition that fails leaves the label unread, never unsaved.
 */
export async function readLabel(opened: OpenedLabel[], languages: string[], onProgress: (done: number) => void): Promise<Pick<ReadyLabel, "text" | "read">> {
  const own = opened.map((label) => label.text).join("\n\n").trim();
  if (opened.every((label) => label.text.replace(/\s/g, "").length >= ENOUGH_TEXT)) return { text: own.slice(0, MAX_TEXT), read: "file" };
  try {
    const { createWorker, PSM } = await textReader();
    const wanted = [...new Set([...languages.map((l) => OCR[l]).filter((l): l is string => Boolean(l)), "eng"])];
    let page = 0;
    const steps = opened.length * 2;
    const worker = await createWorker(wanted, 1, {
      workerPath: `${TOOLS}/ocr/worker.min.js`, corePath: `${TOOLS}/ocr`, langPath: `${TOOLS}/ocr`, workerBlobURL: false,
      logger: (m) => { if (m.status === "recognizing text") onProgress((page + m.progress) / steps); },
    });
    try {
      const texts: string[] = [];
      for (const label of opened) {
        const sheet = readingSheet(label.canvas);
        // Read twice: as columns of text, then as words scattered over the label. Each finds what the other misses.
        for (const mode of [PSM.AUTO, PSM.SPARSE_TEXT]) {
          await worker.setParameters({ tessedit_pageseg_mode: mode });
          texts.push((await worker.recognize(sheet)).data.text);
          page++;
        }
      }
      const text = [own, ...texts].join("\n").replace(/\n{2,}/g, "\n").trim();
      return text ? { text: text.slice(0, MAX_TEXT), read: "ocr" } : { text: "", read: "none" };
    } finally {
      await worker.terminate();
    }
  } catch {
    return own ? { text: own.slice(0, MAX_TEXT), read: "file" } : { text: "", read: "none" };
  }
}

type TextReader = typeof import("tesseract.js");
let reader: Promise<TextReader> | undefined;
/** The text recognition, loaded the first time a label needs it: its own file, outside the site's bundles. */
function textReader() {
  return (reader ??= new Promise<TextReader>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${TOOLS}/ocr/tesseract.min.js`;
    script.onload = () => resolve((window as unknown as { Tesseract: TextReader }).Tesseract);
    script.onerror = () => { reader = undefined; script.remove(); reject(new Error("The text reader did not load.")); };
    document.head.append(script);
  }));
}

/** The label on white, at a size where small print is large enough to be recognised. */
function readingSheet(source: HTMLCanvasElement) {
  const scale = Math.min(3, 3600 / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(source.width * scale);
  canvas.height = Math.round(source.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

// --- The label as a design ------------------------------------------------------------------------

/** Clear space between a front and a back label on the flat view, in millimetres. */
const GAP = 8;

/** The flat sheet of an uploaded label: the one label, or the front with the back beside it. */
function sheetOf(files: ReadyFile[]) {
  const height = Math.max(...files.map((f) => f.heightMm));
  let x = 0;
  const elements = files.map((file): LabelElement => {
    const element: LabelElement = {
      id: `ready-${file.place}`, type: "image", name: file.place, src: file.src, cover: true, locked: true,
      x, y: (height - file.heightMm) / 2, w: file.widthMm, h: file.heightMm,
    };
    x += file.widthMm + GAP;
    return element;
  });
  return { elements, size: { width: x - GAP, height } };
}

/** The design's content with an uploaded label in place of a drawn one. */
export function withReadyLabel(content: DesignContent, ready: ReadyLabel): DesignContent {
  const { elements, size } = sheetOf(ready.files);
  const wrap = ready.files[0]!.place === "wrap";
  const paper = wrap ? "#ffffff" : "transparent";
  const unit: Layout = { elements, size, backgrounds: { back: paper, front: paper, right: paper } };
  // The shipping carton is not part of the label: a new label file leaves it as it is.
  const carton = content.artwork?.carton;
  return { ...content, artwork: { font: "serif", panels: {}, layout: { unit }, ready, ...(carton ? { carton } : {}) } };
}

/** An uploaded label is drawn at its own size, not at the size of the bottle's label area. */
export function readyTemplate<T extends { widthMm: string; heightMm: string }>(template: T, content: DesignContent): T {
  const size = content.artwork?.ready && content.artwork.layout?.unit?.size;
  return size ? { ...template, widthMm: String(size.width), heightMm: String(size.height) } : template;
}

/** One label for the 3D bottle, at its real size. */
export type BottleLabel = { canvas: HTMLCanvasElement; widthMm: number; heightMm: number; back?: boolean };

/** A picture of the label small enough for the 3D view, sharp enough to zoom in. */
export function screenCopy(source: HTMLImageElement | HTMLCanvasElement) {
  const [w, h] = source instanceof HTMLImageElement ? [source.naturalWidth, source.naturalHeight] : [source.width, source.height];
  const scale = Math.min(1, 2048 / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  canvas.getContext("2d")!.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** The six faces for bottles without a real-size model: the front and back labels on their own sides. */
export function pairFaces(front: HTMLCanvasElement, back: HTMLCanvasElement | undefined): Partial<Record<PanelFace, HTMLCanvasElement>> {
  const face = (source?: HTMLCanvasElement) => {
    const canvas = document.createElement("canvas");
    canvas.height = LABEL_SIZE;
    canvas.width = source ? Math.max(1, Math.round(LABEL_SIZE * source.width / source.height)) : 226;
    if (source) canvas.getContext("2d")?.drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas;
  };
  return { front: face(front), back: face(back), right: face(), left: face(), top: face(), bottom: face() };
}

/** An empty label at the bottle's size, to open in Illustrator, Inkscape or Affinity: cut line, bleed and safe area. */
export function emptyLabel({ width, height }: { width: number; height: number }) {
  const bleed = 3;
  const safe = 2;
  const line = (inset: number, colour: string, dash = "") =>
    `<rect x="${bleed + inset}" y="${bleed + inset}" width="${width - inset * 2}" height="${height - inset * 2}" fill="none" stroke="${colour}" stroke-width=".25"${dash && ` stroke-dasharray="${dash}"`}/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width + bleed * 2}mm" height="${height + bleed * 2}mm" viewBox="0 0 ${width + bleed * 2} ${height + bleed * 2}">
<g id="background-with-3mm-bleed"><rect width="${width + bleed * 2}" height="${height + bleed * 2}" fill="#ffffff"/></g>
<g id="your-design"/>
<g id="guides-delete-before-export">${line(0, "#e5007d")}${line(safe, "#0092d0", "2 1.5")}</g>
</svg>
`;
}

// --- From the website to the Studio ---------------------------------------------------------------

const STORE = "olived-ready-label";

function store<T>(mode: IDBTransactionMode, run: (files: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  return new Promise((resolve) => {
    const open = indexedDB.open(STORE, 1);
    open.onupgradeneeded = () => open.result.createObjectStore("files");
    open.onerror = () => resolve(undefined);
    open.onsuccess = () => {
      const request = run(open.result.transaction("files", mode).objectStore("files"));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(undefined);
      request.transaction!.oncomplete = () => open.result.close();
    };
  });
}

/** Removes the kept label: it was saved, dropped, or its owner logs out. */
export const forgetLabel = () => store("readwrite", (files) => files.clear()).catch(() => undefined);

/** The file as its bytes: Safari cannot keep a file itself in a private tab. */
type Kept = { name: string; type: string; bytes: ArrayBuffer };

/** A label tried on the website, kept in this browser until its owner saves it in the Studio. */
export async function keepLabel(file: File) {
  await forgetLabel();
  const kept: Kept = { name: file.name, type: file.type, bytes: await file.arrayBuffer() };
  await store("readwrite", (files) => files.put(kept, "label")).catch(() => undefined);
}

/**
 * The kept label, for the account that is logged in. It belongs to the first account that sees it: on a shared
 * computer another account never gets it, and it is removed instead.
 */
export async function keptLabel(userId: string): Promise<File | undefined> {
  const kept = await store<Kept | File | undefined>("readonly", (files) => files.get("label")).catch(() => undefined);
  if (!kept) return undefined;
  const file = kept instanceof File ? kept : new File([kept.bytes], kept.name, { type: kept.type });
  const owner = await store<string | undefined>("readonly", (files) => files.get("owner")).catch(() => undefined);
  if (owner && owner !== userId) {
    await forgetLabel();
    return undefined;
  }
  if (!owner) await store("readwrite", (files) => files.put(userId, "owner")).catch(() => undefined);
  return file;
}
