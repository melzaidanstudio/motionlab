/**
 * Mainan kayu: roda dan as, balok angka beroda, bebek pasak (peg doll), Mama Bebek di gerobak walnut,
 * tali penarik, serta pemandangan meja (pohon, rumah, menara cincin, balok lepas, manik confetti).
 *
 * Aturan bentuk: semua sudut bulat (tidak ada sisi datar tajam seperti low-poly), kayu berserat terlihat,
 * bagian bercat mengilap dan terkelupas di tepi, roda selalu menyentuh meja, pasak as kelihatan.
 * Arah depan lokal setiap mainan = +z.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { V3 } from "./motion";
import type { WoodKit } from "./wood";

// ---------- geometri bersama (dibuat sekali) ----------
const geoCache = new Map<string, THREE.BufferGeometry>();
const geo = (key: string, make: () => THREE.BufferGeometry) => {
  let g = geoCache.get(key);
  if (!g) {
    g = make();
    geoCache.set(key, g);
  }
  return g;
};
export const roundedBox = (w: number, h: number, d: number, r: number) => geo(`rb${w}-${h}-${d}-${r}`, () => new RoundedBoxGeometry(w, h, d, 5, r));
const sphere = (r: number) => geo(`s${r}`, () => new THREE.SphereGeometry(r, 40, 28));
const cyl = (r1: number, r2: number, h: number, seg = 36) => geo(`c${r1}-${r2}-${h}-${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg));
const torus = (r: number, t: number) => geo(`t${r}-${t}`, () => new THREE.TorusGeometry(r, t, 18, 48));
const wheelGeo = (r: number, w: number) =>
  geo(`w${r}-${w}`, () => {
    const g = new THREE.CylinderGeometry(r, r, w, 44, 1);
    g.rotateZ(Math.PI / 2);
    return g;
  });
/** Badan pasak: alas lebar, pinggang, bahu membulat (satu lathe halus). */
const pegBody = geo("peg", () => {
  const pts = [
    [0, 0],
    [0.15, 0],
    [0.168, 0.012],
    [0.176, 0.05],
    [0.172, 0.13],
    [0.158, 0.2],
    [0.13, 0.26],
    [0.095, 0.3],
    [0.05, 0.318],
    [0, 0.322],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 48, -Math.PI, Math.PI * 2);
});

const Mesh: React.FC<{
  g: THREE.BufferGeometry;
  m: THREE.Material | THREE.Material[];
  p?: V3;
  r?: V3;
  s?: V3 | number;
}> = ({ g, m, p, r, s }) => (
  <mesh geometry={g} material={m} position={p} rotation={r} scale={s} castShadow receiveShadow />
);

// ---------- roda dan as ----------
export const Wheel: React.FC<{ kit: WoodKit; p: V3; r: number; w: number; spin: number; side: 1 | -1; pin: string; walnut?: boolean }> = ({
  kit,
  p,
  r,
  w,
  spin,
  side,
  pin,
  walnut,
}) => {
  const side3 = walnut ? kit.walnut : kit.beech;
  const end = walnut ? kit.endWalnut : kit.endBeech;
  return (
    <group position={p}>
      <group rotation={[spin, 0, 0]}>
        <Mesh g={wheelGeo(r, w)} m={[side3, end, end]} />
        {/* tepi dibulatkan */}
        <Mesh g={torus(r - 0.012, 0.014)} m={side3} p={[(side * w) / 2 - side * 0.006, 0, 0]} r={[0, Math.PI / 2, 0]} />
        {/* dua titik cat di muka roda supaya putaran terlihat */}
        {[1, -1].map((u) => (
          <Mesh key={u} g={sphere(r * 0.13)} m={kit.gloss(pin)} p={[(side * w) / 2, u * r * 0.62, 0]} s={[0.25, 1, 1]} />
        ))}
      </group>
      {/* kepala pasak as (tidak ikut berputar, dicat) */}
      <Mesh g={sphere(r * 0.26)} m={kit.gloss(pin)} p={[(side * w) / 2 + side * 0.01, 0, 0]} s={[0.55, 1, 1]} />
    </group>
  );
};

// ---------- bebek pasak ----------
export type DuckPose = {
  beak: number; // 0 tertutup .. 1 terbuka (kwek)
  blink: number; // 0 terbuka .. 1 tertutup
  headYaw: number;
  headPitch: number;
  headRoll: number;
  wing: number; // 0 rapat .. 1 mengepak
  lean: number; // condong maju/mundur (rad)
  wobble: number; // goyang kiri-kanan (rad)
};
export const restPose: DuckPose = { beak: 0, blink: 0, headYaw: 0, headPitch: 0, headRoll: 0, wing: 0, lean: 0, wobble: 0 };

const Eye: React.FC<{ kit: WoodKit; side: 1 | -1; r: number; blink: number }> = ({ kit, side, r, blink }) => {
  const az = 0.62 * side;
  const el = 0.2;
  const n: V3 = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
  const rot: V3 = [-el, az, 0];
  const s = 1 - 0.92 * blink;
  return (
    <group position={[n[0] * r * 0.94, n[1] * r * 0.94, n[2] * r * 0.94]} rotation={rot}>
      <Mesh g={sphere(r * 0.2)} m={kit.gloss("#1c120c")} s={[1, s * 1.15, 0.42]} />
      {blink < 0.5 ? <Mesh g={sphere(r * 0.06)} m={kit.gloss("#ffffff")} p={[r * 0.06, r * 0.07, r * 0.07]} /> : null}
    </group>
  );
};

/**
 * Bebek pasak. Tinggi badan 0.32, kepala sampai ~0.57 (kali `size`).
 * `scarf` = warna syal; `bonnet` = topi kain bercat (Mama).
 */
export const PegDuck: React.FC<{
  kit: WoodKit;
  pose: DuckPose;
  body: string;
  wingColor: string;
  scarf: string;
  size?: number;
  bonnet?: string;
}> = ({ kit, pose, body, wingColor, scarf, size = 1, bonnet }) => {
  const hr = 0.152;
  const bodyMat = kit.paintBody(body, 0.1);
  const headMat = kit.paint(body);
  const orange = kit.gloss("#ff8a1c");
  return (
    <group scale={size} rotation={[pose.lean, 0, pose.wobble]}>
      <Mesh g={pegBody} m={bodyMat} />
      {/* sayap: berengsel di bahu */}
      {([1, -1] as const).map((sd) => (
        <group key={sd} position={[sd * 0.15, 0.22, -0.01]} rotation={[0, 0, sd * (0.12 + pose.wing * 1.0)]}>
          <Mesh g={sphere(0.1)} m={kit.paint(wingColor)} p={[sd * 0.012, -0.075, 0]} s={[0.42, 0.95, 1.3]} />
        </group>
      ))}
      {/* ekor */}
      <Mesh g={cyl(0.0, 0.055, 0.11, 20)} m={headMat} p={[0, 0.25, -0.15]} r={[-1.0, 0, 0]} />
      {/* syal */}
      <Mesh g={torus(0.098, 0.03)} m={kit.paint(scarf)} p={[0, 0.3, 0]} r={[Math.PI / 2, 0, 0]} />
      <Mesh g={sphere(0.04)} m={kit.paint(scarf)} p={[0.07, 0.29, 0.085]} s={[1, 0.8, 0.6]} />
      {/* kepala */}
      <group position={[0, 0.43, 0.01]} rotation={[pose.headPitch, pose.headYaw, pose.headRoll]}>
        <Mesh g={sphere(hr)} m={headMat} />
        <Eye kit={kit} side={1} r={hr} blink={pose.blink} />
        <Eye kit={kit} side={-1} r={hr} blink={pose.blink} />
        {/* pipi dicat */}
        {([1, -1] as const).map((sd) => (
          <Mesh key={sd} g={sphere(0.03)} m={kit.gloss("#ff8f8a")} p={[sd * hr * 0.8, -0.035, hr * 0.56]} r={[0, sd * 0.95, 0]} s={[1, 0.7, 0.25]} />
        ))}
        {/* paruh atas dan bawah */}
        {/* paruh: satu bilah bulat; rahang bawah lebih kecil, terselip di bawah, terbuka saat kwek */}
        <Mesh g={sphere(0.1)} m={orange} p={[0, -0.015, hr * 0.95]} s={[0.7, 0.36, 0.8]} r={[0.12, 0, 0]} />
        {pose.beak > 0.1 ? <Mesh g={sphere(0.05)} m={kit.gloss("#9e2a22")} p={[0, -0.045, hr * 0.92]} s={[0.8, 0.45, 0.7]} /> : null}
        <group position={[0, -0.04, hr * 0.78]} rotation={[pose.beak * 0.5, 0, 0]}>
          <Mesh g={sphere(0.08)} m={kit.gloss("#f07414")} p={[0, 0, 0.05]} s={[0.6, 0.2, 0.68]} />
        </group>
        {bonnet ? (
          <>
            <Mesh g={sphere(hr * 1.06)} m={kit.paint(bonnet)} p={[0, 0.018, -0.02]} s={[1, 0.82, 1]} r={[-0.5, 0, 0]} />
            <Mesh g={sphere(0.045)} m={kit.paint(bonnet)} p={[hr * 0.75, 0.0, -0.05]} s={[0.6, 1, 1.4]} />
          </>
        ) : null}
      </group>
    </group>
  );
};

// ---------- kereta balok angka ----------
export const BLOCK = 0.6;
export const CAR_LEN = BLOCK;
const WR = 0.15;

/** Balok angka beroda dengan anak bebek di atasnya. Posisi = titik tengah di lantai. */
export const NumberCar: React.FC<{
  kit: WoodKit;
  n: number;
  pos: V3;
  yaw: number;
  dist: number; // jarak tempuh untuk putaran roda
  bounce: number; // skala squash balok (1 = normal)
  rock: number; // goyang badan kereta (rad)
  lift: number; // loncatan kecil kereta
  duckY: number; // loncatan anak bebek di atas balok
  pose: DuckPose;
  scarf: string;
}> = ({ kit, n, pos, yaw, dist, bounce, rock, lift, duckY, pose, scarf }) => {
  const spin = dist / WR;
  const half = BLOCK / 2 + 0.035;
  const pins = scarf;
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      {/* roda menempel lantai; hanya badan yang meloncat */}
      {([1, -1] as const).map((sd) =>
        ([0.19, -0.19] as const).map((z) => (
          <Wheel key={`${sd}${z}`} kit={kit} p={[sd * half, WR + lift * 0.4, z]} r={WR} w={0.06} spin={spin} side={sd} pin={pins} walnut />
        )),
      )}
      {/* as */}
      {[0.19, -0.19].map((z) => (
        <Mesh key={z} g={cyl(0.022, 0.022, BLOCK + 0.1)} m={kit.walnut} p={[0, WR + lift * 0.4, z]} r={[0, 0, Math.PI / 2]} />
      ))}
      <group position={[0, lift, 0]} rotation={[0, 0, rock]}>
        <group position={[0, 0.06, 0]} scale={[1 + (1 - bounce) * 0.6, bounce, 1 + (1 - bounce) * 0.6]}>
          <Mesh g={roundedBox(BLOCK, BLOCK, BLOCK, 0.075)} m={kit.numberFaces[n - 1]} p={[0, BLOCK / 2, 0]} />
          {/* pasak penghubung depan dan belakang */}
          <Mesh g={cyl(0.03, 0.03, 0.09, 16)} m={kit.walnut} p={[0, 0.16, BLOCK / 2 + 0.03]} r={[Math.PI / 2, 0, 0]} />
          <Mesh g={cyl(0.03, 0.03, 0.09, 16)} m={kit.walnut} p={[0, 0.16, -BLOCK / 2 - 0.03]} r={[Math.PI / 2, 0, 0]} />
          <group position={[0, BLOCK + duckY, 0]}>
            <PegDuck kit={kit} pose={pose} body="#ffd23c" wingColor="#f6b51f" scarf={scarf} />
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------- Mama Bebek di gerobak walnut ----------
export const MAMA_LEN = 1.0;
const MR = 0.19;
export const MamaCart: React.FC<{
  kit: WoodKit;
  pos: V3;
  yaw: number;
  dist: number;
  rock: number;
  lift: number;
  duckY: number;
  pose: DuckPose;
}> = ({ kit, pos, yaw, dist, rock, lift, duckY, pose }) => {
  const spin = dist / MR;
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      {([1, -1] as const).map((sd) =>
        ([0.3, -0.3] as const).map((z) => (
          <Wheel key={`${sd}${z}`} kit={kit} p={[sd * 0.45, MR + lift * 0.4, z]} r={MR} w={0.07} spin={spin} side={sd} pin="#e2453a" />
        )),
      )}
      {[0.3, -0.3].map((z) => (
        <Mesh key={z} g={cyl(0.026, 0.026, 0.98)} m={kit.walnut} p={[0, MR + lift * 0.4, z]} r={[0, 0, Math.PI / 2]} />
      ))}
      <group position={[0, lift, 0]} rotation={[0, 0, rock]}>
        <Mesh g={roundedBox(0.78, 0.14, MAMA_LEN, 0.06)} m={kit.walnut} p={[0, 0.25, 0]} />
        <Mesh g={cyl(0.03, 0.03, 0.09, 16)} m={kit.walnut} p={[0, 0.25, -MAMA_LEN / 2 - 0.03]} r={[Math.PI / 2, 0, 0]} />
        <group position={[0, 0.32 + duckY, 0.02]}>
          <PegDuck kit={kit} pose={pose} body="#fbf5ea" wingColor="#efe4d2" scarf="#2f84d4" size={1.9} bonnet="#e2453a" />
        </group>
      </group>
    </group>
  );
};

// ---------- tali penarik merah ----------
export const Rope: React.FC<{ kit: WoodKit; a: V3; b: V3; sag?: number }> = ({ kit, a, b, sag = 0.06 }) => {
  const g = useMemo(() => {
    const mid = new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), mid, new THREE.Vector3(...b));
    return new THREE.TubeGeometry(curve, 16, 0.016, 8, false);
  }, [a[0], a[1], a[2], b[0], b[1], b[2], sag]);
  return <mesh geometry={g} material={kit.gloss("#d8342c")} castShadow />;
};

// ---------- pemandangan meja ----------
export const ToyTree: React.FC<{ kit: WoodKit; p: V3; s?: number; color?: string; cone?: boolean; sway?: number }> = ({
  kit,
  p,
  s = 1,
  color = "#55b06a",
  cone,
  sway = 0,
}) => (
  <group position={p} scale={s} rotation={[0, 0, sway]}>
    <Mesh g={roundedBox(0.5, 0.08, 0.5, 0.035)} m={kit.beech} p={[0, 0.04, 0]} />
    <Mesh g={cyl(0.07, 0.08, 0.6)} m={kit.walnut} p={[0, 0.38, 0]} />
    {cone ? (
      <Mesh g={geo("cone", () => new THREE.ConeGeometry(0.36, 0.9, 40))} m={kit.paint(color)} p={[0, 1.05, 0]} />
    ) : (
      <Mesh g={sphere(0.4)} m={kit.paint(color)} p={[0, 0.98, 0]} />
    )}
  </group>
);

export const ToyHouse: React.FC<{ kit: WoodKit; p: V3; yaw?: number; s?: number }> = ({ kit, p, yaw = 0, s = 1 }) => (
  <group position={p} rotation={[0, yaw, 0]} scale={s}>
    <Mesh g={roundedBox(1.1, 0.9, 0.9, 0.06)} m={kit.beechPale} p={[0, 0.45, 0]} />
    <Mesh
      g={geo("roof", () => {
        const g = new THREE.CylinderGeometry(0.62, 0.62, 1.2, 3, 1);
        g.rotateZ(Math.PI / 2);
        g.rotateX(-Math.PI / 2);
        return g;
      })}
      m={kit.paint("#e2453a")}
      p={[0, 1.2, 0]}
      s={[1, 1, 1.05]}
    />
    <Mesh g={roundedBox(0.26, 0.42, 0.04, 0.02)} m={kit.paint("#2f84d4")} p={[-0.2, 0.25, 0.46]} />
    <Mesh g={roundedBox(0.26, 0.24, 0.04, 0.02)} m={kit.paint("#ffd23c")} p={[0.24, 0.52, 0.46]} />
  </group>
);

export const RingTower: React.FC<{ kit: WoodKit; p: V3; s?: number }> = ({ kit, p, s = 1 }) => {
  const cols = ["#e2453a", "#f2961c", "#ffd23c", "#3aa65a", "#2f84d4"];
  return (
    <group position={p} scale={s}>
      <Mesh g={roundedBox(0.8, 0.1, 0.8, 0.045)} m={kit.walnut} p={[0, 0.05, 0]} />
      <Mesh g={cyl(0.07, 0.07, 1.1)} m={kit.beech} p={[0, 0.6, 0]} />
      <Mesh g={sphere(0.1)} m={kit.beech} p={[0, 1.15, 0]} />
      {cols.map((c, i) => (
        <Mesh key={c} g={torus(0.34 - i * 0.05, 0.095 - i * 0.008)} m={kit.paint(c)} p={[0, 0.2 + i * 0.17, 0]} r={[Math.PI / 2, 0, 0]} />
      ))}
    </group>
  );
};

/** Balok polos atau bercat, untuk tumpukan latar. */
export const PlainBlock: React.FC<{ kit: WoodKit; p: V3; s?: number; yaw?: number; color?: string; walnut?: boolean }> = ({
  kit,
  p,
  s = 0.45,
  yaw = 0,
  color,
  walnut,
}) => (
  <Mesh
    g={roundedBox(s, s, s, s * 0.12)}
    m={color ? kit.paint(color) : walnut ? kit.walnut : kit.beech}
    p={[p[0], p[1] + s / 2, p[2]]}
    r={[0, yaw, 0]}
  />
);

/** Manik kayu bercat (confetti mainan). */
export const Bead: React.FC<{ kit: WoodKit; p: V3; color: string; spin: number; cube?: boolean }> = ({ kit, p, color, spin, cube }) => (
  <group position={p} rotation={[spin, spin * 0.7, 0]}>
    {cube ? (
      <Mesh g={roundedBox(0.11, 0.11, 0.11, 0.025)} m={kit.paint(color)} />
    ) : (
      <Mesh g={torus(0.05, 0.035)} m={kit.gloss(color)} />
    )}
  </group>
);
