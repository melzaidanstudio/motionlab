/**
 * Kamera arsitektur: jalur halus (Catmull-Rom) melewati titik kunci, dikelompokkan per "gerak".
 * Tiap gerak punya easing masuk-keluar sendiri, jadi kamera tidak pernah menyentak.
 * Titik kunci di dalam satu gerak diberi frame, supaya belok di tempat (putar kepala) tetap pelan.
 *
 * Satuan meter, dunia: X = x denah, Z = y denah (depan rumah di Z besar), Y = tinggi.
 */
import { Easing, interpolate } from "remotion";
import * as THREE from "three";

export type V3 = [number, number, number];
export type CamKey = { f: number; pos: V3; look: V3; fov?: number };
export type CamMove = { keys: CamKey[]; ease?: (t: number) => number };
export type Cam = { pos: V3; look: V3; fov: number };

export const W = 1080;
export const H = 1920;
export const EYE = 1.55; // tinggi mata untuk tur

const cr = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);

const crV = (pts: V3[], u: number): V3 => {
  const n = pts.length;
  const i = Math.min(n - 2, Math.max(0, Math.floor(u)));
  const t = u - i;
  const g = (k: number) => pts[Math.max(0, Math.min(n - 1, k))];
  const a = g(i - 1);
  const b = g(i);
  const c = g(i + 1);
  const d = g(i + 2);
  return [cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t), cr(a[2], b[2], c[2], d[2], t)];
};

/** Posisi kamera pada frame. Gerak berurutan; kunci terakhir satu gerak = kunci pertama gerak berikutnya. */
export const camAt = (frame: number, moves: CamMove[]): Cam => {
  let m = moves[0];
  for (const mv of moves) if (frame >= mv.keys[0].f) m = mv;
  const k = m.keys;
  const f0 = k[0].f;
  const f1 = k[k.length - 1].f;
  const ease = m.ease ?? Easing.inOut(Easing.sin);
  // frame -> waktu ber-easing di sepanjang gerak -> indeks kunci (linear per segmen)
  const te = ease(Math.max(0, Math.min(1, (frame - f0) / Math.max(1, f1 - f0))));
  const ff = f0 + te * (f1 - f0);
  const u =
    k.length === 1
      ? 0
      : interpolate(
          ff,
          k.map((x) => x.f),
          k.map((_, i) => i),
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
  const pos = k.length === 1 ? k[0].pos : crV(k.map((x) => x.pos), u);
  const look = k.length === 1 ? k[0].look : crV(k.map((x) => x.look), u);
  const fovs = k.map((x) => x.fov ?? 40);
  const fov =
    k.length === 1
      ? fovs[0]
      : interpolate(
          u,
          k.map((_, i) => i),
          fovs,
        );
  return { pos, look, fov };
};

export const makeCamera = (c: Cam, w = W, h = H): THREE.PerspectiveCamera => {
  const cam = new THREE.PerspectiveCamera(c.fov, w / h, 0.05, 200);
  cam.position.set(...c.pos);
  cam.lookAt(...c.look);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  return cam;
};

/** Titik 3D ke piksel layar (untuk label HTML yang menempel di ruang). `behind` = di belakang kamera. */
export const toScreen = (c: Cam, p: V3, w = W, h = H): { x: number; y: number; behind: boolean } => {
  const cam = makeCamera(c, w, h);
  const v = new THREE.Vector3(...p);
  const behind = v.clone().applyMatrix4(cam.matrixWorldInverse).z > -0.05;
  v.project(cam);
  return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h, behind };
};

/** Titik kamera dari sudut: target, jarak, elevasi (derajat), azimut (derajat, 0 = dari depan/Z+). */
export const orbitPos = (target: V3, dist: number, elevDeg: number, azDeg: number): V3 => {
  const e = (elevDeg * Math.PI) / 180;
  const a = (azDeg * Math.PI) / 180;
  return [target[0] + dist * Math.cos(e) * Math.sin(a), target[1] + dist * Math.sin(e), target[2] + dist * Math.cos(e) * Math.cos(a)];
};
