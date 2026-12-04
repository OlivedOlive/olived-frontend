import { drawBarcode, moduleFor, readBarcode, symbolHeight, symbolModules } from "./barcode";
import { fontFamily, loadFonts } from "./fonts";
import { getArtworkLogo, LABEL_SIZE, TEMPLATE_TEXT_SIZE } from "./label-artwork";
import type { DesignContent, PanelFace, Template } from "./types";

/**
 * The unit label as a set of elements positioned in millimetres, the way a designer works. The editor,
 * the flat preview and the 3D bottle all draw it with renderLabel, so what is edited is what is shown.
 * The element format matches the backend's (designs/validate.ts), which also uses it for the checks.
 */
export type LabelElement = {
  id: string;
  type: "text" | "field" | "image" | "shape";
  name?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation?: number;
  locked?: boolean;
  hidden?: boolean;
  opacity?: number;
  text?: string;
  /** A field element prints the design's field of this key. */
  field?: string;
  font?: string;
  /** Point size. */
  size?: number;
  weight?: 400 | 500 | 600 | 700;
  italic?: boolean;
  color?: string;
  align?: "left" | "center" | "right";
  lineHeight?: number;
  tracking?: number;
  uppercase?: boolean;
  /** "label<TAB>value" rows drawn as two columns. */
  table?: boolean;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;
  padding?: number;
  shape?: "rect" | "ellipse" | "line";
  src?: string;
  /** Barcodes: bar height in millimetres (half the GS1 height when unset), and how the digits are set. */
  barHeight?: number;
  barcodeStyle?: "gs1" | "simple";
};

export type Layout = { elements: LabelElement[]; backgrounds?: Partial<Record<"back" | "front" | "right", string>> };
export type LabelSize = { width: number; height: number };

export const PT = 25.4 / 72; // millimetres per point
export const SAFE_MARGIN = 2;
export const WRAP: ("back" | "front" | "right")[] = ["back", "front", "right"];

export const newId = () => "e" + Math.random().toString(36).slice(2, 10);

/** The unit label's size from the packaging template (supplier-confirmed or illustrative). */
export function labelSize(template: Pick<Template, "widthMm" | "heightMm">): LabelSize {
  const width = Number(template.widthMm) || 170;
  const height = Number(template.heightMm) || 171;
  return { width, height };
}

/** The text an element prints: its own, or the design field it is bound to. */
export function elementText(element: LabelElement, content: DesignContent) {
  const text = element.field ? content.fields[element.field] ?? "" : element.text ?? "";
  return element.uppercase ? text.toLocaleUpperCase() : text;
}

/** The ink of an ORZETA line on its own background, otherwise the design's secondary colour. */
export const inkFor = (content: DesignContent, line: string) => (line ? (line === "grove" ? "#fff9e8" : "#162f25") : content.colors.secondary);

let measurer: CanvasRenderingContext2D | null = null;
/** A canvas to measure text with; on the server, where there is none, an estimate from the font size. */
const measure = (): CanvasRenderingContext2D => {
  if (typeof document === "undefined") {
    let px = 10;
    return {
      set font(value: string) { px = Number(/(\d+(?:\.\d+)?)px/.exec(value)?.[1] ?? 10); },
      measureText: (text: string) => ({ width: text.length * px * .48 }),
    } as unknown as CanvasRenderingContext2D;
  }
  return (measurer ??= document.createElement("canvas").getContext("2d")!);
};

const fontOf = (e: LabelElement, px: number) => `${e.italic ? "italic " : ""}${e.weight ?? 400} ${px}px ${fontFamily(e.font)}`;

/** Lines of a text block wrapped to a width, both in millimetres. */
function wrapLines(ctx: CanvasRenderingContext2D, e: LabelElement, text: string, widthMm: number, pxPerMm: number) {
  ctx.font = fontOf(e, (e.size ?? 9) * PT * pxPerMm);
  const max = widthMm * pxPerMm;
  return text.split("\n").flatMap((paragraph) => {
    const lines = [""];
    for (const word of paragraph.split(/\s+/)) {
      const current = lines[lines.length - 1]!;
      const candidate = current ? `${current} ${word}` : word;
      if (current && ctx.measureText(candidate).width > max) lines.push(word);
      else lines[lines.length - 1] = candidate;
    }
    return lines;
  });
}

const lineStep = (e: LabelElement) => (e.size ?? 9) * PT * (e.lineHeight ?? 1.22);

/** The barcode a block prints: the barcode field holding a valid EAN-13, UPC-A or EAN-8 number. */
export function barcodeOf(e: LabelElement, content: DesignContent) {
  if (e.type !== "field" || e.field !== "barcode") return null;
  const status = readBarcode(content.fields.barcode ?? "");
  return status.ok ? status.barcode : null;
}

/** The height a text or field element needs for its content at its width, in millimetres. */
export function textHeight(e: LabelElement, content: DesignContent) {
  const text = elementText(e, content);
  const pad = e.padding ?? 0;
  const barcode = barcodeOf(e, content);
  if (barcode) return symbolHeight(barcode, moduleFor(barcode, e.w - pad * 2), e.barHeight) + pad * 2;
  if (e.table) {
    const ctx = measure();
    let total = 0;
    for (const row of text.split("\n")) {
      const [label, value] = row.split("\t");
      if (value === undefined) {
        total += wrapLines(ctx, e, label ?? "", e.w - pad * 2, 10).length * lineStep(e);
        continue;
      }
      ctx.font = fontOf(e, (e.size ?? 9) * PT * 10);
      const valueMm = Math.min((e.w - pad * 2) * .45, ctx.measureText(value).width / 10);
      total += wrapLines(ctx, e, label ?? "", e.w - pad * 2 - valueMm - 1.5, 10).length * lineStep(e) + .8;
    }
    return total + pad * 2;
  }
  return wrapLines(measure(), e, text, e.w - pad * 2, 10).length * lineStep(e) + pad * 2;
}

const textual = (e: LabelElement) => e.type === "text" || e.type === "field";

/**
 * The narrowest width a text block can take without a word running past its edges, in millimetres:
 * the widest single word (words never break), with the letter spacing and the padding.
 * Barcodes and tables size themselves, so they need nothing here.
 */
function minTextWidth(e: LabelElement, content: DesignContent) {
  if (e.table || barcodeOf(e, content)) return 0;
  const ctx = measure();
  const px = (e.size ?? 9) * PT * 10;
  ctx.font = fontOf(e, px);
  let widest = 0;
  for (const word of elementText(e, content).split(/\s+/)) {
    if (!word) continue;
    widest = Math.max(widest, ctx.measureText(word).width + Array.from(word).length * (e.tracking ?? 0) * px);
  }
  return widest ? widest / 10 + (e.padding ?? 0) * 2 + .4 : 0;
}

/**
 * Text blocks follow their wording, like text frames set to auto-height: the height fits the lines,
 * and the frame widens when a word would not fit, so the text never spills out of its selection.
 * A wider frame grows from its alignment: centred text stays centred, right-aligned text keeps its right edge.
 */
export function fitLayout(layout: Layout, content: DesignContent): Layout {
  let changed = false;
  const elements = layout.elements.map((e) => {
    if (!textual(e)) return e;
    let next = e;
    const need = Math.ceil(minTextWidth(e, content) * 20) / 20;
    if (need > e.w + .01) {
      const grow = need - e.w;
      const arabic = ARABIC_FIRST.test(elementText(e, content));
      const align = e.align ?? (arabic ? "right" : "left");
      const x = align === "center" ? e.x - grow / 2 : align === "right" ? e.x - grow : e.x;
      next = { ...next, w: need, x: Math.round(x * 20) / 20 };
    }
    const h = Math.max(1, Math.round(textHeight(next, content) * 100) / 100);
    if (next === e && Math.abs(h - e.h) < .01) return e;
    changed = true;
    return { ...next, h };
  });
  return changed ? { ...layout, elements } : layout;
}

// --- Starting layout from the market template -----------------------------------------------------

/** Field keys in the order of the real ORZETA labels, per panel. */
const BACK = ["foodType", "storage", "ingredients", "producer", "organicControl", "productionDate", "bestBefore", "lot", "destinationCountry", "marks"];
const RIGHT = ["categoryStatement", "nutrition"];
const BOXED = ["importer", "barcode"];

/**
 * The smallest point size the starting layout uses. 9 pt in Roboto Condensed gives a 1.6 mm x-height,
 * the strictest market minimum (US and Canada), so a new label passes the text height check everywhere.
 */
export const MIN_TEMPLATE_PT = 9;

/** Body text size of a wrap panel this wide, in points: in proportion to the panel, never under the minimum. */
export const templateBodySize = (panelMm: number) => Math.max(MIN_TEMPLATE_PT, Math.round(panelMm * TEMPLATE_TEXT_SIZE / 100 / PT * 10) / 10);
/** A side column too long for a small label steps down to this size at most (a 1.2 mm x-height, the EU minimum). */
const SMALLEST_TEMPLATE_PT = 6.5;

/**
 * The label as the market template lays it out, as editable elements: the information panel on the left,
 * the front with a clear order (brand, product name, origin and claim, net quantity at the foot), and the
 * nutrition panel on the right. Headings use display typefaces and body text a condensed one, so the eye
 * finds the product name first. Every block stays inside its panel.
 */
export function templateLayout(content: DesignContent, template: Template & { variant?: { product: { slug: string } } }, line: string): Layout {
  const { width, height } = labelSize(template);
  const panel = width / 3;
  const margin = Math.max(SAFE_MARGIN + .4, panel * .07);
  const inner = panel - margin * 2;
  const body = templateBodySize(panel);
  const top = SAFE_MARGIN + 1;
  const gap = body * PT * .4;
  const ink = inkFor(content, line);
  const base = { font: "roboto-condensed", size: body, color: ink, lineHeight: 1.15 };
  const has = (key: string) => Boolean(content.fields[key]?.trim());
  const elements: LabelElement[] = [];
  /** Lowers a heading's size until its longest word fits the panel, never under the minimum. */
  const fitSize = (e: LabelElement) => {
    let size = e.size ?? body;
    while (size > MIN_TEMPLATE_PT && minTextWidth({ ...e, size }, content) > e.w) size = Math.max(MIN_TEMPLATE_PT, Math.round((size - .5) * 10) / 10);
    return size;
  };
  const add = (e: Omit<LabelElement, "id" | "h"> & { h?: number }) => {
    // Stable ids, so the starting layout keeps its selection while the client fills in fields.
    const element = { id: `t${elements.length}`, h: 1, ...e } as LabelElement;
    if (textual(element)) element.size = fitSize(element);
    element.h = e.h ?? Math.max(2, textHeight(element, content));
    elements.push(element);
    return element;
  };
  const stack = (keys: string[], left: number, start: number, size: number, extra: (key: string) => Partial<LabelElement> = () => ({})) => {
    let y = start;
    for (const key of keys.filter(has)) {
      const e = add({ type: "field", field: key, x: left, y, w: inner, ...base, size, ...extra(key) });
      y += e.h + size * PT * .4;
    }
    return y;
  };
  /**
   * Lays out a side column at the body size, then a half point smaller each time it would run off the
   * foot of the label, down to the smallest size, so a small label keeps every block on the label.
   */
  const fitColumn = (build: (size: number) => number) => {
    const mark = elements.length;
    for (let size = body; ; size = Math.max(SMALLEST_TEMPLATE_PT, Math.round((size - .5) * 10) / 10)) {
      elements.length = mark;
      if (build(size) <= height - SAFE_MARGIN || size <= SMALLEST_TEMPLATE_PT) return;
    }
  };

  // Left side: product information, then the importer and barcode in white boxes.
  fitColumn((size) => {
    let y = stack(BACK, margin, top, size);
    for (const key of BOXED.filter(has)) {
      const e = add({ type: "field", field: key, x: margin, y, w: inner, ...base, size, color: "#1c1a16", fill: "#ffffff", padding: 1.2, radius: .6 });
      y += e.h + size * PT * .55;
    }
    return y;
  });

  // Front: brand (or logo), a short rule, the product names, origin and claim; net quantity at the foot.
  const fx = panel + margin;
  const centred = { x: fx, w: inner, align: "center" as const };
  const logo = getArtworkLogo(content, line, template.variant?.product.slug ?? "");
  let front = top + panel * .06;
  if (logo) {
    const logoHeight = panel * .55;
    add({ type: "image", name: "Logo", src: logo, x: width / 2 - panel * .32, y: front, w: panel * .64, h: logoHeight });
    front += logoHeight + gap * 2;
  } else if (has("brandName")) {
    const e = add({
      type: "field", field: "brandName", name: "Brand", y: front, ...centred, ...base,
      font: "playfair", size: Math.round(body * 2.1), weight: 700, uppercase: true, tracking: .06, lineHeight: 1.05,
    });
    front = e.y + e.h + gap * 1.5;
  }
  add({
    type: "shape", shape: "line", name: "Rule", x: width / 2 - panel * .14, y: front, w: panel * .28, h: .6,
    stroke: content.colors.secondary, strokeWidth: .25, opacity: .8,
  });
  front += .6 + gap * 2.5;
  const names: [string, Partial<LabelElement>][] = [
    ["productName", { font: "montserrat", size: Math.round(body * 1.45 * 2) / 2, weight: 700, lineHeight: 1.08 }],
    ["productNameFr", { font: "montserrat", size: Math.round(body * 1.1 * 2) / 2, weight: 500, lineHeight: 1.1 }],
    ["productNameAr", { font: "noto-naskh-arabic", size: Math.round(body * 1.3 * 2) / 2, weight: 700, lineHeight: 1.2 }],
  ];
  for (const [key, style] of names.filter(([key]) => has(key))) {
    const e = add({ type: "field", field: key, y: front, ...centred, ...base, ...style });
    front = e.y + e.h + gap;
  }
  front += gap * 2;
  if (has("origin")) {
    const e = add({ type: "field", field: "origin", y: front, ...centred, ...base, uppercase: true, tracking: .05 });
    front = e.y + e.h + gap * 2;
  }
  if (has("claim")) {
    add({ type: "field", field: "claim", y: front, ...centred, ...base, font: "playfair", italic: true, size: Math.round(body * 1.1 * 2) / 2, color: content.colors.secondary });
  }
  // The foot of the front, from the bottom up: net quantity, then the line signature above it.
  let foot = height - SAFE_MARGIN - 1;
  if (has("netQuantity")) {
    const quantity = { type: "field" as const, field: "netQuantity", y: 0, ...centred, ...base, font: "montserrat", size: Math.round(body * 1.5 * 2) / 2, weight: 700 as const };
    const h = Math.max(2, textHeight({ id: "", h: 1, ...quantity, size: fitSize({ id: "", h: 1, ...quantity }) }, content));
    foot -= h;
    add({ ...quantity, y: foot });
    foot -= gap * 1.5;
  }
  if (line) {
    const signature = {
      type: "text" as const, name: "Signature", text: line[0]!.toUpperCase() + line.slice(1) + " Signature", y: 0, ...centred, ...base,
      size: Math.round(body * 1.2), italic: true, weight: 700 as const, color: content.colors.secondary, font: "cormorant",
    };
    const h = Math.max(2, textHeight({ id: "", h: 1, ...signature }, content));
    add({ ...signature, y: foot - h });
  }

  // Right side: brand, category statement, nutrition table and website.
  fitColumn((size) => {
    let right = top;
    if (has("brandName")) {
      const e = add({ type: "field", field: "brandName", name: "Brand", x: panel * 2 + margin, y: right, w: inner, ...base, font: "playfair", size: Math.round(Math.max(body, size) * 1.6), weight: 700 });
      right += e.h + gap * 1.5;
    }
    right = stack(RIGHT, panel * 2 + margin, right, size, (key) => (key === "nutrition" ? { table: true } : {}));
    if (line) right = add({ type: "text", name: "Website", text: "www.orzeta.com", x: panel * 2 + margin, y: right, w: inner, ...base, size }).y + 4;
    return right;
  });

  return { elements };
}

// --- Drawing ------------------------------------------------------------------------------------

const images = new Map<string, Promise<HTMLImageElement | null>>();

/** Loads an image once; a missing image draws nothing rather than breaking the label. */
export function loadImage(src: string) {
  let image = images.get(src);
  if (!image) {
    image = new Promise((resolve) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => resolve(null);
      element.src = src;
    });
    images.set(src, image);
  }
  return image;
}

/** Everything a layout needs before it can be drawn: its typefaces and its images. */
export async function prepare(layout: Layout) {
  await loadFonts();
  const loaded = await Promise.all(layout.elements.filter((e) => e.type === "image" && e.src).map(async (e) => [e.src!, await loadImage(e.src!)] as const));
  return new Map(loaded);
}

const ARABIC_FIRST = /^[^A-Za-z؀-ۿ]*[؀-ۿ]/;

function drawText(ctx: CanvasRenderingContext2D, e: LabelElement, content: DesignContent, s: number) {
  const pad = (e.padding ?? 0) * s;
  const px = (e.size ?? 9) * PT * s;
  const step = lineStep(e) * s;
  const left = pad;
  const width = e.w * s - pad * 2;
  ctx.fillStyle = e.color ?? "#1c1a16";
  ctx.font = fontOf(e, px);
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(e.tracking ?? 0) * px}px`;
  let y = pad;
  const row = (text: string, x0: number, w: number, align: LabelElement["align"]) => {
    const arabic = ARABIC_FIRST.test(text);
    ctx.direction = arabic ? "rtl" : "ltr";
    const a = align ?? (arabic ? "right" : "left");
    ctx.textAlign = a;
    ctx.fillText(text, a === "center" ? x0 + w / 2 : a === "right" ? x0 + w : x0, y + px * .82);
  };
  const text = elementText(e, content);
  if (e.table) {
    ctx.strokeStyle = e.color ?? "#1c1a16";
    ctx.lineWidth = Math.max(.6, .15 * s);
    for (const line of text.split("\n")) {
      const [label, value] = line.split("\t");
      if (value === undefined) {
        for (const part of wrapLines(ctx, e, label ?? "", e.w - (e.padding ?? 0) * 2, s)) { row(part, left, width, e.align); y += step; }
        continue;
      }
      ctx.font = fontOf(e, px);
      const valueWidth = Math.min(width * .45, ctx.measureText(value).width);
      const start = y;
      for (const part of wrapLines(ctx, e, label ?? "", (width - valueWidth) / s - 1.5, s)) { row(part, left, width - valueWidth - 1.5 * s, "left"); y += step; }
      const end = y;
      y = start;
      row(value, left, width, "right");
      y = end + .2 * s;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + width, y);
      ctx.stroke();
      y += .6 * s;
    }
  } else {
    for (const part of wrapLines(ctx, e, text, e.w - (e.padding ?? 0) * 2, s)) { row(part, left, width, e.align); y += step; }
  }
  ctx.direction = "ltr";
}

function drawElement(ctx: CanvasRenderingContext2D, e: LabelElement, content: DesignContent, s: number, loaded: Map<string, HTMLImageElement | null>) {
  if (e.hidden) return;
  ctx.save();
  ctx.globalAlpha = e.opacity ?? 1;
  ctx.translate((e.x + e.w / 2) * s, (e.y + e.h / 2) * s);
  ctx.rotate(((e.rotation ?? 0) * Math.PI) / 180);
  ctx.translate((-e.w / 2) * s, (-e.h / 2) * s);
  const w = e.w * s;
  const h = e.h * s;
  if (e.type === "shape" || ((e.type === "text" || e.type === "field") && (e.fill || e.stroke))) {
    ctx.beginPath();
    if (e.shape === "ellipse") ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    else if (e.shape === "line") { ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); }
    else ctx.roundRect(0, 0, w, h, (e.radius ?? 0) * s);
    if (e.fill && e.shape !== "line") { ctx.fillStyle = e.fill; ctx.fill(); }
    if (e.stroke || e.shape === "line") {
      ctx.strokeStyle = e.stroke ?? e.fill ?? "#1c1a16";
      ctx.lineWidth = Math.max(.5, (e.strokeWidth ?? .3) * s);
      ctx.stroke();
    }
  }
  if (e.type === "image" && e.src) {
    const image = loaded.get(e.src);
    if (image) {
      const ratio = Math.min(w / image.naturalWidth, h / image.naturalHeight);
      const iw = image.naturalWidth * ratio;
      const ih = image.naturalHeight * ratio;
      ctx.drawImage(image, (w - iw) / 2, (h - ih) / 2, iw, ih);
    }
  }
  const barcode = barcodeOf(e, content);
  if (barcode) {
    // The number becomes bars and digits, centred in the block, sized by the block's width.
    const pad = e.padding ?? 0;
    const moduleMm = moduleFor(barcode, e.w - pad * 2);
    const width = symbolModules(barcode) * moduleMm;
    // Scanners need dark bars on a light ground, whatever the label colour.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect((pad + (e.w - pad * 2 - width) / 2) * s, pad * s, width * s, symbolHeight(barcode, moduleMm, e.barHeight) * s);
    drawBarcode(ctx, barcode, (pad + (e.w - pad * 2 - width) / 2) * s, pad * s, moduleMm, s, fontFamily("inter"), "#000000", e.barHeight, e.barcodeStyle);
  } else if (e.type === "text" || e.type === "field") drawText(ctx, e, content, s);
  ctx.restore();
}

/** Draws the whole unit label at `pxPerMm` pixels per millimetre. */
export function renderLabel(canvas: HTMLCanvasElement, content: DesignContent, layout: Layout, size: LabelSize, pxPerMm: number, loaded: Map<string, HTMLImageElement | null>) {
  canvas.width = Math.round(size.width * pxPerMm);
  canvas.height = Math.round(size.height * pxPerMm);
  const ctx = canvas.getContext("2d")!;
  WRAP.forEach((face, index) => {
    ctx.fillStyle = layout.backgrounds?.[face] ?? content.colors.primary;
    ctx.fillRect(Math.floor((size.width * index) / 3 * pxPerMm), 0, Math.ceil(size.width / 3 * pxPerMm) + 1, canvas.height);
  });
  for (const element of layout.elements) drawElement(ctx, element, content, pxPerMm, loaded);
  return canvas;
}

/** The three wrap panels of the unit label, at the resolution the 3D preview and the flat view use. */
export async function renderWrapFaces(content: DesignContent, layout: Layout, size: LabelSize): Promise<Partial<Record<PanelFace, HTMLCanvasElement>>> {
  const loaded = await prepare(layout);
  const full = renderLabel(document.createElement("canvas"), content, layout, size, LABEL_SIZE / size.height, loaded);
  const third = full.width / 3;
  return Object.fromEntries(WRAP.map((face, index) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(third);
    canvas.height = full.height;
    canvas.getContext("2d")!.drawImage(full, index * third, 0, third, full.height, 0, 0, canvas.width, canvas.height);
    return [face, canvas];
  }));
}

/** The design's own layout, or the market template's when it has none yet. */
export function layoutOf(content: DesignContent, template: Template & { variant?: { product: { slug: string } } }, line: string): Layout {
  return (content.artwork?.layout?.unit as Layout | undefined) ?? templateLayout(content, template, line);
}

/** Two blocks overlap, with a little breathing room. */
const overlaps = (a: LabelElement, b: LabelElement, gap = .6) =>
  a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

/**
 * Puts fields back on the label, where the market template places them: same panel, position and style.
 * When that spot is taken, the block goes under the lowest block of its panel instead, so nothing is
 * covered. Fields the template does not place go on the given panel (0 left side, 1 front, 2 right side).
 */
export function placeFields(
  layout: Layout, content: DesignContent, template: Template & { variant?: { product: { slug: string } } }, line: string,
  fields: { key: string; label?: string }[], fallbackPanel: (key: string) => 0 | 1 | 2,
): { layout: Layout; placed: string[] } {
  const { width, height } = labelSize(template);
  const third = width / 3;
  const reference = templateLayout(content, template, line);
  const elements = [...layout.elements];
  const placed: string[] = [];
  for (const { key, label } of fields) {
    if (elements.some((e) => e.field === key && !e.hidden)) continue;
    // A hidden block of the field is simply shown again.
    const hidden = elements.findIndex((e) => e.field === key);
    if (hidden >= 0) {
      elements[hidden] = { ...elements[hidden]!, hidden: false };
      placed.push(elements[hidden]!.id);
      continue;
    }
    const model = reference.elements.find((e) => e.field === key);
    const panel = model ? Math.min(2, Math.floor((model.x + model.w / 2) / third)) : fallbackPanel(key);
    const margin = third * .07;
    let block: LabelElement = model
      ? { ...model, id: newId() }
      : {
        id: newId(), type: "field", field: key, name: label, x: panel * third + margin, y: height * .1, w: third - margin * 2, h: 5,
        font: "roboto-condensed", size: templateBodySize(third), color: inkFor(content, line), lineHeight: 1.15,
        ...(key === "nutrition" ? { table: true } : {}),
      };
    block = { ...block, h: Math.max(2, textHeight(block, content)) };
    const sameSide = elements.filter((e) => !e.hidden && Math.min(2, Math.floor((e.x + e.w / 2) / third)) === panel);
    if (sameSide.some((e) => overlaps(block, e))) {
      const bottom = Math.max(height * .05, ...sameSide.map((e) => e.y + e.h));
      block = { ...block, x: panel * third + margin, w: third - margin * 2, y: Math.round((bottom + 1.2) * 20) / 20 };
      block = { ...block, h: Math.max(2, textHeight(block, content)) };
    }
    elements.push(block);
    placed.push(block.id);
  }
  return { layout: { ...layout, elements }, placed };
}

/**
 * Raises the point size of the blocks of these fields to the size each needs, refits their heights, then
 * moves blocks further down the same side when the bigger text now runs into them. Only blocks below an
 * enlarged one move; background shapes stay where they are.
 */
export function enlargeText(layout: Layout, content: DesignContent, sizes: Record<string, number>, labelWidth: number) {
  const third = labelWidth / 3;
  const grown = new Set<string>();
  let elements = layout.elements.map((e) => {
    const needed = e.field ? sizes[e.field] : undefined;
    if (!needed || (e.size ?? 9) >= needed) return e;
    grown.add(e.id);
    return { ...e, size: needed };
  });
  elements = fitLayout({ ...layout, elements }, content).elements;
  const panelOf = (e: LabelElement) => Math.min(2, Math.max(0, Math.floor((e.x + e.w / 2) / third)));
  const flows = (e: LabelElement) => !e.hidden && e.type !== "shape";
  const moved = new Set(grown);
  const byId = new Map(elements.map((e) => [e.id, e]));
  for (const panel of [0, 1, 2]) {
    const column = elements.filter((e) => flows(e) && panelOf(e) === panel).sort((a, b) => a.y - b.y);
    for (let i = 0; i < column.length; i++) {
      const current = byId.get(column[i]!.id)!;
      for (let j = 0; j < i; j++) {
        const above = byId.get(column[j]!.id)!;
        const sideBySide = current.x < above.x + above.w && above.x < current.x + current.w;
        const touching = current.y < above.y + above.h + .6;
        if (sideBySide && touching && moved.has(above.id)) {
          const next = { ...current, y: Math.round((above.y + above.h + 1) * 20) / 20 };
          byId.set(current.id, next);
          moved.add(current.id);
        }
      }
    }
  }
  return { layout: { ...layout, elements: elements.map((e) => byId.get(e.id) ?? e) }, grown: grown.size };
}
