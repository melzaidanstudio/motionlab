/**
 * GroundBlock: irisan dunia. Tanah dipotong di muka depan (z = z1) dan muka kanan (x = x1);
 * ke belakang (-z) dan ke kiri dunia berlanjut sampai kabut cakrawala.
 *
 * - Muka potongan memakai strataTex (humus berakar, lempung, pasir-kerikil, batu).
 * - Lubang galian (`pits`) membuat takik di muka depan dan lubang di permukaan;
 *   dinding lubang = kotak BackSide bertekstur tanah, dalamnya mengikuti `dig` (0..1).
 * - `waterTable` (meter, y) menggelapkan tanah jenuh di muka potongan + garis air tanah.
 *
 * Satuan meter. Y = tinggi, permukaan darat di y = 0.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { PAL } from "./palette";
import { backfillTex, dirtTex, grassTex, type Profile, soilTex, strataTex, terrainAt } from "./textures";

export type World = {
  /** batas muka potongan depan */
  x0: number;
  x1: number;
  /** z belakang (dunia berlanjut sampai sini) dan z muka depan */
  zBack: number;
  z1: number;
  /** dasar irisan */
  bottom: number;
  /** permukaan tanah dari kiri ke kanan (y <= 0) */
  profile: Profile;
};

export type Pit = {
  id: string;
  x: number;
  z: number;
  /** ukuran lubang (x, z) */
  w: number;
  d: number;
  /** lubang yang terpotong muka depan: z = z1 - d .. z1 */
  cut?: boolean;
};

const setUV = (geo: THREE.BufferGeometry, fn: (x: number, y: number, z: number) => [number, number]) => {
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const [u, v] = fn(pos.getX(i), pos.getY(i), pos.getZ(i));
    uv[i * 2] = u;
    uv[i * 2 + 1] = v;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
};

/** Profil tanah dibatasi ke [x0, x1], dengan takik lubang potongan sedalam `depth`. */
const frontOutline = (w: World, pits: { x: number; w: number; depth: number }[]) => {
  const pts: [number, number][] = [];
  pts.push([w.x1, w.bottom]);
  pts.push([w.x1, terrainAt(w.profile, w.x1)]);
  const sorted = [...pits].sort((a, b) => b.x - a.x);
  const prof = w.profile.filter((p) => p[0] > w.x0 && p[0] < w.x1).sort((a, b) => b[0] - a[0]);
  let pi = 0;
  for (const p of prof) {
    while (pi < sorted.length && sorted[pi].x - sorted[pi].w / 2 > p[0]) {
      const s = sorted[pi++];
      if (s.depth > 0.005) {
        pts.push([s.x + s.w / 2, 0], [s.x + s.w / 2, -s.depth], [s.x - s.w / 2, -s.depth], [s.x - s.w / 2, 0]);
      }
    }
    pts.push([p[0], p[1]]);
  }
  while (pi < sorted.length) {
    const s = sorted[pi++];
    if (s.depth > 0.005) pts.push([s.x + s.w / 2, 0], [s.x + s.w / 2, -s.depth], [s.x - s.w / 2, -s.depth], [s.x - s.w / 2, 0]);
  }
  pts.push([w.x0, terrainAt(w.profile, w.x0)]);
  pts.push([w.x0, w.bottom]);
  return pts;
};

const shapeOf = (pts: [number, number][]) => {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  return s;
};

/** Muka potongan depan (dengan takik lubang). */
const FrontFace: React.FC<{ world: World; pits: { x: number; w: number; depth: number }[] }> = ({ world, pits }) => {
  const key = pits.map((p) => `${p.x}:${p.depth.toFixed(2)}`).join("|");
  const geo = useMemo(() => {
    const g = new THREE.ShapeGeometry(shapeOf(frontOutline(world, pits)));
    const W = world.x1 - world.x0;
    const H = -world.bottom;
    return setUV(g, (x, y) => [(x - world.x0) / W, 1 - -y / H]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world, key]);
  const tex = strataTex("depan", world.x0, world.x1 - world.x0, -world.bottom, world.profile);
  return (
    <mesh geometry={geo} position={[0, 0, world.z1]} receiveShadow>
      <meshStandardMaterial map={tex} roughness={0.95} />
    </mesh>
  );
};

/** Muka potongan kanan (bidang x = x1), tanah datar. */
const SideFace: React.FC<{ world: World; depth: number }> = ({ world, depth }) => {
  const H = -world.bottom;
  const flat: Profile = [
    [0, 0],
    [depth, 0],
  ];
  const tex = strataTex("kanan", 0, depth, H, flat);
  return (
    <mesh position={[world.x1, world.bottom / 2, world.z1 - depth / 2]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
      <planeGeometry args={[depth, H]} />
      <meshStandardMaterial map={tex} roughness={0.95} />
    </mesh>
  );
};

/** Permukaan darat datar (y = 0) dengan takik lubang depan dan lubang belakang. */
const Surface: React.FC<{ world: World; bankX: number; pits: (Pit & { open: boolean })[]; dirtR: number }> = ({ world, bankX, pits, dirtR }) => {
  const key = pits.map((p) => `${p.id}${p.open ? 1 : 0}`).join("");
  const geo = useMemo(() => {
    // shape di bidang XY; diputar -90° di X: (x, y) -> (x, 0, -y)
    const front = pits.filter((p) => p.open && p.cut).sort((a, b) => a.x - b.x);
    const s = new THREE.Shape();
    s.moveTo(bankX, -world.z1);
    for (const p of front) {
      s.lineTo(p.x - p.w / 2, -world.z1);
      s.lineTo(p.x - p.w / 2, -(world.z1 - p.d));
      s.lineTo(p.x + p.w / 2, -(world.z1 - p.d));
      s.lineTo(p.x + p.w / 2, -world.z1);
    }
    s.lineTo(world.x1, -world.z1);
    s.lineTo(world.x1, -world.zBack);
    s.lineTo(bankX, -world.zBack);
    s.closePath();
    for (const p of pits.filter((q) => q.open && !q.cut)) {
      const h = new THREE.Path();
      h.moveTo(p.x - p.w / 2, -(p.z - p.d / 2));
      h.lineTo(p.x + p.w / 2, -(p.z - p.d / 2));
      h.lineTo(p.x + p.w / 2, -(p.z + p.d / 2));
      h.lineTo(p.x - p.w / 2, -(p.z + p.d / 2));
      h.closePath();
      s.holes.push(h);
    }
    const g = new THREE.ShapeGeometry(s);
    return setUV(g, (x, y) => [x / 2, y / 2]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world, bankX, key]);
  const grass = grassTex();
  return (
    <>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial map={grass} roughness={1} />
      </mesh>
      {/* tanah lokasi kerja yang sudah dibersihkan (rumput terkelupas) */}
      {dirtR > 0.01 ? <DirtPatch world={world} r={dirtR} /> : null}
    </>
  );
};

const DirtPatch: React.FC<{ world: World; r: number }> = ({ world, r }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 30, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.7, "rgba(255,255,255,0.9)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    return t;
  }, []);
  const dirt = dirtTex();
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.4, 0.004, world.z1 - 1.6]} receiveShadow>
      <planeGeometry args={[5.2 * r, 3.8 * r]} />
      <meshStandardMaterial map={dirt} alphaMap={tex} transparent depthWrite={false} roughness={1} />
    </mesh>
  );
};

/** Tebing dan dasar sungai: strip dari profil (x < bankX), memanjang ke belakang. */
const Bank: React.FC<{ world: World; bankX: number; xLeft: number }> = ({ world, bankX, xLeft }) => {
  const geo = useMemo(() => {
    const pts = world.profile.filter((p) => p[0] <= bankX + 1e-6 && p[0] >= xLeft);
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    const zs = [world.z1, world.zBack];
    pts.forEach(([x, y], i) => {
      zs.forEach((z) => {
        pos.push(x, y, z);
        uv.push(x / 2, z / 2);
      });
      if (i > 0) {
        const a = (i - 1) * 2;
        const b = i * 2;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [world, bankX, xLeft]);
  const dirt = dirtTex();
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial map={dirt} color="#8a7a66" roughness={1} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Dinding dalam lubang galian. */
const PitCavity: React.FC<{ pit: Pit; depth: number; world: World }> = ({ pit, depth, world }) => {
  const tex = soilTex();
  const zc = pit.cut ? world.z1 - pit.d / 2 : pit.z;
  return (
    <mesh position={[pit.x, -depth / 2, zc]}>
      <boxGeometry args={[pit.w, depth, pit.d]} />
      <meshStandardMaterial map={tex} side={THREE.BackSide} roughness={1} color="#cfc0b0" />
    </mesh>
  );
};

/** Gundukan tanah galian di samping lubang. `amount` 0..1. */
export const DirtPile: React.FC<{ at: [number, number, number]; amount: number; r?: number }> = ({ at, amount, r = 0.5 }) => {
  const tex = backfillTex();
  if (amount < 0.02) return null;
  return (
    <mesh position={[at[0], at[1], at[2]]} scale={[1, amount, 1]} castShadow receiveShadow>
      <coneGeometry args={[r, r * 0.9, 9, 1]} />
      <meshStandardMaterial map={tex} roughness={1} flatShading />
    </mesh>
  );
};

/** Bayangan jenuh air di muka potongan (di bawah `level`) + garis air tanah. */
const WaterTable: React.FC<{ world: World; level: number; sideDepth: number }> = ({ world, level, sideDepth }) => {
  const geo = useMemo(() => {
    const pts: [number, number][] = [
      [world.x1, world.bottom],
      [world.x1, Math.min(level, 0)],
    ];
    const n = 80;
    for (let i = n; i >= 0; i--) {
      const x = world.x0 + ((world.x1 - world.x0) * i) / n;
      pts.push([x, Math.min(level, terrainAt(world.profile, x))]);
    }
    pts.push([world.x0, world.bottom]);
    return new THREE.ShapeGeometry(shapeOf(pts));
  }, [world, level]);
  const lineW = world.x1 - world.x0;
  const lvl = Math.min(level, -0.02);
  return (
    <>
      <mesh geometry={geo} position={[0, 0, world.z1 + 0.004]}>
        <meshBasicMaterial color={PAL.wetTint} transparent opacity={0.22} depthWrite={false} />
      </mesh>
      <mesh position={[world.x1 + 0.004, (world.bottom + Math.min(level, 0)) / 2, world.z1 - sideDepth / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[sideDepth, Math.min(level, 0) - world.bottom]} />
        <meshBasicMaterial color={PAL.wetTint} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      {/* garis air tanah putus-putus */}
      {Array.from({ length: Math.floor(lineW / 0.3) }).map((_, i) => {
        const x = world.x0 + 0.15 + i * 0.3;
        if (terrainAt(world.profile, x) < lvl + 0.03) return null;
        return (
          <mesh key={i} position={[x, lvl, world.z1 + 0.008]}>
            <planeGeometry args={[0.16, 0.03]} />
            <meshBasicMaterial color="#9FD3E6" />
          </mesh>
        );
      })}
    </>
  );
};

export type GroundState = {
  /** kedalaman galian per id lubang (meter) */
  dig: Record<string, number>;
  /** level air tanah (y) */
  waterTable: number;
  /** luas tanah terkelupas di lokasi kerja 0..1 */
  cleared: number;
};

export const GroundBlock: React.FC<{ world: World; pits: Pit[]; state: GroundState; sideDepth?: number }> = ({ world, pits, state, sideDepth }) => {
  const bankX = useMemo(() => {
    // titik profil terakhir yang masih di bawah 0 + 1 (tepi atas tebing)
    let b = world.profile[0][0];
    for (const p of world.profile) if (p[1] < -0.001) b = p[0];
    const next = world.profile.find((p) => p[0] > b);
    return next ? next[0] : b;
  }, [world]);
  const cutPits = pits
    .filter((p) => p.cut)
    .map((p) => ({ x: p.x, w: p.w, depth: Math.round((state.dig[p.id] ?? 0) * 50) / 50 }));
  const sd = sideDepth ?? world.z1 - world.zBack;
  return (
    <group>
      <FrontFace world={world} pits={cutPits} />
      <SideFace world={world} depth={sd} />
      <Surface world={world} bankX={bankX} pits={pits.map((p) => ({ ...p, open: (state.dig[p.id] ?? 0) > 0.005 }))} dirtR={state.cleared} />
      <Bank world={world} bankX={bankX} xLeft={world.profile[0][0]} />
      {pits.map((p) => {
        const d = state.dig[p.id] ?? 0;
        return d > 0.005 ? <PitCavity key={p.id} pit={p} depth={Math.round(d * 50) / 50} world={world} /> : null;
      })}
      <WaterTable world={world} level={state.waterTable} sideDepth={sd} />
    </group>
  );
};
