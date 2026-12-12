import React from "react";
import { random } from "remotion";
import { chips, flow, hatch, polyD, Pt, rays, rings, taper } from "./gouge";
import { Ink } from "./print";
import { INK, PAPER, PLATE } from "./palette";

const P = PAPER.light;
const X0 = PLATE.x0 - 10;
const X1 = PLATE.x1 + 10;

/* ------------------------------------------------------------------ langit */

/**
 * Langit malam: blok indigo penuh. Guratannya SENGAJA beda arah dari laut (laut = mendatar
 * mengikuti ombak): `center` diberi -> guratan memancar dari titik itu (bulan); tanpa `center`
 * -> guratan tegak pendek yang melebar ke cakrawala (cahaya subuh). Bintang dicungkil sebagai
 * bintang empat dan delapan sudut. Di `y1` ada garis cakrawala putih tegas.
 */
export const NightSky: React.FC<{ y1: number; glow: number; id: string; stars?: number; f: number; center?: Pt; dome?: number }> = ({ y1, glow, id, stars = 26, f, center, dome }) => {
  const y0 = PLATE.y0 - 10;
  const hz = (y: number) => Math.pow(Math.max(0, (y - y0) / (y1 - y0)), 2.4);
  let cuts = "";
  if (center) {
    const [cx, cy] = center;
    const n = 64;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (random(`${id}ra${i}`) - 0.5) * 0.05;
      let rr = 150 + random(`${id}r0${i}`) * 60;
      let k = 0;
      while (rr < 1500) {
        const len = 50 + random(`${id}rl${i}-${k}`) * 150;
        const pts: Pt[] = [];
        for (let j = 0; j <= 5; j++) {
          const q = rr + (len * j) / 5;
          pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
        }
        const m = pts[3];
        if (m[1] < y1 - 8 && m[1] > y0 - 20 && m[0] > X0 - 20 && m[0] < X1 + 20) {
          const w = 2.2 + 3.2 * Math.max(0, 1 - (rr - 150) / 500) + glow * 13 * hz(m[1]);
          cuts += taper(pts, w * (0.75 + random(`${id}rw${i}-${k}`) * 0.5));
        }
        rr += len + 16 + random(`${id}rg${i}-${k}`) * 60;
        k++;
      }
    }
  } else {
    // kubah: busur konsentris berpusat di bawah cakrawala (x = dome), makin lebar dekat cakrawala
    const cx = dome ?? (X0 + X1) / 2;
    const cy = y1 + 240;
    const r0 = 250;
    const r1 = cy - y0 + 500;
    cuts = rings(cx, cy, r0, r1, 19, (rr) => {
      const q = 1 - (rr - r0) / (r1 - r0);
      return 2 + glow * 15 * Math.pow(q, 3) + 1.5 * q;
    }, `${id}dm`);
  }
  let st = "";
  const step = Math.floor(f / 3);
  for (let i = 0; i < stars; i++) {
    const x = X0 + 40 + random(`${id}sx${i}`) * (X1 - X0 - 80);
    const y = y0 + 40 + Math.pow(random(`${id}sy${i}`), 1.3) * (y1 - y0) * 0.62;
    if (center && Math.hypot(x - center[0], y - center[1]) < 170) continue;
    const tw = 0.8 + 0.4 * ((step + i) % 5 === 0 ? 1 : 0);
    const big = random(`${id}sb${i}`) > 0.75;
    const r = (big ? 20 + random(`${id}sr${i}`) * 10 : 7 + random(`${id}sr${i}`) * 9) * tw;
    st += taper([[x - r, y], [x, y], [x + r, y]], r * 0.36) + taper([[x, y - r], [x, y], [x, y + r]], r * 0.36);
    if (big) {
      const q = r * 0.45;
      st += taper([[x - q, y - q], [x, y], [x + q, y + q]], q * 0.4) + taper([[x - q, y + q], [x, y], [x + q, y - q]], q * 0.4);
    }
  }
  // cakrawala: garis putih tegas, terputus sedikit seperti pahat
  const horizon = flow({ curve: (u) => [X0 + u * (X1 - X0), y1 - 2], lines: 1, w: () => 9, seg: [0.25, 0.7], skip: [0.006, 0.02], samples: 8, seed: `${id}hz` });
  return (
    <Ink c="indigo">
      <rect x={X0} y={y0} width={X1 - X0} height={y1 - y0 + 4} fill={INK.indigo} />
      <clipPath id={`${id}skc`}>
        <rect x={X0} y={y0} width={X1 - X0} height={y1 - y0 - 8} />
      </clipPath>
      <path d={cuts} fill={P} clipPath={`url(#${id}skc)`} />
      <path d={st} fill={P} />
      <path d={horizon} fill={P} />
    </Ink>
  );
};

/**
 * Pulau jauh di cakrawala: bukit hitam bergerigi pohon, dengan garis pahat miring di lereng
 * terang. `light` = titik lampu merah kecil (rumah di pulau).
 */
export const Island: React.FC<{ x0: number; x1: number; y: number; h: number; id: string; light?: number }> = ({ x0, x1, y, h, id, light }) => {
  const n = 28;
  const top: Pt[] = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const hill = Math.pow(Math.sin(Math.PI * u), 0.7) * (0.75 + 0.25 * Math.sin(u * 9));
    const tree = (random(`${id}t${i}`) - 0.3) * 0.18;
    return [x0 + (x1 - x0) * u, y - h * Math.max(0, hill + tree * hill)];
  });
  const body = polyD([...top, [x1, y + 2], [x0, y + 2]]);
  const slope = hatch({ box: [x0, y - h, x1, y], angle: -0.9, gap: 14, w: (x) => 1 + 4 * Math.max(0, (x - x0) / (x1 - x0) - 0.4), seg: [14, 40], skip: [10, 30], seed: `${id}sl` });
  return (
    <g>
      <Ink c="black">
        <path d={body} fill={INK.black} stroke={P} strokeWidth={5} paintOrder="stroke" />
        <clipPath id={`${id}isc`}>
          <path d={body} />
        </clipPath>
        <path d={slope} fill={P} clipPath={`url(#${id}isc)`} />
      </Ink>
      {light !== undefined ? (
        <Ink c="red">
          <rect x={x0 + (x1 - x0) * light - 7} y={y - h * 0.32} width={14} height={12} fill={INK.red} />
        </Ink>
      ) : null}
    </g>
  );
};

/**
 * Awan malam: tumpukan guratan putih mendatar berbentuk lensa (kena cahaya bulan), tiap guratan
 * beralas indigo sehingga memotong bulan yang ada di belakangnya.
 */
export const NightCloud: React.FC<{ x: number; y: number; w: number; id: string; h?: number }> = ({ x, y, w, id, h = 60 }) => {
  const rows = 5;
  let base = "";
  let lines = "";
  for (let k = 0; k < rows; k++) {
    const v = k / (rows - 1);
    const env = Math.sin(Math.PI * (0.15 + v * 0.7));
    const len = w * env * (0.75 + random(`${id}l${k}`) * 0.3);
    const x0 = x + (w - len) * (0.3 + random(`${id}o${k}`) * 0.4);
    const yy = y - h * 0.5 + v * h;
    const pts: Pt[] = Array.from({ length: 8 }, (_, j) => [x0 + (len * j) / 7, yy + Math.sin(j * 0.9 + k) * 3] as Pt);
    base += taper(pts.map(([px, py]) => [px, py + 3] as Pt), 24 - v * 6, 0.35);
    lines += taper(pts, 11 - v * 4, 0.45);
  }
  return (
    <Ink c="indigo">
      <path d={base} fill={INK.indigo} />
      <path d={lines} fill={P} />
    </Ink>
  );
};

/** Bulan sabit: lingkaran kertas dipotong bayangan indigo, dengan cincin pahat tipis. */
export const Moon: React.FC<{ x: number; y: number; r: number; id: string }> = ({ x, y, r, id }) => (
  <Ink c="indigo">
    <circle cx={x} cy={y} r={r * 2.4} fill={INK.indigo} />
    <path d={rings(x, y, r * 1.3, r * 2.3, 15, (rr) => 7 * (1 - (rr - r * 1.3) / (r * 1.1)), `${id}mr`)} fill={P} />
    <circle cx={x} cy={y} r={r} fill={P} />
    <circle cx={x + r * 0.42} cy={y - r * 0.18} r={r * 0.9} fill={INK.indigo} />
    <path d={taper([[x - r * 0.5, y - r * 0.3], [x - r * 0.25, y + r * 0.2], [x + r * 0.2, y + r * 0.62]], r * 0.08)} fill={INK.indigo} />
  </Ink>
);

/** Langit fajar: kertas terbuka, garis indigo berdiri menebal ke atas, matahari merah bersinar. */
export const DawnSky: React.FC<{ y1: number; sun: { x: number; y: number; r: number }; id: string; dark?: number }> = ({ y1, sun, id, dark = 1 }) => {
  const y0 = PLATE.y0 - 10;
  const lines = hatch({
    box: [X0, y0, X1, y1],
    gap: 17,
    w: (_x, y) => Math.max(0, 15 * dark * Math.pow(1 - (y - y0) / (y1 - y0), 1.6) - 0.5),
    seg: [90, 300],
    skip: [14, 60],
    seed: `${id}dl`,
  });
  return (
    <g>
      <Ink c="red">
        <clipPath id={`${id}hz`}>
          <rect x={X0} y={y0} width={X1 - X0} height={y1 - y0} />
        </clipPath>
        <g clipPath={`url(#${id}hz)`}>
          <path d={rays(sun.x, sun.y, sun.r * 1.18, sun.r * 3.4, 30, -Math.PI, 0, 22, `${id}ry`)} fill={INK.red} />
          <circle cx={sun.x} cy={sun.y} r={sun.r} fill={INK.red} />
          <path d={rings(sun.x, sun.y, sun.r * 0.22, sun.r * 0.92, 15, () => 4.5, `${id}sr`)} fill={P} />
        </g>
      </Ink>
      <Ink c="indigo">
        <path d={lines} fill={INK.indigo} />
      </Ink>
    </g>
  );
};

/** Awan: pita indigo panjang dengan guratan putih di dalamnya. */
export const Cloud: React.FC<{ x: number; y: number; w: number; id: string }> = ({ x, y, w, id }) => {
  const body = taper(
    Array.from({ length: 9 }, (_, i) => [x + (w * i) / 8, y + Math.sin(i * 0.9) * 6] as Pt),
    34,
    0.5,
  );
  return (
    <Ink c="indigo">
      <path d={body + taper(Array.from({ length: 7 }, (_, i) => [x + w * 0.2 + (w * 0.7 * i) / 6, y - 26 + Math.sin(i) * 4] as Pt), 24, 0.5)} fill={INK.indigo} />
      <path d={taper(Array.from({ length: 6 }, (_, i) => [x + w * 0.15 + (w * 0.6 * i) / 5, y + 2] as Pt), 5)} fill={P} />
      <path d={chips([x, y - 30, x + w, y + 10], 0, 2, id)} fill={P} />
    </Ink>
  );
};

/* ------------------------------------------------------------------ laut */

export type SeaTone = "night" | "dawn" | "day";

const crestY = (x: number, base: number, amp: number, k: number, ph: number, i: number) =>
  base + amp * (0.68 * Math.sin(k * x + ph) + 0.32 * Math.sin(2.3 * k * x - ph * 1.3 + i * 1.7));

/**
 * Laut berlapis: pita ombak dari jauh (atas) ke dekat (bawah). Pilih pita dengan `from`/`to`
 * supaya perahu bisa diselipkan di antara pita (pita depan menutup lambung).
 */
export const Sea: React.FC<{
  top: number;
  bottom: number;
  bands: number;
  from?: number;
  to?: number;
  phase: number;
  tone: SeaTone;
  id: string;
  amp?: number;
  sunX?: number;
}> = ({ top, bottom, bands, from = 0, to, phase, tone, id, amp = 1, sunX }) => {
  const last = to ?? bands - 1;
  const out: React.ReactNode[] = [];
  for (let i = from; i <= last; i++) {
    const t = i / bands;
    const base = top + (bottom - top) * Math.pow(t, 1.35);
    const nextBase = top + (bottom - top) * Math.pow((i + 1) / bands, 1.35);
    const a = (6 + 34 * Math.pow(t, 1.4)) * amp;
    const k = 0.012 / (0.45 + t);
    const ph = phase * (0.6 + t) + i * 2.1;
    const xs = Array.from({ length: 40 }, (_, j) => X0 + ((X1 - X0) * j) / 39);
    const crest = xs.map((x) => [x, crestY(x, base, a, k, ph, i)] as Pt);
    const body = polyD([...crest, [X1, bottom + 400], [X0, bottom + 400]]);
    const depth = Math.max(40, nextBase - base + a * 2.2);
    // malam: pita terjauh hampir gelap penuh supaya garis cakrawala putih terbaca tegas
    const wMax = tone === "night" ? 10 * (0.3 + 0.7 * Math.min(1, t * 1.7)) : tone === "dawn" ? 13 : 15;
    const cuts = flow({
      curve: (u, v) => {
        const x = X0 + u * (X1 - X0);
        return [x, crestY(x, base, a, k, ph, i) + 7 + v * depth];
      },
      lines: Math.max(3, Math.round(depth / 13)),
      w: (_u, v) => wMax * 1.2 * Math.pow(1 - v, 2.6) - 0.6,
      seg: [0.08, 0.3],
      skip: [0.01, 0.05],
      samples: 6,
      seed: `${id}c${i}`,
    });
    // buih di puncak: kait kecil di titik tertinggi
    let foam = "";
    if (t > 0.3) {
      for (let j = 1; j < xs.length - 1; j++) {
        const y = crest[j][1];
        if (y < crest[j - 1][1] && y <= crest[j + 1][1]) {
          const x = crest[j][0];
          const s = 10 + a * 0.5;
          foam += taper([[x - s * 1.6, y + s * 0.5], [x - s * 0.6, y - s * 0.2], [x + s * 0.3, y - s * 0.1], [x + s * 0.7, y + s * 0.5], [x + s * 0.3, y + s * 0.8]], s * 0.5);
        }
      }
    }
    let shine = "";
    if (sunX !== undefined && tone !== "night") {
      for (let j = 0; j < 4; j++) {
        const w = (80 - t * 30) * (0.5 + random(`${id}sh${i}${j}`));
        const x = sunX + (random(`${id}sx${i}${j}`) - 0.5) * (120 + t * 260);
        const y = base + 10 + j * (depth / 4);
        shine += taper([[x - w, y], [x, y + 2], [x + w, y]], 7 + t * 5);
      }
    }
    out.push(
      <g key={i}>
        <Ink c="indigo">
          <path d={body} fill={INK.indigo} stroke={P} strokeWidth={5 + t * 4} />
          <clipPath id={`${id}b${i}`}>
            <path d={body} />
          </clipPath>
          <path d={cuts} fill={P} clipPath={`url(#${id}b${i})`} />
          {foam ? <path d={foam} fill={P} /> : null}
        </Ink>
        {shine ? (
          <Ink c="red">
            <path d={shine} fill={INK.red} />
          </Ink>
        ) : null}
      </g>,
    );
  }
  return <g>{out}</g>;
};

/** Ombak besar di latar depan: punggung indigo dengan guratan melengkung dan bibir buih. */
export const Swell: React.FC<{ y: number; h: number; phase: number; id: string; lift?: number }> = ({ y, h, phase, id, lift = 0 }) => {
  const crest = (x: number) => y - lift + Math.sin(x * 0.006 + phase) * h * 0.25 + Math.sin(x * 0.015 - phase * 1.6) * h * 0.08;
  const xs = Array.from({ length: 50 }, (_, j) => X0 + ((X1 - X0) * j) / 49);
  const body = polyD([...xs.map((x) => [x, crest(x)] as Pt), [X1, PLATE.y1 + 40], [X0, PLATE.y1 + 40]]);
  const cuts = flow({
    curve: (u, v) => {
      const x = X0 + u * (X1 - X0);
      return [x, crest(x) + 10 + v * h * 1.6 + Math.sin(u * 7 + v * 3) * 8];
    },
    lines: 16,
    w: (_u, v) => 2 + 13 * Math.pow(1 - v, 2),
    seg: [0.1, 0.3],
    skip: [0.01, 0.06],
    seed: `${id}sw`,
  });
  let foam = "";
  for (let j = 0; j < 14; j++) {
    const x = X0 + ((X1 - X0) * (j + 0.5)) / 14 + Math.sin(phase + j) * 10;
    const yy = crest(x);
    const s = 18 + (j % 3) * 7;
    foam += taper([[x - s * 1.4, yy + 4], [x - s * 0.4, yy - s * 0.6], [x + s * 0.6, yy - s * 0.4], [x + s * 0.9, yy + s * 0.3], [x + s * 0.3, yy + s * 0.6]], s * 0.55);
  }
  return (
    <Ink c="indigo">
      <path d={body} fill={INK.indigo} stroke={P} strokeWidth={4} />
      <clipPath id={`${id}swc`}>
        <path d={body} />
      </clipPath>
      <path d={cuts} fill={P} clipPath={`url(#${id}swc)`} />
      <path d={foam} fill={P} />
    </Ink>
  );
};

/** Percikan: tetes runcing indigo bergaris putih, terlempar dari titik (x,y). `t` 0..1. */
export const Splash: React.FC<{ x: number; y: number; size: number; t: number; id: string; dir?: number; drop?: number; paper?: boolean }> = ({ x, y, size, t, id, dir = 0, drop = 1, paper = false }) => {
  if (t <= 0 || t >= 1) return null;
  let d = "";
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI / 2 + dir + (random(`${id}a${i}`) - 0.5) * 2.4;
    const sp = size * (0.5 + random(`${id}s${i}`) * 0.7);
    const px = x + Math.cos(a) * sp * t;
    const py = y + Math.sin(a) * sp * t + size * 1.1 * t * t;
    const L = (10 + random(`${id}l${i}`) * 22) * drop;
    d += taper([[px - Math.cos(a) * L, py - Math.sin(a) * L], [px, py], [px + Math.cos(a) * 3 * drop, py + Math.sin(a) * 3 * drop]], 12 * drop * (1 - t * 0.5), 0.8);
  }
  return (
    <Ink c="indigo">
      <path d={d} fill={paper ? P : INK.indigo} stroke={paper ? INK.black : P} strokeWidth={3.5 * Math.sqrt(drop)} paintOrder="stroke" />
    </Ink>
  );
};

/* ------------------------------------------------------------------ perahu dan benda */

export type BoatSpec = { x: number; y: number; L: number; rot: number; facing: 1 | -1 };

/** Titik lokal perahu (lx: -0.5..0.5 panjang, ly: px, negatif = di atas garis air) ke layar. */
export const boatPt = (b: BoatSpec, lx: number, ly: number): Pt => {
  const a = (b.rot * Math.PI) / 180;
  const px = lx * b.L * b.facing;
  return [b.x + px * Math.cos(a) - ly * Math.sin(a), b.y + px * Math.sin(a) + ly * Math.cos(a)];
};

/** Titik gantung lentera di ujung tiang haluan. */
export const boatHook = (b: BoatSpec): Pt => boatPt(b, 0.36, -b.L * 0.36);

/**
 * Jukung bercadik: lambung hitam ramping dengan haluan naik, pita merah, mata di haluan,
 * cadik (dua lengkung bambu dan pelampung), tiang lentera di haluan.
 */
export const Jukung: React.FC<{ b: BoatSpec; id: string; part?: "all" | "back" | "front" }> = ({ b, id, part = "all" }) => {
  const L = b.L;
  const h = L * 0.085;
  const gun = (t: number): Pt => [t * L, -h * (0.9 + 0.9 * Math.pow(Math.max(0, t), 3) * 8 + 0.6 * Math.pow(Math.max(0, -t), 3) * 8)];
  const keel = (t: number): Pt => [t * L, h * 0.55 * (1 - Math.pow(Math.abs(t) * 2, 2.4))];
  const N = 24;
  const top = Array.from({ length: N + 1 }, (_, i) => gun(-0.5 + i / N));
  const bot = Array.from({ length: N + 1 }, (_, i) => keel(0.5 - i / N));
  const hullD = polyD([...top, [0.53 * L, -h * 2.9], ...bot]);
  const stripe = polyD([...top.map(([x, y]) => [x, y + h * 0.35] as Pt), ...top.map(([x, y]) => [x, y + h * 0.75] as Pt).reverse()]);
  const planks = flow({
    curve: (u, v) => {
      const t = -0.48 + u * 0.94;
      const g = gun(t);
      const k = keel(t);
      return [g[0], g[1] + h * 0.9 + (k[1] - g[1] - h * 0.9) * v];
    },
    lines: 3,
    w: () => 4,
    seg: [0.2, 0.5],
    seed: `${id}pl`,
  });
  const a = b.rot;
  const tf = `translate(${b.x} ${b.y}) rotate(${a}) scale(${b.facing} 1)`;
  const pole = `M${0.36 * L} ${-h * 1.2}L${0.36 * L} ${-L * 0.36}L${0.3 * L} ${-L * 0.36}`;
  const cadik = (cx: number) => `M${cx} ${-h * 1.1}Q${cx + L * 0.02} ${-h * 3.4} ${cx - L * 0.1} ${-h * 2.2}`;
  const back = (
    <g transform={tf}>
      <Ink c="black">
        <path d={`M${-0.36 * L} ${-h * 1.9}L${0.3 * L} ${-h * 1.9}`} stroke={INK.black} strokeWidth={h * 0.45} strokeLinecap="round" fill="none" />
        <path d={cadik(-0.18 * L) + cadik(0.14 * L)} stroke={INK.black} strokeWidth={h * 0.32} fill="none" strokeLinecap="round" />
      </Ink>
    </g>
  );
  const front = (
    <g transform={tf}>
      <Ink c="black">
        <path d={pole} stroke={P} strokeWidth={h * 0.42 + 8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={pole} stroke={INK.black} strokeWidth={h * 0.42} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={hullD} fill={INK.black} stroke={P} strokeWidth={6} paintOrder="stroke" />
        <path d={planks} fill={P} />
      </Ink>
      <Ink c="red">
        <path d={stripe} fill={INK.red} />
      </Ink>
      <Ink c="black">
        <circle cx={0.43 * L} cy={-h * 1.5} r={h * 0.42} fill={P} />
        <circle cx={0.45 * L} cy={-h * 1.5} r={h * 0.2} fill={INK.black} />
      </Ink>
    </g>
  );
  if (part === "back") return back;
  if (part === "front") return front;
  return (
    <g>
      {back}
      {front}
    </g>
  );
};

/** Cahaya lentera: cincin merah berdiri di atas gelap, makin tipis keluar. */
export const LanternGlow: React.FC<{ x: number; y: number; r: number; id: string; f: number }> = ({ x, y, r, id, f }) => {
  const step = Math.floor(f / 3);
  const flick = 1 + ((step * 7) % 5) * 0.012;
  return (
    <Ink c="red">
      <path d={rings(x, y, 36, r * flick, 17, (rr) => Math.max(0.5, 12 * Math.pow(1 - rr / (r * flick), 1.3)), `${id}g${step % 2}`)} fill={INK.red} />
    </Ink>
  );
};

/** Lentera gantung. (x,y) = kait, `swing` sudut ayun (radian), `lit` menyala. */
export const Lantern: React.FC<{ x: number; y: number; s: number; swing: number; lit: boolean; id: string }> = ({ x, y, s, swing, lit }) => (
  <g transform={`translate(${x} ${y}) rotate(${(swing * 180) / Math.PI}) scale(${s})`}>
    <Ink c="black">
      <path d="M0 0L0 26" stroke={INK.black} strokeWidth={4} />
      <path d="M-26 44L0 24L26 44Z" fill={INK.black} stroke={P} strokeWidth={4} paintOrder="stroke" />
      <rect x={-21} y={44} width={42} height={52} rx={6} fill={INK.black} stroke={P} strokeWidth={4} paintOrder="stroke" />
      <rect x={-28} y={96} width={56} height={13} rx={4} fill={INK.black} stroke={P} strokeWidth={4} paintOrder="stroke" />
    </Ink>
    <Ink c="red">
      <rect x={-15} y={50} width={30} height={42} rx={4} fill={lit ? INK.red : PAPER.light} />
    </Ink>
    <Ink c="black">
      <path d={lit ? "M0 56C9 68 8 82 0 88C-8 82 -9 68 0 56Z" : "M0 80L0 88"} fill={lit ? P : "none"} stroke={lit ? "none" : INK.black} strokeWidth={4} />
      <path d="M-7 46L-7 94M7 46L7 94" stroke={INK.black} strokeWidth={3} opacity={0.7} />
    </Ink>
  </g>
);

/** Titik pusat badan lentera di layar (untuk cahaya). */
export const lanternCenter = (x: number, y: number, s: number, swing: number): Pt => [x - Math.sin(swing) * 70 * s, y + Math.cos(swing) * 70 * s];

/**
 * Jala tebar: dari tangan (`hand`) ke lingkar elips (cx, cy, rx, ry). `color` garis jala.
 * Pemberat di lingkar berupa titik hitam bertepi putih.
 */
export const Net: React.FC<{ hand: Pt; cx: number; cy: number; rx: number; ry: number; id: string; color?: "paper" | "black"; sw?: number }> = ({ hand, cx, cy, rx, ry, color = "paper", sw = 4 }) => {
  const n = 18;
  const rim = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as Pt;
  });
  let d = "";
  rim.forEach((p) => {
    d += `M${hand[0].toFixed(1)} ${hand[1].toFixed(1)}Q${((hand[0] + p[0]) / 2).toFixed(1)} ${((hand[1] + p[1]) / 2 + 12).toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  });
  [0.35, 0.6, 0.82, 1].forEach((t) => {
    const pts = rim.map((p) => [hand[0] + (p[0] - hand[0]) * t, hand[1] + (p[1] - hand[1]) * t + Math.sin(t * Math.PI) * 10] as Pt);
    d += "M" + [...pts, pts[0]].map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L");
  });
  const col = color === "paper" ? P : INK.black;
  return (
    <g>
      <Ink c="black">
        <path d={d} fill="none" stroke={col} strokeWidth={sw} strokeLinejoin="round" />
        {rim.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={7} fill={INK.black} stroke={P} strokeWidth={3} />
        ))}
      </Ink>
    </g>
  );
};

/** Ikan: badan hitam, sisik dicungkil putih, sirip merah, mata putih. */
export const Fish: React.FC<{ x: number; y: number; len: number; rot: number; id: string }> = ({ x, y, len, rot, id }) => {
  const h = len * 0.32;
  const body = `M${-len * 0.5} 0C${-len * 0.3} ${-h} ${len * 0.25} ${-h * 1.05} ${len * 0.5} 0C${len * 0.25} ${h} ${-len * 0.3} ${h * 0.9} ${-len * 0.5} 0Z`;
  const tail = `M${-len * 0.44} 0L${-len * 0.78} ${-h * 0.8}L${-len * 0.68} 0L${-len * 0.78} ${h * 0.8}Z`;
  const fin = `M${-len * 0.05} ${-h * 0.85}L${len * 0.12} ${-h * 1.35}L${len * 0.2} ${-h * 0.8}Z`;
  let scales = "";
  for (let c = 0; c < 4; c++)
    for (let r = -1; r <= 1; r++) {
      const sx = -len * 0.28 + c * len * 0.14;
      const sy = r * h * 0.4 + (c % 2) * h * 0.2 - h * 0.1;
      scales += taper([[sx, sy - h * 0.18], [sx + len * 0.05, sy], [sx, sy + h * 0.18]], 3.6);
    }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <Ink c="red">
        <path d={tail + fin} fill={INK.red} stroke={P} strokeWidth={3} paintOrder="stroke" />
      </Ink>
      <Ink c="black">
        <path d={body} fill={INK.black} stroke={P} strokeWidth={3.5} paintOrder="stroke" />
        <path d={scales} fill={P} />
        <path d={taper([[-len * 0.35, h * 0.12], [0, h * 0.2], [len * 0.3, h * 0.08]], 3.5)} fill={P} />
        <circle cx={len * 0.3} cy={-h * 0.15} r={len * 0.055} fill={P} />
        <circle cx={len * 0.31} cy={-h * 0.15} r={len * 0.024} fill={INK.black} />
      </Ink>
    </g>
  );
};

/* ------------------------------------------------------------------ darat */

/** Pantai: pasir kertas dengan bintik tinta hitam, tepi basah indigo bergaris buih. */
export const Beach: React.FC<{ edge: (x: number) => number; id: string; phase: number }> = ({ edge, id, phase }) => {
  const xs = Array.from({ length: 30 }, (_, j) => X0 + ((X1 - X0) * j) / 29);
  const sand = polyD([...xs.map((x) => [x, edge(x)] as Pt), [X1, PLATE.y1 + 30], [X0, PLATE.y1 + 30]]);
  const wet = polyD([...xs.map((x) => [x, edge(x) - 6] as Pt), ...xs.map((x) => [x, edge(x) + 26 + Math.sin(x * 0.02 + phase) * 6] as Pt).reverse()]);
  const minY = Math.min(...xs.map(edge));
  const lines = hatch({ box: [X0, minY, X1, PLATE.y1 + 20], angle: 0.05, gap: 22, w: (_x, y) => 1 + 6 * ((y - minY) / (PLATE.y1 - minY)), seg: [40, 140], skip: [30, 120], seed: `${id}sd` });
  return (
    <g>
      <Ink c="black">
        <path d={sand} fill={PAPER.light} />
        <clipPath id={`${id}sc`}>
          <path d={sand} />
        </clipPath>
        <g clipPath={`url(#${id}sc)`}>
          <path d={lines} fill={INK.black} />
          <path d={chips([X0, minY, X1, PLATE.y1], 220, 4, `${id}ch`)} fill={INK.black} />
        </g>
      </Ink>
      <Ink c="indigo">
        <path d={wet} fill={INK.indigo} />
        <path d={flow({ curve: (u, v) => [X0 + u * (X1 - X0), edge(X0 + u * (X1 - X0)) + 2 + v * 18], lines: 2, w: () => 4, seed: `${id}wf` })} fill={P} />
      </Ink>
    </g>
  );
};

/** Pohon kelapa: batang melengkung bercincin putih, pelepah runcing dengan tulang putih. */
export const Palm: React.FC<{ x: number; y: number; h: number; lean: number; id: string; sway: number }> = ({ x, y, h, lean, sway }) => {
  const top: Pt = [x + lean * h, y - h];
  const trunk: Pt[] = Array.from({ length: 10 }, (_, i) => {
    const t = i / 9;
    return [x + lean * h * Math.pow(t, 1.6), y - h * t];
  });
  let ringsD = "";
  trunk.forEach((p, i) => {
    if (i > 0 && i < 9) ringsD += taper([[p[0] - 14, p[1] + 3], [p[0], p[1] - 2], [p[0] + 14, p[1] + 3]], 5);
  });
  const fronds: string[] = [];
  const ribs: string[] = [];
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI + (k / 6) * Math.PI + sway * 0.15 * (k % 2 ? 1 : -1);
    const len = h * (0.42 + (k % 3) * 0.06);
    const pts: Pt[] = Array.from({ length: 8 }, (_, i) => {
      const t = i / 7;
      return [top[0] + Math.cos(a) * len * t, top[1] + Math.sin(a) * len * t + len * 0.45 * t * t];
    });
    fronds.push(taper(pts, len * 0.22, 0.6));
    ribs.push(taper(pts.slice(1, 7), 4));
  }
  return (
    <Ink c="black">
      <path d={taper(trunk, 46, 0.12)} fill={INK.black} stroke={P} strokeWidth={5} paintOrder="stroke" />
      <path d={ringsD} fill={P} />
      <path d={fronds.join("")} fill={INK.black} stroke={P} strokeWidth={4} paintOrder="stroke" />
      <path d={ribs.join("")} fill={P} />
    </Ink>
  );
};

/** Rumah panggung kecil: atap berguratan, dinding papan, tiang. (x,y) = tanah tengah. */
export const Hut: React.FC<{ x: number; y: number; s: number; id: string; lamp?: boolean }> = ({ x, y, s, id, lamp }) => {
  const w = 230 * s;
  const roof = polyD([[x - w * 0.62, y - 230 * s], [x, y - 360 * s], [x + w * 0.62, y - 230 * s]]);
  const wall = polyD([[x - w * 0.45, y - 232 * s], [x + w * 0.45, y - 232 * s], [x + w * 0.45, y - 110 * s], [x - w * 0.45, y - 110 * s]]);
  return (
    <g>
      <Ink c="black">
        <path d={`M${x - w * 0.38} ${y - 110 * s}L${x - w * 0.38} ${y}M${x + w * 0.38} ${y - 110 * s}L${x + w * 0.38} ${y}M${x} ${y - 110 * s}L${x} ${y}`} stroke={INK.black} strokeWidth={12 * s} />
        <path d={wall} fill={INK.black} stroke={P} strokeWidth={5} paintOrder="stroke" />
        <path d={hatch({ box: [x - w * 0.45, y - 232 * s, x + w * 0.45, y - 110 * s], angle: Math.PI / 2, gap: 20 * s, w: () => 3.5, seg: [40, 120], skip: [8, 20], seed: `${id}wl` })} fill={P} />
        <path d={roof} fill={INK.black} stroke={P} strokeWidth={6} paintOrder="stroke" />
        <path d={flow({ curve: (u, v) => [x + (u - 0.5) * w * 1.2 * v, y - 352 * s + v * 118 * s], lines: 6, w: (_u, v) => 2 + v * 5, seg: [0.3, 0.6], seed: `${id}rf` })} fill={P} />
      </Ink>
      <Ink c="red">
        <rect x={x - 26 * s} y={y - 200 * s} width={52 * s} height={58 * s} fill={lamp ? INK.red : PAPER.light} />
      </Ink>
    </g>
  );
};

/** Burung laut: dua sayap hitam runcing. `flap` -1..1. */
export const Gull: React.FC<{ x: number; y: number; s: number; flap: number }> = ({ x, y, s, flap }) => (
  <Ink c="black">
    <path
      d={
        taper([[x - 40 * s, y - 14 * s * flap], [x - 18 * s, y - 16 * s * flap - 6 * s], [x, y]], 10 * s, 0.7) +
        taper([[x, y], [x + 18 * s, y - 16 * s * flap - 6 * s], [x + 40 * s, y - 14 * s * flap]], 10 * s, 0.7)
      }
      fill={INK.black}
    />
  </Ink>
);

/** Bakul anyaman: badan hitam dengan anyaman putih silang, mulut elips. (x,y) = pegangan atas. */
export const Basket: React.FC<{ x: number; y: number; s: number; id: string; fish?: number }> = ({ x, y, s, id, fish = 0 }) => {
  const w = 110 * s;
  const h = 80 * s;
  const body = polyD([[x - w / 2, y], [x + w / 2, y], [x + w * 0.38, y + h], [x - w * 0.38, y + h]]);
  const weave =
    hatch({ box: [x - w / 2, y, x + w / 2, y + h], angle: 0.7, gap: 14 * s, w: () => 3.2, seg: [20, 60], skip: [4, 10], seed: `${id}w1` }) +
    hatch({ box: [x - w / 2, y, x + w / 2, y + h], angle: -0.7, gap: 14 * s, w: () => 3.2, seg: [20, 60], skip: [4, 10], seed: `${id}w2` });
  return (
    <g>
      {fish > 0 ? (
        <Ink c="red">
          {Array.from({ length: fish }, (_, i) => (
            <path key={i} d={taper([[x - w * 0.3 + i * w * 0.22, y + 4], [x - w * 0.24 + i * w * 0.22, y - 30 * s], [x - w * 0.2 + i * w * 0.22, y - 46 * s]], 16 * s)} fill={INK.red} stroke={P} strokeWidth={3} paintOrder="stroke" />
          ))}
        </Ink>
      ) : null}
      <Ink c="black">
        <path d={body} fill={INK.black} stroke={P} strokeWidth={5} paintOrder="stroke" />
        <clipPath id={`${id}bk`}>
          <path d={body} />
        </clipPath>
        <path d={weave} fill={P} clipPath={`url(#${id}bk)`} />
        <ellipse cx={x} cy={y} rx={w / 2} ry={10 * s} fill={INK.black} stroke={P} strokeWidth={4} />
      </Ink>
    </g>
  );
};
