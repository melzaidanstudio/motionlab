/**
 * Alat dasar gaya Studio Produk 3D: keyframe ber-easing, waktu slow-motion, warna bertahap,
 * kamera studio, dan proyeksi titik 3D ke layar (untuk garis callout).
 * Semua dihitung dari nomor frame. Tidak ada Math.random() atau jam.
 */
import { Easing, interpolate } from "remotion";
import * as THREE from "three";

export type V3 = [number, number, number];
export type Key = readonly [number, number];

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const EASE = Easing.inOut(Easing.cubic);
export const EASE_OUT = Easing.out(Easing.cubic);
export const LINEAR = (t: number) => t;

/** Nilai dari daftar [frame, nilai] dengan easing per segmen. */
export const kf = (frame: number, pts: readonly Key[], ease: (t: number) => number = EASE): number => {
  if (pts.length === 1) return pts[0][1];
  return interpolate(
    frame,
    pts.map((p) => p[0]),
    pts.map((p) => p[1]),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease },
  );
};

/** 0..1 dari frame a ke b. */
export const ramp = (frame: number, a: number, b: number, ease: (t: number) => number = EASE): number =>
  interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));

/**
 * Waktu simulasi (detik) untuk slow-motion. `speed` = daftar [frame, kecepatan]; 1 = normal,
 * 0.25 = slow-motion 4x. Dijumlahkan frame demi frame, jadi perubahan kecepatan tetap mulus.
 */
export const simTime = (frame: number, speed: readonly Key[], from = 0): number => {
  let t = 0;
  const end = Math.max(from, frame);
  const whole = Math.floor(end);
  for (let i = from; i < whole; i++) t += kf(i + 0.5, speed, LINEAR) / FPS;
  t += (end - whole) * (kf(end, speed, LINEAR) / FPS);
  return t;
};

/** Warna latar yang berganti di frame tertentu, larut selama `fade` frame. */
export const colorAt = (frame: number, stops: readonly (readonly [number, string])[], fade = 18): THREE.Color => {
  const c = new THREE.Color(stops[0][1]);
  for (let i = 1; i < stops.length; i++) {
    const t = ramp(frame, stops[i][0], stops[i][0] + fade);
    if (t <= 0) break;
    c.lerp(new THREE.Color(stops[i][1]), t);
  }
  return c;
};

// ---------------- kamera ----------------
export type Cam = { target: V3; dist: number; az: number; el: number; fov: number };
export type CamKey = { f: number; cam: Cam };

export const camPosition = (c: Cam): V3 => [
  c.target[0] + Math.sin(c.az) * Math.cos(c.el) * c.dist,
  c.target[1] + Math.sin(c.el) * c.dist,
  c.target[2] + Math.cos(c.az) * Math.cos(c.el) * c.dist,
];

/** Kamera di frame ini dari daftar kunci. Tiap besaran ber-easing sendiri, tanpa potong keras. */
export const camAt = (frame: number, keys: readonly CamKey[]): Cam => {
  const f = (get: (c: Cam) => number) => kf(frame, keys.map((k) => [k.f, get(k.cam)] as const));
  return {
    target: [f((c) => c.target[0]), f((c) => c.target[1]), f((c) => c.target[2])],
    dist: f((c) => c.dist),
    az: f((c) => c.az),
    el: f((c) => c.el),
    fov: f((c) => c.fov),
  };
};

export const makeCamera = (c: Cam, w = W, h = H): THREE.PerspectiveCamera => {
  const cam = new THREE.PerspectiveCamera(c.fov, w / h, 0.05, 120);
  const p = camPosition(c);
  cam.position.set(p[0], p[1], p[2]);
  cam.lookAt(c.target[0], c.target[1], c.target[2]);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  return cam;
};

/** Titik dunia -> piksel layar 1080x1920 (untuk ujung garis callout). */
export const toScreen = (c: Cam, p: V3, w = W, h = H): { x: number; y: number } => {
  const v = new THREE.Vector3(p[0], p[1], p[2]).project(makeCamera(c, w, h));
  return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
};

/** Putar titik terhadap sumbu Y (alas putar). */
export const rotY = (p: V3, a: number): V3 => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];
