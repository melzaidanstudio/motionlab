/**
 * Jahitan: jelujur (running stitch), feston (blanket stitch), silang, dan serat liar di tepi.
 * Jalur jahitan adalah daftar titik 3D di ruang lokal benda (jadi ikut bergerak bersama bendanya).
 */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { thread } from "./felt";
import type { V3 } from "./motion";

// ---------------- jalur ----------------

/** Lingkaran datar (bidang xz) pada ketinggian y. */
export const ringPath = (r: number, y: number, n = 64, rz = r): V3[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [Math.cos(a) * r, y, Math.sin(a) * rz] as V3;
  });

/** Persegi panjang bersudut bulat di bidang xz. */
export const roundRectPath = (w: number, d: number, r: number, y: number, perCorner = 8): V3[] => {
  const pts: V3[] = [];
  const cs: [number, number, number][] = [
    [w / 2 - r, d / 2 - r, 0],
    [-w / 2 + r, d / 2 - r, Math.PI / 2],
    [-w / 2 + r, -d / 2 + r, Math.PI],
    [w / 2 - r, -d / 2 + r, Math.PI * 1.5],
  ];
  for (const [cx, cz, a0] of cs) {
    for (let i = 0; i <= perCorner; i++) {
      const a = a0 + (i / perCorner) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]);
    }
  }
  return pts;
};

/** Ubah jalur jadi titik-titik berjarak sama (`step`). */
const resample = (path: V3[], closed: boolean, step: number) => {
  const pts = closed ? [...path, path[0]] : path;
  const segs: { a: THREE.Vector3; b: THREE.Vector3; len: number; start: number }[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = new THREE.Vector3(...pts[i]);
    const b = new THREE.Vector3(...pts[i + 1]);
    const len = a.distanceTo(b);
    segs.push({ a, b, len, start: total });
    total += len;
  }
  const at = (s: number) => {
    const seg = segs.find((g) => s <= g.start + g.len) ?? segs[segs.length - 1];
    const t = seg.len === 0 ? 0 : (s - seg.start) / seg.len;
    return { p: seg.a.clone().lerp(seg.b, Math.min(1, Math.max(0, t))), dir: seg.b.clone().sub(seg.a).normalize() };
  };
  return { total, at, count: Math.max(1, Math.floor(total / step)) };
};

const UP = new THREE.Vector3(0, 1, 0);

/** Satu InstancedMesh kapsul; tiap jahitan = dari titik a ke titik b. */
const Capsules: React.FC<{ segs: [THREE.Vector3, THREE.Vector3][]; r: number; color: string }> = ({ segs, r, color }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.CapsuleGeometry(1, 1, 3, 6), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const mat = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    segs.forEach(([a, b], i) => {
      const d = b.clone().sub(a);
      const len = Math.max(0.0001, d.length());
      q.setFromUnitVectors(UP, d.clone().normalize());
      const mid = a.clone().add(b).multiplyScalar(0.5);
      // kapsul radius 1 badan 1 = tinggi total 3 -> skala y = panjang/3 (tusuk berbentuk lonjong seperti benang)
      mat.compose(mid, q, new THREE.Vector3(r, len / 3, r));
      m.setMatrixAt(i, mat);
    });
    m.count = segs.length;
    m.instanceMatrix.needsUpdate = true;
  }, [segs, r]);
  return <instancedMesh ref={ref} args={[geo, thread(color), Math.max(1, segs.length)]} castShadow />;
};

export type StitchProps = {
  path: V3[];
  closed?: boolean;
  color?: string;
  /** Panjang satu tusuk dan jarak antar tusuk. */
  len?: number;
  gap?: number;
  /** Tebal benang. */
  r?: number;
  /** Angkat sedikit dari permukaan sepanjang arah ini (default ke atas). */
  lift?: V3;
};

/** Jahitan jelujur: garis putus-putus benang di permukaan. */
export const RunningStitch: React.FC<StitchProps> = ({ path, closed = true, color = "#fff6e6", len = 0.09, gap = 0.06, r = 0.013, lift = [0, 0.004, 0] }) => {
  const segs = useMemo(() => {
    const { total, at } = resample(path, closed, len + gap);
    const out: [THREE.Vector3, THREE.Vector3][] = [];
    const lv = new THREE.Vector3(...lift);
    for (let s = gap / 2; s + len <= total; s += len + gap) {
      out.push([at(s).p.add(lv), at(s + len).p.add(lv)]);
    }
    return out;
  }, [path, closed, len, gap, lift]);
  return <Capsules segs={segs} r={r} color={color} />;
};

/**
 * Jahitan feston di tepi: garis sepanjang tepi + kaki tegak lurus masuk ke dalam (`inward`),
 * lalu turun melewati tepi (`over`). Jalur harus berlawanan arah jarum jam dilihat dari atas.
 */
export const BlanketStitch: React.FC<StitchProps & { leg?: number; over?: number; normal?: V3 }> = ({
  path,
  closed = true,
  color = "#fff6e6",
  len = 0.1,
  r = 0.013,
  leg = 0.09,
  over = 0.05,
  normal = [0, 1, 0],
}) => {
  const segs = useMemo(() => {
    const { total, at } = resample(path, closed, len);
    const nrm = new THREE.Vector3(...normal).normalize();
    const out: [THREE.Vector3, THREE.Vector3][] = [];
    for (let s = 0; s + len <= total + 0.0001; s += len) {
      const a = at(s);
      const b = at(Math.min(total, s + len));
      const inward = nrm.clone().cross(a.dir).normalize(); // ke kiri jalur = ke dalam untuk jalur CCW
      const p = a.p.clone().add(nrm.clone().multiplyScalar(0.006));
      out.push([p.clone().add(inward.clone().multiplyScalar(leg)), p.clone()]);
      out.push([p.clone(), b.p.clone().add(nrm.clone().multiplyScalar(0.006))]);
      out.push([p.clone(), p.clone().add(nrm.clone().multiplyScalar(-over)).add(inward.clone().multiplyScalar(-0.02))]);
    }
    return out;
  }, [path, closed, len, leg, over, normal]);
  return <Capsules segs={segs} r={r} color={color} />;
};

/** Jahitan silang (X) di titik-titik tertentu. */
export const CrossStitch: React.FC<{ at: V3[]; size?: number; color?: string; r?: number }> = ({ at, size = 0.06, color = "#fff6e6", r = 0.012 }) => {
  const segs = useMemo(() => {
    const out: [THREE.Vector3, THREE.Vector3][] = [];
    for (const c of at) {
      const p = new THREE.Vector3(...c);
      out.push([p.clone().add(new THREE.Vector3(-size, 0, -size)), p.clone().add(new THREE.Vector3(size, 0, size))]);
      out.push([p.clone().add(new THREE.Vector3(-size, 0.002, size)), p.clone().add(new THREE.Vector3(size, 0.002, -size))]);
    }
    return out;
  }, [at, size]);
  return <Capsules segs={segs} r={r} color={color} />;
};

/** Garis bordir bebas (mulut, alis): jalur terbuka dengan tusuk rapat. */
export const Embroider: React.FC<{ path: V3[]; color?: string; r?: number; len?: number }> = ({ path, color = "#3a2420", r = 0.014, len = 0.05 }) => (
  <RunningStitch path={path} closed={false} color={color} r={r} len={len} gap={0.008} lift={[0, 0, 0]} />
);

/**
 * Serat liar: rambut halus mencuat dari jalur (biasanya siluet/tepi benda).
 * `out` = arah keluar rata-rata (mis. ke atas atau ke luar).
 */
export const Fuzz: React.FC<{ path: V3[]; count?: number; color?: string; len?: number; seed?: string; spread?: number; out?: V3 | "radial" }> = ({
  path,
  count = 60,
  color = "#ffffff",
  len = 0.06,
  seed = "fz",
  spread = 1,
  out = "radial",
}) => {
  const geo = useMemo(() => {
    const pos: number[] = [];
    for (let i = 0; i < count; i++) {
      const k = Math.floor(random(`${seed}k${i}`) * path.length);
      const p = path[k];
      const base = new THREE.Vector3(...p);
      let dir: THREE.Vector3;
      if (out === "radial") dir = new THREE.Vector3(p[0], 0, p[2]).normalize();
      else dir = new THREE.Vector3(...out).normalize();
      dir.add(new THREE.Vector3((random(`${seed}a${i}`) - 0.5) * spread, (random(`${seed}b${i}`) - 0.2) * spread, (random(`${seed}c${i}`) - 0.5) * spread)).normalize();
      const l = len * (0.4 + random(`${seed}l${i}`));
      const mid = base.clone().add(dir.clone().multiplyScalar(l * 0.5)).add(new THREE.Vector3(0, (random(`${seed}m${i}`) - 0.5) * l * 0.4, 0));
      const end = base.clone().add(dir.clone().multiplyScalar(l));
      pos.push(base.x, base.y, base.z, mid.x, mid.y, mid.z, mid.x, mid.y, mid.z, end.x, end.y, end.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, [path, count, len, seed, spread, out]);
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color={color} transparent opacity={0.75} />
    </lineSegments>
  );
};

/** Kancing bulat 4 lubang dengan benang silang. */
export const Button: React.FC<{ position?: V3; rotation?: V3; r?: number; color?: string; threadColor?: string }> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  r = 0.12,
  color = "#e8463c",
  threadColor = "#fff6e6",
}) => {
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(r, r * 0.96, r * 0.32, 32);
    return g;
  }, [r]);
  const rimGeo = useMemo(() => new THREE.TorusGeometry(r * 0.86, r * 0.1, 8, 32), [r]);
  const h = r * 0.38;
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={1} clearcoatRoughness={0.12} />
      </mesh>
      <mesh geometry={rimGeo} position={[0, r * 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <meshPhysicalMaterial color={color} roughness={0.3} clearcoat={1} />
      </mesh>
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x * h * 0.7, r * 0.165, z * h * 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[r * 0.11, 12]} />
          <meshBasicMaterial color="#2a1a18" />
        </mesh>
      ))}
      <CrossStitch at={[[0, r * 0.18, 0]]} size={h * 0.7} color={threadColor} r={r * 0.07} />
    </group>
  );
};
