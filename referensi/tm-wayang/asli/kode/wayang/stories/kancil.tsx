/**
 * Cerita contoh: Kancil Menghitung Buaya (dongeng rakyat, domain publik).
 * 19 detik, 570 frame, 1080x1920, 30 fps, tanpa suara. Hanya memakai kit/.
 *
 * Beat:
 *  0-66    HOOK  Kancil berlari ke tepi sungai, buaya menerjang dari air (bayangan raksasa), kancil mundur kaget.
 *  62-140        Kamera menyusuri sungai: buaya muncul satu per satu (rehook), lalu kembali ke kancil.
 *  140-210       Kancil dapat akal (telinga tegak, mata licik), kaki depan terangkat: "Raja menyuruhku...".
 *  208-286       Buaya berbaris dari tepi ke tepi (yang menghadap kiri dibalik dalang).
 *  284-444       Kancil melompati punggung buaya sambil menghitung; medali angka muncul di air.
 *  444-498       Mendarat di seberang, berbalik, berterima kasih sambil melambai dan tertawa.
 *  496-570       Buaya sadar ditipu: mata terbelalak, satu menerjang dan luput, ekor menampar air. Gunungan ditancapkan.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import {
  AirBelakang,
  AirDepan,
  Angka,
  Awan,
  Burung,
  Buaya,
  BUAYA_COLORS,
  BuayaPose,
  Cam,
  CaptionBar,
  CaptionLine,
  Cipratan,
  Depth,
  Frame,
  Gelagah,
  GununganLayer,
  Kancil,
  KANCIL_REST,
  KancilPose,
  KelirCloth,
  KelirLight,
  LatarHutan,
  Pohon,
  Pt,
  StageDefs,
  Tepian,
  World,
  buayaBack,
  buayaSnout,
  camKeys,
  camStr,
  flicker,
  gunPlant,
  gunPull,
  kancilFoot,
  mixPt,
  shake,
} from "../kit";

export const KANCIL_FRAMES = 570;

// ------------------------------------------------------------------ peta tempat (koordinat dunia)
const WATER = 1190;
const GL = 1120; // tanah tepi kiri
const GR = 1120; // tanah tepi kanan
const EDGE_L = 330;
const EDGE_R = 2200;
const LINE_X = [500, 810, 1120, 1430, 1740];
const START = [
  { x: 900, face: -1, rise: 0 },
  { x: 1000, face: 1, rise: 72 },
  { x: 1300, face: -1, rise: 86 },
  { x: 1580, face: 1, rise: 98 },
  { x: 1860, face: -1, rise: 108 },
];
const KS = 0.98;
const CS = 1.25;

// ------------------------------------------------------------------ waktu
const TAKE = [0, 1, 2, 3, 4, 5].map((i) => 288 + i * 26);
const LAND = TAKE.map((t, i) => t + (i === 5 ? 26 : 18));
const COUNT_AT = LAND.slice(0, 5); // 306 332 358 384 410
const SNAP = 32;
const LUNGE = 520;
const HITS = [SNAP, 76, ...COUNT_AT, LAND[5], LUNGE, 528];

const io = Easing.inOut(Easing.cubic);
const eo = Easing.out(Easing.cubic);
const seg = (f: number, k: number[], v: number[], e = io) =>
  interpolate(f, k, v, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const bump = (f: number, a: number, b: number, c: number) => ramp(f, a, b) * (1 - ramp(f, b, c));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ------------------------------------------------------------------ buaya
const dipOf = (i: number, f: number) => bump(f, COUNT_AT[i] - 2, COUNT_AT[i] + 2, COUNT_AT[i] + 16) * 0.28;

export const buayaAt = (i: number, f: number): BuayaPose => {
  const st = START[i];
  const lineT = ramp(f, 214 + i * 5, 262 + i * 3, io);
  const flipT = ramp(f, 222 + i * 5, 238 + i * 5, Easing.inOut(Easing.sin));
  const face = st.face === 1 ? 1 : lerp(-1, 1, flipT);
  let x = lerp(st.x, LINE_X[i], lineT);
  // tenggelam: muncul (mata dulu), lalu punggung timbul saat berbaris
  let sink = 2.3;
  if (i === 0) sink = seg(f, [12, 26, 44, 70], [2.3, 0.15, 0.4, 0.75]);
  else sink = seg(f, [st.rise, st.rise + 12], [2.3, 0.5], Easing.out(Easing.back(1.6)));
  sink = lerp(sink, 0.42, ramp(f, 136, 166));
  sink = lerp(sink, -0.15, lineT);
  sink += dipOf(i, f);
  sink = lerp(sink, 0.75, ramp(f, 544 + i * 3, 566));
  let rot = 0;
  let head = -6 * ramp(f, 150, 166) * (1 - ramp(f, 208, 226));
  let jaw = 0.1 + 0.12 * ramp(f, 150, 166) * (1 - ramp(f, 208, 226));
  let eye = 0.45 * ramp(f, 156, 168) * (1 - ramp(f, 204, 216));
  let mood = 0.8 * (1 - ramp(f, 140, 154));
  let look = st.face === -1 ? 1 : -1;
  look = lerp(look, 0, ramp(f, 214, 238));
  // menghitung: lirik kancil, kelopak bangga
  if (f > 280 && f < 450) {
    const kx = interpolate(f, [288, 444], [290, 2400], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    look = Math.max(-1, Math.min(1, (kx - (x + 120)) / 220));
    mood = -0.35 * bump(f, COUNT_AT[i] - 2, COUNT_AT[i] + 2, COUNT_AT[i] + 14);
  }
  if (f >= 450) look = 1;
  // sadar ditipu
  const real = ramp(f, 498 + i * 2, 506 + i * 2, eo);
  eye = lerp(eye, 1, real) * (1 - ramp(f, 548, 562));
  jaw = lerp(jaw, 0.42 + 0.06 * Math.sin(f * 0.7 + i), real * (1 - ramp(f, 546, 560)));
  head = lerp(head, -8, real);
  mood = lerp(mood, -1, ramp(f, 544, 558));
  let tail = f * (0.08 + 0.12 * ramp(f, 212, 220) * (1 - ramp(f, 264, 280))) + i * 1.7;
  let tailAmp = 0.35 + 0.65 * bump(f, 212, 222, 272);

  if (i > 0) {
    // muncul sambil mengatupkan rahang (rehook): klak!
    jaw = Math.max(jaw, 0.75 * bump(f, st.rise + 4, st.rise + 10, st.rise + 18));
    head -= 8 * bump(f, st.rise + 2, st.rise + 9, st.rise + 20);
  }
  if (i === 0) {
    // HOOK: menerjang dari air, rahang menganga, MENGATUP di depan hidung kancil
    const lunge = bump(f, 12, 26, 44);
    rot = -14 * lunge;
    head = head - 16 * bump(f, 14, 26, 38);
    jaw = Math.max(jaw, seg(f, [16, 24, SNAP - 2, SNAP + 1, 40, 60], [0, 1, 1, 0.02, 0.22, 0.12], Easing.inOut(Easing.quad)) * (1 - ramp(f, 140, 146)));
    mood = Math.max(mood, f < 142 ? 1 : 0);
    x -= 24 * bump(f, 14, 28, 50);
  }
  if (i === 4) {
    // menerjang kancil di seberang, luput
    const l = bump(f, LUNGE - 10, LUNGE - 2, LUNGE + 18);
    x += 30 * l;
    rot = -10 * l;
    head -= 10 * l;
    if (f > LUNGE - 10 && f < LUNGE + 16) jaw = seg(f, [LUNGE - 10, LUNGE - 4, LUNGE, LUNGE + 3, LUNGE + 16], [jaw, 1, 1, 0.05, jaw]);
    mood = Math.max(mood, l);
  }
  if (i === 3 || i === 2) {
    // ekor menampar air karena kesal
    const at = i === 3 ? 528 : 534;
    tailAmp = Math.max(tailAmp, 2.2 * bump(f, at - 8, at, at + 14));
    tail = i * 1.7 + f * 0.08 + 3 * bump(f, at - 8, at, at + 14);
  }
  return { x, y: WATER, face, s: CS, sink, rot, head, jaw, eye, mood, look, tail, tailAmp };
};

// ------------------------------------------------------------------ kancil
const spotAt = (k: number, f: number): Pt => {
  if (k === 0) return { x: 290, y: GL };
  if (k === 6) return { x: 2400, y: GR };
  const b = buayaBack(buayaAt(k - 1, f), -10);
  return { x: b.x, y: b.y + 4 };
};

export function kancilAt(f: number): { pose: KancilPose; z: number } {
  let x = 200;
  let y = GL;
  let rot = 0;
  let run = 0;
  let gait = f * 0.9;
  let tuck = 0;
  let leap = 0;
  let crouch = 0;
  let z = 0;
  // --- masuk berlari, mengerem, mundur kaget
  if (f < 284) {
    x = seg(f, [0, 28, 36, 48, 262, 284], [-150, 236, 252, 200, 200, 296], Easing.out(Easing.quad));
    run = 1 - ramp(f, 24, 32);
    run = Math.max(run, 0.55 * bump(f, 260, 266, 284));
    y = GL - 34 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - 36) / 12))) * (f > 36 && f < 48 ? 1 : 0);
    y -= 16 * bump(f, 146, 152, 160);
    tuck = 0.45 * bump(f, 36, 41, 48);
    rot = -11 * bump(f, 26, 32, 58) - 3 * bump(f, 158, 166, 208);
    y += Math.sin(f * 1.7) * 2.2 * bump(f, 44, 52, 74);
    crouch = 0.25 * bump(f, 84, 90, 100) + 0.4 * bump(f, 280, 286, 290);
  } else {
    // --- melompati punggung buaya
    x = spotAt(6, f).x;
    y = GR;
    for (let i = 0; i < 6; i++) {
      if (f < TAKE[i]) {
        const s = spotAt(i, f);
        x = s.x;
        y = s.y;
        break;
      }
      if (f <= LAND[i]) {
        const t = (f - TAKE[i]) / (LAND[i] - TAKE[i]);
        const a = spotAt(i, TAKE[i]);
        const b = spotAt(i + 1, LAND[i]);
        const apex = i === 5 ? 210 : 130;
        x = lerp(a.x, b.x, Easing.inOut(Easing.sin)(t));
        y = lerp(a.y, b.y, t) - apex * 4 * t * (1 - t);
        rot = lerp(-12, 12, t);
        leap = Math.sin(Math.PI * t) * 0.85;
        z = Math.sin(Math.PI * t) * (i === 5 ? 0.35 : 0.22);
        break;
      }
    }
    for (let i = 0; i < 6; i++) crouch = Math.max(crouch, 0.55 * bump(f, TAKE[i] - 7, TAKE[i] - 1, TAKE[i] + 2), 0.5 * bump(f, LAND[i] - 1, LAND[i] + 2, LAND[i] + 8));
    // mundur menghindari terkaman
    x += 80 * seg(f, [LUNGE - 12, LUNGE - 2], [0, 1], eo);
    y -= 40 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - (LUNGE - 12)) / 10))) * (f > LUNGE - 12 && f < LUNGE - 2 ? 1 : 0);
  }
  const face = f < 448 ? 1 : lerp(1, -1, ramp(f, 448, 460, Easing.inOut(Easing.sin)));

  // --- kaki depan dekat (tuding): bertahan, dagu, menunjuk ke atas, menyapu, melambai
  const base: KancilPose = { ...KANCIL_REST, x, y, face, s: KS, rot, gait, run, tuck, leap, crouch, head: 0, eye: 0, sly: 0, laugh: 0, mouth: 0, ear: 0, tail: 0 };
  const ground = kancilFoot(base, "front", 0);
  const guard: Pt = { x: 104, y: -176 };
  const chin: Pt = { x: 136, y: -194 };
  const up: Pt = { x: 182 + Math.sin(f * 0.2) * 5, y: -158 + Math.cos(f * 0.23) * 6 };
  const sweep: Pt = { x: 262, y: -168 };
  const wave: Pt = { x: 176 + Math.sin(f * 0.42) * 14, y: -146 + Math.cos(f * 0.42) * 22 };
  let hoof = mixPt(ground, guard, bump(f, 26, 31, 62));
  hoof = mixPt(hoof, chin, bump(f, 142, 148, 158));
  hoof = mixPt(hoof, up, ramp(f, 154, 164) * (1 - ramp(f, 210, 218)));
  hoof = mixPt(hoof, sweep, ramp(f, 210, 228) * (1 - ramp(f, 250, 262)));
  hoof = mixPt(hoof, wave, ramp(f, 460, 470) * (1 - ramp(f, 508, 516)) + ramp(f, 524, 534));
  const hoofOn = Math.max(bump(f, 26, 31, 62), bump(f, 142, 148, 158), ramp(f, 154, 164) * (1 - ramp(f, 250, 262)), ramp(f, 460, 470));

  // --- wajah
  const talk = (a: number, b: number) => bump(f, a, a + 4, b) * (0.15 + 0.4 * Math.abs(Math.sin(f * 0.45)));
  const laugh = ramp(f, 480, 488) * (1 - bump(f, LUNGE - 12, LUNGE - 8, LUNGE + 4));
  const eye = Math.max(ramp(f, 26, 31) * (1 - ramp(f, 132, 144)), bump(f, LUNGE - 12, LUNGE - 9, LUNGE + 4));
  const sly = ramp(f, 144, 154) * (1 - ramp(f, 278, 290)) + 0.55 * ramp(f, 286, 300) * (1 - ramp(f, 440, 450));
  let mouth = Math.max(0.6 * bump(f, 28, 31, 44), talk(158, 206), talk(210, 246), talk(450, 480));
  COUNT_AT.forEach((c) => (mouth = Math.max(mouth, 0.55 * bump(f, c - 2, c + 2, c + 10))));
  mouth = Math.max(mouth, laugh * (0.45 + 0.5 * Math.abs(Math.sin(f * 0.5))));
  const ear = -1 * ramp(f, 28, 34) * (1 - ramp(f, 136, 144)) + ramp(f, 142, 150) * (1 - ramp(f, 284, 300) * 0.6) - 0.6 * bump(f, LUNGE - 12, LUNGE - 8, LUNGE + 8);
  let head = -9 * bump(f, 28, 32, 50) + 9 * bump(f, 86, 92, 102) - 8 * ramp(f, 148, 158) * (1 - ramp(f, 210, 232));
  if (f > 284 && f < 446) head = 8 + Math.sin(f * 0.24) * 2;
  head += laugh * (-14 + Math.sin(f * 0.5) * 5);
  const bob = -Math.abs(Math.sin(f * 0.5)) * 7 * laugh;
  const pose: KancilPose = {
    ...base,
    y: y + bob,
    hoof: hoofOn > 0.001 ? hoof : null,
    head: head + Math.sin(f * 0.08) * 1.5,
    eye,
    sly: Math.min(1, sly),
    laugh,
    mouth,
    ear,
    tail: Math.sin(f * 0.3) * 8 + 20 * bump(f, 144, 150, 162) + laugh * 14,
    look: f > 284 && f < 446 ? 0.6 : 0,
    rot: rot + laugh * (-4 + Math.sin(f * 0.5) * 3),
  };
  // z = jarak dari kelir (lompatan mendekat ke lampu: bayangan membesar)
  return { pose, z };
}

// ------------------------------------------------------------------ kamera & cahaya
const camAt = (f: number): Cam =>
  camKeys(f, [
    [0, { cx: 380, cy: 960, s: 1.22 }],
    [36, { cx: 410, cy: 960, s: 1.3 }],
    [62, { cx: 430, cy: 960, s: 1.28 }],
    [118, { cx: 1380, cy: 990, s: 1.15 }],
    [126, { cx: 1400, cy: 990, s: 1.15 }],
    [152, { cx: 430, cy: 960, s: 1.3 }],
    [214, { cx: 460, cy: 960, s: 1.24 }],
    [240, { cx: 1180, cy: 970, s: 0.82 }],
    [262, { cx: 1200, cy: 970, s: 0.82 }],
    [292, { cx: 560, cy: 950, s: 0.95 }],
    [430, { cx: 2080, cy: 940, s: 0.95 }],
    [466, { cx: 2250, cy: 940, s: 0.9 }],
    [500, { cx: 2090, cy: 930, s: 0.74 }],
    [570, { cx: 2100, cy: 930, s: 0.76 }],
  ]);

const lightAt = (f: number) => {
  const m = interpolate(f, [0, 120, 300, 460], [0, 0.35, 0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return {
    center: interpolateColors(m, [0, 1], ["#ead8b8", "#fff0d2"]),
    mid: interpolateColors(m, [0, 1], ["#8a6a4a", "#d99a52"]),
    edge: interpolateColors(m, [0, 1], ["#1e120e", "#4a200a"]),
  };
};

// ------------------------------------------------------------------ adegan sungai
const Sungai: React.FC<{ f: number }> = ({ f }) => {
  const kc = kancilAt(f);
  const crocs = [0, 1, 2, 3, 4].map((i) => buayaAt(i, f));
  const snout0 = buayaSnout(crocs[0]);
  const snout4 = buayaSnout(crocs[4]);
  const sway = Math.sin(f * 0.04) * 1.2;
  return (
    <g>
      {[
        { x: 280, y: 470, w: 300 },
        { x: 980, y: 400, w: 260 },
        { x: 1500, y: 520, w: 330 },
        { x: 2080, y: 420, w: 280 },
        { x: 2620, y: 500, w: 320 },
      ].map((a, i) => (
        <Awan key={i} x={a.x + Math.sin(f * 0.012 + i) * 30 + f * 0.25} y={a.y + Math.sin(f * 0.03 + i * 2) * 6} w={a.w} id={`aw${i}`} flip={i % 2 === 1} />
      ))}
      {[0, 1, 2].map((i) => (
        <Burung key={i} x={-200 + (f - 40) * 9 + i * 90} y={640 - i * 40 + Math.sin(f * 0.1 + i) * 10} f={f + i * 5} id={`br${i}`} s={0.8 - i * 0.1} />
      ))}
      {[0, 1].map((i) => (
        <Burung key={i} x={2700 - (f - 440) * 7 - i * 110} y={560 - i * 50} f={f + i * 7} id={`bq${i}`} s={0.8} flip />
      ))}
      <Pohon x={60} y={GL + 6} s={1.15} sway={sway} id="ph1" />
      <Pohon x={2720} y={GR + 6} s={1.05} sway={-sway} id="ph2" flip />
      <AirBelakang x0={EDGE_L - 200} x1={EDGE_R + 200} y={WATER} f={f} />
      {[4, 3, 2, 1, 0].map((i) => (
        <Depth key={i} name={`bz${i}`} z={i === 0 ? 0.9 * bump(f, 12, 26, 44) : i === 4 ? 0.4 * bump(f, LUNGE - 10, LUNGE - 2, LUNGE + 14) : 0}>
          <Buaya p={crocs[i]} id={`bz${i}`} c={BUAYA_COLORS[i]} />
        </Depth>
      ))}
      <Depth name="kc" z={kc.z}>
        <Kancil p={kc.pose} id="kc" />
      </Depth>
      <AirDepan x0={EDGE_L - 200} x1={EDGE_R + 200} y={WATER + 2} f={f} />
      <Tepian x={EDGE_L} y={GL} w={1100} side={-1} id="tp1" />
      <Tepian x={EDGE_R} y={GR} w={1100} side={1} id="tp2" />
      <Gelagah x={EDGE_L + 40} y={WATER + 30} f={f} id="gl1" n={6} s={0.7} />
      <Gelagah x={EDGE_R - 30} y={WATER + 30} f={f + 40} id="gl2" n={5} s={0.65} />
      {COUNT_AT.map((c, i) => (
        <Angka key={i} x={LINE_X[i] + 60} y={WATER + 150} n={String(i + 1)} t={ramp(f, c, c + 10, Easing.out(Easing.quad)) * (1 - ramp(f, 470, 486))} id={`ak${i}`} />
      ))}
      {/* percikan */}
      <Cipratan x={snout0.x} y={WATER} t={(f - 18) / 22} seed={2} n={8} />
      <Cipratan x={snout0.x + 20} y={WATER} t={(f - SNAP) / 18} seed={5} n={6} spread={0.7} />
      {COUNT_AT.map((c, i) => (
        <Cipratan key={i} x={LINE_X[i] + 40} y={WATER} t={(f - c) / 16} seed={i + 7} n={4} spread={0.55} />
      ))}
      <Cipratan x={snout4.x} y={WATER} t={(f - LUNGE + 6) / 20} seed={11} n={8} />
      <Cipratan x={LINE_X[3] - 330} y={WATER} t={(f - 526) / 20} seed={13} n={7} />
      <Cipratan x={LINE_X[2] - 330} y={WATER} t={(f - 532) / 20} seed={17} n={7} />
    </g>
  );
};

const LINES: CaptionLine[] = [
  { from: 0, to: 70, text: "Kancil harus menyeberang sungai…" },
  { from: 66, to: 142, text: "…tapi sungainya penuh buaya!" },
  { from: 140, to: 212, text: "“Raja menyuruhku menghitung kalian!”" },
  { from: 208, to: 286, text: "“Berbarislah dari tepi ke tepi!”" },
  { from: 282, to: 446, text: "Satu… dua… tiga… empat… lima!", at: COUNT_AT.map((c) => c - 3) },
  { from: 444, to: 498, text: "“Terima kasih, jembatanku!”" },
  { from: 494, to: 570, text: "Buaya baru sadar… mereka ditipu!" },
];

// ------------------------------------------------------------------ film
export const KancilFilm: React.FC<{ frame?: number }> = ({ frame }) => {
  const cf = useCurrentFrame();
  const f = frame ?? cf;
  const fl = flicker(f);
  const cam = camAt(f);
  const sh = shake(f, SNAP, 8, 14);
  const sh2 = shake(f, LUNGE, 6, 12);
  const warm = interpolate(f, [0, 300, 460], [0.4, 0.8, 1], { extrapolateRight: "clamp" });
  const dim = 0.18 * bump(f, 498, 506, 540);
  const bg: Cam = { cx: cam.cx * 0.75 + 280, cy: cam.cy, s: cam.s };
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0503" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <StageDefs light={lightAt(f)} fl={fl} />
        </defs>
        <g clipPath="url(#wy-stage)">
          <KelirCloth />
          <g transform={`translate(${sh.x + sh2.x},${sh.y + sh2.y})`}>
            <g transform={camStr(bg)} opacity={0.3} filter="url(#wy-blur8)">
              <LatarHutan y={GL - 40} />
            </g>
            <World cam={cam} id="s" f={f} render={() => <Sungai f={f} />} />
          </g>
          <rect x={0} y={0} width={1080} height={1920} fill="#0a0402" opacity={dim} />
          <GununganLayer id="g0" g={gunPull(f, 0, 10)} opacity={1 - ramp(f, 0, 10)} />
          <GununganLayer id="g9" g={gunPlant(f, 540, 566)} />
          <KelirLight f={f} fl={fl} warm={warm} dust={0.8} />
        </g>
        <Frame f={f} flame={fl * 0.12} hits={HITS} />
      </svg>
      <CaptionBar f={f} lines={LINES} />
    </AbsoluteFill>
  );
};
