/**
 * Alat dasar gaya Diorama Low-Poly: vektor, IK dua tulang, dan mesh bersisi datar.
 * Semua bentuk memakai geometri bersegi sedikit + flatShading, supaya tiap sisi terlihat.
 */
import React from "react";
import * as THREE from "three";

export type V3 = [number, number, number];

export const vec = (p: V3): THREE.Vector3 => new THREE.Vector3(p[0], p[1], p[2]);
export const arr = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
export const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Matriks dari posisi + rotasi Euler (urutan YXZ: belok dulu, lalu condong, lalu miring). */
export const mat = (pos: V3, rot: V3, order: THREE.EulerOrder = "YXZ"): THREE.Matrix4 =>
  new THREE.Matrix4().compose(vec(pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2], order)), new THREE.Vector3(1, 1, 1));

/** Titik lokal -> dunia. */
export const tp = (m: THREE.Matrix4, p: V3): V3 => arr(vec(p).applyMatrix4(m));
/** Arah lokal -> dunia (tanpa translasi). */
export const td = (m: THREE.Matrix4, d: V3): THREE.Vector3 => vec(d).transformDirection(m);

/** Laporan IK yang tidak sampai (untuk pemeriksaan saat pengembangan). */
export const IK_MISSES: string[] = [];

/**
 * IK dua tulang analitik. S = pangkal (bahu/pinggul), T = target ujung (tangan/pergelangan kaki),
 * pole = arah ke mana siku/lutut menekuk. Ujung SELALU tepat di target bila terjangkau.
 */
export const ik2 = (S: V3, T: V3, l1: number, l2: number, pole: THREE.Vector3, tag = ""): { mid: V3; end: V3 } => {
  const s = vec(S);
  const d0 = vec(T).sub(s);
  const d = d0.length();
  const dir = d0.clone().normalize();
  const dc = Math.min(Math.max(d, Math.abs(l1 - l2) + 1e-3), l1 + l2 - 1e-4);
  if (d > l1 + l2 + 0.01 && tag) IK_MISSES.push(`${tag} kurang ${(d - l1 - l2).toFixed(2)}`);
  const cosA = (l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const n = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
  if (n.lengthSq() < 1e-8) n.set(0, 0, 1);
  n.normalize();
  const mid = s.clone().add(dir.clone().multiplyScalar(l1 * cosA)).add(n.multiplyScalar(l1 * sinA));
  const end = s.clone().add(dir.clone().multiplyScalar(dc));
  return { mid: arr(mid), end: arr(end) };
};

// ---------- geometri bersama (dibuat sekali) ----------
export const GEO = {
  gem0: new THREE.IcosahedronGeometry(1, 0),
  gem1: new THREE.IcosahedronGeometry(1, 1),
  dodec: new THREE.DodecahedronGeometry(1, 0),
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl5: new THREE.CylinderGeometry(1, 1, 1, 5, 1),
  cyl6: new THREE.CylinderGeometry(1, 1, 1, 6, 1),
  cyl8: new THREE.CylinderGeometry(1, 1, 1, 8, 1),
  cone3: new THREE.ConeGeometry(1, 1, 3, 1),
  cone4: new THREE.ConeGeometry(1, 1, 4, 1),
  cone5: new THREE.ConeGeometry(1, 1, 5, 1),
  cone6: new THREE.ConeGeometry(1, 1, 6, 1),
  cone7: new THREE.ConeGeometry(1, 1, 7, 1),
};

const tapered = new Map<string, THREE.CylinderGeometry>();
/** Silinder meruncing dengan tinggi 1 (dipakai lewat skala). top/bottom = rasio jari-jari. */
export const taper = (top: number, bottom: number, sides: number): THREE.CylinderGeometry => {
  const k = `${top.toFixed(3)}_${bottom.toFixed(3)}_${sides}`;
  let g = tapered.get(k);
  if (!g) {
    g = new THREE.CylinderGeometry(top, bottom, 1, sides, 1);
    tapered.set(k, g);
  }
  return g;
};

type MatProps = {
  color: string;
  opacity?: number;
  emissive?: string;
  glow?: number;
  rough?: number;
  side?: THREE.Side;
};

/** Material standar gaya ini: datar, doff, pastel. */
export const Flat: React.FC<MatProps> = ({ color, opacity = 1, emissive, glow = 0, rough = 0.86, side }) => (
  <meshStandardMaterial
    color={color}
    flatShading
    roughness={rough}
    metalness={0}
    transparent={opacity < 1}
    opacity={opacity}
    depthWrite={opacity >= 0.99}
    emissive={emissive ?? "#000000"}
    emissiveIntensity={glow}
    side={side}
  />
);

type MeshBase = {
  position?: V3;
  rotation?: V3;
  quaternion?: THREE.Quaternion;
  scale?: V3 | number;
  color: string;
  opacity?: number;
  emissive?: string;
  glow?: number;
  rough?: number;
  shadow?: boolean;
};

const Mesh: React.FC<MeshBase & { geo: THREE.BufferGeometry }> = ({ geo, position, rotation, quaternion, scale, color, opacity, emissive, glow, rough, shadow = true }) => (
  <mesh
    geometry={geo}
    position={position}
    rotation={rotation ? new THREE.Euler(rotation[0], rotation[1], rotation[2], "YXZ") : undefined}
    quaternion={quaternion}
    scale={scale}
    castShadow={shadow}
    receiveShadow
  >
    <Flat color={color} opacity={opacity} emissive={emissive} glow={glow} rough={rough} />
  </mesh>
);

export const Box: React.FC<MeshBase> = (p) => <Mesh geo={GEO.box} {...p} />;
export const Gem: React.FC<MeshBase & { detail?: 0 | 1 }> = ({ detail = 0, ...p }) => <Mesh geo={detail ? GEO.gem1 : GEO.gem0} {...p} />;
export const Dodec: React.FC<MeshBase> = (p) => <Mesh geo={GEO.dodec} {...p} />;
export const Cyl: React.FC<MeshBase & { sides?: 5 | 6 | 8 }> = ({ sides = 6, ...p }) => (
  <Mesh geo={sides === 5 ? GEO.cyl5 : sides === 8 ? GEO.cyl8 : GEO.cyl6} {...p} />
);
export const Cone: React.FC<MeshBase & { sides?: 3 | 4 | 5 | 6 | 7 }> = ({ sides = 5, ...p }) => (
  <Mesh geo={{ 3: GEO.cone3, 4: GEO.cone4, 5: GEO.cone5, 6: GEO.cone6, 7: GEO.cone7 }[sides]} {...p} />
);
export const Taper: React.FC<MeshBase & { top: number; bottom: number; sides?: number }> = ({ top, bottom, sides = 6, ...p }) => (
  <Mesh geo={taper(top, bottom, sides)} {...p} />
);

const UP = new THREE.Vector3(0, 1, 0);
/** Batang bersegi dari titik a ke b (lengan, kaki, tiang, aliran kopi). r = jari-jari di a, r2 di b. */
export const Seg: React.FC<{ a: V3; b: V3; r: number; r2?: number; color: string; sides?: number; opacity?: number; shadow?: boolean; glow?: number; emissive?: string }> = ({
  a,
  b,
  r,
  r2,
  color,
  sides = 6,
  opacity,
  shadow,
  glow,
  emissive,
}) => {
  const A = vec(a);
  const d = vec(b).sub(A);
  const len = Math.max(d.length(), 1e-4);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  const mid = A.clone().add(d.multiplyScalar(0.5));
  const top = (r2 ?? r) / r; // ujung b
  return (
    <Mesh
      geo={taper(top, 1, sides)}
      position={arr(mid)}
      quaternion={q}
      scale={[r, len, r]}
      color={color}
      opacity={opacity}
      shadow={shadow}
      glow={glow}
      emissive={emissive}
    />
  );
};

/** Busur torus (mata senyum, mulut senyum). */
const arcs = new Map<string, THREE.TorusGeometry>();
export const arcGeo = (radius: number, tube: number, arc = Math.PI, segs = 6): THREE.TorusGeometry => {
  const k = `${radius}_${tube}_${arc.toFixed(3)}_${segs}`;
  let g = arcs.get(k);
  if (!g) {
    g = new THREE.TorusGeometry(radius, tube, 3, segs, arc);
    arcs.set(k, g);
  }
  return g;
};

/** Grup yang diletakkan oleh sebuah Matrix4 (badan, kepala, benda yang dipegang). */
export const AtMatrix: React.FC<{ m: THREE.Matrix4; children: React.ReactNode }> = ({ m, children }) => {
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  m.decompose(p, q, s);
  return (
    <group position={p} quaternion={q}>
      {children}
    </group>
  );
};

/** Pseudo-acak dari seed (deterministik). */
export const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
