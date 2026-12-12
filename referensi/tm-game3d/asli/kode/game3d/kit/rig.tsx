/**
 * Rig manusia 3D gaya game konsol lama: badan, kepala, lengan, kaki dari LatheGeometry bersegmen sedikit
 * (siluet bersisi halus), tekstur dicat tangan (kanvas), wajah dicat per ekspresi.
 *
 * Hierarki (semua sendi = group, dirotasi dari Pose):
 *   akar (posisi, yaw) -> panggul -> pinggang (condong/putar) -> dada -> leher -> kepala
 *                                                      -> bahu L/R -> siku -> pergelangan -> telapak + 4 jari (2 ruas) + jempol
 *                       -> pinggul L/R -> lutut -> pergelangan kaki -> sepatu/sandal
 *
 * Konvensi pose (sama untuk kiri dan kanan, tanda dibalik otomatis):
 *   lengan: raise = angkat ke samping (+ keluar), fwd = ayun ke depan (- maju), twist = putar sumbu lengan,
 *           elbow = tekuk siku (+), hand = bentuk tangan.
 *   kaki:   swing = ayun paha (- maju), spread = buka ke samping (+ keluar), knee = tekuk lutut (+).
 * Tinggi akar dihitung otomatis supaya telapak kaki menapak di `ground` (atau duduk di `sit`).
 * Benda di tangan (gelas, kerupuk) diberi orientasi dunia sendiri (`upright`) sehingga tetap tegak walau lengan berputar.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { paintFabricSwatch, paintHead, paintHips, paintLimb, paintSinglet, paintSkinTorso, paintTorso, toTex, type Expr, type Fabric, type HeadSpec, type ShirtSpec, type SkinTone } from "./paint";
import type { V3 } from "./motion";

// ---------------------------------------------------------------- spesifikasi tokoh
export type CharSpec = {
  id: string;
  head: HeadSpec;
  shirt: ShirtSpec;
  sleeve: number; // 0 = tanpa lengan baju, 0.5 = lengan pendek (setengah lengan atas)
  pants: Fabric;
  shorts?: boolean; // celana pendek (lutut terbuka)
  shoe: "sneaker" | "sandal";
  shoeColor: string;
  chest: number; // lebar dada (1 = biasa)
  vshape: number; // dada lebar pinggang ramping (0..0.4)
  arm: number; // tebal lengan (1 = biasa)
  bicep: number; // besar bisep (1 = biasa, 1.6 = binaragawan)
  belly: number; // perut (1 = biasa)
  height: number; // skala keseluruhan
  peci?: boolean;
};

export type HandShape = "rileks" | "kepal" | "genggam" | "buka" | "tunjuk" | "jempol";
export type ArmPose = { raise: number; fwd: number; twist: number; elbow: number; wrist?: number; wristSide?: number; hand: HandShape };
export type LegPose = { swing: number; spread: number; knee: number; ankle?: number };
export type Pose = {
  pos: V3; // x, tambahan tinggi (lompat), z
  yaw: number;
  lean: number; // condong ke depan (+)
  twist: number; // putar pinggang
  side: number; // miring ke samping
  hipTilt?: number;
  headPitch: number; // + menunduk
  headYaw: number;
  headRoll: number;
  armL: ArmPose;
  armR: ArmPose;
  legL: LegPose;
  legR: LegPose;
  expr: Expr;
  blink: boolean;
  sit?: number; // tinggi dudukan; kalau ada, tokoh duduk di sana
  breath: number; // 0..1 siklus napas
  flex?: number; // 0..1 otot dikencangkan (bisep menggembung)
  ground?: number; // tinggi lantai (default 0)
  bodyShake?: number; // getar seluruh badan
};

export const ARM_DOWN: ArmPose = { raise: 0.1, fwd: 0, twist: 0, elbow: 0.15, hand: "rileks" };
export const LEG_STAND: LegPose = { swing: 0, spread: 0.04, knee: 0 };
export const basePose = (pos: V3, yaw: number): Pose => ({
  pos,
  yaw,
  lean: 0,
  twist: 0,
  side: 0,
  headPitch: 0,
  headYaw: 0,
  headRoll: 0,
  armL: ARM_DOWN,
  armR: ARM_DOWN,
  legL: LEG_STAND,
  legR: LEG_STAND,
  expr: "netral",
  blink: false,
  breath: 0,
});

/** Campur dua pose (angka saja; ekspresi & bentuk tangan ikut b bila t > 0.5). */
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const L = (x: number, y: number) => x + (y - x) * t;
  const arm = (p: ArmPose, q: ArmPose): ArmPose => ({
    raise: L(p.raise, q.raise),
    fwd: L(p.fwd, q.fwd),
    twist: L(p.twist, q.twist),
    elbow: L(p.elbow, q.elbow),
    wrist: L(p.wrist ?? 0, q.wrist ?? 0),
    wristSide: L(p.wristSide ?? 0, q.wristSide ?? 0),
    hand: t > 0.5 ? q.hand : p.hand,
  });
  const leg = (p: LegPose, q: LegPose): LegPose => ({
    swing: L(p.swing, q.swing),
    spread: L(p.spread, q.spread),
    knee: L(p.knee, q.knee),
    // pergelangan kaki: kosong = telapak otomatis rata dengan lantai
    ankle: p.ankle === undefined && q.ankle === undefined ? undefined : L(p.ankle ?? -(p.swing + p.knee), q.ankle ?? -(q.swing + q.knee)),
  });
  return {
    ...(t > 0.5 ? b : a),
    pos: [L(a.pos[0], b.pos[0]), L(a.pos[1], b.pos[1]), L(a.pos[2], b.pos[2])],
    yaw: L(a.yaw, b.yaw),
    lean: L(a.lean, b.lean),
    twist: L(a.twist, b.twist),
    side: L(a.side, b.side),
    hipTilt: L(a.hipTilt ?? 0, b.hipTilt ?? 0),
    headPitch: L(a.headPitch, b.headPitch),
    headYaw: L(a.headYaw, b.headYaw),
    headRoll: L(a.headRoll, b.headRoll),
    armL: arm(a.armL, b.armL),
    armR: arm(a.armR, b.armR),
    legL: leg(a.legL, b.legL),
    legR: leg(a.legR, b.legR),
    flex: L(a.flex ?? 0, b.flex ?? 0),
    breath: L(a.breath, b.breath),
    bodyShake: L(a.bodyShake ?? 0, b.bodyShake ?? 0),
    sit: a.sit !== undefined && b.sit !== undefined ? L(a.sit, b.sit) : t > 0.5 ? b.sit : a.sit,
  };
};

// ---------------------------------------------------------------- ukuran dasar (meter, sebelum skala tinggi)
export const DIM = {
  thigh: 0.44,
  shin: 0.42,
  ankle: 0.078,
  hipX: 0.088,
  hipY: -0.04,
  waist: 0.06,
  shoulderY: 0.42,
  neck: 0.5,
  upper: 0.29,
  fore: 0.245,
  seatDrop: 0.105, // dari pusat panggul ke dudukan saat duduk
};

// ---------------------------------------------------------------- geometri (dibuat sekali per bentuk)
const geoCache = new Map<string, THREE.BufferGeometry>();
const lathe = (key: string, pts: [number, number][], seg = 12) => {
  const hit = geoCache.get(key);
  if (hit) return hit;
  const g = new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(r, y)),
    seg,
    Math.PI,
    Math.PI * 2,
  );
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    lo = Math.min(lo, pos.getY(i));
    hi = Math.max(hi, pos.getY(i));
  }
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) - lo) / (hi - lo));
  uv.needsUpdate = true;
  geoCache.set(key, g);
  return g;
};
const HEAD_PTS: [number, number][] = [
  [0, 0],
  [0.036, 0.004],
  [0.062, 0.02],
  [0.078, 0.048],
  [0.083, 0.08],
  [0.089, 0.115],
  [0.091, 0.15],
  [0.088, 0.185],
  [0.078, 0.215],
  [0.058, 0.238],
  [0.03, 0.25],
  [0, 0.254],
];

const torsoPts = (vshape: number, belly: number): [number, number][] =>
  (
    [
      [0, -0.07],
      [0.15, -0.06],
      [0.148, 0.05],
      [0.152 * belly, 0.15],
      [0.163, 0.26],
      [0.175, 0.35],
      [0.17, 0.415],
      [0.14, 0.465],
      [0.085, 0.5],
      [0.05, 0.512],
      [0, 0.516],
    ] as [number, number][]
  ).map(([r, y]) => [r * (1 + vshape * (Math.min(1, Math.max(0, y / 0.38)) - 0.55)), y]);

const PELVIS_PTS: [number, number][] = [
  [0, -0.115],
  [0.09, -0.105],
  [0.142, -0.07],
  [0.155, 0.0],
  [0.15, 0.06],
  [0.146, 0.1],
  [0, 0.105],
];

const upperPts = (b: number): [number, number][] => [
  [0, 0.04],
  [0.045, 0.026],
  [0.058, -0.02],
  [0.05 + 0.012 * b, -0.1],
  [0.046 + 0.006 * b, -0.17],
  [0.044, -0.24],
  [0.04, -0.285],
  [0, -0.305],
];
const FORE_PTS: [number, number][] = [
  [0, 0.022],
  [0.042, 0.006],
  [0.047, -0.05],
  [0.04, -0.15],
  [0.03, -0.235],
  [0, -0.25],
];
const THIGH_PTS: [number, number][] = [
  [0, 0.05],
  [0.068, 0.025],
  [0.078, -0.06],
  [0.072, -0.2],
  [0.058, -0.38],
  [0.05, -0.44],
  [0, -0.46],
];
const SHIN_PTS: [number, number][] = [
  [0, 0.035],
  [0.05, 0.012],
  [0.054, -0.08],
  [0.043, -0.24],
  [0.033, -0.37],
  [0.03, -0.42],
  [0, -0.435],
];

// ---------------------------------------------------------------- bahan (cache per tokoh)
type CharMats = {
  head: (e: Expr, blink: boolean) => THREE.Material;
  torso: THREE.Material;
  hips: THREE.Material;
  upper: THREE.Material;
  fore: THREE.Material;
  thigh: THREE.Material;
  shin: THREE.Material;
  skin: THREE.Material;
  hair: THREE.Material;
  shoe: THREE.Material;
  sole: THREE.Material;
  peci: THREE.Material;
  accent: THREE.Material;
  lace: THREE.Material;
  collar: THREE.Material;
  shirtFab: THREE.Material;
  pantsFab: THREE.Material;
  singlet: THREE.Material | null;
  shoulder: THREE.Material;
  knee: THREE.Material;
};
const matCache = new Map<string, CharMats>();
const std = (map?: THREE.Texture, color = "#ffffff", rough = 0.85) => new THREE.MeshStandardMaterial({ map, color, roughness: rough, metalness: 0 });

export const charMats = (c: CharSpec): CharMats => {
  const hit = matCache.get(c.id);
  if (hit) return hit;
  const sk: SkinTone = c.head.skin;
  const heads = new Map<string, THREE.Material>();
  const legCover = c.shorts ? 0.62 : 1;
  const skinMat = std(undefined, new THREE.Color(sk.base).lerp(new THREE.Color(sk.shade), 0.12).getStyle(), 0.75);
  const shirtFab = std(toTex(paintFabricSwatch(c.shirt.fabric, c.id + "sf")));
  const pantsFab = std(toTex(paintFabricSwatch(c.pants, c.id + "pf")));
  shirtFab.side = THREE.DoubleSide;
  pantsFab.side = THREE.DoubleSide;
  const m: CharMats = {
    head: (e, b) => {
      const k = `${e}-${b}`;
      let h = heads.get(k);
      if (!h) {
        h = std(toTex(paintHead(c.head, e, b)), "#ffffff", 0.75);
        heads.set(k, h);
      }
      return h;
    },
    torso: std(toTex(c.shirt.style === "singlet" ? paintSkinTorso(sk, c.id + "t") : paintTorso(c.shirt, sk, c.id + "t"))),
    hips: std(toTex(paintHips(c.pants, c.id + "h"))),
    upper: std(toTex(paintLimb(sk, c.sleeve > 0 ? c.shirt.fabric : null, c.sleeve, c.id + "u"))),
    fore: std(toTex(paintLimb(sk, null, 0, c.id + "f"))),
    thigh: std(toTex(paintLimb(sk, c.pants, legCover, c.id + "th", c.shorts))),
    shin: std(toTex(paintLimb(sk, c.shorts ? null : c.pants, c.shorts ? 0 : 1, c.id + "sh", false))),
    skin: skinMat,
    hair: std(undefined, c.head.hair, 0.6),
    shoe: std(undefined, c.shoeColor, 0.7),
    sole: std(undefined, c.shoe === "sneaker" ? "#efece4" : "#3b3b3b", 0.9),
    peci: std(undefined, "#1d1b1e", 0.95),
    accent: std(undefined, "#b8322a", 0.6),
    lace: std(undefined, "#f7f4ec", 0.8),
    collar: std(undefined, "#2a2522", 0.9),
    shirtFab: shirtFab,
    pantsFab: pantsFab,
    singlet:
      c.shirt.style === "singlet"
        ? new THREE.MeshStandardMaterial({ map: toTex(paintSinglet(c.shirt, c.id + "s")), roughness: 0.85, alphaTest: 0.5, side: THREE.DoubleSide })
        : null,
    shoulder: c.sleeve > 0 ? shirtFab : skinMat,
    knee: c.shorts ? skinMat : pantsFab,
  };
  matCache.set(c.id, m);
  return m;
};

/** Panggil sekali saat font siap supaya semua ekspresi sudah dilukis sebelum render. */
export const warmChar = (c: CharSpec, exprs: Expr[]) => {
  const m = charMats(c);
  for (const e of exprs) {
    m.head(e, false);
    m.head(e, true);
  }
};

// ---------------------------------------------------------------- tangan
// tekuk per ruas jari [pangkal, tengah, ujung]; jempol: x (ke depan/atas), z (ke telapak), tekuk ujung
type HandDef = { f: [number, number, number]; index?: [number, number, number]; spread: number; tx: number; tz: number; tb: number };
const HAND: Record<HandShape, HandDef> = {
  rileks: { f: [0.35, 0.45, 0.3], spread: 0.03, tx: -0.35, tz: 0.35, tb: 0.25 },
  kepal: { f: [1.45, 1.75, 1.1], spread: 0, tx: -0.85, tz: 1.05, tb: 0.65 },
  genggam: { f: [0.95, 0.95, 0.6], spread: 0, tx: -0.7, tz: 0.85, tb: 0.4 },
  buka: { f: [0.06, 0.08, 0.05], spread: 0.1, tx: -0.75, tz: 0.25, tb: 0.05 },
  tunjuk: { f: [1.45, 1.75, 1.1], index: [0.08, 0.1, 0.05], spread: 0, tx: -0.85, tz: 1.0, tb: 0.6 },
  jempol: { f: [1.45, 1.75, 1.1], spread: 0, tx: -1.55, tz: 0.05, tb: 0 },
};

/** Ruas jari meruncing: silinder dari jari-jari r1 (pangkal, y=0) ke r2 (ujung, y=-len). */
const segCache = new Map<string, THREE.BufferGeometry>();
const taper = (r1: number, r2: number, len: number) => {
  const k = `${r1}-${r2}-${len}`;
  let g = segCache.get(k);
  if (!g) {
    g = new THREE.CylinderGeometry(r1, r2, len, 7, 1);
    g.translate(0, -len / 2, 0);
    segCache.set(k, g);
  }
  return g;
};
const ballCache = new Map<number, THREE.BufferGeometry>();
const ball = (r: number) => {
  let g = ballCache.get(r);
  if (!g) {
    g = new THREE.SphereGeometry(r, 8, 6);
    ballCache.set(r, g);
  }
  return g;
};
const UNIT = new THREE.SphereGeometry(1, 12, 9);
/** Lingkar ujung kain (manset lengan, ujung celana, kerah): tabung pendek terbuka, dua sisi. */
const hemCache = new Map<string, THREE.BufferGeometry>();
const hem = (rTop: number, rBot: number, h: number) => {
  const k = `${rTop}-${rBot}-${h}`;
  let g = hemCache.get(k);
  if (!g) {
    g = new THREE.CylinderGeometry(rTop, rBot, h, 12, 1, true);
    hemCache.set(k, g);
  }
  return g;
};

/** Satu jari 3 ruas dengan buku-buku (bola sendi) dan ujung bulat. */
const Finger: React.FC<{ side: 1 | -1; k: number; curl: [number, number, number]; spread: number; mat: THREE.Material; p: V3 }> = ({ side, k, curl, spread, mat, p }) => {
  const r = [0.0098, 0.0089, 0.008, 0.0067];
  const L = [0.03 * k, 0.02 * k, 0.016 * k];
  return (
    <group position={p} rotation={[spread, 0, -side * curl[0]]}>
      <mesh geometry={ball(0.0108)} material={mat} castShadow />
      <mesh geometry={taper(r[0], r[1], L[0])} material={mat} castShadow />
      <group position={[0, -L[0], 0]} rotation={[0, 0, -side * curl[1]]}>
        <mesh geometry={ball(r[1] * 1.04)} material={mat} castShadow />
        <mesh geometry={taper(r[1], r[2], L[1])} material={mat} castShadow />
        <group position={[0, -L[1], 0]} rotation={[0, 0, -side * curl[2]]}>
          <mesh geometry={ball(r[2])} material={mat} />
          <mesh geometry={taper(r[2], r[3], L[2])} material={mat} castShadow />
          <mesh geometry={ball(r[3])} position={[0, -L[2], 0]} material={mat} />
        </group>
      </group>
    </group>
  );
};

/**
 * Tangan: telapak membulat (elipsoid) + gundukan jempol, 4 jari meruncing 3 ruas, jempol 2 ruas.
 * Telapak menghadap ke dalam (-side x), jempol di depan (+z). Kepal = jari terlipat masuk ke telapak.
 */
const Hand: React.FC<{ side: 1 | -1; shape: HandShape; mats: CharMats; s: number; children?: React.ReactNode }> = ({ side, shape, mats, s, children }) => {
  const h = HAND[shape];
  const m = mats.skin;
  // [z, y pangkal, panjang relatif]: telunjuk (dekat jempol) .. kelingking
  const fingers: [number, number, number][] = [
    [0.026, -0.084, 1.0],
    [0.009, -0.088, 1.08],
    [-0.009, -0.086, 1.0],
    [-0.025, -0.08, 0.8],
  ];
  return (
    <group scale={s}>
      <mesh geometry={UNIT} position={[0, -0.046, 0]} scale={[0.0175, 0.047, 0.04]} material={m} castShadow />
      {/* gundukan pangkal jempol */}
      <mesh geometry={UNIT} position={[-side * 0.007, -0.034, 0.027]} scale={[0.013, 0.026, 0.015]} material={m} castShadow />
      {fingers.map(([z, y, k], i) => (
        <Finger key={i} side={side} k={k} curl={i === 0 && h.index ? h.index : h.f} spread={(i - 1.5) * -h.spread} mat={m} p={[0, y, z]} />
      ))}
      <group position={[-side * 0.004, -0.024, 0.033]} rotation={[h.tx, 0, -side * h.tz]}>
        <mesh geometry={ball(0.0115)} material={m} castShadow />
        <mesh geometry={taper(0.0115, 0.0098, 0.028)} material={m} castShadow />
        <group position={[0, -0.028, 0]} rotation={[0, 0, -side * h.tb]}>
          <mesh geometry={ball(0.0098)} material={m} />
          <mesh geometry={taper(0.0098, 0.0078, 0.022)} material={m} castShadow />
          <mesh geometry={ball(0.0078)} position={[0, -0.022, 0]} material={m} />
        </group>
      </group>
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- sepatu & sandal (bentuk telapak diekstrusi)
const footShape = (sc: number) => {
  const half: [number, number][] = [
    [0, -0.075],
    [0.03, -0.07],
    [0.043, -0.045],
    [0.041, 0.0],
    [0.048, 0.07],
    [0.051, 0.115],
    [0.045, 0.155],
    [0.027, 0.183],
    [0, 0.19],
  ];
  const pts = [...half.map(([x, y]) => new THREE.Vector2(x * sc, y * sc)), ...half.slice(1, -1).reverse().map(([x, y]) => new THREE.Vector2(-x * sc, y * sc))];
  const s = new THREE.Shape();
  s.moveTo(pts[0].x, pts[0].y);
  s.splineThru(pts.slice(1).concat([pts[0]]));
  return s;
};
const footCache = new Map<string, THREE.BufferGeometry>();
/** Telapak diekstrusi ke bawah dari y=0 (setelah diputar): bentuk tumit-bola kaki-jari, tepi dibulatkan. */
const footGeo = (sc: number, depth: number, bevel: number) => {
  const k = `${sc}-${depth}-${bevel}`;
  let g = footCache.get(k);
  if (!g) {
    g = new THREE.ExtrudeGeometry(footShape(sc), { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 6 });
    g.rotateX(Math.PI / 2);
    footCache.set(k, g);
  }
  return g;
};

/** Sepatu kets: sol putih tebal, badan sepatu membulat, ujung karet, tumit berwarna, tali. */
const Sneaker: React.FC<{ m: CharMats }> = ({ m }) => (
  <group position={[0, 0, 0.012]}>
    <mesh geometry={footGeo(1.06, 0.022, 0.004)} position={[0, -0.052, 0]} material={m.sole} castShadow receiveShadow />
    <mesh geometry={footGeo(0.86, 0.026, 0.017)} position={[0, -0.022, 0]} material={m.shoe} castShadow receiveShadow />
    <mesh geometry={UNIT} position={[0, -0.046, 0.15]} scale={[0.046, 0.022, 0.042]} material={m.sole} castShadow />
    <mesh geometry={UNIT} position={[0, -0.03, -0.058]} scale={[0.043, 0.032, 0.026]} material={m.accent} castShadow />
    {[0.035, 0.06, 0.085].map((z) => (
      <mesh key={z} position={[0, -0.002 - (z - 0.035) * 0.25, z]} rotation={[0.25, 0, 0]} material={m.lace}>
        <boxGeometry args={[0.05, 0.005, 0.008]} />
      </mesh>
    ))}
    <mesh geometry={UNIT} position={[0, -0.004, -0.02]} scale={[0.034, 0.008, 0.038]} material={m.collar} />
  </group>
);

/** Sandal jepit: sol tipis, kaki membulat dengan jari, tali V. */
const Sandal: React.FC<{ m: CharMats }> = ({ m }) => (
  <group position={[0, 0, 0.012]}>
    <mesh geometry={footGeo(1.08, 0.014, 0.003)} position={[0, -0.064, 0]} material={m.sole} castShadow receiveShadow />
    <mesh geometry={footGeo(0.86, 0.018, 0.016)} position={[0, -0.032, 0]} material={m.skin} castShadow receiveShadow />
    {[-0.028, -0.011, 0.006, 0.021, 0.033].map((x, i) => (
      <mesh key={i} geometry={ball(i === 0 ? 0.011 : 0.0085)} position={[x, -0.052, 0.168 - Math.abs(x + 0.01) * 0.6]} material={m.skin} castShadow />
    ))}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.022, -0.035, 0.1]} rotation={[0, s * 0.55, 0]} material={m.shoe} castShadow>
        <boxGeometry args={[0.009, 0.008, 0.07]} />
      </mesh>
    ))}
  </group>
);

// ---------------------------------------------------------------- orientasi dunia tangan (untuk benda tegak)
const qe = (x: number, y: number, z: number, order: THREE.EulerOrder = "XYZ") => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, order));

export type Held = {
  node: React.ReactNode; // benda (gelas, kerupuk), titik asal = pusat genggaman
  upright?: boolean; // jaga tetap tegak di dunia
  tilt?: [number, number]; // miring dunia (x, z) saat upright
  offset?: V3; // posisi di koordinat tangan
};

// ---------------------------------------------------------------- tokoh
export const Character: React.FC<{ spec: CharSpec; pose: Pose; holdL?: Held; holdR?: Held; visible?: boolean }> = ({ spec, pose, holdL, holdR, visible = true }) => {
  const m = charMats(spec);
  const S = spec.height;
  const torsoGeo = useMemo(() => lathe(`torso-${spec.vshape}-${spec.belly}`, torsoPts(spec.vshape, spec.belly), 11), [spec.vshape, spec.belly]);
  const upperGeo = useMemo(() => lathe(`upper-${spec.bicep}`, upperPts(spec.bicep), 10), [spec.bicep]);
  const headGeo = lathe("head", HEAD_PTS, 14);
  const pelvisGeo = lathe("pelvis", PELVIS_PTS, 11);
  const foreGeo = lathe("fore", FORE_PTS, 9);
  const thighGeo = lathe("thigh", THIGH_PTS, 10);
  const shinGeo = lathe("shin", SHIN_PTS, 9);

  // tinggi akar: kaki menapak lantai, atau duduk
  const drop = (l: LegPose) =>
    -DIM.hipY +
    DIM.thigh * Math.cos(l.swing) * Math.cos(l.spread) +
    DIM.shin * (Math.cos(l.knee) * Math.cos(l.spread) * Math.cos(l.swing) - Math.sin(l.knee) * Math.sin(l.swing)) +
    DIM.ankle;
  const ground = pose.ground ?? 0;
  const standY = ground + Math.max(drop(pose.legL), drop(pose.legR)) * S;
  const rootY = (pose.sit !== undefined ? pose.sit + DIM.seatDrop * S : standY) + pose.pos[1];
  const shake = pose.bodyShake ?? 0;
  const br = Math.sin(pose.breath * Math.PI * 2);
  const flex = pose.flex ?? 0;

  const spineQ = qe(pose.lean, pose.twist, pose.side, "YXZ");
  const rootQ = qe(0, pose.yaw, 0);

  const arm = (side: 1 | -1, a: ArmPose, held?: Held) => {
    const sx = side;
    const shoulderX = sx * 0.155 * spec.chest;
    // orientasi dunia tangan (untuk benda tegak)
    let heldQ: THREE.Quaternion | null = null;
    if (held?.upright) {
      const hq = rootQ
        .clone()
        .multiply(spineQ)
        .multiply(qe(0, 0, sx * a.raise))
        .multiply(qe(a.fwd, 0, 0))
        .multiply(qe(0, sx * a.twist, 0))
        .multiply(qe(-a.elbow, 0, 0))
        .multiply(qe(a.wrist ?? 0, 0, sx * (a.wristSide ?? 0)));
      const want = qe(held.tilt?.[0] ?? 0, pose.yaw, held.tilt?.[1] ?? 0, "YXZ");
      heldQ = hq.invert().multiply(want);
    }
    const bulge = 1 + flex * 0.35 * (spec.bicep - 0.6);
    return (
      <group position={[shoulderX, DIM.shoulderY, -0.01]}>
        <mesh geometry={ball(0.057)} scale={[spec.arm, 1.02, spec.arm * 0.92]} material={m.shoulder} castShadow />
        <group rotation={[0, 0, sx * a.raise]}>
          <group rotation={[a.fwd, 0, 0]}>
            <group rotation={[0, sx * a.twist, 0]}>
              <mesh geometry={upperGeo} material={m.upper} scale={[spec.arm, 1, spec.arm * 0.95]} castShadow receiveShadow />
              {spec.sleeve > 0 ? <mesh geometry={hem(0.06, 0.066, 0.04)} position={[0, 0.04 - 0.345 * spec.sleeve + 0.015, 0]} scale={[spec.arm, 1, spec.arm]} material={m.shirtFab} castShadow /> : null}
              {/* puncak bisep: menggembung saat otot dikencangkan */}
              {spec.bicep > 1.1 && flex > 0.05 ? (
                <mesh position={[0, -0.125, 0.026 * spec.arm]} scale={[0.85 * spec.arm * flex, 1.5 * flex, 0.75 * spec.arm * bulge * flex]} material={m.skin} castShadow>
                  <sphereGeometry args={[0.032 + 0.01 * flex, 10, 8]} />
                </mesh>
              ) : null}
              <group position={[0, -DIM.upper, 0]} rotation={[-a.elbow, 0, 0]}>
                <mesh geometry={ball(0.04)} scale={[spec.arm, 1, spec.arm]} material={m.skin} castShadow />
                <mesh geometry={foreGeo} material={m.fore} scale={[spec.arm, 1, spec.arm]} castShadow receiveShadow />
                <group position={[0, -DIM.fore + 0.01, 0]} rotation={[a.wrist ?? 0, 0, sx * (a.wristSide ?? 0)]}>
                  <mesh geometry={ball(0.029)} scale={[spec.arm * 0.8, 1, spec.arm]} material={m.skin} />
                  <Hand side={sx} shape={a.hand} mats={m} s={Math.max(1, spec.arm * 0.95)}>
                    {held ? (
                      <group position={held.offset ?? [-sx * 0.048, -0.06, 0.004]} quaternion={heldQ ?? undefined}>
                        {held.node}
                      </group>
                    ) : null}
                  </Hand>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    );
  };

  const leg = (side: 1 | -1, l: LegPose) => {
    const sx = side;
    const ankle = l.ankle ?? -(l.swing + l.knee); // telapak rata dengan lantai
    return (
      <group position={[sx * DIM.hipX, DIM.hipY, 0]} rotation={[l.swing, 0, sx * l.spread]}>
        <mesh geometry={thighGeo} material={m.thigh} scale={[1, 1, 0.95]} castShadow receiveShadow />
        <mesh geometry={ball(0.074)} position={[0, 0.0, 0]} scale={[1, 0.9, 0.95]} material={m.pantsFab} />
        {spec.shorts ? <mesh geometry={hem(0.079, 0.086, 0.04)} position={[0, -0.255, 0]} material={m.pantsFab} castShadow /> : null}
        <group position={[0, -DIM.thigh, 0]} rotation={[l.knee, 0, 0]}>
          <mesh geometry={ball(0.047)} scale={[1, 1, 0.95]} material={m.knee} castShadow />
          <mesh geometry={shinGeo} material={m.shin} castShadow receiveShadow />
          {!spec.shorts ? <mesh geometry={hem(0.05, 0.056, 0.035)} position={[0, -0.385, 0]} material={m.pantsFab} castShadow /> : null}
          <group position={[0, -DIM.shin, 0]} rotation={[ankle, 0, -sx * l.spread]}>
            {spec.shoe === "sneaker" ? <Sneaker m={m} /> : <Sandal m={m} />}
            {spec.shoe === "sandal" ? <mesh geometry={ball(0.031)} material={m.skin} /> : null}
          </group>
        </group>
      </group>
    );
  };

  const ex = shake * Math.sin(pose.breath * 300) * 0.012;
  return (
    <group position={[pose.pos[0] + ex, rootY, pose.pos[2]]} rotation={[0, pose.yaw, 0]} scale={S} visible={visible}>
      {/* panggul + celana */}
      <group rotation={[0, 0, pose.hipTilt ?? 0]}>
        <mesh geometry={pelvisGeo} material={m.hips} scale={[1, 1, 0.74]} castShadow receiveShadow />
        {leg(1, pose.legL)}
        {leg(-1, pose.legR)}
      </group>
      {/* pinggang ke atas */}
      <group position={[0, DIM.waist, 0]} quaternion={spineQ}>
        <mesh geometry={torsoGeo} material={m.torso} scale={[spec.chest, 1 + br * 0.012, 0.64 * (1 + br * 0.03)]} castShadow receiveShadow />
        {m.singlet ? <mesh geometry={torsoGeo} material={m.singlet} scale={[spec.chest * 1.025, 1.004 + br * 0.012, 0.64 * 1.05 * (1 + br * 0.03)]} castShadow /> : null}
        {spec.shirt.style === "kemeja" ? <mesh geometry={hem(0.062, 0.082, 0.045)} position={[0, 0.49, -0.004]} rotation={[-0.12, 0, 0]} scale={[1, 1, 0.82]} material={m.shirtFab} castShadow /> : null}
        {arm(1, pose.armL, holdL)}
        {arm(-1, pose.armR, holdR)}
        <group position={[0, DIM.neck, 0.0]}>
          <mesh position={[0, 0.03, 0.005]} material={m.skin} castShadow>
            <cylinderGeometry args={[0.047, 0.054, 0.09, 9]} />
          </mesh>
          <group position={[0, 0.055, 0.01]} rotation={[pose.headPitch, pose.headYaw, pose.headRoll, "YXZ"]}>
            <group position={[0, -0.045, 0.016]} scale={[1.12, 1.18, 1.16]}>
              <mesh geometry={headGeo} material={m.head(pose.expr, pose.blink)} castShadow receiveShadow />
              {/* hidung bersisi (4 sisi) */}
              <mesh position={[0, 0.088, 0.084]} rotation={[Math.PI / 2 + 0.3, Math.PI / 4, 0]} scale={[1, 1, 0.7]} material={m.skin} castShadow>
                <coneGeometry args={[0.015, 0.032, 4]} />
              </mesh>
              {[1, -1].map((s) => (
                <mesh key={s} position={[s * 0.089, 0.118, -0.004]} scale={[0.45, 1, 0.75]} material={m.skin} castShadow>
                  <sphereGeometry args={[0.026, 8, 6]} />
                </mesh>
              ))}
              {spec.head.hairStyle === "poni" ? (
                <mesh position={[0, 0.133, -0.006]} scale={[1.02, 1.05, 1.04]} material={m.hair} castShadow>
                  <sphereGeometry args={[0.095, 12, 7, 0, Math.PI * 2, 0, 1.35]} />
                </mesh>
              ) : null}
              {spec.head.hairStyle === "klimis" ? (
                <mesh position={[0, 0.14, -0.008]} scale={[1, 0.95, 1.03]} material={m.hair} castShadow>
                  <sphereGeometry args={[0.093, 12, 7, 0, Math.PI * 2, 0, 1.2]} />
                </mesh>
              ) : null}
              {spec.peci ? (
                <mesh position={[0, 0.222, -0.01]} rotation={[-0.08, 0, 0]} scale={[1, 1, 0.95]} material={m.peci} castShadow>
                  <cylinderGeometry args={[0.083, 0.092, 0.075, 14]} />
                </mesh>
              ) : null}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
