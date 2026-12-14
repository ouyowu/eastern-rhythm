"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { inter, serifTC } from "./fonts";

export type RingToken = {
  ch: string;
  elKey: "wood" | "fire" | "earth" | "metal" | "water";
  elName: string;
  sublabel?: string;
};

type MaterialStyle = {
  base: string;
  accent: string;
  ink: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  emissive: string;
};

const EL_STYLES: Record<RingToken["elKey"], MaterialStyle> = {
  wood: {
    base: "#129E6A",
    accent: "#5CE6B0",
    ink: "#ECFDF5",
    metalness: 0.12,
    roughness: 0.22,
    clearcoat: 0.9,
    emissive: "#073D28",
  },
  fire: {
    base: "#E64035",
    accent: "#FF9B93",
    ink: "#FFF5F5",
    metalness: 0.14,
    roughness: 0.18,
    clearcoat: 0.95,
    emissive: "#4A110E",
  },
  earth: {
    base: "#D98A14",
    accent: "#FAD07A",
    ink: "#FFFBEB",
    metalness: 0.16,
    roughness: 0.24,
    clearcoat: 0.85,
    emissive: "#452905",
  },
  metal: {
    base: "#5E6AE8",
    accent: "#C4CAFF",
    ink: "#F5F7FF",
    metalness: 0.58,
    roughness: 0.2,
    clearcoat: 0.8,
    emissive: "#1C215E",
  },
  water: {
    base: "#0E94D4",
    accent: "#7CD8FC",
    ink: "#F0F9FF",
    metalness: 0.1,
    roughness: 0.12,
    clearcoat: 1.0,
    emissive: "#07344E",
  },
};

function createTileTexture(token: RingToken, style: MaterialStyle): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const sans = `${inter.style.fontFamily}, -apple-system, sans-serif`;
  const tc = `700 218px ${serifTC.style.fontFamily}, "Songti TC", serif`;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  draw();
  // Web fonts may still be loading: draw again once the character's glyphs are here.
  Promise.all([document.fonts.load(tc, token.ch), document.fonts.load(`600 32px ${sans}`)])
    .then(() => {
      draw();
      tex.needsUpdate = true;
    })
    .catch(() => {});
  return tex;

  function draw() {
    // Rich ceramic / glass studio gradient face
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, style.accent);
    grad.addColorStop(0.32, style.base);
    grad.addColorStop(1, style.emissive);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Specular top-left sheen
    const sheen = ctx.createRadialGradient(130, 110, 18, 170, 150, 310);
    sheen.addColorStop(0, "rgba(255,255,255,0.42)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0.08)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, size, size);

    // Subtle recessed inner frame
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 6;
    const pad = 34;
    ctx.beginPath();
    ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, 48);
    ctx.stroke();

    // Subtle top label (pillar or element)
    if (token.sublabel) {
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      ctx.font = `600 28px ${sans}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(token.sublabel.toUpperCase(), size / 2, 86);
    }

    // Carved Chinese totem character
    ctx.shadowColor = "rgba(0,0,0,0.32)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = style.ink;
    ctx.font = tc;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(token.ch, size / 2, size / 2 - 4);

    // Bottom English element tag
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = `600 32px ${sans}`;
    ctx.fillText(token.elName, size / 2, size - 78);
  }
}

function createRoundedPlaqueGeometry(w: number, h: number, radius: number, depth: number) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + w - radius, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + radius);
  shape.lineTo(x + w, y + h - radius);
  shape.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  shape.lineTo(x + radius, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.08,
    bevelThickness: 0.08,
  });
  geo.center();
  return geo;
}

export default function Ring3D({ items }: { items: RingToken[] }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeIndexRef = useRef<number | null>(null);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setWebglOk(false);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglOk(false);
      return;
    }

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 340;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 8.2);

    // Studio three-point + rim lighting for tactile ceramic & glass luster
    const ambient = new THREE.AmbientLight(0xdce6ff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88b4ff, 1.5);
    rimLight.position.set(-6, -3, -4);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0xffd5b0, 1.4, 20);
    warmFill.position.set(3, -4, 4);
    scene.add(warmFill);

    const rig = new THREE.Group();
    scene.add(rig);

    // Outer & inner frosted counter-rotating orbital rings
    const ringMatOuter = new THREE.MeshPhysicalMaterial({
      color: 0xdbe5ff,
      metalness: 0.35,
      roughness: 0.18,
      transmission: 0.55,
      transparent: true,
      opacity: 0.32,
      clearcoat: 1,
    });
    const ringMatInner = new THREE.MeshPhysicalMaterial({
      color: 0x9fb8ff,
      metalness: 0.6,
      roughness: 0.25,
      transparent: true,
      opacity: 0.24,
      clearcoat: 0.9,
    });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.045, 20, 96), ringMatOuter);
    outerRing.rotation.x = Math.PI * 0.44;
    outerRing.rotation.y = 0.22;
    rig.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.032, 16, 84), ringMatInner);
    innerRing.rotation.x = -Math.PI * 0.38;
    innerRing.rotation.y = -0.28;
    rig.add(innerRing);

    // Counter-rotating tile groups
    const orbitGroup = new THREE.Group();
    rig.add(orbitGroup);

    const tileGeo = createRoundedPlaqueGeometry(1.12, 1.12, 0.22, 0.16);
    const faceGeo = new THREE.PlaneGeometry(0.96, 0.96);

    const tileMeshes: THREE.Group[] = [];
    const pickTargets: THREE.Object3D[] = [];
    const textures: THREE.Texture[] = [];
    const materials: THREE.Material[] = [ringMatOuter, ringMatInner];

    const count = items.length;
    const radius = count > 5 ? 2.48 : 2.28;

    items.forEach((token, idx) => {
      const style = EL_STYLES[token.elKey];
      const tex = createTileTexture(token, style);
      textures.push(tex);

      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(style.base),
        emissive: new THREE.Color(style.emissive),
        emissiveIntensity: 0.35,
        metalness: style.metalness,
        roughness: style.roughness,
        clearcoat: style.clearcoat,
        clearcoatRoughness: 0.12,
      });
      const faceMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.22,
        metalness: 0.08,
      });
      materials.push(bodyMat, faceMat);

      const tileGroup = new THREE.Group();
      const body = new THREE.Mesh(tileGeo, bodyMat);
      body.userData.tokenIndex = idx;
      tileGroup.add(body);

      const front = new THREE.Mesh(faceGeo, faceMat);
      front.position.z = 0.165;
      front.userData.tokenIndex = idx;
      tileGroup.add(front);

      const back = new THREE.Mesh(faceGeo, faceMat);
      back.position.z = -0.165;
      back.rotation.y = Math.PI;
      back.userData.tokenIndex = idx;
      tileGroup.add(back);

      const angle = (idx / count) * Math.PI * 2;
      const elevation = (idx % 2 === 0 ? 1 : -1) * 0.42;
      tileGroup.position.set(Math.cos(angle) * radius, elevation, Math.sin(angle) * radius);
      tileGroup.userData.baseAngle = angle;
      tileGroup.userData.baseY = elevation;
      tileGroup.userData.tokenIndex = idx;

      orbitGroup.add(tileGroup);
      tileMeshes.push(tileGroup);
      pickTargets.push(body, front, back);
    });

    // Pointer interaction (gentle tilt + click to inspect)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let targetTiltX = 0.14;
    let targetTiltY = 0;
    let manualSpin = 0;
    let dragging = false;
    let lastX = 0;
    let downX = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      downX = e.clientX;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetTiltY = nx * 0.28;
      targetTiltX = 0.14 - ny * 0.18;

      if (dragging) {
        manualSpin += (e.clientX - lastX) * 0.008;
        lastX = e.clientX;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.abs(e.clientX - downX);
      dragging = false;
      if (moved < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(pickTargets, false);
        if (hits.length > 0) {
          const hitIdx = hits[0].object.userData.tokenIndex as number;
          setActiveIndex((prev) => (prev === hitIdx ? null : hitIdx));
        } else {
          setActiveIndex(null);
        }
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smoothly interpolate camera rig tilt
      rig.rotation.x += (targetTiltX - rig.rotation.x) * 0.06;
      rig.rotation.y += (targetTiltY - rig.rotation.y) * 0.06;

      // Counter-rotating rings
      outerRing.rotation.z = t * 0.24;
      innerRing.rotation.z = -t * 0.34;

      const selected = activeIndexRef.current;
      const baseSpin = selected === null ? t * 0.22 + manualSpin : manualSpin;

      tileMeshes.forEach((group, idx) => {
        const a = (group.userData.baseAngle as number) + baseSpin;
        const baseY = group.userData.baseY as number;
        const isSelected = selected === idx;

        const targetX = isSelected ? 0 : Math.cos(a) * radius;
        const targetY = isSelected ? 0.1 : baseY + Math.sin(t * 1.4 + idx) * 0.14;
        const targetZ = isSelected ? 2.6 : Math.sin(a) * radius;

        group.position.x += (targetX - group.position.x) * 0.08;
        group.position.y += (targetY - group.position.y) * 0.08;
        group.position.z += (targetZ - group.position.z) * 0.08;

        const targetScale = isSelected ? 1.32 : selected === null ? 1 : 0.86;
        group.scale.x += (targetScale - group.scale.x) * 0.1;
        group.scale.y += (targetScale - group.scale.y) * 0.1;
        group.scale.z += (targetScale - group.scale.z) * 0.1;

        // Always face camera gracefully with subtle floating sway
        group.lookAt(camera.position);
        group.rotation.z += Math.sin(t * 1.1 + idx) * 0.04;
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      tileGeo.dispose();
      faceGeo.dispose();
      outerRing.geometry.dispose();
      innerRing.geometry.dispose();
      textures.forEach((tex) => tex.dispose());
      materials.forEach((mat) => mat.dispose());
      renderer.dispose();
    };
  }, [items]);

  if (!webglOk) {
    return (
      <div className="ring-fallback" aria-hidden="true">
        {items.map((it, i) => (
          <div key={`${it.ch}-${i}`} className="static-plaque" data-el={it.elKey}>
            {it.sublabel && <span className="plaque-sub">{it.sublabel}</span>}
            <b>{it.ch}</b>
            <span>{it.elName}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="ring-stage">
      <div
        ref={mountRef}
        className="ring-canvas"
        aria-hidden="true"
        title="Drag to spin or click a tile to inspect"
      />
      <div className="ring-pills" aria-hidden="true">
        {items.map((it, idx) => (
          <button
            key={`${it.ch}-${idx}`}
            type="button"
            className={`ring-pill ${activeIndex === idx ? "active" : ""}`}
            data-el={it.elKey}
            onClick={() => setActiveIndex((prev) => (prev === idx ? null : idx))}
            tabIndex={-1}
          >
            <span className="ring-pill-ch">{it.ch}</span>
            <span>{it.sublabel ?? it.elName}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
