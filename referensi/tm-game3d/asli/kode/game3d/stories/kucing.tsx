/**
 * Cerita contoh gaya Karakter 3D Game: "Otot Baja" (komedi, 18 detik, tanpa suara).
 * Bang Kekar baru pulang nge-gym, pamer otot ke dua temannya di warung. Seekor anak kucing datang dan
 * mengeong; dia menjerit dan melompat ke atas bangku. Teman-temannya tertawa terpingkal-pingkal.
 *
 * Beat (frame @30 fps):
 *   0-75    A  medium 3/4: menepuk lengan (PLAK) lalu pamer bisep kiri ke kamera. "LIHAT NIH" / "OTOT ASLI"
 *   76-167  B  dari balik bahu teman: pamer dua bisep, dada memantul. "KEKAR!"; zoom cepat ke muka sombong.
 *              Pak Kumis mengangkat gelas es teh, Mas Poni mengacungkan jempol sambil makan kerupuk.
 *   168-247 C  kamera rendah di jalan: anak kucing berjalan masuk, berhenti, mendongak. "TIBA-TIBA..." "meong~"
 *   248-299 D  close-up reaksi dari bawah: sombong -> kaget, zoom punch. "HAH?!"
 *   300-379 E  lebar: menjerit, melompat ke bangku, jongkok gemetar; teman kaget, es teh muncrat. "AAAAA!" "BRAK!"
 *   380-454 F  dua teman tertawa terpingkal (menunjuk, pegang perut), zoom cepat ke muka mereka. "WKWKWK"
 *   455-539 G  serong rendah, kucing di depan: dia malu memeluk badan di bangku, kucing mengeong, dia kaget lagi. "OTOT BAJA" / "NYALI KERUPUK"
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { ARM, LEG, seated, track, type Key } from "../kit/act";
import { camAt, CutsceneCamera, type Shot } from "../kit/camera";
import { BANG_KEKAR, MAS_PONI, PAK_KUMIS, useCastReady } from "../kit/cast";
import { blinkAt, bounce, clamp01, easeOut, jumpArc, lerp, mix3, ramp, shiver, type V3 } from "../kit/motion";
import { Grade, PopWord, Sfx, WhipFilter } from "../kit/overlay";
import { SIANG, SunRig, WarungGang } from "../kit/places";
import { Bench, BENCH_H, EsTeh, Kerupuk, Kitten, type CatPose } from "../kit/props";
import { ContactShadow, GangDressing } from "../kit/dressing";
import { basePose, Character, type Pose } from "../kit/rig";

export const DURATION = 540;

// ---------------------------------------------------------------- tata letak
const BENCH: V3 = [-0.7, 0, -0.55];
const KEKAR_POS: V3 = [0.95, 0, 0.15];
const KEKAR_YAW = -0.95;
const LAND: V3 = [0.12, 0, -0.68]; // titik mendarat di atas bangku
const KUMIS_POS: V3 = [-1.5, 0, -0.55];
const PONI_POS: V3 = [-0.85, 0, -0.55];

// ---------------------------------------------------------------- Bang Kekar
const kekarKeys = (): Key[] => {
  const b = basePose(KEKAR_POS, KEKAR_YAW);
  const stand: Pose = { ...b, expr: "sombong", legL: LEG.berdiri, legR: { ...LEG.berdiri, spread: 0.1 } };
  const kiss: Pose = { ...stand, expr: "cium", armL: { raise: 1.2, fwd: -0.75, twist: 1.45, elbow: 2.3, wrist: -0.4, wristSide: 0.2, hand: "kepal" }, armR: ARM.pinggang, headYaw: 1.25, headPitch: 0.2, headRoll: 0.3, twist: 0.1, side: 0.06, flex: 1 };
  const single: Pose = { ...stand, armL: ARM.bisep, armR: ARM.pinggang, headYaw: 0.55, headPitch: 0.05, twist: -0.1, side: 0.05, flex: 1 };
  const singleLook: Pose = { ...single, headYaw: -0.25, headPitch: -0.05, expr: "sombong" };
  const dbl: Pose = { ...stand, armL: ARM.bisep, armR: ARM.bisep, legL: LEG.kuda, legR: LEG.kuda, flex: 1, headPitch: -0.12, headYaw: -0.35, lean: -0.05 };
  const dblSmug: Pose = { ...dbl, headYaw: -0.6, headRoll: -0.1, headPitch: 0.0 };
  const shock: Pose = { ...dbl, expr: "kaget", headYaw: 0.95, headPitch: 0.5, twist: 0.3, flex: 0.2, lean: -0.08, armL: { raise: 1.9, fwd: -0.1, twist: 1.45, elbow: 1.0, hand: "buka" }, armR: { raise: 1.9, fwd: -0.1, twist: 1.45, elbow: 1.0, hand: "buka" } };
  const scared: Pose = { ...stand, expr: "teriak", armL: ARM.kepalDagu, armR: ARM.kepalDagu, headYaw: 0.9, headPitch: 0.35, twist: 0.35, lean: -0.15, legL: LEG.jinjit, legR: LEG.jinjit };
  const onBench: Pose = { ...basePose(LAND, 0.25), ground: BENCH_H, expr: "takut", armL: ARM.kepalDagu, armR: ARM.kepalDagu, legL: LEG.jongkok, legR: LEG.jongkok, lean: 0.25, headPitch: 0.45, headYaw: 0.2 };
  const screamBench: Pose = { ...onBench, expr: "teriak", armL: { ...ARM.tunjuk, fwd: -1.0, raise: 0.2 }, headPitch: 0.4 };
  const hug: Pose = { ...onBench, expr: "takut", armL: ARM.peluk, armR: ARM.peluk, headPitch: 0.3, headYaw: 0.35 };
  const shy: Pose = { ...onBench, expr: "malu", armL: { ...ARM.peluk, fwd: -0.55, elbow: 1.6 }, armR: { ...ARM.peluk, fwd: -0.55, elbow: 1.6 }, headPitch: 0.35, headYaw: 0.25, headRoll: -0.15, lean: 0.22 };
  const flinch: Pose = { ...onBench, expr: "teriak", armL: ARM.kepalDagu, armR: ARM.kepalDagu, lean: -0.05, headPitch: 0.15, headYaw: 0.3 };
  return [
    { f: 0, p: kiss },
    { f: 14, p: kiss },
    { f: 24, p: single, in: 8 },
    { f: 46, p: singleLook, in: 8 },
    { f: 86, p: dbl, in: 8 },
    { f: 126, p: dblSmug, in: 6 },
    { f: 250, p: dblSmug },
    { f: 256, p: shock, in: 5 },
    { f: 288, p: shock },
    { f: 298, p: scared, in: 7 },
    { f: 304, p: scared },
  ].concat([
    // lompatan diatur terpisah (304-328); di sini pose sesudah mendarat
    { f: 330, p: onBench, in: 2 },
    { f: 346, p: screamBench, in: 5 },
    { f: 372, p: screamBench },
    { f: 384, p: hug, in: 8 },
    { f: 440, p: hug },
    { f: 452, p: shy, in: 8 },
    { f: 500, p: shy },
    { f: 505, p: flinch, in: 4 },
  ]);
};
const KEKAR_KEYS = kekarKeys();

export const kekarPose = (f: number): Pose => {
  let p = track(f, KEKAR_KEYS);
  // lompatan ke bangku
  if (f >= 304 && f < 330) {
    const t = ramp(f, 304, 328, (x) => x);
    const pos = jumpArc(easeOut(t), KEKAR_POS, LAND, 0.42);
    const b = track(303, KEKAR_KEYS);
    const air = Math.sin(t * Math.PI);
    p = {
      ...b,
      pos: [pos[0], pos[1], pos[2]],
      ground: BENCH_H * clamp01((t - 0.35) / 0.4),
      yaw: lerp(KEKAR_YAW, 0.25, easeOut(t)),
      armL: { ...ARM.angkatTinggi, raise: 2.2 + air * 0.4 },
      armR: { ...ARM.angkatTinggi, raise: 2.3 + air * 0.3 },
      legL: { ...LEG.tekuk, knee: 0.6 + air * 1.1, swing: -0.3 - air * 0.7 },
      legR: { ...LEG.tekuk, knee: 0.5 + air * 1.2, swing: -0.2 - air * 0.8 },
      expr: "teriak",
      headPitch: 0.1,
    };
  }
  // hidup: napas, kedip, pompa otot, getar takut
  const pump = bounce(f, 92, 12, 3) + bounce(f, 20, 10, 2) * 0.7;
  const flex = (p.flex ?? 0) * (0.75 + 0.25 * pump);
  const fear = f >= 330 ? 1 : 0;
  return {
    ...p,
    flex,
    breath: f / 70,
    blink: p.expr !== "teriak" && blinkAt(f, 1),
    lean: p.lean + (f > 86 && f < 250 ? bounce(f, 92, 12, 3) * -0.04 : 0),
    headRoll: p.headRoll + fear * shiver(f, 2.1) * 0.05,
    headYaw: p.headYaw + (f >= 330 && f < 440 ? shiver(f, 1.3, 2) * 0.12 : 0),
    bodyShake: fear * (f < 450 ? 1 : 0.4),
    pos: [p.pos[0] + fear * shiver(f, 2.9) * 0.008, p.pos[1] + (f > 86 && f < 250 ? bounce(f, 92, 12, 3) * 0.012 : 0), p.pos[2]],
  };
};

// ---------------------------------------------------------------- Pak Kumis (gelas es teh di tangan kanan)
const KUMIS_KEYS: Key[] = (() => {
  const b = seated({ ...basePose(KUMIS_POS, 0.45), armL: ARM.diLutut, armR: ARM.gelasPangku, expr: "netral", headYaw: 0.35 }, BENCH_H);
  const sip: Pose = { ...b, armR: ARM.gelasMinum, headPitch: 0.12, headYaw: 0.25, expr: "netral" };
  const watch: Pose = { ...b, headYaw: 0.55, headPitch: -0.05, expr: "senyum" };
  const toast: Pose = { ...watch, armR: ARM.gelasAngkat, headPitch: -0.1, lean: -0.05, expr: "senyum" };
  const look: Pose = { ...b, headYaw: 0.75, headPitch: 0.15, expr: "netral", lean: 0.1 };
  const startle: Pose = { ...b, lean: -0.22, headPitch: -0.15, headYaw: 0.5, armL: { ...ARM.diLutut, fwd: -1.0, elbow: 1.5, hand: "buka" }, expr: "kaget" };
  const laugh: Pose = { ...b, expr: "ketawa", headPitch: -0.12, headYaw: 0.5, lean: -0.1, armL: ARM.tunjuk, legL: LEG.dudukLebar, legR: LEG.dudukLebar };
  const laugh2: Pose = { ...laugh, armL: ARM.diLutut, lean: 0.25, headPitch: 0.1 };
  return [
    { f: 0, p: sip },
    { f: 26, p: sip },
    { f: 38, p: watch, in: 10 },
    { f: 96, p: watch },
    { f: 106, p: toast, in: 9 },
    { f: 150, p: toast },
    { f: 162, p: b, in: 10 },
    { f: 200, p: b },
    { f: 212, p: look, in: 10 },
    { f: 300, p: look },
    { f: 307, p: startle, in: 5 },
    { f: 345, p: startle },
    { f: 356, p: laugh, in: 8 },
    { f: 410, p: laugh },
    { f: 420, p: laugh2, in: 8 },
    { f: 470, p: laugh2 },
    { f: 480, p: laugh, in: 8 },
  ];
})();

const kumisPose = (f: number): Pose => {
  const p = track(f, KUMIS_KEYS);
  const lol = f >= 352 ? 1 : 0;
  const slap = lol * Math.max(0, Math.sin(f * 0.55)) * (f > 418 && f < 474 ? 1 : 0);
  return {
    ...p,
    breath: f / 80 + 0.3,
    blink: p.expr !== "ketawa" && blinkAt(f, 2),
    lean: p.lean + lol * Math.sin(f * 0.7) * 0.06,
    headPitch: p.headPitch + lol * Math.sin(f * 0.7 + 1) * 0.1 + (f < 30 ? Math.sin(f * 0.4) * 0.02 : 0),
    headYaw: p.headYaw + (f > 40 && f < 96 ? Math.sin(f * 0.18) * 0.06 : 0),
    armL: { ...p.armL, elbow: p.armL.elbow + slap * 0.45 },
  };
};

// ---------------------------------------------------------------- Mas Poni (kerupuk di tangan kiri)
const PONI_KEYS: Key[] = (() => {
  const b = seated({ ...basePose(PONI_POS, 0.5), armL: ARM.pegangDepan, armR: ARM.diLutut, expr: "netral", headYaw: 0.3 }, BENCH_H);
  const bite: Pose = { ...b, armL: ARM.gigit, headPitch: 0.08, headYaw: 0.1, expr: "netral" };
  const chew: Pose = { ...b, headYaw: 0.45, expr: "senyum" };
  const thumb: Pose = { ...chew, armR: ARM.jempol, lean: 0.05, headYaw: 0.5, expr: "senyum" };
  const aww: Pose = { ...b, headYaw: 0.9, headPitch: 0.25, lean: 0.12, expr: "senyum" };
  const startle: Pose = { ...b, lean: -0.25, headPitch: -0.2, headYaw: 0.45, armR: { ...ARM.diLutut, fwd: -1.2, elbow: 1.8, hand: "buka" }, expr: "kaget" };
  const laugh: Pose = { ...b, expr: "ketawa", armR: ARM.pegangPerut, lean: 0.32, headPitch: -0.12, headYaw: 0.35, legL: LEG.dudukLebar, legR: LEG.dudukLebar };
  const laughUp: Pose = { ...laugh, lean: 0.05, headPitch: -0.15 };
  return [
    { f: 0, p: chew },
    { f: 14, p: bite, in: 10 },
    { f: 22, p: bite },
    { f: 34, p: chew, in: 9 },
    { f: 58, p: bite, in: 10 },
    { f: 64, p: bite },
    { f: 76, p: chew, in: 9 },
    { f: 98, p: thumb, in: 8 },
    { f: 150, p: thumb },
    { f: 160, p: chew, in: 9 },
    { f: 200, p: chew },
    { f: 210, p: aww, in: 10 },
    { f: 300, p: aww },
    { f: 307, p: startle, in: 5 },
    { f: 345, p: startle },
    { f: 354, p: laugh, in: 8 },
    { f: 400, p: laugh },
    { f: 410, p: laughUp, in: 8 },
    { f: 440, p: laughUp },
    { f: 450, p: laugh, in: 8 },
  ];
})();

const poniPose = (f: number): Pose => {
  const p = track(f, PONI_KEYS);
  const lol = f >= 352 ? 1 : 0;
  const chewing = f < 300 && p.expr !== "kaget" ? Math.abs(Math.sin(f * 0.45)) * 0.04 : 0;
  return {
    ...p,
    breath: f / 75 + 0.6,
    blink: p.expr !== "ketawa" && blinkAt(f, 3),
    headPitch: p.headPitch + chewing + lol * Math.sin(f * 0.8) * 0.08,
    lean: p.lean + lol * Math.sin(f * 0.8 + 0.5) * 0.07,
    side: lol * Math.sin(f * 0.4) * 0.05,
  };
};
const poniBites = (f: number) => (f >= 22 ? 1 : 0) + (f >= 64 ? 1 : 0);

// ---------------------------------------------------------------- anak kucing
const CAT_A: V3 = [2.2, 0, -0.9];
const CAT_B: V3 = [1.12, 0, 1.02];
const CAT_C: V3 = [0.72, 0, 0.42];
const catPose = (f: number): CatPose => {
  const enter = ramp(f, 168, 222, (x) => x);
  const approach = ramp(f, 352, 392, (x) => x);
  let pos = mix3(CAT_A, CAT_B, enter);
  let yaw = Math.atan2(CAT_B[0] - CAT_A[0], CAT_B[2] - CAT_A[2]);
  let moving = f > 168 && f < 224 ? 1 : 0;
  if (f >= 352) {
    pos = mix3(CAT_B, CAT_C, approach);
    yaw = Math.atan2(CAT_C[0] - CAT_B[0], CAT_C[2] - CAT_B[2]);
    moving = f < 394 ? 1 : 0;
  }
  // menatap Bang Kekar
  const kek = f < 304 ? KEKAR_POS : LAND;
  const want = Math.atan2(kek[0] - pos[0], kek[2] - pos[2]);
  const look = moving ? 0 : Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
  const sit = f > 228 && f < 352 ? ramp(f, 228, 238) : f > 398 ? ramp(f, 398, 410) : 0;
  const meow = (f >= 212 && f < 226) || (f >= 238 && f < 248) || (f >= 362 && f < 372) || (f >= 500 && f < 514);
  return {
    pos,
    yaw: yaw + (moving ? 0 : look * 0.5),
    walk: f * 0.42,
    moving,
    sit,
    headYaw: look * 0.6,
    headPitch: moving ? 0 : -0.45,
    meow,
    blink: blinkAt(f, 5),
    tail: f * 0.12,
    lick: f > 420 && f < 470 ? Math.abs(Math.sin((f - 420) * 0.25)) : 0,
  };
};

// ---------------------------------------------------------------- kamera
const SHOTS: Shot[] = [
  { from: 0, pos: [[0.5, 1.5, 2.15], [0.6, 1.5, 1.9]], look: [[0.92, 1.42, 0.15], [0.92, 1.5, 0.15]], fov: [36, 33], punch: { at: 14, fov: 28, len: 6 } },
  {
    from: 76,
    whipDir: 1,
    pos: [[-2.4, 1.78, -0.98], [-2.25, 1.75, -0.95]],
    look: [[0.9, 1.38, 0.15], [0.9, 1.42, 0.15]],
    fov: [38, 35],
    punch: { at: 128, fov: 16, look: [0.92, 1.6, 0.17], len: 7 },
  },
  { from: 168, whipDir: -1, pos: [[3.15, 0.3, 0.05], [3.0, 0.32, 0.35]], look: [[1.4, 0.32, -0.45], [1.15, 0.32, 1.0]], fov: [46, 42] },
  { from: 248, whipDir: 1, pos: [[1.3, 0.5, 1.2], [1.28, 0.55, 1.15]], look: [[0.95, 1.5, 0.2], [0.95, 1.55, 0.2]], fov: [46, 42], punch: { at: 255, fov: 27, look: [0.93, 1.68, 0.18], len: 6 } },
  {
    from: 300,
    whipDir: -1,
    pos: [[2.2, 1.62, 3.0], [2.0, 1.58, 2.8]],
    look: [[-0.6, 0.85, -0.5], [-0.6, 0.9, -0.5]],
    fov: [56, 52],
    shake: [
      { at: 304, len: 14, amp: 0.025 },
      { at: 329, len: 12, amp: 0.05 },
    ],
  },
  { from: 380, whipDir: 1, pos: [[0.05, 1.15, 1.5], [0.0, 1.13, 1.38]], look: [[-1.17, 1.02, -0.55], [-1.17, 1.05, -0.55]], fov: [50, 46], punch: { at: 414, fov: 37, look: [-1.18, 1.18, -0.55], len: 7 }, shake: [{ at: 384, len: 60, amp: 0.006 }] },
  { from: 455, whipDir: -1, pos: [[2.45, 1.05, 1.45], [2.25, 1.05, 1.3]], look: [[0.05, 0.78, -0.25], [0.05, 0.82, -0.25]], fov: [52, 49], shake: [{ at: 505, len: 10, amp: 0.03 }] },
];

// ---------------------------------------------------------------- bayangan kontak
const Shadows: React.FC<{ f: number; kekar: Pose }> = ({ f, kekar }) => {
  const cat = catPose(f);
  const g = kekar.ground ?? 0;
  const lift = kekar.pos[1];
  return (
    <>
      <ContactShadow p={[BENCH[0], 0, BENCH[2]]} r={1.3} stretch={0.2} />
      <ContactShadow p={[kekar.pos[0], g + (g > 0 ? 0.002 : 0), kekar.pos[2] + 0.04]} r={0.3} stretch={0.75} lift={lift} />
      {[KUMIS_POS, PONI_POS].map((p, i) => (
        <ContactShadow key={i} p={[p[0] + 0.12, 0, p[2] + 0.42]} r={0.24} stretch={0.7} />
      ))}
      <ContactShadow p={[cat.pos[0], 0, cat.pos[2]]} r={0.13} stretch={1.2} yaw={-cat.yaw} />
    </>
  );
};

// ---------------------------------------------------------------- adegan
const Scene: React.FC<{ f: number }> = ({ f }) => {
  const ready = useCastReady([BANG_KEKAR, PAK_KUMIS, MAS_PONI]);
  const cam = camAt(SHOTS, f, DURATION);
  const kekar = kekarPose(f);
  const splash = f >= 306 && f < 330 ? ramp(f, 306, 328, (x) => x) : 0;
  return (
    <>
      <CutsceneCamera state={cam} />
      <SunRig sun={SIANG} focus={[0, 0.8, 0]} />
      {ready ? (
        <>
          <WarungGang sachetSway={f * 0.08} />
          <GangDressing f={f} />
          <Bench p={BENCH} len={2.4} jolt={bounce(f, 328, 10, 1)} />
          <Shadows f={f} kekar={kekar} />
          <Character spec={BANG_KEKAR} pose={kekar} />
          <Character spec={PAK_KUMIS} pose={kumisPose(f)} holdR={{ node: <EsTeh level={f < 30 ? 0.85 - f * 0.002 : 0.79} splash={splash} />, upright: true }} />
          <Character spec={MAS_PONI} pose={poniPose(f)} holdL={{ node: <Kerupuk bite={poniBites(f)} />, upright: true, offset: [-0.05, -0.085, 0.03] }} />
          <Kitten pose={catPose(f)} scale={1.25} />
        </>
      ) : null}
    </>
  );
};

/** Caption & efek bunyi (posisi layar 1080x1920). */
const Words: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Sfx f={f} start={3} end={22} text="MUACH!" x={640} y={760} size={92} color="#ff8fb0" />
    <PopWord f={f} start={1} end={36} text="LIHAT NIH" y={1330} size={140} />
    <PopWord f={f} start={38} end={74} text="OTOT ASLI" y={1330} size={140} />
    <PopWord f={f} start={88} end={164} text="KEKAR!" y={1300} size={230} />
    <Sfx f={f} start={92} end={128} text="dug dug" x={880} y={800} size={70} color="#ffffff" tilt={6} />
    <Sfx f={f} start={132} end={164} text="✦ ting ✦" x={300} y={600} size={70} color="#fff3a0" tilt={-6} />
    <PopWord f={f} start={176} end={214} text="TIBA-TIBA..." y={520} size={120} />
    <Sfx f={f} start={212} end={246} text="meong~" x={640} y={880} size={96} color="#ffb4c8" tilt={-10} />
    <PopWord f={f} start={258} end={299} text="HAH?!" y={1420} size={230} />
    <PopWord f={f} start={303} end={346} text="AAAAA!" y={520} size={190} color="#ffffff" />
    <Sfx f={f} start={328} end={350} text="BRAK!" x={600} y={1260} size={110} color="#ffd23a" tilt={8} />
    <PopWord f={f} start={348} end={380} text="KUCING!!" y={520} size={160} />
    <Sfx f={f} start={362} end={378} text="meong" x={840} y={1500} size={70} color="#ffb4c8" />
    <PopWord f={f} start={386} end={452} text="WKWKWK" y={480} size={150} />
    <Sfx f={f} start={392} end={450} text="hahaha!" x={250} y={1300} size={78} color="#ffd23a" tilt={-12} />
    <Sfx f={f} start={404} end={452} text="ngakak" x={840} y={1420} size={72} color="#ffd23a" tilt={10} />
    <PopWord f={f} start={458} end={497} text="OTOT BAJA" y={1240} size={150} />
    <PopWord f={f} start={499} end={541} text={"NYALI\nKERUPUK"} y={1200} size={160} color="#ffe14a" />
    <Sfx f={f} start={502} end={530} text="meong" x={300} y={1700} size={76} color="#ffb4c8" tilt={-6} />
  </>
);

export const Kucing: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = camAt(SHOTS, f, DURATION);
  const blur = cam.blur;
  return (
    <AbsoluteFill style={{ backgroundColor: "#a9cdef" }}>
      <WhipFilter amount={blur} />
      <AbsoluteFill style={{ filter: blur > 0.02 ? "url(#whipblur)" : undefined }}>
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.05, far: 120, position: [0, 1.5, 4] }}>
          <Scene f={f} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Grade />
      <Words f={f} />
    </AbsoluteFill>
  );
};

/** Sampul 1080x1350: dia jongkok ketakutan di bangku, kucing di depan, judul besar. */
export const KucingCover: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#a9cdef" }}>
      <ThreeCanvas width={1080} height={1350} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.05, far: 120, position: [0, 1.5, 4] }}>
        <CoverScene />
      </ThreeCanvas>
      <Grade />
      <PopWord f={40} start={0} end={9999} text="OTOT BAJA" y={130} size={130} />
      <PopWord f={40} start={0} end={9999} text={"NYALI KERUPUK"} y={1250} size={100} color="#ffe14a" />
    </AbsoluteFill>
  );
};

const CoverScene: React.FC = () => {
  const f = 362;
  const ready = useCastReady([BANG_KEKAR, PAK_KUMIS, MAS_PONI]);
  return (
    <>
      <CutsceneCamera state={{ pos: [1.8, 1.0, 2.3], look: [-0.25, 0.92, -0.4], fov: 60, blur: 0, roll: 0 }} />
      <SunRig sun={SIANG} focus={[0, 0.8, 0]} />
      {ready ? (
        <>
          <WarungGang sachetSway={2} />
          <GangDressing f={f} />
          <Bench p={BENCH} len={2.4} />
          <Shadows f={f} kekar={kekarPose(f)} />
          <Character spec={BANG_KEKAR} pose={kekarPose(f)} />
          <Character spec={PAK_KUMIS} pose={kumisPose(400)} holdR={{ node: <EsTeh level={0.75} />, upright: true }} />
          <Character spec={MAS_PONI} pose={poniPose(400)} holdL={{ node: <Kerupuk bite={2} />, upright: true, offset: [-0.05, -0.085, 0.03] }} />
          <Kitten pose={{ ...catPose(f), pos: [0.62, 0, 0.6], yaw: -2.75, headYaw: 0.35, headPitch: -0.5, meow: true, sit: 1, moving: 0 }} scale={1.25} />
        </>
      ) : null}
    </>
  );
};
