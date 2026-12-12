/**
 * Water: air yang terlihat dalam potongan. Volume air = daerah di atas profil tanah dan di bawah
 * `level`, dari z belakang sampai muka depan. Muka depan diberi tekstur irisan air (gradasi,
 * lumpur melayang) dan garis permukaan yang beriak; permukaan atas beriak mengikuti frame.
 *
 * Naikkan `level` dari waktu ke waktu untuk banjir. `mud` 0..1 mengubah warna dari sungai
 * kehijauan ke air banjir coklat keruh.
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { World } from "./GroundBlock";
import { PAL } from "./palette";
import { terrainAt } from "./textures";

/** Rantai dasar air (kiri -> kanan) di mana tanah < level, termasuk titik potong. */
const waterSection = (world: World, level: number, frame: number, wavy: number): [number, number][] | null => {
  const xs = new Set<number>([world.x0, world.x1]);
  for (const p of world.profile) if (p[0] > world.x0 && p[0] < world.x1) xs.add(p[0]);
  const sorted = [...xs].sort((a, b) => a - b);
  // tambah titik potong dengan level
  const all: number[] = [];
  for (let i = 0; i < sorted.length; i++) {
    all.push(sorted[i]);
    if (i < sorted.length - 1) {
      const a = sorted[i];
      const b = sorted[i + 1];
      const ya = terrainAt(world.profile, a) - level;
      const yb = terrainAt(world.profile, b) - level;
      if (ya * yb < 0) all.push(a + ((b - a) * ya) / (ya - yb));
    }
  }
  const wet = all.filter((x) => terrainAt(world.profile, x) <= level + 1e-4);
  if (wet.length < 2) return null;
  const xl = wet[0];
  const xr = wet[wet.length - 1];
  const pts: [number, number][] = [];
  // permukaan beriak (kiri -> kanan)
  const n = 60;
  for (let i = 0; i <= n; i++) {
    const x = xl + ((xr - xl) * i) / n;
    const edge = i === 0 || i === n ? 0 : 1;
    pts.push([x, level + edge * wavy * (Math.sin(x * 3.2 - frame * 0.18) * 0.6 + Math.sin(x * 7.1 + frame * 0.11) * 0.4)]);
  }
  // dasar (kanan -> kiri)
  for (let i = wet.length - 1; i >= 0; i--) pts.push([wet[i], Math.min(level, terrainAt(world.profile, wet[i]))]);
  return pts;
};

const sectionTex = (() => {
  const cache = new Map<string, THREE.Texture>();
  return (key: string, top: string, bot: string) => {
    const hit = cache.get(key);
    if (hit) return hit;
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, top);
    gr.addColorStop(1, bot);
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 512);
    // lumpur melayang dan gelembung
    for (let i = 0; i < 900; i++) {
      g.fillStyle = random(`wq${key}${i}`) < 0.7 ? "rgba(60,40,20,0.25)" : "rgba(255,255,240,0.25)";
      const r = 0.8 + random(`wr${key}${i}`) * 2.2;
      g.fillRect(random(`wx${key}${i}`) * 512, random(`wy${key}${i}`) * 512, r, r);
    }
    // garis arus halus
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = "rgba(255,255,255,0.08)";
      g.lineWidth = 2;
      const y = random(`wl${key}${i}`) * 512;
      const x = random(`wm${key}${i}`) * 512;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 40, y - 6, x + 90, y);
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    cache.set(key, t);
    return t;
  };
})();

export const Water: React.FC<{
  world: World;
  level: number;
  frame: number;
  /** 0 = sungai jernih kehijauan, 1 = banjir coklat keruh */
  mud?: number;
  /** tinggi riak permukaan (m) */
  ripple?: number;
}> = ({ world, level, frame, mud = 0, ripple = 0.025 }) => {
  const color = useMemo(() => new THREE.Color(), []);
  color.set(PAL.river).lerp(new THREE.Color(PAL.flood), mud);
  const pts = waterSection(world, level, frame, ripple);
  const depthZ = world.z1 - world.zBack;
  const geo = useMemo(() => {
    if (!pts) return null;
    const s = new THREE.Shape();
    pts.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
    s.closePath();
    const g = new THREE.ShapeGeometry(s);
    // UV: 1 tekstur = 1.5 m, mengalir pelan ke kanan
    const pos = g.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = pos.getX(i) / 1.5 - frame * 0.004;
      uv[i * 2 + 1] = (pos.getY(i) - level) / 1.5;
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world, level, frame, ripple]);
  const surfGeo = useMemo(() => {
    if (!pts) return null;
    const xl = pts[0][0];
    const xr = pts[60][0];
    const g = new THREE.PlaneGeometry(xr - xl, depthZ, 48, 24);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + (xl + xr) / 2;
      const y = p.getY(i);
      p.setZ(i, ripple * (Math.sin(x * 3.2 - frame * 0.18) * 0.6 + Math.sin(x * 7.1 + y * 2.3 + frame * 0.11) * 0.4));
    }
    g.computeVertexNormals();
    return { g, cx: (xl + xr) / 2 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world, level, frame, ripple]);
  if (!pts || !geo || !surfGeo) return null;
  const top = `#${color.clone().offsetHSL(0, 0.02, 0.1).getHexString()}`;
  const bot = `#${color.clone().offsetHSL(0, -0.05, -0.16).getHexString()}`;
  const tex = sectionTex(mud > 0.5 ? "banjir" : "sungai", top, bot);
  return (
    <group>
      {/* muka irisan air */}
      <mesh geometry={geo} position={[0, 0, world.z1 + 0.012]} renderOrder={2}>
        <meshStandardMaterial map={tex} transparent opacity={0.62} roughness={0.3} depthWrite={false} />
      </mesh>
      {/* buih tipis di garis permukaan muka depan */}
      {pts.slice(0, 61).map(([x, y], i) =>
        i % 2 === 0 && i < 60 ? (
          <mesh key={i} position={[(x + pts[i + 1][0]) / 2, y - 0.005, world.z1 + 0.016]}>
            <planeGeometry args={[Math.abs(pts[i + 1][0] - x) * 2.05, 0.03]} />
            <meshBasicMaterial color={PAL.foam} transparent opacity={0.85} />
          </mesh>
        ) : null,
      )}
      {/* permukaan atas */}
      <mesh geometry={surfGeo.g} rotation={[-Math.PI / 2, 0, 0]} position={[surfGeo.cx, level, world.z1 - depthZ / 2]} receiveShadow renderOrder={1}>
        <meshStandardMaterial color={color} transparent opacity={0.88} roughness={0.12} metalness={0.15} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** Riak cincin kecil di permukaan (tetes hujan). */
export const RainRings: React.FC<{ world: World; level: number; frame: number; xMin: number; amount: number }> = ({ world, level, frame, xMin, amount }) => {
  if (amount < 0.02) return null;
  const n = Math.round(26 * amount);
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => {
        const period = 18 + Math.floor(random(`rp${i}`) * 10);
        const t = ((frame + random(`ro${i}`) * period) % period) / period;
        const cycle = Math.floor((frame + random(`ro${i}`) * period) / period);
        const x = xMin + random(`rx${i}-${cycle}`) * (world.x1 - xMin);
        const z = world.z1 - 0.2 - random(`rz${i}-${cycle}`) * 6;
        return (
          <mesh key={i} position={[x, level + 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.03 + t * 0.22, 0.05 + t * 0.24, 20]} />
            <meshBasicMaterial color="#EDEFEA" transparent opacity={(1 - t) * 0.6} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
