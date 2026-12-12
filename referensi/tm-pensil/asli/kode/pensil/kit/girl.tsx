/**
 * Tokoh pensil: anak perempuan berambut panjang, belah tengah, piyama kaus.
 * Digambar dari koordinat lokal (pusat kepala = 0,0; wajah ~200x250 unit) lalu ditaruh dengan x, y, s.
 *
 * Aturan tubuh: tiap tangan yang digambar punya bahu -> siku -> tangan sendiri. Lengan yang tidak terlihat
 * harus benar-benar tertutup (selimut, bingkai), jangan dihilangkan begitu saja.
 */
import React from "react";
import { Arm, ArmDraw } from "./arm";
import { Erase, FormHatch, Ghost, GuideEllipse, Line, PaperFill, Smudge, Tone } from "./marks";
import { ellipse, P, spline } from "./pencil";

export { Hand } from "./hand";
export type { HandPose } from "./hand";
export { ikElbow, reachArm, UPPER, FORE } from "./arm";
export type { Arm } from "./arm";

export type Eyes = "open" | "wide" | "closed" | "relief";
export type Mouth = "neutral" | "tight" | "open" | "smile" | "exhale";
export type Brows = "calm" | "fear" | "up";

/** Titik bahu tokoh (lokal), sudah memperhitungkan shrug. */
/** jarak bahu dari sumbu badan (unit lokal kepala). Bahu anak ~1.25x lebar kepala. */
export const SHOULDER_X = 124;
/** Titik bahu tokoh (lokal), sudah memperhitungkan shrug. */
export const shoulderAt = (sideSign: -1 | 1, shrug = 0): P => [sideSign * SHOULDER_X, 212 - shrug];

export type GirlProps = {
  x: number;
  y: number;
  s: number;
  seed: string;
  view?: "front" | "back";
  tilt?: number;
  /** -1..1: wajah menoleh ke kiri/kanan layar (fitur bergeser) */
  turn?: number;
  eyes?: Eyes;
  /** arah bola mata -1..1 */
  look?: P;
  mouth?: Mouth;
  brows?: Brows;
  /** 0..1 kegelapan wajah (0.15 tersinar bulan, 0.55 gelap kamar) */
  shade?: number;
  /** sisi wajah yang kena cahaya: -1 kiri layar, 1 kanan layar */
  lightSide?: number;
  /** lengan kiri layar dan kanan layar; null = tertutup benda lain */
  armL?: Arm | null;
  armR?: Arm | null;
  /** gambar badan (bahu, kaus) */
  body?: boolean;
  /** garis bantu konstruksi kepala */
  guides?: boolean;
  /** bahu naik karena takut (unit lokal) */
  shrug?: number;
  /** gemetar kecil */
  shiver?: number;
  /** "arms" = hanya gambar lengan (untuk lengan yang menimpa benda di depan badan: selimut, kusen) */
  only?: "arms";
};


const SH_L: P = [-SHOULDER_X, 212];
const SH_R: P = [SHOULDER_X, 212];

export const Girl: React.FC<GirlProps> = (p) => {
  const {
    x,
    y,
    s,
    seed,
    view = "front",
    tilt = 0,
    turn = 0,
    eyes = "open",
    look = [0, 0],
    mouth = "neutral",
    brows = "calm",
    shade = 0.3,
    lightSide = 1,
    armL = null,
    armR = null,
    body = true,
    guides = true,
    shrug = 0,
    only,
  } = p;
  const k = 1 / s; // jaga tebal garis dan rapat arsiran tetap sama di layar
  const lw = 3.2 * k;
  const sp = 10 * k;
  const amp = 1.5 * k;
  const ln = 130 * k;

  const face = faceShape();
  const hairBack = hairBackShape();

  const fx = turn * 26;

  const arm = (a: Arm, sd: -1 | 1) => (
    <ArmDraw
      from={[sd < 0 ? SH_L[0] : SH_R[0], (sd < 0 ? SH_L[1] : SH_R[1]) - shrug]}
      arm={a}
      seed={seed + (sd < 0 ? "aL" : "aR")}
      lw={lw}
      amp={amp}
      sp={sp}
      shade={shade}
      side={sd}
      lightSide={lightSide}
      guides={guides}
    />
  );

  if (only === "arms") {
    return (
      <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
        {armL && arm(armL, -1)}
        {armR && arm(armR, 1)}
      </g>
    );
  }

  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      {/* rambut belakang */}
      {view === "front" && (
        <g>
          <PaperFill shape={hairBack} />
          <Tone shape={hairBack} tone={0.82} seed={seed + "hb"} angle={84} spacing={sp * 0.9} len={ln * 1.3} />
          <Smudge shape={hairBack.map(([a, b]) => [a * 0.9, b * 0.95] as P)} dark={0.18} blur="M" />
          <Line pts={hairBack} seed={seed + "hbo"} w={lw} amp={amp} closed />
          {[-150, -120, 118, 146].map((hx, i) => (
            <Line key={i} pts={[[hx * 0.75, 40], [hx * 0.95, 180], [hx, 310]]} seed={seed + "hs" + i} w={lw * 0.6} dark={0.6} amp={amp} />
          ))}
        </g>
      )}

      {/* badan: bahu miring (trapezius) lalu bulat (deltoid), gaun tidur longgar, arsiran lintas-kontur di sisi gelap */}
      {body && (
        <Torso seed={seed} shrug={shrug} shade={shade} lightSide={lightSide} view={view} lw={lw} amp={amp} sp={sp} ln={ln} guides={guides} armsFront={!!(armL || armR)} />
      )}

      {/* leher */}
      {view === "front" && (
        <g>
          {/* leher melebar ke dada (tidak berujung kotak), kulit diusap seperti wajah, bukan diarsir */}
          <PaperFill shape={[[-34, 90], [34, 90], [36, 146 - shrug], [50, 178 - shrug], [0, 196 - shrug], [-50, 178 - shrug], [-36, 146 - shrug]]} />
          <Smudge shape={ellipse(0, 112, 34, 22, 12)} dark={0.22 + shade * 0.3} blur="S" />
          <Smudge shape={ellipse(-lightSide * 24, 140 - shrug, 14, 34, 10)} dark={0.1 + shade * 0.25} blur="S" />
          <Line pts={spline([[-32, 100], [-35, 150 - shrug], [-48, 176 - shrug]], 4)} seed={seed + "nkL"} w={lw} amp={amp} />
          <Line pts={spline([[32, 100], [35, 150 - shrug], [48, 176 - shrug]], 4)} seed={seed + "nkR"} w={lw} amp={amp} />
          <Line pts={[[-14, 182 - shrug], [0, 188 - shrug], [14, 182 - shrug]]} seed={seed + "clav"} w={lw * 0.4} dark={0.35} amp={amp} />
        </g>
      )}

      {/* tampak belakang: lengan menjulur ke depan badan, jadi tertutup kepala/rambut */}
      {view === "back" && armL && arm(armL, -1)}
      {view === "back" && armR && arm(armR, 1)}

      {/* kepala */}
      {view === "front" ? (
        <g>
          <PaperFill shape={face} />
          {/* wajah: kulit diusap jari (bukan diarsir) di sisi yang jauh dari cahaya; arsiran tipis hanya bila ruang gelap */}
          <Smudge shape={ellipse(-lightSide * 62, 10, 44, 100, 14)} dark={0.1 + shade * 0.35} blur="M" />
          <Smudge shape={ellipse(0, -96, 90, 26, 12)} dark={0.08 + shade * 0.25} blur="M" />
          <Smudge shape={ellipse(fx * 1.1, 112, 40, 14, 10)} dark={0.06 + shade * 0.2} blur="S" />
          {shade > 0.35 && (
            <Tone
              shape={face.map(([a, b]) => [lightSide > 0 ? Math.min(a, -36) : Math.max(a, 36), b] as P)}
              tone={(shade - 0.35) * 0.9}
              seed={seed + "fs2"}
              angle={lightSide > 0 ? 100 : 80}
              spacing={sp}
              len={ln * 0.5}
            />
          )}
          <Line pts={face} seed={seed + "face"} w={lw} amp={amp} closed />
          {guides && (
            <g>
              <GuideEllipse cx={0} cy={-20} rx={112} ry={118} />
              <Line pts={[[fx * 0.6, -150], [fx, 140]]} seed={seed + "axis"} w={lw * 0.4} dark={0.14} amp={amp} />
              <Line pts={[[-110 + fx * 0.3, 12], [110 + fx * 0.3, 12]]} seed={seed + "eyel"} w={lw * 0.4} dark={0.12} amp={amp} />
            </g>
          )}
          <Features seed={seed} fx={fx} eyes={eyes} look={look} mouth={mouth} brows={brows} lw={lw} amp={amp} sp={sp} />
          {/* rambut depan: belah tengah, menutup pelipis */}
          <HairFront seed={seed} lw={lw} amp={amp} sp={sp} ln={ln} />
        </g>
      ) : (
        <g>
          <PaperFill shape={HAIR_BACKVIEW} />
          <Tone shape={HAIR_BACKVIEW} tone={0.72 + shade * 0.2} seed={seed + "hbb"} angle={86} spacing={sp * 0.9} len={ln * 1.3} />
          <Smudge shape={HAIR_BACKVIEW.map(([a, b]) => [a * 0.8, b * 0.9 + 20] as P)} dark={0.2 + shade * 0.2} blur="M" />
          <Line pts={HAIR_BACKVIEW} seed={seed + "hbO"} w={lw} amp={amp} closed />
          {[-80, -45, -12, 20, 52, 84].map((hx, i) => (
            <Line key={i} pts={[[hx * 0.3, -140], [hx * 1.05, -40], [hx * 1.05, 120], [hx * 0.95 + 4, 290]]} seed={seed + "st" + i} w={lw * 0.6} dark={0.55} amp={amp} />
          ))}
          {/* kilau rambut di ubun-ubun: dihapus */}
          <Erase pts={[[-70, -100], [-20, -132], [40, -128]]} seed={seed + "sheen"} w={12 * k} strength={0.5 * (1 - shade)} />
        </g>
      )}

      {/* lengan */}
      {view === "front" && armL && arm(armL, -1)}
      {view === "front" && armR && arm(armR, 1)}
    </g>
  );
};

/* ------------------------------------------------------------------ bentuk */

/** Rambut tampak belakang: kepala bulat, jatuh sampai punggung, ujung meruncing tidak rata. */
const HAIR_BACKVIEW: P[] = [
  [0, -152],
  [72, -140],
  [118, -92],
  [128, -10],
  [122, 80],
  [126, 180],
  [118, 270],
  [90, 316],
  [60, 296],
  [30, 322],
  [-6, 300],
  [-40, 326],
  [-72, 298],
  [-104, 318],
  [-124, 262],
  [-128, 176],
  [-124, 80],
  [-130, -10],
  [-120, -94],
  [-74, -140],
];

const faceShape = (): P[] => {
  const out: P[] = [];
  const n = 30;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const sy = Math.sin(a);
    const narrow = sy > 0 ? 1 - 0.3 * sy * sy : 1;
    out.push([Math.cos(a) * 100 * narrow, Math.sin(a) * (sy > 0 ? 128 : 120) - 5]);
  }
  return out;
};

const hairBackShape = (): P[] => [
  [0, -150],
  [70, -138],
  [122, -82],
  [134, 10],
  [138, 120],
  [150, 230],
  [158, 320],
  [100, 340],
  [40, 320],
  [-40, 322],
  [-104, 338],
  [-160, 318],
  [-150, 226],
  [-138, 118],
  [-134, 8],
  [-122, -84],
  [-72, -140],
];

/** lebar badan relatif (1 = versi lama yang terlalu kotak) */
const TW = 0.8;
/** Satu sisi badan (kiri layar), dari pangkal leher ke bawah: trapezius miring, bahu bulat, ketiak, pinggang. */
const torsoSide = (shrug: number): P[] =>
  ([
  [-40 / TW, 160 - shrug],
  [-84, 172 - shrug],
  [-124, 188 - shrug],
  [-156, 208 - shrug],
  [-176, 240 - shrug * 0.7],
  [-182, 290 - shrug * 0.3],
  [-174, 350],
  [-164, 420],
  [-159, 500],
  [-165, 580],
  [-174, 680],
  ] as P[]).map(([a, b]) => [a * TW, b] as P);
const torsoShape = (shrug: number): P[] => {
  const l = torsoSide(shrug);
  const r = l.map(([a, b]) => [-a, b] as P).reverse();
  return [...l, ...r];
};
/** setengah lebar badan menurut tinggi lokal y */
const TORSO_HW: [number, number][] = [
  [180, 120],
  [220, 168],
  [270, 180],
  [330, 178],
  [420, 164],
  [500, 159],
  [580, 165],
  [680, 174],
];
const torsoHW = (y: number): number => {
  for (let i = 1; i < TORSO_HW.length; i++) {
    if (y <= TORSO_HW[i][0]) {
      const [y0, w0] = TORSO_HW[i - 1];
      const [y1, w1] = TORSO_HW[i];
      return w0 + ((w1 - w0) * (y - y0)) / (y1 - y0);
    }
  }
  return TORSO_HW[TORSO_HW.length - 1][1];
};
const torsoHWs = (y: number): number => torsoHW(y) * TW;

type TorsoProps = { seed: string; shrug: number; shade: number; lightSide: number; view: "front" | "back"; lw: number; amp: number; sp: number; ln: number; guides: boolean; armsFront: boolean };

/**
 * Badan dan gaun tidur. Nada dibangun dari arsiran lintas-kontur (busur melintang badan) di sisi jauh dari cahaya,
 * bidang yang kena cahaya hampir kertas. Lipatan kain mengikuti badan: tarikan dari ketiak ke dada saat tangan di
 * depan, lipatan jatuh dari dada ke bawah, garis leher dengan pita kecil.
 */
const Torso: React.FC<TorsoProps> = ({ seed, shrug, shade, lightSide, view, lw, amp, sp, ln, guides, armsFront }) => {
  const shape = torsoShape(shrug);
  const left = torsoSide(shrug);
  const right = left.map(([a, b]) => [-a, b] as P);
  const darkSide = lightSide > 0 ? 1 : -1; // sumbu ke bawah: normal kiri = kiri layar
  const top = 196 - shrug;
  const fold = (raw: P[], key: string, d = 0.5) => {
    const pts = raw.map(([a, b]) => [a * TW, b] as P);
    return (
    <g key={key}>
      <Smudge shape={[...pts.map(([a, b]) => [a + 3 * lightSide * -1, b] as P), ...pts.slice().reverse().map(([a, b]) => [a + 12 * -lightSide, b + 4] as P)]} dark={0.1 + shade * 0.18} blur="S" />
      <Line pts={pts} seed={seed + key} w={lw * 0.55} dark={d} amp={amp} />
    </g>
    );
  };
  return (
    <g>
      <PaperFill shape={shape} />
      {/* siluet gelap (tokoh di bayangan): tambah nada rata, tetap ada busur lintas-kontur di atasnya */}
      {shade > 0.55 && <Tone shape={shape} tone={(shade - 0.45) * 1.5} seed={seed + "torD"} angle={78} spacing={sp} len={ln} />}
      <FormHatch
        axis={[[0, top], [0, 680]]}
        width={(t) => torsoHWs(top + (680 - top) * t)}
        side={darkSide}
        amount={0.2 + shade * 0.42}
        seed={seed + "torF"}
        spacing={sp * 1.15}
        w={lw * 0.5}
        dark={0.72}
        bow={0.55}
        clip={shape}
      />
      {/* bahu sisi gelap: busur mengikuti bulatan bahu */}
      <FormHatch
        axis={[[-darkSide * 50, 178 - shrug], [-darkSide * 124, 214 - shrug], [-darkSide * 142, 280 - shrug * 0.4]]}
        width={() => 26}
        side={darkSide}
        amount={0.3 + shade * 0.4}
        seed={seed + "shF"}
        spacing={sp}
        w={lw * 0.45}
        dark={0.6}
        bow={0.6}
        clip={shape}
      />
      {/* bayangan dagu/rambut jatuh di dada */}
      <Smudge shape={ellipse(0, 196 - shrug, 120, 34, 12)} dark={0.12 + shade * 0.28} blur="M" />
      <Line pts={left} seed={seed + "torL"} w={lw} amp={amp} />
      <Line pts={right} seed={seed + "torR"} w={lw} amp={amp} />
      {view === "front" ? (
        <g>
          {/* garis leher bulat + pita */}
          <Line pts={spline([[-60, 166 - shrug], [-36, 212 - shrug], [0, 228 - shrug], [36, 212 - shrug], [60, 166 - shrug]], 5)} seed={seed + "nk1"} w={lw * 0.85} amp={amp} />
          <Line pts={spline([[-72, 172 - shrug], [-44, 226 - shrug], [0, 244 - shrug], [44, 226 - shrug], [72, 172 - shrug]], 5)} seed={seed + "nk2"} w={lw * 0.5} dark={0.5} amp={amp} />
          <Line pts={ellipse(-11, 248 - shrug, 11, 6.5, 10)} seed={seed + "bw1"} w={lw * 0.55} dark={0.7} closed amp={amp * 0.3} step={5} />
          <Line pts={ellipse(11, 248 - shrug, 11, 6.5, 10)} seed={seed + "bw2"} w={lw * 0.55} dark={0.7} closed amp={amp * 0.3} step={5} />
          <Line pts={[[-2, 252 - shrug], [-8, 272 - shrug]]} seed={seed + "bw3"} w={lw * 0.5} dark={0.6} amp={amp * 0.3} step={5} />
          <Line pts={[[2, 252 - shrug], [9, 270 - shrug]]} seed={seed + "bw4"} w={lw * 0.5} dark={0.6} amp={amp * 0.3} step={5} />
          {/* lipatan tarikan dari ketiak ke tengah (tangan di depan badan) */}
          {armsFront && fold([[-150, 300], [-118, 330], [-84, 346]], "tf1", 0.45)}
          {armsFront && fold([[150, 304], [116, 332], [82, 350]], "tf2", 0.45)}
          {armsFront && fold([[-146, 352], [-112, 372]], "tf3", 0.35)}
          {/* lipatan jatuh mengikuti badan */}
          {fold([[-62, 380], [-70, 470], [-60, 570], [-66, 680]], "df1")}
          {fold([[52, 398], [58, 500], [48, 610], [54, 680]], "df2")}
          {fold([[-120, 470], [-112, 580], [-120, 680]], "df3", 0.35)}
        </g>
      ) : (
        <g>
          {/* punggung: tulang belikat dan lipatan tengah */}
          {fold([[-110, 276], [-78, 322], [-44, 338]], "sb1", 0.4)}
          {fold([[110, 276], [78, 322], [44, 338]], "sb2", 0.4)}
          {fold([[0, 230], [5, 360], [-3, 500], [3, 680]], "sp", 0.35)}
        </g>
      )}
      {guides && (
        <g>
          <Line pts={[[0, top - 20], [0, 690]]} seed={seed + "tax"} w={lw * 0.35} dark={0.12} amp={amp} />
          <Line pts={[[-150, 212 - shrug], [150, 212 - shrug]]} seed={seed + "tsh"} w={lw * 0.35} dark={0.12} amp={amp} />
        </g>
      )}
    </g>
  );
};

const HairFront: React.FC<{ seed: string; lw: number; amp: number; sp: number; ln: number }> = ({ seed, lw, amp, sp, ln }) => {
  const left: P[] = [[-4, -134], [-60, -124], [-104, -78], [-120, 0], [-120, 90], [-130, 170], [-138, 222], [-106, 168], [-98, 60], [-90, -16], [-68, -78], [-30, -114]];
  const right: P[] = left.map(([a, b]) => [-a + 6, b] as P);
  return (
    <g>
      {[left, right].map((sh, i) => (
        <g key={i}>
          <PaperFill shape={sh} />
          <Tone shape={sh} tone={0.78} seed={`${seed}hf${i}`} angle={i ? 98 : 82} spacing={sp * 0.85} len={ln} />
          <Line pts={sh} seed={`${seed}hfo${i}`} w={lw} amp={amp} closed />
          <Line pts={[sh[1], sh[3], sh[5]].map(([a, b]) => [a * 0.9, b] as P)} seed={`${seed}hfs${i}`} w={lw * 0.6} dark={0.5} amp={amp} />
        </g>
      ))}
      {/* kilau rambut dihapus dengan penghapus */}
      <Erase pts={[[-30, -118], [-62, -96], [-84, -62]]} seed={seed + "hl1"} w={9 / 1} strength={0.6} />
      <Erase pts={[[38, -116], [70, -92]]} seed={seed + "hl2"} w={7} strength={0.5} />
    </g>
  );
};

/** Garis lengkung organik: titik dilewati kurva halus dulu, baru digoyang pensil. */
const LC: React.FC<React.ComponentProps<typeof Line>> = (pr) => <Line {...pr} pts={spline(pr.pts, 6)} />;
const Features: React.FC<{
  seed: string;
  fx: number;
  eyes: Eyes;
  look: P;
  mouth: Mouth;
  brows: Brows;
  lw: number;
  amp: number;
  sp: number;
}> = ({ seed, fx, eyes, look, mouth, brows, lw, amp }) => {
  const eye = (cx: number, side: number) => {
    const ex = cx + fx;
    const ey = 14;
    const up = eyes === "wide" ? 24 : 15;
    const dn = eyes === "wide" ? 14 : 8;
    const w = eyes === "wide" ? 27 : 25;
    if (eyes === "closed" || eyes === "relief") {
      const sag = eyes === "relief" ? 7 : 4;
      return (
        <g key={side}>
          <LC pts={[[ex - w, ey], [ex, ey + sag], [ex + w, ey - 1]]} seed={`${seed}ec${side}`} w={lw * 1.1} amp={amp * 0.6} step={10} />
          {[-14, -2, 10].map((lx, i) => (
            <LC key={i} pts={[[ex + lx, ey + sag * 0.8], [ex + lx - 3 * side, ey + sag + 9]]} seed={`${seed}lash${side}${i}`} w={lw * 0.6} amp={amp * 0.4} step={6} />
          ))}
        </g>
      );
    }
    const ix = ex + look[0] * 11;
    const iy = ey + look[1] * 6;
    const ir = eyes === "wide" ? 10 : 13;
    return (
      <g key={side}>
        <LC pts={[[ex - w, ey + 3], [ex - w * 0.6, ey - up * 0.75], [ex - w * 0.1, ey - up], [ex + w * 0.5, ey - up * 0.85], [ex + w, ey + 1]]} seed={`${seed}eu${side}`} w={lw * 1.5} amp={amp * 0.4} step={7} />
        <LC pts={[[ex - w * 0.8, ey + 4], [ex, ey + dn], [ex + w * 0.85, ey + 3]]} seed={`${seed}ed${side}`} w={lw * 0.6} dark={0.55} amp={amp * 0.6} step={9} />
        <circle cx={ix} cy={iy} r={ir} fill="#2a2a30" fillOpacity={0.82} />
        <circle cx={ix} cy={iy} r={ir * 0.5} fill="#121216" fillOpacity={0.9} />
        {/* kilau mata: titik yang dihapus */}
        <circle cx={ix + ir * 0.35} cy={iy - ir * 0.4} r={ir * 0.28} fill="#f4f0e8" />
      </g>
    );
  };
  const brow = (cx: number, side: number) => {
    const bx = cx + fx;
    const inner: P = [bx - side * 26, brows === "fear" ? -40 : brows === "up" ? -44 : -28];
    const outer: P = [bx + side * 28, brows === "fear" ? -26 : brows === "up" ? -40 : -30];
    const mid: P = [bx + side * 2, brows === "calm" ? -36 : -42];
    return <LC key={side} pts={[inner, mid, outer]} seed={`${seed}br${side}`} w={lw * 1.3} amp={amp * 0.6} step={10} />;
  };
  const mx = fx * 1.1;
  const my = 84;
  let mouthEl: React.ReactNode;
  if (mouth === "open" || mouth === "exhale") {
    const ry = mouth === "open" ? 15 : 8;
    mouthEl = (
      <g>
        <path d={`M${mx - 13} ${my} Q${mx} ${my - ry} ${mx + 13} ${my} Q${mx} ${my + ry * 1.3} ${mx - 13} ${my} Z`} fill="#2a2a30" fillOpacity={0.75} />
        <LC pts={ellipse(mx, my + 2, 14, ry, 12)} seed={seed + "mo"} w={lw * 0.9} amp={amp * 0.5} step={8} closed />
      </g>
    );
  } else if (mouth === "smile") {
    mouthEl = <LC pts={[[mx - 26, my - 4], [mx, my + 6], [mx + 26, my - 4]]} seed={seed + "ms"} w={lw} amp={amp * 0.5} step={9} />;
  } else if (mouth === "tight") {
    mouthEl = <LC pts={[[mx - 20, my + 2], [mx - 8, my - 2], [mx + 4, my + 3], [mx + 18, my - 1]]} seed={seed + "mt"} w={lw} amp={amp * 0.5} step={8} />;
  } else {
    mouthEl = <LC pts={[[mx - 18, my], [mx + 18, my + 1]]} seed={seed + "mn"} w={lw} amp={amp * 0.5} step={9} />;
  }
  return (
    <g>
      {eye(-44, -1)}
      {eye(44, 1)}
      {brow(-44, -1)}
      {brow(44, 1)}
      {/* hidung */}
      <LC pts={[[fx * 1.15 + 6, 30], [fx * 1.15 - 3, 54], [fx * 1.15 + 9, 60]]} seed={seed + "nose"} w={lw * 0.8} amp={amp * 0.5} step={8} />
      {mouthEl}
      {/* garis lama setengah terhapus: mata pernah digambar lebih tinggi */}
      <Ghost pts={[[-70 + fx, 2], [-44 + fx, -12], [-20 + fx, 0]]} seed={seed + "gh1"} dx={0} dy={-10} dark={0.1} />
    </g>
  );
};

