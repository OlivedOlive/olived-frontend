import * as THREE from "three";
import { LABEL_SIZE } from "@/lib/studio/label-artwork";
import type { BottleLabel } from "@/lib/studio/ready-label";
import type { PackagePart, PanelFace } from "@/lib/studio/types";

/**
 * The bottles and tins in three.js, with the client's label on them: shared by the 3D viewer
 * (BottleScene), the sales photos (bottle-photo.ts) and the file for the phone's camera (bottle-ar.ts).
 */
export type Artworks = Partial<Record<PanelFace, HTMLCanvasElement>>;

export const BAND_ORDER: PanelFace[] = ["front", "right", "back", "left"];
/**
 * Where each panel of the unit label sits on the bottle. The label wraps the left side, the front and the
 * right side, like the printed ORZETA labels: product information on the left, nutrition on the right.
 * The back of the bottle stays clear glass.
 */
const ON_BOTTLE: Partial<Record<PanelFace, PanelFace | null>> = { front: "front", right: "right", back: null, left: "back" };
const GLASS_ORDER: (PanelFace | null)[] = ["back", "front", "right"];
const BOX_ORDER: PanelFace[] = ["right", "left", "top", "bottom", "front", "back"];

export function disposeModel(model: THREE.Group) {
  const materials = new Set<THREE.MeshStandardMaterial>();
  model.traverse((item) => {
    if (!(item instanceof THREE.Mesh)) return;
    item.geometry.dispose();
    for (const material of [item.material].flat() as THREE.MeshStandardMaterial[]) materials.add(material);
  });
  for (const material of materials) {
    material.map?.dispose();
    const original = material.userData.originalArtwork as THREE.Texture | undefined;
    if (original && original !== material.map) original.dispose();
    material.dispose();
  }
  model.clear();
}

export function profileSurface(rings: number[][], depth: number, exponent: number) {
  const segments = 96;
  const vertices: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  const bottom = rings[0][1];
  const span = rings[rings.length - 1][1] - bottom;
  const perimeter = [0];
  const section = Array.from({ length: segments + 1 }, (_, n) => {
    const angle = n / segments * Math.PI * 2 - Math.PI / 4;
    const x = Math.sin(angle);
    const z = Math.cos(angle);
    return [Math.sign(x) * Math.pow(Math.abs(x), exponent), Math.sign(z) * Math.pow(Math.abs(z), exponent) * depth];
  });
  section.slice(1).forEach(([x, z], n) => {
    perimeter.push(perimeter[n] + Math.hypot(x - section[n][0], z - section[n][1]));
  });
  rings.forEach(([radius, y, roundness = 0], row) => {
    for (let n = 0; n <= segments; n++) {
      const angle = n / segments * Math.PI * 2 - Math.PI / 4;
      const x = THREE.MathUtils.lerp(section[n][0], Math.sin(angle), roundness);
      const z = THREE.MathUtils.lerp(section[n][1], Math.cos(angle), roundness);
      vertices.push(x * radius, y, z * radius);
      uv.push(perimeter[n] / perimeter[segments], (y - bottom) / span);
      if (row && n) {
        const end = row * (segments + 1) + n;
        const previous = end - segments - 1;
        indices.push(previous - 1, previous, end, previous - 1, end, end - 1);
      }
    }
  });
  const mesh = new THREE.BufferGeometry();
  mesh.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  mesh.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  const normals = mesh.getAttribute("normal");
  rings.forEach((_, row) => {
    const first = row * (segments + 1);
    const last = first + segments;
    const seam = new THREE.Vector3().fromBufferAttribute(normals, first)
      .add(new THREE.Vector3().fromBufferAttribute(normals, last)).normalize();
    normals.setXYZ(first, seam.x, seam.y, seam.z);
    normals.setXYZ(last, seam.x, seam.y, seam.z);
  });
  return mesh;
}

/** Scene units per metre: the supplier models are in metres, the camera is framed for about 3 units. */
export const UNITS_PER_METRE = 10;
/** The label sits this far off the glass, so it never flickers into the surface. */
export const LABEL_GAP = .0004;

export type GlassBody =
  | { shape: "round"; radius: number; bottom: number; top: number; height: number }
  | { shape: "square"; half: number; corner: number; bottom: number; top: number; height: number }
  /** A tin: `half` of its width and of its `depth`. */
  | { shape: "box"; half: number; depth: number; corner: number; bottom: number; top: number; height: number };

/** Each model file is downloaded once; every preview parses its own copy, so disposing one never breaks another. */
const glassFiles = new Map<string, Promise<ArrayBuffer>>();

export async function loadGlass(url: string) {
  let file = glassFiles.get(url);
  if (!file) {
    file = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`${url} answered ${response.status}`);
      return response.arrayBuffer();
    });
    glassFiles.set(url, file);
    file.catch(() => glassFiles.delete(url));
  }
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const { scene } = await new GLTFLoader().parseAsync((await file).slice(0), "");
  return scene;
}

/**
 * Measures the body of a pack's model: round, square or a rectangular tin, its size, and the straight part of
 * the wall where a label can sit (`labelZone` in millimetres overrides it). Read from the mesh itself, so a
 * corrected model needs no code change. The body is the mesh whose material is named "glass" or "body".
 */
export function measureGlass(scene: THREE.Group, labelZone?: [number, number]): GlassBody {
  scene.updateMatrixWorld(true);
  let body: THREE.Mesh | null = null;
  let most = 0;
  scene.traverse((item) => {
    if (!(item instanceof THREE.Mesh)) return;
    const name = [item.material].flat().map((material) => material.name).join(" ");
    const count = item.geometry.getAttribute("position").count;
    if (/glass|body/i.test(name) && count > most) {
      body = item;
      most = count;
    }
  });
  const points: THREE.Vector3[] = [];
  const height = new THREE.Box3().setFromObject(scene).max.y;
  const mesh = body as THREE.Mesh | null;
  if (mesh) {
    const position = mesh.geometry.getAttribute("position");
    for (let index = 0; index < position.count; index++) {
      points.push(new THREE.Vector3().fromBufferAttribute(position, index).applyMatrix4(mesh.matrixWorld));
    }
  }
  const extent = (point: THREE.Vector3) => Math.max(Math.abs(point.x), Math.abs(point.z));
  const half = Math.max(...points.map(extent));
  // The straight wall: everything within 0.6 mm of the widest point, less 4 mm of margin at each end.
  const wall = points.filter((point) => extent(point) > half - .0006);
  const bottom = labelZone ? labelZone[0] / 1000 : Math.min(...wall.map((point) => point.y)) + .004;
  const top = labelZone ? labelZone[1] / 1000 : Math.max(...wall.map((point) => point.y)) - .004;
  const width = Math.max(...points.map((point) => Math.abs(point.x)));
  const depth = Math.max(...points.map((point) => Math.abs(point.z)));
  if (depth < width * .9) {
    // The side wall is straight up to where the rounded corner begins.
    const straight = Math.max(...points.filter((point) => Math.abs(point.x) > width - .0001).map((point) => Math.abs(point.z)));
    return { shape: "box", half: width, depth, corner: THREE.MathUtils.clamp(depth - straight, .001, depth), bottom, top, height };
  }
  const zone = points.filter((point) => point.y >= bottom && point.y <= top);
  // A plain wall can have points only at its ends, outside the label zone: then the whole body counts.
  const radius = Math.max(...(zone.length ? zone : points).map((point) => Math.hypot(point.x, point.z)));
  // A round body reaches the same distance in every direction; a square one reaches further at its corners.
  if (radius < half * 1.12) return { shape: "round", radius: labelZone ? Math.min(half, radius) : half, bottom, top, height };
  const corner = THREE.MathUtils.clamp((half * Math.SQRT2 - radius) / (Math.SQRT2 - 1), .001, half);
  return { shape: "square", half, corner, bottom, top, height };
}

export type Outline = [number, number][];

/**
 * The outline of the body seen from above. As a wrap it runs from the back of the left side, across the
 * front, to the back of the right side; as a loop it goes all the way round, from the middle of the back.
 */
export function bodyOutline(body: GlassBody, gap: number, loop = false): Outline {
  const points: Outline = [];
  const q = Math.PI / 2;
  if (body.shape === "round") {
    // A quarter of the circumference per panel, centred on the left, the front and the right.
    const radius = body.radius + gap;
    const end = loop ? 2 * q : 1.5 * q;
    for (let n = 0; n <= 160; n++) {
      const angle = end * (n / 80 - 1);
      points.push([Math.sin(angle) * radius, Math.cos(angle) * radius]);
    }
    return points;
  }
  const half = body.half + gap;
  const depth = (body.shape === "box" ? body.depth : body.half) + gap;
  const corner = body.corner + gap;
  const x = half - corner;
  const z = depth - corner;
  const arc = (cx: number, cz: number, from: number) => {
    for (let n = 0; n <= 12; n++) {
      const angle = from + q * n / 12;
      points.push([cx + Math.sin(angle) * corner, cz + Math.cos(angle) * corner]);
    }
  };
  const side = (x0: number, z0: number, x1: number, z1: number) => {
    for (let n = 1; n < 16; n++) points.push([x0 + (x1 - x0) * n / 16, z0 + (z1 - z0) * n / 16]);
  };
  if (loop) {
    points.push([0, -depth]);
    side(0, -depth, -x, -depth);
    arc(-x, -z, -2 * q);
  } else points.push([-half, -z]);
  side(-half, -z, -half, z);
  arc(-x, z, -q);
  side(-x, depth, x, depth);
  arc(x, z, 0);
  side(half, z, half, -z);
  if (loop) {
    arc(x, -z, q);
    side(x, -depth, 0, -depth);
    points.push([0, -depth]);
  } else points.push([half, -z]);
  return points;
}

/** The distance from the start of an outline to each of its points. */
export function lengthsOf(outline: Outline) {
  const lengths = [0];
  outline.slice(1).forEach(([x, z], n) => lengths.push(lengths[n] + Math.hypot(x - outline[n][0], z - outline[n][1])));
  return lengths;
}

/** The middle part of an outline, `length` metres long. */
export function middleOf(outline: Outline, length: number): Outline {
  const lengths = lengthsOf(outline);
  const total = lengths[lengths.length - 1];
  const from = Math.max(0, (total - length) / 2);
  const to = total - from;
  const at = (distance: number): [number, number] => {
    const n = Math.min(outline.length - 1, Math.max(1, lengths.findIndex((l) => l >= distance)));
    const t = (distance - lengths[n - 1]) / (lengths[n] - lengths[n - 1] || 1);
    return [THREE.MathUtils.lerp(outline[n - 1][0], outline[n][0], t), THREE.MathUtils.lerp(outline[n - 1][1], outline[n][1], t)];
  };
  return [at(from), ...outline.filter((_, n) => lengths[n] > from + 1e-7 && lengths[n] < to - 1e-7), at(to)];
}

/**
 * A label band around the body between two heights, with the artwork mapped by arc length. `cells` are the
 * lengths that each take an equal share of the artwork: the faces of a tin, which are not equally wide.
 */
export function labelBand(outline: Outline, lower: number, upper: number, cells?: number[]) {
  const lengths = lengthsOf(outline);
  const total = lengths[lengths.length - 1];
  const share = (length: number) => {
    if (!cells) return length / total;
    let start = 0;
    for (let n = 0; n < cells.length; n++) {
      if (length <= start + cells[n] || n === cells.length - 1) return (n + Math.min(1, (length - start) / cells[n])) / cells.length;
      start += cells[n];
    }
    return 1;
  };
  const vertices: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  outline.forEach(([x, z], n) => {
    vertices.push(x, lower, z, x, upper, z);
    uv.push(share(lengths[n]), 0, share(lengths[n]), 1);
    if (n) {
      const a = (n - 1) * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return { geometry, perimeter: total };
}

/**
 * Lays the label panels side by side in the order they go round the bottle, each sized to its share of
 * the band so the artwork keeps its proportions, with a light print shading. A null panel is plain paper
 * in the label's colour. A panel fills at least `minimum` of its face: slightly stretched on a bottle, but
 * never on a tin or on the low label of a PET bottle, where the label's colour fills the sides.
 */
export function paintWrap(artwork: Artworks, labelHeight: number, faceWidth: (index: number) => number, order: (PanelFace | null)[], minimum = .94) {
  const wrap = document.createElement("canvas");
  wrap.width = LABEL_SIZE * order.length;
  wrap.height = LABEL_SIZE;
  const ctx = wrap.getContext("2d");
  const paper = artwork.front?.getContext("2d")?.getImageData(0, 0, 1, 1).data;
  order.forEach((face, index) => {
    const panel = face ? artwork[face] : undefined;
    if (!ctx) return;
    const pixel = panel?.getContext("2d")?.getImageData(0, 0, 1, 1).data ?? paper;
    // A clear panel (transparent corner) gets no paper: the glass shows through it.
    if (pixel && pixel[3] === 255) {
      ctx.fillStyle = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
      ctx.fillRect(LABEL_SIZE * index, 0, LABEL_SIZE, LABEL_SIZE);
    }
    if (!panel) return;
    const natural = Math.round(panel.width * labelHeight / faceWidth(index));
    const width = Math.min(LABEL_SIZE, Math.max(LABEL_SIZE * minimum, natural));
    // Wider than a narrow tin's face: shown whole in its own proportions, with paper above and below.
    const height = !minimum && natural > LABEL_SIZE ? LABEL_SIZE * LABEL_SIZE / natural : LABEL_SIZE;
    ctx.drawImage(panel, LABEL_SIZE * index + (LABEL_SIZE - width) / 2, (LABEL_SIZE - height) / 2, width, height);
    const left = LABEL_SIZE * index;
    const shading = ctx.createLinearGradient(left, 0, left + LABEL_SIZE, 0);
    shading.addColorStop(0, "rgba(25,20,12,.14)");
    shading.addColorStop(.17, "rgba(255,249,230,.09)");
    shading.addColorStop(.34, "rgba(255,249,230,0)");
    shading.addColorStop(.72, "rgba(25,20,12,0)");
    shading.addColorStop(1, "rgba(25,20,12,.14)");
    // The curve's shading only on what is printed, never on the clear parts.
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = shading;
    ctx.fillRect(left, 0, LABEL_SIZE, LABEL_SIZE);
    ctx.globalCompositeOperation = "source-over";
  });
  return wrap;
}

/** White where the wrap is printed, black where it is clear: the shape of the label's paper. */
export function paperMask(wrap: HTMLCanvasElement) {
  const mask = document.createElement("canvas");
  mask.width = wrap.width;
  mask.height = wrap.height;
  const ctx = mask.getContext("2d");
  if (!ctx) return mask;
  ctx.drawImage(wrap, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, mask.width, mask.height);
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, mask.width, mask.height);
  return mask;
}

export function contactShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 9, 64, 64, 64);
    gradient.addColorStop(0, "rgba(33,39,24,0.42)");
    gradient.addColorStop(.52, "rgba(33,39,24,0.15)");
    gradient.addColorStop(1, "rgba(33,39,24,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.9), new THREE.MeshBasicMaterial({
    map: createTexture(canvas), transparent: true, depthWrite: false,
  }));
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export function createTexture(source: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(source);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createModel(model: THREE.Group, { format, volume, part, artwork, offset, labelHeight }: { format: string; volume: number; part: PackagePart; artwork: Artworks; offset: number; labelHeight: number }) {
  disposeModel(model);
  if (part !== "unit") {
    const dimensions: [number, number, number] = part === "case" ? [2.5, 1.35, 1.55] : [1.22, 2.55, 1.12];
    const materials = BOX_ORDER.map((face) =>
      new THREE.MeshStandardMaterial({ color: artwork[face] ? "#ffffff" : "#aa7950", map: artwork[face] ? createTexture(artwork[face]) : null, roughness: .88 }));
    model.add(new THREE.Mesh(new THREE.BoxGeometry(...dimensions), materials));
    return;
  }

  const tin = format === "Tin";
  const pet = format === "PET";
  const dorica = format.startsWith("Dorica");
  const square = tin ? .22 : dorica ? 1 : pet ? .62 : .6;
  const depth = tin ? .58 : pet ? .82 : .96;
  const size = volume <= 250 ? .74 : volume <= 500 ? .9 : volume <= 750 ? 1 : volume <= 1000 ? 1.1 : volume <= 3000 ? 1.3 : 1.47;
  const bodyRadius = (tin ? .84 : pet ? .72 : dorica ? .40 : .43) * Math.sqrt(size);
  const bodyHeight = (tin ? 1.9 : pet ? 1.8 : dorica ? 2.56 : 2.44) * size;
  const neckHeight = tin ? .11 : pet ? .28 : .55;
  const capHeight = tin ? .14 : pet ? .2 : .30;
  const base = -(bodyHeight + neckHeight + capHeight) / 2;
  const top = base + bodyHeight;
  const neckRadius = bodyRadius * (pet ? .42 : .44);
  const bodyRings = [
    [0, base + .038], [bodyRadius * .79, base], [bodyRadius * .94, base + .025],
    [bodyRadius * .99, base + .065], [bodyRadius, base + .14],
    ...(pet ? [.15, .24, .33].flatMap((ratio) => {
      const y = base + bodyHeight * ratio;
      return [[bodyRadius, y - .02], [bodyRadius * .94, y], [bodyRadius, y + .02]];
    }) : []),
    ...(tin
      ? [[bodyRadius, top - .06], [bodyRadius * .97, top], [bodyRadius * .94, top + neckHeight], [0, top + neckHeight]]
      : [
        [bodyRadius, top - .39], [bodyRadius * .99, top - .29, .12], [bodyRadius * .94, top - .20, .28],
        [bodyRadius * .82, top - .11, .55], [bodyRadius * .66, top - .04, .77],
        [neckRadius * 1.17, top + .03, 1], [neckRadius * 1.03, top + .11, 1],
        [neckRadius, top + neckHeight - .06, 1], [neckRadius * 1.08, top + neckHeight, 1], [0, top + neckHeight, 1],
      ]),
  ];
  const surface = tin
    ? new THREE.MeshStandardMaterial({ color: "#c4c2ae", metalness: .82, roughness: .29 })
    : new THREE.MeshPhysicalMaterial({
      color: pet ? "#fff5cb" : "#3f4823", transmission: pet ? .53 : .66,
      thickness: pet ? .045 : .17, ior: pet ? 1.46 : 1.52, roughness: pet ? .24 : .13,
      attenuationColor: pet ? "#e3c55b" : "#394219", attenuationDistance: .65,
      clearcoat: 1, clearcoatRoughness: .10,
    });
  model.add(new THREE.Mesh(profileSurface(bodyRings, depth, square), surface));
  if (!tin) {
    const fillTop = top - .12;
    const oilRings = bodyRings.filter(([, y]) => y < fillTop).map(([radius, y, rounding]) => [radius * .94, y + .055, rounding ?? 0]);
    oilRings.push([bodyRadius * .77, fillTop, .52], [0, fillTop - .008, 1]);
    model.add(new THREE.Mesh(profileSurface(oilRings, depth, square), new THREE.MeshPhysicalMaterial({
      color: pet ? "#b38a13" : "#735015", roughness: .41, clearcoat: .27, ior: 1.47,
    })));
  }

  const capRadius = neckRadius * 1.11;
  const capBase = top + neckHeight - .06;
  const closure = new THREE.MeshPhysicalMaterial({ color: "#102c1f", metalness: tin ? .42 : .32, roughness: .32, clearcoat: .65 });
  const capRings = [
    [0, capBase], [capRadius * .97, capBase], [capRadius, capBase + .018],
    [capRadius * .90, capBase + capHeight * .16], [capRadius, capBase + capHeight * .22],
    [capRadius, capBase + capHeight * .90], [capRadius * .91, capBase + capHeight], [0, capBase + capHeight],
  ];
  const cap = new THREE.Mesh(profileSurface(capRings, 1, 1), closure);
  cap.position.x = tin ? -.35 : 0;
  model.add(cap);
  const knurl = new THREE.InstancedMesh(new THREE.BoxGeometry(.012, capHeight * .48, .009), closure, 64);
  const rib = new THREE.Object3D();
  for (let index = 0; index < knurl.count; index++) {
    const angle = index / knurl.count * Math.PI * 2;
    rib.position.set(cap.position.x + Math.sin(angle) * capRadius, capBase + capHeight * .61, Math.cos(angle) * capRadius);
    rib.rotation.y = angle;
    rib.updateMatrix();
    knurl.setMatrixAt(index, rib.matrix);
  }
  model.add(knurl);
  if (tin && volume >= 3000) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(.22, .027, 8, 28, Math.PI),
      new THREE.MeshStandardMaterial({ color: "#666c54", metalness: .5, roughness: .45 }));
    handle.scale.y = .67;
    handle.position.set(.28, top + neckHeight, 0);
    model.add(handle);
  }

  const labelZone = bodyHeight - (tin ? .18 : .48);
  const upper = top - (tin ? .08 : .40) - labelZone * offset / 100;
  const lower = Math.max(base + .11, upper - labelZone * labelHeight / 100);
  const wrap = paintWrap(artwork, upper - lower, (index) =>
    bodyRadius * (dorica ? Math.PI / 2 : 2) * (index % 2 === 0 ? 1 : depth), BAND_ORDER.map((face) => ON_BOTTLE[face] ?? null));
  model.add(new THREE.Mesh(profileSurface([[bodyRadius + .008, lower], [bodyRadius + .008, upper]], depth, square), new THREE.MeshBasicMaterial({
    map: createTexture(wrap),
    color: "#ffffff",
    toneMapped: false,
    side: THREE.DoubleSide,
    // Clear parts of the label let the bottle show through.
    transparent: true,
    alphaTest: .02,
  })));
}

/**
 * The client's label wrapped on the real body, inside the straight part of its wall, in the model's own
 * metres: the artwork of the Studio, or an uploaded label at its real size. The caller adds it to the model.
 */
export function labelsOn(body: GlassBody, { artwork, labels, volume, offset, labelHeight, modelVolume, fixedZone }: {
  artwork: Artworks; labels?: BottleLabel[]; volume: number; offset: number; labelHeight: number;
  /** The volume of the model's own bottle, and whether its label area was given by hand (PackModel.labelZone). */
  modelVolume: number; fixedZone: boolean;
}) {
  const zone = body.top - body.bottom;
  const band = new THREE.Group();
  const stick = (geometry: THREE.BufferGeometry, wrap: HTMLCanvasElement, turn = 0) => {
    const paper = new THREE.Group();
    paper.rotation.y = turn;
    paper.add(
      // Clear parts of the label are see-through: the glass and the oil show where nothing is printed.
      new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: createTexture(wrap), toneMapped: false, transparent: true, alphaTest: .02 })),
      // The inside of the label, seen through the glass: plain paper where it is printed, not mirrored artwork.
      new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: "#efe9dc", roughness: .9, side: THREE.BackSide, alphaMap: createTexture(paperMask(wrap)), alphaTest: .5 })),
    );
    band.add(paper);
  };
  if (labels) {
    // An uploaded label keeps its real size on the pack, in the middle of the straight wall. One that is
    // too high for the wall, or longer than once around, is shown smaller in its own proportions.
    const scale = Math.cbrt(volume / modelVolume);
    for (const label of labels) {
      const loop = bodyOutline(body, LABEL_GAP, true);
      const wide = label.widthMm / 1000 / scale;
      const high = label.heightMm / 1000 / scale;
      const fit = Math.min(1, zone / high, lengthsOf(loop).at(-1)! / wide);
      const lower = body.bottom + (zone - high * fit) / 2;
      stick(labelBand(middleOf(loop, wide * fit), lower, lower + high * fit).geometry, label.canvas, label.back ? Math.PI : 0);
    }
  } else {
    const upper = body.top - zone * offset / 100;
    const lower = Math.max(body.bottom, upper - zone * labelHeight / 100);
    if (body.shape === "box") {
      // One panel per face of the tin, turning at the middle of its corners.
      const bend = Math.PI / 2 * (body.corner + LABEL_GAP);
      const side = 2 * (body.depth - body.corner) + bend / 2;
      const cells = [side, 2 * (body.half - body.corner) + bend, side];
      const { geometry } = labelBand(bodyOutline(body, LABEL_GAP), lower, upper, cells);
      stick(geometry, paintWrap(artwork, upper - lower, (index) => cells[index], GLASS_ORDER, 0));
    } else {
      const { geometry, perimeter } = labelBand(bodyOutline(body, LABEL_GAP), lower, upper);
      stick(geometry, paintWrap(artwork, upper - lower, () => perimeter / GLASS_ORDER.length, GLASS_ORDER, fixedZone ? 0 : undefined));
    }
  }
  return band;
}
