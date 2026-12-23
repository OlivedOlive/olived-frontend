"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { PALLET_HEIGHT, type LoadId, type Pack, type Plan, type Size, type Slot } from "@/content/buyer-tools";

export type SceneView = "container" | "pallet" | "carton";

/** A box by its centre and its size, in metres: x along the length, y up, z across. */
type Part = [x: number, y: number, z: number, sx: number, sy: number, sz: number];
/** A measure drawn next to the object: its axis, its value and the text shown. */
type Measure = { axis: "x" | "y" | "z"; text: string };

const COLORS = {
  wood: 0xb08a5a,
  woodDark: 0x8a6a42,
  carton: 0xd4b27a,
  cartonAlt: 0xb48a50,
  plastic: 0x5b6470,
  ibc: 0xf1f1ec,
  drum: 0x3f6aa0,
  tank: 0xc9ad74,
  glass: 0x2f4f22,
  pet: 0xd8e4b4,
  tin: 0xc8ccd2,
  cap: 0x8c7442,
  floor: 0x9aa0a6,
};

/** One instanced mesh for many boxes or cylinders of the same material. */
function instanced(parts: Part[], material: THREE.Material, geometry: THREE.BufferGeometry, colors?: number[]) {
  const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, parts.length));
  mesh.count = parts.length;
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  parts.forEach(([x, y, z, sx, sy, sz], i) => {
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
    mesh.setMatrixAt(i, m);
    if (colors) mesh.setColorAt(i, new THREE.Color(colors[i % colors.length]));
  });
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

/** Turn a part placed on a pallet (length along x) to its place on the floor. */
function onSlot(slot: Slot, length: number, y0: number, [x, y, z, sx, sy, sz]: Part): Part {
  const turned = Math.abs(slot.along - length) > 1e-6;
  return turned ? [slot.x + z, y0 + y, slot.z + x, sz, sy, sx] : [slot.x + x, y0 + y, slot.z + z, sx, sy, sz];
}

/** The wooden pallet: three bottom boards, nine blocks and the top deck. */
function palletParts(length: number, width: number): Part[] {
  const parts: Part[] = [];
  const xs = [-length / 2 + 0.05, 0, length / 2 - 0.05];
  const zs = [-width / 2 + 0.05, 0, width / 2 - 0.05];
  for (const z of zs) parts.push([0, 0.011, z, length, 0.022, 0.1]);
  for (const x of xs) for (const z of zs) parts.push([x, 0.061, z, 0.1, 0.078, 0.1]);
  for (let i = 0; i < 7; i++) parts.push([0, 0.133, -width / 2 + (width / 7) * (i + 0.5), length, 0.022, width / 7 - 0.012]);
  return parts;
}

/** The cartons on one pallet, layer by layer, centred on the pallet, in two tones like a chessboard. */
function cartonParts(plan: Plan, tones: number[]): Part[] {
  const s = plan.stack!;
  const c = s.pack.carton;
  const cx = s.turned ? c.width : c.length;
  const cz = s.turned ? c.length : c.width;
  const parts: Part[] = [];
  for (let k = 0; k < s.layers; k++)
    for (let i = 0; i < s.cols; i++)
      for (let j = 0; j < s.rows; j++) {
        tones.push((i + j + k) % 2 ? COLORS.cartonAlt : COLORS.carton);
        parts.push([
          (i - (s.cols - 1) / 2) * cx,
          PALLET_HEIGHT + k * c.height + c.height / 2,
          (j - (s.rows - 1) / 2) * cz,
          cx - 0.007,
          c.height - 0.005,
          cz - 0.007,
        ]);
      }
  return parts;
}

/** The parts of one bottle or tin, standing on the floor at its centre. */
function unitParts(pack: Pack, x: number, z: number) {
  const { width: w, depth: d, height: h } = pack.unit;
  const body: Part[] = [];
  const round: Part[] = [];
  const caps: Part[] = [];
  if (pack.shape === "round") {
    round.push([x, h * 0.37, z, w, h * 0.74, d]);
    round.push([x, h * 0.83, z, w * 0.34, h * 0.18, w * 0.34]);
  } else if (pack.shape === "tin") {
    body.push([x, h * 0.46, z, w, h * 0.92, d]);
    caps.push([x + w * 0.25, h * 0.96, z, w * 0.22, h * 0.08, w * 0.22]);
    return { body, round, caps };
  } else {
    body.push([x, h * 0.36, z, w * 0.98, h * 0.72, d * 0.98]);
    round.push([x, h * 0.83, z, w * 0.34, h * 0.22, w * 0.34]);
  }
  caps.push([x, h * 0.965, z, w * 0.4, h * 0.07, w * 0.4]);
  return { body, round, caps };
}

type Built = { group: THREE.Group; size: Size; measures: Measure[]; direction: THREE.Vector3 };

/** Build the object of the chosen view, centred on the floor at the origin. */
function build(plan: Plan, load: LoadId, view: SceneView, ink: string, format: (metres: number, unit: "m" | "cm") => string): Built {
  const group = new THREE.Group();
  const box = new THREE.BoxGeometry(1, 1, 1);
  const cylinder = new THREE.CylinderGeometry(0.5, 0.5, 1, 28);
  const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...extra });
  const wood = mat(COLORS.wood);
  const carton = mat(0xffffff, { roughness: 0.9 });
  const add = (parts: Part[], material: THREE.Material, geometry: THREE.BufferGeometry = box, colors?: number[]) => {
    if (parts.length) group.add(instanced(parts, material, geometry, colors));
  };
  const s = plan.stack;
  const footprint = s ? s.pallet : { length: 1.2, width: 1.0 };
  /** One pallet place: a loaded pallet or a bulk unit, standing at y0. */
  const position = (slot: Slot, y0: number, sink: Sink) => {
    const put = (list: Part[], parts: Part[]) => parts.forEach((p) => list.push(onSlot(slot, footprint.length, y0, p)));
    if (load === "pallets" && s) {
      put(sink.wood, palletParts(s.pallet.length, s.pallet.width));
      put(sink.cartons, cartonParts(plan, sink.tones));
    } else if (load === "ibc") {
      put(sink.plastic, [[0, 0.075, 0, 1.2, 0.15, 1.0]]);
      put(sink.ibc, [[0, 0.15 + 0.48, 0, 1.12, 0.96, 0.94]]);
      put(sink.caps, [[0, 1.13, 0, 0.15, 0.06, 0.15]]);
      // The steel cage: four posts and three rings of bars.
      const cage: Part[] = [];
      for (const x of [-0.585, 0.585]) for (const z of [-0.485, 0.485]) cage.push([x, 0.15 + 0.5, z, 0.03, 1.0, 0.03]);
      for (const y of [0.17, 0.64, 1.14]) {
        for (const z of [-0.485, 0.485]) cage.push([0, y, z, 1.17, 0.025, 0.025]);
        for (const x of [-0.585, 0.585]) cage.push([x, y, 0, 0.025, 0.025, 0.97]);
      }
      put(sink.cage, cage);
    } else if (load === "totes") {
      put(sink.wood, palletParts(1.2, 1.0));
      put(sink.cartons, [[0, PALLET_HEIGHT + (1.2 - PALLET_HEIGHT) / 2, 0, 1.18, 1.2 - PALLET_HEIGHT, 0.98]]);
    } else if (load === "drums") {
      put(sink.wood, palletParts(1.2, 1.0));
      for (const dx of [-0.2925, 0.2925]) for (const dz of [-0.2925, 0.2925]) put(sink.drums, [[dx, PALLET_HEIGHT + 0.44, dz, 0.58, 0.88, 0.58]]);
    }
  };
  const height = s ? s.size.height : load === "drums" ? PALLET_HEIGHT + 0.88 : (plan.unit?.height ?? 1.2);
  type Sink = { wood: Part[]; cartons: Part[]; tones: number[]; plastic: Part[]; ibc: Part[]; cage: Part[]; drums: Part[]; caps: Part[] };
  const flush = (sink: Sink) => {
    add(sink.wood, wood);
    add(sink.cartons, carton, box, sink.tones.length ? sink.tones : [COLORS.carton]);
    add(sink.plastic, mat(COLORS.plastic));
    add(sink.ibc, mat(COLORS.ibc, { roughness: 0.4, transparent: true, opacity: 0.92 }));
    add(sink.cage, mat(0x9ea3a8, { roughness: 0.4, metalness: 0.7 }));
    add(sink.drums, mat(COLORS.drum, { roughness: 0.45, metalness: 0.3 }), cylinder);
    add(sink.caps, mat(COLORS.cap), cylinder);
  };
  const sink = (): Sink => ({ wood: [], cartons: [], tones: [], plastic: [], ibc: [], cage: [], drums: [], caps: [] });
  const line = new THREE.LineBasicMaterial({ color: new THREE.Color(ink), transparent: true, opacity: 0.7 });

  if (view === "carton" && s) {
    // One carton, open on the near side, with its bottles or tins.
    const pack = s.pack;
    const c = pack.carton;
    const walls = mat(COLORS.carton, { transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
    const shell = new THREE.Mesh(new THREE.BoxGeometry(c.length, c.height, c.width), walls);
    shell.position.set(0, c.height / 2, 0);
    group.add(shell);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(shell.geometry), line);
    edges.position.copy(shell.position);
    group.add(edges);
    const gap = pack.material === "glass" ? 0.004 : 0;
    const body: Part[] = [];
    const round: Part[] = [];
    const caps: Part[] = [];
    for (let i = 0; i < pack.grid.cols; i++)
      for (let j = 0; j < pack.grid.rows; j++) {
        const x = (i - (pack.grid.cols - 1) / 2) * (pack.unit.width + gap);
        const z = (j - (pack.grid.rows - 1) / 2) * (pack.unit.depth + gap);
        const u = unitParts(pack, x, z);
        body.push(...u.body.map(([a, b, cc, d, e, f]) => [a, b + 0.004, cc, d, e, f] as Part));
        round.push(...u.round.map(([a, b, cc, d, e, f]) => [a, b + 0.004, cc, d, e, f] as Part));
        caps.push(...u.caps.map(([a, b, cc, d, e, f]) => [a, b + 0.004, cc, d, e, f] as Part));
      }
    const skin =
      pack.material === "glass"
        ? mat(COLORS.glass, { roughness: 0.12, transparent: true, opacity: 0.88 })
        : pack.material === "tin"
          ? mat(COLORS.tin, { roughness: 0.3, metalness: 0.85 })
          : mat(COLORS.pet, { roughness: 0.2, transparent: true, opacity: 0.8 });
    add(body, skin);
    add(round, skin, cylinder);
    add(caps, mat(COLORS.cap, { roughness: 0.5, metalness: 0.4 }), cylinder);
    return {
      group,
      size: c,
      measures: [
        { axis: "x", text: format(c.length, "cm") },
        { axis: "z", text: format(c.width, "cm") },
        { axis: "y", text: format(c.height, "cm") },
      ],
      direction: new THREE.Vector3(1, 1.1, 1.5),
    };
  }

  if (view === "pallet" && load !== "flexitank") {
    const slot: Slot = { x: 0, z: 0, along: footprint.length, across: footprint.width };
    const parts = sink();
    position(slot, 0, parts);
    flush(parts);
    const size: Size = s ? s.size : { length: 1.2, width: 1.0, height };
    return {
      group,
      size,
      measures: [
        { axis: "x", text: format(size.length, "m") },
        { axis: "z", text: format(size.width, "m") },
        { axis: "y", text: format(size.height, "m") },
      ],
      direction: new THREE.Vector3(1, 0.9, 1.6),
    };
  }

  // The container, open on the near side, with everything loaded.
  const { length: L, width: W, height: H } = plan.box;
  const inside = new THREE.Group();
  inside.position.set(-L / 2, 0, -W / 2);
  group.add(inside);
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(L, H, W)), line);
  frame.position.set(L / 2, H / 2, W / 2);
  inside.add(frame);
  const wall = mat(0x8c96a0, { transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, roughness: 0.9 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(L, H), wall);
  back.position.set(L / 2, H / 2, 0);
  const end = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wall);
  end.rotation.y = Math.PI / 2;
  end.position.set(0, H / 2, W / 2);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(L, 0.02, W), mat(COLORS.floor, { roughness: 0.95 }));
  floor.position.set(L / 2, -0.01, W / 2);
  inside.add(back, end, floor);
  if (plan.tank) {
    const t = plan.tank;
    const tank = new THREE.Mesh(
      new RoundedBoxGeometry(t.length, t.height, t.width, 4, Math.min(0.5, t.height / 2.5)),
      mat(COLORS.tank, { roughness: 0.55 }),
    );
    tank.position.set(L / 2, t.height / 2, W / 2);
    inside.add(tank);
  } else {
    const parts = sink();
    plan.slots.forEach((slot, i) => {
      if (i < plan.level1) position(slot, 0, parts);
      if (i < plan.level2) position(slot, height + 0.005, parts);
    });
    flush(parts);
    // flush() adds to the root group: move the new meshes into the container.
    for (const child of [...group.children]) if (child instanceof THREE.InstancedMesh) inside.add(child);
  }
  return {
    group,
    size: plan.box,
    measures: [
      { axis: "x", text: format(L, "m") },
      { axis: "z", text: format(W, "m") },
      { axis: "y", text: format(H, "m") },
    ],
    direction: new THREE.Vector3(0.85, 0.75, 1.35),
  };
}

/** A label that always faces the camera. */
function textSprite(text: string, ink: string, paper: string, height: number) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const font = "700 60px system-ui, sans-serif";
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 48;
  canvas.width = w;
  canvas.height = 88;
  ctx.font = font;
  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, 88, 44);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, 46);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true }));
  sprite.scale.set((height * w) / 88, height, 1);
  sprite.renderOrder = 10;
  return sprite;
}

/** The measure lines: length and width along the floor, height at the near corner. */
function measures(size: Size, list: Measure[], ink: string, paper: string, accent: string) {
  const group = new THREE.Group();
  const { length: L, width: W, height: H } = size;
  const big = Math.max(L, W, H);
  const off = big * 0.07;
  const tick = big * 0.025;
  const points: THREE.Vector3[] = [];
  const seg = (a: THREE.Vector3, b: THREE.Vector3) => points.push(a, b);
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const labelAt: Record<Measure["axis"], THREE.Vector3> = {
    x: v(0, 0, W / 2 + off * 1.9),
    z: v(L / 2 + off * 1.9, 0, 0),
    y: v(-L / 2 - off * 1.4, H / 2, W / 2 + off * 1.4),
  };
  // Length, in front of the object.
  seg(v(-L / 2, 0, W / 2 + off), v(L / 2, 0, W / 2 + off));
  seg(v(-L / 2, 0, W / 2 + off - tick), v(-L / 2, 0, W / 2 + off + tick));
  seg(v(L / 2, 0, W / 2 + off - tick), v(L / 2, 0, W / 2 + off + tick));
  // Width, at the right end.
  seg(v(L / 2 + off, 0, -W / 2), v(L / 2 + off, 0, W / 2));
  seg(v(L / 2 + off - tick, 0, -W / 2), v(L / 2 + off + tick, 0, -W / 2));
  seg(v(L / 2 + off - tick, 0, W / 2), v(L / 2 + off + tick, 0, W / 2));
  // Height, at the near left corner.
  const hx = -L / 2 - off * 0.7;
  const hz = W / 2 + off * 0.7;
  seg(v(hx, 0, hz), v(hx, H, hz));
  seg(v(hx - tick, 0, hz), v(hx + tick, 0, hz));
  seg(v(hx - tick, H, hz), v(hx + tick, H, hz));
  const lines = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: new THREE.Color(accent), depthTest: false }),
  );
  lines.renderOrder = 9;
  group.add(lines);
  for (const m of list) {
    const sprite = textSprite(m.text, ink, paper, big * 0.085);
    sprite.position.copy(labelAt[m.axis]);
    group.add(sprite);
  }
  return group;
}

function dispose(object: THREE.Object3D) {
  object.traverse((item) => {
    if (item instanceof THREE.Mesh || item instanceof THREE.LineSegments || item instanceof THREE.Sprite) {
      item.geometry?.dispose();
      for (const m of [item.material].flat() as THREE.Material[]) {
        (m as THREE.SpriteMaterial).map?.dispose();
        m.dispose();
      }
    }
  });
}

/** Read the page colours, so the scene follows the light and the dark theme. */
function themeColors(el: HTMLElement) {
  const style = getComputedStyle(el);
  return {
    ink: style.color || "#1d1d1b",
    paper: style.getPropertyValue("--ux-bg").trim() || "#ffffff",
    accent: style.getPropertyValue("--ux-accent").trim() || "#8c7442",
  };
}

/**
 * The container planner in 3D: the container with its load, one pallet, or one carton with its
 * bottles, each with its length, width and height. Drag to turn, scroll or pinch to zoom.
 */
export function ContainerScene({ plan, load, view, label, fallback, format }: {
  plan: Plan;
  load: LoadId;
  view: SceneView;
  label: string;
  fallback: string;
  format: (metres: number, unit: "m" | "cm") => string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    content?: THREE.Group;
    render: () => void;
  } | null>(null);
  const [failed, setFailed] = useState(false);
  const [theme, setTheme] = useState(0);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- no WebGL: show the text instead.
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environment;
    scene.environmentIntensity = 0.7;
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(4, 9, 6);
    scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x8a7a60, 0.8));
    const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 200);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.maxPolarAngle = Math.PI * 0.495;
    const render = () => renderer.render(scene, camera);
    controls.addEventListener("change", render);
    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    };
    const sizeWatch = new ResizeObserver(resize);
    sizeWatch.observe(el);
    const themeWatch = new MutationObserver(() => setTheme((t) => t + 1));
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    stage.current = { renderer, scene, camera, controls, render };
    resize();
    return () => {
      sizeWatch.disconnect();
      themeWatch.disconnect();
      controls.dispose();
      if (stage.current?.content) dispose(stage.current.content);
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      stage.current = null;
    };
  }, []);

  useEffect(() => {
    const s = stage.current;
    const el = host.current;
    if (!s || !el) return;
    const colors = themeColors(el);
    if (s.content) {
      s.scene.remove(s.content);
      dispose(s.content);
    }
    const built = build(plan, load, view, colors.ink, format);
    const content = new THREE.Group();
    content.add(built.group, measures(built.size, built.measures, colors.ink, colors.paper, colors.accent));
    s.scene.add(content);
    s.content = content;
    // Fit the camera to the object and its measures.
    const sphere = new THREE.Box3().setFromObject(content).getBoundingSphere(new THREE.Sphere());
    const radius = sphere.radius * (s.camera.aspect > 1.4 ? 0.74 : 0.86);
    const vertical = THREE.MathUtils.degToRad(s.camera.fov / 2);
    const horizontal = Math.atan(Math.tan(vertical) * s.camera.aspect);
    const distance = radius / Math.sin(Math.min(vertical, horizontal));
    const target = new THREE.Vector3(sphere.center.x, built.size.height * 0.4, sphere.center.z);
    s.camera.position.copy(target).addScaledVector(built.direction.clone().normalize(), distance);
    s.camera.near = distance / 100;
    s.camera.far = distance * 10;
    s.camera.updateProjectionMatrix();
    s.controls.target.copy(target);
    s.controls.minDistance = radius * 0.5;
    s.controls.maxDistance = distance * 2.5;
    s.controls.update();
    s.render();
  }, [plan, load, view, format, theme]);

  return (
    <div className="tool-3d-stage" ref={host} role="img" aria-label={label}>
      {failed && <p className="tool-3d-fallback">{fallback}</p>}
    </div>
  );
}
