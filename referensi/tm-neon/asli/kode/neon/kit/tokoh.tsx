import React from "react";
import { interpolate } from "remotion";
import { MONO } from "./fonts";
import { ellD, Glow, rectD, Tube } from "./glow";
import { C, mix } from "./palette";
import { Paket, PaketProps } from "./props";
import { ik, Kaki, lerp, lerpP, ModeTangan, Pt, rotP, Segmen, Tangan } from "./rig";

/**
 * Tokoh neon: isian gelap + tepi tabung neon (satu warna khas per tokoh), wajah diterangi
 * gradasi magenta/cyan supaya mata, alis, dan mulut tetap terbaca di layar ponsel.
 * Satuan lokal: kaki di (0,0), tinggi kira-kira 1000. Taruh dengan translate(x y) scale(s) di luar.
 *
 * Kurir tampak depan digerakkan lewat POSE (lihat `Pose`, `POSE`, `mixPose`): bahu, siku, tangan berjari,
 * paket, kepala, dan kaki semuanya dari satu objek pose, jadi tiap shot bisa punya sikap sendiri.
 */

export type Ekspresi = "tenang" | "heran" | "kaget" | "takut" | "curiga";
export type { Pt };

const DARK = "#1a0b26";
const SKIN_LINE = "#4a2048";
const JAKET = "#21164c";

const blinkAt = (f: number, seed = 0): number => {
  // kedip mata alami tiap ~3,3 detik, 5 frame, halus
  const p = (f + seed) % 100;
  if (p > 5) return 1;
  return Math.abs(p - 2.5) / 2.5;
};

/** Mata dengan bagian putih, pupil, kilau. gx/gy = arah lirikan -1..1, pupil = besar pupil (kecil = takut). */
const Eye: React.FC<{ x: number; y: number; open: number; gx: number; gy: number; r?: number; pupil?: number; sx?: number }> = ({
  x,
  y,
  open,
  gx,
  gy,
  r = 17,
  pupil = 0.5,
  sx = 1,
}) => {
  const ry = Math.max(1.2, r * 0.8 * open);
  const rx = r * sx;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#f7f0ff" stroke={DARK} strokeWidth={3} />
      {open > 0.25 ? (
        <g>
          <circle cx={x + gx * rx * 0.42} cy={y + gy * ry * 0.38} r={r * pupil} fill="#13081f" />
          <circle cx={x + gx * rx * 0.42 + r * 0.16} cy={y + gy * ry * 0.38 - r * 0.18} r={r * 0.15} fill="#ffffff" />
        </g>
      ) : null}
    </g>
  );
};

const browPts = (e: Ekspresi, side: -1 | 1): [number, number] => {
  // [naik ujung dalam, naik ujung luar] (negatif = naik)
  switch (e) {
    case "heran":
      return side === -1 ? [-14, -16] : [6, 0];
    case "kaget":
      return [-22, -18];
    case "takut":
      return [-18, 4];
    case "curiga":
      return [8, -4];
    default:
      return [0, 0];
  }
};

const Mouth: React.FC<{ x: number; y: number; e: Ekspresi; f: number; w?: number }> = ({ x, y, e, f, w = 22 }) => {
  if (e === "kaget") {
    const o = 1 + 0.06 * Math.sin(f * 0.3);
    return <ellipse cx={x} cy={y + 4} rx={w * 0.72} ry={w * 1.0 * o} fill="#2a0a1e" stroke={DARK} strokeWidth={3} />;
  }
  if (e === "heran") return <ellipse cx={x + 6} cy={y} rx={w * 0.4} ry={w * 0.36} fill="#2a0a1e" stroke={DARK} strokeWidth={2.5} />;
  if (e === "curiga") return <path d={`M${x - w * 0.8} ${y + 2}L${x + w * 0.8} ${y - 4}`} stroke={DARK} strokeWidth={5} strokeLinecap="round" />;
  if (e === "takut")
    return (
      <g>
        <path d={`M${x - w} ${y - 2}Q${x} ${y - 14} ${x + w} ${y - 2}Q${x} ${y + 14} ${x - w} ${y - 2}Z`} fill="#2a0a1e" />
        <path d={`M${x - w * 0.8} ${y - 3}H${x + w * 0.8}`} stroke="#e9d6ee" strokeWidth={5} strokeLinecap="round" />
        <path d={`M${x - w} ${y - 2}Q${x} ${y - 14} ${x + w} ${y - 2}Q${x} ${y + 14} ${x - w} ${y - 2}Z`} fill="none" stroke={DARK} strokeWidth={3.5} />
      </g>
    );
  return <path d={`M${x - w} ${y - 2}Q${x} ${y + 9} ${x + w} ${y - 2}`} fill="none" stroke={DARK} strokeWidth={4.5} strokeLinecap="round" />;
};

// =====================================================================================================
// POSE kurir tampak depan
// =====================================================================================================

/** Cara memegang paket. sisi = dua tangan di sisi kotak; atasBawah = satu tangan di atas, satu di bawah
 * (kotak bisa diputar `balik`); pinggang = dikepit tangan kiri di pinggang, tangan kanan bebas; lepas = tanpa paket. */
export type Pegangan = "sisi" | "atasBawah" | "pinggang" | "lepas";
export type KotakPose = { x: number; y: number; rot: number; balik: number; s: number };
export type TanganPose = { p: Pt; a: number; mode: ModeTangan };

export type Pose = {
  /** Geser pinggul (x, y). */
  hip: Pt;
  /** Badan condong (derajat, + ke kanan layar). */
  lean: number;
  /** -1..1 badan berputar ke kiri/kanan layar (bahu menyempit, ritsleting bergeser). */
  turn: number;
  /** 0..1 bahu naik (tegang, kaget). */
  shrug: number;
  /** Kepala: turn -1..1 menoleh (tampak 3/4), tilt derajat, dy geser (- = ditarik ke belakang/atas). */
  head: { turn: number; tilt: number; dy: number };
  box: KotakPose | null;
  hold: Pegangan;
  /** Tangan yang tidak memegang paket: titik pergelangan, arah jari, bentuk. */
  free?: { L?: TanganPose; R?: TanganPose };
  /** Telapak kaki kiri dan kanan. y < 0 = kaki diangkat/melangkah mundur (lebih jauh dari kamera). */
  feet: [Pt, Pt];
};

/** Pose yang sudah dihitung: titik tangan pasti, siap dicampur. */
export type PoseJadi = Omit<Pose, "free" | "hold"> & { hands: [TanganPose, TanganPose]; holding: [boolean, boolean] };

const BOX_W = 230;
const BOX_H = 180;
const REST_L: TanganPose = { p: [-150, -420], a: 96, mode: "buka" };
const REST_R: TanganPose = { p: [150, -420], a: 84, mode: "buka" };

export const resolvePose = (p: Pose): PoseJadi => {
  const b = p.box;
  let hands: [TanganPose, TanganPose] = [p.free?.L ?? REST_L, p.free?.R ?? REST_R];
  let holding: [boolean, boolean] = [false, false];
  if (b && p.hold !== "lepas") {
    const hw = (BOX_W / 2) * b.s * Math.max(Math.abs(Math.cos((b.balik * Math.PI) / 180)), 0.62);
    const hh = (BOX_H / 2) * b.s;
    const w = (lx: number, ly: number): Pt => {
      const r = rotP([lx, ly], [0, 0], b.rot);
      return [b.x + r[0], b.y + r[1]];
    };
    if (p.hold === "sisi") {
      hands = [
        { p: w(-hw - 10, -hh * 0.52), a: b.rot - 4, mode: "pegang" },
        { p: w(hw + 10, -hh * 0.52), a: 184 + b.rot, mode: "pegang" },
      ];
      holding = [true, true];
    } else if (p.hold === "atasBawah") {
      hands = [
        { p: w(-6, hh + 30), a: -84 + b.rot, mode: "pegang" },
        { p: w(8, -hh - 30 * b.s - 22), a: 92 + b.rot, mode: "pegang" },
      ];
      holding = [true, true];
    } else if (p.hold === "pinggang") {
      hands = [{ p: w(-hw * 0.55, hh + 22), a: b.rot - 30, mode: "pegang" }, p.free?.R ?? REST_R];
      holding = [true, false];
    }
  }
  return { hip: p.hip, lean: p.lean, turn: p.turn, shrug: p.shrug, head: p.head, box: b, feet: p.feet, hands, holding };
};

const lerpAng = (a: number, b: number, t: number): number => {
  let d = ((b - a + 540) % 360) - 180;
  return a + d * t;
};

const mixHand = (a: TanganPose, b: TanganPose, t: number): TanganPose => ({ p: lerpP(a.p, b.p, t), a: lerpAng(a.a, b.a, t), mode: t < 0.5 ? a.mode : b.mode });

/** Campur dua pose (t 0..1). Pakai dengan ramp() supaya peralihan ber-easing. */
export const mixPose = (pa: Pose | PoseJadi, pb: Pose | PoseJadi, t: number): PoseJadi => {
  const a = "hands" in pa ? pa : resolvePose(pa);
  const b = "hands" in pb ? pb : resolvePose(pb);
  const ba = a.box ?? b.box;
  const bb = b.box ?? a.box;
  return {
    hip: lerpP(a.hip, b.hip, t),
    lean: lerp(a.lean, b.lean, t),
    turn: lerp(a.turn, b.turn, t),
    shrug: lerp(a.shrug, b.shrug, t),
    head: { turn: lerp(a.head.turn, b.head.turn, t), tilt: lerp(a.head.tilt, b.head.tilt, t), dy: lerp(a.head.dy, b.head.dy, t) },
    box:
      ba && bb
        ? { x: lerp(ba.x, bb.x, t), y: lerp(ba.y, bb.y, t), rot: lerp(ba.rot, bb.rot, t), balik: lerp(ba.balik, bb.balik, t), s: lerp(ba.s, bb.s, t) }
        : null,
    feet: [lerpP(a.feet[0], b.feet[0], t), lerpP(a.feet[1], b.feet[1], t)],
    hands: [mixHand(a.hands[0], b.hands[0], t), mixHand(a.hands[1], b.hands[1], t)],
    holding: t < 0.5 ? a.holding : b.holding,
  };
};

const FEET: [Pt, Pt] = [
  [-70, 0],
  [70, 0],
];
const box0: KotakPose = { x: 0, y: -540, rot: 0, balik: 0, s: 1 };

/** Pose siap pakai. Salin dan ubah untuk cerita baru. */
export const POSE = {
  /** Memegang paket di depan perut dengan dua tangan. */
  bawa: { hip: [0, 0], lean: 0, turn: 0, shrug: 0, head: { turn: 0, tilt: 0, dy: 0 }, box: box0, hold: "sisi", feet: FEET } as Pose,
  /** Mengangkat paket setinggi dada, satu tangan di atas satu di bawah, siap dibolak-balik (`box.balik`). */
  periksa: {
    hip: [0, 0],
    lean: -2,
    turn: 0.1,
    shrug: 0.2,
    head: { turn: 0.25, tilt: 8, dy: 6 },
    box: { x: 40, y: -545, rot: -4, balik: 0, s: 1 },
    hold: "atasBawah",
    feet: FEET,
  } as Pose,
  /** Paket dikepit di pinggang kiri, tangan kanan terbuka ke atas: "kosong?". */
  angkatBahu: {
    hip: [10, 0],
    lean: 3,
    turn: 0,
    shrug: 0.7,
    head: { turn: -0.1, tilt: -9, dy: 0 },
    box: { x: -170, y: -510, rot: -8, balik: 0, s: 0.92 },
    hold: "pinggang",
    free: { R: { p: [262, -660], a: -28, mode: "buka" } },
    feet: FEET,
  } as Pose,
  /** Menunduk mendengarkan paket di depan perut. */
  dengar: { hip: [0, 0], lean: 0, turn: 0, shrug: 0.1, head: { turn: -0.15, tilt: 9, dy: 14 }, box: { x: 0, y: -520, rot: 0, balik: 0, s: 1 }, hold: "sisi", feet: FEET } as Pose,
  /** Tersentak: paket ditarik ke dada, bahu naik, kepala mundur dan berpaling. */
  sentak: {
    hip: [0, -6],
    lean: -3,
    turn: -0.15,
    shrug: 1,
    head: { turn: -0.45, tilt: -8, dy: -4 },
    box: { x: -6, y: -640, rot: 3, balik: 0, s: 1.02 },
    hold: "sisi",
    feet: FEET,
  } as Pose,
  /** Menoleh lewat bahu ke kanan layar (ke belakang), paket dipeluk di dada. */
  tolehBahu: {
    hip: [0, 0],
    lean: -4,
    turn: 0.55,
    shrug: 0.6,
    head: { turn: 1, tilt: -5, dy: -6 },
    box: { x: -30, y: -610, rot: -6, balik: 0, s: 0.98 },
    hold: "sisi",
    feet: FEET,
  } as Pose,
  /** Mundur selangkah: paket dijauhkan sejauh lengan, badan condong ke belakang, satu kaki mundur. */
  mundur: {
    hip: [-16, -10],
    lean: -5,
    turn: -0.2,
    shrug: 0.9,
    head: { turn: -0.35, tilt: -10, dy: -10 },
    box: { x: 16, y: -450, rot: 4, balik: 0, s: 1.1 },
    hold: "sisi",
    feet: [
      [-96, -34],
      [70, 0],
    ],
  } as Pose,
};

/**
 * Lengan tampak depan: lengan atas mula-mula menggantung di sisi badan (10 derajat keluar); bila tangan
 * terlalu jauh untuk lengan bawah, lengan atas diputar keluar lalu ke atas sedikit demi sedikit.
 * Tangan yang dekat siku terbaca sebagai lengan bawah yang mengarah ke kamera (memendek), bukan sayap.
 */
const lengan = (sh: Pt, hand: Pt, l1: number, l2: number, out: 1 | -1): [Pt, Pt] => {
  for (let k = 0; k <= 150; k++) {
    const phi = ((10 + k) * Math.PI) / 180;
    const el: Pt = [sh[0] + out * Math.sin(phi) * l1, sh[1] + Math.cos(phi) * l1];
    if (Math.hypot(hand[0] - el[0], hand[1] - el[1]) <= l2) return [el, hand];
  }
  return ik(sh, hand, l1, l2, out, 0.5);
};

export type KurirProps = {
  f: number;
  pose: Pose | PoseJadi;
  ekspresi?: Ekspresi;
  /** Arah lirikan pupil. */
  gx?: number;
  gy?: number;
  /** 0..1 tangan dan paket gemetar. */
  gemetar?: number;
  paket?: PaketProps;
  kaki?: boolean;
  warna?: string;
};

/**
 * Raka, kurir malam, tampak depan, digerakkan pose. Urutan gambar: kaki, badan, kepala, lengan,
 * paket, tangan yang memegang paket (di atas tepi kotak), tangan bebas.
 * Satu kepala, dua lengan, dua kaki, lima jari per tangan: tidak ada anggota dobel.
 */
export const KurirDepan: React.FC<KurirProps> = ({ f, pose, ekspresi = "tenang", gx = 0, gy = 0, gemetar = 0, paket = {}, kaki = true, warna = C.cyan }) => {
  const P = "hands" in pose ? pose : resolvePose(pose);
  const breath = Math.sin(f * 0.12) * 3;
  const shake: Pt = [gemetar * Math.sin(f * 1.7) * 3.5, gemetar * Math.cos(f * 2.3) * 2];
  const hip: Pt = [P.hip[0], -440 + P.hip[1]];
  const sy = -716 - P.shrug * 24 + breath;
  const hw = 124 - 20 * Math.abs(P.turn);
  const tx = P.turn * 34;
  const up = (p: Pt): Pt => rotP([p[0] + hip[0], p[1] + P.hip[1]], hip, P.lean);
  const shL = up([-(hw - 10), sy + 16]);
  const shR = up([hw - 10, sy + 16]);
  const open = (ekspresi === "kaget" ? 1.25 : ekspresi === "takut" ? 1.12 : ekspresi === "curiga" ? 0.55 : 1) * (ekspresi === "kaget" ? 1 : blinkAt(f, 37));
  const pupil = ekspresi === "kaget" ? 0.32 : ekspresi === "takut" ? 0.38 : 0.5;
  const ht = P.head.turn;
  const fx = ht * 26;
  const torso = `M${-40 + tx * 0.3} ${sy - 34}Q${-hw * 0.6} ${sy - 30} ${-hw + 4} ${sy - 12}Q${-hw - 24} ${sy - 2} ${-hw - 18} ${sy + 46}L${-hw + 4} ${sy + 150}C${-hw + 4} -560 -114 -500 -106 -440L106 -440C114 -500 ${hw - 4} -560 ${hw - 4} ${sy + 150}L${hw + 18} ${sy + 46}Q${hw + 24} ${sy - 2} ${hw - 4} ${sy - 12}Q${hw * 0.6} ${sy - 30} ${40 + tx * 0.3} ${sy - 34}Q${tx * 0.3} ${sy - 22} ${-40 + tx * 0.3} ${sy - 34}Z`;
  const hands = P.hands.map((h) => (P.box ? { ...h, p: [h.p[0] + shake[0], h.p[1] + shake[1] + breath * 0.6] as Pt } : h));
  const arms = [0, 1].map((i) => {
    const sh = i === 0 ? shL : shR;
    const h = hands[i];
    // siku menggantung di sisi badan; lengan bawah memendek bila mengarah ke kamera
    const [el, wr] = lengan(sh, h.p, 205, 192, i === 0 ? -1 : 1);
    return { sh, el, wr, h };
  });
  const box = P.box;
  const drawArm = (i: number) => {
    const { sh, el, wr } = arms[i];
    const cuffA = Math.atan2(wr[1] - el[1], wr[0] - el[0]);
    const cx = wr[0] - Math.cos(cuffA) * 26;
    const cy = wr[1] - Math.sin(cuffA) * 26;
    const nx = -Math.sin(cuffA) * 26;
    const ny = Math.cos(cuffA) * 26;
    return (
      <g key={`arm${i}`}>
        <Segmen a={sh} b={el} w0={70} w1={54} color={warna} fill={JAKET} />
        <Segmen a={el} b={wr} w0={54} w1={44} color={warna} fill={JAKET} />
        <Glow size="s">
          <Tube d={`M${cx + nx} ${cy + ny}L${cx - nx} ${cy - ny}`} color={C.yellow} w={7} />
        </Glow>
      </g>
    );
  };
  const drawHand = (i: number) => {
    const { wr, h } = arms[i];
    return <Tangan key={`hand${i}`} x={wr[0]} y={wr[1]} a={h.a} sisi={i === 0 ? 1 : -1} mode={h.mode} color={warna} s={1.12} />;
  };
  return (
    <g>
      {/* kaki: pinggul ke lutut ke sepatu */}
      {kaki ? (
        <g>
          {[0, 1].map((i) => (
            <Kaki key={i} hip={[hip[0] + (i === 0 ? -58 : 58), hip[1] - 6]} foot={P.feet[i]} out={i === 0 ? -1 : 1} color={warna} edgeColor={C.violet} />
          ))}
        </g>
      ) : null}
      {/* badan atas: condong dari pinggul */}
      <g transform={`translate(${P.hip[0]} ${P.hip[1]}) rotate(${P.lean} 0 -440)`}>
        <path d={torso} fill="url(#g-jacket)" />
        <Glow size="s">
          <Tube d={torso} color={warna} w={5} />
          <Tube d={`M${-hw + 8} ${sy + 128}H${hw - 8}`} color={C.yellow} w={9} />
          <Tube d="M-104 -452H104" color={C.violet} w={5} />
        </Glow>
        <path d={`M${tx} ${sy + 4}V-452`} stroke="#5a4a96" strokeWidth={3} />
        <Glow size="s">
          <Tube d={`M${-44 + tx * 0.6} ${sy - 30}L${tx} ${sy + 10}L${44 + tx * 0.6} ${sy - 30}`} color={warna} w={4} />
        </Glow>
        {/* papan nama di dada */}
        <g transform={`translate(${52 + tx * 1.2} ${sy + 62}) scale(${1 - Math.abs(P.turn) * 0.25} 1)`}>
          <path d={rectD(-44, -21, 88, 40, 5)} fill="#0d0a24" stroke={C.yellow} strokeWidth={3} />
          <text x={0} y={10} fontFamily={MONO} fontSize={28} fill={C.yellow} textAnchor="middle" letterSpacing={2}>
            RAKA
          </text>
        </g>
        {/* leher + kepala */}
        <g transform={`translate(0 ${P.head.dy + breath * 0.7 + P.shrug * 4}) rotate(${P.head.tilt} 0 -770)`}>
          <path d={rectD(-24 + fx * 0.2, -800, 48, 76, 10)} fill="url(#g-skin)" />
          {ht < 0.5 ? <path d={ellD(-72 + ht * 34, -846, 13, 21)} fill="url(#g-skin)" stroke={SKIN_LINE} strokeWidth={2} /> : null}
          {ht > -0.5 ? <path d={ellD(72 + ht * 34, -846, 13, 21)} fill="url(#g-skin)" stroke={SKIN_LINE} strokeWidth={2} /> : null}
          <path d={ellD(fx * 0.3, -850, 72 - 5 * Math.abs(ht), 86)} fill="url(#g-skin)" />
          <Glow size="s">
            <Tube d={ellD(fx * 0.3, -850, 72 - 5 * Math.abs(ht), 86)} color={warna} w={3.5} core={false} />
          </Glow>
          {/* poni di bawah helm */}
          <path d={`M${-74 + fx * 0.3} -900Q${-40 + fx * 0.5} -872 ${-14 + fx * 0.5} -898Q${14 + fx * 0.5} -874 ${40 + fx * 0.5} -900Q${60 + fx * 0.4} -880 ${74 + fx * 0.3} -900L70 -920L-70 -920Z`} fill="#160a24" />
          {/* helm terbuka */}
          <g transform={`translate(${fx * 0.25} 0)`}>
            <path d="M-94 -886C-100 -1010 100 -1010 94 -886Q0 -912 -94 -886Z" fill="#1b2a5c" />
            <Glow size="s">
              <Tube d="M-94 -886C-100 -1010 100 -1010 94 -886Q0 -912 -94 -886Z" color={warna} w={5} />
              <Tube d={`M${fx * 1.3} -992Q${fx * 1.45} -950 ${fx * 1.3} -905`} color={C.yellow} w={8} />
            </Glow>
            <path d="M-90 -884L-54 -792M90 -884L54 -792" stroke="#3a3a6a" strokeWidth={4} />
          </g>
          {/* wajah */}
          {(() => {
            const ey = -858;
            const sp = 31 * (1 - 0.22 * Math.abs(ht));
            const exL = -sp + fx * 1.25;
            const exR = sp + fx * 1.25;
            const sxL = 1 - 0.3 * Math.max(0, -ht);
            const sxR = 1 - 0.3 * Math.max(0, ht);
            const [biL, boL] = browPts(ekspresi, -1);
            const [biR, boR] = browPts(ekspresi, 1);
            const nx = fx * 1.6;
            const nd = ht >= 0 ? 1 : -1;
            return (
              <g>
                <Eye x={exL} y={ey} open={open} gx={gx} gy={gy} pupil={pupil} sx={sxL} />
                <Eye x={exR} y={ey} open={open} gx={gx} gy={gy} pupil={pupil} sx={sxR} />
                <path d={`M${exL - 21} ${ey - 27 + boL}L${exL + 16} ${ey - 30 + biL}`} stroke={DARK} strokeWidth={8} strokeLinecap="round" />
                <path d={`M${exR + 21} ${ey - 27 + boR}L${exR - 16} ${ey - 30 + biR}`} stroke={DARK} strokeWidth={8} strokeLinecap="round" />
                <path d={`M${nx} -850L${nx + nd * (7 + 8 * Math.abs(ht))} -826L${nx - nd * 4} -822`} fill="none" stroke={SKIN_LINE} strokeWidth={3.5} strokeLinejoin="round" />
                <Mouth x={fx * 1.35} y={-798} e={ekspresi} f={f} />
                {ekspresi === "takut" || ekspresi === "kaget" ? (
                  <path d={`M${66 + fx * 0.3} -905q9 15 0 22q-9 -7 0 -22Z`} fill={C.cyan} transform={`translate(0 ${(f * 0.8) % 30})`} opacity={0.9} />
                ) : null}
              </g>
            );
          })()}
        </g>
      </g>
      {/* lengan (di belakang paket) */}
      {drawArm(0)}
      {drawArm(1)}
      {/* paket */}
      {box ? (
        <g transform={`translate(${box.x + shake[0]} ${box.y + shake[1] + breath * 0.6}) rotate(${box.rot}) scale(${box.s})`}>
          <Paket {...paket} balik={box.balik} />
        </g>
      ) : null}
      {/* tangan: di atas tepi paket, jari melingkar ke muka depan */}
      {drawHand(0)}
      {drawHand(1)}
    </g>
  );
};

// =====================================================================================================
// Kurir naik skuter, tampak 3/4
// =====================================================================================================

/**
 * Raka naik skuter. Skuter tampak samping menghadap kanan; Raka tampak 3/4 (dada, papan nama, dan kedua
 * mata terlihat) supaya wajah terbaca di ponsel. Dua tangan menggenggam setang (dekat dan jauh), kaki di dek,
 * paket besar di rak belakang dengan label yang terbaca.
 */
export const KurirMotor: React.FC<{
  f: number;
  spin: number;
  /** Arah lirikan pupil -1..1 (-1 = ke belakang, ke paket). */
  lirik?: number;
  /** 0..1 kepala menoleh ke belakang (ke paket). */
  toleh?: number;
  ekspresi?: Ekspresi;
  paket?: PaketProps;
  lampu?: number;
  warna?: string;
}> = ({ f, spin, lirik = 1, toleh = 0, ekspresi = "tenang", paket = {}, lampu = 1, warna = C.cyan }) => {
  const body =
    "M-320 -130C-330 -200 -300 -250 -250 -258L-40 -258C-20 -258 -10 -240 -14 -215L-30 -140L130 -135C150 -135 165 -150 172 -175L205 -370L232 -372L215 -150C210 -120 190 -105 160 -105L-280 -105C-305 -105 -318 -115 -320 -130Z";
  const wheel = (cx: number) => (
    <g>
      <circle cx={cx} cy={-62} r={62} fill="#0b0820" />
      <Glow size="s">
        <Tube d={ellD(cx, -62, 60)} color={C.pink} w={6} />
      </Glow>
      <g transform={`rotate(${spin} ${cx} -62)`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d={`M${cx} -62L${cx + Math.cos((a * Math.PI) / 180) * 44} ${-62 + Math.sin((a * Math.PI) / 180) * 44}`} stroke="#5a3a80" strokeWidth={5} />
        ))}
      </g>
      <circle cx={cx} cy={-62} r={14} fill="#3a2a60" />
    </g>
  );
  const open = ekspresi === "kaget" ? 1.25 : blinkAt(f, 11);
  const breath = Math.sin(f * 0.2) * 2;
  // wajah 3/4 ke kanan; menoleh ke belakang menggeser wajah ke kiri (ke kamera / ke paket)
  const fx = 20 - 46 * toleh;
  const hc: Pt = [-58, -628 + breath];
  const torso = `M-190 -300C-196 -380 -186 -460 -160 -500Q-120 -530 -60 -524Q-14 -518 -8 -480C0 -430 -16 -360 -40 -300Z`;
  const gripN: Pt = [150, -418];
  const gripF: Pt = [232, -446];
  const shN: Pt = [-146, -490 + breath];
  const shF: Pt = [-30, -502 + breath];
  const [elF, wrF] = ik(shF, [gripF[0] - 30, gripF[1] + 4], 170, 160, 1, 0.8);
  const [elN, wrN] = ik(shN, [gripN[0] - 30, gripN[1] + 4], 180, 180, 1, 0.8);
  const [ey1, ey2] = [-30 + fx, 22 + fx * 0.9];
  return (
    <g>
      {/* sorot lampu depan */}
      <defs>
        <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff3c8" stopOpacity={0.55 * lampu} />
          <stop offset="1" stopColor="#fff3c8" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d="M232 -350L760 -470L760 -170Z" fill="url(#beam)" />
      {wheel(-240)}
      {wheel(250)}
      <path d="M215 -150L250 -62" stroke={C.pink} strokeWidth={10} />
      {/* paket di rak belakang (besar, label terbaca) */}
      <g transform="translate(-262 -372) scale(0.95)">
        <Paket w={250} h={190} labelK={1.45} {...paket} />
      </g>
      <path d={body} fill={C.ink3} />
      <Glow size="s">
        <Tube d={body} color={C.pink} w={5} />
        <Tube d="M188 -100Q250 -152 312 -100" color={C.pink} w={5} />
      </Glow>
      <Glow size="m">
        <circle cx={226} cy={-346} r={14} fill="#fff7d6" />
        <rect x={-330} y={-208} width={12} height={26} rx={4} fill={C.red} />
      </Glow>
      {/* jok */}
      <path d="M-170 -268Q-100 -288 -30 -262" stroke="#1a1238" strokeWidth={24} strokeLinecap="round" fill="none" />
      {/* kaki jauh (sebagian tertutup kaki dekat) */}
      <Segmen a={[-80, -300]} b={[54, -312]} w0={70} w1={58} color={mix(warna, C.ink, 0.35)} fill="#0e0a24" />
      <Segmen a={[54, -312]} b={[80, -150]} w0={58} w1={48} color={mix(warna, C.ink, 0.35)} fill="#0e0a24" />
      {/* setang: batang, lalu lengan jauh */}
      <path d="M205 -370L196 -432" stroke={C.pink} strokeWidth={8} />
      <Glow size="s">
        <Tube d={`M${gripN[0] - 10} ${gripN[1]}L${gripF[0] + 10} ${gripF[1]}`} color={C.pink} w={9} />
      </Glow>
      <Segmen a={shF} b={elF} w0={58} w1={48} color={mix(warna, C.ink, 0.25)} fill="#1a1240" />
      <Segmen a={elF} b={wrF} w0={48} w1={40} color={mix(warna, C.ink, 0.25)} fill="#1a1240" />
      <Tangan x={wrF[0]} y={wrF[1]} a={-8} sisi={-1} mode="genggam" color={mix(warna, C.ink, 0.25)} s={1.0} />
      {/* badan 3/4: dada, garis reflektor, papan nama */}
      <path d={torso} fill="url(#g-jacket)" />
      <Glow size="s">
        <Tube d={torso} color={warna} w={5} />
        <Tube d="M-190 -418Q-110 -404 -12 -430" color={C.yellow} w={9} />
      </Glow>
      <g transform="translate(-74 -474) rotate(-6)">
        <path d={rectD(-40, -19, 80, 36, 4)} fill="#0d0a24" stroke={C.yellow} strokeWidth={3} />
        <text x={0} y={9} fontFamily={MONO} fontSize={25} fill={C.yellow} textAnchor="middle" letterSpacing={2}>
          RAKA
        </text>
      </g>
      {/* kaki dekat: paha, lutut, betis, sepatu di dek */}
      <Segmen a={[-140, -296]} b={[24, -296]} w0={80} w1={64} color={warna} fill="#120c2c" />
      <Segmen a={[24, -296]} b={[40, -146]} w0={64} w1={54} color={warna} fill="#120c2c" />
      <path d={ellD(58, -130, 48, 18)} fill="#0b0820" />
      <Glow size="s">
        <Tube d={ellD(58, -130, 48, 18)} color={warna} w={4} />
      </Glow>
      {/* kepala 3/4 */}
      <g transform={`rotate(${-6 * toleh} -60 -560)`}>
        <path d={rectD(-80, -580, 46, 50, 10)} fill="url(#g-skin-r)" />
        {fx > 0 ? <path d={ellD(-112 + fx * 0.3, -620, 12, 20)} fill="url(#g-skin-r)" stroke={SKIN_LINE} strokeWidth={2} /> : null}
        <path d={ellD(hc[0] + fx * 0.25, hc[1], 66, 76)} fill="url(#g-skin-r)" />
        <Glow size="s">
          <Tube d={ellD(hc[0] + fx * 0.25, hc[1], 66, 76)} color={warna} w={3} core={false} />
        </Glow>
        {/* helm */}
        <g transform={`translate(${fx * 0.25} ${breath})`}>
          <path d="M-136 -650C-146 -790 46 -790 30 -660Q-50 -686 -136 -650Z" fill="#1b2a5c" />
          <Glow size="s">
            <Tube d="M-136 -650C-146 -790 46 -790 30 -660Q-50 -686 -136 -650Z" color={warna} w={5} />
            <Tube d={`M${-60 + fx} -760Q${-56 + fx * 1.1} -720 ${-60 + fx} -676`} color={C.yellow} w={8} />
          </Glow>
        </g>
        {/* wajah: dua mata (yang jauh lebih sempit), alis, hidung ke arah hadap, mulut */}
        <Eye x={hc[0] + ey1} y={hc[1] - 6} open={open} gx={lirik} gy={0} r={18} sx={1 - 0.15 * (1 - toleh)} />
        <Eye x={hc[0] + ey2} y={hc[1] - 6} open={open} gx={lirik} gy={0} r={18} sx={0.72 + 0.2 * toleh} />
        {[ey1, ey2].map((ex, i) => {
          const lift = ekspresi === "heran" ? (i === 0 ? -14 : -4) : ekspresi === "kaget" ? -16 : 0;
          return (
            <path
              key={i}
              d={`M${hc[0] + ex - 18} ${hc[1] - 36 + lift}L${hc[0] + ex + 16} ${hc[1] - 38 + lift * 0.6}`}
              stroke={DARK}
              strokeWidth={8}
              strokeLinecap="round"
            />
          );
        })}
        <path
          d={`M${hc[0] + fx * 1.8} ${hc[1] - 2}L${hc[0] + fx * 1.8 + (toleh > 0.5 ? -10 : 14)} ${hc[1] + 22}L${hc[0] + fx * 1.8} ${hc[1] + 26}`}
          fill="none"
          stroke={SKIN_LINE}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        <Mouth x={hc[0] + fx * 1.3} y={hc[1] + 46} e={ekspresi} f={f} w={18} />
      </g>
      {/* lengan dekat ke setang, tangan menggenggam grip */}
      <Segmen a={shN} b={elN} w0={66} w1={52} color={warna} fill={JAKET} />
      <Segmen a={elN} b={wrN} w0={52} w1={42} color={warna} fill={JAKET} />
      <Tangan x={wrN[0]} y={wrN[1]} a={-6} sisi={-1} mode="genggam" color={warna} s={1.12} />
    </g>
  );
};

// =====================================================================================================
// Pengintai
// =====================================================================================================

/**
 * Pengintai: mantel panjang berbahu, topi lebar, payung digenggam tangan kiri (kepalan di gagang).
 * `angkat` 0..1: tangan kanan naik mengangkat pinggir topi (mata merah jadi terlihat).
 * `senyum` 0..1: senyum melebar pelan, mata menyipit, gigi tampak di atas 0,6.
 * Wajah dirancang terbaca di close-up (skala >= 1,2): pakai shot dekat untuk reveal.
 */
export const Pengintai: React.FC<{ f: number; angkat?: number; tilt?: number; senyum?: number; warna?: string; payung?: boolean; tetes?: boolean }> = ({
  f,
  angkat = 0,
  tilt = 0,
  senyum = 0.4,
  warna = C.red,
  payung = true,
  tetes = false,
}) => {
  const coat =
    "M-62 -738Q-112 -734 -122 -690C-134 -600 -140 -300 -152 -130L152 -130C140 -300 134 -600 122 -690Q112 -734 62 -738Q0 -752 -62 -738Z";
  const breath = Math.sin(f * 0.09) * 2;
  const shR: Pt = [100, -700];
  const handT: Pt = [interpolate(angkat, [0, 1], [138, 92]), interpolate(angkat, [0, 1], [-430, -862])];
  const [elR, wrR] = ik(shR, handT, 175, 165, 1, 0.4);
  const canopy = "M-310 -960Q-70 -1170 170 -960Q110 -985 50 -960Q-10 -985 -70 -960Q-130 -985 -190 -960Q-250 -985 -310 -960Z";
  const brimLift = angkat * 7;
  const shade = 0.82 * (1 - 0.55 * angkat);
  const sm = senyum;
  const skin = "#a8698f";
  const mouthW = 20 + 14 * sm;
  const my = -764;
  const mouth = `M${-mouthW} ${my - 4 * sm}Q0 ${my + 4 + 20 * sm} ${mouthW} ${my - 4 * sm}`;
  const mouthIn = `M${-mouthW} ${my - 4 * sm}Q0 ${my + 4 + 20 * sm} ${mouthW} ${my - 4 * sm}Q0 ${my + 2 + 4 * sm} ${-mouthW} ${my - 4 * sm}Z`;
  return (
    <g>
      {payung ? (
        <g>
          <path d={canopy} fill={warna} opacity={0.14} />
          <Glow size="m">
            <Tube d={canopy} color={warna} w={6} />
          </Glow>
          <path d="M-70 -1066L-190 -962M-70 -1066L50 -962M-70 -1066L-70 -960" stroke={mix(warna, C.ink, 0.4)} strokeWidth={3} />
          {tetes
            ? [-310, -190, -70, 50, 170].map((x, i) => {
                const t = ((f + i * 11) % 26) / 26;
                return <ellipse key={i} cx={x} cy={-958 + t * 150} rx={3.5} ry={7} fill={mix(warna, "#ffffff", 0.5)} opacity={0.75 * (1 - t)} />;
              })
            : null}
        </g>
      ) : null}
      {/* kaki */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <Segmen a={[s * 44, -150]} b={[s * 40, -22]} w0={36} w1={32} color={warna} fill={C.ink} edge={5} />
          <path d={ellD(s * 46, -12, 38, 14)} fill={C.ink} stroke={warna} strokeWidth={3} />
        </g>
      ))}
      <path d={coat} fill="url(#g-coat)" transform={`translate(0 ${breath * 0.3})`} />
      <Glow size="s">
        <Tube d={coat} color={warna} w={5} />
        <Tube d="M-60 -735L-86 -800L-26 -752M60 -735L86 -800L26 -752" color={warna} w={4} />
        <Tube d="M-128 -480Q0 -462 128 -480" color={warna} w={5} />
        <Tube d="M-110 -380H-50M50 -380H110" color={warna} w={3} />
      </Glow>
      <path d="M0 -700L8 -134" stroke={mix(warna, C.ink, 0.5)} strokeWidth={3} />
      {[-560, -440, -320].map((y) => (
        <circle key={y} cx={14} cy={y} r={6} fill={mix(warna, C.ink, 0.5)} />
      ))}
      {/* kepala */}
      <g transform={`rotate(${tilt} 0 -760)`}>
        <path d={rectD(-20, -764, 40, 44, 8)} fill="#6a3d62" />
        <path d={ellD(0, -800, 56, 68)} fill={skin} />
        <Glow size="s">
          <Tube d={ellD(0, -800, 56, 68)} color={warna} w={3} core={false} />
        </Glow>
        {/* bayangan pinggir topi di atas mata, menipis saat topi diangkat */}
        <path d="M-56 -800Q0 -826 56 -800L56 -870L-56 -870Z" fill="#14081f" opacity={shade} />
        {/* mata: putih redup, iris merah menyala, kelopak menyipit saat tersenyum */}
        {[-1, 1].map((s) => {
          const ex = s * 22;
          const ey = -810;
          const ry = 9.5 * (1 - 0.45 * sm);
          return (
            <g key={s}>
              <ellipse cx={ex} cy={ey} rx={14} ry={ry} fill="#d9b8d0" opacity={0.35 + 0.6 * angkat} />
              <Glow size="s">
                <circle cx={ex + 1} cy={ey + 0.5} r={6.5} fill={C.red} />
              </Glow>
              <circle cx={ex + 1} cy={ey + 0.5} r={2.6} fill="#14000a" />
              <circle cx={ex + 3.2} cy={ey - 2} r={1.6} fill="#ffffff" />
              {/* kelopak bawah naik (mata tersenyum) */}
              <path d={`M${ex - 15} ${ey + ry + 2}Q${ex} ${ey + ry - 6 * sm} ${ex + 15} ${ey + ry + 2}`} stroke="#3a0a24" strokeWidth={3} fill="none" opacity={0.4 + 0.6 * sm} />
              {/* alis turun ke dalam */}
              <path d={`M${ex + s * 18} ${ey - 20 - 4 * sm}L${ex - s * 12} ${ey - 13 + 2 * sm}`} stroke="#1a0612" strokeWidth={6} strokeLinecap="round" opacity={0.5 + 0.5 * angkat} />
            </g>
          );
        })}
        <path d="M0 -800L6 -782L-3 -780" stroke="#4a1a3a" strokeWidth={3} fill="none" strokeLinejoin="round" />
        {/* senyum yang melebar pelan */}
        {sm > 0.55 ? <path d={mouthIn} fill="#2a0618" /> : null}
        {sm > 0.6 ? (
          <path d={`M${-mouthW * 0.75} ${my - 1}Q0 ${my + 10 * sm} ${mouthW * 0.75} ${my - 1}`} stroke="#f2dde9" strokeWidth={5 * (sm - 0.6) * 2.5} fill="none" strokeLinecap="round" />
        ) : null}
        <path d={mouth} stroke="#3a0a24" strokeWidth={4.5} fill="none" strokeLinecap="round" />
        {sm > 0.4 ? (
          <path d={`M${-mouthW - 6} ${my - 14}Q${-mouthW - 10} ${my - 2} ${-mouthW - 2} ${my + 6}M${mouthW + 6} ${my - 14}Q${mouthW + 10} ${my - 2} ${mouthW + 2} ${my + 6}`} stroke="#5a2048" strokeWidth={2.5} fill="none" opacity={(sm - 0.4) / 0.6} />
        ) : null}
        {/* topi, pinggirnya terangkat oleh tangan */}
        <g transform={`rotate(${-brimLift} 60 -852)`}>
          <path d="M-58 -850L-50 -936L50 -936L58 -850Z" fill={C.ink} />
          <path d={ellD(0, -852, 112, 17)} fill={C.ink} />
          <Glow size="s">
            <Tube d="M-58 -850L-50 -936L50 -936L58 -850" color={warna} w={4} />
            <Tube d={ellD(0, -852, 112, 17)} color={warna} w={4} />
          </Glow>
        </g>
      </g>
      {/* lengan kanan bebas (naik ke pinggir topi) */}
      <Segmen a={shR} b={elR} w0={44} w1={38} color={warna} fill={C.ink2} edge={6} />
      <Segmen a={elR} b={wrR} w0={38} w1={32} color={warna} fill={C.ink2} edge={6} />
      <Tangan x={wrR[0]} y={wrR[1]} a={interpolate(angkat, [0, 1], [96, -110])} sisi={-1} mode={angkat > 0.5 ? "pegang" : "buka"} color={warna} s={0.85} skin={skin} />
      {/* gagang payung DI DEPAN badan, lalu lengan kiri dan kepalan yang menggenggamnya */}
      {payung ? (
        <g>
          <path d="M-70 -1066V-500Q-70 -462 -100 -470" fill="none" stroke="#7a3a6a" strokeWidth={9} strokeLinecap="round" />
          <Glow size="s">
            <path d="M-70 -1066V-500Q-70 -462 -100 -470" fill="none" stroke={warna} strokeWidth={3} strokeLinecap="round" />
          </Glow>
        </g>
      ) : null}
      <Segmen a={[-100, -700]} b={[-142, -590]} w0={44} w1={38} color={warna} fill={C.ink2} edge={6} />
      <Segmen a={[-142, -590]} b={[-108, -540]} w0={38} w1={32} color={warna} fill={C.ink2} edge={6} />
      <Tangan x={-112} y={-542} a={-4} sisi={1} mode="genggam" color={warna} s={0.85} skin={skin} />
    </g>
  );
};
