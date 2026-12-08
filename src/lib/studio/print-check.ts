import type { Layout, LabelSize } from "./layout";
import { SAFE_MARGIN } from "./layout";
import type { DesignContent } from "./types";

/** Extra artwork printed past the trim line, cut off after printing. */
export const BLEED_MM = 3;
/** Below this, a photo or logo looks soft in print; below the second, visibly pixelated. */
export const GOOD_DPI = 300;
export const LOW_DPI = 150;

export type PrintIssue =
  | { kind: "outside"; level: "error"; element: string }
  | { kind: "safe"; level: "warning"; element: string; mm: number }
  | { kind: "resolution"; level: "error" | "warning"; element: string; dpi: number }
  | { kind: "colour"; level: "warning"; colour: string };

export type PrintReport = { issues: PrintIssue[]; images: number; colours: number };

/** A readable name for an element in the list of issues. */
function nameOf(e: Layout["elements"][number]) {
  if (e.name) return e.name;
  if (e.field) return e.field;
  if (e.text) return e.text.length > 28 ? `${e.text.slice(0, 27)}…` : e.text;
  return e.type;
}

function hsv(hex: string) {
  const v = hex.replace("#", "");
  const full = v.length === 3 ? [...v].map((c) => c + c).join("") : v.slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
}

/**
 * Screens show RGB; presses print CMYK, which cannot reach very bright, saturated blues, greens,
 * purples and oranges. This flags those, so the client is not surprised by a duller print. Yellows
 * and dark or muted colours print as they look.
 */
export function mayShiftInCmyk(hex: string) {
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(hex)) return false;
  const { h, s, v } = hsv(hex);
  const yellow = h >= 40 && h <= 70;
  return !yellow && s >= .75 && v >= .7;
}

/** The colours the label uses: its palette, panel backgrounds, and every visible element's colours. */
function coloursOf(content: DesignContent, layout: Layout) {
  const found = new Set<string>([content.colors.primary, content.colors.secondary]);
  for (const c of Object.values(layout.backgrounds ?? {})) if (c) found.add(c);
  for (const e of layout.elements) {
    if (e.hidden) continue;
    for (const c of [e.color, e.fill, e.stroke, e.tint]) if (c) found.add(c);
  }
  return [...found].map((c) => c.toLowerCase());
}

/**
 * Checks the unit label before a print export: nothing important cut at the trim, texts and logos
 * inside the safe margin, images sharp enough at their printed size, and colours that may print
 * differently in CMYK. Shapes and backgrounds may run to the edge: the bleed extends them.
 */
export function checkPrint(content: DesignContent, layout: Layout, size: LabelSize, loaded: Map<string, HTMLImageElement | null>): PrintReport {
  const issues: PrintIssue[] = [];
  let images = 0;
  for (const e of layout.elements) {
    if (e.hidden || e.type === "shape") continue;
    const name = nameOf(e);
    const left = e.x;
    const top = e.y;
    const right = size.width - (e.x + e.w);
    const bottom = size.height - (e.y + e.h);
    const closest = Math.min(left, top, right, bottom);
    // A rotated element's box is only roughly where it prints, so it gets the margin check only.
    if (closest < -0.2 && !e.rotation) issues.push({ kind: "outside", level: "error", element: name });
    else if (closest < SAFE_MARGIN - 0.05) issues.push({ kind: "safe", level: "warning", element: name, mm: Math.max(0, Math.round(closest * 10) / 10) });

    if (e.type === "image" && e.src) {
      images++;
      const image = loaded.get(e.src);
      // Vector logos (SVG) are sharp at any size.
      if (!image || /\.svg($|\?)|^data:image\/svg/i.test(e.src)) continue;
      const dpi = Math.round(Math.min(image.naturalWidth / (e.w / 25.4), image.naturalHeight / (e.h / 25.4)));
      if (dpi < LOW_DPI) issues.push({ kind: "resolution", level: "error", element: name, dpi });
      else if (dpi < GOOD_DPI) issues.push({ kind: "resolution", level: "warning", element: name, dpi });
    }
  }
  const colours = coloursOf(content, layout);
  for (const colour of colours) if (mayShiftInCmyk(colour)) issues.push({ kind: "colour", level: "warning", colour });
  return { issues, images, colours: colours.length };
}

/**
 * The label with its bleed: the artwork at `pxPerMm`, and around it the edge pixels stretched outwards,
 * so backgrounds and shapes that touch the trim run on past it and no white line shows after cutting.
 */
export function withBleed(label: HTMLCanvasElement, pxPerMm: number, bleedMm = BLEED_MM) {
  const b = Math.round(bleedMm * pxPerMm);
  const { width: w, height: h } = label;
  const canvas = document.createElement("canvas");
  canvas.width = w + b * 2;
  canvas.height = h + b * 2;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(label, b, b);
  // Edges: one pixel row or column stretched across the bleed.
  ctx.drawImage(label, 0, 0, w, 1, b, 0, w, b);
  ctx.drawImage(label, 0, h - 1, w, 1, b, b + h, w, b);
  ctx.drawImage(label, 0, 0, 1, h, 0, b, b, h);
  ctx.drawImage(label, w - 1, 0, 1, h, b + w, b, b, h);
  // Corners: the corner pixel.
  ctx.drawImage(label, 0, 0, 1, 1, 0, 0, b, b);
  ctx.drawImage(label, w - 1, 0, 1, 1, b + w, 0, b, b);
  ctx.drawImage(label, 0, h - 1, 1, 1, 0, b + h, b, b);
  ctx.drawImage(label, w - 1, h - 1, 1, 1, b + w, b + h, b, b);
  return canvas;
}

const MM_TO_PT = 72 / 25.4;

/**
 * The artwork for the PDF, without any loss: the RGB pixels compressed with Flate (like a PNG), so
 * small text and fine lines stay as sharp as they were drawn. Browsers without CompressionStream
 * fall back to a maximum-quality JPEG.
 */
async function encodeImage(canvas: HTMLCanvasElement): Promise<{ filter: "FlateDecode" | "DCTDecode"; bytes: Uint8Array }> {
  if (typeof CompressionStream === "function") {
    const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    const rgb = new Uint8Array(canvas.width * canvas.height * 3);
    // Transparent pixels print on white paper, so they are mixed with white.
    for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
      const a = data[i + 3]! / 255;
      rgb[j] = Math.round(data[i]! * a + 255 * (1 - a));
      rgb[j + 1] = Math.round(data[i + 1]! * a + 255 * (1 - a));
      rgb[j + 2] = Math.round(data[i + 2]! * a + 255 * (1 - a));
    }
    const stream = new Blob([rgb]).stream().pipeThrough(new CompressionStream("deflate"));
    return { filter: "FlateDecode", bytes: new Uint8Array(await new Response(stream).arrayBuffer()) };
  }
  const jpeg = await new Promise<ArrayBuffer>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? blob.arrayBuffer().then(resolve, reject) : reject(new Error("Could not draw the label."))), "image/jpeg", 1);
  });
  return { filter: "DCTDecode", bytes: new Uint8Array(jpeg) };
}
/** Room around the bleed for the crop marks. */
const MARKS_MM = 10;

/**
 * A one-page print PDF: the artwork with its bleed as a lossless image (Flate; JPEG only if the browser cannot compress), with TrimBox and BleedBox
 * set and crop marks at the trim, which is what printers expect. The colours stay RGB: the printer
 * converts them to CMYK with their press profile.
 */
export async function printPdf(artworkWithBleed: HTMLCanvasElement, size: LabelSize, title: string, bleedMm = BLEED_MM): Promise<Blob> {
  const image = await encodeImage(artworkWithBleed);
  const pt = (mm: number) => Math.round(mm * MM_TO_PT * 1000) / 1000;
  const page = { w: size.width + (bleedMm + MARKS_MM) * 2, h: size.height + (bleedMm + MARKS_MM) * 2 };
  const trim = { x: bleedMm + MARKS_MM, y: bleedMm + MARKS_MM };
  const bleed = { x: MARKS_MM, y: MARKS_MM, w: size.width + bleedMm * 2, h: size.height + bleedMm * 2 };
  const box = (x: number, y: number, w: number, h: number) => `[${pt(x)} ${pt(y)} ${pt(x + w)} ${pt(y + h)}]`;

  // Crop marks: short lines in the margin, in line with the trim, kept clear of the bleed.
  const marks: string[] = [];
  const gap = bleedMm + 1;
  const len = MARKS_MM - 2;
  const xs = [trim.x, trim.x + size.width];
  const ys = [trim.y, trim.y + size.height];
  for (const x of xs) {
    marks.push(`${pt(x)} ${pt(trim.y - gap)} m ${pt(x)} ${pt(trim.y - gap - len)} l S`);
    marks.push(`${pt(x)} ${pt(trim.y + size.height + gap)} m ${pt(x)} ${pt(trim.y + size.height + gap + len)} l S`);
  }
  for (const y of ys) {
    marks.push(`${pt(trim.x - gap)} ${pt(y)} m ${pt(trim.x - gap - len)} ${pt(y)} l S`);
    marks.push(`${pt(trim.x + size.width + gap)} ${pt(y)} m ${pt(trim.x + size.width + gap + len)} ${pt(y)} l S`);
  }
  const stream = [
    "q", `${pt(bleed.w)} 0 0 ${pt(bleed.h)} ${pt(bleed.x)} ${pt(bleed.y)} cm`, "/Im0 Do", "Q",
    "q", "0.25 w", "0 0 0 1 K", ...marks, "Q",
  ].join("\n");

  const encoder = new TextEncoder();
  const safeTitle = title.replace(/[^\x20-\x7e]/g, "?").replace(/[()\\]/g, "\\$&").slice(0, 120);
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (chunk: Uint8Array | string) => {
    const bytes = typeof chunk === "string" ? encoder.encode(chunk) : chunk;
    parts.push(bytes);
    length += bytes.length;
  };
  const object = (n: number, body: string | (Uint8Array | string)[]) => {
    offsets[n] = length;
    push(`${n} 0 obj\n`);
    for (const piece of Array.isArray(body) ? body : [body]) push(piece);
    push("\nendobj\n");
  };

  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pt(page.w)} ${pt(page.h)}] /BleedBox ${box(bleed.x, bleed.y, bleed.w, bleed.h)} /TrimBox ${box(trim.x, trim.y, size.width, size.height)} /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  object(4, [`<< /Type /XObject /Subtype /Image /Width ${artworkWithBleed.width} /Height ${artworkWithBleed.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /${image.filter} /Length ${image.bytes.length} >>\nstream\n`, image.bytes, "\nendstream"]);
  object(5, `<< /Length ${encoder.encode(stream).length} >>\nstream\n${stream}\nendstream`);
  object(6, `<< /Title (${safeTitle}) /Producer (OLIVED Studio) /CreationDate (D:${new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14)}Z) >>`);
  const xref = length;
  push(`xref\n0 7\n0000000000 65535 f \n${offsets.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`);
  push(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}
