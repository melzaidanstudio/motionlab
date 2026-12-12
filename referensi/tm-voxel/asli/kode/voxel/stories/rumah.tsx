/**
 * Cerita contoh "Rumah Sebelum Malam" (34,3 dtk, 1029 frame, 30 fps).
 *
 * Uli buru-buru membangun rumah di atas bukit sebelum matahari tenggelam. Malam datang, mata menyala di
 * semak, pintu ditutup... lalu rumahnya goyang. Twist: bukitnya punggung kura-kura raksasa, dan mata di
 * semak adalah anak-anaknya. Rumah Uli sekarang bisa jalan-jalan.
 *
 * Satu dunia + satu kamera (camPath). Ganti tempat di balik BlockWipe. Waktu kata = rekaman VO (stt).
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ramp } from "../../../core/ease";
import { BabyTurtle, GiantTurtle, SHELL_R } from "../kit/creatures";
import { blinkAt, Hero, type HeroPose } from "../kit/hero";
import { C } from "../kit/palette";
import { camPath, type Cam, K, MOODS, moodAt, shakeCam, SkyCube, skyPoint, Vignette, VoxStage } from "../kit/stage";
import { Badge, BlockWipe, CtaCard, type Cue, Flash, SampulTitle, Say, words } from "../kit/text";
import { box, easeOutBack, hash, lerp, orderBottomUp, orderScatter, Voxels, type V3, type Vox } from "../kit/voxel";
import { bush, cloud, flowers, house, terrain, tree, water } from "../kit/world";

export const CERITA_FRAMES = 1029;
export const CTA_FROM = 909;

// ---------------- dunia (dibuat sekali) ----------------
const POND: [number, number][] = [];
for (let x = -18; x <= -9; x++) for (let z = -6; z <= 3; z++) if (((x + 13.5) / 5) ** 2 + ((z + 1.5) / 4.2) ** 2 < 1) POND.push([x, z]);
const isPond = (x: number, z: number) => POND.some(([a, b]) => a === x && b === z);
const nearPond = (x: number, z: number) => !isPond(x, z) && POND.some(([a, b]) => Math.abs(a - x) <= 1 && Math.abs(b - z) <= 1);

const groundH = (x: number, z: number) => {
  const r = Math.hypot(x, z);
  if (r < 17 || z > 4) return 0;
  const n = Math.sin(x * 0.31) + Math.cos(z * 0.27) + Math.sin((x + z) * 0.17);
  return n > 1.1 ? 2 : n > 0.2 ? 1 : 0;
};

const BUSHES: V3[] = [
  [-6, 0, 14],
  [0, 0, 15],
  [6, 0, 14],
];
const TREES: [V3, number][] = [
  [[-11, 0, -10], 3],
  [[10, 0, -11], 4],
  [[17, 0, -6], 3],
  [[-15, 0, 9], 3],
  [[16, 0, -3], 3],
  [[-4, 0, -16], 4],
  [[-12, 0, 16], 3],
];

const useWorld = () =>
  useMemo(() => {
    const ground = terrain({
      half: 30,
      height: groundH,
      top: (x, z) => {
        if (isPond(x, z)) return null;
        if (nearPond(x, z)) return C.sand;
        const k = hash(x, z);
        return k > 0.86 ? C.grassLight : k < 0.18 ? C.grassDark : C.grass;
      },
    });
    const pond = water(POND, -0.7);
    const trees = TREES.flatMap(([p, h], i) => tree(p, h, i));
    const bushes = BUSHES.flatMap((p, i) => bush(p, 2, i + 3));
    const fl: [number, number][] = [];
    for (let i = 0; i < 70; i++) {
      const x = Math.round((hash(i, 21) - 0.5) * 40);
      const z = Math.round((hash(i, 22) - 0.5) * 40);
      if (Math.hypot(x, z) > SHELL_R + 2 && !isPond(x, z) && groundH(x, z) === 0) fl.push([x, z]);
    }
    const blooms = flowers(fl);
    const clouds = [cloud([-30, 26, -40], 5, 1), cloud([10, 30, -46], 4, 2), cloud([30, 24, -20], 4, 3), cloud([-40, 28, 10], 5, 4)].flat();
    // tanah yang tercabut saat kura-kura berdiri
    const rip: Vox[] = [];
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      const r = SHELL_R + 0.2 + hash(i, 41) * 1.2;
      rip.push({ p: [Math.cos(a) * r, 0.25, Math.sin(a) * r], c: hash(i, 42) > 0.5 ? C.dirt : C.grassDark, s: 0.55 + hash(i, 43) * 0.3 });
    }
    const h = house();
    const walls = orderBottomUp(h.walls);
    const roof = orderBottomUp(h.roof);
    const door = h.door.map((v, i) => ({ ...v, o: i }));
    const chimney: Vox[] = [
      { p: [1.6, 6.2, -1.4], c: C.brick, s: 0.8 },
      { p: [1.6, 7.0, -1.4], c: C.brick, s: 0.8 },
      { p: [1.6, 7.75, -1.4], c: C.stoneDark, s: 0.7 },
    ];
    const crates: Vox[] = box([4, 0, -1], [5, 1, 0], (x, y, z) => ((x + y + z) % 2 ? C.plank : C.plankDark)).map((v, i) => ({ ...v, p: [v.p[0], v.p[1] + 0.5, v.p[2]] as V3, o: i }));
    return { crates, ground, pond, trees, bushes, blooms, clouds, rip, floor: orderScatter(h.floor), walls, roof, door, lights: h.lights, chimney };
  }, []);

// ---------------- kamera (kunci per adegan) ----------------
const CAM: (readonly [number, Cam])[] = [
  // S1 hook: rendah, matahari di belakang rumah
  [0, K([0.8, 5.2, 1.4], 28, 0.6, 0.22, 25)],
  [103, K([0.8, 5.2, 1.4], 24, 0.48, 0.22, 25)],
  // S2 lebar, dunia terlihat
  [104, K([0.5, 3.5, 1.5], 50, 0.85, 0.44, 26)],
  [209, K([0.8, 4, 1.5], 42, 0.6, 0.36, 26)],
  // S3 dekat, Uli melempar kubus ke atap
  [222, K([2.2, 5.8, 1.4], 20, 0.45, 0.16, 38)],
  [281, K([2.0, 6.2, 1.2], 22, 0.75, 0.2, 38)],
  // S4 malam: wajah Uli -> semak bermata
  [282, K([1.4, 5.6, 3.4], 7.5, 1.05, 0.08, 40)],
  [304, K([1.4, 5.6, 3.6], 8, 1.15, 0.08, 40)],
  [336, K([0, 2.2, 10.5], 20, 1.9, 0.16, 40)],
  [366, K([0, 2.2, 11], 19, 1.95, 0.16, 40)],
  // S5 depan rumah: masuk, pintu, lampu, jendela
  [367, K([0, 5.6, 2.2], 22, 0.2, 0.16, 34)],
  [420, K([0.4, 5.6, 2.2], 20, 0.12, 0.14, 34)],
  [450, K([1, 5.5, 2.4], 9.5, 0.06, 0.06, 34)],
  // S6 goyang
  [479, K([1, 5.5, 2.4], 9, 0.06, 0.06, 34)],
  [543, K([0.6, 5.4, 2.2], 15, 0.2, 0.12, 34)],
  // S7 tarik mundur, bukit berdiri
  [544, K([0, 3.0, 0], 44, 1.3, 0.06, 32)],
  [635, K([0, 4.5, 0], 52, 1.15, 0.08, 32)],
  // S8 kepala keluar
  [636, K([0, 6.4, 5], 34, 0.08, 0.06, 34)],
  [698, K([0, 6.8, 4], 30, 0.2, 0.1, 34)],
  // S9 anak-anak keluar dari semak
  [699, K([0, 2.2, 11], 30, 0.2, 0.62, 36)],
  [809, K([0, 2.6, 10.5], 27, 0.1, 0.56, 36)],
  // S10 berjalan di bawah bintang
  [810, K([-5, 6.5, 0], 34, 0.12, 0.14, 32)],
  [908, K([4, 7, 0], 33, 0.25, 0.16, 32)],
  // S11 penutup
  [909, K([4, 7, 0], 33, 0.25, 0.16, 32)],
  [1029, K([10, 6, 0], 62, 0.4, 0.3, 32)],
];

const MOOD_KEYS = [
  [0, MOODS.sore],
  [110, { ...MOODS.sore, ...{ el: 0.25, top: "#4d6fc4", mid: "#ee9a7e", low: "#ffbf7a", sun: "#ffb070", sunI: 2.6 } }],
  [230, MOODS.senja],
  [300, MOODS.malam],
] as const;

// ---------------- teks (frame = detik VO x 30) ----------------
const CUES: Cue[] = [
  { from: -2, to: 50, words: words("Matahari mau tenggelam...", [-2, 17, 22]) },
  { from: 51, to: 103, words: words("...dan Uli belum punya rumah*!", [53, 61, 70, 76, 84]) },
  { from: 105, to: 209, words: words("Di dunia kotak ini, malam itu bahaya*.", [107, 111, 122, 134, 158, 169, 188]) },
  { from: 211, to: 281, words: words("Tembok! Atap! Cepat, cepat, cepat*!", [212, 230, 248, 257, 264]) },
  { from: 284, to: 365, words: words("Eh... mata siapa itu, di semak*?", [286, 310, 319, 332, 350, 353]), y: 470 },
  { from: 367, to: 413, words: words("Pintu ditutup.", [369, 380]) },
  { from: 415, to: 454, words: words("Lampu nyala.", [419, 430]) },
  { from: 456, to: 479, words: words("Aman*...", [460]) },
  { from: 481, to: 543, words: words("...tapi kok rumahnya goyang*?", [482, 492, 505, 519]) },
  { from: 545, to: 635, words: words("Ternyata bukit tempat Uli bikin rumah...", [546, 579, 589, 599, 607, 617]) },
  { from: 637, to: 698, words: words("...itu punggung kura-kura* raksasa*!", [638, 646, 656, 671]), size: 112 },
  { from: 700, to: 768, words: words("Dan mata di semak tadi?", [718, 725, 734, 738, 747]) },
  { from: 770, to: 809, words: words("Anak-anaknya*!", [775]), size: 120 },
  { from: 811, to: 908, words: words("Sekarang rumah Uli bisa jalan-jalan*.", [814, 834, 844, 866, 875]) },
];

// ---------------- pose Uli (koordinat punggung kura-kura: y 0 = permukaan atas) ----------------
type UliState = { pose: HeroPose; visible: boolean; throwing: boolean };
const uliAt = (f: number): UliState => {
  const b = blinkAt(f, 11);
  if (f < 104) {
    // lari membawa kubus, lalu menaruhnya di tembok
    const t = ramp(f, -10, 58, Easing.inOut(Easing.quad));
    const placing = ramp(f, 58, 68);
    const x = lerp(-2.0, 1.4, t);
    return {
      visible: true,
      throwing: false,
      pose: {
        pos: [x, 0, 3.0],
        yaw: lerp(Math.PI / 2, -Math.PI * 0.85, placing),
        walk: f * 0.42,
        walkAmp: f < 58 ? 0.9 : 0.9 * (1 - placing),
        hold: f < 62 ? C.plank : undefined,
        armL: { raise: f >= 62 ? lerp(1.6, 0.3, ramp(f, 62, 80)) : 0 },
        armR: { raise: f >= 62 ? lerp(1.6, 0.3, ramp(f, 62, 80)) : 0 },
        lean: f < 58 ? 0.22 : 0.05,
        face: f < 70 ? "fokus" : "takut",
        head: { yaw: f > 74 ? Math.sin(f * 0.12) * 0.35 + 0.5 : 0 },
        blink: b,
      },
    };
  }
  if (f < 210) {
    // lari ke tumpukan kubus yang berjatuhan, ambil satu, lari ke depan, lempar ke tembok, lari ke samping rumah
    const P: [number, number, number][] = [
      [104, 1.4, 3.0],
      [128, 3.7, -0.4],
      [138, 3.7, -0.4],
      [162, 3.0, 3.4],
      [174, 3.0, 3.4],
      [205, 3.3, 1.2],
    ];
    let i = 0;
    while (i < P.length - 2 && f > P[i + 1][0]) i++;
    const [fa, xa, za] = P[i];
    const [fb, xb, zb] = P[i + 1];
    const t = ramp(f, fa, fb);
    const moving = (xa !== xb || za !== zb) && t > 0 && t < 1;
    const yaw = xa !== xb || za !== zb ? Math.atan2(xb - xa, zb - za) : i === 1 ? Math.PI / 2 : -2.4;
    const holding = f >= 134 && f < 166;
    const throwing = f >= 164 && f < 176;
    return {
      visible: true,
      throwing: false,
      pose: {
        pos: [lerp(xa, xb, t), 0, lerp(za, zb, t)],
        yaw,
        walk: f * 0.45,
        walkAmp: moving ? 1 : 0,
        lean: moving ? 0.2 : 0,
        hold: holding ? C.plank : undefined,
        armL: { raise: throwing ? 2.8 : i === 1 ? 1.4 : 0.3, out: 0.2 },
        armR: { raise: throwing ? 2.8 : i === 1 ? 1.4 : 0.3, out: 0.2 },
        head: { yaw: moving ? 0 : Math.sin(f * 0.15) * 0.6, pitch: throwing ? -0.4 : -0.05 },
        jump: throwing ? Math.max(0, Math.sin((f - 164) * 0.3)) * 0.35 : 0,
        face: throwing ? "fokus" : "takut",
        blink: b,
      },
    };
  }
  if (f < 282) {
    // melempar kubus ke atap, tangan bergantian
    const ph = (f - 210) * 0.45;
    return {
      visible: true,
      throwing: true,
      pose: {
        pos: [3.4, 0, 1.2],
        yaw: -Math.PI / 2 + 0.9,
        jump: Math.max(0, Math.sin(ph)) * 0.25,
        armL: { raise: 2.2 + Math.sin(ph) * 0.8, out: 0.15 },
        armR: { raise: 2.2 - Math.sin(ph) * 0.8, out: 0.15 },
        lean: -0.12,
        head: { pitch: -0.35, yaw: -0.3 },
        face: "fokus",
        talk: 0.5 + 0.5 * Math.sin(f * 0.8),
        blink: b,
      },
    };
  }
  if (f < 366) {
    // berdiri di depan pintu, menoleh ke semak, takut
    const turn = ramp(f, 286, 300);
    return {
      visible: true,
      throwing: false,
      pose: {
        pos: [1.2, 0, 3.1],
        yaw: lerp(0.9, 0.35, turn),
        head: { yaw: lerp(0.6, -0.1, turn), pitch: 0.05 },
        armL: { raise: 0.9 + Math.sin(f * 0.3) * 0.05, out: -0.2 },
        armR: { raise: 0.9, out: -0.2 },
        lean: -0.08,
        face: f < 300 ? "kaget" : "takut",
        talk: f > 345 && f < 362 ? 0.6 : 0,
        blink: b,
      },
    };
  }
  if (f < 386) {
    // lari masuk pintu
    const t = ramp(f, 366, 385, Easing.in(Easing.quad));
    return {
      visible: true,
      throwing: false,
      pose: { pos: [lerp(1.4, 0, Math.min(1, t * 1.6)), 0, lerp(3.3, 0.6, t)], yaw: lerp(-2.4, Math.PI, ramp(f, 366, 372)), walk: f * 0.45, walkAmp: 1, lean: 0.25, face: "takut", blink: b },
    };
  }
  if (f < 436) return { visible: false, throwing: false, pose: { pos: [0, 0, 0] } };
  if (f < 640) {
    // wajah di jendela depan (x = 1)
    const peek = ramp(f, 436, 446, Easing.out(Easing.back(1.6)));
    const shaken = f >= 480;
    return {
      visible: true,
      throwing: false,
      pose: {
        pos: [1, lerp(-0.7, 0, peek), 1.32],
        yaw: 0,
        head: { yaw: shaken ? Math.sin(f * 0.5) * 0.25 : 0, roll: shaken ? Math.sin(f * 0.9) * 0.08 : Math.sin(f * 0.05) * 0.05 },
        face: f < 480 ? "lega" : "kaget",
        blink: f < 480 ? 1 : b,
      },
    };
  }
  if (f < 810) return { visible: false, throwing: false, pose: { pos: [0, 0, 0] } };
  // berdiri di punggung kura-kura, melambai ke kamera
  return {
    visible: true,
    throwing: false,
    pose: {
      pos: [-0.6, 0, 3.2],
      yaw: -Math.PI / 2 + 0.25,
      armR: { raise: 2.9 + Math.sin(f * 0.35) * 0.25, out: 0.5 + Math.sin(f * 0.35) * 0.25 },
      armL: { raise: 0.2, out: 0.1 },
      head: { yaw: 0.1, roll: Math.sin(f * 0.12) * 0.06 },
      face: "senang",
      talk: f > 860 && f < 900 ? 0.3 + 0.3 * Math.sin(f * 0.7) : 0,
      blink: b,
    },
  };
};

// ---------------- kura-kura ----------------
/** menguap: naik 10 frame, tahan, turun 10 frame. */
const yawnAt = (f: number, at: number) => ramp(f, at, at + 10) * (1 - ramp(f, at + 24, at + 34));

const turtleAt = (f: number) => {
  if (f < 810) {
    const legs = 2.4 * ramp(f, 562, 622, Easing.inOut(Easing.cubic));
    const head = f < 636 ? 0 : easeOutBack(ramp(f, 636, 650, Easing.linear), 1.6);
    const eyes = f < 650 ? 0 : ramp(f, 650, 660) * (1 - (f > 684 && f < 690 ? 1 - Math.abs(f - 687) / 3 : 0));
    const shake = f >= 480 && f < 630 ? (f < 548 ? 0.06 + 0.06 * ramp(f, 480, 540) : 0.14 * (1 - ramp(f, 600, 630))) : 0;
    const headYaw = f > 760 ? -0.25 * ramp(f, 760, 790) : 0;
    const headPitch = f > 700 ? 0.25 * ramp(f, 700, 730) : 0;
    return { pos: [0, 0, 0] as V3, yaw: 0, legs, head, eyes, shake, walk: 0, walkAmp: 0, headYaw, headPitch: headPitch - yawnAt(f, 742) * 0.35, yawn: yawnAt(f, 742) };
  }
  const x = lerp(-9, 9, ramp(f, 810, 1029, Easing.linear));
  return { pos: [x, 0, 0] as V3, yaw: Math.PI / 2, legs: 2.4, head: 1, eyes: 1 - (f % 80 < 4 ? 0.9 : 0), shake: 0, walk: f * 0.17, walkAmp: 1, headYaw: Math.sin(f * 0.04) * 0.15, headPitch: 0.05 - yawnAt(f, 872) * 0.35, yawn: yawnAt(f, 872) };
};

const babiesAt = (f: number): { pos: V3; yaw: number; walk: number; amp: number; eyes: number }[] =>
  BUSHES.map((b, i) => {
    if (f < 810) {
      // di semak menghadap bukit; keluar mulai 712
      const go = ramp(f, 712 + i * 8, 800 + i * 6, Easing.inOut(Easing.quad));
      const eyesOn = f < 300 ? 0 : ramp(f, 300 + i * 9, 306 + i * 9);
      const bl = (f + i * 23) % 70 < 3 ? 0.1 : 1;
      return { pos: [b[0] * lerp(1, 0.5, go), 0, lerp(b[2] - 0.5, 11.4 + Math.abs(b[0]) * 0.1, go)], yaw: Math.PI, walk: f * 0.3, amp: go > 0 && go < 1 ? 1 : 0, eyes: eyesOn * bl };
    }
    // berbaris mengikuti induknya
    const tx = lerp(-9, 9, ramp(f, 810, 1029, Easing.linear));
    return { pos: [tx - 11 - i * 3.6, 0, 2.5 - i * 1.6], yaw: Math.PI / 2, walk: f * 0.33 + i, amp: 1, eyes: 1 };
  });

// ---------------- komponen ----------------
export const RumahCerita: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return <RumahScene f={f} width={width} height={height} />;
};

/** Seluruh dunia cerita pada frame f. camOverride + text=false dipakai sampul. */
const RumahScene: React.FC<{ f: number; width: number; height: number; camOverride?: Cam; text?: boolean }> = ({ f, width, height, camOverride, text = true }) => {
  const Wd = useWorld();
  const mood = moodAt(f, MOOD_KEYS);
  const quake = f >= 480 && f < 625 ? (f < 548 ? 0.08 : 0.16 * (1 - ramp(f, 595, 625))) : 0;
  const cam = camOverride ?? shakeCam(camPath(f, CAM), f, quake);
  const uli = uliAt(f);
  const T = turtleAt(f);
  const babies = babiesAt(f);
  const lampOn = f >= 414;
  const wide = cam.dist > 40;
  const shadowCenter: V3 = f >= 810 ? [T.pos[0], 2, 0] : f >= 699 && f < 810 ? [0, 0, 9] : f >= 282 && f < 366 && f > 330 ? [0, 0, 10] : [0, 3, 1];
  // matahari terlihat di belakang rumah (S1-S2): arah kebalikan kamera, tenggelam pelan
  const sunAt = skyPoint(cam, -0.06, lerp(0.05, -0.12, ramp(f, 0, 209)));
  const moonAt = skyPoint(cam, 0.12, 0.24);
  const night = mood.stars > 0.5;
  // anak kura-kura yang mengintip jendela samping di punggung induk (S10-S11): bergantian mengintip & menoleh ke kamera
  const peekTurn = Math.floor((f - 810) / 24) % 2 === 1;
  const peekX = -3.15 + Math.sin(f * 0.25) * 0.12;
  // atap dilempar dari tangan Uli (S3)
  const hand: V3 = [3.1, 2.2, 1.3];
  const roofBuild = { from: 214, every: 0.62, dur: 12, origin: hand, arc: 2.6 };
  const lights = Wd.lights.filter((v) => !(v.p[0] === 1 && v.p[2] === 2 && uli.visible && f < 640));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <VoxStage width={width} height={height} cam={cam} mood={mood} frame={f} shadowCenter={shadowCenter} shadowExtent={wide ? 26 : 15} fog={wide ? [55, 160] : [40, 130]} rim={night ? 1.6 : 0} brighten={night ? 1.12 : 1}>
        {f < 300 ? <SkyCube m={mood} at={sunAt} color={"#ffb45e"} size={11} spin={0.4} /> : null}
        {f >= 282 ? <SkyCube m={mood} at={moonAt} color={"#f6f8ff"} size={11} spin={0.2} /> : null}
        <Voxels list={Wd.ground} frame={f} />
        <Voxels list={Wd.pond} frame={f} opacity={0.85} roughness={0.3} shadow={false} />
        <Voxels list={Wd.trees} frame={f} />
        <Voxels list={Wd.bushes} frame={f} />
        <Voxels list={Wd.blooms} frame={f} jitter={0} />
        <Voxels list={Wd.clouds} frame={f} shadow={false} jitter={0} />
        {f >= 540 && f < 700 ? <Voxels list={Wd.rip} frame={f} crumble={{ from: 562, origin: [0, -1, 0], power: 4, up: 7 }} /> : null}
        <GiantTurtle pose={{ ...T, frame: f }}>
          <Voxels list={Wd.floor} frame={f} build={{ from: -70, every: 1.2, dur: 8 }} />
          <Voxels list={Wd.walls} frame={f} build={{ from: -24, every: 4.4, dur: 10, drop: 3 }} />
          <Voxels list={Wd.roof} frame={f} build={roofBuild} />
          <Voxels list={Wd.chimney} frame={f} build={{ from: 262, every: 4, dur: 8 }} crumble={{ from: 505, origin: [0, 4, 0], power: 3, up: 4, gravity: 18 }} />
          {f >= 386 ? <Voxels list={Wd.door} frame={f} build={{ from: 386, every: 4, dur: 8, drop: 1.5 }} /> : null}
          {lampOn ? <Voxels list={lights} frame={f} build={{ from: 414, every: 2, dur: 6, drop: 0 }} glow={2.4} /> : null}
          {lampOn ? <pointLight position={[0, 1.6, 0]} color={C.lamp} intensity={18 * ramp(f, 414, 424)} distance={9} decay={1.6} /> : null}
          {lampOn ? <pointLight position={[0, 2.2, 3.4]} color={C.lamp} intensity={8 * ramp(f, 414, 424)} distance={7} decay={1.6} /> : null}
          {uli.visible ? <Hero pose={uli.pose} /> : null}
          {f >= 810 ? <BabyTurtle pos={[peekX, 0, 0.1]} yaw={peekTurn ? -Math.PI / 2 + 0.3 : Math.PI / 2} frame={f} scale={0.6} headTilt={peekTurn ? 0 : Math.sin(f * 0.3) * 0.15} glow={1.6} /> : null}
          {f >= 104 && f < 215 ? <Voxels list={Wd.crates} frame={f} build={{ from: 112, every: 3, dur: 10, drop: 9 }} /> : null}
        </GiantTurtle>
        {babies.map((b, i) => (
          <BabyTurtle key={i} pos={b.pos} yaw={b.yaw} walk={b.walk} walkAmp={b.amp} frame={f} eyes={b.eyes} glow={f < 699 ? 3 : 1.6} />
        ))}
      </VoxStage>
      <Vignette k={night ? 0.3 : 0.28} />
      {text ? (
        <>
      <Flash f={f} at={636} len={7} />
      <BlockWipe f={f} at={104} width={width} height={height} />
      <BlockWipe f={f} at={282} width={width} height={height} />
      <BlockWipe f={f} at={544} width={width} height={height} />
      <BlockWipe f={f} at={699} width={width} height={height} />
      <BlockWipe f={f} at={810} width={width} height={height} />
      <Say f={f} cues={CUES} />
      <Badge />
      <CtaCard f={f} from={CTA_FROM} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

/** Pilot 3,5 dtk = adegan hook (frame 0-104) tanpa audio. */
export const PILOT_FRAMES = 104;

/** Sampul feed 1080x1350: kura-kura berjalan membawa rumah Uli + judul besar. */
export const RumahSampul: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      <RumahScene f={866} width={width} height={height} camOverride={K([-0.5, 9.5, 0], 50, 0.62, 0.16, 30)} text={false} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(14,12,40,0.55) 0%, rgba(14,12,40,0) 38%)' }} />
      <SampulTitle top="RUMAHNYA" bottom="BISA JALAN?!" tag="Dunia Kotak 3D" />
    </AbsoluteFill>
  );
};
