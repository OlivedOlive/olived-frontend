import { TRANSPARENT, type Layout, type LabelSize } from "./layout";

/**
 * What a clear label is seen against, per bottle: dark green glass with oil behind it, clear PET with
 * golden oil, or the tin itself. Close to how the 3D preview draws them.
 */
function seenThrough(format: string) {
  if (/tin/i.test(format)) return { colour: "#bdbaa6", surface: "tin" as const };
  if (/pet/i.test(format)) return { colour: "#c9a83c", surface: "pet" as const };
  return { colour: "#2e3418", surface: "glass" as const };
}

const luminance = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));
  return .2126 * c[0]! + .7152 * c[1]! + .0722 * c[2]!;
};
/** The WCAG contrast ratio of two colours, from 1 (none) to 21. */
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x! + .05) / (y! + .05);
};

/**
 * For a label with clear panels: what the text is read against on this bottle, and the text colours on
 * those panels that will be hard to read there (contrast under 3:1). Null when no panel is clear.
 */
export function clearLabelCheck(layout: Layout, size: LabelSize, format: string) {
  const backgrounds = layout.backgrounds ?? {};
  const clearPanels = (["back", "front", "right"] as const).map((key, panel) => (backgrounds[key] === TRANSPARENT ? panel : -1)).filter((panel) => panel >= 0);
  if (!clearPanels.length) return null;
  const behind = seenThrough(format);
  const T = size.width / 3;
  const faint = new Set<string>();
  for (const e of layout.elements) {
    if (e.hidden || (e.type !== "text" && e.type !== "field") || e.fill || !e.color || !/^#[0-9a-f]{6}$/i.test(e.color)) continue;
    const panel = Math.min(2, Math.max(0, Math.floor((e.x + e.w / 2) / T)));
    if (!clearPanels.includes(panel)) continue;
    // Text on a shape of colour (a card, a band) is read against that shape, not the bottle.
    const onShape = layout.elements.some((s) => s.type === "shape" && s.fill && !s.hidden && (s.opacity ?? 1) > .6
      && s.x <= e.x + .5 && s.x + s.w >= e.x + e.w - .5 && s.y <= e.y + .5 && s.y + s.h >= e.y + e.h - .5);
    if (!onShape && contrast(e.color, behind.colour) < 3) faint.add(e.color.toLowerCase());
  }
  return { ...behind, faint: [...faint] };
}
