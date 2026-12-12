/**
 * Koreografi dalang: semua pose dihitung murni dari nomor frame.
 * Tangan yang memegang benda dihitung DARI benda itu (teko, kepala kucing), jadi sentuhannya selalu pas.
 */
import { Easing, interpolate } from "remotion";
import { ramp } from "../../core/ease";
import { Pt, mixPt, rot } from "./kit";
import { ArmPose, HAND_S, SariPose } from "./BuSari";
import { CatPose, catCrown } from "./Kucing";
import { KETTLE, doorEdge, kettlePoint } from "./Props";

export const GROUND = 1352;
export const TABLE = { x: 590, top: 1010, half: 250 };
export const GLASS = { x: 535, y: 1010 };
export const KETTLE_REST: Pt = { x: 388, y: 1010 };
const KETTLE_POUR: Pt = { x: 387, y: 803 };

const eo = Easing.out(Easing.cubic);
const eio = Easing.inOut(Easing.cubic);
const seg = (f: number, keys: number[], vals: number[], ease = eio) =>
  interpolate(f, keys, vals, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

const bump = (f: number, a: number, b: number, c: number) => ramp(f, a, b) * (1 - ramp(f, b, c));

/** lengan menggantung dengan ayunan halus (koordinat badan) */
const hang = (f: number, side: "front" | "back", swing: number): ArmPose => {
  const s = Math.sin(f * 0.16 + (side === "front" ? 0 : 2)) * swing;
  return side === "front"
    ? { w: { x: 64 + s, y: -262 }, ang: 80 - s * 0.4, hand: "open" }
    : { w: { x: -46 - s, y: -258 }, ang: 98 + s * 0.4, hand: "open" };
};

const toLocal = (p: { x: number; y: number }, w: Pt): Pt => ({ x: w.x - p.x, y: w.y - p.y });

const blendArm = (a: ArmPose, b: ArmPose, t: number): ArmPose => ({
  w: mixPt(a.w, b.w, t),
  ang: a.ang + (b.ang - a.ang) * t,
  hand: t < 0.5 ? a.hand : b.hand,
  bend: t < 0.5 ? a.bend : b.bend,
});

// ===================================================================== BEAT 1
export const doorOpen = (f: number) => seg(f, [50, 80], [0, 0.5]) + seg(f, [79, 106], [0, 0.4], eo);

export const sariA = (f: number): SariPose => {
  const x = seg(f, [0, 40], [150, 400], eo) + seg(f, [50, 80], [0, 70]) + seg(f, [96, 124], [0, 80]);
  const moving = Math.max(1 - ramp(f, 34, 42), bump(f, 50, 62, 80) * 0.6, ramp(f, 96, 104));
  const bob = -Math.abs(Math.sin(f * 0.33)) * 8 * moving + Math.sin(f * 0.07) * 1.5;
  const body = { x, y: GROUND + bob };

  // tangan depan: ayun -> raih pintu -> dorong mengikuti tepi pintu -> lepas, telapak menyambut cahaya
  const swing = hang(f, "front", 14 * moving + 3);
  const o = doorOpen(f);
  const edge = doorEdge(Math.min(o, 0.5), 1000);
  const push: ArmPose = { w: toLocal(body, { x: edge.x - 16, y: edge.y + 34 }), ang: -78, hand: "open" };
  const greet: ArmPose = { w: { x: 150, y: -470 + Math.sin(f * 0.09) * 6 }, ang: -38, hand: "open" };
  let front = blendArm(swing, push, ramp(f, 26, 48));
  front = blendArm(front, greet, ramp(f, 80, 98));
  const back = hang(f, "back", 12 * moving + 3);

  return {
    ...body,
    lift: bump(f, 50, 60, 84) * 4,
    head: 7 - ramp(f, 82, 96) * 6 + Math.sin(f * 0.06) * 1,
    eye: 0,
    laugh: 0,
    mouth: ramp(f, 84, 96) * 0.15,
    front,
    back,
  };
};

// ===================================================================== BEAT 2 + 3
/** pose teko: posisi alas dan kemiringan */
export const kettleAt = (f: number): { pos: Pt; tilt: number } => {
  const up = ramp(f, 116, 140) * (1 - ramp(f, 206, 230));
  const pos = mixPt(KETTLE_REST, KETTLE_POUR, up);
  const tilt = seg(f, [116, 140, 150, 192, 202, 214], [0, 12, 35, 41, 6, 0]);
  return { pos, tilt };
};

export const pourAmount = (f: number) => ramp(f, 142, 150) * (1 - ramp(f, 190, 199));
export const glassLevel = (f: number) => ramp(f, 146, 198, Easing.out(Easing.quad)) * 0.8;

export const catB = (f: number): CatPose => {
  const t = ramp(f, 240, 260, Easing.inOut(Easing.sin));
  const from = { x: 940, y: 1250 };
  const to = { x: 722, y: TABLE.top };
  const arc = -4 * 170 * t * (1 - t);
  const stroke = ramp(f, 298, 304);
  const purr = Math.sin(f * 0.26) * 3 * stroke;
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t + arc,
    face: -1,
    s: 1.1,
    rot: seg(f, [240, 246, 254, 260, 266], [0, -24, 2, 8, 0]),
    stretch: bump(f, 242, 248, 260),
    crouch: bump(f, 236, 241, 245) * 0.6 + bump(f, 258, 262, 272) * 0.8,
    head: seg(f, [258, 268, 290, 300], [6, -8, -8, -20]) + purr,
    eye: ramp(f, 292, 302),
    tail: Math.sin(f * 0.09) * 10 + 8 - bump(f, 240, 250, 262) * 30 + ramp(f, 290, 310) * 14,
  };
};

export const sariB = (f: number): SariPose => {
  const glide = seg(f, [206, 234], [0, 80]) + seg(f, [278, 302], [0, 95]);
  const startle = bump(f, 256, 261, 284);
  const tremble = Math.sin(f * 2.3) * 3.2 * bump(f, 257, 260, 276);
  const laugh = ramp(f, 272, 284);
  const laughBob = -Math.abs(Math.sin(f * 0.55)) * 6 * laugh * (1 - ramp(f, 312, 330) * 0.6);
  const x = 150 + glide + tremble;
  const hop = -22 * bump(f, 256, 259, 270);
  const y = GROUND + laughBob + hop + Math.sin(f * 0.07) * 1.5;
  const body = { x, y };
  const lift = startle * 18;

  // --- tangan depan: gagang teko -> tersentak -> kepala kucing
  const k = kettleAt(f);
  const grip = kettlePoint(k.pos, k.tilt, KETTLE.grip);
  const fist = rot({ x: 26 * HAND_S, y: 0 }, k.tilt);
  const onKettle: ArmPose = { w: toLocal(body, { x: grip.x - fist.x, y: grip.y - fist.y }), ang: k.tilt, hand: "grip" };
  const jerk: ArmPose = { w: { x: 118, y: -560 }, ang: -84, hand: "open" };
  const cat = catB(f);
  const crown = catCrown(cat);
  const strokeX = Math.sin((f - 300) * 0.26) * 9 * ramp(f, 300, 306);
  const patAng = 14;
  const palm = rot({ x: (30 + strokeX) * HAND_S, y: 9 * HAND_S }, patAng);
  const onCat: ArmPose = { w: toLocal(body, { x: crown.x - palm.x, y: crown.y - palm.y }), ang: patAng, hand: "pat" };
  let front = blendArm(onKettle, jerk, ramp(f, 257, 263, eo));
  front = blendArm(front, onCat, ramp(f, 282, 300));

  // --- tangan belakang: menahan tutup teko -> turun -> ke dada saat kaget
  const knob = kettlePoint(k.pos, k.tilt, KETTLE.knob);
  const lidAng = 66;
  const lidPalm = rot({ x: 30 * HAND_S, y: 8 * HAND_S }, lidAng);
  const onLid: ArmPose = { w: toLocal(body, { x: knob.x - lidPalm.x, y: knob.y - 2 - lidPalm.y }), ang: lidAng, hand: "pat" };
  const rest = hang(f, "back", 3);
  // kaget: tangan belakang terlempar ke belakang-atas; tertawa: menekan perut
  const flung: ArmPose = { w: { x: -190, y: -500 }, ang: -150, hand: "open" };
  const belly: ArmPose = { w: { x: 40, y: -536 + Math.abs(Math.sin(f * 0.55)) * 5 }, ang: -70, hand: "open" };
  let back = blendArm(onLid, rest, ramp(f, 204, 226));
  back = blendArm(back, flung, ramp(f, 257, 263, eo));
  back = blendArm(back, belly, ramp(f, 276, 294));

  return {
    ...body,
    lift: lift + laugh * 3,
    lean: -5 * bump(f, 256, 260, 280),
    head: 6 - startle * 14 - laugh * 8 + Math.sin(f * 0.55) * 3.5 * laugh,
    eye: ramp(f, 256, 261) * (1 - ramp(f, 274, 282)),
    laugh,
    mouth: startle * 0.35 * (1 - laugh) + laugh * (0.55 + 0.45 * Math.abs(Math.sin(f * 0.55))) + ramp(f, 150, 170) * 0.12 * (1 - startle),
    front,
    back,
  };
};
