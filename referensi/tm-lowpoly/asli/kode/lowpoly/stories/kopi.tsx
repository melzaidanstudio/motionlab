/**
 * Cerita contoh "Perjalanan Biji Kopi" (explainer proses, 19 detik, tanpa suara).
 * Empat pulau diorama melayang menurun zig-zag; kamera meluncur dari pulau ke pulau, lalu mundur
 * memperlihatkan seluruh perjalanan. Hanya memakai kit/.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { ramp } from "../../../core/ease";
import { blink, bump, cycle, kf } from "../kit/anim";
import { CatMesh, catStance, solveCat, type CatPose } from "../kit/Cat";
import { add3, mix3, Seg as SegLite, type V3 } from "../kit/geo";
import { Clouds } from "../kit/Land";
import { PersonMesh, type PersonLook, type PersonPose, restHand, SARI, solvePerson } from "../kit/Person";
import { BASKET_RIM, Basket, Glass, Kettle, kettleGrip, kettleSpout, Steam, Stream } from "../kit/Props";
import { CameraRig, type Cam, camPath, CaptionTrack, CARD, type Cue, FREDOKA, MOODS, mixMood, moodAt, type Mood, Sky, SunRig, TiltShift, toLight, Vignette } from "../kit/Stage";
import {
  COUNTER,
  grinderKnob,
  GRINDER_AT,
  ISLANDS,
  Jemur,
  Kebun,
  PAN_R,
  Sangrai,
  SHRUB1,
  STOOL_AT,
  STOOL_H,
  STOVE,

  Warung,
} from "./kopi-pulau";

export const KOPI_FRAMES = 570;

// ---------------- tokoh ----------------
const TANI: PersonLook = { skin: "#d99a72", hijab: "#f5a8c8", shirt: "#8fd0c4", skirt: "#7f93d1", legs: "#6c5c86", shoe: "#8a5a44", ink: "#3b2a3a", blush: "#f08f98" };
const PAK: PersonLook = { skin: "#c98a63", hair: "#3b2a3a", shirt: "#e98a7b", legs: "#5d6f9e", shoe: "#6e4a3a", ink: "#3b2a3a", blush: "#e9867f", hat: { kind: "caping", color: "#ecd08a", color2: "#d1ab5c" } };
const MAS: PersonLook = { skin: "#d9996f", hair: "#3b2a3a", shirt: "#8fcbe8", legs: "#6c5c86", shoe: "#5b4a5e", ink: "#3b2a3a", blush: "#ee8f8f", hat: { kind: "peci", color: "#3b3a4a" } };

/** Pose berdiri dasar di (x,z) menghadap yaw (0 = ke +z). */
const stand = (x: number, z: number, yaw: number, f: number, extra: Partial<PersonPose> = {}): PersonPose => {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const foot = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c];
  return {
    x,
    z,
    yaw,
    pelvis: 0.885 + 0.008 * Math.sin(f * 0.08),
    lean: 0.05,
    side: 0,
    twist: 0,
    shrug: 0,
    head: [0.1, 0, 0],
    footL: foot(0.12, 0.02),
    footR: foot(-0.12, -0.02),
    handL: null,
    handR: null,
    face: { blink: 0, wide: 0, happy: 0, brow: 0.1, smile: 0.6, open: 0 },
    ...extra,
  };
};
const local = (x: number, z: number, yaw: number, lx: number, y: number, lz: number): V3 => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), y, z - lx * Math.sin(yaw) + lz * Math.cos(yaw)];

// ---------------- pulau 1: memetik ----------------
const P1 = { x: 0.08, z: 0.78, yaw: -0.3 };
const PICK_P = 56; // frame per petikan
const PICK_T0 = -16; // siklus pertama sudah berjalan saat frame 0 (hook: aksi langsung)
const basePicker = stand(P1.x, P1.z, P1.yaw, 0, { lean: 0.14 });
const shR = solvePerson(basePicker, 0).sh.R;
/** Buah merah yang terjangkau tangan kanan, terdekat dulu. */
const PICKS = SHRUB1.cherries
  .map((c, i) => ({ i, c, d: Math.hypot(c.p[0] - shR[0], c.p[1] - shR[1], c.p[2] - shR[2]) }))
  .filter((o) => o.c.ripe && o.c.p[1] > 0.75)
  .sort((a, b) => a.d - b.d)
  .slice(0, 8)
  .map((o) => o.i);
const basketBase: V3 = local(P1.x, P1.z, P1.yaw, 0.33, 0.5, 0.1);
const pickIndex = (f: number) => Math.floor((f - PICK_T0) / PICK_P);
const cherryOf = (n: number) => SHRUB1.cherries[PICKS[((n % PICKS.length) + PICKS.length) % PICKS.length]];
const pickedFn = (f: number) => (i: number) => {
  const n = pickIndex(f);
  const u = cycle(f, PICK_T0, PICK_P);
  for (let k = 0; k <= n; k++) {
    if (PICKS[k % PICKS.length] === i && (k < n || u > 0.42)) return true;
  }
  return false;
};

const pickerAt = (f: number) => {
  const n = pickIndex(f);
  const u = cycle(f, PICK_T0, PICK_P);
  const C = cherryOf(n).p;
  const lean = 0.14 + 0.08 * ramp(u, 0.1, 0.35) * (1 - ramp(u, 0.5, 0.75));
  const p = stand(P1.x, P1.z, P1.yaw, f, {
    lean,
    side: -0.05 * ramp(u, 0.1, 0.35) * (1 - ramp(u, 0.5, 0.75)),
    twist: -0.12 * (1 - ramp(u, 0.5, 0.8)) + 0.05,
  });
  const reach = ramp(u, 0.04, 0.34);
  const back = ramp(u, 0.48, 0.82);
  const tug = bump(u, 0.34, 0.46) * 0.03;
  const over: V3 = add3(basketBase, [0, 0.34, 0]);
  const hold: V3 = add3(C, [0.0, -0.01 - tug, 0]);
  let hR = mix3(over, hold, reach);
  hR = mix3(hR, over, back);
  hR = add3(hR, [0, 0.07 * bump(u, 0.5, 0.82), 0]);
  p.handR = hR;
  p.handL = add3(basketBase, [BASKET_RIM[0] * Math.cos(P1.yaw) * -1 + 0.0, BASKET_RIM[1] + 0.01, BASKET_RIM[0] * Math.sin(P1.yaw)]);
  const lookC = 1 - back * 0.7;
  p.head = [0.25 + 0.15 * back, -0.35 * lookC + 0.15 * back, -0.05];
  p.face = {
    blink: blink(f, [40, 130, 230, 330, 450, 540]),
    wide: 0,
    happy: kf(f, [[0, 0], [60, 0], [72, 0.9], [100, 0.9], [112, 0]]),
    brow: 0.25,
    smile: 0.75,
    open: kf(f, [[60, 0], [72, 0.3], [96, 0.3], [108, 0]]),
    lookX: -0.6 * lookC,
    lookY: -0.3,
  };
  const carry = u > 0.42 && u < 0.84;
  return { pose: p, cherry: carry ? (add3(hR, [0, 0.012, 0.0]) as V3) : null, fill: Math.min(1, 0.4 + n * 0.08) };
};

// ---------------- pulau 2: meratakan jemuran ----------------
const P2 = { x: -0.15, z: -1.12, yaw: 0.3 };
const rakerAt = (f: number) => {
  const s = Math.sin((f / 44) * Math.PI * 2);
  const dir: V3 = [Math.sin(P2.yaw), 0, Math.cos(P2.yaw)];
  const reachD = 1.0 + 0.26 * s;
  const head: V3 = [P2.x + dir[0] * reachD, 0.05, P2.z + dir[2] * reachD];
  const endAim: V3 = [P2.x + dir[0] * 0.18, 1.12, P2.z + dir[2] * 0.18];
  const v: V3 = [endAim[0] - head[0], endAim[1] - head[1], endAim[2] - head[2]];
  const L = Math.hypot(v[0], v[1], v[2]);
  const end: V3 = add3(head, [(v[0] / L) * 1.35, (v[1] / L) * 1.35, (v[2] / L) * 1.35]);
  const at = (t: number): V3 => mix3(head, end, t);
  const p = stand(P2.x, P2.z, P2.yaw, f, {
    pelvis: 0.86 + 0.01 * s,
    lean: 0.18 + 0.08 * s,
    twist: 0.08,
    head: [0.02 - 0.04 * s, 0.1, 0.04],
  });
  p.handR = at(0.68);
  p.handL = at(0.93);
  p.face = {
    blink: blink(f, [180, 236, 300, 420, 520]),
    wide: 0,
    happy: 0.55 + 0.25 * Math.sin(f * 0.05),
    brow: -0.1,
    smile: 0.8,
    open: 0,
    lookY: -0.6,
  };
  return { pose: p, head, end };
};

// ---------------- pulau 3: menyangrai ----------------
const P3 = { x: 0.0, z: -0.3, yaw: 0.12 };
const roasterAt = (f: number) => {
  const stir = f * 0.11;
  const pan: V3 = [STOVE.x, STOVE.top + 0.03, STOVE.z];
  const tip: V3 = [pan[0] + Math.cos(stir) * PAN_R * 0.55, pan[1] - 0.01, pan[2] + Math.sin(stir) * PAN_R * 0.45];
  const aim: V3 = [P3.x - 0.16, 1.18, P3.z + 0.2];
  const v: V3 = [aim[0] - tip[0], aim[1] - tip[1], aim[2] - tip[2]];
  const L = Math.hypot(v[0], v[1], v[2]);
  const end: V3 = add3(tip, [(v[0] / L) * 0.62, (v[1] / L) * 0.62, (v[2] / L) * 0.62]);
  const sniff = ramp(f, 360, 372) * (1 - ramp(f, 400, 412));
  const p = stand(P3.x, P3.z, P3.yaw, f, {
    lean: 0.22 - sniff * 0.12,
    twist: Math.sin(stir) * 0.05,
    head: [0.42 - sniff * 0.35, Math.sin(stir) * 0.08, sniff * 0.1],
    shrug: sniff * 0.3,
  });
  p.handR = mix3(tip, end, 0.92);
  p.handL = [pan[0] + PAN_R + 0.05, pan[1] + 0.0, pan[2]];
  p.face = {
    blink: blink(f, [310, 345, 440, 530]),
    wide: 0,
    happy: Math.max(sniff, 0.15),
    brow: 0.1 + sniff * 0.4,
    smile: 0.5 + sniff * 0.5,
    open: sniff * 0.35,
    lookY: -0.8 * (1 - sniff),
  };
  return { pose: p, tip, end, stir };
};

// ---------------- pulau 4: menggiling dan menyeduh ----------------
const P4 = { x: COUNTER.x + 0.02, z: COUNTER.z - 0.6, yaw: 0.1 };
const GLASS_AT: V3 = [COUNTER.x + 0.48, COUNTER.top, COUNTER.z + 0.06];
const K_REST: V3 = add3(GLASS_AT, [-0.26, 0.072, -0.08]);
const K_LIFT: V3 = add3(GLASS_AT, [-0.21, 0.27, -0.04]);
const K_POUR: V3 = add3(GLASS_AT, [-0.179, 0.21, 0]);
const CRANK0 = 415;
const CRANK1 = 470;
const crankAt = (f: number) => {
  // kecepatan engkol naik-turun lembut: integral dari ramp
  const a = Math.max(0, Math.min(f, CRANK1) - CRANK0);
  return -1.2 - a * 0.22;
};
const POUR0 = 478;
const kettleAt = (f: number) => {
  const c = ([
    [0, K_REST],
    [POUR0, K_REST],
    [POUR0 + 12, K_LIFT],
    [POUR0 + 22, K_POUR],
    [POUR0 + 50, K_POUR],
    [POUR0 + 60, K_LIFT],
    [POUR0 + 74, K_REST],
  ] as [number, V3][]).reduce<V3>((acc, [t, v], i, arr) => {
    if (i === 0) return f <= t ? v : acc;
    const [t0, v0] = arr[i - 1];
    return f > t0 && f <= t ? mix3(v0, v, ramp(f, t0, t)) : f > t ? v : acc;
  }, K_REST);
  const tilt = kf(f, [[POUR0 + 14, 0], [POUR0 + 24, -0.72], [POUR0 + 50, -0.72], [POUR0 + 58, 0]]);
  const flow = ramp(f, POUR0 + 20, POUR0 + 26) * (1 - ramp(f, POUR0 + 48, POUR0 + 54));
  const level = ramp(f, POUR0 + 22, POUR0 + 52, (x) => x);
  return { c, tilt, flow, level };
};
const sariAt = (f: number) => {
  const crank = crankAt(f);
  const k = kettleAt(f);
  const done = ramp(f, POUR0 + 56, POUR0 + 70);
  const p = stand(P4.x, P4.z, P4.yaw, f, {
    lean: 0.16,
    twist: kf(f, [[400, -0.12], [CRANK1, -0.12], [CRANK1 + 12, 0.08]]) + Math.sin(crank) * 0.03 * (f < CRANK1 ? 1 : 0),
    side: Math.cos(crank) * 0.015 * (f < CRANK1 ? 1 : 0),
    head: [0.3 - done * 0.2, kf(f, [[400, -0.25], [CRANK1, -0.25], [CRANK1 + 12, 0.15], [POUR0 + 60, 0.15], [POUR0 + 72, -0.05]]), done * 0.12],
  });
  const restR = restHand(p, 0, "R");
  const knob = grinderKnob(crank);
  const grinderSide: V3 = [GRINDER_AT[0] + 0.085, GRINDER_AT[1] + 0.1, GRINDER_AT[2] - 0.02];
  const counterR: V3 = [GRINDER_AT[0] + 0.12, COUNTER.top + 0.03, COUNTER.z - 0.12];
  const wCrank = ramp(f, 395, 412) * (1 - ramp(f, CRANK1, CRANK1 + 10));
  p.handR = mix3(mix3(restR, counterR, ramp(f, 380, 395)), knob, wCrank);
  const grip = kettleGrip(k.c, k.tilt);
  const wGrind = ramp(f, 396, 410) * (1 - ramp(f, CRANK1, CRANK1 + 8));
  const wKettle = ramp(f, POUR0 - 6, POUR0 + 4) * (1 - ramp(f, POUR0 + 72, POUR0 + 80));
  let hL = mix3(restHand(p, 0, "L"), grinderSide, wGrind);
  hL = mix3(hL, grip, wKettle);
  p.handL = hL;
  p.face = {
    blink: blink(f, [440, 466, 520, 548]),
    wide: 0,
    happy: kf(f, [[400, 0], [POUR0 + 56, 0], [POUR0 + 64, 1], [570, 1]]),
    brow: 0.2,
    smile: 0.7 + 0.3 * done,
    open: done * 0.55,
    lookX: kf(f, [[400, -0.5], [CRANK1, -0.5], [CRANK1 + 10, 0.4], [POUR0 + 60, 0.4], [POUR0 + 70, 0]]),
    lookY: -0.7 * (1 - done),
  };
  return { pose: p, crank, kettle: k };
};

const catAt = (f: number): CatPose => {
  const yaw = -1.25;
  const s = catStance([STOOL_AT[0], STOOL_H, STOOL_AT[2]], yaw, 0);
  const pleased = ramp(f, POUR0 + 40, POUR0 + 52);
  const meow = bump(f, 436, 450);
  return {
    ...s,
    yaw,
    head: [
      0.05 - pleased * 0.15 + Math.sin(f * 0.1) * 0.02,
      kf(f, [[0, 0.3], [400, 0.3], [415, 0.55], [CRANK1, 0.55], [CRANK1 + 12, 0.25], [570, 0.3]]) + Math.sin(f * 0.22) * 0.06 * (f > 412 && f < CRANK1 ? 1 : 0),
      pleased * 0.25,
    ],
    tail: { up: 0.35 + 0.15 * Math.sin(f * 0.06), swish: f * 0.11, curl: 0.3 + pleased * 0.5 },
    eyes: { open: 1 - blink(f, [458, 530]), happy: pleased * (0.6 + 0.4 * Math.sin(f * 0.05)) },
    ears: 0.05 + meow * 0.2,
    mouth: meow * 0.6,
  };
};

// ---------------- kamera & cahaya ----------------
const at = (i: number, p: V3): V3 => add3(ISLANDS[i], p);
const HOOK_CHERRY = cherryOf(0).p;
export const WIDE: Cam = { target: [0.7, -5.0, 1.0], dist: 80, az: 0.38, el: 0.42, fov: 16 };
const CAM_KEYS: (readonly [number, Cam])[] = [
  [0, { target: at(0, add3(HOOK_CHERRY, [0.28, 0.0, 0])), dist: 7.4, az: 0.1, el: 0.24, fov: 16 }],
  [22, { target: at(0, add3(HOOK_CHERRY, [0.3, -0.02, 0])), dist: 7.9, az: 0.14, el: 0.26, fov: 16 }],
  [70, { target: at(0, [0.0, 1.0, 0.35]), dist: 13.5, az: 0.36, el: 0.36, fov: 16 }],
  [142, { target: at(0, [-0.05, 1.0, 0.35]), dist: 12.5, az: 0.42, el: 0.35, fov: 16 }],
  [178, { target: at(1, [-0.15, 1.05, -0.2]), dist: 15.5, az: 0.3, el: 0.3, fov: 16 }],
  [262, { target: at(1, [-0.15, 1.05, -0.15]), dist: 14.5, az: 0.36, el: 0.3, fov: 16 }],
  [298, { target: at(2, [0, 1.0, 0.1]), dist: 14, az: 0.38, el: 0.36, fov: 16 }],
  [390, { target: at(2, [0, 1.0, 0.15]), dist: 15, az: 0.33, el: 0.3, fov: 16 }],
  [426, { target: at(3, [0.1, 1.1, 0.1]), dist: 14, az: 0.34, el: 0.3, fov: 16 }],
  [498, { target: at(3, [0.3, 1.15, 0.2]), dist: 11.5, az: 0.4, el: 0.28, fov: 16 }],
  [560, WIDE],
];
export const camAt = (f: number): Cam => camPath(f, CAM_KEYS);

const DAWN: Mood = mixMood(MOODS.fajar, MOODS.pagi, 0.55);
const MOOD_KEYS: (readonly [number, Mood])[] = [
  [0, DAWN],
  [150, MOODS.pagi],
  [225, MOODS.siang],
  [330, mixMood(MOODS.siang, MOODS.sore, 0.5)],
  [440, MOODS.sore],
  [570, mixMood(MOODS.sore, MOODS.senja, 0.45)],
];

const CUES: Cue[] = [
  { from: -12, to: 66, text: "Kopimu dulu... buah merah!", size: 58 },
  { from: 60, to: 152, badge: "1", badgeColor: "#d8343f", text: "Dipetik dengan tangan", sub: "pilih yang merah matang" },
  { from: 172, to: 270, badge: "2", badgeColor: "#f2a24a", text: "Dijemur sampai kering", sub: "diratakan dan dibalik" },
  { from: 294, to: 400, badge: "3", badgeColor: "#8a5232", text: "Dikupas, lalu disangrai", sub: "biji hijau jadi cokelat" },
  { from: 424, to: 506, badge: "4", badgeColor: "#5fae9e", text: "Digiling, lalu diseduh", sub: "siap diminum" },
  { from: 506, to: 600, text: "Dari kebun ke cangkirmu.", size: 58 },
];

const SKY_CLOUDS: { p: V3; s: number }[] = [
  { p: [-7, 3, -10], s: 1.4 },
  { p: [6.5, 1, -12], s: 1.6 },
  { p: [-6.5, -4.5, -9], s: 1.2 },
  { p: [7, -7.5, -10], s: 1.5 },
  { p: [-7.5, -11, -8], s: 1.3 },
  { p: [6, -14, -6], s: 1.1 },
  { p: [-4.6, -2.2, 4.5], s: 0.7 },
  { p: [4.8, -5.8, 5.2], s: 0.8 },
  { p: [-4.4, -9.6, 6.0], s: 0.75 },
  { p: [0.5, 4.5, -14], s: 2.0 },
  { p: [1, -17, -6], s: 1.8 },
];

// ---------------- adegan ----------------
export const KopiScene: React.FC<{ frame: number; width: number; height: number; cam?: Cam }> = ({ frame: f, width, height, cam }) => {
  const C = cam ?? camAt(f);
  const L = toLight(moodAt(f, MOOD_KEYS));
  const pk = pickerAt(f);
  const rk = rakerAt(f);
  const ro = roasterAt(f);
  const sr = sariAt(f);
  const k = sr.kettle;
  const roast = ramp(f, 300, 388, (x) => x);
  const spout = kettleSpout(k.c, k.tilt);
  const coffeeTop: V3 = [GLASS_AT[0], GLASS_AT[1] + 0.02 + k.level * 0.1, GLASS_AT[2]];
  const extent = Math.max(4.5, C.dist * 0.17);
  return (
    <ThreeCanvas width={width} height={height} shadows flat gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 16, near: 1, far: 300, position: [10, 10, 10] }}>
      <CameraRig cam={C} />
      <Sky L={L} />
      <SunRig L={L} center={C.dist > 40 ? WIDE.target : C.target} extent={C.dist > 40 ? 9.5 : extent} />
      <Clouds frame={f} tint={L.cloud} list={SKY_CLOUDS} />
      {/* 1 kebun */}
      <group position={ISLANDS[0]}>
        <Kebun frame={f} picked={pickedFn(f)} basketFill={pk.fill} />
        <PersonMesh sk={solvePerson(pk.pose, 0, "tani")} look={TANI} />
        <Basket base={basketBase} yaw={P1.yaw} fill={pk.fill} />
        {pk.cherry ? <mesh position={pk.cherry} scale={0.032}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={"#d8343f"} flatShading roughness={0.6} /></mesh> : null}
      </group>
      {/* 2 jemur */}
      <group position={ISLANDS[1]}>
        <Jemur frame={f} rakeX={rk.head[0]} rakeZ={rk.head[2]} />
        <Rake head={rk.head} end={rk.end} yaw={P2.yaw} />
        <PersonMesh sk={solvePerson(rk.pose, 0, "pak")} look={PAK} />
      </group>
      {/* 3 sangrai */}
      <group position={ISLANDS[2]}>
        <Sangrai frame={f} roast={roast} stir={ro.stir} />
        <Spatula tip={ro.tip} end={ro.end} />
        <PersonMesh sk={solvePerson(ro.pose, 0, "mas")} look={MAS} />
        <Steam at={[STOVE.x, STOVE.top + 0.06, STOVE.z]} strength={0.35 + 0.65 * roast} frame={f} seed={5} count={12} rise={0.9} color={"#e4dfe8"} size={2.6} spread={3} speed={0.8} />
      </group>
      {/* 4 warung */}
      <group position={ISLANDS[3]}>
        <Warung frame={f} crank={sr.crank} />
        <PersonMesh sk={solvePerson(sr.pose, 0, "sari")} look={SARI} />
        <Kettle c={k.c} tilt={k.tilt} />
        <Glass base={GLASS_AT} level={k.level} />
        <Stream from={spout} to={coffeeTop} flow={k.flow} frame={f} />
        <Steam at={[GLASS_AT[0], GLASS_AT[1] + 0.14, GLASS_AT[2]]} strength={ramp(f, POUR0 + 30, POUR0 + 60)} frame={f} seed={3} />
        <CatMesh sk={solveCat(catAt(f))} />
      </group>
    </ThreeCanvas>
  );
};

/** Garu kayu: gagang dari kepala ke ujung, kepala melintang dengan gigi. */
const Rake: React.FC<{ head: V3; end: V3; yaw: number }> = ({ head, end, yaw }) => {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const side = (d: number): V3 => [head[0] + d * c, head[1] + 0.03, head[2] - d * s];
  return (
    <group>
      <SegLite a={head} b={end} r={0.018} color={"#c98e5f"} />
      <SegLite a={side(-0.24)} b={side(0.24)} r={0.025} color={"#b77b50"} />
      {[-0.2, -0.1, 0, 0.1, 0.2].map((d) => (
        <SegLite key={d} a={side(d)} b={[side(d)[0], 0.0, side(d)[2]]} r={0.01} color={"#8a5a44"} />
      ))}
    </group>
  );
};
const Spatula: React.FC<{ tip: V3; end: V3 }> = ({ tip, end }) => (
  <group>
    <SegLite a={mix3(tip, end, 0.12)} b={end} r={0.014} color={"#c98e5f"} />
    <SegLite a={tip} b={mix3(tip, end, 0.14)} r={0.035} r2={0.02} color={"#b77b50"} />
  </group>
);


// ---------------- film ----------------
export const Kopi: React.FC<{ frameOverride?: number }> = ({ frameOverride }) => {
  const cur = useCurrentFrame();
  const f = frameOverride ?? cur;
  const { width, height } = useVideoConfig();
  const C = camAt(f);
  const wide = ramp(C.dist, 20, 60, (x) => x);
  return (
    <AbsoluteFill style={{ background: "#f6e7d6" }}>
      <KopiScene frame={f} width={width} height={height} />
      <TiltShift height={height} focus={[0.33 - wide * 0.08, 0.64 + wide * 0.08]} strength={1 - wide * 0.35} />
      <Vignette />
      <CaptionTrack frame={f} cues={CUES} />
    </AbsoluteFill>
  );
};

/** Sampul: bingkai lebar 1080x1350, empat pulau melayang terlihat semua. */
export const KopiSampul: React.FC = () => {
  const { width, height } = useVideoConfig();
  const f = 540;
  const cam: Cam = { target: [0.6, -4.4, 1.0], dist: 70, az: 0.4, el: 0.42, fov: 16 };
  return (
    <AbsoluteFill style={{ background: "#f6e7d6" }}>
      <KopiScene frame={f} width={width} height={height} cam={cam} />
      <TiltShift height={height} focus={[0.24, 0.74]} strength={0.7} />
      <Vignette />
      <div style={{ position: "absolute", top: 60, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: FREDOKA, fontWeight: 600, fontSize: 64, color: CARD.ink, background: CARD.paper, padding: "18px 48px 22px", borderRadius: 44, boxShadow: CARD.shadow, textAlign: "center" }}>
          Perjalanan Biji Kopi
          <div style={{ fontWeight: 500, fontSize: 36, opacity: 0.75 }}>dari kebun sampai cangkir</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

