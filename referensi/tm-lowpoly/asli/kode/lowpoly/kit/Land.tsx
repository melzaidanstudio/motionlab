/**
 * Tanah dan alam untuk diorama melayang: balok tanah berlapis dengan batu menggantung,
 * pohon, semak, bunga, batu, tiang lampu, papan dinding, dan awan bersegi.
 * Semua ukuran dalam meter dunia; puncak rumput balok = y 0 (lokal grup).
 */
import React, { useMemo } from "react";
import { Box, Cone, Cyl, Dodec, Flat, Gem, GEO, hash, Seg, type V3 } from "./geo";

export const LAND = {
  grass: "#a9d69a",
  grass2: "#93c98a",
  soil: "#d4a374",
  soil2: "#b9845d",
  rock: "#94786f",
  rock2: "#7e6863",
  wall: "#f3d6a6",
  wall2: "#ecc994",
  leaf: "#8fd08a",
  leaf2: "#74bf78",
  leaf3: "#a7dd8c",
  trunk: "#a87a5a",
  lamp: "#6c7898",
  cloud: "#fff8f2",
};

export type BlockProps = {
  /** lebar (x) dan dalam (z) balok, meter. */
  w?: number;
  d?: number;
  /** warna lapisan atas (rumput, pasir, ubin). */
  top?: string;
  top2?: string;
  seed?: number;
  /** skala tebal bawah (1 = standar, 0.7 = pulau kecil). */
  depth?: number;
};

/** Balok tanah melayang dengan lapisan rumput, tanah, tanah dalam, batu, dan batu menggantung di bawah. */
export const Block: React.FC<BlockProps> = ({ w: W = 7.2, d: D = 5.2, top = LAND.grass, top2 = LAND.grass2, seed = 0, depth = 1 }) => {
  const stones = useMemo(
    () =>
      Array.from({ length: Math.round(34 * Math.sqrt((W * D) / 37)) }, (_, j) => {
        const i = j + seed * 41;
        const side = j % 4;
        const t = hash(i * 3.1) - 0.5;
        const y = (-0.25 - hash(i * 7.7) * 1.1) * depth;
        const s = 0.08 + hash(i * 1.3) * 0.12;
        const p: V3 =
          side === 0 ? [t * W * 0.95, y, D / 2 + 0.01] : side === 1 ? [W / 2 + 0.01, y, t * D * 0.95] : side === 2 ? [t * W * 0.95, y, -D / 2 - 0.01] : [-W / 2 - 0.01, y, t * D * 0.95];
        return { p, s, c: hash(i) > 0.5 ? LAND.rock : LAND.soil2 };
      }),
    [W, D, seed, depth],
  );
  const under = useMemo(
    () =>
      Array.from({ length: Math.max(4, Math.round(9 * Math.sqrt((W * D) / 37))) }, (_, j) => {
        const i = j + seed * 13;
        const k = Math.min(W, D) / 5.2;
        return {
          p: [(hash(i * 5.3) - 0.5) * W * 0.75, (-1.75 - hash(i * 2.9) * 0.4) * depth, (hash(i * 8.1) - 0.5) * D * 0.7] as V3,
          s: [(0.9 + hash(i) * 0.9) * k, (0.9 + hash(i * 4.4) * 1.1) * k * depth, (0.8 + hash(i * 6.6) * 0.8) * k] as V3,
        };
      }),
    [W, D, seed, depth],
  );
  return (
    <group>
      <Box position={[0, -0.07, 0]} scale={[W, 0.14, D]} color={top} />
      <Box position={[0, -0.155, 0]} scale={[W + 0.06, 0.05, D + 0.06]} color={top2} />
      <Box position={[0, -0.18 - 0.32 * depth, 0]} scale={[W - 0.02, 0.66 * depth, D - 0.02]} color={LAND.soil} />
      <Box position={[0, -0.18 - 0.87 * depth, 0]} scale={[W - 0.14, 0.46 * depth, D - 0.14]} color={LAND.soil2} />
      <Box position={[0, -0.18 - 1.24 * depth, 0]} scale={[W - 0.5, 0.3 * depth, D - 0.5]} color={LAND.rock} />
      {under.map((u, i) => (
        <mesh key={i} geometry={GEO.gem0} position={u.p} scale={u.s} rotation={[0, i, Math.PI]} castShadow receiveShadow>
          <Flat color={i % 2 ? LAND.rock : LAND.rock2} />
        </mesh>
      ))}
      {stones.map((s, i) => (
        <Gem key={i} position={s.p} scale={[s.s * 1.4, s.s, s.s * 1.2]} color={s.c} />
      ))}
    </group>
  );
};

/** Dinding papan vertikal selang-seling (rumah kayu, warung, gubuk). */
export const Planks: React.FC<{ x0: number; x1: number; y0: number; y1: number; z: number; seed: number; c1?: string; c2?: string }> = ({
  x0,
  x1,
  y0,
  y1,
  z,
  seed,
  c1 = LAND.wall,
  c2 = LAND.wall2,
}) => {
  const n = Math.max(1, Math.round((x1 - x0) / 0.22));
  const w = (x1 - x0) / n;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => (
        <Box key={i} position={[x0 + w * (i + 0.5), (y0 + y1) / 2, z + (hash(seed + i) - 0.5) * 0.012]} scale={[w - 0.012, y1 - y0, 0.08]} color={hash(seed + i * 1.7) > 0.5 ? c1 : c2} />
      ))}
    </group>
  );
};

/** Pohon dari 4 icosahedron, bergoyang pelan. */
export const Tree: React.FC<{ at: V3; s: number; frame: number; leaf?: [string, string, string] }> = ({ at, s, frame, leaf = [LAND.leaf, LAND.leaf2, LAND.leaf3] }) => {
  const sway = Math.sin(frame * 0.05 + at[0]) * 0.02;
  return (
    <group position={at} scale={s}>
      <Seg a={[0, 0, 0]} b={[0.05, 1.4, 0]} r={0.12} r2={0.08} color={LAND.trunk} sides={5} />
      <Seg a={[0.03, 0.9, 0]} b={[0.45, 1.35, 0.1]} r={0.05} r2={0.03} color={LAND.trunk} sides={5} />
      <group rotation={[0, 0, sway]} position={[0, 1.2, 0]}>
        <Gem position={[0, 0.65, 0]} scale={[0.75, 0.62, 0.7]} color={leaf[0]} />
        <Gem position={[0.45, 0.4, 0.15]} scale={[0.5, 0.45, 0.5]} color={leaf[1]} />
        <Gem position={[-0.42, 0.35, -0.1]} scale={[0.48, 0.42, 0.48]} color={leaf[2]} />
        <Gem position={[0.05, 1.05, -0.05]} scale={[0.45, 0.4, 0.45]} color={leaf[2]} />
      </group>
    </group>
  );
};

/** Tiang lampu jalan. on 0..1. */
export const Lamp: React.FC<{ at: V3; on: number }> = ({ at, on }) => (
  <group position={at}>
    <Cyl sides={6} position={[0, 0.06, 0]} scale={[0.1, 0.12, 0.1]} color={LAND.lamp} />
    <Seg a={[0, 0.1, 0]} b={[0, 2.5, 0]} r={0.045} r2={0.035} color={LAND.lamp} />
    <Seg a={[0, 2.45, 0]} b={[-0.38, 2.62, 0]} r={0.03} color={LAND.lamp} />
    <Cone sides={4} position={[-0.42, 2.6, 0]} scale={[0.14, 0.12, 0.14]} rotation={[0, Math.PI / 4, 0]} color={LAND.lamp} />
    <Gem position={[-0.42, 2.51, 0]} scale={0.07} color={"#fff4cf"} emissive={"#ffd98a"} glow={2.2 * on} shadow={false} />
    <pointLight position={[-0.42, 2.35, 0]} intensity={3.5 * on} distance={4} decay={2} color={"#ffd08a"} />
  </group>
);

/** Semak bersegi. */
export const Bush: React.FC<{ at: V3; s?: number; color?: string; seed?: number }> = ({ at, s = 1, color = LAND.leaf, seed = 0 }) => (
  <Gem position={[at[0], at[1] + 0.18 * s, at[2]]} scale={[0.32 * s, 0.26 * s, 0.3 * s]} rotation={[0, seed, 0]} color={color} />
);

/** Batu pipih. */
export const Rock: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <Dodec position={[at[0], at[1] + 0.045 * s, at[2]]} scale={[0.14 * s, 0.09 * s, 0.12 * s]} color={LAND.rock} />;

/** Taburan bunga kecil di dalam persegi [x0,x1] x [z0,z1]. */
export const Flowers: React.FC<{ x0: number; x1: number; z0: number; z1: number; n?: number; seed?: number; y?: number }> = ({ x0, x1, z0, z1, n = 12, seed = 0, y = 0 }) => (
  <group>
    {Array.from({ length: n }, (_, j) => {
      const i = j + seed * 31;
      const x = x0 + hash(i * 2.1) * (x1 - x0);
      const z = z0 + hash(i * 4.2) * (z1 - z0);
      const h = 0.08 + hash(i) * 0.08;
      return (
        <group key={j} position={[x, y, z]}>
          <Seg a={[0, 0, 0]} b={[0, h, 0]} r={0.01} color={LAND.leaf2} sides={3} shadow={false} />
          <Gem position={[0, h, 0]} scale={0.035} color={["#f5a8c8", "#f7d36b", "#ffffff", "#c9a9f0"][j % 4]} shadow={false} />
        </group>
      );
    })}
  </group>
);

/** Awan bersegi melayang di langit. list = posisi + skala. */
export const Clouds: React.FC<{ frame: number; tint: string; list?: { p: V3; s: number }[] }> = ({ frame, tint, list }) => {
  const L = list ?? [
    { p: [-6.5, 3.2, -9], s: 1.1 },
    { p: [5.8, 4.4, -12], s: 1.4 },
    { p: [-4.5, -3.6, -6], s: 0.9 },
    { p: [6.0, -2.5, -4], s: 0.8 },
    { p: [1.5, 6.5, -16], s: 1.6 },
    { p: [-7.5, 0.4, -14], s: 1.2 },
  ];
  return (
    <group>
      {L.map((c, i) => (
        <group key={i} position={[c.p[0] + Math.sin(frame * 0.01 + i) * 0.25 + frame * 0.002, c.p[1], c.p[2]]} scale={c.s}>
          <Gem position={[0, 0, 0]} scale={[0.9, 0.55, 0.6]} color={tint} shadow={false} />
          <Gem position={[0.75, -0.12, 0.1]} scale={[0.6, 0.42, 0.5]} color={tint} shadow={false} />
          <Gem position={[-0.7, -0.15, 0]} scale={[0.55, 0.38, 0.45]} color={tint} shadow={false} />
          <Gem position={[0.2, 0.35, -0.1]} scale={[0.5, 0.42, 0.45]} color={tint} shadow={false} />
        </group>
      ))}
    </group>
  );
};
