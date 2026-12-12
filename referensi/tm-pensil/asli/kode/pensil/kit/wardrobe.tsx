/**
 * Lemari dalam perspektif dua titik hilang: kotak 3D sungguhan (lebar W, tinggi H, dalam D) yang diputar `yaw`
 * lalu diproyeksikan. Muka depan dan satu sisi terlihat, arsiran tiap muka sejajar tepi perspektifnya, garis bantu
 * ke titik hilang dibiarkan samar. Pintu kanan berengsel dan berputar di 3D (celah gelap + tebal daun pintu).
 * Jari pucat (`fingers`) keluar dari celah: panjang, kurus, ruasnya terlalu banyak, melengkung pelan di tepi pintu.
 */
import React from "react";
import { Finger, fingerChain, fingerOutline } from "./hand";
import { Erase, Ghost, Guide, Line, PaperFill, Smudge, Tone } from "./marks";
import { P, sr } from "./pencil";

type WardrobeProps = {
  /** posisi layar sudut bawah-depan-kiri (sudut yang paling dekat bila yaw > 0) */
  x: number;
  y: number;
  /** piksel per unit di sudut itu (lebar lemari = 1 unit) */
  s: number;
  /** derajat; + = muka depan menjauh ke kanan dan sisi kiri terlihat */
  yaw?: number;
  /** y layar garis mata (horizon) */
  horizon?: number;
  /** jarak kamera dalam unit lebar lemari: kecil = perspektif kuat */
  persp?: number;
  W?: number;
  H?: number;
  D?: number;
  seed: string;
  tone?: number;
  /** 0..1 daun pintu kanan terbuka */
  open?: number;
  /** goyang pintu saat diketuk dari dalam (px, bertanda) */
  rattle?: number;
  /** 0..1 jari pucat muncul */
  fingers?: number;
  /** frame (untuk jari yang melengkung pelan) */
  t?: number;
  guides?: boolean;
};

export const Wardrobe: React.FC<WardrobeProps> = ({
  x,
  y,
  s,
  yaw = 26,
  horizon = 760,
  persp = 3.2,
  W = 1,
  H = 1.95,
  D = 0.58,
  seed,
  tone = 0.45,
  open = 0,
  rattle = 0,
  fingers = 0,
  t = 0,
  guides = true,
}) => {
  const th = (yaw * Math.PI) / 180;
  const cs = Math.cos(th);
  const sn = Math.sin(th);
  const f = s * persp;
  const X0 = (x - 540) / s;
  const Y0 = (y - horizon) / s;
  const Z0 = persp;
  /** titik lemari (bx ke kanan sepanjang muka depan, by ke atas, bz ke belakang) -> layar */
  const pr = (bx: number, by: number, bz: number): P => {
    const X = X0 + bx * cs - bz * sn;
    const Y = Y0 - by;
    const Z = Z0 + bx * sn + bz * cs;
    return [540 + (f * X) / Z, horizon + (f * Y) / Z];
  };
  const quad = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number]): P[] => [pr(...a), pr(...b), pr(...c), pr(...d)];
  const deg = (a: P, b: P) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

  const leftVis = cs * X0 + sn * Z0 > 0;
  const rightVis = -(cs * X0 + sn * Z0) - W > 0;
  const front = quad([0, 0, 0], [W, 0, 0], [W, H, 0], [0, H, 0]);
  const sideX = leftVis ? 0 : W;
  const side = quad([sideX, 0, 0], [sideX, 0, D], [sideX, H, D], [sideX, H, 0]);
  const showSide = leftVis || rightVis;
  const angF = deg(pr(0, H / 2, 0), pr(W, H / 2, 0));
  const angS = deg(pr(sideX, H / 2, 0), pr(sideX, H / 2, D));

  // pintu
  const dB = 0.1;
  const dT = H - 0.13;
  const mid = 0.497;
  const hinge = 0.95;
  const dw = hinge - mid - 0.004;
  const phi = open * 1.45 + Math.max(0, rattle) * 0.007;
  const dp = (u: number, by: number, z = 0): P => pr(hinge - u * Math.cos(phi) - Math.sin(phi) * z, by, -u * Math.sin(phi) + Math.cos(phi) * z);
  const doorR: P[] = [dp(0, dB), dp(dw, dB), dp(dw, dT), dp(0, dT)];
  const doorL = quad([0.05, dB, 0], [mid, dB, 0], [mid, dT, 0], [0.05, dT, 0]);
  const hole = quad([mid, dB, 0], [hinge, dB, 0], [hinge, dT, 0], [mid, dT, 0]);
  const edge: P[] = [dp(dw, dB, 0), dp(dw, dB, 0.028), dp(dw, dT, 0.028), dp(dw, dT, 0)];
  const shakeL = rattle * 0.25;

  // mahkota (lis atas) dan bayangan di bawah lis
  const c = 0.035;
  const ch = 0.075;
  const crownF = quad([-c, H, -c], [W + c, H, -c], [W + c, H + ch, -c], [-c, H + ch, -c]);
  const crownS = leftVis
    ? quad([-c, H, -c], [-c, H, D + c * 0.3], [-c, H + ch, D + c * 0.3], [-c, H + ch, -c])
    : quad([W + c, H, -c], [W + c, H, D + c * 0.3], [W + c, H + ch, D + c * 0.3], [W + c, H + ch, -c]);
  const under = quad([-c, H, -c], [W + c, H, -c], [W, H, 0], [0, H, 0]);

  // panel timbul di daun pintu
  const panelL = (ins: number) => quad([0.05 + 0.05 + ins, dB + 0.09 + ins, 0], [mid - 0.05 - ins, dB + 0.09 + ins, 0], [mid - 0.05 - ins, dT - 0.09 - ins, 0], [0.05 + 0.05 + ins, dT - 0.09 - ins, 0]);
  const panelR = (ins: number): P[] => [dp(0.05 + ins, dB + 0.09 + ins), dp(dw - 0.05 - ins, dB + 0.09 + ins), dp(dw - 0.05 - ins, dT - 0.09 - ins), dp(0.05 + ins, dT - 0.09 - ins)];

  // titik hilang (untuk garis bantu)
  const vpR: P | null = sn > 0.05 ? [540 + (f * cs) / sn, horizon] : null;
  const vpL: P | null = cs > 0.05 ? [540 - (f * sn) / cs, horizon] : null;
  const toward = (a: P, b: P | null, k: number): P => (b ? [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] : a);

  return (
    <g>
      {/* bayangan jatuh di lantai */}
      <Smudge shape={quad([-0.08, 0, -0.1], [W + 0.12, 0, -0.1], [W + 0.12, 0, D + 0.15], [-0.12, 0, D + 0.15])} dark={0.45} blur="M" curved={false} />
      {/* sisi samping: lebih gelap, arsiran sejajar tepi yang menjauh */}
      {showSide && (
        <g>
          <PaperFill shape={side} curved={false} />
          <Tone shape={side} tone={Math.min(1, tone + 0.28)} seed={seed + "sd"} angle={angS} spacing={8} len={120} curved={false} />
          {[0.25, 0.5, 0.75].map((k, i) => (
            <Line key={i} pts={[pr(sideX, 0.04, D * k), pr(sideX, H - 0.04, D * k + sr(seed + "sg" + i, 0.02))]} seed={`${seed}sgr${i}`} w={1.3} dark={0.22} />
          ))}
          <Line pts={side} seed={seed + "sdl"} w={3} closed />
        </g>
      )}
      {/* muka depan */}
      <PaperFill shape={front} curved={false} />
      <Tone shape={front} tone={tone} seed={seed + "fr"} angle={angF} spacing={10} len={160} curved={false} />
      {/* kaki/plint: celah gelap di bawah */}
      <Tone shape={quad([0.03, 0, 0], [W - 0.03, 0, 0], [W - 0.03, 0.055, 0], [0.03, 0.055, 0])} tone={Math.min(1, tone + 0.4)} seed={seed + "pl"} angle={angF} spacing={7} len={80} curved={false} />
      <Line pts={[pr(0, 0.07, 0), pr(W, 0.07, 0)]} seed={seed + "plt"} w={2} dark={0.6} />
      {/* celah dalam lemari: grafit paling pekat */}
      {phi > 0.01 && (
        <g>
          <PaperFill shape={hole} curved={false} />
          <Tone shape={hole} tone={1} seed={seed + "hole"} angle={angF + 70} spacing={6} len={120} curved={false} />
          <Smudge shape={hole} dark={0.65} blur="S" curved={false} />
          <Smudge shape={hole} dark={0.55} blur="S" curved={false} />
          {/* gantungan baju samar di dalam gelap */}
          <Erase pts={[pr(mid + 0.02, H * 0.82, D * 0.55), pr(hinge - 0.02, H * 0.82, D * 0.55)]} seed={seed + "rod"} w={3} strength={0.18} soft={false} />
        </g>
      )}
      {/* daun pintu kiri (tetap) */}
      <g transform={`translate(${shakeL} 0)`}>
        <Tone shape={doorL} tone={Math.min(1, tone + 0.06)} seed={seed + "dl"} angle={angF - 4} spacing={11} len={140} curved={false} />
        <Line pts={doorL} seed={seed + "dll"} w={2.6} closed />
        <Line pts={panelL(0)} seed={seed + "dlp"} w={1.8} dark={0.55} closed />
        <Line pts={panelL(0.022)} seed={seed + "dlp2"} w={1.3} dark={0.3} closed />
        <Line pts={[pr(mid - 0.035, H * 0.47, 0), pr(mid - 0.035, H * 0.53, 0)]} seed={seed + "knL"} w={5} dark={0.9} />
      </g>
      {/* daun pintu kanan (berputar di engsel) */}
      {phi > 0.01 && (
        <g>
          <PaperFill shape={edge} curved={false} />
          <Tone shape={edge} tone={0.3} seed={seed + "edge"} angle={90} spacing={6} len={60} curved={false} />
          <Line pts={edge} seed={seed + "edgel"} w={2} closed />
        </g>
      )}
      <PaperFill shape={doorR} curved={false} />
      <Tone shape={doorR} tone={Math.min(1, tone + 0.12 + open * 0.1)} seed={seed + "dr"} angle={deg(dp(0, H / 2), dp(dw, H / 2)) - 4} spacing={11} len={140} curved={false} />
      <Line pts={doorR} seed={seed + "drl"} w={2.6} closed />
      <Line pts={panelR(0)} seed={seed + "drp"} w={1.8} dark={0.55} closed />
      <Line pts={panelR(0.022)} seed={seed + "drp2"} w={1.3} dark={0.3} closed />
      <Line pts={[dp(dw - 0.035, H * 0.47), dp(dw - 0.035, H * 0.53)]} seed={seed + "knR"} w={5} dark={0.9} />
      {/* lis atas */}
      <PaperFill shape={under} curved={false} />
      <Tone shape={under} tone={Math.min(1, tone + 0.45)} seed={seed + "un"} angle={angF} spacing={6} len={80} curved={false} />
      <PaperFill shape={crownF} curved={false} />
      <Tone shape={crownF} tone={tone * 0.6} seed={seed + "cf"} angle={angF} spacing={9} len={120} curved={false} />
      <Line pts={crownF} seed={seed + "cfl"} w={3} closed />
      {showSide && (
        <g>
          <PaperFill shape={crownS} curved={false} />
          <Tone shape={crownS} tone={Math.min(1, tone + 0.3)} seed={seed + "cs"} angle={angS} spacing={8} len={100} curved={false} />
          <Line pts={crownS} seed={seed + "csl"} w={2.6} closed />
        </g>
      )}
      <Line pts={front} seed={seed + "frl"} w={3.2} closed />
      {/* jari pucat */}
      {fingers > 0 && <CreepFingers pr={pr} mid={mid} H={H} amount={fingers} t={t} seed={seed + "pf"} />}
      {guides && (
        <g>
          <Guide a={pr(0, H + ch, -c)} b={toward(pr(W + c, H + ch, -c), vpR, 0.35)} seed={seed + "g1"} dark={0.12} />
          <Guide a={pr(0, 0, 0)} b={toward(pr(W, 0, 0), vpR, 0.3)} seed={seed + "g2"} dark={0.12} />
          {showSide && leftVis && <Guide a={pr(0, H, 0)} b={toward(pr(0, H, D), vpL, 0.3)} seed={seed + "g3"} dark={0.1} />}
          {showSide && leftVis && <Guide a={pr(0, 0, 0)} b={toward(pr(0, 0, D), vpL, 0.3)} seed={seed + "g4"} dark={0.1} />}
          <Guide a={[pr(-0.3, 0, 0)[0], horizon]} b={[pr(W + 0.3, 0, 0)[0], horizon]} seed={seed + "hz"} dark={0.08} />
        </g>
      )}
      <Ghost pts={front} seed={seed + "ghw"} closed dx={-12} dy={9} dark={0.08} />
    </g>
  );
};

/**
 * Jari pucat: empat jari yang terlalu panjang, lima ruas tiap jari (buku jari terlalu banyak), kurus, abu-putih,
 * dengan bayangan usapan di muka pintu. Muncul satu per satu dari celah gelap, menjulur melewati tepi daun pintu
 * kiri, lalu melengkung pelan ke bawah seperti meraba. Tanpa luka, tanpa darah: seramnya dari bentuk dan gerak.
 */
const CreepFingers: React.FC<{ pr: (bx: number, by: number, bz: number) => P; mid: number; H: number; amount: number; t: number; seed: string }> = ({ pr, mid, H, amount, t, seed }) => {
  const sv = Math.abs(pr(mid, H * 0.5 + 0.1, 0)[1] - pr(mid, H * 0.5, 0)[1]) / 0.1;
  // tiap jari punya "watak": panjang, arah, dan lengkung berbeda supaya tidak terbaca seperti kait seragam
  const LENF = [1.0, 1.18, 1.06, 0.84];
  const CURLK = [0.45, 0.15, 0.75, 1.0];
  const FAN = [-0.2, -0.04, 0.1, 0.24];
  const SEG = [1.0, 0.92, 0.85, 0.75, 0.62];
  const curlBase = 0.15 + 0.6 * Math.max(0, Math.min(1, (amount - 0.25) / 0.75));
  const lw = 2.2;
  const items = [0, 1, 2, 3].map((i) => {
    const a = Math.max(0, Math.min(1, amount * 1.6 - i * 0.16));
    const e = a * a * (3 - 2 * a);
    const by = H * (0.56 - i * 0.03);
    const base = pr(mid + 0.17, by, 0.02);
    const lens = SEG.map((k) => 0.125 * sv * k * LENF[i] * e);
    const bends = SEG.map((_, j) => {
      if (j === 0) return 0;
      // meraba pelan: tiap ruas bergoyang dengan fase berbeda, makin ke ujung makin besar
      const creep = (0.03 + 0.025 * j) * Math.sin(t * 0.07 + i * 1.7 + j * 1.1);
      const lift = i === 1 && j === 1 ? 0.08 : 0;
      return (-(curlBase * CURLK[i] * (0.1 + 0.2 * j)) + creep + lift) * e;
    });
    const ang = Math.PI + FAN[i] + 0.035 * Math.sin(t * 0.045 + i * 2.1);
    return { i, e, base, ch: fingerChain(base, ang, lens, bends) };
  });
  return (
    <g>
      {/* punggung tangan samar di dalam gelap: hanya sedikit dihapus */}
      {amount > 0.2 && (
        <Erase pts={[pr(mid + 0.07, H * 0.56, 0.03), pr(mid + 0.13, H * 0.47, 0.06)]} seed={seed + "bk"} w={0.07 * sv} strength={0.1 * amount} />
      )}
      {items.map(({ i, e, ch }) => {
        if (e < 0.03) return null;
        const w0 = 0.02 * sv;
        const w1 = 0.0098 * sv;
        const out = fingerOutline(ch.pts, ch.angs, w0, w1, 0.24);
        return (
          <g key={i}>
            {/* bayangan usapan jatuh di muka pintu */}
            <Smudge shape={out.map(([a, b]) => [a + 7, b + 14] as P)} dark={0.55} blur="S" />
            <Finger pts={ch.pts} angs={ch.angs} w0={w0} w1={w1} seed={`${seed}f${i}`} lw={lw} shade={0.6} shadeSide={-1} nail fill="#e8e5de" dark={0.78} creases={3} knuckle={0.24} />
            {/* kerut buku jari: usapan abu kecil */}
            {ch.pts.slice(1, -1).map((p, j) => (
              <Smudge key={j} shape={[[p[0] - w0 * 0.8, p[1] - w0 * 0.5], [p[0] + w0 * 0.8, p[1] - w0 * 0.5], [p[0] + w0 * 0.8, p[1] + w0 * 0.6], [p[0] - w0 * 0.8, p[1] + w0 * 0.6]]} dark={0.22} blur="S" />
            ))}
          </g>
        );
      })}
      {/* pangkal jari tenggelam di gelap: usapan grafit menutup ujung pangkal, jadi jari terasa keluar dari kegelapan */}
      {(() => {
        const cover: P[] = [pr(mid + 0.1, H * 0.66, 0.02), pr(mid + 0.32, H * 0.66, 0.02), pr(mid + 0.32, H * 0.38, 0.02), pr(mid + 0.1, H * 0.38, 0.02)];
        const feather: P[] = [pr(mid + 0.045, H * 0.6, 0.02), pr(mid + 0.13, H * 0.6, 0.02), pr(mid + 0.13, H * 0.42, 0.02), pr(mid + 0.045, H * 0.42, 0.02)];
        return (
          <g>
            <Tone shape={cover} tone={1} seed={seed + "cov"} angle={80} spacing={6} len={120} curved={false} />
            <Smudge shape={cover} dark={0.7} blur="S" curved={false} />
            <Smudge shape={cover} dark={0.6} blur="M" curved={false} />
            <Smudge shape={feather} dark={0.45} blur="M" curved={false} />
          </g>
        );
      })()}
    </g>
  );
};
