"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { contactShadow, createTexture } from "@/lib/studio/bottle-kit";
import type { CartonSize } from "@/lib/studio/carton";

type Faces = { front: HTMLCanvasElement; side: HTMLCanvasElement; top: HTMLCanvasElement };

/** The shipping carton in its real proportions. Dragging, or the arrow keys, turns it. */
export function CartonScene({ faces, size, label, failed }: { faces: Faces; size: CartonSize; label: string; failed: string }) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<{ renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; box: THREE.Mesh | null; turn: THREE.Group; shadow: ReturnType<typeof contactShadow> } | null>(null);
  const angle = useRef({ yaw: -34, pitch: 20 });
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const [broken, setBroken] = useState(false);

  function draw() {
    const v = view.current;
    if (!v) return;
    v.turn.rotation.y = THREE.MathUtils.degToRad(angle.current.yaw);
    const pitch = THREE.MathUtils.degToRad(angle.current.pitch);
    v.camera.position.set(0, Math.sin(pitch) * 6, Math.cos(pitch) * 6);
    v.camera.lookAt(0, 0, 0);
    v.renderer.render(v.scene, v.camera);
  }

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      queueMicrotask(() => setBroken(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, .07, .1, 100, { size: 128 });
    room.dispose();
    pmrem.dispose();
    scene.environment = environment.texture;
    scene.environmentIntensity = .75;
    const key = new THREE.DirectionalLight("#fff6e4", 1.5);
    key.position.set(-2.5, 5, 4);
    scene.add(key);
    const turn = new THREE.Group();
    const shadow = contactShadow();
    turn.add(shadow);
    scene.add(turn);
    const camera = new THREE.PerspectiveCamera(30, 1, .1, 30);
    view.current = { renderer, scene, camera, box: null, turn, shadow };
    container.append(renderer.domElement);
    const resize = () => {
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 360;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      // A narrow screen steps back, so the whole carton stays in view.
      camera.fov = w / h < 1 ? 30 / (w / h) : 30;
      camera.updateProjectionMatrix();
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    return () => {
      observer.disconnect();
      shadow.geometry.dispose();
      shadow.material.map?.dispose();
      shadow.material.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      view.current = null;
    };
  }, []);

  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const { length, width, height } = size;
    // The carton fills the view whatever its size: its proportions are what matters here.
    const unit = 2.5 / Math.hypot(length, width, height) * 1.12;
    const textures = { front: createTexture(faces.front), side: createTexture(faces.side), top: createTexture(faces.top) };
    for (const texture of Object.values(textures)) texture.anisotropy = 8;
    const paper = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, roughness: .88 });
    const [front, side, top] = [paper(textures.front), paper(textures.side), paper(textures.top)];
    const box = new THREE.Mesh(new THREE.BoxGeometry(length * unit, height * unit, width * unit), [side, side, top, top, front, front]);
    v.turn.add(box);
    v.box = box;
    v.shadow.position.y = -height * unit / 2 - .01;
    v.shadow.scale.set(length * unit / 2.4 * 1.45, width * unit / 1.9 * 1.5, 1);
    draw();
    return () => {
      v.turn.remove(box);
      box.geometry.dispose();
      for (const material of [front, side, top]) { material.map?.dispose(); material.dispose(); }
    };
  }, [faces, size]);

  function turnBy(yaw: number, pitch: number) {
    angle.current = { yaw: angle.current.yaw + yaw, pitch: THREE.MathUtils.clamp(angle.current.pitch + pitch, -12, 80) };
    draw();
  }

  if (broken) return <p className="p-6 text-sm text-mid" role="alert">{failed}</p>;
  return (
    <div ref={host} className="wk-carton-stage" role="img" aria-label={label} tabIndex={0}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, ...angle.current }; }}
      onPointerMove={(e) => {
        const start = drag.current;
        if (!start) return;
        angle.current = { yaw: start.yaw + (e.clientX - start.x) * .5, pitch: THREE.MathUtils.clamp(start.pitch + (e.clientY - start.y) * .35, -12, 80) };
        draw();
      }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
      onKeyDown={(e) => {
        const move = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key];
        if (!move) return;
        e.preventDefault();
        turnBy(move[0]!, move[1]!);
      }} />
  );
}
