import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createTexture } from "./bottle-kit";
import type { Pack } from "./bottle-pack";

/** The sizes shops and social networks ask for, in pixels. */
export const PHOTO_FORMATS = [
  { id: "square", ratio: "1:1", width: 2000, height: 2000 },
  { id: "post", ratio: "4:5", width: 1600, height: 2000 },
  { id: "story", ratio: "9:16", width: 1080, height: 1920 },
  { id: "wide", ratio: "16:9", width: 1920, height: 1080 },
] as const;
export type PhotoFormat = (typeof PHOTO_FORMATS)[number];

export const PHOTO_SCENES = ["white", "colour", "table", "kitchen", "shelf"] as const;
export type PhotoScene = (typeof PHOTO_SCENES)[number];
export const PHOTO_ANGLES = { front: 0, left: 32, right: -32 } as const;
export type PhotoAngle = keyof typeof PHOTO_ANGLES;

/**
 * The background pictures (public/studio/photos), square and empty. `floor` is the line the bottle stands
 * on and `bottom` where a wide picture is cut, both from the top; `light` is the colour of the light.
 */
const PLATES = {
  table: { floor: .815, bottom: .95, light: "#ffe2b0", power: 1.5, room: .8 },
  kitchen: { floor: .79, bottom: .93, light: "#ffffff", power: 1.2, room: .95 },
  shelf: { floor: .775, bottom: .9, light: "#ffe6c2", power: 1.1, room: .8 },
} as const;
type PlateName = keyof typeof PLATES;
const isPlate = (scene: PhotoScene): scene is PlateName => scene in PLATES;

const plates = new Map<string, Promise<HTMLImageElement>>();
function plate(name: PlateName) {
  let picture = plates.get(name);
  if (!picture) {
    const image = new Image();
    image.src = `/studio/photos/${name}.webp`;
    picture = image.decode().then(() => image);
    picture.catch(() => plates.delete(name));
    plates.set(name, picture);
  }
  return picture;
}

/** A soft round spot, to stretch on the floor as a shadow. */
function softShadow(strength: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let n = 0; n <= 10; n++) gradient.addColorStop(n / 10, `rgba(28,20,10,${strength * (.5 + .5 * Math.cos(Math.PI * n / 10))})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: createTexture(canvas), transparent: true, depthWrite: false, toneMapped: false }));
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

/** The pictures of one design. It keeps its own renderer; call dispose when the page is left. */
export class PhotoStudio {
  private renderer: THREE.WebGLRenderer;
  private environment: THREE.WebGLRenderTarget;

  constructor(private pack: Pack, private colour: string) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.environment = pmrem.fromScene(room, .07, .1, 100, { size: 128 });
    room.dispose();
    pmrem.dispose();
  }

  /** Draws a picture, at its full size or smaller, and copies it on a canvas. */
  async take({ scene: name, format, angle, scale = 1 }: { scene: PhotoScene; format: PhotoFormat; angle: PhotoAngle; scale?: number }) {
    const width = Math.round(format.width * scale);
    const height = Math.round(format.height * scale);
    const backdrop = document.createElement("canvas");
    backdrop.width = width;
    backdrop.height = height;
    const ctx = backdrop.getContext("2d")!;
    let floor = .9;
    let look: { light: string; power: number; room: number } = { light: "#ffffff", power: 1.1, room: .95 };
    if (isPlate(name)) {
      const image = await plate(name);
      const chosen = PLATES[name];
      const side = image.naturalWidth;
      const ratio = width / height;
      const cropW = ratio >= 1 ? side : side * ratio;
      const cropH = ratio >= 1 ? side / ratio : side;
      const top = Math.max(0, Math.min(side - cropH, chosen.bottom * side - cropH));
      const y = ratio > 1 ? top : 0;
      ctx.drawImage(image, (side - cropW) / 2, y, cropW, cropH, 0, 0, width, height);
      floor = (chosen.floor * side - y) / cropH;
      look = chosen;
    } else if (name === "white") {
      // Pure white, as online shops ask for.
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
    } else {
      const light = new THREE.Color(this.colour).lerp(new THREE.Color("#ffffff"), .22);
      const gradient = ctx.createRadialGradient(width / 2, height * .42, 0, width / 2, height * .5, Math.max(width, height) * .75);
      gradient.addColorStop(0, `#${light.getHexString()}`);
      gradient.addColorStop(1, `#${new THREE.Color(this.colour).lerp(new THREE.Color("#000000"), .12).getHexString()}`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }

    const scene = new THREE.Scene();
    // Drawn as the scene's own background, so the glass bends it.
    const background = createTexture(backdrop);
    scene.background = background;
    scene.environment = this.environment.texture;
    scene.environmentIntensity = look.room;
    scene.add(new THREE.HemisphereLight("#fff8e9", "#6b6a52", .5));
    const key = new THREE.DirectionalLight(look.light, look.power);
    key.position.set(-3, 5, 3.5);
    scene.add(key);

    const { pack } = this;
    // A shop shelf shows several bottles side by side, as many as the picture has room for.
    const count = name === "shelf" ? (format.id === "wide" ? 5 : format.id === "story" ? 2 : 3) : 1;
    const step = pack.width * 1.14;
    const shadows: ReturnType<typeof softShadow>[] = [];
    for (let n = 0; n < count; n++) {
      const x = (n - (count - 1) / 2) * step;
      const bottle = pack.group.clone();
      bottle.rotation.y = THREE.MathUtils.degToRad(PHOTO_ANGLES[angle]);
      bottle.position.x = x;
      scene.add(bottle);
      const contact = softShadow(name === "white" ? .55 : .9);
      contact.scale.set(pack.width * 1.7, pack.width * 1.75, 1);
      contact.position.set(x + pack.width * .03, .0004, pack.width * .02);
      const cast = softShadow(name === "white" ? .16 : name === "colour" ? .3 : .5);
      cast.scale.set(pack.width * 3.4, pack.width * 2, 1);
      cast.position.set(x + pack.width * .8, .0002, pack.width * .12);
      shadows.push(contact, cast);
      scene.add(contact, cast);
    }

    // A long lens a little above the label, as product photographers use.
    const camera = new THREE.PerspectiveCamera(16, width / height, .05, 20);
    const pitch = THREE.MathUtils.degToRad(isPlate(name) ? 9 : 4);
    const middle = pack.height / 2;
    const distance = pack.height * 4.4;
    camera.position.set(0, middle + Math.sin(pitch) * distance, Math.cos(pitch) * distance);
    camera.lookAt(0, middle, 0);
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    // The picture is then enlarged and moved so the bottle fills it and stands on the floor line.
    const low = new THREE.Vector3(0, 0, 0).project(camera).y;
    const high = new THREE.Vector3(0, pack.height, 0).project(camera).y;
    const edge = new THREE.Vector3((count - 1) / 2 * step + pack.width / 2, middle, 0).project(camera).x;
    const base = 1 - 2 * floor;
    const roof = isPlate(name) ? (format.id === "wide" ? .82 : .7) : .84;
    const zoom = Math.min((roof - base) / (high - low), (count > 1 ? .93 : .74) / edge);
    // On a plain background the bottle stands in the middle of the picture.
    const foot = isPlate(name) ? base : -zoom * (high - low) / 2 - .01;
    camera.projectionMatrix.premultiply(new THREE.Matrix4().set(zoom, 0, 0, 0, 0, zoom, 0, foot - zoom * low, 0, 0, 1, 0, 0, 0, 0, 1));
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height, false);
    this.renderer.render(scene, camera);
    ctx.drawImage(this.renderer.domElement, 0, 0);
    background.dispose();
    for (const shadow of shadows) {
      shadow.geometry.dispose();
      shadow.material.map?.dispose();
      shadow.material.dispose();
    }
    return backdrop;
  }

  dispose() {
    this.environment.dispose();
    this.renderer.dispose();
    this.pack.dispose();
  }
}
