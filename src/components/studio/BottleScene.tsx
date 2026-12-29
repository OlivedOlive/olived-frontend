"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { packModelFor } from "@/lib/studio/bottle-models";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt } from "@/lib/studio/i18n/format";
import { BAND_ORDER, contactShadow, createModel, createTexture, disposeModel, labelsOn, loadGlass, measureGlass, UNITS_PER_METRE, type GlassBody } from "@/lib/studio/bottle-kit";
import { FACES, LABEL_SIZE } from "@/lib/studio/label-artwork";
import type { BottleLabel } from "@/lib/studio/ready-label";
import type { PackagePart, PanelFace } from "@/lib/studio/types";

type Properties = {
  format: string;
  volume: number;
  part: PackagePart;
  artwork: Partial<Record<PanelFace, HTMLCanvasElement>>;
  /** An uploaded label, shown at its real size on the glass models in place of `artwork`. */
  labels?: BottleLabel[];
  offset: number;
  labelHeight: number;
  yaw: number;
  pitch: number;
  zoom: number;
  referenceModel?: boolean;
  useOriginalArtwork?: boolean;
  onRotate?: (yaw: number, pitch: number) => void;
  /** Zoom changed in the viewer (wheel, pinch, keys or its toolbar), in percent. */
  onZoom?: (zoom: number) => void;
  /** Double-click or the reset button: the owner puts the view back where it started. */
  onReset?: () => void;
  /** Inside a page that scrolls: no toolbar, and the wheel moves the page, not the zoom. */
  plain?: boolean;
};

/** The camera of the viewer: model turn in degrees, zoom factor and pan in scene units. */
type Camera = { yaw: number; pitch: number; zoom: number; panX: number; panY: number };
const MIN_ZOOM = .6;
const MAX_ZOOM = 4;
const CAMERA_DISTANCE = 6.25;
const FOV = 34;
const wrap180 = (angle: number) => THREE.MathUtils.euclideanModulo(angle + 180, 360) - 180;
/** Half the visible height of the scene at the bottle, which converts screen pixels into scene units. */
const halfHeight = (zoom: number) => CAMERA_DISTANCE * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / zoom;
/** Panning only makes sense when zoomed in; zoomed out, the bottle stays centred. */
const maxPan = (zoom: number) => Math.max(0, 1.9 * (1 - 1 / zoom));

type Renderer = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  model: THREE.Group;
  shadow: ReturnType<typeof contactShadow>;
};
export function BottleScene(props: Properties) {
  const t = useEditorText().preview;
  const host = useRef<HTMLDivElement>(null);
  const instance = useRef<Renderer | null>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  // The viewer eases its camera towards a target, so every move (drag, wheel, view buttons) is smooth.
  const current = useRef<Camera>({ yaw: props.yaw, pitch: props.pitch, zoom: props.zoom / 100, panX: 0, panY: 0 });
  const target = useRef<Camera>({ ...current.current });
  const velocity = useRef({ yaw: 0, pitch: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<
    | { kind: "orbit"; x: number; y: number; yaw: number; pitch: number; last: { x: number; y: number; t: number } }
    | { kind: "pan"; x: number; y: number; panX: number; panY: number }
    | { kind: "pinch"; distance: number; mid: { x: number; y: number }; zoom: number; panX: number; panY: number }
    | null
  >(null);
  const frame = useRef(0);
  const reported = useRef({ yaw: props.yaw, pitch: props.pitch, zoom: props.zoom, at: 0 });
  const [spinning, setSpinning] = useState(false);
  const spin = useRef(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [hint, setHint] = useState(true);
  const [available, setAvailable] = useState(true);
  const [referenceFailed, setReferenceFailed] = useState(false);
  const referenceMaterial = useRef<THREE.MeshStandardMaterial | null>(null);
  const referenceLabel = useRef<THREE.Mesh | null>(null);
  const referenceBottle = useRef<THREE.Group | null>(null);
  const [referenceReady, setReferenceReady] = useState(false);
  const { artwork, labels, format, volume, part, offset, labelHeight, yaw, pitch, zoom, referenceModel, useOriginalArtwork } = props;
  // The packs have their own models; the Oussoul bottle and the boxes stay procedural.
  const glass = part === "unit" && !referenceModel ? packModelFor(format, volume) : null;
  const glassUrl = glass?.url;
  const glassVolume = glass?.volume ?? 0;
  const glassZone = glass?.labelZone;
  const [glassFailed, setGlassFailed] = useState<string | null>(null);
  const [glassReady, setGlassReady] = useState<string | null>(null);
  const glassScene = useRef<{ scene: THREE.Group; body: GlassBody; band: THREE.Group | null } | null>(null);
  const usingGlass = Boolean(glassUrl) && glassFailed !== glassUrl;

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      queueMicrotask(() => setAvailable(false));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    const scene = new THREE.Scene();
    // Transparent: the stage behind the canvas paints the backdrop, so it follows the light or dark theme.
    scene.background = null;
    const softboxes = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(softboxes, .07, .1, 100, { size: 128 });
    scene.environment = environment.texture;
    scene.environmentIntensity = .86;
    softboxes.dispose();
    pmrem.dispose();
    const camera = new THREE.PerspectiveCamera(34, 1, .1, 30);
    camera.position.set(0, .34, 6.25);
    camera.lookAt(0, -.02, 0);
    scene.add(new THREE.HemisphereLight("#fff8e9", "#5b6245", .62));
    const key = new THREE.DirectionalLight("#fff7e2", 1.15);
    key.position.set(-3, 5, 4);
    scene.add(key);
    const model = new THREE.Group();
    const shadow = contactShadow();
    scene.add(model, shadow);
    instance.current = { scene, camera, renderer, model, shadow };
    container.append(renderer.domElement);
    const resize = () => {
      const { clientWidth, clientHeight } = container;
      renderer.setSize(clientWidth || 320, clientHeight || 390);
      camera.aspect = (clientWidth || 320) / (clientHeight || 390);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    return () => {
      observer.disconnect();
      disposeModel(model);
      shadow.geometry.dispose();
      shadow.material.map?.dispose();
      shadow.material.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      instance.current = null;
    };
  }, []);

  useEffect(() => {
    const view = instance.current;
    if (!view || !referenceModel) return;
    let cancelled = false;
    void import("three/addons/loaders/GLTFLoader.js").then(async ({ GLTFLoader }) => {
      if (cancelled) return;
      const { scene } = await new GLTFLoader().loadAsync("/studio/models/orzeta-sun-1l-web.glb");
      if (cancelled) {
        disposeModel(scene);
        return;
      }
      disposeModel(view.model);
      referenceBottle.current = scene;
      view.model.add(scene);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial &&
          object.material.name === "ORZETA Sun original-reference printed wrap") {
          object.material.userData.originalArtwork = object.material.map;
          referenceMaterial.current = object.material;
          referenceLabel.current = object;
        }
      });
      setReferenceReady(true);
    }).catch(() => { if (!cancelled) setReferenceFailed(true); });
    return () => { cancelled = true; };
  }, [referenceModel]);

  useEffect(() => {
    const view = instance.current;
    const bottle = referenceBottle.current;
    if (!referenceReady || !view || !bottle) return;
    // Scale the photo-based 1 L mesh by volume until supplier CAD is available for each size.
    const scale = Math.cbrt(volume / 1000);
    bottle.scale.setScalar(10 * scale);
    bottle.position.y = -1.5 * scale;
    view.shadow.position.y = bottle.position.y - .018;
    view.shadow.scale.set(.72 * scale, .72 * scale, 1);
    view.renderer.render(view.scene, view.camera);
  }, [referenceReady, volume]);

  useEffect(() => {
    const view = instance.current;
    const label = referenceLabel.current;
    if (!referenceReady || !view || !label) return;
    if (useOriginalArtwork) {
      label.scale.y = 1;
      label.position.y = 0;
    } else {
      const top = Math.min(.194, .192 - (offset - 7) * .0018);
      const height = Math.max(.012, Math.min(top - .012, .162 * labelHeight / 84));
      label.scale.y = height / .162;
      label.position.y = top - .192 * label.scale.y;
    }
    view.renderer.render(view.scene, view.camera);
  }, [referenceReady, useOriginalArtwork, offset, labelHeight]);

  useEffect(() => {
    const referenceWrap = referenceMaterial.current;
    if (!referenceReady || !referenceWrap || useOriginalArtwork || !FACES.every((side) => artwork[side])) return;
    const atlas = document.createElement("canvas");
    atlas.width = 2048;
    atlas.height = LABEL_SIZE;
    const ctx = atlas.getContext("2d");
    if (!ctx) return;
    // The Blender atlas is authored front, right, back, left. The GLB image is top-down.
    BAND_ORDER.forEach((face, index) => {
      const panel = artwork[face];
      if (panel) ctx.drawImage(panel, index * 512, 0, 512, LABEL_SIZE);
    });
    const original = referenceWrap.map;
    const previousColor = referenceWrap.color.clone();
    const texture = createTexture(atlas);
    texture.flipY = false;
    texture.needsUpdate = true;
    referenceWrap.map = texture;
    referenceWrap.color.set("#ffffff");
    referenceWrap.needsUpdate = true;
    const view = instance.current;
    if (view) view.renderer.render(view.scene, view.camera);
    return () => {
      referenceWrap.map = original;
      referenceWrap.color.copy(previousColor);
      texture.dispose();
      if (instance.current) instance.current.renderer.render(instance.current.scene, instance.current.camera);
    };
  }, [artwork, referenceReady, useOriginalArtwork]);

  useEffect(() => {
    const view = instance.current;
    if (!view || (referenceModel && !referenceFailed) || usingGlass || !FACES.every((side) => artwork[side])) return;
    createModel(view.model, { format, volume, part, artwork, offset, labelHeight });
    const bounds = new THREE.Box3().setFromObject(view.model);
    view.shadow.position.y = bounds.min.y - .018;
    const size = bounds.getSize(new THREE.Vector3());
    view.shadow.scale.set(Math.max(.65, size.x * .77), Math.max(.65, size.z * .82), 1);
    view.renderer.render(view.scene, view.camera);
  }, [artwork, format, volume, part, offset, labelHeight, referenceModel, referenceFailed, usingGlass]);

  // Load the supplier model for this format.
  useEffect(() => {
    const view = instance.current;
    if (!view || !glassUrl || !usingGlass) return;
    let cancelled = false;
    void loadGlass(glassUrl).then((scene) => {
      if (cancelled) {
        disposeModel(scene);
        return;
      }
      disposeModel(view.model);
      glassScene.current = { scene, body: measureGlass(scene, glassZone), band: null };
      view.model.add(scene);
      setGlassReady(glassUrl);
    }).catch(() => { if (!cancelled) setGlassFailed(glassUrl); });
    return () => {
      cancelled = true;
      const loaded = glassScene.current;
      if (loaded) {
        view.model.remove(loaded.scene);
        disposeModel(loaded.scene);
        glassScene.current = null;
      }
      setGlassReady(null);
    };
  }, [glassUrl, glassZone, usingGlass]);

  // Size it for the selected volume, standing on the shadow.
  useEffect(() => {
    const view = instance.current;
    const loaded = glassScene.current;
    if (!view || !loaded || glassReady !== glassUrl) return;
    // The large packs are brought back to what the view can hold; a tin's near corner needs more room.
    const tallest = (loaded.body.shape === "box" ? 2.7 : 3.1) / loaded.body.height;
    // The small packs are brought closer, so their label can be read; the label is sized on the pack itself.
    const smallest = 2.3 / loaded.body.height;
    const scale = Math.min(tallest, Math.max(smallest, Math.cbrt(volume / glassVolume) * UNITS_PER_METRE));
    loaded.scene.scale.setScalar(scale);
    loaded.scene.position.y = -loaded.body.height * scale / 2;
    view.shadow.position.y = loaded.scene.position.y - .018;
    const width = (loaded.body.shape === "round" ? loaded.body.radius : loaded.body.half) * 2 * scale;
    const deep = loaded.body.shape === "box" ? loaded.body.depth * 2 * scale : width;
    view.shadow.scale.set(Math.max(.65, width * .9), Math.max(.65, deep * .9), 1);
    view.renderer.render(view.scene, view.camera);
  }, [glassReady, glassUrl, glassVolume, volume]);

  // Wrap the client's label on the real body, inside the straight part of the wall.
  useEffect(() => {
    const view = instance.current;
    const loaded = glassScene.current;
    if (!view || !loaded || glassReady !== glassUrl || (!labels && !FACES.every((side) => artwork[side]))) return;
    const band = labelsOn(loaded.body, { artwork, labels, volume, offset, labelHeight, modelVolume: glassVolume, fixedZone: Boolean(glassZone) });
    if (loaded.band) {
      loaded.scene.remove(loaded.band);
      disposeModel(loaded.band);
    }
    loaded.band = band;
    loaded.scene.add(band);
    view.renderer.render(view.scene, view.camera);
  }, [artwork, labels, glassReady, glassUrl, glassVolume, glassZone, volume, offset, labelHeight]);

  /** Puts the camera where `current` says and draws one frame. */
  function apply() {
    const view = instance.current;
    if (!view) return;
    const c = current.current;
    view.model.rotation.set(THREE.MathUtils.degToRad(c.pitch), THREE.MathUtils.degToRad(c.yaw), 0);
    view.camera.zoom = c.zoom;
    view.camera.position.set(c.panX, .34 + c.panY, CAMERA_DISTANCE);
    view.camera.lookAt(c.panX, -.02 + c.panY, 0);
    view.camera.updateProjectionMatrix();
    view.renderer.render(view.scene, view.camera);
  }

  /** Tells the owner where the view is, a few times a second while it moves and once when it stops. */
  function report(force = false) {
    const t = target.current;
    const now = performance.now();
    if (!force && now - reported.current.at < 120) return;
    const yawNow = Math.round(wrap180(t.yaw));
    const pitchNow = Math.round(t.pitch);
    const zoomNow = Math.round(t.zoom * 100);
    if (yawNow !== reported.current.yaw || pitchNow !== reported.current.pitch) props.onRotate?.(yawNow, pitchNow);
    if (zoomNow !== reported.current.zoom) props.onZoom?.(zoomNow);
    reported.current = { yaw: yawNow, pitch: pitchNow, zoom: zoomNow, at: now };
  }

  /** Runs the animation until the camera reaches its target and any spin has died down. */
  function animate() {
    if (frame.current) return;
    let last = performance.now();
    const step = (time: number) => {
      const dt = Math.min(4, (time - last) / 16.67);
      last = time;
      const t = target.current;
      const c = current.current;
      const v = velocity.current;
      if (!gesture.current) {
        // Momentum after a flick, slowing down like a turntable.
        t.yaw += v.yaw * dt;
        t.pitch = THREE.MathUtils.clamp(t.pitch + v.pitch * dt, -90, 90);
        const decay = Math.pow(.92, dt);
        v.yaw *= decay;
        v.pitch *= decay;
        if (Math.abs(v.yaw) < .02) v.yaw = 0;
        if (Math.abs(v.pitch) < .02) v.pitch = 0;
        if (spin.current) t.yaw += .4 * dt;
      }
      const ease = 1 - Math.pow(.75, dt);
      let moving = false;
      for (const key of ["yaw", "pitch", "zoom", "panX", "panY"] as const) {
        const gap = t[key] - c[key];
        const settled = Math.abs(gap) < (key === "zoom" ? .0005 : key.startsWith("pan") ? .0005 : .01);
        c[key] = settled ? t[key] : c[key] + gap * ease;
        if (!settled) moving = true;
      }
      apply();
      report();
      if (moving || v.yaw || v.pitch || spin.current || gesture.current) frame.current = requestAnimationFrame(step);
      else {
        frame.current = 0;
        report(true);
      }
    };
    frame.current = requestAnimationFrame(step);
  }

  useEffect(() => () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }, []);

  // The owner's view buttons, sliders and resets move the target; the viewer's own reports are skipped.
  useEffect(() => {
    const t = target.current;
    const echo = yaw === reported.current.yaw && pitch === reported.current.pitch;
    if (!echo && (Math.round(wrap180(t.yaw)) !== yaw || Math.round(t.pitch) !== pitch)) {
      // Turn the short way round.
      t.yaw += wrap180(yaw - t.yaw);
      t.pitch = THREE.MathUtils.clamp(pitch, -90, 90);
      velocity.current = { yaw: 0, pitch: 0 };
      reported.current = { ...reported.current, yaw, pitch };
    }
    if (zoom !== reported.current.zoom && Math.round(t.zoom * 100) !== zoom) {
      t.zoom = THREE.MathUtils.clamp(zoom / 100, MIN_ZOOM, MAX_ZOOM);
      reported.current = { ...reported.current, zoom };
      clampPan();
    }
    animate();
  }, [yaw, pitch, zoom]); // eslint-disable-line react-hooks/exhaustive-deps

  function clampPan() {
    const t = target.current;
    const limit = maxPan(t.zoom);
    t.panX = THREE.MathUtils.clamp(t.panX, -limit, limit);
    t.panY = THREE.MathUtils.clamp(t.panY, -limit, limit);
  }

  /** Zooms by a factor, keeping the point under the cursor (in -1..1 screen units) where it is. */
  function zoomBy(factor: number, at = { x: 0, y: 0 }) {
    const t = target.current;
    const before = t.zoom;
    t.zoom = THREE.MathUtils.clamp(t.zoom * factor, MIN_ZOOM, MAX_ZOOM);
    const view = instance.current;
    const aspect = view?.camera.aspect ?? 1;
    t.panX += at.x * (halfHeight(before) - halfHeight(t.zoom)) * aspect;
    t.panY += at.y * (halfHeight(before) - halfHeight(t.zoom));
    clampPan();
    setHint(false);
    animate();
  }

  function reset() {
    target.current.panX = 0;
    target.current.panY = 0;
    velocity.current = { yaw: 0, pitch: 0 };
    if (props.onReset) props.onReset();
    else Object.assign(target.current, { yaw: -13, pitch: 1, zoom: 1 });
    animate();
  }

  function toggleSpin() {
    spin.current = !spin.current;
    setSpinning(spin.current);
    velocity.current = { yaw: 0, pitch: 0 };
    animate();
  }

  // The wheel zooms towards the cursor. React wheel listeners are passive, so this one is added by hand.
  useEffect(() => {
    const element = host.current;
    if (!element || props.plain) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const box = element.getBoundingClientRect();
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      zoomBy(Math.exp(-delta * (event.ctrlKey ? .01 : .0016)), {
        x: ((event.clientX - box.left) / box.width) * 2 - 1,
        y: -(((event.clientY - box.top) / box.height) * 2 - 1),
      });
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  });

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === wrapper.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  function startGesture(event: React.PointerEvent) {
    const list = [...pointers.current.values()];
    const t = target.current;
    if (list.length >= 2) {
      const [a, b] = list as [{ x: number; y: number }, { x: number; y: number }];
      gesture.current = { kind: "pinch", distance: Math.hypot(a.x - b.x, a.y - b.y) || 1, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, zoom: t.zoom, panX: t.panX, panY: t.panY };
    } else if (event.button === 2 || event.button === 1 || event.shiftKey) {
      gesture.current = { kind: "pan", x: event.clientX, y: event.clientY, panX: t.panX, panY: t.panY };
    } else {
      gesture.current = { kind: "orbit", x: event.clientX, y: event.clientY, yaw: t.yaw, pitch: t.pitch, last: { x: event.clientX, y: event.clientY, t: performance.now() } };
    }
  }

  function snapshot() {
    const view = instance.current;
    if (!view) return;
    // The saved image keeps the light studio backdrop in both themes.
    view.scene.background = new THREE.Color("#f1eee5");
    view.renderer.render(view.scene, view.camera);
    const link = document.createElement("a");
    link.href = view.renderer.domElement.toDataURL("image/png");
    view.scene.background = null;
    view.renderer.render(view.scene, view.camera);
    link.download = `${(part === "unit" ? format : part).replace(/\W+/g, "-").toLowerCase()}-preview.png`;
    link.click();
  }

  const zoomPercent = Math.round(zoom);

  return (
    <div ref={wrapper} className="studio-3d" data-fullscreen={fullscreen}>
    <div className="studio-model-canvas" ref={host} role="img" tabIndex={0}
      aria-label={fmt(t.scene, { name: part === "unit" ? format : t.parts[part] })}
      onContextMenu={(event) => event.preventDefault()}
      onDoubleClick={reset}
      onKeyDown={(event) => {
        const t = target.current;
        const handled = (() => {
          switch (event.key) {
            case "ArrowLeft": t.yaw -= 15; return true;
            case "ArrowRight": t.yaw += 15; return true;
            case "ArrowUp": t.pitch = Math.max(-90, t.pitch - 10); return true;
            case "ArrowDown": t.pitch = Math.min(90, t.pitch + 10); return true;
            case "+": case "=": zoomBy(1.2); return true;
            case "-": case "_": zoomBy(1 / 1.2); return true;
            case "0": reset(); return true;
            case "r": case "R": toggleSpin(); return true;
            default: return false;
          }
        })();
        if (handled) {
          event.preventDefault();
          setHint(false);
          animate();
        }
      }}
      onPointerDown={(event) => {
        if (event.pointerType === "mouse" && event.button > 2) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.focus({ preventScroll: true });
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        velocity.current = { yaw: 0, pitch: 0 };
        if (spin.current) { spin.current = false; setSpinning(false); }
        setHint(false);
        startGesture(event);
        animate();
      }}
      onPointerMove={(event) => {
        if (!pointers.current.has(event.pointerId)) return;
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const g = gesture.current;
        const t = target.current;
        const box = event.currentTarget.getBoundingClientRect();
        const unitsPerPixel = (2 * halfHeight(t.zoom)) / (box.height || 1);
        if (g?.kind === "orbit") {
          // Slower when zoomed in, so the label stays easy to follow.
          const speed = .5 / Math.sqrt(t.zoom);
          t.yaw = g.yaw + (event.clientX - g.x) * speed;
          t.pitch = THREE.MathUtils.clamp(g.pitch + (event.clientY - g.y) * speed * .8, -90, 90);
          const now = performance.now();
          const frames = Math.max(.5, (now - g.last.t) / 16.67);
          velocity.current = { yaw: (event.clientX - g.last.x) * speed / frames, pitch: (event.clientY - g.last.y) * speed * .8 / frames };
          g.last = { x: event.clientX, y: event.clientY, t: now };
        } else if (g?.kind === "pan") {
          t.panX = g.panX - (event.clientX - g.x) * unitsPerPixel;
          t.panY = g.panY + (event.clientY - g.y) * unitsPerPixel;
          clampPan();
        } else if (g?.kind === "pinch") {
          const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
          t.zoom = THREE.MathUtils.clamp(g.zoom * Math.hypot(a.x - b.x, a.y - b.y) / g.distance, MIN_ZOOM, MAX_ZOOM);
          t.panX = g.panX - ((a.x + b.x) / 2 - g.mid.x) * unitsPerPixel;
          t.panY = g.panY + ((a.y + b.y) / 2 - g.mid.y) * unitsPerPixel;
          clampPan();
        }
        animate();
      }}
      onPointerUp={(event) => {
        pointers.current.delete(event.pointerId);
        const g = gesture.current;
        // A flick keeps turning; a drag that stopped before release does not.
        if (g?.kind === "orbit" && performance.now() - g.last.t > 80) velocity.current = { yaw: 0, pitch: 0 };
        if (g?.kind !== "orbit") velocity.current = { yaw: 0, pitch: 0 };
        gesture.current = null;
        if (pointers.current.size === 1) startGesture(event);
        animate();
      }}
      onPointerCancel={(event) => {
        pointers.current.delete(event.pointerId);
        gesture.current = null;
      }}>
      {!available && <p className="p-6 text-sm text-mid">3D is unavailable in this browser. Use the flat label or product reference.</p>}
      {available && referenceModel && referenceFailed && <p className="p-3 text-xs text-mid">{t.referenceMissing}</p>}
    </div>
    {available && !props.plain && (<>
      {hint && (
        <p className="studio-3d-hint" aria-hidden="true">
          {t.sceneHint}
        </p>
      )}
      <div className="studio-3d-tools" role="toolbar" aria-label={t.sceneTools}>
        <button type="button" onClick={() => zoomBy(1 / 1.25)} disabled={zoomPercent <= MIN_ZOOM * 100} aria-label={t.zoomOut} title={t.zoomOutTitle}>−</button>
        <button type="button" className="studio-3d-zoom" onClick={() => { target.current.zoom = 1; clampPan(); animate(); }} title={t.zoom100}>{zoomPercent}%</button>
        <button type="button" onClick={() => zoomBy(1.25)} disabled={zoomPercent >= MAX_ZOOM * 100} aria-label={t.zoomIn} title={t.zoomInTitle}>+</button>
        <span className="studio-3d-sep" />
        <button type="button" onClick={reset} title={t.resetTitle} aria-label={t.reset}>⟲</button>
        <button type="button" onClick={toggleSpin} aria-pressed={spinning} title={t.turntableTitle} aria-label={t.turntable}>{spinning ? "❚❚" : "▶"}</button>
        <button type="button" onClick={() => (fullscreen ? document.exitFullscreen() : wrapper.current?.requestFullscreen())?.catch(() => {})}
          title={fullscreen ? t.exitFullscreen : t.fullscreen} aria-label={fullscreen ? t.exitFullscreen : t.fullscreen}>{fullscreen ? "⤡" : "⤢"}</button>
        <button type="button" onClick={snapshot} title={t.snapshot} aria-label={t.saveImage}>⤓</button>
      </div>
    </>)}
    </div>
  );
}
