/**
 * Perabot preset gaya maket arsitektur: bentuk sederhana bersudut bulat, warna kalem, tanpa detail ramai.
 * Arah lokal: rot 0 = bagian "muka" perabot menghadap ke depan rumah (Z+), sandaran/kepala di Z-.
 * Ukuran dalam meter, sesuai ukuran nyata supaya denah masuk akal (kasur queen 1,6 x 2,0 m, dst).
 *
 * `k` 0..1 = perabot muncul: turun sedikit dan membesar dengan pantulan halus.
 */
import React, { useMemo } from "react";
import { Easing } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { PAL } from "./palette";
import type { Furniture } from "./plan";
import { blobTex } from "./textures";

type V3 = [number, number, number];

const geoCache = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r = 0.04): THREE.BufferGeometry => {
  const key = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${r}`;
  let g = geoCache.get(key);
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
    geoCache.set(key, g);
  }
  return g;
};

const matCache = new Map<string, THREE.MeshStandardMaterial>();
const mat = (color: string, rough = 0.8, metal = 0): THREE.MeshStandardMaterial => {
  const key = `${color}|${rough}|${metal}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
    matCache.set(key, m);
  }
  return m;
};

/** Kotak bulat yang duduk di lantai dengan alas pada y0. */
const B: React.FC<{ s: V3; at: V3; c: string; r?: number; rough?: number; metal?: number; shadow?: boolean }> = ({
  s,
  at,
  c,
  r = 0.03,
  rough = 0.8,
  metal = 0,
  shadow = true,
}) => <mesh geometry={rbox(s[0], s[1], s[2], r)} material={mat(c, rough, metal)} position={at} castShadow={shadow} receiveShadow />;

const Cyl: React.FC<{ r: number; h: number; at: V3; c: string; rough?: number; metal?: number; rot?: V3; r2?: number }> = ({
  r,
  h,
  at,
  c,
  rough = 0.7,
  metal = 0,
  rot = [0, 0, 0],
  r2,
}) => (
  <mesh position={at} rotation={rot} material={mat(c, rough, metal)} castShadow receiveShadow>
    <cylinderGeometry args={[r2 ?? r, r, h, 28]} />
  </mesh>
);

const Ball: React.FC<{ r: number; at: V3; c: string; s?: V3 }> = ({ r, at, c, s = [1, 1, 1] }) => (
  <mesh position={at} scale={s} material={mat(c, 0.9)} castShadow receiveShadow>
    <sphereGeometry args={[r, 24, 16]} />
  </mesh>
);

const Blob: React.FC<{ w: number; d: number; o?: number }> = ({ w, d, o = 0.35 }) => (
  <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={4}>
    <planeGeometry args={[w, d]} />
    <meshBasicMaterial map={blobTex()} color="#000" transparent opacity={o} depthWrite={false} />
  </mesh>
);

const legs = (w: number, d: number, h: number, c: string, inset = 0.05, r = 0.02) =>
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].map(([sx, sz], i) => <Cyl key={i} r={r} h={h} at={[sx * (w / 2 - inset), h / 2, sz * (d / 2 - inset)]} c={c} />);

// ---------- preset ----------

const Sofa: React.FC<{ c?: string }> = ({ c = PAL.fabric }) => (
  <group>
    <Blob w={2.3} d={1.1} />
    <B s={[2.0, 0.22, 0.85]} at={[0, 0.2, 0]} c={c} r={0.05} />
    {[-0.62, 0, 0.62].map((x) => (
      <B key={x} s={[0.6, 0.14, 0.62]} at={[x, 0.38, 0.08]} c={c} r={0.06} />
    ))}
    <B s={[2.0, 0.5, 0.2]} at={[0, 0.55, -0.33]} c={c} r={0.07} />
    {[-1, 1].map((sd) => (
      <B key={sd} s={[0.16, 0.42, 0.85]} at={[sd * 0.92, 0.42, 0]} c={c} r={0.06} />
    ))}
    <B s={[0.36, 0.3, 0.12]} at={[-0.55, 0.6, -0.15]} c={PAL.accentSoft} r={0.05} />
    {legs(1.9, 0.75, 0.09, PAL.woodDark, 0.06, 0.018)}
  </group>
);

const CoffeeTable: React.FC = () => (
  <group>
    <Blob w={1.1} d={0.7} o={0.25} />
    <B s={[0.9, 0.04, 0.5]} at={[0, 0.4, 0]} c={PAL.wood} r={0.015} rough={0.5} />
    {legs(0.9, 0.5, 0.38, PAL.woodDark, 0.06, 0.016)}
    <Cyl r={0.06} h={0.16} at={[0.22, 0.5, 0.02]} c="#E8E2D8" rough={0.3} />
    <Ball r={0.07} at={[0.22, 0.62, 0.02]} c="#8FA57C" />
    <B s={[0.24, 0.03, 0.18]} at={[-0.18, 0.435, 0]} c={PAL.accent} r={0.008} />
  </group>
);

const TvUnit: React.FC = () => (
  <group>
    <Blob w={1.8} d={0.6} o={0.25} />
    <B s={[1.6, 0.42, 0.4]} at={[0, 0.27, 0]} c="#EDEAE4" r={0.02} />
    <B s={[1.6, 0.03, 0.42]} at={[0, 0.495, 0]} c={PAL.wood} r={0.01} rough={0.5} />
    {legs(1.5, 0.35, 0.06, PAL.woodDark, 0.04, 0.015)}
    <B s={[1.15, 0.66, 0.04]} at={[0, 0.98, -0.08]} c="#1E2125" r={0.012} rough={0.25} />
    <B s={[1.1, 0.61, 0.005]} at={[0, 0.98, -0.058]} c="#2C3440" r={0.002} rough={0.15} metal={0.2} />
    <B s={[0.2, 0.15, 0.05]} at={[0, 0.58, -0.08]} c="#1E2125" r={0.01} />
  </group>
);

const Rug: React.FC<{ size?: [number, number] }> = ({ size = [2, 1.4] }) => (
  <group>
    <B s={[size[0], 0.012, size[1]]} at={[0, 0.008, 0]} c={PAL.fabric2} r={0.005} rough={1} shadow={false} />
    <B s={[size[0] - 0.16, 0.014, size[1] - 0.16]} at={[0, 0.009, 0]} c="#E7DFD2" r={0.005} rough={1} shadow={false} />
  </group>
);

const Plant: React.FC = () => (
  <group>
    <Blob w={0.6} d={0.6} o={0.3} />
    <Cyl r={0.16} r2={0.19} h={0.38} at={[0, 0.19, 0]} c="#E6DFD3" rough={0.6} />
    <Ball r={0.2} at={[0, 0.62, 0]} c="#7E9A6C" s={[1, 1.3, 1]} />
    <Ball r={0.15} at={[0.12, 0.85, 0.05]} c="#90AC7C" />
    <Ball r={0.14} at={[-0.1, 0.92, -0.04]} c="#86A273" />
    <Ball r={0.11} at={[0.02, 1.08, 0]} c="#9DB689" />
  </group>
);

const Bed: React.FC<{ w?: number; c?: string }> = ({ w = 1.6, c = PAL.fabric }) => (
  <group>
    <Blob w={w + 0.5} d={2.5} />
    <B s={[w + 0.08, 0.28, 2.05]} at={[0, 0.2, 0]} c={PAL.wood} r={0.03} rough={0.55} />
    <B s={[w, 0.22, 1.98]} at={[0, 0.44, 0]} c="#F6F4EF" r={0.06} />
    <B s={[w + 0.04, 0.08, 1.3]} at={[0, 0.56, 0.36]} c={c} r={0.04} />
    <B s={[w + 0.06, 0.1, 0.32]} at={[0, 0.56, 0.86]} c={PAL.fabric2} r={0.04} />
    {(w > 1.2 ? [-w / 4, w / 4] : [0]).map((x) => (
      <B key={x} s={[w > 1.2 ? w / 2 - 0.12 : w - 0.2, 0.12, 0.38]} at={[x, 0.6, -0.72]} c="#FFFFFF" r={0.06} />
    ))}
    <B s={[w + 0.12, 1.0, 0.08]} at={[0, 0.6, -1.06]} c={PAL.wood} r={0.03} rough={0.5} />
  </group>
);

const Nightstand: React.FC = () => (
  <group>
    <Blob w={0.6} d={0.55} o={0.25} />
    <B s={[0.45, 0.48, 0.4]} at={[0, 0.26, 0]} c="#EFECE6" r={0.02} />
    <B s={[0.38, 0.01, 0.01]} at={[0, 0.36, 0.2]} c={PAL.woodDark} r={0.003} />
    <Cyl r={0.06} r2={0.03} h={0.2} at={[0, 0.6, 0]} c="#D9D3C8" />
    <Cyl r={0.08} r2={0.12} h={0.16} at={[0, 0.76, 0]} c="#FFF4DE" rough={0.9} />
  </group>
);

const Wardrobe: React.FC<{ size?: [number, number] }> = ({ size = [1.2, 0.58] }) => (
  <group>
    <Blob w={size[0] + 0.3} d={size[1] + 0.3} o={0.3} />
    <B s={[size[0], 2.0, size[1]]} at={[0, 1.02, 0]} c="#EDE9E2" r={0.02} />
    <B s={[0.012, 1.9, 0.01]} at={[0, 1.02, size[1] / 2 + 0.002]} c="#C9C3B8" r={0.004} shadow={false} />
    {[-1, 1].map((sd) => (
      <B key={sd} s={[0.02, 0.3, 0.03]} at={[sd * 0.06, 1.05, size[1] / 2 + 0.02]} c={PAL.woodDark} r={0.008} />
    ))}
  </group>
);

const Desk: React.FC = () => (
  <group>
    <Blob w={1.2} d={0.7} o={0.25} />
    <B s={[1.0, 0.04, 0.5]} at={[0, 0.74, 0]} c={PAL.wood} r={0.01} rough={0.5} />
    {legs(1.0, 0.5, 0.72, "#3B3F45", 0.04, 0.015)}
    <B s={[0.32, 0.22, 0.02]} at={[0, 0.88, -0.12]} c="#2B2F35" r={0.008} />
    <B s={[0.42, 0.45, 0.42]} at={[0, 0.45, 0.42]} c={PAL.fabric2} r={0.05} />
  </group>
);

const Kitchen: React.FC<{ size?: [number, number] }> = ({ size = [1.4, 0.6] }) => {
  const [w, d] = size;
  return (
    <group>
      <Blob w={w + 0.2} d={d + 0.3} o={0.3} />
      <B s={[w, 0.82, d]} at={[0, 0.43, 0]} c="#F1EEE8" r={0.015} />
      <B s={[w + 0.02, 0.04, d + 0.03]} at={[0, 0.86, 0.01]} c="#3A3D42" r={0.008} rough={0.35} />
      {/* bak cuci + kran */}
      <B s={[0.44, 0.03, 0.36]} at={[-w / 2 + 0.36, 0.875, 0.04]} c="#C8CCD0" r={0.01} rough={0.2} metal={0.8} />
      <Cyl r={0.015} h={0.26} at={[-w / 2 + 0.36, 1.0, -0.17]} c="#C8CCD0" rough={0.2} metal={0.9} />
      {/* kompor tanam */}
      <B s={[0.56, 0.012, 0.42]} at={[w / 2 - 0.4, 0.885, 0.03]} c="#16181B" r={0.004} rough={0.15} />
      {[
        [-0.13, -0.08],
        [0.13, 0.1],
      ].map(([x, z], i) => (
        <Cyl key={i} r={0.075} h={0.012} at={[w / 2 - 0.4 + x, 0.895, 0.03 + z]} c="#3E4248" rough={0.4} metal={0.6} />
      ))}
      {/* pintu kabinet */}
      {Array.from({ length: Math.max(2, Math.round(w / 0.45)) }, (_, i) => i).map((i, _k, a) => (
        <B key={i} s={[0.008, 0.7, 0.008]} at={[-w / 2 + ((i + 1) * w) / (a.length + 1), 0.42, d / 2 + 0.002]} c="#CFC9BE" r={0.003} shadow={false} />
      ))}
      {/* backsplash dan kabinet atas */}
      <B s={[w, 0.55, 0.02]} at={[0, 1.16, -d / 2 + 0.01]} c="#E4E7E6" r={0.004} shadow={false} />
      <B s={[w, 0.6, 0.34]} at={[0, 1.78, -d / 2 + 0.17]} c={PAL.wood} r={0.015} rough={0.5} />
      <Cyl r={0.05} h={0.02} at={[w / 2 - 0.4, 1.47, -d / 2 + 0.2]} c="#FFF2D6" />
      <Cyl r={0.06} h={0.1} at={[-0.05, 0.93, 0.05]} c={PAL.accent} rough={0.4} />
    </group>
  );
};

const Fridge: React.FC = () => (
  <group>
    <Blob w={0.8} d={0.85} o={0.3} />
    <B s={[0.6, 1.7, 0.62]} at={[0, 0.86, 0]} c="#E9ECEE" r={0.04} rough={0.35} metal={0.1} />
    <B s={[0.58, 0.008, 0.01]} at={[0, 1.18, 0.312]} c="#B9BEC3" r={0.002} shadow={false} />
    <B s={[0.02, 0.3, 0.03]} at={[0.24, 1.42, 0.33]} c="#9AA0A6" r={0.008} metal={0.8} rough={0.3} />
  </group>
);

const Chair: React.FC<{ at: V3; ry: number }> = ({ at, ry }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <B s={[0.42, 0.04, 0.42]} at={[0, 0.45, 0]} c={PAL.wood} r={0.012} rough={0.5} />
    <B s={[0.42, 0.36, 0.03]} at={[0, 0.66, -0.2]} c={PAL.wood} r={0.012} rough={0.5} />
    {legs(0.42, 0.42, 0.44, PAL.woodDark, 0.03, 0.013)}
  </group>
);

const DiningTable: React.FC = () => (
  <group>
    <Blob w={1.3} d={1.4} o={0.25} />
    <B s={[0.8, 0.04, 0.8]} at={[0, 0.74, 0]} c={PAL.wood} r={0.012} rough={0.5} />
    {legs(0.8, 0.8, 0.72, PAL.woodDark, 0.06, 0.02)}
    <Chair at={[0, 0, -0.5]} ry={0} />
    <Chair at={[0, 0, 0.5]} ry={Math.PI} />
    <Cyl r={0.1} r2={0.12} h={0.06} at={[0, 0.79, 0]} c="#F2EEE7" rough={0.3} />
    <Ball r={0.045} at={[0.03, 0.84, 0]} c={PAL.accent} />
    <Ball r={0.045} at={[-0.04, 0.84, 0.03]} c="#E9B44C" />
  </group>
);

const Toilet: React.FC = () => (
  <group>
    <Blob w={0.6} d={0.8} o={0.3} />
    <Cyl r={0.17} r2={0.2} h={0.4} at={[0, 0.2, 0.08]} c="#FFFFFF" rough={0.2} />
    <B s={[0.42, 0.04, 0.48]} at={[0, 0.42, 0.06]} c="#FFFFFF" r={0.02} rough={0.2} />
    <B s={[0.4, 0.38, 0.18]} at={[0, 0.6, -0.22]} c="#FFFFFF" r={0.03} rough={0.2} />
  </group>
);

const Basin: React.FC = () => (
  <group>
    <Blob w={0.7} d={0.6} o={0.3} />
    <B s={[0.55, 0.5, 0.42]} at={[0, 0.55, 0]} c={PAL.wood} r={0.02} rough={0.5} />
    <B s={[0.48, 0.12, 0.38]} at={[0, 0.86, 0.01]} c="#FFFFFF" r={0.04} rough={0.15} />
    <Cyl r={0.012} h={0.18} at={[0, 0.98, -0.15]} c="#C8CCD0" rough={0.2} metal={0.9} />
    <B s={[0.45, 0.6, 0.015]} at={[0, 1.5, -0.2]} c="#D6E2E6" r={0.01} rough={0.05} metal={0.6} />
  </group>
);

const Shower: React.FC = () => (
  <group>
    <B s={[0.9, 0.02, 0.9]} at={[0, 0.012, 0]} c="#DADDDF" r={0.005} rough={0.3} shadow={false} />
    <mesh position={[0, 1.0, 0.45]}>
      <boxGeometry args={[0.9, 1.9, 0.012]} />
      <meshPhysicalMaterial color="#DDEBEF" transparent opacity={0.28} roughness={0.05} depthWrite={false} />
    </mesh>
    <Cyl r={0.012} h={1.0} at={[0.35, 1.6, -0.42]} c="#C8CCD0" rough={0.2} metal={0.9} />
    <Cyl r={0.08} h={0.02} at={[0.35, 2.05, -0.36]} c="#C8CCD0" rough={0.2} metal={0.9} />
  </group>
);

const Car: React.FC<{ c?: string }> = ({ c = "#C9CDD2" }) => (
  <group>
    <Blob w={2.3} d={4.8} o={0.4} />
    <B s={[1.76, 0.6, 4.2]} at={[0, 0.58, 0]} c={c} r={0.18} rough={0.3} metal={0.4} />
    <B s={[1.52, 0.52, 2.2]} at={[0, 1.1, -0.25]} c={c} r={0.2} rough={0.3} metal={0.4} />
    <B s={[1.54, 0.4, 2.0]} at={[0, 1.12, -0.25]} c="#2A3038" r={0.15} rough={0.08} metal={0.3} />
    {[
      [-0.82, 1.35],
      [0.82, 1.35],
      [-0.82, -1.35],
      [0.82, -1.35],
    ].map(([x, z], i) => (
      <Cyl key={i} r={0.32} h={0.22} at={[x, 0.32, z]} rot={[0, 0, Math.PI / 2]} c="#1E2024" rough={0.8} />
    ))}
    {[-0.6, 0.6].map((x) => (
      <B key={x} s={[0.32, 0.1, 0.04]} at={[x, 0.68, 2.1]} c="#F6F2E6" r={0.03} rough={0.1} />
    ))}
  </group>
);

const Tree: React.FC = () => (
  <group>
    <Blob w={1.8} d={1.8} o={0.3} />
    <Cyl r={0.06} r2={0.05} h={1.4} at={[0, 0.7, 0]} c="#8A7560" />
    <Ball r={0.62} at={[0, 1.8, 0]} c="#9FB98B" s={[1, 0.9, 1]} />
    <Ball r={0.45} at={[0.38, 1.55, 0.1]} c="#92AE7E" />
    <Ball r={0.42} at={[-0.35, 1.62, -0.12]} c="#A8C294" />
  </group>
);

const PRESET: Record<Furniture["type"], React.FC<{ f: Furniture }>> = {
  sofa: ({ f }) => <Sofa c={f.color} />,
  mejaTamu: () => <CoffeeTable />,
  rakTv: () => <TvUnit />,
  karpet: ({ f }) => <Rug size={f.size as [number, number] | undefined} />,
  tanaman: () => <Plant />,
  kasur: ({ f }) => <Bed c={f.color} />,
  kasurSingle: ({ f }) => <Bed w={1.0} c={f.color ?? "#C9B79C"} />,
  nakas: () => <Nightstand />,
  lemari: ({ f }) => <Wardrobe size={f.size as [number, number] | undefined} />,
  meja: () => <Desk />,
  dapur: ({ f }) => <Kitchen size={f.size as [number, number] | undefined} />,
  kulkas: () => <Fridge />,
  mejaMakan: () => <DiningTable />,
  kloset: () => <Toilet />,
  wastafel: () => <Basin />,
  shower: () => <Shower />,
  mobil: ({ f }) => <Car c={f.color} />,
  pohon: () => <Tree />,
};

const backOut = Easing.out(Easing.back(1.6));

/** Satu perabot di posisi denah. `k` 0..1 = muncul. */
export const Piece: React.FC<{ f: Furniture; k: number }> = ({ f, k }) => {
  const C = PRESET[f.type];
  const rot = useMemo(() => ((f.rot ?? 0) * Math.PI) / 180, [f.rot]);
  if (k <= 0) return null;
  const e = backOut(Math.min(1, k));
  const s = 0.55 + 0.45 * e;
  const lift = (1 - Math.min(1, k * 1.2)) * 0.9;
  return (
    <group position={[f.at[0], lift, f.at[1]]} rotation={[0, rot, 0]} scale={[s, s, s]}>
      <C f={f} />
    </group>
  );
};
