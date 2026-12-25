"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type * as THREE_NS from "three";

export type Signature = "sun" | "grove" | "organic";
export type Shape = "marasca" | "dorica";

type Labels = {
  canvas: string; // "{name}, 3D model you can turn"
  hint: string;
  loading: string;
  error: string;
  left: string;
  right: string;
  zoomIn: string;
  zoomOut: string;
  reset: string;
  pause: string;
  play: string;
  shape: string; // name of the bottle switch, for screen readers
  shapes: Record<Shape, string>;
};

type Item = {
  key: string;
  signature: Signature;
  title: string;
  kicker: string;
  text: string;
  alt: string;
  poster: StaticImageData;
  /** A pack with one model of its own (tins, PET). Without it, the signature's bottle in the chosen shape. */
  model?: string;
};

const SHAPES: Shape[] = ["marasca", "dorica"];
const modelUrl = (shape: Shape, sig: Signature) => `/models/orzeta/${shape}-${sig}.glb`;
/** Oil fill level per bottle, in metres from the base: just below where the neck starts. */
const FILL_TOP: Record<Shape, number> = { marasca: 0.236, dorica: 0.224 };
const DOTS: Record<Signature, string> = { sun: "#e98a2c", grove: "#1f4a33", organic: "#e9dfc4" };
/** The glow behind each bottle (matches .o3d-stage-* in components.css). */
const GLOWS: Record<Signature, string> = { sun: "#f7d7a6", grove: "#cfe0c2", organic: "#f3ecd8" };

/**
 * The stage background, painted inside the 3D scene rather than behind the canvas: the glass
 * shows what is behind it, and with an empty scene it would show black.
 */
function backdrop(THREE: typeof THREE_NS, glow: string, dark: boolean) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const base = ctx.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, dark ? "#2a3122" : "#f7f2e8");
  base.addColorStop(1, dark ? "#171c13" : "#e7dfcc");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  const halo = ctx.createRadialGradient(256, 215, 10, 256, 215, 260);
  halo.addColorStop(0, dark ? "rgba(255,240,210,0.35)" : "#ffffff");
  halo.addColorStop(0.35, glow + (dark ? "66" : "cc"));
  halo.addColorStop(1, glow + "00");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 512, 512);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// A long lens, like product photography: little perspective distortion.
const FOV = 16;
const MIN_ZOOM = 1;
// The label picture is 2048 px around the whole bottle: closer than this, its small print turns soft.
const MAX_ZOOM = 1.9;
const PITCH_MIN = -6;
const PITCH_MAX = 30;
const AUTO_SPEED = 14; // degrees per second
/**
 * Resolution, as a multiple of CSS pixels. While the bottle moves, a lighter one keeps the page
 * smooth (motion hides the difference); once it stops, one sharp frame is drawn for the label.
 */
const MOVING_RATIO = 1.5;
const STILL_RATIO = 2;

/** Tries again, a little later each time, before giving up: networks and graphics drivers have hiccups. */
async function retry<T>(attempt: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await attempt();
    } catch (error) {
      if (i >= tries) throw error;
      await new Promise((r) => setTimeout(r, 700 * i));
    }
  }
}

const RELOAD_KEY = "o3d-reloaded";

/**
 * The 3D code could not be loaded. Most often the tab was opened before the latest deploy, which
 * replaced every script file of the site: only a reload fetches the new ones. So the page reloads
 * itself, once (remembered for this tab, so it can never loop).
 */
function reloadOnce() {
  try {
    if (sessionStorage.getItem(RELOAD_KEY)) return false;
    sessionStorage.setItem(RELOAD_KEY, "1");
  } catch {
    return false; // no storage: never risk reloading in a loop
  }
  window.location.reload();
  return true;
}

/** Rejects if the promise takes longer than `ms`: a script that never arrives must not hang the viewer. */
function within<T>(promise: Promise<T>, ms: number) {
  return Promise.race([promise, new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))]);
}

/** What the camera has to show: the height that fills the view, and the point it looks at. */
type Framing = { height: number; focus: number; shadow: number };
const BOTTLE: Framing = { height: 0.31, focus: 0.31 * 0.44, shadow: 1 };
type Loaded = { model: THREE_NS.Object3D; framing: Framing };

type View = { yaw: number; pitch: number; zoom: number };
const START: View = { yaw: -28, pitch: 7, zoom: 1 };

/** The live three.js pieces, kept out of React state. */
type Stage = {
  THREE: typeof THREE_NS;
  renderer: THREE_NS.WebGLRenderer;
  scene: THREE_NS.Scene;
  camera: THREE_NS.PerspectiveCamera;
  turntable: THREE_NS.Group;
  load: (item: Item, shape: Shape) => Promise<Loaded>;
  show: (loaded: Loaded) => void;
  wake: () => void;
  dispose: () => void;
};

/**
 * The ORZETA packs in 3D: the three signatures in a glass bottle, or the tins and the PET bottle. Visitors drag (or use the arrow keys) to turn the bottle, zoom with
 * the buttons, and pick a signature or a pack from the list (a link to #pack-<key> picks it too). Three.js and the models only load once the
 * viewer comes near the screen; until then, and if WebGL is missing, the photo shows.
 */
export function OrzetaViewer3D({ items, labels }: { items: Item[]; labels: Labels }) {
  const [active, setActive] = useState(items[0]!.key);
  const [shape, setShape] = useState<Shape>("marasca");
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [playing, setPlaying] = useState(true);
  const [near, setNear] = useState(false);
  const [stageOn, setStageOn] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const view = useRef<View>({ ...START });
  const target = useRef<View>({ ...START });
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const playingRef = useRef(true);
  /** Set when something changed that the next frame must show (model, background, size). */
  const dirty = useRef(true);
  const item = items.find((i) => i.key === active)!;
  const bottles = !item.model;

  // The photos of the packs link to #pack-<key>.
  useEffect(() => {
    const pick = () => {
      const chosen = items.find((i) => window.location.hash === `#pack-${i.key}`);
      if (!chosen) return;
      setActive(chosen.key);
      // The browser went to the name in the list: bring the 3D view itself on screen.
      boxRef.current?.scrollIntoView({ block: "start" });
    };
    pick();
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, [items]);

  useEffect(() => {
    playingRef.current = playing;
    stage.current?.wake();
  }, [playing]);

  // Start when the viewer is about to be seen.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e!.isIntersecting && setNear(true), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Build the scene once.
  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    let frame = 0;

    void (async () => {
      let modules;
      try {
        modules = await within(
          Promise.all([
            import("three"),
            import("three/addons/environments/RoomEnvironment.js"),
            import("three/addons/loaders/GLTFLoader.js"),
          ]),
          20000,
        );
      } catch {
        if (!cancelled && !reloadOnce()) setStatus("error");
        return;
      }
      const [THREE, { RoomEnvironment }, { GLTFLoader }] = modules;
      // The code loaded: a later stale file should reload the page again.
      try {
        sessionStorage.removeItem(RELOAD_KEY);
      } catch {}
      const canvas = canvasRef.current;
      if (cancelled || !canvas) return;
      // The graphics context can fail while the browser is still starting its GPU process: try again.
      const renderer = await retry(async () => {
        if (cancelled) throw new Error("cancelled");
        return new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      });
      if (cancelled) {
        renderer.dispose();
        return;
      }
      // Rendered at 2x even on standard screens, so the small print on the label stays as sharp as it can.
      const dpr = window.devicePixelRatio || 1;
      let movingRatio = MOVING_RATIO;
      const stillRatio = Math.min(Math.max(dpr, STILL_RATIO), 2);
      renderer.setPixelRatio(movingRatio);
      // The glass and oil see the scene behind them through an extra pass; half size is plenty for that.
      renderer.transmissionResolutionScale = 0.5;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.localClippingEnabled = true; // the oil is cut at its fill level
      const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const environment = pmrem.fromScene(new RoomEnvironment(), 0.07, 0.1, 100, { size: 128 });
      scene.environment = environment.texture;
      // The same light as the Studio preview.
      scene.environmentIntensity = 0.86;
      scene.add(new THREE.HemisphereLight("#fff8e9", "#5b6245", 0.62));
      const key = new THREE.DirectionalLight("#fff7e2", 1.15);
      key.position.set(-3, 5, 4);
      scene.add(key);

      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 20);
      const turntable = new THREE.Group();
      scene.add(turntable);

      // A soft round shadow under the bottle.
      const shade = document.createElement("canvas");
      shade.width = shade.height = 128;
      const ctx = shade.getContext("2d")!;
      const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 64);
      g.addColorStop(0, "rgba(30,36,22,0.45)");
      g.addColorStop(0.55, "rgba(30,36,22,0.14)");
      g.addColorStop(1, "rgba(30,36,22,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      const shadowTex = new THREE.CanvasTexture(shade);
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.2, 0.2),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.0005;
      scene.add(shadow);

      const loader = new GLTFLoader();
      const cache = new Map<string, Promise<Loaded>>();
      const models: THREE_NS.Object3D[] = [];
      let framing = BOTTLE;
      const show = (loaded: Loaded) => {
        turntable.clear();
        turntable.add(loaded.model);
        framing = loaded.framing;
        shadow.scale.setScalar(framing.shadow);
      };
      const load = (it: Item, sh: Shape) => {
        const k = it.model ?? modelUrl(sh, it.signature);
        let p = cache.get(k);
        if (!p) {
          p = retry(() => loader.loadAsync(k)).then(({ scene: model }) => {
            // Centre it on the turntable, standing on the floor.
            const box = new THREE.Box3().setFromObject(model);
            const centre = box.getCenter(new THREE.Vector3());
            model.position.x -= centre.x;
            model.position.z -= centre.z;
            model.position.y -= box.min.y;
            models.push(model);
            if (!it.model) {
              finish(model, THREE, maxAnisotropy, FILL_TOP[sh]);
              return { model, framing: BOTTLE };
            }
            finishPack(model, maxAnisotropy);
            const size = box.getSize(new THREE.Vector3());
            const height = Math.max(size.y, size.x * 1.3) * 1.06;
            return { model, framing: { height, focus: size.y / 2 - height * 0.05, shadow: Math.max(size.x, size.z) / 0.08 } };
          });
          // A failed download is forgotten, so choosing the bottle again tries again.
          p.catch(() => cache.delete(k));
          cache.set(k, p);
        }
        return p;
      };

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = canvas;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        dirty.current = true;
      };
      // If the browser takes the graphics context away (GPU reset, too many tabs), ask for it back
      // and redraw once it returns instead of leaving an empty frame.
      const onLost = (e: Event) => e.preventDefault();
      const onRestored = () => {
        dirty.current = true;
        start();
      };
      canvas.addEventListener("webglcontextlost", onLost);
      canvas.addEventListener("webglcontextrestored", onRestored);
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      resize();

      // Draw only while the viewer is on screen, and only when the picture changes.
      let onScreen = false;
      let ratio = movingRatio;
      let stillSince = 0;
      let last = performance.now();
      // Frame pacing: if this device can't keep up, the moving picture gets lighter, step by step.
      let pace = 1 / 60;
      let slowFor = 0;
      // While the page scrolls, the bottle is drawn every other frame so the scroll gets the GPU first.
      let scrolledAt = 0;
      let skip = false;
      const onScroll = () => (scrolledAt = performance.now());
      window.addEventListener("scroll", onScroll, { passive: true });
      const setRatio = (r: number) => {
        if (r === ratio) return;
        ratio = r;
        renderer.setPixelRatio(r);
        resize();
      };
      const tick = (now: number) => {
        frame = 0;
        if (!onScreen) return;
        frame = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const t = target.current;
        const v = view.current;
        const moving =
          (playingRef.current && !drag.current) ||
          !!drag.current ||
          Math.abs(t.yaw - v.yaw) > 0.02 ||
          Math.abs(t.pitch - v.pitch) > 0.02 ||
          Math.abs(t.zoom - v.zoom) > 0.0005;
        if (moving) {
          stillSince = 0;
          // Below ~45 frames a second for a full second: draw the moving bottle at a lower resolution.
          pace += (dt - pace) * 0.1;
          slowFor = pace > 1 / 45 ? slowFor + dt : 0;
          if (slowFor > 1 && movingRatio > 1) {
            movingRatio = Math.max(1, movingRatio - 0.25);
            slowFor = 0;
          }
          setRatio(movingRatio);
          if (now - scrolledAt < 150) {
            skip = !skip;
            // Skipped: the next drawn frame makes up the time, so the turn keeps its speed.
            if (skip) {
              last = now - dt * 1000;
              return;
            }
          }
        } else {
          stillSince ||= now;
          // Settled for a moment: one sharp frame, then nothing until something changes.
          if (now - stillSince > 180 && ratio !== stillRatio) setRatio(stillRatio);
          else if (!dirty.current) return;
        }
        dirty.current = false;
        if (playingRef.current && !drag.current) t.yaw += AUTO_SPEED * dt;
        const ease = 1 - Math.pow(0.0015, dt);
        v.yaw += (t.yaw - v.yaw) * ease;
        v.pitch += (t.pitch - v.pitch) * ease;
        v.zoom += (t.zoom - v.zoom) * ease;
        turntable.rotation.y = (v.yaw * Math.PI) / 180;
        // Orbit the camera up and down around the middle of the bottle.
        const fit = (framing.height * 0.66) / Math.tan(((FOV / 2) * Math.PI) / 180);
        const distance = fit / v.zoom;
        const pitch = (v.pitch * Math.PI) / 180;
        // Aimed a little below the middle, so the bottle sits above the toolbar; zooming moves towards the label.
        const focusY = framing.focus + (v.zoom - 1) * 0.012;
        camera.position.set(0, focusY + Math.sin(pitch) * distance, Math.cos(pitch) * distance);
        camera.lookAt(0, focusY, 0);
        renderer.render(scene, camera);
      };
      const start = () => {
        if (frame || !onScreen) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      };
      const seen = new IntersectionObserver(([e]) => {
        onScreen = !!e?.isIntersecting;
        if (onScreen) start();
      });
      seen.observe(canvas);
      // Wakes the loop after a pause (drag, buttons, a new bottle).
      const wake = () => {
        dirty.current = true;
        start();
      };

      stage.current = {
        THREE,
        renderer,
        scene,
        camera,
        turntable,
        load,
        show,
        wake,
        dispose: () => {
          ro.disconnect();
          seen.disconnect();
          canvas.removeEventListener("webglcontextlost", onLost);
          canvas.removeEventListener("webglcontextrestored", onRestored);
          window.removeEventListener("scroll", onScroll);
          cancelAnimationFrame(frame);
          shadowTex.dispose();
          shadow.geometry.dispose();
          (shadow.material as THREE_NS.Material).dispose();
          environment.dispose();
          (scene.background as THREE_NS.Texture | null)?.dispose?.();
          pmrem.dispose();
          [scene, ...models].forEach((root) => root.traverse((o) => {
            const mesh = o as THREE_NS.Mesh;
            mesh.geometry?.dispose();
            const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
            mats.forEach((m) => {
              Object.values(m).forEach((v) => (v as THREE_NS.Texture)?.isTexture && (v as THREE_NS.Texture).dispose());
              m.dispose();
            });
          }));
          renderer.dispose();
          // Give the GPU context back now, not whenever the browser gets to it, but only once the
          // canvas has left the page. React can tear this effect down and run it again on the same
          // canvas (always in development, and when it rebuilds the page); a context lost on purpose
          // never comes back, so the second start would fail with "3D isn't available".
          if (!canvas.isConnected) renderer.forceContextLoss();
        },
      };
      // No turning on its own for visitors who prefer less motion.
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
      setStageOn(true);
    })().catch(() => !cancelled && setStatus("error"));

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      stage.current?.dispose();
      stage.current = null;
      setStageOn(false);
    };
  }, [near]);

  // Show the chosen bottle, with a little turn as it arrives.
  useEffect(() => {
    const s = stage.current;
    if (!stageOn || !s) return;
    let cancelled = false;
    let prefetch = 0;
    const slow = window.setTimeout(() => !cancelled && setStatus((st) => (st === "ready" ? st : "loading")), 0);
    s.load(item, shape)
        .then((loaded) => {
          if (cancelled) return;
          s.show(loaded);
          const old = s.scene.background as THREE_NS.Texture | null;
          s.scene.background = backdrop(s.THREE, GLOWS[item.signature], document.documentElement.dataset.theme === "dark");
          old?.dispose?.();
          view.current.yaw = target.current.yaw - 70;
          s.wake();
          setStatus("ready");
          // Fetch the other signatures in this bottle once the page is quiet, so switching is instant.
          if (!bottles) return;
          prefetch = window.setTimeout(() => {
            for (const other of items) if (other !== item) void s.load(other, shape).catch(() => {});
          }, 2500);
        })
        .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
      window.clearTimeout(slow);
      window.clearTimeout(prefetch);
    };
  }, [item, items, bottles, shape, stageOn]);

  /* ---- Controls ---- */
  const turn = (deg: number) => {
    setPlaying(false);
    target.current.yaw += deg;
    stage.current?.wake();
  };
  const zoom = (by: number) => {
    target.current.zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, target.current.zoom * by));
    stage.current?.wake();
  };
  const reset = () => {
    const yaw = Math.round(target.current.yaw / 360) * 360 + START.yaw;
    target.current = { ...START, yaw };
    stage.current?.wake();
  };
  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    setPlaying(false);
    stage.current?.wake();
  };
  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    target.current.yaw += (e.clientX - d.x) * 0.5;
    target.current.pitch = Math.min(PITCH_MAX, Math.max(PITCH_MIN, target.current.pitch + (e.clientY - d.y) * 0.3));
    d.x = e.clientX;
    d.y = e.clientY;
  };
  const onUp = () => {
    drag.current = null;
  };
  const onKey = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const map: Record<string, () => void> = {
      ArrowLeft: () => turn(-20),
      ArrowRight: () => turn(20),
      ArrowUp: () => (target.current.pitch = Math.min(PITCH_MAX, target.current.pitch + 6)),
      ArrowDown: () => (target.current.pitch = Math.max(PITCH_MIN, target.current.pitch - 6)),
      "+": () => zoom(1.2),
      "=": () => zoom(1.2),
      "-": () => zoom(1 / 1.2),
      "0": reset,
    };
    const fn = map[e.key];
    if (fn) {
      e.preventDefault();
      fn();
      stage.current?.wake();
    }
  };

  return (
    <div className="o3d" ref={boxRef}>
      <div className={`o3d-stage o3d-stage-${item.signature}`}>
        <div className={`o3d-poster${status === "ready" ? " is-hidden" : ""}`} aria-hidden={status === "ready"}>
          <Image src={item.poster} alt={status === "ready" ? "" : item.alt} sizes="(min-width: 900px) 30vw, 60vw" loading="eager" />
        </div>
        <canvas
          ref={canvasRef}
          className={`o3d-canvas${status === "ready" ? " is-ready" : ""}`}
          tabIndex={0}
          role="img"
          aria-label={labels.canvas.replace("{name}", bottles ? `${item.title}, ${labels.shapes[shape]}` : item.title)}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onDoubleClick={reset}
          onKeyDown={onKey}
        />
        {status === "loading" && (
          <p className="o3d-status" role="status">
            <span className="o3d-spinner" aria-hidden="true" />
            {labels.loading}
          </p>
        )}
        {status === "error" && <p className="o3d-status" role="status">{labels.error}</p>}
        {bottles && <div className="o3d-shapes" role="radiogroup" aria-label={labels.shape}>
          {SHAPES.map((sh) => (
            <button
              key={sh}
              type="button"
              role="radio"
              aria-checked={sh === shape}
              className={sh === shape ? "is-on" : undefined}
              onClick={() => setShape(sh)}
            >
              <span className={`o3d-shape-icon o3d-shape-${sh}`} aria-hidden="true" />
              {labels.shapes[sh]}
            </button>
          ))}
        </div>}
        {status === "ready" && (
          <>
            <p className="o3d-hint" aria-hidden="true">
              <span className="o3d-hand">⟲</span> {labels.hint}
            </p>
            <div className="o3d-tools">
              <button type="button" onClick={() => turn(-45)} aria-label={labels.left}><span aria-hidden="true">↺</span></button>
              <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? labels.pause : labels.play}>
                <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
              </button>
              <button type="button" onClick={() => turn(45)} aria-label={labels.right}><span aria-hidden="true">↻</span></button>
              <span className="o3d-sep" aria-hidden="true" />
              <button type="button" onClick={() => zoom(1 / 1.25)} aria-label={labels.zoomOut}><span aria-hidden="true">−</span></button>
              <button type="button" onClick={() => zoom(1.25)} aria-label={labels.zoomIn}><span aria-hidden="true">+</span></button>
              <button type="button" onClick={reset} aria-label={labels.reset}><span aria-hidden="true">⤾</span></button>
            </div>
          </>
        )}
      </div>

      <div className="o3d-list" role="tablist" aria-orientation="vertical">
        {items.map((i) => (
          <button
            key={i.key}
            id={i.model ? `pack-${i.key}` : undefined}
            type="button"
            role="tab"
            aria-selected={i.key === active}
            className={`o3d-tab${i.key === active ? " is-on" : ""}`}
            onClick={() => {
              setActive(i.key);
              // Another pack than the address says: forget it, so the same photo can be chosen again.
              if (window.location.hash.startsWith("#pack-")) window.history.replaceState(null, "", window.location.pathname + window.location.search);
            }}
          >
            <span className="o3d-dot" style={{ background: DOTS[i.signature] }} aria-hidden="true" />
            <span className="o3d-tab-copy">
              <span className="o3d-kicker">{i.kicker}</span>
              <span className="o3d-title">{i.title}</span>
              <span className="o3d-text">{i.text}</span>
            </span>
            {i.model && <Image src={i.poster} alt="" sizes="130px" className="o3d-thumb" />}
          </button>
        ))}
      </div>
    </div>
  );
}


/**
 * Tunes a loaded bottle to look like the Studio preview (components/studio/BottleScene.tsx and its
 * supplier models): thin, clear amber-green glass with golden oil inside, and a label that stays sharp
 * at every angle. The ORZETA models have one thick glass body and no oil, so the oil is added here:
 * a slightly smaller copy of the glass, cut at the fill level.
 */
function finish(model: THREE_NS.Object3D, THREE: typeof THREE_NS, maxAnisotropy: number, fillTop: number) {
  let glass: THREE_NS.Mesh | null = null;
  model.traverse((o) => {
    const mesh = o as THREE_NS.Mesh;
    if (!mesh.isMesh) return;
    const material = mesh.material as THREE_NS.MeshPhysicalMaterial;
    if (material.map) {
      // The label: filtered for oblique views, and drawn in front of the glass it wraps.
      material.map.anisotropy = maxAnisotropy;
      material.map.needsUpdate = true;
      material.roughness = 0.53;
      material.polygonOffset = true;
      material.polygonOffsetFactor = -2;
      material.polygonOffsetUnits = -2;
      mesh.renderOrder = 2;
    } else if (material.transmission > 0) {
      // The Studio's "Antique amber-green glass".
      material.color = new THREE.Color().setRGB(0.25, 0.21, 0.078, THREE.SRGBColorSpace);
      material.roughness = 0.16;
      material.transmission = 0.96;
      material.ior = 1.51;
      material.thickness = 0.004;
      material.attenuationColor = new THREE.Color().setRGB(0.45, 0.37, 0.12, THREE.SRGBColorSpace);
      material.attenuationDistance = 0.005;
      material.clearcoat = 1;
      material.clearcoatRoughness = 0.1;
      glass = mesh;
    }
    material.needsUpdate = true;
  });

  const body = glass as THREE_NS.Mesh | null;
  if (!body) return;
  // The Studio's "Golden olive oil", inside the glass up to the fill level.
  const oil = new THREE.Mesh(
    body.geometry,
    new THREE.MeshPhysicalMaterial({
      name: "Golden olive oil",
      color: new THREE.Color().setRGB(0.76, 0.48, 0.085, THREE.SRGBColorSpace),
      roughness: 0.18,
      transmission: 0.47,
      ior: 1.47,
      thickness: 0.038,
      attenuationColor: new THREE.Color().setRGB(0.87, 0.59, 0.12, THREE.SRGBColorSpace),
      attenuationDistance: 0.075,
      side: THREE.DoubleSide,
      clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, -1, 0), fillTop)],
    }),
  );
  oil.name = "Olive oil";
  oil.position.copy(body.position);
  oil.quaternion.copy(body.quaternion);
  oil.scale.copy(body.scale).multiply(new THREE.Vector3(0.94, 0.985, 0.94));
  oil.position.y += 0.003;
  // Shares the glass geometry; disposing it twice is harmless.
  body.parent?.add(oil);
}

/** The printed label of a tin or PET bottle keeps its own colours: the tone mapping of the scene would wash them out. */
function finishPack(model: THREE_NS.Object3D, maxAnisotropy: number) {
  model.traverse((o) => {
    const material = (o as THREE_NS.Mesh).material as THREE_NS.MeshStandardMaterial | undefined;
    if ((material as THREE_NS.MeshPhysicalMaterial | undefined)?.transmission) {
      // The 1 L PET bottle: a clear shell over solid golden oil, lighter to draw than real refraction.
      const physical = material as THREE_NS.MeshPhysicalMaterial;
      const oil = /oil/i.test(physical.name);
      physical.transmission = 0;
      if (oil) physical.color.setRGB(0.46, 0.25, 0.01);
      else physical.color.setRGB(0.62, 0.66, 0.55);
      physical.transparent = !oil;
      physical.opacity = oil ? 1 : 0.2;
      physical.needsUpdate = true;
    }
    if (!material?.map) return;
    material.map.anisotropy = maxAnisotropy;
    material.toneMapped = false;
    material.color.setScalar(0.7);
    material.envMapIntensity = 0.6;
    material.needsUpdate = true;
  });
}
