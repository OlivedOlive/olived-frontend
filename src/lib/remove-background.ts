import { fitCanvas } from "@/lib/studio/canvas-limit";

/** How far a colour may be from the background (0 to 255) and still be all background, or partly. */
const SAME = 26;
const PARTLY = 96;
/** The share of the picture's edge that must have one colour before it counts as a plain background. */
const PLAIN_EDGE = 0.8;
/** Soft edge pixels cleared beyond the background itself. */
const SOFT = 2;

type Pixels = { data: Uint8ClampedArray; width: number; height: number };

/** The colour most of the picture's edge has, or null: a photo, or a picture that is already transparent. */
function edgeColour({ data, width, height }: Pixels): [number, number, number] | null {
  const edge: number[] = [];
  for (let x = 0; x < width; x++) edge.push(x, (height - 1) * width + x);
  for (let y = 1; y < height - 1; y++) edge.push(y * width, y * width + width - 1);
  const groups = new Map<number, { n: number; r: number; g: number; b: number }>();
  for (const i of edge) {
    const p = i * 4;
    if (data[p + 3]! < 250) continue;
    const key = ((data[p]! >> 4) << 8) | ((data[p + 1]! >> 4) << 4) | (data[p + 2]! >> 4);
    const group = groups.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    group.n++; group.r += data[p]!; group.g += data[p + 1]!; group.b += data[p + 2]!;
    groups.set(key, group);
  }
  const top = [...groups.values()].sort((a, b) => b.n - a.n)[0];
  if (!top) return null;
  const colour: [number, number, number] = [top.r / top.n, top.g / top.n, top.b / top.n];
  const same = edge.filter((i) => data[i * 4 + 3]! >= 250 && distance(data, i, colour) <= SAME).length;
  return same / edge.length >= PLAIN_EDGE ? colour : null;
}

const distance = (data: Uint8ClampedArray, i: number, [r, g, b]: [number, number, number]) =>
  Math.max(Math.abs(data[i * 4]! - r), Math.abs(data[i * 4 + 1]! - g), Math.abs(data[i * 4 + 2]! - b));

/**
 * Makes the plain background of a logo transparent, in place, and says whether there was one. It starts at the edge, so
 * a white shape inside the logo stays; `inside` also clears the closed parts, such as the hole of an O.
 */
export function clearBackground(pixels: Pixels, inside: boolean): boolean {
  const { data, width, height } = pixels;
  const colour = edgeColour(pixels);
  if (!colour) return false;
  const total = width * height;
  // 0: not reached. 1: background. 2 and more: a soft edge, that many steps from it.
  const reached = new Uint8Array(total);
  let layer: number[] = [];
  const start = (i: number) => {
    if (!reached[i] && distance(data, i, colour) <= SAME) { reached[i] = 1; layer.push(i); }
  };
  if (inside) for (let i = 0; i < total; i++) start(i);
  else {
    for (let x = 0; x < width; x++) { start(x); start((height - 1) * width + x); }
    for (let y = 0; y < height; y++) { start(y * width); start(y * width + width - 1); }
  }
  const around = (i: number, visit: (j: number) => void) => {
    const x = i % width;
    if (x > 0) visit(i - 1);
    if (x < width - 1) visit(i + 1);
    if (i >= width) visit(i - width);
    if (i < total - width) visit(i + width);
  };
  for (let k = 0; k < layer.length; k++) {
    around(layer[k]!, (j) => { if (!reached[j] && distance(data, j, colour) <= SAME) { reached[j] = 1; layer.push(j); } });
  }
  for (const i of layer) data[i * 4 + 3] = 0;
  for (let step = 0; step < SOFT; step++) {
    const next: number[] = [];
    for (const i of layer) around(i, (j) => { if (!reached[j]) { reached[j] = step + 2; next.push(j); } });
    layer = next.filter((i) => distance(data, i, colour) < PARTLY);
    for (const i of layer) {
      // A mix of the logo and the background: keep the logo's share, without the background's colour.
      const share = Math.max(0.05, distance(data, i, colour) / PARTLY);
      const p = i * 4;
      for (let c = 0; c < 3; c++) data[p + c] = (data[p + c]! - (1 - share) * colour[c]!) / share;
      data[p + 3] = data[p + 3]! * share;
    }
  }
  return true;
}

/** A copy of the picture without its plain background, or null when it has none. */
export function withoutBackground(image: HTMLImageElement, inside: boolean): HTMLCanvasElement | null {
  const scale = fitCanvas(image.naturalWidth, image.naturalHeight);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.floor(image.naturalHeight * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  if (!clearBackground(pixels, inside)) return null;
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}
