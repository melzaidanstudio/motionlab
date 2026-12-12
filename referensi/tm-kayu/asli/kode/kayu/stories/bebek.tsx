/**
 * Cerita contoh gaya Mainan Kayu: "Lima Anak Bebek" (berhitung 1-5), 18 detik, tanpa suara.
 *
 * Beat (frame @30 fps):
 *  0-74    HOOK  Mama Bebek meluncur masuk di gerobaknya, meloncat, menoleh: "Kwek! Ikut Mama!"; deret 5 manik kosong.
 *  75-374  HITUNG  tiap 60 frame satu anak bebek di balok angka meluncur masuk, tali dikaitkan, balok memantul,
 *                  anak bebek meloncat dan berkwek: "Satu!" ... "Lima!". Kereta maju satu balok tiap kali.
 *  375-454 HITUNG ULANG  kamera naik melihat seluruh barisan, kereta jalan, "Ada berapa?" lalu tiap anak meloncat
 *                  bergantian (manik menyala) dan "Lima!".
 *  455-539 AKHIR  semua berkwek bergelombang, manik kayu berjatuhan, "Hore! Pintar!".
 */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { ToyLens, type LensSpec } from "../kit/lens";
import {
  add,
  bez,
  bezD,
  bezLen,
  blink,
  easeOut,
  hop,
  hops,
  mix,
  mul,
  norm,
  quack,
  ramp,
  rightOf,
  squash,
  sub,
  yawOf,
  type V3,
} from "../kit/motion";
import { BeadCounter, WordPlaque } from "../kit/overlay";
import { Bead, BLOCK, MAMA_LEN, MamaCart, NumberCar, PlainBlock, RingTower, Rope, ToyHouse, ToyTree, restPose, type DuckPose } from "../kit/toys";
import { NUM_COLORS, NUM_WORDS, useWoodKit } from "../kit/wood";
import { BOARD_Y, DaylightRig, MORNING, SoftRoom, Tabletop } from "../kit/world";

export const DURATION = 540;

// ---------- tata letak ----------
const DIR: V3 = norm([-0.42, 0, -1]); // arah jalan kereta (menjauh dari kamera)
const RIGHT = rightOf(DIR);
const P0: V3 = [0.7, BOARD_Y, 1.4]; // titik sambung: setiap anak bebek dikaitkan di sini
const GAP = 0.34;
const S = BLOCK + GAP; // jarak antar balok
const SM = MAMA_LEN / 2 + GAP + BLOCK / 2; // jarak Mama ke balok 1
const OFF = [0, SM, SM + S, SM + 2 * S, SM + 3 * S, SM + 4 * S];
const T = [0, 75, 135, 195, 255, 315]; // T[k]: anak bebek k mulai disambut
const JOIN = (k: number) => T[k] + 18; // tali terkait
const MAMA_START = OFF[1] - 1.5;
const RECOUNT = (k: number) => 392 + 9 * (k - 1);
const FINAL = (k: number) => 462 + 5 * k;

const onPath = (u: number): V3 => add(P0, mul(DIR, u));

/** Posisi kepala kereta (Mama) di sepanjang jalan. */
const uHead = (f: number) => {
  let u = MAMA_START + 1.5 * ramp(f, 0, 56);
  for (let k = 1; k <= 4; k++) u += S * ramp(f, T[k] + 30, T[k] + 56);
  u += 1.5 * ramp(f, 380, 448);
  return u;
};
const speed = (f: number) => Math.abs(uHead(f + 1) - uHead(f));

/** Lintasan masuk anak bebek k: dari samping (bergantian kanan/kiri) melengkung ke titik sambung. */
const entry = (k: number) => {
  const sideSign = k % 2 ? 1 : -1;
  const a = add(add(P0, mul(RIGHT, 2.6 * sideSign)), mul(DIR, sideSign > 0 ? -1.3 : 0.2));
  const c = sub(P0, mul(DIR, 1.1));
  return { a, c, b: P0, L: bezLen(a, c, P0) };
};

type CarState = { visible: boolean; pos: V3; yaw: number; dist: number; joined: boolean };

const carState = (k: number, f: number): CarState => {
  const e = entry(k);
  if (f < T[k] - 16) return { visible: false, pos: e.a, yaw: 0, dist: 0, joined: false };
  if (f < JOIN(k)) {
    const t = ramp(f, T[k] - 16, JOIN(k), easeOut);
    const pos = bez(e.a, e.c, e.b, t);
    const d = bezD(e.a, e.c, e.b, Math.max(0.02, t));
    return { visible: true, pos, yaw: yawOf(d), dist: e.L * t, joined: false };
  }
  const u = uHead(f) - OFF[k];
  return { visible: true, pos: onPath(u), yaw: yawOf(DIR), dist: e.L + u, joined: true };
};

// ---------- kamera ----------
type CamKey = { f: number; pos: V3; target: V3; fov: number; focus: V3; ap: number };
const camKeys = (): CamKey[] => {
  const look = (back: number, side: number, up: number, along: number, ty: number): [V3, V3] => [
    add(add(add(P0, mul(DIR, -back)), mul(RIGHT, side)), [0, up, 0]),
    add(add(P0, mul(DIR, along)), [0, ty, 0]),
  ];
  const [hp0, ht0] = look(1.0, 4.4, 2.5, 0.3, 1.3);
  const [hp, ht] = look(0.7, 4.4, 2.6, 0.7, 1.3);
  const [cp, ct] = look(1.4, 5.4, 3.2, 0.45, 1.2);
  const [cp2, ct2] = look(1.3, 5.2, 3.2, 0.6, 1.2);
  const [wp, wt] = look(6.4, 3.6, 5.4, 3.3, 1.55);
  const [ep, et] = look(5.8, 3.4, 4.9, 3.4, 1.55);
  return [
    { f: 0, pos: hp0, target: ht0, fov: 30, focus: add(onPath(MAMA_START), [0, 0.8, 0]), ap: 14 },
    { f: 50, pos: hp, target: ht, fov: 30, focus: add(onPath(OFF[1]), [0, 0.8, 0]), ap: 14 },
    { f: 80, pos: cp, target: ct, fov: 30, focus: add(P0, [0, 0.75, 0]), ap: 13 },
    { f: 360, pos: cp2, target: ct2, fov: 30, focus: add(P0, [0, 0.75, 0]), ap: 13 },
    { f: 400, pos: wp, target: wt, fov: 30, focus: add(onPath(2.4), [0, 0.6, 0]), ap: 6 },
    { f: 470, pos: ep, target: et, fov: 30, focus: add(onPath(2.8), [0, 0.6, 0]), ap: 7 },
  ];
};
const KEYS = camKeys();
const lensAt = (f: number): LensSpec => {
  let i = 0;
  while (i < KEYS.length - 1 && f >= KEYS[i + 1].f) i++;
  const a = KEYS[i];
  const b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  const t = b === a ? 0 : ramp(f, a.f, b.f);
  const drift: V3 = [Math.sin(f * 0.021) * 0.04, Math.sin(f * 0.017) * 0.03, 0];
  return {
    pos: add(mix(a.pos, b.pos, t), drift),
    target: mix(a.target, b.target, t),
    fov: a.fov + (b.fov - a.fov) * t,
    focus: mix(a.focus, b.focus, t),
    aperture: a.ap + (b.ap - a.ap) * t,
    maxBlur: 16,
  };
};

// ---------- akting ----------
const lookAtYaw = (from: V3, carYaw: number, to: V3, limit = 1.3) => {
  const want = Math.atan2(to[0] - from[0], to[2] - from[2]) - carYaw;
  const w = Math.atan2(Math.sin(want), Math.cos(want));
  return Math.max(-limit, Math.min(limit, w));
};

const duckPose = (k: number, f: number, st: CarState, cam: V3): DuckPose => {
  const j = JOIN(k);
  const toCam = lookAtYaw(st.pos, st.yaw, cam);
  const p: DuckPose = { ...restPose, blink: blink(f, k) };
  if (!st.joined) {
    // meluncur masuk: condong ke depan, bergoyang, sayap terbuka sedikit
    p.lean = 0.14;
    p.wobble = Math.sin(f * 0.7 + k) * 0.08;
    p.wing = 0.3 + 0.25 * Math.sin(f * 0.9);
    p.headYaw = toCam * 0.4;
    p.headPitch = -0.05;
    return p;
  }
  // baru terkait: gembira, meloncat, kwek, menatap penonton
  const joy = 1 - ramp(f, j + 40, j + 56);
  p.beak = Math.max(quack(f, j + 2, 3, 7), quack(f, RECOUNT(k), 1, 9), quack(f, FINAL(k), 4, 7));
  p.wing = Math.max(joy * (0.5 + 0.5 * Math.sin(f * 1.3)), f > FINAL(k) - 4 ? 0.55 + 0.45 * Math.sin(f * 1.4 + k) : 0.08 + 0.06 * Math.sin(f * 0.12 + k));
  p.headPitch = -0.28 * Math.max(joy, p.beak) + Math.sin(f * 0.1 + k) * 0.04;
  // sesudah gembira: menoleh ke belakang menyambut anak berikutnya, lalu kembali ke penonton
  const next = k < 5 && f > j + 40 && f < JOIN(k + 1) + 10 ? ramp(f, j + 40, j + 50) * (1 - ramp(f, JOIN(k + 1), JOIN(k + 1) + 10)) : 0;
  const nextPos = k < 5 ? entry(k + 1).a : cam;
  p.headYaw = toCam * (1 - next) + lookAtYaw(st.pos, st.yaw, nextPos, 1.5) * next + Math.sin(f * 0.05 + k * 2) * 0.12;
  p.headRoll = Math.sin(f * 0.09 + k) * 0.08;
  p.wobble = Math.sin(f * 0.5 + k) * 0.05 * (joy + speed(f) * 20);
  return p;
};

const carMotion = (k: number, f: number, st: CarState) => {
  const j = JOIN(k);
  const moving = st.joined ? speed(f) * 30 : 1 - ramp(f, j - 6, j);
  return {
    bounce: squash(f, j, 0.16),
    rock: Math.sin(f * 0.8 + k) * 0.035 * Math.min(1, moving),
    lift: st.joined ? Math.abs(Math.sin(st.dist * 9)) * 0.012 * Math.min(1, moving) : Math.abs(Math.sin(f * 0.55 + k)) * 0.03,
    duckY:
      (st.joined ? hops(f, j, 13, 0.22, 2) : 0) + hop(f, RECOUNT(k), 12, 0.2) + hops(f, FINAL(k), 12, 0.24, 3),
  };
};

const mamaPose = (f: number, pos: V3, yaw: number, cam: V3): DuckPose => {
  const p: DuckPose = { ...restPose, blink: blink(f, 9) };
  const toCam = lookAtYaw(pos, yaw, cam, 1.6);
  // menoleh ke belakang memanggil, lalu tiap anak terkait ikut berkwek
  let call = ramp(f, 30, 42) * (1 - ramp(f, 70, 82));
  let beak = quack(f, 34, 4, 8);
  for (let k = 1; k <= 5; k++) {
    beak = Math.max(beak, quack(f, JOIN(k) + 4, 1, 9));
    call = Math.max(call, ramp(f, JOIN(k) - 4, JOIN(k) + 2) * (1 - ramp(f, JOIN(k) + 22, JOIN(k) + 30)));
  }
  beak = Math.max(beak, quack(f, 458, 5, 7));
  p.beak = beak;
  p.headYaw = toCam * (0.35 + 0.65 * call) + Math.sin(f * 0.04) * 0.1;
  p.headPitch = -0.15 * beak - 0.05;
  p.wing = f < 46 ? 0.4 + 0.3 * Math.sin(f * 1.1) : Math.max(beak * 0.7, f > 456 ? 0.5 + 0.5 * Math.sin(f * 1.3) : 0.1);
  p.wobble = Math.sin(f * 0.55) * (f < 46 ? 0.09 : 0.03 + speed(f) * 1.5);
  p.lean = f < 46 ? 0.1 : 0;
  return p;
};

// ---------- confetti manik ----------
const BEADS = Array.from({ length: 26 }, (_, i) => {
  const r = (s: string) => random(`bead-${s}-${i}`);
  return {
    start: 470 + Math.floor(r("t") * 30),
    x: (r("x") - 0.5) * 3.2,
    z: (r("z") - 0.5) * 2.4,
    along: 1.4 + r("a") * 3.2,
    color: NUM_COLORS[i % 5],
    cube: r("c") > 0.55,
    spin: 4 + r("s") * 6,
  };
});
const beadY = (t: number) => {
  // jatuh dari 3.2, memantul dua kali makin kecil
  const g = 0.012;
  const t1 = Math.sqrt(3.2 / g);
  if (t < t1) return 3.2 - g * t * t;
  const v = g * t1 * 0.35;
  const t2 = (2 * v) / g;
  if (t < t1 + t2) {
    const s = t - t1;
    return v * s - 0.5 * g * s * s * 2;
  }
  return 0;
};

// ---------- adegan 3D ----------
const Scene: React.FC<{ f: number }> = ({ f }) => {
  const kit = useWoodKit();
  const lens = lensAt(f);
  if (!kit) return <ToyLens spec={lens} />;
  const cam = lens.pos;
  const uh = uHead(f);
  const mamaPos = onPath(uh);
  const mamaYaw = f < 46 ? yawOf(DIR) + Math.sin(f * 0.4) * 0.04 * (1 - f / 46) : yawOf(DIR);
  const mSpeed = speed(f) * 30;
  const cars = [1, 2, 3, 4, 5].map((k) => ({ k, st: carState(k, f) }));
  const hook = (pos: V3, yaw: number, front: boolean, len: number): V3 => {
    const fw: V3 = [Math.sin(yaw), 0, Math.cos(yaw)];
    return add(add(pos, mul(fw, (front ? 1 : -1) * (len / 2 + 0.07))), [0, front ? 0.22 : 0.29, 0]);
  };
  return (
    <>
      <ToyLens spec={lens} />
      <SoftRoom />
      <DaylightRig rig={MORNING} target={add(P0, mul(DIR, 2))} />
      <Tabletop kit={kit} pathStart={add(P0, mul(DIR, -4))} dir={DIR} length={14} board="#a9dcc4" />

      {/* pemandangan latar */}
      <ToyHouse kit={kit} p={add(onPath(6.2), mul(RIGHT, -2.0))} yaw={0.5} s={1.1} />
      <ToyTree kit={kit} p={add(onPath(4.6), mul(RIGHT, 1.75))} s={1.2} sway={Math.sin(f * 0.05) * 0.02} />
      <ToyTree kit={kit} p={add(onPath(7.4), mul(RIGHT, 1.6))} s={1.35} cone color="#3f9a5c" />
      <ToyTree kit={kit} p={add(onPath(3.2), mul(RIGHT, -2.1))} s={1.0} color="#7cc46e" />
      <RingTower kit={kit} p={add(onPath(1.6), mul(RIGHT, -2.4))} s={0.95} />
      <PlainBlock kit={kit} p={add(onPath(2.4), mul(RIGHT, 1.5))} s={0.45} yaw={0.4} color="#ffd23c" />
      <PlainBlock kit={kit} p={add(add(onPath(2.4), mul(RIGHT, 1.5)), [0, 0.45, 0])} s={0.4} yaw={0.9} walnut />
      <PlainBlock kit={kit} p={add(onPath(2.9), mul(RIGHT, 1.95))} s={0.42} yaw={-0.3} />
      <PlainBlock kit={kit} p={add(onPath(-0.6), mul(RIGHT, -2.0))} s={0.4} yaw={0.2} color="#2f84d4" />

      <MamaCart
        kit={kit}
        pos={mamaPos}
        yaw={mamaYaw}
        dist={uh - MAMA_START}
        rock={Math.sin(f * 0.8) * 0.04 * Math.min(1, mSpeed + (f < 46 ? 1 : 0))}
        lift={hops(f, 0, 14, 0.07, 3) + Math.abs(Math.sin(uh * 8)) * 0.01 * Math.min(1, mSpeed)}
        duckY={hops(f, 0, 14, 0.08, 3) + hops(f, 456, 13, 0.18, 3)}
        pose={mamaPose(f, mamaPos, mamaYaw, cam)}
      />
      {cars.map(({ k, st }) =>
        st.visible ? (
          <NumberCar
            key={k}
            kit={kit}
            n={k}
            pos={st.pos}
            yaw={st.yaw}
            dist={st.dist}
            scarf={NUM_COLORS[k - 1]}
            pose={duckPose(k, f, st, cam)}
            {...carMotion(k, f, st)}
          />
        ) : null,
      )}
      {/* tali penarik: Mama -> 1 -> 2 ... (muncul saat dikaitkan) */}
      {cars.map(({ k, st }) => {
        if (!st.joined) return null;
        const prev = k === 1 ? { pos: mamaPos, yaw: mamaYaw, len: MAMA_LEN } : { pos: cars[k - 2].st.pos, yaw: cars[k - 2].st.yaw, len: BLOCK };
        const a = hook(prev.pos, prev.yaw, false, prev.len);
        const b = hook(st.pos, st.yaw, true, BLOCK);
        return <Rope key={k} kit={kit} a={a} b={b} sag={0.05 + 0.04 * (1 - ramp(f, JOIN(k), JOIN(k) + 8))} />;
      })}
      {BEADS.map((b, i) => {
        const t = f - b.start;
        if (t < 0) return null;
        const base = add(add(onPath(b.along), mul(RIGHT, b.x)), [0, 0, b.z * 0.3]);
        const y = beadY(t) + BOARD_Y + 0.05;
        return <Bead key={i} kit={kit} p={add(base, [0, y, 0])} color={b.color} spin={Math.min(t, 50) * 0.02 * b.spin} cube={b.cube} />;
      })}
    </>
  );
};

// ---------- film ----------
export const Bebek: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const counterShow = 0.4 + 0.6 * ramp(f, 0, 10);
  const plaqueY = 430;
  return (
    <AbsoluteFill style={{ backgroundColor: "#efe2cc" }}>
      <ThreeCanvas width={width} height={height} shadows="percentage" gl={{ antialias: false, preserveDrawingBuffer: true }} camera={{ fov: 36, near: 0.1, far: 80, position: [3, 3, 6] }}>
        <Scene f={f} />
      </ThreeCanvas>
      <BeadCounter f={f} y={300} colors={NUM_COLORS} filledAt={[1, 2, 3, 4, 5].map((k) => JOIN(k))} flashAt={[1, 2, 3, 4, 5].map((k) => RECOUNT(k))} show={counterShow} />
      <WordPlaque f={f} start={-7} end={72} small="Ayo berhitung!" text="Kwek! Ikut Mama!" color="#2f84d4" y={plaqueY} size={96} />
      {[1, 2, 3, 4, 5].map((k) => (
        <WordPlaque key={k} f={f} start={JOIN(k) - 2} end={JOIN(k) + 42} text={`${NUM_WORDS[k - 1]}!`} digit={String(k)} color={NUM_COLORS[k - 1]} y={plaqueY} size={150} tilt={k % 2 ? -3 : 3} />
      ))}
      <WordPlaque f={f} start={378} end={430} text="Ada berapa?" color="#7a4a24" y={plaqueY} size={120} />
      <WordPlaque f={f} start={436} end={466} small="Ada" text="Lima!" digit="5" color={NUM_COLORS[4]} y={plaqueY} size={160} />
      <WordPlaque f={f} start={466} end={506} text="Kwek kwek kwek!" color="#f2961c" y={plaqueY} size={108} tilt={2} />
      <WordPlaque f={f} start={504} end={600} small="Satu sampai lima" text="Hore! Pintar!" color="#3aa65a" y={plaqueY} size={140} />
    </AbsoluteFill>
  );
};

/** Sampul 1080x1350: semua anak bebek berbaris, judul di papan kayu. */
export const BebekCover: React.FC = () => {
  const f = 476;
  return (
    <AbsoluteFill style={{ backgroundColor: "#efe2cc" }}>
      <ThreeCanvas width={1080} height={1350} shadows="percentage" gl={{ antialias: false, preserveDrawingBuffer: true }} camera={{ fov: 36, near: 0.1, far: 80, position: [3, 3, 6] }}>
        <Scene f={f} />
      </ThreeCanvas>
      <WordPlaque f={30} start={0} end={9999} small="Ayo berhitung" text="1 sampai 5!" color="#e2453a" y={110} size={130} />
    </AbsoluteFill>
  );
};
