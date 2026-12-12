/**
 * Rig lengan/kaki wayang: dua ruas melengkung (bukan batang lurus), siku dan pergelangan
 * berpaku, gelang prada, dan satu tuding yang jalurnya menghindari wajah/aksi.
 *
 * Geometri tetap IK dua tulang (`ik2`), jadi titik sentuh yang dihitung dari benda tetap pas.
 * Yang berubah hanya cara menggambar ruasnya: lengkung C yang mengikuti arah tekukan siku,
 * meruncing dari bahu ke pergelangan, dengan tonjolan otot halus.
 */
import React from "react";
import { Part, Perf, Pt, Rivet, Rod, clamp, ik2, rot, routeRod } from "./core";
import { polyPath } from "./carve";

export type Seg = { d: string; spine: string; spinePts: Pt[] };

/**
 * Siluet satu ruas sepanjang L (sumbu +x), lebar setengah wA di pangkal -> wB di ujung.
 * bow: lengkung tengah (px, + = melengkung ke -y). bulge: tonjolan otot (0..0.4).
 */
export const limbSeg = (L: number, wA: number, wB: number, bow = 0, bulge = 0.15): Seg => {
  const N = 22;
  const top: Pt[] = [];
  const bot: Pt[] = [];
  const spinePts: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const cx = L * t;
    const cy = -bow * 4 * t * (1 - t);
    const slope = (-bow * 4 * (1 - 2 * t)) / L;
    const nl = Math.hypot(slope, 1);
    const nx = -slope / nl;
    const ny = 1 / nl;
    const w = wA + (wB - wA) * t + bulge * wA * Math.sin(Math.PI * Math.min(1, t * 1.6));
    top.push({ x: cx - nx * w, y: cy - ny * w });
    bot.push({ x: cx + nx * w, y: cy + ny * w });
    spinePts.push({ x: cx, y: cy });
  }
  const f = (p: Pt) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  const d =
    `M${f(top[0])} L${top.slice(1).map(f).join(" L")} ` +
    `A${wB.toFixed(1)},${wB.toFixed(1)} 0 0 1 ${f(bot[N])} ` +
    `L${bot.slice(0, N).reverse().map(f).join(" L")} ` +
    `A${wA.toFixed(1)},${wA.toFixed(1)} 0 0 1 ${f(top[0])} Z`;
  return { d, spine: polyPath(spinePts), spinePts };
};

/** arah lengkung bersama untuk dua ruas: ikut arah tekukan siku, jadi lengan membentuk satu busur */
export const bowSign = (s: Pt, e: Pt, w: Pt): number => {
  const ax = e.x - s.x;
  const ay = e.y - s.y;
  const bx = w.x - e.x;
  const by = w.y - e.y;
  const cr = (ax * by - ay * bx) / ((Math.hypot(ax, ay) * Math.hypot(bx, by)) || 1);
  return Math.tanh(cr * 3);
};

export type LimbStyle = {
  fill: string;
  bands?: string[];
  bandW?: number;
  /** setengah lebar: bahu, siku, pergelangan */
  w: [number, number, number];
  /** lengkung maksimum sebagai pecahan panjang ruas */
  bow?: number;
  /** lubang titik di sepanjang tulang */
  dots?: boolean;
  /** gelang prada di lengan atas (kelat bahu) dan pergelangan */
  cuffs?: boolean;
  /** warna bagian yang jauh (lengan belakang) dibuat lebih gelap */
  dim?: boolean;
};

export type PuppetArmProps = {
  id: string;
  sh: Pt;
  /** target pergelangan (koordinat yang sama dengan sh) */
  target: Pt;
  l1: number;
  l2: number;
  bend?: 1 | -1;
  /** batas jangkauan; < 1 menjaga siku selalu sedikit menekuk (anggun, tidak kaku) */
  reach?: number;
  /** sudut tangan absolut (derajat). Kalau tidak ada: rel + sudut lengan bawah */
  ang?: number;
  rel?: number;
  style: LimbStyle;
  /** gambar tangan/kuku di bingkai pergelangan (sumbu +x = arah jari) */
  hand: React.ReactNode;
  handScale?: number;
  /** titik pegangan tuding di bingkai tangan */
  grip?: Pt;
  /** tuding: lean (derajat dari tegak), avoid (wajah/aksi, koordinat yang sama), null = tanpa tuding */
  rod?: { lean: number; avoid?: { x: number; y: number; r: number }[] } | null;
};

export const solveArm = (sh: Pt, target: Pt, l1: number, l2: number, bend?: 1 | -1, reach = 0.985) => {
  const dx = target.x - sh.x;
  const dy = target.y - sh.y;
  const d = Math.hypot(dx, dy);
  const max = (l1 + l2) * reach;
  const t = d > max ? { x: sh.x + (dx / d) * max, y: sh.y + (dy / d) * max } : target;
  return ik2(sh, t, l1, l2, bend);
};

export const PuppetArm: React.FC<PuppetArmProps> = ({ id, sh, target, l1, l2, bend, reach, ang, rel = 0, style, hand, handScale = 1, grip = { x: 19, y: 4 }, rod }) => {
  const k = solveArm(sh, target, l1, l2, bend, reach);
  const sgn = bowSign(sh, k.e, k.w);
  const bow = style.bow ?? 0.06;
  const [w0, w1, w2] = style.w;
  const up = limbSeg(l1, w0, w1, sgn * bow * l1, 0.12);
  const fo = limbSeg(l2, w1 * 0.92, w2, sgn * bow * l2 * 1.2, 0.18);
  const handAng = ang ?? k.fore + clamp(rel, -70, 70);
  const gp = rot({ x: grip.x * handScale, y: grip.y * handScale }, handAng);
  const hp = { x: k.w.x + gp.x, y: k.w.y + gp.y };
  const fill = style.fill;
  const bands = style.bands ?? [];
  const perfUp: Perf[] = style.dots ? [{ d: up.spine, k: "dot", w: Math.max(2.6, w1 * 0.36), gap: w1 * 1.05, tf: undefined }] : [];
  const perfFo: Perf[] = style.dots ? [{ d: fo.spine, k: "dot", w: Math.max(2.2, w2 * 0.55), gap: w2 * 1.8 }] : [];
  // potong ujung titik supaya tidak bolong di sendi
  perfUp.forEach((p) => (p.d = polyPath(up.spinePts.slice(4, -3))));
  perfFo.forEach((p) => (p.d = polyPath(fo.spinePts.slice(4, -4))));
  return (
    <g opacity={style.dim ? 1 : undefined}>
      <g transform={`translate(${sh.x},${sh.y}) rotate(${k.upper})`}>
        <Part
          name={`${id}-up`}
          d={up.d}
          fill={fill}
          bands={bands}
          bandW={style.bandW ?? 2}
          perfs={perfUp}
          over={
            <g>
              {style.cuffs ? (
                <path d={`M${l1 * 0.16},${-w0 * 2} L${l1 * 0.16},${w0 * 2} M${l1 * 0.22},${-w0 * 2} L${l1 * 0.22},${w0 * 2}`} stroke="url(#wy-gold)" strokeWidth={Math.max(3, w0 * 0.3)} />
              ) : null}
              {style.dim ? <path d={up.d} fill="#1a0804" opacity={0.28} /> : null}
            </g>
          }
        />
      </g>
      <g transform={`translate(${k.e.x},${k.e.y}) rotate(${k.fore})`}>
        <Part
          name={`${id}-fo`}
          d={fo.d}
          fill={fill}
          bands={bands}
          bandW={(style.bandW ?? 2) * 0.9}
          perfs={perfFo}
          over={
            <g>
              {style.cuffs ? <path d={`M${l2 - w2 * 2.6},${-w2 * 3} L${l2 - w2 * 2.6},${w2 * 3}`} stroke="url(#wy-gold)" strokeWidth={Math.max(4, w2 * 1.3)} /> : null}
              {style.dim ? <path d={fo.d} fill="#1a0804" opacity={0.28} /> : null}
            </g>
          }
        />
      </g>
      <g transform={`translate(${k.w.x},${k.w.y}) rotate(${handAng}) scale(${handScale})`}>{hand}</g>
      <Rivet x={sh.x} y={sh.y} r={Math.max(3, w0 * 0.32)} />
      <Rivet x={k.e.x} y={k.e.y} r={Math.max(2.8, w1 * 0.42)} />
      {rod ? <Rod a={hp} b={routeRod(hp, rod.lean, rod.avoid)} /> : null}
    </g>
  );
};
