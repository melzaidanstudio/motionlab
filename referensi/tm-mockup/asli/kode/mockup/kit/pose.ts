/**
 * Pose HP dan matematika "layar hidup".
 *
 * Kamera three.js diam di (0, 0, CAM_DIST) menghadap -z. Badan HP digambar three.js; layar adalah DOM React
 * biasa yang ditempel ke muka HP lewat CSS matrix3d dengan perspektif yang sama persis (cara CSS3DRenderer).
 * Jadi teks UI tetap tajam, bisa memakai flexbox/SVG, dan ikut miring/berputar bersama badan HP.
 */
import { Easing, interpolate } from "remotion";
import * as THREE from "three";
import { SCREEN_H, SCREEN_W, SCREEN_ZOOM } from "./tokens";

export const W = 1080;
export const H = 1920;
export const CAM_FOV = 30;
export const CAM_DIST = 12;
/** perspektif CSS dalam px yang setara fov kamera */
export const PERSP = (0.5 * H) / Math.tan(((CAM_FOV / 2) * Math.PI) / 180);
/** satuan dunia -> px dunia CSS (angka bebas, asal konsisten) */
const C = 100;

/** Ukuran badan HP (satuan dunia). Layar 2.0 lebar, rasio 360:780. */
export const PHONE = {
  w: 2.2,
  h: 4.62,
  depth: 0.24,
  radius: 0.36,
  screenW: 2.0,
  screenH: (2.0 * SCREEN_H) / SCREEN_W,
  screenR: 0.27,
};
export const FRONT_Z = PHONE.depth / 2;

export type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number };
/** [frame, pose, easing opsional untuk segmen MENUJU kunci ini] */
export type PoseKey = [number, Pose, ((t: number) => number)?];

export const P = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): Pose => ({ x, y, z, rx, ry, rz });

const ease = Easing.inOut(Easing.cubic);

/** Pose di frame tertentu dari daftar kunci [frame, pose], easing S antar kunci. */
export const poseAt = (frame: number, keys: PoseKey[], easing = ease): Pose => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, a] = keys[i];
    const [fb, b, eb] = keys[i + 1];
    if (frame <= fb) {
      const t = interpolate(frame, [fa, fb], [0, 1], { easing: eb ?? easing });
      const l = (k: keyof Pose) => a[k] + (b[k] - a[k]) * t;
      return { x: l("x"), y: l("y"), z: l("z"), rx: l("rx"), ry: l("ry"), rz: l("rz") };
    }
  }
  return keys[keys.length - 1][1];
};

/** Goyang lembut "mengambang" yang ditambahkan ke pose. */
export const float = (frame: number, amount = 1): Pose => ({
  x: 0,
  y: Math.sin(frame * 0.045) * 0.05 * amount,
  z: 0,
  rx: Math.sin(frame * 0.037 + 1) * 0.035 * amount,
  ry: Math.sin(frame * 0.029) * 0.06 * amount,
  rz: Math.sin(frame * 0.041 + 2) * 0.012 * amount,
});

export const addPose = (a: Pose, b: Pose): Pose => ({
  x: a.x + b.x,
  y: a.y + b.y,
  z: a.z + b.z,
  rx: a.rx + b.rx,
  ry: a.ry + b.ry,
  rz: a.rz + b.rz,
});

export const phoneMatrix = (p: Pose): THREE.Matrix4 =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(p.x, p.y, p.z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rx, p.ry, p.rz, "YXZ")),
    new THREE.Vector3(1, 1, 1),
  );

const ep = (v: number) => (Math.abs(v) < 1e-10 ? 0 : v);

/** transform CSS untuk elemen layar (ukuran SCREEN_W*ZOOM x SCREEN_H*ZOOM px) di muka HP. */
export const screenCss = (p: Pose): string => {
  const pxToWorld = PHONE.screenW / (SCREEN_W * SCREEN_ZOOM);
  const m = phoneMatrix(p)
    .multiply(new THREE.Matrix4().makeTranslation(0, 0, FRONT_Z + 0.006))
    .multiply(new THREE.Matrix4().makeScale(pxToWorld, pxToWorld, pxToWorld));
  m.premultiply(new THREE.Matrix4().makeScale(C, C, C));
  const e = m.elements;
  return (
    "translate(-50%,-50%) matrix3d(" +
    [e[0], e[1], e[2], e[3], -e[4], -e[5], -e[6], -e[7], e[8], e[9], e[10], e[11], e[12], e[13], e[14], e[15]].map(ep).join(",") +
    ")"
  );
};

export const cameraCss = (): string =>
  `perspective(${PERSP}px) translateZ(${PERSP}px) matrix3d(1,0,0,0,0,-1,0,0,0,0,1,0,0,0,${-CAM_DIST * C},1) translate(${W / 2}px,${H / 2}px)`;

/** Titik dunia -> px layar video (untuk bayangan, label di luar HP). */
export const project = (x: number, y: number, z: number): { x: number; y: number; scale: number } => {
  const d = CAM_DIST - z;
  const k = PERSP / (d * C) * C; // px per satuan di kedalaman z
  return { x: W / 2 + x * k, y: H / 2 - y * k, scale: k };
};

/** Apakah muka layar menghadap kamera (untuk menyembunyikan saat HP berbalik). */
export const facesCamera = (p: Pose): boolean => {
  const n = new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rx, p.ry, p.rz, "YXZ")));
  const toCam = new THREE.Vector3(-p.x, -p.y, CAM_DIST - p.z).normalize();
  return n.dot(toCam) > 0.02;
};
