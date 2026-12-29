import { drawLabel, FACES, getArtworkLogo, getPackaging, loadArtworkLogo } from "./label-artwork";
import { labelSize, layoutOf, loadImage, renderWrapFaces } from "./layout";
import { pairFaces, readyTemplate, screenCopy, type BottleLabel } from "./ready-label";
import type { DesignContent, PackagePart, PanelFace } from "./types";

type ProductTemplate = Parameters<typeof getPackaging>[0];

/**
 * The pictures that go round the bottle or on the box of a design: one for each face and, for an uploaded
 * label, the label itself at its real size.
 */
export async function bottleArtwork(content: DesignContent, bottle: ProductTemplate, part: PackagePart = "unit") {
  const ready = part === "unit" ? content.artwork?.ready : undefined;
  const template = readyTemplate(bottle, content);
  const { slug, line } = getPackaging(template);
  // Designs that still carry text panels from before the editor keep them until they are arranged in it.
  const legacyPanels = !content.artwork?.layout?.unit && Object.keys(content.artwork?.panels?.unit ?? {}).length > 0;
  const image = await loadArtworkLogo(getArtworkLogo(content, line, slug));
  const faces: Partial<Record<PanelFace, HTMLCanvasElement>> = Object.fromEntries(FACES.map((side) => [side, drawLabel(content, part, side, image, line)]));
  if (part === "unit" && !legacyPanels) Object.assign(faces, await renderWrapFaces(content, layoutOf(content, template, line), labelSize(template)));
  let own: BottleLabel[] | undefined;
  if (ready) {
    own = (await Promise.all(ready.files.map(async (file) => {
      const picture = await loadImage(file.src);
      return picture && { canvas: screenCopy(picture), widthMm: file.widthMm, heightMm: file.heightMm, back: file.place === "back" };
    }))).filter((label) => label !== null);
    const front = own.find((label) => !label.back);
    if (front && ready.files[0]!.place === "front") Object.assign(faces, pairFaces(front.canvas, own.find((label) => label.back)?.canvas));
  }
  return { faces, own };
}
