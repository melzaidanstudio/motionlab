/**
 * Cerita contoh: "Rumah Panggung Tahan Banjir" (fiktif, 19.5 detik, tanpa suara).
 *
 * Hook: rumah jadi, hujan deras, air banjir naik di bawah lantai (terlihat dalam potongan) -> "banjir?"
 * Lompat ke awal: tanah kosong di tepi sungai. 6 langkah dengan lompatan waktu:
 * gali -> pondasi -> tiang -> lantai -> dinding -> atap. Keluarga datang.
 * Musim hujan: sungai meluap, air menggenang di bawah rumah, keluarga kering di teras -> "aman".
 *
 * Untuk cerita lain: ganti WORLD (profil tanah), SPEC (ukuran rumah), STEPS (kata + waktu),
 * fungsi houseAt / groundAt / waterAt (angka 0..1 dari frame), CAM (kunci kamera), dan cast().
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { ramp } from "../../../core/ease";
import { EMPTY_HOUSE, FULL_HOUSE, House, type HouseSpec, type HouseState, floorTop, postZ } from "../kit/Building";
import { DirtPile, GroundBlock, type GroundState, type Pit, type World } from "../kit/GroundBlock";
import { StepCaption, type Step, TimeJump, Vignette } from "../kit/Overlay";
import { PAL } from "../kit/palette";
import { Barrow, BrickStack, Bucket, Hammer, Ladder, Plank, Post, Shovel } from "../kit/Props";
import { CameraRig, type CamKey, camAt, Kampung, Lights, Rain, Renderer, Sky, type V3 } from "../kit/Scene";
import { RainRings, Water } from "../kit/Water";
import { type Face, type Look, type Pose, dig, hammer, hold, idle, point, pour, walk, wave, Worker } from "../kit/Worker";

export const DURATION = 585;

// ------------------------------------------------------------------ dunia
export const WORLD: World = {
  x0: -14,
  x1: 4.2,
  zBack: -16,
  z1: 2,
  bottom: -3.2,
  profile: [
    [-14, 0],
    [-7.4, 0],
    [-6.8, -0.5],
    [-6.1, -1.2],
    [-5, -1.45],
    [-3.2, -1.4],
    [-2.5, -1.05],
    [-2.0, -0.45],
    [-1.6, 0],
    [4.2, 0],
  ],
};

export const SPEC: HouseSpec = {
  xs: [-0.75, 1.0, 2.75],
  zBackRow: -1.6,
  z1: 2,
  xL: -0.95,
  xR: 2.95,
  wallZFront: 0.75,
  wallZBack: -1.85,
  floorY: 1.95,
  wallH: 2.2,
  roofRise: 1.1,
  umpakTop: 0.35,
  pitDepth: 0.9,
  pitW: 0.8,
  pitDCut: 0.42,
};

const PITS: Pit[] = [
  ...SPEC.xs.map((x, i) => ({ id: `f${i}`, x, z: SPEC.z1, w: SPEC.pitW, d: SPEC.pitDCut, cut: true })),
  ...SPEC.xs.map((x, i) => ({ id: `b${i}`, x, z: SPEC.zBackRow, w: SPEC.pitW, d: SPEC.pitW })),
];

const FT = floorTop(SPEC);

// ------------------------------------------------------------------ waktu
const T = { hook: 0, gali: 48, pondasi: 128, tiang: 200, lantai: 268, dinding: 332, atap: 394, banjir: 460, aman: 540, end: DURATION };

export const STEPS: Step[] = [
  { from: 2, to: T.gali - 4, word: "banjir?", tag: "RUMAH INI TAHAN?", tone: "bahaya" },
  { from: T.gali + 4, to: T.pondasi, word: "gali", step: 1 },
  { from: T.pondasi + 4, to: T.tiang, word: "pondasi", step: 2 },
  { from: T.tiang + 4, to: T.lantai, word: "tiang", step: 3 },
  { from: T.lantai + 4, to: T.dinding, word: "lantai", step: 4 },
  { from: T.dinding + 4, to: T.atap, word: "dinding", step: 5 },
  { from: T.atap + 4, to: T.banjir, word: "atap", step: 6 },
  { from: T.banjir + 4, to: T.aman, word: "banjir", tag: "MUSIM HUJAN", tone: "bahaya" },
  { from: T.aman, to: T.end + 10, word: "aman", tag: "KERING DI ATAS", tone: "aman" },
];

const JUMPS: { at: number; label: string }[] = [
  { at: T.gali, label: "kembali ke awal" },
  { at: T.pondasi, label: "+1 hari" },
  { at: T.tiang, label: "+3 hari" },
  { at: T.lantai, label: "+2 hari" },
  { at: T.dinding, label: "+2 hari" },
  { at: T.atap, label: "+1 hari" },
  { at: T.banjir, label: "beberapa bulan kemudian" },
];

// ------------------------------------------------------------------ keadaan dari frame
const r = ramp;
const inHook = (f: number) => f < T.gali;
const after = (f: number, a: number) => f >= a;

const houseAt = (f: number): HouseState => {
  if (inHook(f) || after(f, T.banjir)) return FULL_HOUSE;
  const st: HouseState = { ...EMPTY_HOUSE, pad: [...EMPTY_HOUSE.pad], ped: [...EMPTY_HOUSE.ped], posts: [...EMPTY_HOUSE.posts] };
  if (after(f, T.pondasi)) {
    const pads = [r(f, 146, 166), r(f, 138, 160), r(f, 152, 172)];
    const peds = [r(f, 168, 192), r(f, 162, 188), r(f, 172, 196)];
    for (let i = 0; i < 3; i++) {
      st.pad[i] = pads[i];
      st.pad[i + 3] = pads[i];
      st.ped[i] = peds[i];
      st.ped[i + 3] = peds[i];
    }
    st.wet = 1;
  }
  if (after(f, T.tiang)) {
    st.wet = 0;
    st.backfill = 1;
    st.posts = [r(f, 222, 248), r(f, 210, 238), r(f, 236, 262), 1, 1, 1];
    st.braces = r(f, 248, 266);
  }
  if (after(f, T.lantai)) {
    st.posts = [1, 1, 1, 1, 1, 1];
    st.braces = 1;
    st.beams = r(f, 270, 290);
    st.planks = r(f, 286, 328);
    st.stairs = r(f, 300, 326);
  }
  if (after(f, T.dinding)) {
    st.beams = 1;
    st.planks = 1;
    st.stairs = 1;
    st.walls = r(f, 338, 374);
    st.sideWalls = r(f, 348, 386);
    st.rail = r(f, 370, 392);
  }
  if (after(f, T.atap)) {
    st.walls = 1;
    st.sideWalls = 1;
    st.rail = 1;
    st.rafters = r(f, 396, 418);
    st.sheets = r(f, 414, 452);
  }
  return st;
};

const groundAt = (f: number): GroundState => {
  const dig: Record<string, number> = {};
  const D = SPEC.pitDepth;
  if (inHook(f) || after(f, T.tiang)) {
    // pondasi sudah tertimbun: lubang depan tetap terlihat dalam potongan, lubang belakang tertutup
    ["f0", "f1", "f2"].forEach((k) => (dig[k] = D));
  } else if (after(f, T.pondasi)) {
    PITS.forEach((p) => (dig[p.id] = D));
  } else {
    dig.f0 = D * r(f, 58, 122);
    dig.f1 = D * r(f, 52, 116);
    dig.f2 = D * r(f, 62, 126);
  }
  let table = -1.65;
  if (inHook(f)) table = 0;
  else if (after(f, T.banjir)) table = interpolate(f, [478, 528], [-1.65, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { dig, waterTable: table, cleared: inHook(f) ? 1 : r(f, T.gali, T.gali + 20) };
};

const waterAt = (f: number) => {
  if (inHook(f)) return { level: interpolate(f, [0, 46], [0.55, 0.95]), mud: 1, ripple: 0.05 };
  if (after(f, T.banjir)) {
    const t = r(f, 474, 538);
    return { level: -0.75 + t * 1.8, mud: r(f, 466, 500), ripple: 0.025 + t * 0.03 };
  }
  return { level: -0.75, mud: 0, ripple: 0.022 };
};

const weatherAt = (f: number) => {
  const storm = inHook(f) ? 1 : after(f, T.banjir) ? r(f, 462, 486) : 0;
  const bolt = (at: number) => interpolate(f, [at, at + 2, at + 5, at + 7, at + 12], [0, 1, 0.2, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flash = bolt(14) + bolt(492);
  const step = [T.gali, T.pondasi, T.tiang, T.lantai, T.dinding, T.atap].filter((a) => f >= a).length;
  return { storm, flash, sunShift: -0.6 + step * 0.2 };
};

// ------------------------------------------------------------------ kamera
/** Kamera selalu dari arah yang sama (3/4 depan-kanan, agak tinggi); hanya jarak dan titik pandang yang berubah. */
const DIR: V3 = [0.45, 0.27, 0.85];
const k = (f: number, look: V3, dist: number, fov = 32): CamKey => ({ f, look, fov, pos: [look[0] + DIR[0] * dist, look[1] + DIR[1] * dist, look[2] + DIR[2] * dist] });

const CAM: CamKey[] = [
  k(0, [0.9, 0.9, 1.0], 15.5),
  k(46, [0.9, 1.0, 0.9], 17),
  // lompat (tertutup kilat) ke tanah kosong
  k(47, [1.0, -0.1, 1.0], 15.5),
  k(126, [1.05, -0.35, 1.3], 13.2),
  k(127, [1.3, -0.3, 1.3], 12.5),
  k(198, [1.3, -0.35, 1.5], 11.2),
  k(199, [0.9, 0.55, 0.7], 15.5),
  k(266, [0.9, 0.65, 0.6], 14.8),
  k(267, [0.9, 1.0, 0.4], 16.5),
  k(330, [0.9, 1.1, 0.4], 15.8),
  k(331, [0.9, 1.35, 0.2], 17.5),
  k(392, [0.9, 1.4, 0.2], 16.8),
  k(393, [1.5, 1.5, -0.2], 19.5),
  k(458, [1.5, 1.5, -0.2], 18.8),
  k(459, [-0.6, 0.6, 0.6], 19.5),
  k(500, [0.0, 0.7, 0.6], 18.5),
  k(560, [0.8, 0.9, 0.6], 16.5),
  k(585, [0.8, 0.9, 0.6], 16.2),
];

// ------------------------------------------------------------------ tokoh
const LOOK_A: Look = { skin: PAL.skin, shirt: PAL.shirtB, pants: PAL.pants, hat: "helm" };
const LOOK_A_HOME: Look = { skin: PAL.skin, shirt: PAL.shirtB, pants: PAL.pants, hat: "none" };
const LOOK_B: Look = { skin: PAL.skin2, shirt: PAL.shirtA, pants: PAL.pants2, hat: "caping" };
const LOOK_C: Look = { skin: PAL.skin3, shirt: PAL.shirtE, pants: PAL.pants, hat: "none", sleeveLong: true };
const LOOK_MOM: Look = { skin: PAL.skin3, shirt: PAL.shirtD, pants: PAL.pants, hijab: PAL.hijab, skirt: "#4A5A7A", sleeveLong: true };
const LOOK_KID: Look = { skin: PAL.skin, shirt: PAL.shirtC, pants: "#3F6FB0", hat: "none", scale: 0.62 };

type Actor = {
  key: string;
  pose: Pose;
  look: Look;
  face: Face;
  pos: V3;
  facing: number;
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  shoulder?: React.ReactNode;
};

const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Gumpalan tanah terlempar dari sekop ke gundukan. */
const Clod: React.FC<{ from: V3; to: V3; t: number }> = ({ from, to, t }) => {
  if (t < 0 || t > 1) return null;
  const p = lerp3(from, to, t);
  p[1] += Math.sin(t * Math.PI) * 0.5;
  return (
    <group position={p}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[i * 0.05 - 0.05, -i * 0.03, i * 0.03]}>
          <sphereGeometry args={[0.05 - i * 0.01, 6, 5]} />
          <meshStandardMaterial color={PAL.backfill} roughness={1} />
        </mesh>
      ))}
    </group>
  );
};

/** Aliran adukan beton dari ember ke lubang. */
const Stream: React.FC<{ a: V3; b: V3; on: number }> = ({ a, b, on }) => {
  if (on < 0.05) return null;
  const len = a[1] - b[1];
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[Math.atan2(b[2] - a[2], len), 0, 0]}>
      <cylinderGeometry args={[0.022 * on, 0.04 * on, len, 8]} />
      <meshStandardMaterial color="#a9a59c" roughness={0.25} />
    </mesh>
  );
};

const cast = (f: number): { actors: Actor[]; extras: React.ReactNode } => {
  const zDig = SPEC.z1 - SPEC.pitDCut - 0.32;
  const actors: Actor[] = [];
  let extras: React.ReactNode = null;

  if (inHook(f) || after(f, T.banjir)) {
    // keluarga di teras
    const zP = SPEC.z1 - 0.5;
    const fb = f - T.banjir;
    const worried = inHook(f) || (fb > 20 && fb < 80);
    const kidPose = worried ? { ...point(f, { ...idle(f, 2), lean: 0.06 }), head: 0.12 } : wave(f, idle(f, 2));
    const momPose = !inHook(f) && fb > 70 ? hold(idle(f, 1)) : { ...idle(f, 1), lArm: [0.5, 0.1, 0.9] as [number, number, number], headTurn: 0.5 };
    actors.push({
      key: "ayah",
      pose: { ...idle(f, 0), head: 0.3, rArm: [0.35, 0.5, 0.4], headTurn: -0.2 },
      look: LOOK_A_HOME,
      face: worried ? "cemas" : "senang",
      pos: [0.05, FT, zP],
      facing: 0.25,
    });
    actors.push({
      key: "ibu",
      pose: momPose,
      look: LOOK_MOM,
      face: worried ? "cemas" : "senang",
      pos: [0.75, FT, zP + 0.05],
      facing: 0.2,
    });
    actors.push({
      key: "anak",
      pose: kidPose,
      look: LOOK_KID,
      face: worried ? "kaget" : "senang",
      pos: [1.25, FT, zP + 0.18],
      facing: -0.1,
    });
    return { actors, extras };
  }

  if (f < T.pondasi) {
    // GALI: tiga orang menggali lubang depan
    const diggers: [string, Look, number, number, number][] = [
      ["a", LOOK_A, 1, 0, 0.1],
      ["b", LOOK_B, 2, 9, -0.25],
      ["c", LOOK_C, 0, 17, 0.25],
    ];
    const clods: React.ReactNode[] = [];
    for (const [key, look, pit, off, facing] of diggers) {
      const x = SPEC.xs[pit];
      const d = dig(f + off, 32);
      actors.push({
        key,
        pose: d.pose,
        look,
        face: "tegang",
        pos: [x + 0.05, 0, zDig],
        facing,
        holdR: <Shovel rot={[0.35, 0, 0.05]} dirt={d.phase > 0.4 && d.phase < 0.85 ? 1 : 0} />,
      });
      clods.push(<Clod key={key} from={[x, 0.7, zDig + 0.7]} to={[x - 0.62, 0.3, zDig - 0.25]} t={d.toss} />);
      clods.push(<DirtPile key={`p${key}`} at={[x - 0.62, 0, zDig - 0.25]} amount={0.25 + 0.75 * (groundAt(f).dig[`f${pit}`] / SPEC.pitDepth)} r={0.55} />);
    }
    extras = (
      <>
        {clods}
        <BrickStack position={[3.7, 0, -0.9]} n={4} />
      </>
    );
    return { actors, extras };
  }

  if (f < T.tiang) {
    // PONDASI: dua orang menuang adukan, satu mengaduk
    const tilt = (a: number, b: number) => r(f, a, a + 8) * (1 - r(f, b - 6, b));
    const tA = tilt(136, 190);
    const tB = tilt(146, 198);
    actors.push({ key: "a", pose: pour(f, tA), look: LOOK_A, face: "tegang", pos: [SPEC.xs[1], 0, zDig + 0.02], facing: 0, holdR: <Bucket tilt={tA} full={1 - r(f, 140, 190) * 0.8} /> });
    actors.push({ key: "b", pose: pour(f, tB), look: LOOK_B, face: "tegang", pos: [SPEC.xs[2], 0, zDig + 0.02], facing: -0.1, holdR: <Bucket tilt={tB} full={1 - r(f, 150, 198) * 0.8} /> });
    const d = dig(f, 30);
    actors.push({ key: "c", pose: d.pose, look: LOOK_C, face: "tenang", pos: [-0.4, 0, -0.2], facing: 0.5, holdR: <Shovel rot={[-0.15, 0, 0.05]} /> });
    extras = (
      <>
        <Stream a={[SPEC.xs[1], 0.42, SPEC.z1 - 0.2]} b={[SPEC.xs[1], -0.7, SPEC.z1 - 0.2]} on={r(f, 140, 146) * (1 - r(f, 186, 190))} />
        <Stream a={[SPEC.xs[2], 0.42, SPEC.z1 - 0.2]} b={[SPEC.xs[2], -0.7, SPEC.z1 - 0.2]} on={r(f, 150, 156) * (1 - r(f, 194, 198))} />
        <mesh position={[-0.35, 0, 0.45]} castShadow>
          <coneGeometry args={[0.5, 0.35, 10]} />
          <meshStandardMaterial color="#8d8a84" roughness={0.5} />
        </mesh>
        <Barrow position={[3.55, 0, 0.1]} rot={-0.4} />
        <BrickStack position={[3.7, 0, -0.9]} n={4} />
      </>
    );
    return { actors, extras };
  }

  if (f < T.lantai) {
    // TIANG: dua orang mendirikan tiang, satu memalu skor
    const tA = houseAtCache(f).posts[1];
    const tB = houseAtCache(f).posts[2];
    const lift = (t: number): Pose => ({
      lean: 0.15 - t * 0.1,
      head: -0.2,
      lArm: [1.3 + t * 1.0, 0.1, 0.3],
      rArm: [1.3 + t * 1.0, -0.05, 0.3],
      lLeg: [0.35, 0.3],
      rLeg: [-0.15, 0.1],
    });
    const zp = postZ(SPEC, 0);
    actors.push({ key: "a", pose: lift(tA), look: LOOK_A, face: "tegang", pos: [SPEC.xs[1] - 0.95 + tA * 0.55, 0, zp - 0.5], facing: Math.PI / 2 - 0.15 });
    // B memikul tiang lalu mendirikannya
    const walkT = r(f, 200, 232);
    if (f < 232) {
      actors.push({
        key: "b",
        pose: { ...walk(f, 0.2), rArm: [2.4, 0.2, 2.2] },
        look: LOOK_B,
        face: "tegang",
        pos: lerp3([4.0, 0, -1.2], [3.1, 0, zp - 0.3], walkT),
        facing: -0.6,
        shoulder: <Post len={1.7} rot={[0, 0, 0]} />,
      });
    } else {
      actors.push({ key: "b", pose: lift(tB), look: LOOK_B, face: "tegang", pos: [SPEC.xs[2] - 0.95 + tB * 0.55, 0, zp - 0.55], facing: Math.PI / 2 - 0.15 });
    }
    const h = hammer(f, 15);
    actors.push({ key: "c", pose: h.pose, look: LOOK_C, face: "tegang", pos: [SPEC.xs[0] + 0.45, 0, zp - 0.75], facing: 0.2, holdR: <Hammer rot={[0.3, 0, 0]} /> });
    extras = <BrickStack position={[3.7, 0, -0.9]} n={3} />;
    return { actors, extras };
  }

  if (f < T.dinding) {
    // LANTAI: A jongkok memaku papan, C mengulurkan papan dari bawah, B memikul papan
    const st = houseAtCache(f);
    const xA = Math.min(SPEC.xR - 0.4, SPEC.xL + st.planks * (SPEC.xR - SPEC.xL) - 0.25);
    const h = hammer(f, 14, true);
    actors.push({ key: "a", pose: h.pose, look: LOOK_A, face: "tegang", pos: [Math.max(SPEC.xL + 0.3, xA), FT, 0.2], facing: 0.15, holdR: <Hammer rot={[0.3, 0, 0]} /> });
    actors.push({
      key: "c",
      pose: { ...idle(f, 3), lArm: [2.9, 0.15, 0.2], rArm: [2.9, 0.15, 0.2], head: -0.4 },
      look: LOOK_C,
      face: "tegang",
      pos: [1.9, 0, 1.25],
      facing: -0.3,
    });
    const bt = r(f, 270, 330);
    actors.push({
      key: "b",
      pose: { ...walk(f, 0.2), rArm: [2.4, 0.2, 2.2] },
      look: LOOK_B,
      face: "tenang",
      pos: lerp3([3.85, 0, -2.6], [3.85, 0, 0.6], bt),
      facing: 0.05,
      shoulder: <Plank len={2.2} w={0.22} rot={[0, 0, 0]} />,
    });
    extras = (
      <>
        {/* papan yang diulurkan C ke atas */}
        <mesh position={[1.9, 2.05, 1.1]} rotation={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[0.22, 0.04, 1.6]} />
          <meshStandardMaterial color="#e1c39a" roughness={0.8} />
        </mesh>
        <BrickStack position={[3.7, 0, -0.9]} n={2} />
      </>
    );
    return { actors, extras };
  }

  if (f < T.atap) {
    // DINDING: A memaku dinding muka, B menahan papan, C memikul anyaman bambu
    const h = hammer(f, 14);
    actors.push({ key: "a", pose: h.pose, look: LOOK_A, face: "tegang", pos: [0.3, FT, 1.35], facing: Math.PI * 0.72, holdR: <Hammer rot={[0.3, 0, 0]} /> });
    actors.push({ key: "b", pose: { ...idle(f, 4), lArm: [1.5, 0.05, 0.3], rArm: [1.5, 0.05, 0.3], lean: 0.05 }, look: LOOK_B, face: "tenang", pos: [1.7, FT, 1.3], facing: Math.PI * 1.25 });
    const ct = r(f, 334, 392);
    actors.push({
      key: "c",
      pose: { ...walk(f, 0.2), lArm: [2.6, 0.3, 0.6], rArm: [2.6, 0.3, 0.6] },
      look: LOOK_C,
      face: "tenang",
      pos: lerp3([3.85, 0, -3.0], [3.85, 0, 0.4], ct),
      facing: 0,
    });
    extras = (
      <mesh position={[3.85, 2.05, -3.0 + 3.4 * ct + 0.05]} castShadow>
        <boxGeometry args={[0.9, 0.04, 1.3]} />
        <meshStandardMaterial color={PAL.bamboo} roughness={0.8} />
      </mesh>
    );
    return { actors, extras };
  }

  // ATAP: A di tangga memaku seng, B di teras menunjuk, C mengulurkan seng; keluarga datang
  const h = hammer(f, 13);
  actors.push({ key: "a", pose: { ...h.pose, lArm: [2.2, 0.1, 0.6] }, look: LOOK_A, face: "tegang", pos: [3.55, 2.35, -1.1], facing: -Math.PI / 2, holdR: <Hammer rot={[0.3, 0, 0]} /> });
  actors.push({ key: "b", pose: point(f, { ...idle(f, 5), head: -0.4 }), look: LOOK_B, face: "senang", pos: [1.5, FT, 1.4], facing: 0.6 });
  const famT = r(f, 424, 452);
  const famPose = famT < 1 ? walk(f, 0.18) : wave(f, idle(f, 1));
  actors.push({ key: "ibu", pose: famPose, look: LOOK_MOM, face: "senang", pos: lerp3([3.85, 0, -3.4], [3.85, 0, 0.75], famT), facing: famT < 1 ? 0 : -0.5 });
  actors.push({
    key: "anak",
    pose: famT < 1 ? walk(f + 5, 0.24) : wave(f + 6, idle(f, 2)),
    look: LOOK_KID,
    face: "senang",
    pos: lerp3([3.85, 0, -2.6], [3.6, 0, 1.45], famT),
    facing: famT < 1 ? 0 : -0.4,
  });
  extras = <Ladder position={[3.75, 0, -1.1]} height={4.4} tilt={0.0} rotY={Math.PI / 2} />;
  return { actors, extras };
};

const houseCache = new Map<number, HouseState>();
const houseAtCache = (f: number) => {
  let h = houseCache.get(f);
  if (!h) {
    h = houseAt(f);
    houseCache.set(f, h);
  }
  return h;
};

// ------------------------------------------------------------------ adegan
export const PotonganScene: React.FC<{ frame: number; width: number; height: number; capScale?: number; showText?: boolean }> = ({
  frame,
  width,
  height,
  capScale = 1,
  showText = true,
}) => {
  const { fps } = useVideoConfig();
  const f = frame;
  const cam = camAt(f, CAM);
  const w = weatherAt(f);
  const water = waterAt(f);
  const ground = groundAt(f);
  const house = houseAtCache(f);
  const { actors, extras } = cast(f);
  const fogCol = `#${new THREE.Color(PAL.skyLow).lerp(new THREE.Color(PAL.stormLow), w.storm).getHexString()}`;
  const rainAmt = w.storm;
  return (
    <AbsoluteFill>
      <Sky storm={w.storm} flash={w.flash} />
      <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true }} shadows>
        <Renderer exposure={1.05} fog={fogCol} fogNear={24} fogFar={52} />
        <CameraRig pos={cam.pos} look={cam.look} fov={cam.fov} frame={f} />
        <Lights w={w} focus={[1, 0.5, 0]} />
        <GroundBlock world={WORLD} pits={PITS} state={ground} />
        <Kampung />
        <House s={SPEC} st={house} />
        <Water world={WORLD} level={water.level} frame={f} mud={water.mud} ripple={water.ripple} />
        <RainRings world={WORLD} level={water.level} frame={f} xMin={-7} amount={rainAmt} />
        {actors.map((a) => (
          <Worker key={a.key} pose={a.pose} look={a.look} face={a.face} position={a.pos} facing={a.facing} holdR={a.holdR} holdL={a.holdL} shoulder={a.shoulder} />
        ))}
        {extras}
      </ThreeCanvas>
      <Rain frame={f} amount={rainAmt} />
      <Vignette dark={0.2 + w.storm * 0.06} />
      {showText ? (
        <>
          <StepCaption frame={f} fps={fps} steps={STEPS} scale={capScale} />
          {JUMPS.map((j) => (
            <TimeJump key={j.at} frame={f} at={j.at} label={j.label} scale={capScale} />
          ))}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

export const RumahPanggung: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return <PotonganScene frame={frame} width={width} height={height} />;
};

export const RumahPanggungSampul: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      <PotonganScene frame={555} width={width} height={height} showText={false} />
      <StepCaption frame={10} fps={30} steps={[{ from: 0, to: 99, word: "tahan banjir?", tag: "DARI NOL SAMPAI HUJAN", tone: "aman" }]} y={1010} />
    </AbsoluteFill>
  );
};
