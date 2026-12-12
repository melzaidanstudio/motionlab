/**
 * INTI GAYA: kubus. Semua benda = daftar kubus `Vox[]` yang digambar SEKALI sebagai InstancedMesh
 * (ribuan kubus = satu draw call, murah dirender).
 *
 * - Kubus bersudut membulat halus (bevel) -> tepi menangkap cahaya, terasa seperti mainan.
 * - Tiap kubus diberi variasi terang-gelap kecil dari hash posisinya (bukan tekstur gambar).
 * - `build`: kubus muncul satu per satu (jatuh + memantul) mengikuti urutan `o`.
 * - `crumble`: kubus pecah berhamburan dengan gravitasi, deterministik dari nomor frame.
 */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type V3 = [number, number, number];

/** Satu kubus. p = posisi pusat (satuan kubus), c = warna, s = ukuran (default 1), o = urutan bangun. */
export type Vox = { p: V3; c: string; s?: number; o?: number; glow?: boolean };

// ---------------- angka dasar ----------------
/** Hash deterministik 0..1 (pengganti Math.random). */
export const hash = (a: number, b = 0, c = 0): number => {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const easeOutBack = (t: number, k = 1.9) => {
  const u = t - 1;
  return 1 + (k + 1) * u * u * u + k * u * u;
};
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

// ---------------- geometri bersama ----------------
/** Kubus satuan bersudut membulat (radius 0,08). Dipakai semua Voxels dan tokoh. */
export const CUBE = new RoundedBoxGeometry(1, 1, 1, 2, 0.08);
/** Kubus tajam (untuk benda sangat banyak dan jauh bila perlu lebih ringan). */
export const SHARP = new THREE.BoxGeometry(1, 1, 1);

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();
const tmpP = new THREE.Vector3();
const tmpS = new THREE.Vector3();
const tmpC = new THREE.Color();

/** Muncul satu per satu: kubus ke-o mulai di from + o*every, butuh `dur` frame, jatuh dari `drop` kubus di atas. */
export type Build = {
  from: number;
  every: number;
  dur?: number;
  drop?: number;
  /** kalau diisi: kubus TERBANG dari titik ini (mis. tangan tokoh, koordinat lokal yang sama) melengkung ke tempatnya. */
  origin?: V3;
  /** tinggi lengkung terbang (kubus). */
  arc?: number;
};
/** Pecah: mulai frame `from`, terlempar menjauh dari `origin` dengan kekuatan `power`. */
export type Crumble = { from: number; origin: V3; power?: number; gravity?: number; up?: number };

export type VoxelsProps = {
  list: readonly Vox[];
  frame: number;
  build?: Build;
  crumble?: Crumble;
  /** variasi warna per kubus (0 = rata). */
  jitter?: number;
  shadow?: boolean;
  /** kubus bertanda glow menyala sekuat ini (lampu, lava, mata). */
  glow?: number;
  sharp?: boolean;
  position?: V3;
  rotation?: V3;
  scale?: number | V3;
  opacity?: number;
  roughness?: number;
};

/**
 * Gambar daftar kubus. Kubus glow digambar di mesh kedua (emissive) supaya menyala di malam hari.
 */
export const Voxels: React.FC<VoxelsProps> = (props) => {
  const { list, glow = 1.6 } = props;
  const solid = useMemo(() => list.filter((v) => !v.glow), [list]);
  const lit = useMemo(() => list.filter((v) => v.glow), [list]);
  return (
    <group position={props.position} rotation={props.rotation} scale={props.scale}>
      {solid.length ? <VoxMesh {...props} list={solid} emissive={0} /> : null}
      {lit.length ? <VoxMesh {...props} list={lit} emissive={glow} /> : null}
    </group>
  );
};

const VoxMesh: React.FC<VoxelsProps & { emissive: number }> = ({ list, frame, build, crumble, jitter = 0.07, shadow = true, sharp, emissive, opacity = 1, roughness = 0.82 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    for (let i = 0; i < list.length; i++) {
      const v = list[i];
      let [x, y, z] = v.p;
      let s = v.s ?? 1;
      let rx = 0;
      let ry = 0;
      let rz = 0;
      if (build) {
        const t0 = build.from + (v.o ?? i) * build.every;
        const u = clamp01((frame - t0) / (build.dur ?? 9));
        if (build.origin) {
          const k = easeOutCubic(u);
          const [ox, oy, oz] = build.origin;
          x = lerp(ox, x, k);
          z = lerp(oz, z, k);
          y = lerp(oy, y, k) + (build.arc ?? 3) * 4 * k * (1 - k);
          s *= u <= 0 ? 0 : 0.5 + 0.5 * Math.min(1, easeOutBack(u));
          rx = (1 - k) * 4;
          ry = (1 - k) * 3;
        } else {
          s *= u <= 0 ? 0 : Math.max(0, easeOutBack(u));
          y += (build.drop ?? 2.5) * (1 - easeOutCubic(u));
        }
      }
      if (crumble && frame > crumble.from) {
        const t = (frame - crumble.from) / 30;
        const [ox, oy, oz] = crumble.origin;
        const dx = x - ox + (hash(i, 1) - 0.5) * 1.5;
        const dz = z - oz + (hash(i, 2) - 0.5) * 1.5;
        const len = Math.hypot(dx, dz) || 1;
        const pw = (crumble.power ?? 5) * (0.6 + hash(i, 3) * 0.8);
        x += (dx / len) * pw * t;
        z += (dz / len) * pw * t;
        y += ((crumble.up ?? 6) * (0.5 + hash(i, 4)) + (y - oy) * 0.3) * t - 0.5 * (crumble.gravity ?? 22) * t * t;
        rx = t * (hash(i, 5) - 0.5) * 14;
        rz = t * (hash(i, 6) - 0.5) * 14;
        ry = t * (hash(i, 7) - 0.5) * 8;
        s *= Math.max(0, 1 - Math.max(0, t - 0.6) * 1.2);
      }
      tmpP.set(x, y, z);
      tmpQ.setFromEuler(tmpE.set(rx, ry, rz));
      tmpS.set(s, s, s);
      tmpM.compose(tmpP, tmpQ, tmpS);
      m.setMatrixAt(i, tmpM);
      tmpC.set(v.c);
      if (jitter) {
        const k = 1 + (hash(v.p[0], v.p[1], v.p[2]) - 0.5) * 2 * jitter;
        tmpC.multiplyScalar(k);
      }
      if (emissive) tmpC.multiplyScalar(0.85 + emissive * 0.1);
      m.setColorAt(i, tmpC);
    }
    m.count = list.length;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[sharp ? SHARP : CUBE, undefined, list.length]} castShadow={shadow && !emissive} receiveShadow={shadow} frustumCulled={false}>
      {emissive ? (
        // kubus menyala: warna sendiri, tidak terpengaruh gelap/terang (lampu, lava, mata)
        <meshBasicMaterial transparent={opacity < 1} opacity={opacity} fog={false} />
      ) : (
        <meshStandardMaterial roughness={roughness} metalness={0} transparent={opacity < 1} opacity={opacity} />
      )}
    </instancedMesh>
  );
};

/** Satu kubus lepas (tanpa instancing): untuk kubus yang dipegang tokoh, kubus yang dilempar, dll. */
export const Block: React.FC<{ p: V3; c: string; s?: number | V3; rot?: V3; glow?: number; shadow?: boolean }> = ({ p, c, s = 1, rot, glow = 0, shadow = true }) => (
  <mesh geometry={CUBE} position={p} rotation={rot} scale={s} castShadow={shadow} receiveShadow={shadow}>
    <meshStandardMaterial color={c} roughness={0.8} emissive={glow ? c : "#000000"} emissiveIntensity={glow} />
  </mesh>
);

// ---------------- pembuat bentuk ----------------
/** Isi kotak padat dari a sampai b (inklusif, bilangan bulat). color boleh fungsi (x,y,z)->warna, null = kosong. */
export const box = (a: V3, b: V3, color: string | ((x: number, y: number, z: number) => string | null)): Vox[] => {
  const out: Vox[] = [];
  for (let y = Math.min(a[1], b[1]); y <= Math.max(a[1], b[1]); y++)
    for (let z = Math.min(a[2], b[2]); z <= Math.max(a[2], b[2]); z++)
      for (let x = Math.min(a[0], b[0]); x <= Math.max(a[0], b[0]); x++) {
        const c = typeof color === "string" ? color : color(x, y, z);
        if (c) out.push({ p: [x, y, z], c });
      }
  return out;
};

/** Hanya kulit luar kotak (dinding berongga). */
export const shell = (a: V3, b: V3, color: string | ((x: number, y: number, z: number) => string | null)): Vox[] =>
  box(a, b, (x, y, z) => {
    const inside = x > Math.min(a[0], b[0]) && x < Math.max(a[0], b[0]) && z > Math.min(a[2], b[2]) && z < Math.max(a[2], b[2]) && y > Math.min(a[1], b[1]) && y < Math.max(a[1], b[1]);
    if (inside) return null;
    return typeof color === "string" ? color : color(x, y, z);
  });

/** Geser seluruh daftar. */
export const move = (list: readonly Vox[], d: V3): Vox[] => list.map((v) => ({ ...v, p: [v.p[0] + d[0], v.p[1] + d[1], v.p[2] + d[2]] }));

/** Beri urutan bangun: dari bawah ke atas, lalu mengelilingi (cocok untuk tembok). */
export const orderBottomUp = (list: readonly Vox[], center: V3 = [0, 0, 0]): Vox[] => {
  const key = (v: Vox) => v.p[1] * 1000 + Math.atan2(v.p[2] - center[2], v.p[0] - center[0]) * 10;
  return [...list].sort((a, b) => key(a) - key(b)).map((v, i) => ({ ...v, o: i }));
};

/** Urutan bangun acak-tapi-deterministik (kubus "berjatuhan" tersebar). */
export const orderScatter = (list: readonly Vox[], seed = 1): Vox[] =>
  [...list]
    .map((v) => ({ v, k: v.p[1] * 2 + hash(v.p[0] + seed, v.p[2], v.p[1]) * 3 }))
    .sort((a, b) => a.k - b.k)
    .map(({ v }, i) => ({ ...v, o: i }));
