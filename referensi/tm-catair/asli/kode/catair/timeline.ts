/**
 * Semua gerak cerita sebagai fungsi nomor frame. Satu garis waktu untuk seluruh 11 detik; tiap beat
 * hanya punya kamera sendiri. Tokoh digerakkan "on twos" (15 fps) supaya terasa digambar tangan.
 */
import { Easing, interpolate } from "remotion";
import { lerp, ramp, stepped } from "../../core/ease";
import type { Pt } from "./paint";

const IO = Easing.inOut(Easing.cubic);
const OUT = Easing.out(Easing.cubic);

/** Interpolasi banyak titik kunci, easing per segmen. */
export const key = (f: number, pts: [number, number][], ease = IO): number =>
  interpolate(
    f,
    pts.map((p) => p[0]),
    pts.map((p) => p[1]),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease },
  );

const keyPt = (f: number, pts: [number, number, number][], ease = IO): Pt => ({
  x: key(f, pts.map((p) => [p[0], p[1]] as [number, number]), ease),
  y: key(f, pts.map((p) => [p[0], p[2]] as [number, number]), ease),
});

// ---------------------------------------------------------------- kamera
export type Cam = { cx: number; cy: number; z: number };
/** Pusat ilustrasi di layar (vinyet halaman buku). */
export const SCREEN_CX = 540;
export const SCREEN_CY = 725;

export const cam1 = (f: number): Cam => {
  const t = ramp(f, 0, 126, Easing.inOut(Easing.sin));
  return { cx: 540, cy: lerp(706, 694, t), z: lerp(1.04, 1.1, t) };
};
export const cam2 = (f: number): Cam => {
  const t = ramp(f, 106, 232, Easing.inOut(Easing.sin));
  return { cx: lerp(484, 494, t), cy: lerp(762, 756, t), z: lerp(3.12, 3.24, t) };
};
export const cam3 = (f: number): Cam => {
  // mulai lebar ke bawah (bangku terlihat untuk lompatan), lalu ikut naik bersama kucing ke meja
  const t = ramp(f, 212, 252, Easing.inOut(Easing.sin));
  const u = ramp(f, 248, 300, Easing.inOut(Easing.sin));
  return { cx: lerp(636, 630, t) + 8 * u, cy: lerp(802, 798, t) - 30 * u, z: lerp(2.82, 2.88, t) + 0.18 * u };
};

/** Transisi "cat merembes": 0..1 untuk beat 2 dan 3. */
export const bleed2 = (f: number) => ramp(f, 104, 128, Easing.inOut(Easing.quad));
export const bleed3 = (f: number) => ramp(f, 210, 234, Easing.inOut(Easing.quad));

// ---------------------------------------------------------------- dunia
/** 0 = fajar biru tua, 1 = pagi hangat. */
export const dawn = (f: number) => ramp(f, 0, 124, Easing.inOut(Easing.sin));

/** Sudut daun penutup warung (derajat). 0 = tertutup, ~85 = terangkat jadi atap kecil. */
export const flapDeg = (f: number) =>
  key(stepped(f, 2), [
    [0, 0],
    [3, 0],
    [8, 10],
    [11, 7],
    [22, 38],
    [50, 76],
    [60, 89],
    [70, 82],
    [80, 85],
  ]);

export const FLAP = { hingeY: 600, L: 260, x0: 244, x1: 836 };
export const flapGeom = (deg: number) => {
  const th = (deg * Math.PI) / 180;
  const ey = FLAP.hingeY + FLAP.L * Math.cos(th) - 96 * Math.sin(th);
  const spread = 1 + 0.17 * Math.sin(th);
  const hw = (FLAP.x1 - FLAP.x0) / 2;
  return { ey, l1: 540 - hw * spread, r1: 540 + hw * spread, under: ey < FLAP.hingeY - 1, th };
};
/** Seberapa terbuka lubang warung (0..1), untuk cahaya masuk. */
export const openness = (f: number) => Math.min(1, Math.max(0, (860 - flapGeom(flapDeg(f)).ey) / 250));

// ---------------------------------------------------------------- Bu Sari
export type Eyes = "open" | "down" | "wide" | "bliss" | "laugh" | "squint";
export type Mouth = "calm" | "smile" | "press" | "o" | "laugh" | "grin";
export type HandShape = "open" | "grip" | "rest" | "stroke";
export type SariPose = {
  lift: number;
  tilt: number;
  hdx: number;
  hdy: number;
  eyes: Eyes;
  mouth: Mouth;
  brow: number;
  look: Pt;
  handR: Pt; // tangan kanan Bu Sari = kiri layar
  handL: Pt; // tangan kiri Bu Sari = kanan layar
  shapeR: HandShape;
  shapeL: HandShape;
  laugh: number;
};

export const KETTLE_REST: Pt = { x: 392, y: 810 };
const REST_R: Pt = { x: 452, y: 846 };
const REST_L: Pt = { x: 604, y: 846 };
const GLASS_HOLD: Pt = { x: 536, y: 834 };
export const GLASS: Pt = { x: 506, y: 860 };

export const sariPose = (frame: number): SariPose => {
  const f = stepped(frame, 2);
  // ---- tangan
  let handR: Pt;
  let handL: Pt;
  let shapeR: HandShape = "open";
  let shapeL: HandShape = "open";
  if (f < 96) {
    // telapak mengikuti tepi papan selama terjangkau, lalu dorongan terakhir dan papan terayun sendiri
    const ey = Math.max(flapGeom(flapDeg(f)).ey + 4, 646);
    const push = { r: { x: 474, y: ey }, l: { x: 606, y: ey } };
    const wide = { r: { x: 410, y: 726 }, l: { x: 670, y: 726 } };
    const t = ramp(f, 62, 80, OUT);
    handR = { x: lerp(push.r.x, wide.r.x, t), y: lerp(push.r.y, wide.r.y, t) };
    handL = { x: lerp(push.l.x, wide.l.x, t), y: lerp(push.l.y, wide.l.y, t) };
    const t2 = ramp(f, 86, 96);
    handR = { x: lerp(handR.x, 470, t2), y: lerp(handR.y, 820, t2) };
    handL = { x: lerp(handL.x, 610, t2), y: lerp(handL.y, 820, t2) };
  } else {
    // tangan kanan: istirahat -> ambil teko -> angkat -> tuang -> taruh -> istirahat -> kaget -> dada
    handR = keyPt(f, [
      [96, 470, 820],
      [104, REST_R.x, REST_R.y],
      [112, REST_R.x, REST_R.y],
      [122, KETTLE_REST.x, KETTLE_REST.y],
      [128, KETTLE_REST.x, KETTLE_REST.y],
      [142, 382, 712],
      [150, 380, 700],
      [196, 382, 698],
      [204, 384, 716],
      [216, KETTLE_REST.x, KETTLE_REST.y],
      [222, KETTLE_REST.x, KETTLE_REST.y],
      [232, REST_R.x, REST_R.y],
      [250, REST_R.x, REST_R.y],
      [255, 492, 796],
      [266, 496, 800],
      [276, 476, 838],
      [330, 476, 838],
    ]);
    handL = keyPt(f, [
      [96, 610, 820],
      [104, REST_L.x, REST_L.y],
      [116, REST_L.x, REST_L.y],
      [134, GLASS_HOLD.x, GLASS_HOLD.y],
      [250, GLASS_HOLD.x, GLASS_HOLD.y],
      [255, 632, 792],
      [268, 636, 788],
      [282, 722, 772],
    ]);
    if (f >= 282) {
      const s = Math.sin((f - 282) * 0.3);
      handL = { x: 722 + 11 * s, y: 772 + 3 * Math.abs(s) };
    }
    shapeR = f >= 122 && f < 220 ? "grip" : f < 250 || f >= 272 ? "rest" : "open";
    shapeL = f >= 128 && f < 250 ? "rest" : f >= 278 ? "stroke" : f < 250 ? "rest" : "open";
  }
  if (f < 22) shapeR = shapeL = "open";

  // ---- bahu (kaget)
  const lift = key(f, [
    [248, 0],
    [254, 15],
    [264, 13],
    [274, 3],
  ]);
  const laugh = ramp(f, 264, 274);
  // ---- kepala
  const tilt =
    key(f, [
      [0, 0],
      [60, -2],
      [72, -7],
      [96, -7],
      [106, 0],
      [140, 5],
      [200, 5],
      [214, 0],
      [250, 0],
      [254, -3],
      [266, -3],
      [276, -9],
      [300, -6],
      [330, -4],
    ]) + (f > 266 ? Math.sin((f - 266) * 0.55) * 2.2 * (1 - ramp(f, 300, 330) * 0.6) : 0);
  const hdx = key(f, [
    [96, 0],
    [112, -6],
    [130, -2],
    [150, 6],
    [200, 6],
    [216, 0],
    [250, 0],
    [254, -4],
    [270, -2],
    [290, 10],
    [330, 12],
  ]);
  const hdy = key(f, [
    [60, 0],
    [72, -4],
    [96, -4],
    [106, 0],
    [140, 3],
    [200, 3],
    [214, 0],
  ]);
  // ---- ekspresi
  let eyes: Eyes = "squint";
  let mouth: Mouth = "press";
  let brow = -2;
  let look: Pt = { x: 0, y: 0 };
  if (f < 58) {
    eyes = "squint";
    mouth = "press";
    brow = -3;
  } else if (f < 70) {
    eyes = "wide";
    mouth = "o";
    brow = 4;
    look = { x: -2, y: -1 };
  } else if (f < 98) {
    eyes = "bliss";
    mouth = "smile";
    brow = 2;
  } else if (f < 136) {
    eyes = "open";
    mouth = "smile";
    brow = 1;
    look = { x: -3, y: 2 };
  } else if (f < 206) {
    eyes = "down";
    mouth = "smile";
    brow = 1;
    look = { x: 3, y: 3 };
  } else if (f < 250) {
    eyes = "open";
    mouth = "smile";
    brow = 1;
    look = { x: 3, y: 1 };
  } else if (f < 264) {
    eyes = "wide";
    mouth = "o";
    brow = 6;
    look = { x: 4, y: 0 };
  } else {
    eyes = "laugh";
    mouth = f < 296 ? "laugh" : "grin";
    brow = 3;
  }
  return { lift, tilt, hdx, hdy, eyes, mouth, brow, look, handR, handL, shapeR, shapeL, laugh };
};

// ---------------------------------------------------------------- teko, kopi, uap
export const kettleState = (frame: number) => {
  const f = stepped(frame, 2);
  const held = f >= 124 && f < 220;
  const tilt = key(f, [
    [128, 0],
    [142, 8],
    [150, 38],
    [196, 44],
    [204, 6],
    [214, 0],
  ]);
  return { held, tilt };
};
export const coffeeLevel = (frame: number) => key(stepped(frame, 2), [[152, 0], [198, 1]], Easing.linear);
/** 0..1 seberapa deras aliran kopi. */
export const pourAmount = (frame: number) => {
  const f = stepped(frame, 2);
  return Math.min(ramp(f, 146, 152), 1 - ramp(f, 196, 202));
};
export const steamAmount = (frame: number) => ramp(frame, 150, 200);

// ---------------------------------------------------------------- kucing
export type CatEyes = "open" | "closed" | "wide" | "half";
export type CatPose = {
  x: number;
  y: number;
  rot: number;
  rx: number;
  ry: number;
  hx: number;
  hy: number;
  hr: number;
  hrot: number;
  eyes: CatEyes;
  ears: number; // 0 tegak .. 1 rebah
  mew: number;
  purr: number;
  legs: [Pt, Pt][]; // [pangkal, telapak] x4: depan-jauh, depan-dekat, belakang-jauh, belakang-dekat
  tail: [Pt, Pt, Pt, Pt];
  visible: boolean;
};

const P = (x: number, y: number): Pt => ({ x, y });

const lerpPose = (a: CatPose, b: CatPose, t: number): CatPose => {
  const n = (k: keyof CatPose) => lerp(a[k] as number, b[k] as number, t);
  const lp = (p: Pt, q: Pt) => P(lerp(p.x, q.x, t), lerp(p.y, q.y, t));
  return {
    x: n("x"),
    y: n("y"),
    rot: n("rot"),
    rx: n("rx"),
    ry: n("ry"),
    hx: n("hx"),
    hy: n("hy"),
    hr: n("hr"),
    hrot: n("hrot"),
    ears: n("ears"),
    mew: n("mew"),
    purr: n("purr"),
    eyes: t < 0.5 ? a.eyes : b.eyes,
    legs: a.legs.map((l, i) => [lp(l[0], b.legs[i][0]), lp(l[1], b.legs[i][1])] as [Pt, Pt]),
    tail: a.tail.map((p, i) => lp(p, b.tail[i])) as [Pt, Pt, Pt, Pt],
    visible: a.visible || b.visible,
  };
};

const BENCH_Y = 985;
const COUNTER_Y = 860;

/** Berjalan di bangku menghadap kiri. */
const walkPose = (x: number, ph: number): CatPose => {
  const y = 948;
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  return {
    x,
    y: y + Math.abs(c) * 2,
    rot: 0,
    rx: 46,
    ry: 21,
    hx: x - 46,
    hy: y - 16 + Math.abs(s) * 2,
    hr: 24,
    hrot: -4,
    eyes: "open",
    ears: 0,
    mew: 0,
    purr: 0,
    legs: [
      [P(x - 26, y + 6), P(x - 32 - 10 * s, BENCH_Y)],
      [P(x - 20, y + 10), P(x - 24 + 10 * s, BENCH_Y)],
      [P(x + 26, y + 6), P(x + 28 + 10 * s, BENCH_Y)],
      [P(x + 32, y + 10), P(x + 34 - 10 * s, BENCH_Y)],
    ],
    tail: [P(x + 42, y - 6), P(x + 66, y - 30), P(x + 58, y - 70 + 4 * s), P(x + 78, y - 76 + 4 * s)],
    visible: true,
  };
};

const SIT_BENCH: CatPose = {
  x: 760,
  y: 950,
  rot: 0,
  rx: 31,
  ry: 33,
  hx: 744,
  hy: 912,
  hr: 25,
  hrot: -16,
  eyes: "open",
  ears: 0,
  mew: 0,
  purr: 0,
  legs: [
    [P(748, 960), P(746, BENCH_Y)],
    [P(758, 962), P(760, BENCH_Y)],
    [P(772, 972), P(780, BENCH_Y)],
    [P(782, 974), P(792, BENCH_Y)],
  ],
  tail: [P(786, 978), P(820, 990), P(830, 960), P(812, 950)],
  visible: true,
};

const CROUCH: CatPose = {
  x: 766,
  y: 966,
  rot: -9,
  rx: 46,
  ry: 19,
  hx: 724,
  hy: 960,
  hr: 24,
  hrot: -20,
  eyes: "wide",
  ears: 0,
  mew: 0,
  purr: 0,
  legs: [
    [P(736, 972), P(724, BENCH_Y)],
    [P(744, 974), P(736, BENCH_Y)],
    [P(792, 966), P(790, BENCH_Y)],
    [P(800, 968), P(800, BENCH_Y)],
  ],
  tail: [P(806, 958), P(832, 950), P(846, 972), P(866, 962)],
  visible: true,
};

const LAND: CatPose = {
  x: 744,
  y: 838,
  rot: 0,
  rx: 50,
  ry: 22,
  hx: 704,
  hy: 822,
  hr: 25,
  hrot: -6,
  eyes: "wide",
  ears: 0.2,
  mew: 0,
  purr: 0,
  legs: [
    [P(716, 846), P(706, COUNTER_Y)],
    [P(724, 848), P(718, COUNTER_Y)],
    [P(772, 846), P(774, COUNTER_Y)],
    [P(780, 848), P(786, COUNTER_Y)],
  ],
  tail: [P(790, 834), P(820, 820), P(826, 790), P(846, 784)],
  visible: true,
};

const SIT_COUNTER: CatPose = {
  x: 748,
  y: 826,
  rot: 0,
  rx: 32,
  ry: 33,
  hx: 731,
  hy: 790,
  hr: 26,
  hrot: -8,
  eyes: "open",
  ears: 0,
  mew: 0,
  purr: 0,
  legs: [
    [P(736, 838), P(734, COUNTER_Y)],
    [P(746, 840), P(748, COUNTER_Y)],
    [P(762, 848), P(770, COUNTER_Y)],
    [P(772, 850), P(782, COUNTER_Y)],
  ],
  tail: [P(776, 852), P(812, 862), P(822, 832), P(802, 824)],
  visible: true,
};

const PETTED: CatPose = {
  ...SIT_COUNTER,
  hx: 734,
  hy: 794,
  hrot: 14,
  eyes: "closed",
  ears: 1,
  purr: 1,
  tail: [P(776, 852), P(816, 860), P(830, 820), P(812, 806)],
};

/** Lompatan: busur parabola dari bangku ke meja, badan meregang. */
const leapPose = (u: number): CatPose => {
  const x = lerp(762, 744, u);
  const y = lerp(962, 830, u) - 4 * 130 * u * (1 - u);
  const rot = 36 - 52 * Math.pow(u, 1.4);
  const r = (rot * Math.PI) / 180;
  const rp = (dx: number, dy: number) => P(x + dx * Math.cos(r) - dy * Math.sin(r), y + dx * Math.sin(r) + dy * Math.cos(r));
  const head = rp(-60, -8);
  return {
    x,
    y,
    rot,
    rx: 58,
    ry: 18,
    hx: head.x,
    hy: head.y,
    hr: 24,
    hrot: rot * 0.4,
    eyes: "wide",
    ears: 0.3,
    mew: 0,
    purr: 0,
    legs: [
      [rp(-38, 4), rp(-74, 10)],
      [rp(-32, 8), rp(-70, 18)],
      [rp(38, 4), rp(78, 18)],
      [rp(44, 8), rp(84, 26)],
    ],
    tail: [rp(54, -2), rp(80, -6), rp(104, 4), rp(124, -2)],
    visible: true,
  };
};

export const catPose = (frame: number): CatPose => {
  const f = stepped(frame, 2);
  if (f < 190) return { ...walkPose(1100, 0), visible: false };
  if (f < 218) {
    const t = ramp(f, 190, 218, Easing.out(Easing.quad));
    const x = lerp(930, 772, t);
    return walkPose(x, (f - 190) * 0.5);
  }
  if (f < 222) return lerpPose(walkPose(772, 14), SIT_BENCH, ramp(f, 218, 222));
  if (f < 226) {
    const p = { ...SIT_BENCH };
    p.hrot = -16 + Math.sin(f * 0.6) * 4; // mengendus uap kopi
    return p;
  }
  if (f < 240) {
    const p = lerpPose(SIT_BENCH, CROUCH, ramp(f, 226, 232));
    const w = ramp(f, 230, 232) * Math.sin(f * 1.4) * 4; // pantat bergoyang: ancang-ancang
    return { ...p, rot: p.rot + w, x: p.x + w * 0.6 };
  }
  if (f < 252) return leapPose(ramp(f, 240, 252, Easing.linear));
  if (f < 258) return lerpPose(LAND, LAND, 0);
  if (f < 270) {
    const p = lerpPose(LAND, SIT_COUNTER, ramp(f, 258, 266));
    return { ...p, mew: f >= 262 ? 1 : 0, eyes: f < 262 ? "wide" : "open" };
  }
  if (f < 284) return lerpPose(SIT_COUNTER, PETTED, ramp(f, 276, 288));
  const p = lerpPose(SIT_COUNTER, PETTED, ramp(f, 276, 288));
  const s = Math.sin((f - 282) * 0.3);
  return { ...p, hrot: p.hrot + s * 4, hx: p.hx + s * 2 };
};
