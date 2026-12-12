/**
 * Panggung 3D: satu ThreeCanvas, rig cahaya bernama (suasana), langit gradasi, kabut, kamera orbit
 * lensa panjang (terasa isometrik), bintang, matahari/bulan kotak.
 *
 * Pola cerita: SATU dunia + SATU kamera yang berpindah lewat kunci `camPath`. Ganti tempat = potong
 * di balik `BlockWipe` (lihat fx.tsx). Jangan menumpuk dua ThreeCanvas (render jadi dua kali berat).
 */
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ramp } from "../../../core/ease";
import { CUBE, hash, lerp, type V3 } from "./voxel";

// ---------------- suasana / rig cahaya ----------------
export type Mood = {
  /** elevasi & azimut matahari (rad). az 0 = dari arah kamera default (+z). */
  el: number;
  az: number;
  sun: string;
  sunI: number;
  hemiSky: string;
  hemiGround: string;
  hemi: number;
  top: string;
  mid: string;
  low: string;
  fog: string;
  /** 0..1 bintang tampak. */
  stars: number;
};

export const MOODS = {
  siang: { el: 0.95, az: -0.55, sun: "#fff5e0", sunI: 2.6, hemiSky: "#cfe6ff", hemiGround: "#b7d29a", hemi: 1.35, top: "#4aa3ef", mid: "#8cc8f7", low: "#d8efff", fog: "#cfe8fb", stars: 0 },
  sore: { el: 0.42, az: -0.9, sun: "#ffd29a", sunI: 2.8, hemiSky: "#ffd9b8", hemiGround: "#b9a77a", hemi: 1.2, top: "#5b8fdc", mid: "#f3b58b", low: "#ffd9a3", fog: "#f6caa4", stars: 0 },
  senja: { el: 0.14, az: -1.05, sun: "#ff8a4c", sunI: 2.4, hemiSky: "#c58fb0", hemiGround: "#7d6a5a", hemi: 1.0, top: "#3b3f8f", mid: "#d9708a", low: "#ffa35c", fog: "#c98a8f", stars: 0.15 },
  malam: { el: 0.75, az: 0.6, sun: "#c4d4ff", sunI: 1.9, hemiSky: "#8fa2ea", hemiGround: "#3e4a78", hemi: 1.45, top: "#121d58", mid: "#2b3c8c", low: "#5262b4", fog: "#2e3f84", stars: 1 },
  gua: { el: 0.6, az: 0.3, sun: "#ffb27a", sunI: 1.4, hemiSky: "#5a4a6a", hemiGround: "#2a1a1a", hemi: 0.7, top: "#1a1222", mid: "#3a2030", low: "#6a2e2a", fog: "#2a1820", stars: 0 },
} satisfies Record<string, Mood>;

const hexMix = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

export const mixMood = (a: Mood, b: Mood, t: number): Mood => ({
  el: lerp(a.el, b.el, t),
  az: lerp(a.az, b.az, t),
  sun: hexMix(a.sun, b.sun, t),
  sunI: lerp(a.sunI, b.sunI, t),
  hemiSky: hexMix(a.hemiSky, b.hemiSky, t),
  hemiGround: hexMix(a.hemiGround, b.hemiGround, t),
  hemi: lerp(a.hemi, b.hemi, t),
  top: hexMix(a.top, b.top, t),
  mid: hexMix(a.mid, b.mid, t),
  low: hexMix(a.low, b.low, t),
  fog: hexMix(a.fog, b.fog, t),
  stars: lerp(a.stars, b.stars, t),
});

/** Jalur suasana: [[frame, mood], ...], dicampur halus di antara kunci. */
export const moodAt = (frame: number, keys: readonly (readonly [number, Mood])[]): Mood => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (frame <= keys[i + 1][0]) return mixMood(keys[i][1], keys[i + 1][1], ramp(frame, keys[i][0], keys[i + 1][0]));
  }
  return keys[keys.length - 1][1];
};

export const sunDir = (m: Mood): THREE.Vector3 => new THREE.Vector3(Math.sin(m.az) * Math.cos(m.el), Math.sin(m.el), Math.cos(m.az) * Math.cos(m.el));

// ---------------- kamera ----------------
/** Kamera orbit: titik bidik, jarak, azimut, elevasi (rad), fov kecil = lensa panjang (lebih isometrik). */
export type Cam = { target: V3; dist: number; az: number; el: number; fov: number };

/** Singkatan kunci kamera: K(target, dist, az, el, fov). */
export const K = (target: V3, dist: number, az: number, el: number, fov: number): Cam => ({ target, dist, az, el, fov });

export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  target: [lerp(a.target[0], b.target[0], t), lerp(a.target[1], b.target[1], t), lerp(a.target[2], b.target[2], t)],
  dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), t)),
  az: lerp(a.az, b.az, t),
  el: lerp(a.el, b.el, t),
  fov: lerp(a.fov, b.fov, t),
});

/**
 * Jalur kamera dari kunci [[frame, Cam], ...], meluncur ber-easing di antara kunci.
 * Potong keras (di balik BlockWipe): taruh dua kunci berjarak 1 frame.
 */
export const camPath = (frame: number, keys: readonly (readonly [number, Cam])[]): Cam => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, a] = keys[i];
    const [fb, b] = keys[i + 1];
    if (frame <= fb) return fb - fa <= 1 ? (frame < fb ? a : b) : mixCam(a, b, ramp(frame, fa, fb));
  }
  return keys[keys.length - 1][1];
};

/** Getar kamera (benturan, gempa). amp dalam satuan kubus. */
export const shakeCam = (c: Cam, frame: number, amp: number): Cam =>
  amp <= 0 ? c : { ...c, target: [c.target[0] + Math.sin(frame * 2.1) * amp, c.target[1] + Math.sin(frame * 2.9 + 1) * amp * 0.7, c.target[2] + Math.cos(frame * 2.5) * amp] };

const CameraRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const [tx, ty, tz] = cam.target;
    camera.fov = cam.fov;
    camera.near = 0.5;
    camera.far = 600;
    camera.position.set(tx + Math.sin(cam.az) * Math.cos(cam.el) * cam.dist, ty + Math.sin(cam.el) * cam.dist, tz + Math.cos(cam.az) * Math.cos(cam.el) * cam.dist);
    camera.lookAt(tx, ty, tz);
    camera.updateProjectionMatrix();
  }, [camera, cam]);
  return null;
};

/** Titik dunia -> piksel layar (untuk menaruh teks/penanda 2D di dekat benda 3D). */
export const worldToScreen = (cam: Cam, p: V3, width: number, height: number): [number, number] => {
  const c = new THREE.PerspectiveCamera(cam.fov, width / height, 0.5, 600);
  const [tx, ty, tz] = cam.target;
  c.position.set(tx + Math.sin(cam.az) * Math.cos(cam.el) * cam.dist, ty + Math.sin(cam.el) * cam.dist, tz + Math.cos(cam.az) * Math.cos(cam.el) * cam.dist);
  c.lookAt(tx, ty, tz);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  return [((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height];
};

/**
 * Titik jauh di langit yang PASTI terlihat di layar: dx/dy = geser dari tengah layar dalam radian
 * (dy +0,1 = sedikit di atas tengah). Pakai untuk matahari/bulan: `<SkyCube at={skyPoint(cam, 0.02, 0.08)} />`.
 */
export const skyPoint = (cam: Cam, dx: number, dy: number, dist = 240): V3 => {
  const [tx, ty, tz] = cam.target;
  const pos = new THREE.Vector3(tx + Math.sin(cam.az) * Math.cos(cam.el) * cam.dist, ty + Math.sin(cam.el) * cam.dist, tz + Math.cos(cam.az) * Math.cos(cam.el) * cam.dist);
  const fwd = new THREE.Vector3(tx, ty, tz).sub(pos).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const d = fwd.multiplyScalar(Math.cos(dy) * Math.cos(dx)).add(up.multiplyScalar(Math.sin(dy))).add(right.multiplyScalar(Math.sin(dx) * Math.cos(dy)));
  const p = pos.add(d.multiplyScalar(dist));
  return [p.x, p.y, p.z];
};

// ---------------- langit ----------------
const SkyBg: React.FC<{ m: Mood }> = ({ m }) => {
  const scene = useThree((s) => s.scene);
  const tex = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 256;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useLayoutEffect(() => {
    if (!tex) return;
    const g = (tex.image as HTMLCanvasElement).getContext("2d");
    if (!g) return;
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, m.top);
    grad.addColorStop(0.55, m.mid);
    grad.addColorStop(0.85, m.low);
    grad.addColorStop(1, m.low);
    g.fillStyle = grad;
    g.fillRect(0, 0, 4, 256);
    tex.needsUpdate = true;
    scene.background = tex;
  }, [m, scene, tex]);
  return null;
};

/** Bintang kotak di kubah langit (satu InstancedMesh, dibuat sekali). */
const STAR_N = 160;
const Stars: React.FC<{ k: number; frame: number; center: V3 }> = ({ k, frame, center }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const M = new THREE.Matrix4();
    for (let i = 0; i < STAR_N; i++) {
      const a = hash(i, 9) * Math.PI * 2;
      const e = 0.12 + hash(i, 10) * 1.2;
      const r = 220;
      const tw = 0.6 + 0.4 * Math.sin(frame * (0.08 + hash(i, 11) * 0.1) + i);
      const s = (1.9 + hash(i, 12) * 2.4) * tw * k;
      M.makeRotationY(a + frame * 0.002).setPosition(center[0] + Math.cos(a) * Math.cos(e) * r, center[1] + Math.sin(e) * r, center[2] + Math.sin(a) * Math.cos(e) * r);
      M.scale(new THREE.Vector3(s, s, s));
      m.setMatrixAt(i, M);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  if (k <= 0.01) return null;
  return (
    <instancedMesh ref={ref} args={[CUBE, undefined, STAR_N]} frustumCulled={false}>
      <meshBasicMaterial color={"#fff6d8"} fog={false} />
    </instancedMesh>
  );
};

/**
 * Matahari atau bulan kotak besar di langit. `at` = posisi dunia (paling mudah dari `skyPoint`),
 * kalau kosong: searah cahaya suasana, sejauh `dist` dari `center`.
 */
export const SkyCube: React.FC<{ m: Mood; center?: V3; at?: V3; color: string; size?: number; dist?: number; spin?: number }> = ({ m, center = [0, 0, 0], at, color, size = 14, dist = 200, spin = 0 }) => {
  const d = sunDir(m).normalize();
  const p: V3 = at ?? [center[0] + d.x * dist, center[1] + d.y * dist, center[2] + d.z * dist];
  return (
    <group position={p} rotation={[0.3, spin, 0.2]}>
      <mesh geometry={CUBE} scale={size}>
        <meshBasicMaterial color={color} fog={false} />
      </mesh>
      <mesh geometry={CUBE} scale={size * 1.5}>
        <meshBasicMaterial color={color} fog={false} transparent opacity={0.25} />
      </mesh>
    </group>
  );
};

// ---------------- panggung ----------------
export type StageProps = {
  width: number;
  height: number;
  cam: Cam;
  mood: Mood;
  frame: number;
  /** pusat kotak bayangan (taruh di benda yang sedang dilihat) + setengah lebarnya. */
  shadowCenter?: V3;
  shadowExtent?: number;
  /** kabut [dekat, jauh] dalam satuan kubus dari kamera. */
  fog?: [number, number];
  /** cahaya pinggir kebiruan dari belakang benda (0 = mati). Bagus untuk malam: tokoh terpisah dari latar. */
  rim?: number;
  /** naikkan terang/gamma seluruh gambar (1 = normal, 1,1 = sedikit lebih terang). */
  brighten?: number;
  children: React.ReactNode;
};

/** Satu ThreeCanvas lengkap: kamera, langit, kabut, matahari berbayangan + cahaya langit, bintang. */
export const VoxStage: React.FC<StageProps> = ({ width, height, cam, mood: m, frame, shadowCenter, shadowExtent = 16, fog = [60, 150], rim = 0, brighten = 1, children }) => {
  const c = shadowCenter ?? cam.target;
  const d = sunDir(m).multiplyScalar(40);
  const target = useMemo(() => new THREE.Object3D(), []);
  // arah rim: dari belakang target (berlawanan kamera) dan agak atas
  const rx = cam.target[0] - Math.sin(cam.az) * 30;
  const rz = cam.target[2] - Math.cos(cam.az) * 30;
  return (
    <AbsoluteFill style={brighten !== 1 ? { filter: `brightness(${brighten}) saturate(${1 + (brighten - 1) * 0.8})` } : undefined}>
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 20, near: 0.5, far: 600, position: [30, 30, 30] }}>
      <CameraRig cam={cam} />
      <SkyBg m={m} />
      <fog attach="fog" args={[m.fog, fog[0], fog[1]]} />
      <primitive object={target} position={c} />
      <directionalLight
        position={[c[0] + d.x, c[1] + d.y, c[2] + d.z]}
        target={target}
        color={m.sun}
        intensity={m.sunI}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
        shadow-camera-near={1}
        shadow-camera-far={110}
      />
      <hemisphereLight args={[m.hemiSky, m.hemiGround, m.hemi]} />
      {rim > 0 ? <directionalLight position={[rx, cam.target[1] + 18, rz]} color={"#a8c8ff"} intensity={rim} /> : null}
      <Stars k={m.stars} frame={frame} center={cam.target} />
      {children}
    </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Vinyet lembut di atas canvas (2D). */
export const Vignette: React.FC<{ k?: number }> = ({ k = 0.32 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(12,8,30,${k}) 100%)`, pointerEvents: "none" }} />
);
