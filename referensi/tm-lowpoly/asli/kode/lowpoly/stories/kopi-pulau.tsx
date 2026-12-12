/**
 * Empat pulau diorama untuk cerita "Perjalanan Biji Kopi". Hanya memakai kit/.
 * Tiap pulau digambar di koordinat lokalnya sendiri (puncak rumput = y 0), lalu digeser ke ISLANDS[i].
 */
import React from "react";
import * as THREE from "three";
import { Box, Cyl, Gem, hash, mix3, Seg, Taper, type V3 } from "../kit/geo";
import { Block, Bush, Flowers, LAND, Planks, Rock, Tree } from "../kit/Land";
import { Basket, Fire, Sack, Stool } from "../kit/Props";

/** Pusat tiap pulau: menurun zig-zag supaya muat di bingkai tegak. */
export const ISLANDS: V3[] = [
  [-1.35, 0, 0],
  [1.35, -3.7, 0.7],
  [-1.35, -7.4, 1.4],
  [1.35, -11.1, 2.1],
];
export const ISLAND_W = 3.8;
export const ISLAND_D = 3.0;

export const COFFEE = {
  leaf: "#4f9a5c",
  leaf2: "#5fae6a",
  leaf3: "#3f8a52",
  red: "#d8343f",
  red2: "#e8505a",
  green: "#9cc25a",
  yellow: "#e7c14a",
  bark: "#8a6248",
  dry: ["#8e3b2e", "#a5482f", "#6e3326", "#7d3a2a"],
  greenBean: "#a9c477",
  roasted: "#5b3322",
  tarp: "#7fb3d9",
  tarp2: "#6ea3cb",
};

// ---------------- semak kopi ----------------
export type Cherry = { p: V3; c: string; ripe: boolean };
type Shrub = { branches: { a: V3; b: V3 }[]; leaves: { p: V3; s: V3; r: number; c: string }[]; cherries: Cherry[] };

/** Bentuk semak kopi dari seed: batang, cabang menyamping, daun berpasangan, dompolan buah di cabang. */
export const shrubAt = (base: V3, seed: number, h = 1.45): Shrub => {
  const branches: { a: V3; b: V3 }[] = [];
  const leaves: Shrub["leaves"] = [];
  const cherries: Cherry[] = [];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const y = 0.32 + (i / (n - 1)) * (h - 0.45);
    const ang = i * 2.4 + seed;
    const len = (0.5 - (i / n) * 0.25) * (0.85 + hash(seed + i) * 0.3);
    const a: V3 = [base[0], base[1] + y, base[2]];
    const b: V3 = [base[0] + Math.cos(ang) * len, base[1] + y + 0.1 + hash(seed * 3 + i) * 0.08, base[2] + Math.sin(ang) * len];
    branches.push({ a, b });
    for (let k = 1; k <= 3; k++) {
      const t = k / 3.2;
      const p = mix3(a, b, t);
      leaves.push({ p: [p[0], p[1] + 0.05, p[2]], s: [0.17, 0.07, 0.11], r: ang + k, c: [COFFEE.leaf, COFFEE.leaf2, COFFEE.leaf3][(i + k) % 3] });
    }
    leaves.push({ p: [b[0], b[1] + 0.03, b[2]], s: [0.15, 0.08, 0.12], r: ang, c: COFFEE.leaf2 });
    // dompolan buah: di bawah cabang, 4 butir
    for (const t of [0.45, 0.78]) {
      const p = mix3(a, b, t);
      for (let k = 0; k < 4; k++) {
        const q = hash(seed * 11 + i * 7 + k + t * 10);
        const ripe = q > 0.22;
        cherries.push({
          p: [p[0] + Math.cos(k * 1.6) * 0.035, p[1] - 0.04 - (k % 2) * 0.025, p[2] + Math.sin(k * 1.6) * 0.035],
          c: ripe ? (k % 2 ? COFFEE.red : COFFEE.red2) : q > 0.1 ? COFFEE.yellow : COFFEE.green,
          ripe,
        });
      }
    }
  }
  return { branches, leaves, cherries };
};

export const CoffeeShrub: React.FC<{ sh: Shrub; base: V3; h?: number; hidden?: (i: number) => boolean; frame: number }> = ({ sh, base, h = 1.45, hidden, frame }) => {
  const sway = Math.sin(frame * 0.06 + base[0] * 3) * 0.01;
  return (
    <group>
      <Seg a={base} b={[base[0], base[1] + h - 0.1, base[2]]} r={0.045} r2={0.025} color={COFFEE.bark} sides={5} />
      {sh.branches.map((br, i) => (
        <Seg key={i} a={br.a} b={br.b} r={0.02} r2={0.012} color={COFFEE.bark} sides={4} />
      ))}
      {sh.leaves.map((l, i) => (
        <Gem key={i} position={[l.p[0] + sway, l.p[1], l.p[2]]} rotation={[0.2, l.r, 0.3]} scale={l.s} color={l.c} />
      ))}
      {/* pucuk atas */}
      <Gem position={[base[0], base[1] + h, base[2]]} scale={[0.2, 0.16, 0.2]} color={COFFEE.leaf2} />
      {sh.cherries.map((c, i) => (hidden?.(i) ? null : <Gem key={i} detail={1} position={c.p} scale={0.03} color={c.c} />))}
    </group>
  );
};

// ---------------- pulau 1: kebun di lereng ----------------
export const SHRUB1_BASE: V3 = [-0.62, 0, 0.62];
export const SHRUB1 = shrubAt(SHRUB1_BASE, 1.3);
const SHRUB_OTHERS: { b: V3; seed: number; h: number }[] = [
  { b: [1.35, 0, 0.15], seed: 4.1, h: 1.3 },
  { b: [-1.25, 0.42, -0.85], seed: 7.7, h: 1.4 },
  { b: [0.3, 0.42, -0.95], seed: 2.9, h: 1.5 },
  { b: [1.45, 0.42, -1.0], seed: 5.3, h: 1.3 },
];
const OTHER_SHRUBS = SHRUB_OTHERS.map((s) => ({ ...s, sh: shrubAt(s.b, s.seed, s.h) }));

/** Undakan belakang (lereng): balok rumput 0.42 m lebih tinggi dengan sisi tanah terlihat. */
const Terrace: React.FC<{ z0: number; z1: number; h: number }> = ({ z0, z1, h }) => (
  <group>
    <Box position={[0, h / 2 - 0.02, (z0 + z1) / 2]} scale={[ISLAND_W, h - 0.04, z1 - z0]} color={LAND.soil} />
    <Box position={[0, h - 0.04, (z0 + z1) / 2]} scale={[ISLAND_W + 0.02, 0.1, z1 - z0 + 0.02]} color={LAND.grass} />
    {Array.from({ length: 9 }, (_, i) => (
      <Gem key={i} position={[-1.7 + i * 0.42, 0.1 + hash(i * 3) * 0.15, z1 + 0.01]} scale={[0.08, 0.05, 0.03]} color={i % 2 ? LAND.rock : LAND.soil2} />
    ))}
  </group>
);

export const Kebun: React.FC<{ frame: number; picked: (i: number) => boolean; basketFill: number }> = ({ frame, picked }) => (
  <group>
    <Block w={ISLAND_W} d={ISLAND_D} depth={0.75} seed={1} />
    <Terrace z0={-1.5} z1={-0.35} h={0.42} />
    <CoffeeShrub sh={SHRUB1} base={SHRUB1_BASE} hidden={picked} frame={frame} />
    {OTHER_SHRUBS.map((s, i) => (
      <CoffeeShrub key={i} sh={s.sh} base={s.b} h={s.h} frame={frame + i * 20} />
    ))}
    <Tree at={[-1.55, 0.42, -1.15]} s={0.8} frame={frame} />
    {/* keranjang penuh di tanah */}
    <Basket base={[1.05, 0, 0.95]} yaw={0.4} fill={1} />
    <Rock at={[-1.6, 0, 1.2]} />
    <Rock at={[0.55, 0, 1.25]} s={0.7} />
    <Flowers x0={-1.8} x1={1.8} z0={1.15} z1={1.45} n={10} seed={1} />
    <Bush at={[1.75, 0, 0.9]} s={0.7} color={LAND.leaf2} />
  </group>
);

// ---------------- pulau 2: penjemuran ----------------
export const TARP = { x: -0.25, z: 0.2, w: 2.3, d: 1.5 };
const DRY = Array.from({ length: 21 * 14 }, (_, i) => {
  const ix = i % 21;
  const iz = Math.floor(i / 21);
  return {
    x: TARP.x - TARP.w / 2 + 0.12 + ix * ((TARP.w - 0.24) / 20) + (hash(i * 1.7) - 0.5) * 0.05,
    z: TARP.z - TARP.d / 2 + 0.12 + iz * ((TARP.d - 0.24) / 13) + (hash(i * 2.9) - 0.5) * 0.05,
    c: COFFEE.dry[i % 4],
  };
});

/** Penjemuran: terpal biru dengan buah kopi menghitam, alur bekas garu bergeser mengikuti garu (rakeX). */
export const Jemur: React.FC<{ frame: number; rakeX: number; rakeZ: number }> = ({ frame, rakeX, rakeZ }) => (
  <group>
    <Block w={ISLAND_W} d={ISLAND_D} depth={0.75} seed={2} />
    <Box position={[TARP.x, 0.008, TARP.z]} scale={[TARP.w + 0.12, 0.016, TARP.d + 0.12]} color={COFFEE.tarp} />
    <Box position={[TARP.x, 0.012, TARP.z]} scale={[TARP.w, 0.012, TARP.d]} color={COFFEE.tarp2} shadow={false} />
    {DRY.map((b, i) => {
      // alur garu: buah terdorong menjauh dari kepala garu
      const dx = b.x - rakeX;
      const dz = b.z - rakeZ;
      const near = Math.max(0, 1 - Math.hypot(dx * 1.6, dz * 4));
      const ridge = Math.sin(b.z * 26) * 0.012;
      return <Gem key={i} position={[b.x + Math.sign(dx) * near * 0.05, 0.035 + ridge + near * 0.02, b.z]} rotation={[i, i * 0.7, 0]} scale={[0.04, 0.026, 0.034]} color={b.c} shadow={false} />;
    })}
    {/* rak bambu (para-para) di belakang */}
    <group position={[1.15, 0, -0.95]} rotation={[0, Math.PI / 2, 0]} scale={[0.55, 1, 1]}>
      {[-0.9, 0.9].map((x) =>
        [-0.22, 0.22].map((z) => <Seg key={`${x}${z}`} a={[x, 0, z]} b={[x, 0.62, z]} r={0.03} color={"#d9c27a"} sides={5} />),
      )}
      <Box position={[0, 0.63, 0]} scale={[2.0, 0.04, 0.55]} color={"#e4cf8d"} />
      {Array.from({ length: 30 }, (_, i) => (
        <Gem key={i} position={[-0.88 + (i % 15) * 0.125, 0.67, -0.12 + Math.floor(i / 15) * 0.24]} scale={[0.045, 0.028, 0.04]} color={COFFEE.dry[(i + 1) % 4]} shadow={false} />
      ))}
    </group>
    <Sack base={[1.45, 0, 0.75]} beans={COFFEE.dry[0]} s={0.9} />
    <Tree at={[-1.6, 0, -1.2]} s={0.7} frame={frame + 30} />
    <Flowers x0={-1.8} x1={1.8} z0={1.05} z1={1.45} n={9} seed={2} />
    <Rock at={[1.65, 0, 1.15]} s={0.8} />
  </group>
);

// ---------------- pulau 3: sangrai ----------------
export const STOVE = { x: 0, z: 0.3, top: 0.82 };
export const PAN_R = 0.3;
/** Biji di wajan: posisi berputar mengikuti adukan (stir = sudut putar), warna dari roast 0..1. */
const BEANS = Array.from({ length: 46 }, (_, i) => ({ r: Math.sqrt((i + 0.5) / 46) * (PAN_R - 0.06), a: i * 2.39996, h: hash(i * 5.1) }));

export const roastColor = (roast: number, h = 0.5): string => {
  const g = new THREE.Color(COFFEE.greenBean);
  const y = new THREE.Color("#c9a35c");
  const b = new THREE.Color("#8a5232");
  const d = new THREE.Color(COFFEE.roasted);
  const t = Math.min(1, Math.max(0, roast + (h - 0.5) * 0.12));
  const c = t < 0.35 ? g.lerp(y, t / 0.35) : t < 0.7 ? y.lerp(b, (t - 0.35) / 0.35) : b.lerp(d, (t - 0.7) / 0.3);
  return "#" + c.getHexString();
};

export const Sangrai: React.FC<{ frame: number; roast: number; stir: number }> = ({ frame, roast, stir }) => (
  <group>
    <Block w={ISLAND_W} d={ISLAND_D} depth={0.75} seed={3} />
    {/* tungku bata */}
    <group position={[STOVE.x, 0, STOVE.z]}>
      <Box position={[0, 0.38, 0]} scale={[0.7, 0.76, 0.52]} color={"#c0745a"} />
      {[0.16, 0.34, 0.52, 0.68].map((y) => (
        <Box key={y} position={[0, y, 0.262]} scale={[0.71, 0.012, 0.01]} color={"#a8604a"} shadow={false} />
      ))}
      <Box position={[0, 0.17, 0.2]} scale={[0.3, 0.24, 0.16]} color={"#3b2a3a"} />
      <Fire at={[0, 0.06, 0.24]} frame={frame} s={0.9} />
      {/* kayu bakar menjulur */}
      <Seg a={[-0.06, 0.07, 0.15]} b={[-0.12, 0.05, 0.55]} r={0.03} color={LAND.trunk} sides={5} />
      <Seg a={[0.06, 0.07, 0.15]} b={[0.16, 0.05, 0.52]} r={0.028} color={"#8a6248"} sides={5} />
      {/* wajan */}
      <Taper top={1} bottom={0.55} sides={10} position={[0, STOVE.top - 0.02, 0]} scale={[PAN_R, 0.1, PAN_R]} color={"#4a4550"} />
      <Taper top={1} bottom={1} sides={10} position={[0, STOVE.top + 0.03, 0]} scale={[PAN_R + 0.015, 0.012, PAN_R + 0.015]} color={"#5d5866"} />
      {[-1, 1].map((s) => (
        <Box key={s} position={[s * (PAN_R + 0.05), STOVE.top + 0.02, 0]} scale={[0.07, 0.025, 0.05]} color={"#5d5866"} />
      ))}
      {BEANS.map((b, i) => {
        const a = b.a + stir * (1.2 - b.r * 2);
        return (
          <Gem
            key={i}
            position={[Math.cos(a) * b.r, STOVE.top + 0.038 + (1 - b.r / PAN_R) * 0.02 + b.h * 0.012, Math.sin(a) * b.r]}
            rotation={[i, a, 0.4]}
            scale={[0.03, 0.02, 0.025]}
            color={roastColor(roast, b.h)}
            shadow={false}
          />
        );
      })}
    </group>
    {/* karung biji hijau (sudah dikupas) dan tampah */}
    <Sack base={[0.95, 0, 0.55]} yaw={-0.3} beans={COFFEE.greenBean} />
    <group position={[-0.95, 0, 0.75]}>
      <Taper top={1} bottom={0.85} sides={10} position={[0, 0.03, 0]} scale={[0.28, 0.05, 0.28]} color={"#d9b77a"} />
      {Array.from({ length: 14 }, (_, i) => (
        <Gem key={i} position={[Math.cos(i * 2.4) * 0.17 * Math.sqrt((i + 0.5) / 14), 0.065, Math.sin(i * 2.4) * 0.17 * Math.sqrt((i + 0.5) / 14)]} scale={[0.025, 0.016, 0.02]} color={COFFEE.greenBean} shadow={false} />
      ))}
    </group>
    {/* tumpukan kayu */}
    {[0, 1, 2].map((i) => (
      <Seg key={i} a={[-1.45, 0.05 + (i === 2 ? 0.08 : 0), -0.35 + i * 0.1 - (i === 2 ? 0.05 : 0)]} b={[-0.85, 0.05 + (i === 2 ? 0.08 : 0), -0.4 + i * 0.1 - (i === 2 ? 0.05 : 0)]} r={0.05} color={i % 2 ? LAND.trunk : "#8a6248"} sides={5} />
    ))}
    <Tree at={[1.45, 0, -1.1]} s={0.85} frame={frame + 60} />
    <Bush at={[-1.5, 0, -1.1]} s={0.8} />
    <Flowers x0={-1.8} x1={1.8} z0={1.1} z1={1.45} n={9} seed={3} />
  </group>
);

// ---------------- pulau 4: warung kecil ----------------
export const COUNTER = { x: -0.15, z: 0.3, top: 0.92, w: 1.6, d: 0.5 };
export const STOOL_AT: V3 = [1.12, 0, 0.62];
export const STOOL_H = 0.45;

const signTex = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex || typeof document === "undefined") return tex;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 96;
    const g = c.getContext("2d");
    if (!g) return null;
    g.fillStyle = "#fff2dc";
    g.fillRect(0, 0, 256, 96);
    g.fillStyle = "#7a4a33";
    g.font = "700 64px 'Fredoka', 'Arial Rounded MT Bold', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("KOPI", 128, 52);
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
})();

/** Penggiling tangan: kotak kayu, corong, engkol berputar. crank = sudut engkol. Pegangan engkol: grinderKnob(). */
export const GRINDER_AT: V3 = [COUNTER.x - 0.32, COUNTER.top, COUNTER.z + 0.04];
export const grinderKnob = (crank: number): V3 => [GRINDER_AT[0] + Math.cos(crank) * 0.13, GRINDER_AT[1] + 0.33, GRINDER_AT[2] + Math.sin(crank) * 0.13];
export const Grinder: React.FC<{ crank: number }> = ({ crank }) => {
  const k = grinderKnob(crank);
  const top: V3 = [GRINDER_AT[0], GRINDER_AT[1] + 0.3, GRINDER_AT[2]];
  return (
    <group>
      <Box position={[GRINDER_AT[0], GRINDER_AT[1] + 0.08, GRINDER_AT[2]]} scale={[0.15, 0.16, 0.15]} color={"#b77b50"} />
      <Box position={[GRINDER_AT[0], GRINDER_AT[1] + 0.06, GRINDER_AT[2] + 0.077]} scale={[0.08, 0.05, 0.01]} color={"#8a5a44"} />
      <Taper top={1.1} bottom={0.7} sides={8} position={[GRINDER_AT[0], GRINDER_AT[1] + 0.21, GRINDER_AT[2]]} scale={[0.07, 0.1, 0.07]} color={"#c4ccd9"} />
      <Seg a={[GRINDER_AT[0], GRINDER_AT[1] + 0.16, GRINDER_AT[2]]} b={top} r={0.012} color={"#8f98a8"} sides={5} />
      <Seg a={top} b={[k[0], top[1], k[2]]} r={0.012} color={"#8f98a8"} sides={5} />
      <Seg a={[k[0], top[1], k[2]]} b={k} r={0.016} color={"#3b2a3a"} sides={5} />
    </group>
  );
};

export const Warung: React.FC<{ frame: number; crank: number }> = ({ frame, crank }) => {
  const sign = signTex();
  return (
    <group>
      <Block w={ISLAND_W} d={ISLAND_D} depth={0.75} seed={4} />
      {/* lantai papan */}
      <Box position={[-0.2, 0.015, -0.3]} scale={[2.6, 0.03, 1.7]} color={"#efe4d2"} />
      {/* dinding belakang papan + rak */}
      <Planks x0={-1.5} x1={1.1} y0={0.03} y1={2.0} z={-1.12} seed={41} />
      <Box position={[-0.2, 1.3, -1.02]} scale={[1.8, 0.04, 0.2]} color={"#c98e5f"} />
      {Array.from({ length: 7 }, (_, i) => (
        <Cyl key={i} sides={6} position={[-0.95 + i * 0.25, 1.42, -1.02]} scale={[0.06, 0.2, 0.06]} color={["#f7d36b", "#e98a7b", "#8fcbe8", "#b6e08f", "#f5a8c8"][i % 5]} />
      ))}
      {/* renteng sachet */}
      {[0.75, 0.92].map((x, k) => (
        <group key={x}>
          {Array.from({ length: 5 }, (_, i) => (
            <Box key={i} position={[x, 1.85 - i * 0.14, -1.06 + i * 0.003]} rotation={[0, 0, (hash(k * 9 + i) - 0.5) * 0.12]} scale={[0.12, 0.12, 0.012]} color={["#f7d36b", "#e98a7b", "#8fcbe8", "#b6e08f", "#f5a8c8"][(i + k * 2) % 5]} />
          ))}
        </group>
      ))}
      {/* tiang dan atap seng */}
      {[-1.45, 1.05].map((x) => (
        <Box key={x} position={[x, 1.3, 0.62]} scale={[0.07, 2.6, 0.07]} color={"#b77b50"} />
      ))}
      <group position={[-0.2, 2.68, -0.25]} rotation={[0.2, 0, 0]}>
        <Box scale={[2.9, 0.06, 2.0]} color={"#ee8e72"} />
        {Array.from({ length: 9 }, (_, i) => (
          <Box key={i} position={[-1.3 + i * 0.325, 0.045, 0]} scale={[0.05, 0.035, 2.0]} color={"#e07c62"} />
        ))}
      </group>
      {/* papan nama di depan atap */}
      <group position={[-0.2, 2.42, 0.68]}>
        <Box scale={[0.62, 0.24, 0.04]} color={"#fff2dc"} />
        {sign ? (
          <mesh position={[0, 0, 0.022]}>
            <planeGeometry args={[0.58, 0.21]} />
            <meshStandardMaterial map={sign} roughness={0.9} />
          </mesh>
        ) : null}
      </group>
      {/* meja jual (konter) */}
      <group position={[COUNTER.x, 0, COUNTER.z]}>
        <Box position={[0, COUNTER.top - 0.025, 0]} scale={[COUNTER.w, 0.05, COUNTER.d]} color={"#c98e5f"} />
        <Planks x0={-COUNTER.w / 2 + 0.03} x1={COUNTER.w / 2 - 0.03} y0={0.03} y1={COUNTER.top - 0.05} z={COUNTER.d / 2 - 0.05} seed={57} c1={"#8fd0c4"} c2={"#7cc1b5"} />
        <Box position={[0, (COUNTER.top - 0.05) / 2, -COUNTER.d / 2 + 0.05]} scale={[COUNTER.w - 0.06, COUNTER.top - 0.08, 0.04]} color={"#b77b50"} />
        {/* toples di meja */}
        <Cyl sides={8} position={[0.72, COUNTER.top + 0.11, -0.08]} scale={[0.075, 0.22, 0.075]} color={"#e9f6f6"} opacity={0.75} />
        <Cyl sides={8} position={[0.72, COUNTER.top + 0.07, -0.08]} scale={[0.065, 0.12, 0.065]} color={"#f6d48b"} />
        <Cyl sides={8} position={[0.72, COUNTER.top + 0.235, -0.08]} scale={[0.08, 0.03, 0.08]} color={"#ef8f74"} />
      </group>
      <Grinder crank={crank} />
      <Stool base={STOOL_AT} h={STOOL_H} />
      <Flowers x0={-1.8} x1={1.8} z0={1.1} z1={1.45} n={9} seed={4} />
      <Bush at={[1.6, 0, -0.9]} s={0.85} color={LAND.leaf2} />
      <Bush at={[-1.65, 0, 0.9]} s={0.7} />
    </group>
  );
};
