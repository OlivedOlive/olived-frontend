/**
 * 3D models of the packs, in public/studio/models. Each is in metres with its base at y = 0, and unlabelled:
 * the Studio wraps the client's label on the real body. The glass bottles have the supplier's size; the PET
 * bottle and the tin were built from photos (scripts/plain-packs.mjs), so their size is still to be confirmed.
 * Sizes without their own model are shown on the nearest one, scaled by volume.
 */
export type PackModel = {
  name: "Marasca" | "Dorica" | "PET" | "Tin"; url: string; volume: number;
  /** Outside size of the model with its closure, in millimetres. Only where the supplier gave it. */
  size?: { widthMm: number; heightMm: number };
  /** Where a label sits, in millimetres from the base, when the wall is not smooth all the way (PET ribs). */
  labelZone?: [number, number];
};

const MODELS: PackModel[] = [
  { name: "Marasca", url: "/studio/models/marasca-1l.glb", volume: 1000, size: { widthMm: 79, heightMm: 302 } },
  { name: "Dorica", url: "/studio/models/dorica-750ml.glb", volume: 750, size: { widthMm: 69, heightMm: 310 } },
  { name: "PET", url: "/studio/models/pet-1l.glb", volume: 1000, labelZone: [88, 170] },
  { name: "Tin", url: "/studio/models/tin-5l.glb", volume: 5000 },
];

/** The 3D model for a packaging format such as "Marasca glass", or null for a format without one. */
export function packModelFor(format: string): PackModel | null {
  return MODELS.find((model) => format.startsWith(model.name)) ?? null;
}

/** The packs of the website's 3D previews, with the label area where its supplier gave it (backend catalogue). */
export const PREVIEW_PACKS = [
  { id: "marasca-750", format: "Marasca glass", volume: 750, area: { width: 170, height: 171 } },
  { id: "marasca-1000", format: "Marasca glass", volume: 1000, area: { width: 190, height: 160 } },
  { id: "dorica-500", format: "Dorica glass", volume: 500, area: null },
  { id: "dorica-750", format: "Dorica glass", volume: 750, area: null },
  { id: "pet-1000", format: "PET", volume: 1000, area: null },
  { id: "pet-3000", format: "PET", volume: 3000, area: null },
  { id: "pet-5000", format: "PET", volume: 5000, area: null },
  { id: "tin-1000", format: "Tin", volume: 1000, area: null },
  { id: "tin-3000", format: "Tin", volume: 3000, area: null },
  { id: "tin-5000", format: "Tin", volume: 5000, area: null },
] as const;
export type PreviewPackId = (typeof PREVIEW_PACKS)[number]["id"];

/** "Marasca · 1 L" or "Tin · 5 L", with the material named in the reader's language. */
export function packLabel({ format, volume }: { format: string; volume: number }, materials: { pet: string; tin: string }) {
  const name = format === "PET" ? materials.pet : format === "Tin" ? materials.tin : format.replace(" glass", "");
  return `${name} · ${volume >= 1000 ? `${volume / 1000} L` : `${volume} ml`}`;
}
