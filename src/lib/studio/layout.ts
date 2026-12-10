import { drawBarcode, moduleFor, readBarcode, symbolHeight, symbolModules } from "./barcode";
import { THEME_KINDS } from "./label-themes";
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
  /** Images: one colour for the whole logo, keeping its shape (white on a dark label, black on a light one). */
  tint?: string;
  /** Images: the white background around a logo becomes transparent. */
  knockout?: boolean;
  /** Images: fills its whole box, cropped, as a background photo under the text (never counted as an overlap). */
  cover?: boolean;
  /** Text: only the outline of the letters is printed; the inside stays transparent. */
  outline?: boolean;
  /** Barcodes: bar height in millimetres (half the GS1 height when unset), and how the digits are set. */
  barHeight?: number;
  barcodeStyle?: "gs1" | "simple";
};

export type Layout = {
  elements: LabelElement[];
  /** A colour, or "transparent" for a clear label the bottle shows through. */
  backgrounds?: Partial<Record<"back" | "front" | "right", string>>;
  /** The label size the layout was drawn on; when the template's size changes, the layout is scaled to it. */
  size?: LabelSize;
};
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
  // Measured with the letter spacing it is drawn with, so a line never runs past the frame.
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(e.tracking ?? 0) * (e.size ?? 9) * PT * pxPerMm}px`;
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

/**
 * One row of a table ("label<TAB>value"), laid out in a width: the value on the right, the label wrapping
 * on the left. A long value ("3389 kJ / 824 kcal") wraps in up to half the width; when even then the
 * label has no room for its longest word, the row stacks: the label on its lines, the value under it on
 * the right. Measuring and drawing both use this, so the height always matches what is drawn.
 */
function tableRow(ctx: CanvasRenderingContext2D, e: LabelElement, label: string, value: string, widthMm: number, pxPerMm: number) {
  const gap = 1.5;
  ctx.font = fontOf(e, (e.size ?? 9) * PT * pxPerMm);
  const measureMm = (text: string) => ctx.measureText(text).width / pxPerMm;
  const natural = measureMm(value);
  let valueLines = [value];
  let valueMm = natural;
  if (natural > widthMm * .5) {
    valueLines = wrapLines(ctx, e, value, widthMm * .5, pxPerMm);
    valueMm = Math.max(...valueLines.map(measureMm));
  }
  const labelMm = widthMm - valueMm - gap;
  const longest = Math.max(0, ...label.split(/\s+/).filter(Boolean).map(measureMm));
  if (labelMm < Math.max(longest, widthMm * .3)) {
    return { stacked: true, labelLines: wrapLines(ctx, e, label, widthMm, pxPerMm), valueLines: wrapLines(ctx, e, value, widthMm, pxPerMm), labelMm: widthMm };
  }
  return { stacked: false, labelLines: wrapLines(ctx, e, label, labelMm, pxPerMm), valueLines, labelMm };
}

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
      const laid = tableRow(ctx, e, label ?? "", value, e.w - pad * 2, 10);
      const lines = laid.stacked ? laid.labelLines.length + laid.valueLines.length : Math.max(laid.labelLines.length, laid.valueLines.length);
      total += lines * lineStep(e) + .8;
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

  return { elements, size: { width, height } };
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

const variants = new Map<string, HTMLCanvasElement>();
/**
 * A logo as the label prints it: without its white background when asked, then in one colour when a tint is
 * set (the colour fills the logo's own shape, so its outline stays). Made once per logo, colour and option.
 */
export function logoVariant(image: HTMLImageElement, tint?: string, knockout?: boolean): CanvasImageSource {
  if (!tint && !knockout) return image;
  const key = `${image.src}|${tint ?? ""}|${knockout ? 1 : 0}`;
  const cached = variants.get(key);
  if (cached) return cached;
  const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight, 1));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return image;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  if (knockout) {
    try {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const px = data.data;
      for (let i = 0; i < px.length; i += 4) {
        // Near-white pixels fade out, with a soft edge so the logo's outline stays smooth.
        const light = Math.min(px[i]!, px[i + 1]!, px[i + 2]!);
        if (light > 200) px[i + 3] = Math.round(px[i + 3]! * Math.max(0, Math.min(1, (250 - light) / 50)));
      }
      ctx.putImageData(data, 0, 0);
    } catch {
      // An image from another site cannot be read: it keeps its background.
    }
  }
  if (tint) {
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  variants.set(key, canvas);
  return canvas;
}

/** Whether a logo sits on a white box (its corners white and solid), like most JPG logos. */
export async function hasWhiteBackground(src: string): Promise<boolean> {
  const image = await loadImage(src);
  if (!image) return false;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0, 32, 32);
    const px = ctx.getImageData(0, 0, 32, 32).data;
    return [[0, 0], [31, 0], [0, 31], [31, 31]].every(([x, y]) => {
      const i = (y! * 32 + x!) * 4;
      return px[i + 3]! > 240 && Math.min(px[i]!, px[i + 1]!, px[i + 2]!) > 230;
    });
  } catch {
    return false;
  }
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
  if (e.outline) {
    ctx.strokeStyle = e.color ?? "#1c1a16";
    ctx.lineWidth = Math.max(.6, px * .045);
    ctx.lineJoin = "round";
  }
  ctx.font = fontOf(e, px);
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(e.tracking ?? 0) * px}px`;
  let y = pad;
  const row = (text: string, x0: number, w: number, align: LabelElement["align"]) => {
    const arabic = ARABIC_FIRST.test(text);
    ctx.direction = arabic ? "rtl" : "ltr";
    const a = align ?? (arabic ? "right" : "left");
    ctx.textAlign = a;
    const at = a === "center" ? x0 + w / 2 : a === "right" ? x0 + w : x0;
    if (e.outline) ctx.strokeText(text, at, y + px * .82);
    else ctx.fillText(text, at, y + px * .82);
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
      const laid = tableRow(ctx, e, label ?? "", value, width / s, s);
      ctx.font = fontOf(e, px);
      const start = y;
      for (const part of laid.labelLines) { row(part, left, laid.labelMm * s, "left"); y += step; }
      const labelEnd = y;
      // Stacked: the value goes under the label; side by side: it starts on the label's first line.
      if (!laid.stacked) y = start;
      for (const part of laid.valueLines) { row(part, left, width, "right"); y += step; }
      y = Math.max(y, labelEnd) + .2 * s;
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
    if (image && e.cover) {
      // Cropped to fill the box, keeping the middle of the photo.
      const ratio = Math.max(w / image.naturalWidth, h / image.naturalHeight);
      const sw = w / ratio;
      const sh = h / ratio;
      ctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h);
    } else if (image) {
      const ratio = Math.min(w / image.naturalWidth, h / image.naturalHeight);
      const iw = image.naturalWidth * ratio;
      const ih = image.naturalHeight * ratio;
      ctx.drawImage(logoVariant(image, e.tint, e.knockout), (w - iw) / 2, (h - ih) / 2, iw, ih);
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

/** The background of a clear label: no ink, the bottle shows through. */
export const TRANSPARENT = "transparent";

/**
 * Draws the whole unit label at `pxPerMm` pixels per millimetre. A clear panel shows as a checkerboard,
 * the usual sign for "transparent"; as the golden oil seen through it (`clear: "oil"`); or stays truly
 * transparent (`clear: "none"`), for the bottle in 3D and for the print files, where it gets no ink.
 */
export function renderLabel(canvas: HTMLCanvasElement, content: DesignContent, layout: Layout, size: LabelSize, pxPerMm: number, loaded: Map<string, HTMLImageElement | null>, clear: "checker" | "oil" | "none" = "checker") {
  canvas.width = Math.round(size.width * pxPerMm);
  canvas.height = Math.round(size.height * pxPerMm);
  const ctx = canvas.getContext("2d")!;
  WRAP.forEach((face, index) => {
    const x = Math.floor((size.width * index) / 3 * pxPerMm);
    const w = Math.ceil(size.width / 3 * pxPerMm) + 1;
    const background = layout.backgrounds?.[face] ?? content.colors.primary;
    if (background !== TRANSPARENT) {
      ctx.fillStyle = background;
      ctx.fillRect(x, 0, w, canvas.height);
      return;
    }
    // A clear label: nothing is printed there.
    if (clear === "none") return;
    if (clear === "checker") {
      // A dark checkerboard behind light text (a clear label for dark glass), a light one otherwise.
      const inks = layout.elements.filter((e) => (e.type === "text" || e.type === "field") && !e.hidden && !e.fill && /^#[0-9a-f]{6}$/i.test(e.color ?? "")
        && Math.min(2, Math.max(0, Math.floor((e.x + e.w / 2) / (size.width / 3)))) === index).map((e) => e.color!);
      const light = inks.length > 0 && inks.filter((c) => parseInt(c.slice(1, 3), 16) * .299 + parseInt(c.slice(3, 5), 16) * .587 + parseInt(c.slice(5, 7), 16) * .114 > 150).length > inks.length / 2;
      const cell = Math.max(3, 2 * pxPerMm);
      ctx.fillStyle = light ? "#3c3f36" : "#ffffff";
      ctx.fillRect(x, 0, w, canvas.height);
      ctx.fillStyle = light ? "#4d5145" : "#dcdcdc";
      for (let row = 0; row * cell < canvas.height; row++) {
        for (let col = row % 2; col * cell < w; col += 2) ctx.fillRect(x + col * cell, row * cell, Math.min(cell, w - col * cell), cell);
      }
      return;
    }
    // On the bottle: the golden oil seen through the clear film, with a soft shine.
    const oil = ctx.createLinearGradient(x, 0, x + w, canvas.height);
    oil.addColorStop(0, "#efe6c2");
    oil.addColorStop(.45, "#e2d49c");
    oil.addColorStop(1, "#d6c47f");
    ctx.fillStyle = oil;
    ctx.fillRect(x, 0, w, canvas.height);
    ctx.fillStyle = "#ffffff38";
    ctx.fillRect(x + w * .12, 0, w * .06, canvas.height);
  });
  for (const element of layout.elements) drawElement(ctx, element, content, pxPerMm, loaded);
  return canvas;
}

/** The three wrap panels of the unit label, at the resolution the 3D preview and the flat view use. */
export async function renderWrapFaces(content: DesignContent, layout: Layout, size: LabelSize): Promise<Partial<Record<PanelFace, HTMLCanvasElement>>> {
  const loaded = await prepare(layout);
  const full = renderLabel(document.createElement("canvas"), content, layout, size, LABEL_SIZE / size.height, loaded, "none");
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
  return savedLayout(content, template) ?? templateLayout(content, template, line);
}

/** The placeholder size every bottle had before the supplier gave its real one. */
const ILLUSTRATIVE_SIZE: LabelSize = { width: 100, height: 100 };

/**
 * The design's saved layout, fitted to the template's current size. A layout drawn on another size
 * (an older design, from before the supplier gave the label's real size) is scaled to fill the new label.
 */
export function savedLayout(content: DesignContent, template: Pick<Template, "widthMm" | "heightMm" | "zones">): Layout | undefined {
  const saved = content.artwork?.layout?.unit as Layout | undefined;
  if (!saved) return undefined;
  const size = labelSize(template);
  // Layouts saved before sizes were recorded were drawn on the placeholder, if the template now has a supplied size.
  const from = saved.size ?? (template.zones?.geometry === "supplied-size" ? ILLUSTRATIVE_SIZE : size);
  if (Math.abs(from.width - size.width) < .01 && Math.abs(from.height - size.height) < .01) return saved;
  return fitLayout(scaleLayout(saved, from, size), content);
}

/** Scales a layout from one label size to another: positions follow each axis, text and pictures keep their proportions. */
export function scaleLayout(layout: Layout, from: LabelSize, to: LabelSize): Layout {
  const sx = to.width / from.width;
  const sy = to.height / from.height;
  const s = Math.min(sx, sy);
  const r = (n: number) => Math.round(n * 20) / 20;
  const elements = layout.elements.map((e): LabelElement => {
    // Panel backgrounds and rules stretch with the label; everything else keeps its shape around its new centre.
    if (e.type === "shape") {
      return { ...e, x: r(e.x * sx), y: r(e.y * sy), w: r(e.w * sx), h: r(e.h * sy), ...(e.strokeWidth ? { strokeWidth: e.strokeWidth * s } : {}), ...(e.radius ? { radius: e.radius * s } : {}) };
    }
    const cx = (e.x + e.w / 2) * sx;
    const cy = (e.y + e.h / 2) * sy;
    const textual = e.type === "text" || (e.type === "field" && e.field !== "barcode");
    const w = textual ? e.w * sx : e.w * s;
    const h = e.h * s;
    return {
      ...e,
      x: r(cx - w / 2), y: r(cy - h / 2), w: r(w), h: r(h),
      ...(e.size ? { size: Math.round(e.size * s * 2) / 2 } : {}),
      ...(e.padding ? { padding: e.padding * s } : {}),
      ...(e.barHeight ? { barHeight: e.barHeight * s } : {}),
    };
  });
  return { ...layout, elements, size: to };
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

// --- Overlaps and folds ----------------------------------------------------------------------------

/** Blocks that cover each other by less than this, across and down, only touch (as on the server). */
const OVERLAP_MM = .3;
/** Text and pictures can collide; shapes are backgrounds and rules, made to sit under other blocks. */
const flows = (e: LabelElement) => !e.hidden && e.type !== "shape" && !e.rotation && !e.cover;
const covers = (a: LabelElement, b: LabelElement) =>
  Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > OVERLAP_MM && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > OVERLAP_MM;

/**
 * The blocks the client should look at: those on top of another text or picture (the market check
 * refuses to send them), and those running across a fold, which wrap round the bottle.
 */
export function layoutProblems(layout: Layout, labelWidth: number) {
  const list = layout.elements.filter(flows);
  const overlap = new Set<string>();
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      if (covers(list[i]!, list[j]!)) { overlap.add(list[i]!.id); overlap.add(list[j]!.id); }
    }
  }
  const folds = [labelWidth / 3, (labelWidth * 2) / 3];
  const fold = new Set(list.filter((e) => folds.some((f) => e.x < f - .3 && e.x + e.w > f + .3)).map((e) => e.id));
  return { overlap, fold };
}

/**
 * Spaces the blocks out: each block crossing a fold goes inside the panel its centre is on (narrowed to
 * the panel when it is wider), then blocks on top of each other move apart, the lower one down, or the
 * upper one up when the lower one would leave the label. Locked blocks and shapes stay where they are.
 * Only the given panels (0 left side, 1 front, 2 right side) change. Returns the new layout and how
 * many overlaps are left, when there is not enough room.
 */
export function fixOverlaps(layout: Layout, content: DesignContent, size: LabelSize, panels: number[] = [0, 1, 2]) {
  const third = size.width / 3;
  const margin = Math.max(SAFE_MARGIN + .4, third * .07);
  const gap = 1;
  const panelOf = (e: LabelElement) => Math.min(2, Math.max(0, Math.floor((e.x + e.w / 2) / third)));
  const r = (v: number) => Math.round(v * 20) / 20;
  const movable = (e: LabelElement) => flows(e) && !e.locked && panels.includes(panelOf(e));
  const byId = new Map(layout.elements.map((e) => [e.id, e]));

  // Inside one panel.
  for (const e of layout.elements) {
    if (!movable(e)) continue;
    const left = panelOf(e) * third;
    if (e.x >= left + .3 - 1e-6 && e.x + e.w <= left + third - .3 + 1e-6) continue;
    let next = { ...e };
    if (next.w > third - margin * 2) {
      const w = third - margin * 2;
      next = next.type === "image" ? { ...next, w, h: next.h * (w / next.w) } : { ...next, w };
    }
    next.x = r(Math.min(Math.max(next.x, left + margin), left + third - margin - next.w));
    if (textual(next)) next.h = Math.max(1, Math.round(textHeight(next, content) * 100) / 100);
    byId.set(e.id, next);
  }

  // Apart, a few rounds, since moving one block can push it into the next.
  const top = SAFE_MARGIN;
  const bottom = size.height - SAFE_MARGIN;
  for (let round = 0; round < 60; round++) {
    let moved = false;
    const list = [...byId.values()].filter(flows).sort((a, b) => a.y - b.y || a.x - b.x);
    for (let i = 0; i < list.length && !moved; i++) {
      for (let j = i + 1; j < list.length && !moved; j++) {
        const upper = byId.get(list[i]!.id)!;
        const lower = byId.get(list[j]!.id)!;
        if (!covers(upper, lower)) continue;
        const down = upper.y + upper.h + gap - lower.y;
        const up = lower.y - gap - upper.h;
        if (movable(lower) && lower.y + down + lower.h <= bottom) byId.set(lower.id, { ...lower, y: r(lower.y + down) });
        else if (movable(upper) && up >= top) byId.set(upper.id, { ...upper, y: r(up) });
        else continue;
        moved = true;
      }
    }
    if (!moved) break;
  }
  const next = { ...layout, elements: layout.elements.map((e) => byId.get(e.id) ?? e) };
  return { layout: next, left: layoutProblems(next, size.width).overlap.size };
}

// --- Text fitted to a design and a market -------------------------------------------------------------

/**
 * x-height as a share of the font size, per typeface, on the conservative side. Kept equal to X_HEIGHT in
 * the backend's market check (designs/validate.ts), so text sized here passes the check there.
 */
const X_HEIGHT: Record<string, number> = {
  "roboto-condensed": .52, inter: .54, montserrat: .52, oswald: .57, cormorant: .40, playfair: .51, lora: .5,
  "great-vibes": .3, "noto-sans-arabic": .5, "noto-naskh-arabic": .45,
  poppins: .54, raleway: .5, "josefin-sans": .37, cinzel: .45, "bebas-neue": .6, "dm-serif-display": .46,
  "abril-fatface": .45, "libre-baskerville": .5, pacifico: .4, "archivo-black": .52,
};
/** The point size a typeface needs for letters of this x-height, rounded up to half a point. */
export const sizeForXHeight = (mm: number, font: string | undefined) => Math.ceil((mm / PT / (X_HEIGHT[font ?? ""] ?? .3)) * 2) / 2;

/** Where text can sit on each panel (0 left side, 1 front, 2 right side), inside the design's shapes. */
function textAreas(layout: Layout, size: LabelSize) {
  const T = size.width / 3;
  const margin = Math.max(SAFE_MARGIN + .4, T * .07);
  const areas = [0, 1, 2].map((p) => ({ x: p * T + margin, y: SAFE_MARGIN + 1, w: T - margin * 2, h: size.height - (SAFE_MARGIN + 1) * 2 }));
  const panelOf = (e: LabelElement) => Math.min(2, Math.max(0, Math.floor((e.x + e.w / 2) / T)));
  const inset = (p: number, left: number, top: number, right = left, bottom = top) => {
    const a = areas[p]!;
    const x = Math.max(a.x, p * T + left);
    const y = Math.max(a.y, top);
    const x2 = Math.min(a.x + a.w, (p + 1) * T - right);
    const y2 = Math.min(a.y + a.h, size.height - bottom);
    areas[p] = { x, y, w: Math.max(5, x2 - x), h: Math.max(10, y2 - y) };
  };
  for (const e of layout.elements) {
    if (!e.id.startsWith("decor-") || e.hidden) continue;
    const kind = e.id.split("-")[2];
    const p = panelOf(e);
    const role = e.id.split("-")[1];
    // Shapes behind the text ("back"): the text sits over them, on its panel of colour.
    if (role === "back") continue;
    if (role === "card" && (kind === "card" || kind === "cards" || kind === "blocks" || kind === "photo" || kind === "kit" || kind === "check")) {
      inset(p, e.x - p * T + 2.6, e.y + 2.6, (p + 1) * T - (e.x + e.w) + 2.6, size.height - (e.y + e.h) + 2.6);
    } else if (role === "card" && kind === "pill") {
      const r = Math.min(e.radius ?? 0, e.w / 2);
      inset(p, e.x - p * T + e.w * .14, e.y + r * .62, (p + 1) * T - (e.x + e.w) + e.w * .14, size.height - (e.y + e.h) + r * .62);
    } else if (role === "card" && (kind === "arch" || kind === "rainbow")) {
      const r = Math.min(e.radius ?? 0, e.w / 2);
      inset(p, e.x - p * T + 2.4, e.y + r * .55 + 1.5, (p + 1) * T - (e.x + e.w) + 2.4, SAFE_MARGIN + 1);
    } else if (kind === "bands" && e.y < 1) {
      inset(p, 0, e.y + e.h + (p === 1 ? 2.4 : 1.6), 0, p === 1 ? e.h + 2.4 : 0);
    } else if (kind === "stripes") {
      inset(p, e.x < p * T + T / 2 ? e.x - p * T + e.w + 1.4 : 0, 0, e.x > p * T + T / 2 ? (p + 1) * T - e.x + 1.4 : 0, 0);
    } else if (kind === "frame") {
      inset(p, e.x - p * T + 1.8, e.y + 1.8, (p + 1) * T - (e.x + e.w) + 1.8, size.height - (e.y + e.h) + 1.8);
    } else if (kind === "waves" || kind === "tricolour") {
      // These run across the whole label: every panel keeps its text above the waves, between the bands.
      const top = e.y < size.height / 2;
      for (const panel of [0, 1, 2]) inset(panel, 0, top ? e.y + e.h + 1.4 : 0, 0, top ? 0 : size.height - e.y + 1.4);
    } else if (kind === "mosaic" || kind === "dots") {
      const top = e.y < size.height / 2;
      inset(p, 0, top ? e.y + e.h + 1.4 : 0, 0, top ? 0 : size.height - e.y + 1.4);
    } else if (kind === "rings" && e.y > size.height / 3) {
      inset(p, 0, 0, 0, size.height - e.y + 1.4);
    } else if (kind === "corners") {
      inset(p, 3.2, 3.2);
    } else if (role === "card" && kind === "oval") {
      // The rectangle that fits inside the oval.
      inset(p, e.x - p * T + e.w * .15, e.y + e.h * .13, (p + 1) * T - (e.x + e.w) + e.w * .15, size.height - (e.y + e.h) + e.h * .13);
    } else if (kind === "photo" && e.type === "image" && e.h < size.height * .6) {
      // A photo across the top of some panels: their text starts under it.
      for (const panel of [0, 1, 2]) {
        if (e.x < (panel + 1) * T - 1 && e.x + e.w > panel * T + 1) inset(panel, 0, e.y + e.h + 1.8, 0, 0);
      }
    } else if (kind === "sidebar") {
      const left = e.x < p * T + T / 2;
      inset(p, left ? e.x - p * T + e.w + 1.6 : 0, 0, left ? 0 : (p + 1) * T - e.x + 1.6, 0);
    } else if (kind === "header" || kind === "footer" || kind === "pinstripes") {
      // Every panel has its own band (broad on the front, narrow on the sides): its text keeps clear of it.
      const top = e.y < size.height / 2;
      inset(p, 0, top ? e.y + e.h + 1.6 : 0, 0, top ? 0 : size.height - e.y + 1.6);
    } else if (kind === "frames") {
      inset(p, e.x - p * T + 1.8, e.y + 1.8, (p + 1) * T - (e.x + e.w) + 1.8, size.height - (e.y + e.h) + 1.8);
    } else if ((THEME_KINDS as readonly string[]).includes(kind ?? "")) {
      // Country motifs: a motif at the top or the foot keeps the text under or above it, one at the
      // side keeps it beside, a frame round a panel keeps it inside; a turned shape counts by its whole box.
      const turn = ((e.rotation ?? 0) * Math.PI) / 180;
      const bw = Math.abs(e.w * Math.cos(turn)) + Math.abs(e.h * Math.sin(turn));
      const bh = Math.abs(e.w * Math.sin(turn)) + Math.abs(e.h * Math.cos(turn));
      const cx = e.x + e.w / 2;
      const cy = e.y + e.h / 2;
      const box = { x1: cx - bw / 2, x2: cx + bw / 2, y1: Math.max(0, cy - bh / 2), y2: Math.min(size.height, cy + bh / 2) };
      const frame = Boolean(e.stroke && !e.fill && bw > T * .7 && bh > size.height * .7);
      for (const panel of [0, 1, 2]) {
        if (Math.min(box.x2, (panel + 1) * T) - Math.max(box.x1, panel * T) < Math.min(1, bw * .5)) continue;
        if (frame) inset(panel, box.x1 - panel * T + 1.8, box.y1 + 1.8, (panel + 1) * T - box.x2 + 1.8, size.height - box.y2 + 1.8);
        else if (cy < size.height * .32) inset(panel, 0, box.y2 + 1.4, 0, 0);
        else if (cy > size.height * .68) inset(panel, 0, 0, 0, size.height - box.y1 + 1.4);
        else if (cx - panel * T < T * .3) inset(panel, box.x2 - panel * T + 1.4, 0, 0, 0);
        else if (cx - panel * T > T * .7) inset(panel, 0, 0, (panel + 1) * T - box.x1 + 1.4, 0);
      }
    } else if (kind === "olives") {
      // The olive branch sits at the top of the front: the text starts under it.
      const turn = ((e.rotation ?? 0) * Math.PI) / 180;
      inset(p, 0, e.y + e.h / 2 + (e.w / 2) * Math.abs(Math.sin(turn)) + (e.h / 2) * Math.abs(Math.cos(turn)) + 1.4);
    }
  }
  return areas;
}

/**
 * Settles the text into a design: on each panel the blocks move inside the shapes (the card, the arch,
 * between the bands and stripes, inside the frame), narrowed when wider. Required texts are raised to the
 * market's minimum letter height first; a column taller than its area is set smaller (never under that
 * minimum) and stacked again in its order. Overlaps left after that are spaced out.
 */
export function fitTextToDesign(
  layout: Layout, content: DesignContent, size: LabelSize, rule?: { mm: number; fields: string[] },
): Layout {
  const T = size.width / 3;
  const areas = textAreas(layout, size);
  const panelOf = (e: LabelElement) => Math.min(2, Math.max(0, Math.floor((e.x + e.w / 2) / T)));
  const minimum = (e: LabelElement) => (rule && e.field && rule.fields.includes(e.field) && e.field !== "barcode" ? sizeForXHeight(rule.mm, e.font) : 3);
  const r = (v: number) => Math.round(v * 20) / 20;
  const height = (e: LabelElement) => (textual(e) ? Math.max(1, Math.round(textHeight(e, content) * 100) / 100) : e.h);
  const byId = new Map(layout.elements.map((e) => [e.id, e]));

  // The short rule under the brand moves with the text around it, so it never ends up across a line of text.
  const isRule = (e: LabelElement) => e.type === "shape" && e.shape === "line" && !e.id.startsWith("decor-") && !e.rotation;
  // Shapes a panel can do without (frames, dots, stripes): not the colour cards the text is printed on.
  const dropped = new Set<string>();
  const ornament = (e: LabelElement) => e.id.startsWith("decor-") && !e.id.startsWith("decor-card") && !e.cover;
  for (const p of [0, 1, 2]) {
    const column = layout.elements
      .filter((e) => !e.hidden && !e.locked && (textual(e) || (e.type === "image" && !e.cover) || isRule(e)) && panelOf(e) === p)
      .sort((a, b) => a.y - b.y);
    if (!column.length) continue;
    let placed = settle(column, areas[p]!, p);
    // Text that cannot fit inside the shapes at the market's minimum size: the panel drops its shapes and
    // the text takes the whole panel, rather than running over a frame or a band.
    if (placed.span > areas[p]!.h + .05) {
      const own = layout.elements.filter((e) => ornament(e) && !e.hidden && Math.min(e.x + e.w, (p + 1) * T) - Math.max(e.x, p * T) > Math.min(1, e.w * .5));
      if (own.length) {
        own.forEach((e) => dropped.add(e.id));
        placed = settle(column, textAreas({ ...layout, elements: layout.elements.filter((e) => !dropped.has(e.id)) }, size)[p]!, p);
      }
    }
    let y = placed.y;
    // The spaces between blocks are kept, so a block set apart at the foot (the net quantity) stays apart.
    placed.items.forEach((e, i) => {
      byId.set(e.id, { ...e, y: r(y) });
      y += e.h + (placed.gaps[i] ?? 0);
    });
  }
  const placed = { ...layout, elements: layout.elements.filter((e) => !dropped.has(e.id)).map((e) => byId.get(e.id) ?? e) };
  return fixOverlaps(placed, content, size).layout;

  function settle(column: LabelElement[], area: { x: number; y: number; w: number; h: number }, p: number) {
    // Across: inside the area; a block centred on its panel stays centred on the area.
    let items = column.map((e) => {
      let next: LabelElement = { ...e, size: textual(e) ? Math.max(e.size ?? 9, minimum(e)) : e.size };
      if (next.w > area.w) next = next.type === "image" ? { ...next, w: area.w, h: next.h * (area.w / next.w) } : { ...next, w: area.w };
      const centred = Math.abs(e.x + e.w / 2 - (p * T + T / 2)) < 1.5;
      const x = centred ? area.x + (area.w - next.w) / 2 : Math.min(Math.max(next.x, area.x), area.x + area.w - next.w);
      next = { ...next, x: r(x) };
      return { ...next, h: height(next) };
    });
    // Down: keep the order and the spacing; smaller type when the column is taller than the area.
    const gaps = items.slice(1).map((e, i) => Math.max(.8, e.y - (items[i]!.y + items[i]!.h)));
    const total = () => items.reduce((sum, e) => sum + e.h, 0) + gaps.reduce((sum, g) => sum + g, 0);
    for (let round = 0; round < 12 && total() > area.h; round++) {
      const factor = Math.max(.85, area.h / total());
      for (let i = 0; i < gaps.length; i++) gaps[i] = Math.max(.6, gaps[i]! * factor);
      items = items.map((e) => {
        if (!textual(e)) return { ...e, w: e.w * factor, h: e.h * factor };
        const sized = { ...e, size: Math.max(minimum(e), Math.round((e.size ?? 9) * factor * 2) / 2) };
        return { ...sized, h: height(sized) };
      });
    }
    const span = total();
    // The column keeps its place when it fits, otherwise it moves just enough to come inside.
    let y = Math.min(Math.max(items[0]!.y, area.y), area.y + area.h - span);
    if (y < area.y) y = area.y;
    return { items, gaps, span, y };
  }
}
