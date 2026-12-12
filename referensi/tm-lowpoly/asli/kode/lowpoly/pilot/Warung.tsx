/**
 * Diorama: balok tanah melayang (lapisan rumput, tanah, batu), warung kopi kayu dengan dua daun pintu,
 * teras, meja, bangku, sepotong jalan kampung, pohon, tiang lampu, dan awan bersegi.
 * Semua ukuran dalam meter dunia. Lantai teras = FLOOR.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, Cyl, Dodec, Gem, hash, Seg, type V3 } from "../kit/geo";
import { Block, Clouds, Lamp, Planks, Tree } from "../kit/Land";

export const FLOOR = 0.03;
export const TABLE_Y = 0.82;
export const BENCH_Y = 0.45;
export const WALL_Z = -0.75;
export const DOOR = { left: -1.8, right: -0.8, h: 1.92, leaf: 0.5 };

export const PAL = {
  grass: "#a9d69a",
  grass2: "#93c98a",
  soil: "#d4a374",
  soil2: "#b9845d",
  rock: "#94786f",
  rock2: "#7e6863",
  slab: "#efe4d2",
  slab2: "#e3d5bf",
  wall: "#f3d6a6",
  wall2: "#ecc994",
  trim: "#fff2dc",
  door: "#8fd0c4",
  door2: "#7cc1b5",
  roof: "#ee8e72",
  roof2: "#e07c62",
  wood: "#c98e5f",
  wood2: "#b77b50",
  road: "#9aa5bd",
  roadLine: "#fbf6ee",
  curb: "#dcd6cc",
  leaf: "#8fd08a",
  leaf2: "#74bf78",
  leaf3: "#a7dd8c",
  trunk: "#a87a5a",
  lamp: "#6c7898",
  cloud: "#fff8f2",
};

/** Daun pintu ke-i: titik di daun sejauh d dari engsel pada sudut buka a (radian), + offset ke sisi dalam. */
export const leafPoint = (which: "L" | "R", a: number, d: number, y: number, inward = 0): V3 => {
  if (which === "L") {
    return [DOOR.left + d * Math.cos(a) + inward * Math.sin(a), y, WALL_Z + d * Math.sin(a) - inward * Math.cos(a)];
  }
  return [DOOR.right - d * Math.cos(a) - inward * Math.sin(a), y, WALL_Z + d * Math.sin(a) - inward * Math.cos(a)];
};

const signTexture = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex || typeof document === "undefined") return tex;
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const g = c.getContext("2d");
    if (!g) return null;
    g.fillStyle = "#fff2dc";
    g.fillRect(0, 0, 512, 128);
    g.fillStyle = "#e07c62";
    g.font = "700 74px 'Fredoka', 'Arial Rounded MT Bold', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("WARUNG KOPI", 256, 68);
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
})();

const Door: React.FC<{ which: "L" | "R"; a: number }> = ({ which, a }) => {
  const hx = which === "L" ? DOOR.left : DOOR.right;
  const dir = which === "L" ? 1 : -1;
  const rotY = which === "L" ? -a : a;
  return (
    <group position={[hx, FLOOR, WALL_Z + 0.0]} rotation={[0, rotY, 0]}>
      <Box position={[(dir * DOOR.leaf) / 2, DOOR.h / 2, 0]} scale={[DOOR.leaf - 0.01, DOOR.h, 0.05]} color={PAL.door} />
      {[0.35, 1.0, 1.65].map((y) => (
        <Box key={y} position={[(dir * DOOR.leaf) / 2, y, 0.03]} scale={[DOOR.leaf - 0.08, 0.06, 0.02]} color={PAL.door2} />
      ))}
      <Box position={[(dir * DOOR.leaf) / 2, DOOR.h / 2, -0.03]} scale={[DOOR.leaf - 0.08, DOOR.h - 0.1, 0.012]} color={PAL.door2} />
      <Gem position={[dir * (DOOR.leaf - 0.07), 1.0, 0.045]} scale={0.022} color={"#f6d27a"} />
    </group>
  );
};

/** Warung + teras + perabot. */
const Warung: React.FC<{ doorA: number; bulb: number }> = ({ doorA, bulb }) => {
  const H = 2.2;
  const sign = signTexture();
  return (
    <group>
      {/* lantai teras + dalam */}
      <Box position={[-0.5, FLOOR / 2, -0.72]} scale={[4.0, FLOOR, 3.6]} color={PAL.slab} />
      {Array.from({ length: 10 }, (_, i) => (
        <Box key={i} position={[-2.3 + i * 0.4, FLOOR + 0.001, -0.72]} scale={[0.012, 0.002, 3.56]} color={PAL.slab2} shadow={false} />
      ))}
      {/* dinding belakang dan samping */}
      <Box position={[-0.5, FLOOR + H / 2, -2.4]} scale={[3.8, H, 0.08]} color={PAL.wall2} />
      <Box position={[-2.4, FLOOR + H / 2, -1.575]} scale={[0.08, H, 1.73]} color={PAL.wall} />
      <Box position={[1.4, FLOOR + H / 2, -1.575]} scale={[0.08, H, 1.73]} color={PAL.wall} />
      {[0.5, 1.2, 1.9].map((y) => (
        <Box key={y} position={[1.445, FLOOR + y, -1.575]} scale={[0.02, 0.05, 1.7]} color={PAL.trim} />
      ))}
      {/* dinding depan dari papan, dengan lubang pintu */}
      <Planks x0={-2.4} x1={DOOR.left - 0.04} y0={FLOOR} y1={FLOOR + H} z={WALL_Z} seed={11} />
      <Planks x0={DOOR.right + 0.04} x1={1.4} y0={FLOOR} y1={FLOOR + H} z={WALL_Z} seed={23} />
      <Box position={[(DOOR.left + DOOR.right) / 2, FLOOR + (DOOR.h + H) / 2 + 0.02, WALL_Z]} scale={[1.1, H - DOOR.h - 0.02, 0.08]} color={PAL.wall2} />
      {/* kusen */}
      <Box position={[DOOR.left - 0.03, FLOOR + DOOR.h / 2, WALL_Z + 0.02]} scale={[0.06, DOOR.h, 0.11]} color={PAL.trim} />
      <Box position={[DOOR.right + 0.03, FLOOR + DOOR.h / 2, WALL_Z + 0.02]} scale={[0.06, DOOR.h, 0.11]} color={PAL.trim} />
      <Box position={[(DOOR.left + DOOR.right) / 2, FLOOR + DOOR.h + 0.03, WALL_Z + 0.02]} scale={[1.12, 0.06, 0.11]} color={PAL.trim} />
      <Door which="L" a={doorA} />
      <Door which="R" a={doorA} />
      {/* atap seng miring (menjorok jadi emperan) */}
      <group position={[-0.5, FLOOR + 2.58, -1.42]} rotation={[0.2, 0, 0]}>
        <Box scale={[4.3, 0.07, 2.62]} color={PAL.roof} />
        {Array.from({ length: 12 }, (_, i) => (
          <Box key={i} position={[-2.0 + i * 0.364, 0.05, 0]} scale={[0.06, 0.04, 2.62]} color={PAL.roof2} />
        ))}
      </group>
      {/* papan nama */}
      <group position={[(DOOR.left + DOOR.right) / 2, FLOOR + 2.085, WALL_Z + 0.07]}>
        <Box scale={[1.0, 0.25, 0.04]} color={PAL.trim} />
        {sign ? (
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[0.94, 0.22]} />
            <meshStandardMaterial map={sign} roughness={0.9} />
          </mesh>
        ) : null}
      </group>
      {/* peti kayu tempat kucing */}
      <Box position={[1.2, (BENCH_Y + FLOOR) / 2, 0.12]} scale={[0.34, BENCH_Y - FLOOR, 0.32]} color={PAL.wood} />
      {[0.16, 0.3].map((y) => (
        <Box key={y} position={[1.2, FLOOR + y, 0.285]} scale={[0.35, 0.03, 0.01]} color={PAL.wood2} />
      ))}
      {/* tiang emperan */}
      <Box position={[-2.35, FLOOR + 1.2, -0.15]} scale={[0.08, 2.4, 0.08]} color={PAL.wood2} />
      <Box position={[1.35, FLOOR + 1.2, -0.15]} scale={[0.08, 2.4, 0.08]} color={PAL.wood2} />
      {/* papan menu kapur di dinding depan */}
      <group position={[-0.32, FLOOR + 1.45, WALL_Z + 0.06]}>
        <Box scale={[0.42, 0.52, 0.03]} color={PAL.wood} />
        <Box position={[0, 0, 0.018]} scale={[0.36, 0.46, 0.01]} color={"#56706a"} />
        {[0.12, 0.03, -0.06, -0.15].map((y, i) => (
          <Box key={y} position={[-0.03 + (i % 2) * 0.02, y, 0.026]} scale={[0.22 - i * 0.03, 0.022, 0.004]} color={"#f3efe6"} shadow={false} />
        ))}
      </group>
      {/* renteng sachet kopi bergantung */}
      {[0.75, 0.93, 1.11].map((x, k) => (
        <group key={x}>
          {Array.from({ length: 6 }, (_, i) => (
            <Box
              key={i}
              position={[x, FLOOR + 1.95 - i * 0.15, WALL_Z + 0.07 + i * 0.003]}
              rotation={[0, 0, (hash(k * 9 + i) - 0.5) * 0.12]}
              scale={[0.13, 0.13, 0.012]}
              color={["#f7d36b", "#e98a7b", "#8fcbe8", "#b6e08f", "#f5a8c8", "#f2b46a"][(i + k * 2) % 6]}
            />
          ))}
        </group>
      ))}
      {/* isi warung: rak + toples + kompor, lampu bohlam */}
      <Box position={[-1.0, FLOOR + 1.35, -2.25]} scale={[2.2, 0.05, 0.28]} color={PAL.wood} />
      <Box position={[-1.0, FLOOR + 0.9, -2.25]} scale={[2.2, 0.05, 0.28]} color={PAL.wood} />
      {Array.from({ length: 9 }, (_, i) => (
        <Cyl
          key={i}
          sides={6}
          position={[-1.95 + i * 0.24, FLOOR + (i % 2 ? 1.47 : 1.02), -2.24]}
          scale={[0.07, 0.2, 0.07]}
          color={["#f7d36b", "#e98a7b", "#8fcbe8", "#b6e08f", "#f5a8c8"][i % 5]}
        />
      ))}
      <Box position={[-1.6, FLOOR + 0.4, -1.9]} scale={[0.9, 0.8, 0.5]} color={PAL.wood2} />
      <Cyl sides={8} position={[-1.75, FLOOR + 0.88, -1.9]} scale={[0.16, 0.16, 0.16]} color={"#c4ccd9"} />
      <Seg a={[-1.0, FLOOR + 2.3, -1.6]} b={[-1.0, FLOOR + 1.9, -1.6]} r={0.008} color={"#444"} />
      <Gem position={[-1.0, FLOOR + 1.85, -1.6]} scale={0.06} color={"#fff1c2"} emissive={"#ffd27a"} glow={1.5 * bulb} shadow={false} />
      <pointLight position={[-1.0, FLOOR + 1.75, -1.6]} intensity={2.2 * bulb} distance={3.2} decay={2} color={"#ffc978"} />
      {/* meja kayu di emperan */}
      <Box position={[0.3, TABLE_Y - 0.025, 0.05]} scale={[1.1, 0.05, 0.46]} color={PAL.wood} />
      <Box position={[0.3, TABLE_Y - 0.06, 0.05]} scale={[1.0, 0.03, 0.4]} color={PAL.wood2} />
      {[
        [-0.2, -0.13],
        [0.8, -0.13],
        [-0.2, 0.23],
        [0.8, 0.23],
      ].map(([x, z]) => (
        <Box key={`${x}${z}`} position={[x, (TABLE_Y + FLOOR) / 2, z]} scale={[0.05, TABLE_Y - FLOOR - 0.05, 0.05]} color={PAL.wood2} />
      ))}
      {/* toples kerupuk di meja */}
      <Cyl sides={8} position={[-0.12, TABLE_Y + 0.11, 0.12]} scale={[0.08, 0.22, 0.08]} color={"#e9f6f6"} opacity={0.75} />
      <Cyl sides={8} position={[-0.12, TABLE_Y + 0.07, 0.12]} scale={[0.07, 0.12, 0.07]} color={"#f6d48b"} />
      <Cyl sides={8} position={[-0.12, TABLE_Y + 0.235, 0.12]} scale={[0.085, 0.03, 0.085]} color={"#ef8f74"} />
      {/* bangku panjang */}
      <Box position={[0.55, BENCH_Y - 0.025, 0.8]} scale={[1.1, 0.05, 0.3]} color={PAL.wood} />
      {[0.08, 1.02].map((x) => (
        <Box key={x} position={[x, (BENCH_Y + FLOOR) / 2, 0.8]} scale={[0.05, BENCH_Y - FLOOR - 0.05, 0.26]} color={PAL.wood2} />
      ))}
    </group>
  );
};

const Road: React.FC = () => (
  <group>
    <Box position={[0, 0.006, 1.7]} scale={[7.2, 0.012, 0.95]} color={PAL.road} shadow={false} />
    {Array.from({ length: 8 }, (_, i) => (
      <Box key={i} position={[-3.2 + i * 0.9, 0.014, 1.7]} scale={[0.42, 0.004, 0.06]} color={PAL.roadLine} shadow={false} />
    ))}
    <Box position={[0, 0.03, 1.2]} scale={[7.2, 0.06, 0.08]} color={PAL.curb} />
    <Box position={[0, 0.03, 2.2]} scale={[7.2, 0.06, 0.08]} color={PAL.curb} />
  </group>
);

const Bits: React.FC<{ frame: number }> = ({ frame }) => {
  const flowers = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const zone = i % 3;
        const x = zone === 0 ? -3.4 + hash(i * 2.1) * 6.8 : zone === 1 ? 1.6 + hash(i * 3.7) * 1.9 : -3.5 + hash(i * 5.1) * 1.0;
        const z = zone === 0 ? 2.3 + hash(i * 4.2) * 0.25 : zone === 1 ? -2.4 + hash(i * 6.3) * 3.3 : -2.4 + hash(i * 1.9) * 3.4;
        return { p: [x, 0, z] as V3, c: ["#f5a8c8", "#f7d36b", "#ffffff", "#c9a9f0"][i % 4], h: 0.08 + hash(i) * 0.08 };
      }),
    [],
  );
  return (
    <group>
      {flowers.map((f, i) => (
        <group key={i} position={f.p}>
          <Seg a={[0, 0, 0]} b={[0, f.h, 0]} r={0.01} color={PAL.leaf2} sides={3} shadow={false} />
          <Gem position={[0, f.h, 0]} scale={0.035} color={f.c} shadow={false} />
        </group>
      ))}
      {/* semak */}
      {[
        [2.9, 0.2],
        [3.2, -0.6],
        [-3.1, 0.6],
        [-2.9, -2.1],
        [1.7, -2.2],
      ].map(([x, z], i) => (
        <Gem key={i} position={[x, 0.18, z]} scale={[0.32, 0.26, 0.3]} rotation={[0, i, 0]} color={i % 2 ? PAL.leaf2 : PAL.leaf} />
      ))}
      {/* batu */}
      {[
        [2.1, 0.05, 0.3],
        [-3.0, 0.04, 1.0],
      ].map(([x, y, z], i) => (
        <Dodec key={i} position={[x, y, z]} scale={[0.14, 0.09, 0.12]} color={PAL.rock} />
      ))}
      {/* kupu-kupu kecil (bergerak dari frame) */}
      <Gem position={[2.4 + Math.sin(frame * 0.04) * 0.6, 1.1 + Math.sin(frame * 0.13) * 0.15, -0.4 + Math.cos(frame * 0.05) * 0.4]} scale={[0.04, 0.005, 0.03]} rotation={[0, 0, Math.sin(frame * 0.9) * 0.8]} color={"#fff2a8"} shadow={false} />
    </group>
  );
};

const unitCube = new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0.5, 0.5);

/** Berkas cahaya fajar masuk lewat pintu: balok miring transparan bertingkat (falloff bertangga, khas low-poly). */
const LightBeam: React.FC<{ k: number; sunDir: THREE.Vector3 }> = ({ k, sunDir }) => {
  if (k <= 0.01) return null;
  const d = sunDir.clone().multiplyScalar(-1).normalize();
  return (
    <group>
      {[1.0, 1.6, 2.3].map((len, i) => {
        const m = new THREE.Matrix4().makeBasis(
          new THREE.Vector3(DOOR.right - DOOR.left - 0.06, 0, 0),
          new THREE.Vector3(0, DOOR.h - 0.05, 0),
          d.clone().multiplyScalar(len),
        );
        m.setPosition(DOOR.left + 0.03, FLOOR + 0.01, WALL_Z + 0.02);
        return (
          <mesh key={i} geometry={unitCube} matrixAutoUpdate={false} matrix={m} renderOrder={3}>
            <meshBasicMaterial color={'#ffcf8f'} transparent opacity={0.07 * k} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};

export const Diorama: React.FC<{ frame: number; doorA: number; lampOn: number; bulb: number; cloudTint: string; beam: number; sunDir: THREE.Vector3 }> = ({
  frame,
  doorA,
  lampOn,
  bulb,
  cloudTint,
  beam,
  sunDir,
}) => (
  <group>
    <LightBeam k={beam} sunDir={sunDir} />
    <Block />
    <Road />
    <Warung doorA={doorA} bulb={bulb} />
    <Tree at={[2.55, 0, -1.55]} s={1.15} frame={frame} />
    <Tree at={[-3.05, 0, -2.0]} s={0.75} frame={frame + 40} />
    <Lamp at={[2.15, 0, 0.95]} on={lampOn} />
    <Bits frame={frame} />
    <Clouds frame={frame} tint={cloudTint} />
  </group>
);
