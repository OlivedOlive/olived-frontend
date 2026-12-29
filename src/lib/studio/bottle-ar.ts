import * as THREE from "three";
import type { Pack } from "./bottle-pack";

/** How this phone shows a 3D object in its camera: Apple's Quick Look, WebXR (Android), or not at all. */
export type ArKind = "quicklook" | "webxr" | null;

type XrSystem = { isSessionSupported(mode: string): Promise<boolean>; requestSession(mode: string, init: object): Promise<XRSession> };
const xr = () => (navigator as Navigator & { xr?: XrSystem }).xr;

export async function arKind(): Promise<ArKind> {
  if (document.createElement("a").relList.supports?.("ar")) return "quicklook";
  try {
    return (await xr()?.isSessionSupported("immersive-ar")) ? "webxr" : null;
  } catch {
    return null;
  }
}

/** Some of the picture is see-through: a clear label. */
function hasClear(source: HTMLCanvasElement) {
  const small = document.createElement("canvas");
  small.width = small.height = 48;
  const ctx = small.getContext("2d", { willReadFrequently: true });
  if (!ctx) return false;
  ctx.drawImage(source, 0, 0, 48, 48);
  return ctx.getImageData(0, 0, 48, 48).data.some((value, n) => n % 4 === 3 && value < 128);
}

/** The bottle with the plain materials a phone's camera view can show: no light bending through the glass. */
export function arModel(pack: Pack) {
  const model = pack.group.clone();
  const made = new Map<THREE.Material, THREE.MeshStandardMaterial | null>();
  const paint = (material: THREE.Material) => {
    const known = made.get(material);
    if (known !== undefined) return known;
    let next: THREE.MeshStandardMaterial | null;
    if (material instanceof THREE.MeshBasicMaterial) {
      const clear = material.map ? hasClear(material.map.image as HTMLCanvasElement) : false;
      next = new THREE.MeshStandardMaterial({ map: material.map, roughness: .62, metalness: 0, ...(clear ? { alphaTest: .5 } : {}) });
    } else if (material.side === THREE.BackSide && material instanceof THREE.MeshStandardMaterial && material.alphaMap) {
      // The paper behind the label hardly shows through dark glass, and phones do not draw the inside of a surface.
      next = null;
    } else if (material instanceof THREE.MeshPhysicalMaterial && material.transmission > .5) {
      const colour = material.attenuationDistance < Infinity ? material.attenuationColor : material.color;
      next = new THREE.MeshStandardMaterial({ color: colour.clone().multiplyScalar(.42), roughness: .12, metalness: 0, transparent: true, opacity: .62 });
    } else {
      const source = material as THREE.MeshStandardMaterial;
      next = new THREE.MeshStandardMaterial({
        color: source.color, map: source.map, roughness: source.roughness, metalness: source.metalness,
        ...(source.transparent && source.opacity < 1 ? { transparent: true, opacity: Math.max(.3, source.opacity) } : {}),
      });
    }
    if (next) next.name = material.name;
    made.set(material, next);
    return next;
  };
  const drop: THREE.Object3D[] = [];
  model.traverse((item) => {
    if (!(item instanceof THREE.Mesh)) return;
    const material = Array.isArray(item.material) ? null : paint(item.material as THREE.Material);
    if (!material || item instanceof THREE.InstancedMesh) drop.push(item);
    else item.material = material;
  });
  for (const item of drop) item.removeFromParent();
  model.updateMatrixWorld(true);
  return model;
}

/** The file iPhones and iPads open in the camera, in real size on a table. */
export async function usdzOf(pack: Pack): Promise<Blob> {
  const { USDZExporter } = await import("three/addons/exporters/USDZExporter.js");
  const scene = new THREE.Scene();
  scene.add(arModel(pack));
  const file = await new USDZExporter().parseAsync(scene, {
    quickLookCompatible: true, maxTextureSize: 2048,
    ar: { anchoring: { type: "plane" }, planeAnchoring: { alignment: "horizontal" } },
  });
  return new Blob([file as BlobPart], { type: "model/vnd.usdz+zip" });
}

/**
 * The bottle in the camera of an Android phone (WebXR): a ring follows the table, a tap puts the bottle
 * there, another tap moves it. Call it from a tap. `overlay` is shown over the camera picture.
 */
export async function openCamera(pack: Pack, overlay: HTMLElement, onPlaced: () => void, onEnd: () => void) {
  const session = await xr()!.requestSession("immersive-ar", { requiredFeatures: ["hit-test"], optionalFeatures: ["dom-overlay", "light-estimation"], domOverlay: { root: overlay } });
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType("local");
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight("#ffffff", "#8a8068", 2.2));
  const key = new THREE.DirectionalLight("#fff7e2", 1.6);
  key.position.set(-1, 3, 1.5);
  scene.add(key);
  const model = arModel(pack);
  model.visible = false;
  scene.add(model);
  const ring = new THREE.Mesh(new THREE.RingGeometry(pack.width * .55, pack.width * .65, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: .9 }));
  ring.visible = false;
  scene.add(ring);
  const camera = new THREE.PerspectiveCamera(60, 1, .01, 20);
  let hits: XRHitTestSource | undefined;

  session.addEventListener("select", () => {
    if (!ring.visible) return;
    model.position.copy(ring.position);
    // The front of the label turns to the person holding the phone.
    const eye = new THREE.Vector3().setFromMatrixPosition(renderer.xr.getCamera().matrixWorld);
    model.rotation.y = Math.atan2(eye.x - model.position.x, eye.z - model.position.z);
    model.visible = true;
    onPlaced();
  });
  session.addEventListener("end", () => {
    renderer.setAnimationLoop(null);
    hits?.cancel();
    renderer.dispose();
    ring.geometry.dispose();
    ring.material.dispose();
    onEnd();
  });
  try {
    await renderer.xr.setSession(session);
    hits = await session.requestHitTestSource?.({ space: await session.requestReferenceSpace("viewer") });
  } catch (error) {
    await session.end();
    throw error;
  }
  renderer.setAnimationLoop((_, frame) => {
    const space = renderer.xr.getReferenceSpace();
    const pose = frame && space && hits ? frame.getHitTestResults(hits)[0]?.getPose(space) : undefined;
    ring.visible = Boolean(pose);
    if (pose) ring.position.set(pose.transform.position.x, pose.transform.position.y, pose.transform.position.z);
    renderer.render(scene, camera);
  });
  return () => void session.end();
}
