import { getPackaging } from "./label-artwork";
import { labelSize, layoutOf, prepare, renderLabel } from "./layout";
import { readyTemplate } from "./ready-label";
import type { DesignContent, Template } from "./types";

type SnapshotTemplate = Template & { variant?: { volumeMl: number; product: { slug: string } } };

/** Wide enough to read the front in an email, small enough to send quickly. */
const WIDTH_PX = 1200;

/**
 * A JPEG of the flat unit label (left side, front, right side), drawn exactly like the editor's
 * thumbnail. Null when it cannot be drawn; a design is never held back for its picture.
 */
export async function labelSnapshot(content: DesignContent, template: SnapshotTemplate): Promise<Blob | null> {
  try {
    const own = readyTemplate(template, content);
    const size = labelSize(own);
    const layout = layoutOf(content, own, getPackaging(template).line);
    const loaded = await prepare(layout);
    const drawn = renderLabel(document.createElement("canvas"), content, layout, size, Math.min(10, WIDTH_PX / size.width), loaded);
    // JPEG has no transparency: put the label on white.
    const canvas = document.createElement("canvas");
    canvas.width = drawn.width;
    canvas.height = drawn.height;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(drawn, 0, 0);
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
  } catch {
    return null;
  }
}

/** Sends the snapshot of the latest version, for the review email. Failures are ignored. */
export async function sendLabelSnapshot(designId: string, content: DesignContent, template: SnapshotTemplate) {
  const blob = await labelSnapshot(content, template);
  if (!blob) return;
  await fetch(`/api/studio/designs/${designId}/preview`, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob }).catch(() => {});
}
