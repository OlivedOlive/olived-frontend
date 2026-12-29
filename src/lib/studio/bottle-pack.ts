import * as THREE from "three";
import { bottleArtwork } from "./bottle-artwork";
import { createModel, disposeModel, labelsOn, loadGlass, measureGlass } from "./bottle-kit";
import { packModelFor } from "./bottle-models";
import { getPackaging } from "./label-artwork";
import type { DesignContent } from "./types";

type ProductTemplate = Parameters<typeof getPackaging>[0];

/** A design's bottle in its real size: metres, standing on y = 0, the label's front towards +z. */
export type Pack = {
  group: THREE.Group;
  height: number;
  width: number;
  /** The supplier gave the size of this very bottle; without it, the size is close to the real one. */
  exact: boolean;
  dispose: () => void;
};

export async function packOf(content: DesignContent, bottle: ProductTemplate): Promise<Pack> {
  const { format, volume } = getPackaging(bottle);
  const { faces, own } = await bottleArtwork(content, bottle);
  const { offset, height: labelHeight } = content.artwork?.labelFit ?? { offset: 7, height: 84 };
  const model = packModelFor(format, volume);
  const group = new THREE.Group();
  if (model) {
    const scene = await loadGlass(model.url);
    const body = measureGlass(scene, model.labelZone);
    scene.add(labelsOn(body, { artwork: faces, labels: own, volume, offset, labelHeight, modelVolume: model.volume, fixedZone: Boolean(model.labelZone) }));
    scene.scale.setScalar(Math.cbrt(volume / model.volume));
    group.add(scene);
  } else {
    // A bottle without its own model: the drawn one, about as big as a bottle of its volume.
    const drawn = new THREE.Group();
    createModel(drawn, { format, volume, part: "unit", artwork: faces, offset, labelHeight });
    drawn.scale.setScalar(.09);
    drawn.position.y = -new THREE.Box3().setFromObject(drawn).min.y;
    group.add(drawn);
  }
  group.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3());
  return { group, height: size.y, width: size.x, exact: Boolean(model?.size && model.volume === volume), dispose: () => disposeModel(group) };
}
