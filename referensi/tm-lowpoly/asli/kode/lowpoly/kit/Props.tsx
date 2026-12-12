/**
 * Benda yang dipegang: teko, gelas berisi kopi, aliran kopi, uap. Teko didefinisikan dengan titik
 * pegangan (GRIP) dan ujung corong (SPOUT) lokal, supaya tangan dan aliran kopi menempel tepat.
 */
import React from "react";
import { arcGeo, Box, Flat, Gem, GEO, hash, mat, Seg, Taper, tp, type V3 } from "./geo";

export const KETTLE_GRIP: V3 = [-0.145, 0.035, 0];
export const KETTLE_SPOUT: V3 = [0.152, 0.098, 0];

export const kettleMatrix = (c: V3, tilt: number) => mat(c, [0, 0, tilt]);
export const kettleGrip = (c: V3, tilt: number): V3 => tp(kettleMatrix(c, tilt), KETTLE_GRIP);
export const kettleSpout = (c: V3, tilt: number): V3 => tp(kettleMatrix(c, tilt), KETTLE_SPOUT);

const ENAMEL = "#7fd0bf";
const RIM = "#fdf6ea";

export const Kettle: React.FC<{ c: V3; tilt: number }> = ({ c, tilt }) => (
  <group position={c} rotation={[0, 0, tilt]}>
    <Taper top={0.72} bottom={1} sides={8} scale={[0.09, 0.14, 0.09]} color={ENAMEL} />
    <Taper top={0.55} bottom={0.95} sides={8} position={[0, 0.08, 0]} scale={[0.07, 0.035, 0.07]} color={RIM} />
    <Gem position={[0, 0.108, 0]} scale={0.02} color={"#ef8f74"} />
    <Taper top={0.95} bottom={1} sides={8} position={[0, -0.066, 0]} scale={[0.092, 0.012, 0.092]} color={RIM} />
    <Seg a={[0.06, -0.025, 0]} b={KETTLE_SPOUT} r={0.024} r2={0.012} color={ENAMEL} sides={5} />
    <mesh geometry={arcGeo(0.055, 0.013)} position={[-0.088, 0.035, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <Flat color={RIM} />
    </mesh>
  </group>
);

export const GLASS_H = 0.13;

/** Gelas bening bersegi dengan kopi yang naik. base = titik dasar gelas di meja. */
export const Glass: React.FC<{ base: V3; level: number }> = ({ base, level }) => {
  const h = 0.008 + level * 0.1;
  return (
    <group position={base}>
      <Taper top={0.85} bottom={0.95} sides={8} position={[0, 0.006, 0]} scale={[0.046, 0.012, 0.046]} color={"#d6eef2"} opacity={0.9} />
      {level > 0.01 ? (
        <>
          <Taper top={0.92} bottom={0.8} sides={8} position={[0, 0.012 + h / 2, 0]} scale={[0.045, h, 0.045]} color={"#4a2a1c"} />
          <Taper top={1} bottom={1} sides={8} position={[0, 0.012 + h + 0.002, 0]} scale={[0.044 * (0.86 + level * 0.12), 0.004, 0.044 * (0.86 + level * 0.12)]} color={"#b9774a"} />
        </>
      ) : null}
      <mesh geometry={GEO.cyl8} position={[0, GLASS_H / 2, 0]} scale={[0.052, GLASS_H, 0.052]} renderOrder={2}>
        <meshStandardMaterial color={"#e8f7ff"} flatShading roughness={0.15} transparent opacity={0.32} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** Aliran kopi: batang runcing bersegi dari corong ke permukaan kopi. flow 0..1 (mulai/berhenti). */
export const Stream: React.FC<{ from: V3; to: V3; flow: number; frame: number }> = ({ from, to, flow, frame }) => {
  if (flow <= 0.01) return null;
  const a: V3 = [from[0] + 0.004, from[1] - 0.004, from[2]];
  const end: V3 = [to[0] + Math.sin(frame * 0.9) * 0.003, a[1] + (to[1] - a[1]) * Math.min(1, flow * 1.4), to[2]];
  const mid: V3 = [(a[0] + end[0]) / 2 + 0.012, (a[1] + end[1]) / 2, (a[2] + end[2]) / 2];
  const w = 0.6 + 0.4 * flow;
  return (
    <group>
      <Seg a={a} b={mid} r={0.011 * w} r2={0.008 * w} color={"#5b3322"} sides={5} shadow={false} />
      <Seg a={mid} b={end} r={0.008 * w} r2={0.0065 * w} color={"#5b3322"} sides={5} shadow={false} />
      {flow > 0.5 ? <Gem position={[end[0], end[1] + 0.004, end[2]]} scale={[0.02, 0.008, 0.02]} color={"#c08455"} shadow={false} /> : null}
    </group>
  );
};

/** Uap: kepulan bersegi yang naik, membesar, dan memudar. */
export const Steam: React.FC<{ at: V3; strength: number; frame: number; seed: number; count?: number; rise?: number; color?: string; size?: number; spread?: number; speed?: number }> = ({
  at,
  strength,
  frame,
  seed,
  count = 8,
  rise = 0.38,
  color = "#eef1fb",
  size = 1,
  spread = 1,
  speed = 1,
}) => {
  if (strength <= 0.01) return null;
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const ph = ((frame * speed) / 60 + i / count + hash(seed + i) * 0.1) % 1;
        const x = Math.sin(ph * 5 + i * 1.7 + seed) * 0.03 * spread * (0.4 + ph);
        const z = Math.cos(ph * 4 + i * 2.3) * 0.02 * spread * ph;
        const s = (0.012 + ph * 0.038) * size;
        const o = strength * Math.sin(Math.PI * ph) * 0.7;
        return (
          <mesh
            key={i}
            geometry={GEO.gem0}
            position={[at[0] + x, at[1] + ph * rise, at[2] + z]}
            rotation={[ph * 2 + i, ph * 3, 0]}
            scale={[s, s * 0.85, s]}
          >
            <meshStandardMaterial color={color} flatShading transparent opacity={o} depthWrite={false} roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
};


// ---------------- benda tambahan yang sering dipakai ----------------

/** Keranjang anyaman bersegi. base = titik dasar. fill 0..1 isi (warna isi `fillColor`). Titik pegang bibir: BASKET_RIM. */
export const BASKET_RIM: V3 = [0.14, 0.24, 0];
export const Basket: React.FC<{ base: V3; yaw?: number; fill?: number; fillColor?: string; s?: number }> = ({ base, yaw = 0, fill = 0, fillColor = "#d8343f", s = 1 }) => (
  <group position={base} rotation={[0, yaw, 0]} scale={s}>
    <Taper top={1} bottom={0.72} sides={8} position={[0, 0.12, 0]} scale={[0.16, 0.24, 0.16]} color={"#c9955a"} />
    {[0.06, 0.13, 0.2].map((y) => (
      <Taper key={y} top={1} bottom={0.97} sides={8} position={[0, y, 0]} scale={[0.122 + y * 0.18, 0.022, 0.122 + y * 0.18]} color={"#a8743f"} />
    ))}
    <Taper top={1} bottom={1} sides={8} position={[0, 0.245, 0]} scale={[0.165, 0.02, 0.165]} color={"#a8743f"} />
    {fill > 0.02
      ? Array.from({ length: 9 }, (_, i) => {
          const a = i * 2.39;
          const r = 0.03 + (i % 3) * 0.035;
          return <Gem key={i} position={[Math.cos(a) * r, 0.1 + fill * 0.12 + (i % 2) * 0.012, Math.sin(a) * r]} scale={0.03} color={i % 4 === 3 ? "#b52a35" : fillColor} shadow={false} />;
        })
      : null}
  </group>
);

/** Api tungku: lidah api kerucut emisif yang berkedip dari nomor frame + lampu titik oranye. */
export const Fire: React.FC<{ at: V3; frame: number; s?: number; light?: number }> = ({ at, frame, s = 1, light = 1.6 }) => (
  <group position={at} scale={s}>
    {[
      [0, 0, 0.13, "#ff8a3d"],
      [0.07, 0.02, 0.09, "#ffb347"],
      [-0.07, 0.03, 0.1, "#ff9e45"],
      [0.01, 0.04, 0.06, "#ffe28a"],
    ].map(([x, z, h, c], i) => {
      const flick = 0.75 + 0.25 * Math.sin(frame * (0.9 + i * 0.37) + i * 2) + 0.1 * (hash(Math.floor(frame / 2) + i * 17) - 0.5);
      return (
        <mesh key={i} geometry={GEO.cone5} position={[x as number, ((h as number) * flick) / 2, z as number]} scale={[0.06, (h as number) * 1.8 * flick, 0.06]} rotation={[0, i, Math.sin(frame * 0.3 + i) * 0.12]}>
          <meshBasicMaterial color={c as string} />
        </mesh>
      );
    })}
    <pointLight position={[0, 0.15, 0.1]} intensity={light * (0.85 + 0.15 * Math.sin(frame * 0.7))} distance={2.2} decay={2} color={"#ff9b4a"} />
  </group>
);

/** Karung goni berisi biji (isi terlihat di mulut karung). */
export const Sack: React.FC<{ base: V3; yaw?: number; beans?: string; s?: number }> = ({ base, yaw = 0, beans = "#9bbf6a", s = 1 }) => (
  <group position={base} rotation={[0, yaw, 0]} scale={s}>
    <Taper top={0.8} bottom={1} sides={7} position={[0, 0.2, 0]} scale={[0.2, 0.4, 0.17]} color={"#c9a77a"} />
    <Taper top={1.15} bottom={1} sides={7} position={[0, 0.43, 0]} scale={[0.16, 0.07, 0.14]} color={"#b8956a"} />
    {Array.from({ length: 7 }, (_, i) => (
      <Gem key={i} position={[Math.cos(i * 2.4) * 0.07 * (i % 3) * 0.6, 0.45, Math.sin(i * 2.4) * 0.06 * (i % 3) * 0.6]} scale={[0.028, 0.018, 0.022]} color={beans} shadow={false} />
    ))}
  </group>
);

/** Bangku kecil kayu (tempat duduk / tempat kucing). Tinggi dudukan = h. */
export const Stool: React.FC<{ base: V3; h?: number; w?: number; color?: string; color2?: string }> = ({ base, h = 0.45, w = 0.36, color = "#c98e5f", color2 = "#b77b50" }) => (
  <group position={base}>
    <Box position={[0, h - 0.025, 0]} scale={[w, 0.05, w * 0.85]} color={color} />
    {[
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ].map(([x, z]) => (
      <Box key={`${x}${z}`} position={[x * (w / 2 - 0.04), (h - 0.05) / 2, z * (w * 0.425 - 0.04)]} scale={[0.04, h - 0.05, 0.04]} color={color2} />
    ))}
  </group>
);
