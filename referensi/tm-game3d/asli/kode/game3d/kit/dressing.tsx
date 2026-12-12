/**
 * Isi tambahan tempat + bayangan kontak:
 * - `ContactShadow`: lingkaran gelap lembut di lantai di bawah tokoh/benda (AO kontak), memudar saat benda terangkat.
 * - `WallAO`: pita gelap di kaki dinding.
 * - `GangDressing`: jendela, AC, poster, pipa, pot di dinding samping kuning; jemuran baju berayun, motor kedua,
 *   pintu dan papan nama di tembok seberang (kedalaman berlapis untuk shot dari balik bahu).
 */
import React from "react";
import * as THREE from "three";
import { paintACUnit, paintAOStrip, paintBlob, paintFabricSwatch, paintPlanks, paintPoster, paintSign, toTex } from "./paint";
import { Motor } from "./places";
import type { V3 } from "./motion";

const cache = new Map<string, THREE.Material>();
const M = (k: string, make: () => THREE.Material) => {
  let m = cache.get(k);
  if (!m) {
    m = make();
    cache.set(k, m);
  }
  return m;
};
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
const decal = (map: THREE.Texture, opacity = 1) =>
  new THREE.MeshBasicMaterial({ map, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: "#000000" });

/** Bayangan kontak di lantai (y = tinggi lantai). lift = jarak benda dari lantai (memudarkan). */
const blobTex: { t?: THREE.Texture } = {};
export const ContactShadow: React.FC<{ p: V3; r: number; lift?: number; stretch?: number; yaw?: number }> = ({ p, r, lift = 0, stretch = 1, yaw = 0 }) => {
  blobTex.t = blobTex.t ?? toTex(paintBlob());
  const k = Math.max(0, 1 - lift / 0.8);
  if (k <= 0.02) return null;
  const s = 1 + lift * 0.4;
  return (
    <mesh position={[p[0], p[1] + 0.004, p[2]]} rotation={[-Math.PI / 2, 0, yaw]} scale={[r * s, r * stretch * s, 1]}>
      <planeGeometry args={[2, 2]} />
      <meshBasicMaterial map={blobTex.t} transparent opacity={0.7 * k} depthWrite={false} polygonOffset polygonOffsetFactor={-4} />
    </mesh>
  );
};

/** Pita AO di lantai sepanjang kaki dinding: dari a ke b (titik di lantai), lebar w ke arah `side` (normal dinding). */
export const WallAO: React.FC<{ a: V3; b: V3; w?: number }> = ({ a, b, w = 0.35 }) => {
  const m = M("aostrip", () => decal(toTex(paintAOStrip()), 0.8));
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const ang = Math.atan2(b[2] - a[2], b[0] - a[0]);
  // pita di sisi kanan arah a->b (gelap menempel dinding)
  const nx = Math.sin(ang);
  const nz = -Math.cos(ang);
  return (
    <mesh position={[(a[0] + b[0]) / 2 - (nx * w) / 2, a[1] + 0.003, (a[2] + b[2]) / 2 - (nz * w) / 2]} rotation={[-Math.PI / 2, 0, -ang]} material={m}>
      <planeGeometry args={[len, w]} />
    </mesh>
  );
};

/** Baju di jemuran (bidang kain berayun). */
const Cloth: React.FC<{ p: V3; w: number; h: number; fab: Parameters<typeof paintFabricSwatch>[0]; sway: number; id: string; yaw: number }> = ({ p, w, h, fab, sway, id, yaw }) => {
  const m = M("cloth" + id, () => std({ map: toTex(paintFabricSwatch(fab, id)), side: THREE.DoubleSide }));
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <mesh position={[0, -h / 2, 0]} rotation={[sway, 0, 0]} material={m} castShadow>
        <planeGeometry args={[w, h, 2, 2]} />
      </mesh>
    </group>
  );
};

export const GangDressing: React.FC<{ f: number }> = ({ f }) => {
  const frame = M("dframe", () => std({ color: "#f1ede2" }));
  const glass = M("dglass", () => std({ color: "#2e3d42", roughness: 0.2, metalness: 0.3 }));
  const ac = M("dac", () => std({ map: toTex(paintACUnit()), roughness: 0.6 }));
  const acSide = M("dacs", () => std({ color: "#cfd0cb", roughness: 0.6 }));
  const pipe = M("dpipe", () => std({ color: "#8f9592", roughness: 0.5 }));
  const pipeOrange = M("dpipeo", () => std({ color: "#c86a2a", roughness: 0.6 }));
  const poster1 = M("dposter1", () => std({ map: toTex(paintPoster("LES", "MATEMATIKA", "#f0e6c8", "#1f4f9a")), transparent: true, alphaTest: 0.3 }));
  const poster2 = M("dposter2", () => std({ map: toTex(paintPoster("DIKONTRAK", "KAMAR KOS", "#e9d5d0", "#a3221d")), transparent: true, alphaTest: 0.3 }));
  const pot = M("dpot", () => std({ color: "#a84f2b" }));
  const leaf = M("dleaf", () => std({ color: "#4d8a3a", roughness: 0.8 }));
  const rope = M("drope", () => std({ color: "#3a3a3a" }));
  const door = M("ddoor", () => std({ map: toTex(paintPlanks("pintu2", "#2f6f8f", 6, 256, 512)) }));
  const door2 = M("ddoor2", () => std({ map: toTex(paintPlanks("pintu3", "#7a3d2a", 6, 256, 512)) }));
  const gate = M("dgate", () => std({ color: "#2e6b45", roughness: 0.5, metalness: 0.4 }));
  const sign1 = M("dsign1", () => std({ map: toTex(paintSign([{ text: "TAMBAL BAN", size: 130, color: "#1c1c1c" }], "#f2c230")) }));
  const sign2 = M("dsign2", () => std({ map: toTex(paintSign([{ text: "JUAL PULSA", size: 120, color: "#ffffff" }, { text: "& TOKEN", size: 70, color: "#ffe14a" }], "#c62b26")) }));
  const sway = (k: number) => Math.sin(f * 0.07 + k) * 0.12;
  return (
    <group>
      {/* dinding samping kuning (muka -x di x=1.51): jendela, AC, poster, pipa, pot */}
      <group position={[1.505, 0, -2.0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[1.45, 1.6, 0.02]} material={frame}>
          <boxGeometry args={[0.75, 0.9, 0.04]} />
        </mesh>
        <mesh position={[1.45, 1.6, 0.04]} material={glass}>
          <boxGeometry args={[0.64, 0.79, 0.02]} />
        </mesh>
        {[-0.2, 0, 0.2].map((x) => (
          <mesh key={x} position={[1.45 + x, 1.6, 0.06]} material={frame}>
            <boxGeometry args={[0.02, 0.8, 0.02]} />
          </mesh>
        ))}
        <mesh position={[1.45, 1.12, 0.06]} material={frame}>
          <boxGeometry args={[0.85, 0.05, 0.1]} />
        </mesh>
        {/* unit AC di atas, dengan pipa tembaga */}
        <group position={[0.55, 2.35, 0.17]}>
          <mesh material={acSide} castShadow>
            <boxGeometry args={[0.7, 0.5, 0.26]} />
          </mesh>
          <mesh position={[0, 0, 0.131]} material={ac}>
            <planeGeometry args={[0.7, 0.5]} />
          </mesh>
          <mesh position={[0, -0.28, -0.05]} material={pipe}>
            <boxGeometry args={[0.6, 0.03, 0.2]} />
          </mesh>
        </group>
        <mesh position={[0.25, 1.75, 0.04]} material={pipeOrange} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 1.0, 6]} />
        </mesh>
        {/* pipa air PVC vertikal dari atap */}
        <mesh position={[1.92, 1.5, 0.06]} material={pipe} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 3.0, 10]} />
        </mesh>
        <mesh position={[1.92, 0.08, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={pipe}>
          <cylinderGeometry args={[0.04, 0.04, 0.16, 10]} />
        </mesh>
        {/* poster tempel */}
        <mesh position={[0.62, 1.38, 0.012]} rotation={[0, 0, 0.04]} material={poster1}>
          <planeGeometry args={[0.36, 0.5]} />
        </mesh>
        <mesh position={[0.18, 1.2, 0.012]} rotation={[0, 0, -0.06]} material={poster2}>
          <planeGeometry args={[0.3, 0.42]} />
        </mesh>
        {/* pot tanaman */}
        {[0.5, 1.1, 1.7].map((x, i) => (
          <group key={x} position={[x, 0, 0.22]}>
            <mesh position={[0, 0.13, 0]} material={pot} castShadow receiveShadow>
              <cylinderGeometry args={[0.13, 0.09, 0.26, 10]} />
            </mesh>
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k} position={[Math.cos(k * 1.6 + i) * 0.08, 0.36 + (k % 2) * 0.08, Math.sin(k * 1.6 + i) * 0.08]} rotation={[Math.cos(k) * 0.5, k, 0.3]} scale={[1, 0.35, 0.5]} material={leaf} castShadow>
                <sphereGeometry args={[0.15, 6, 4]} />
              </mesh>
            ))}
            <ContactShadow p={[0, 0, 0]} r={0.2} />
          </group>
        ))}
      </group>

      {/* jemuran melintang gang (lapisan depan-tengah untuk shot dari balik bahu) */}
      {[
        { x: 5.2, z0: -1.4, z1: 4.6, y: 2.25 },
        { x: 8.6, z0: -1.0, z1: 4.6, y: 2.4 },
      ].map((l, li) => (
        <group key={li}>
          <mesh position={[l.x, l.y, (l.z0 + l.z1) / 2]} rotation={[Math.PI / 2, 0, 0]} material={rope}>
            <cylinderGeometry args={[0.006, 0.006, l.z1 - l.z0, 4]} />
          </mesh>
          {[0, 1, 2, 3, 4].map((k) => {
            const fabs = [
              { kind: "jersey", base: "#2f6db5" },
              { kind: "plaid", base: "#3a8f4a", stripe: "#1d2a1c", thin: "#e9d9b8" },
              { kind: "jersey", base: "#f2c230" },
              { kind: "batik", base: "#3d2a6a", ink: "#140c24", accent: "#d8b46a" },
              { kind: "jersey", base: "#e8e2d6" },
            ] as const;
            const z = l.z0 + 0.8 + k * 0.95 + li * 0.3;
            return <Cloth key={k} id={`c${li}${k}`} p={[l.x, l.y, z]} w={0.55} h={0.6 + (k % 2) * 0.2} fab={fabs[(k + li) % 5]} sway={sway(k + li * 3)} yaw={Math.PI / 2} />;
          })}
        </group>
      ))}

      {/* motor kedua + pintu, pagar, papan nama di tembok seberang */}
      <Motor p={[6.6, 0, 3.4]} yaw={-1.9} color="#1f4f9a" />
      <ContactShadow p={[6.6, 0, 3.4]} r={0.55} stretch={0.45} yaw={1.9} />
      <mesh position={[4.2, 1.05, 4.58]} material={door}>
        <boxGeometry args={[0.9, 2.1, 0.06]} />
      </mesh>
      <mesh position={[10.2, 1.05, 4.58]} material={door2}>
        <boxGeometry args={[0.9, 2.1, 0.06]} />
      </mesh>
      {[6.0, 6.25, 6.5, 6.75, 7.0, 7.25, 7.5].map((x) => (
        <mesh key={x} position={[x, 0.85, 4.55]} material={gate}>
          <boxGeometry args={[0.04, 1.7, 0.04]} />
        </mesh>
      ))}
      <mesh position={[6.75, 1.7, 4.55]} material={gate}>
        <boxGeometry args={[1.6, 0.06, 0.05]} />
      </mesh>
      <mesh position={[8.2, 1.9, 4.57]} material={sign1}>
        <boxGeometry args={[1.4, 0.38, 0.03]} />
      </mesh>
      <mesh position={[5.5, 2.0, -1.68]} rotation={[0, 0, 0]} material={sign2}>
        <boxGeometry args={[1.2, 0.4, 0.03]} />
      </mesh>

      <ContactShadow p={[3.0, 0, 2.5]} r={0.6} stretch={0.42} yaw={1.15} />
      <ContactShadow p={[-3.7, 0, 1.7]} r={0.75} stretch={0.55} yaw={-0.35} />
      {/* AO di kaki dinding */}
      <WallAO a={[-3.1, 0.04, -2.3]} b={[1.6, 0.04, -2.3]} />
      <WallAO a={[1.52, 0, -1.9]} b={[1.52, 0, -0.1]} />
      <WallAO a={[1.72, 0, -1.7]} b={[6.2, 0, -1.7]} />
      <WallAO a={[12, 0, 4.6]} b={[-6, 0, 4.6]} />
      <WallAO a={[-2.35, 0.04, -1.13]} b={[0.6, 0.04, -1.13]} w={0.25} />
    </group>
  );
};
