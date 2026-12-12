import React, { useId } from "react";
import { Easing, interpolate, random, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { dotsPath } from "./halftone";
import { P } from "./palette";

export const W = 1080;
export const H = 1920;

/** Kertas: warna kertas cetak, serat halus, dan titik kuning sangat jarang (kertas murah). */
export const Paper: React.FC<{ w?: number; h?: number; seed?: number }> = ({ w = W, h = H, seed = 3 }) => {
  const id = "pp" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <g>
      <defs>
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.25" numOctaves={2} seed={seed} result="n" />
          <feColorMatrix
            in="n"
            type="matrix"
            values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.15  0 0 0 0.16 0"
          />
        </filter>
      </defs>
      <rect width={w} height={h} fill={P.paper} />
      <rect width={w} height={h} filter={`url(#${id})`} />
    </g>
  );
};

export type CamKey = { f: number; x: number; y: number; s: number; r?: number };

/** Kamera halaman: x,y = titik halaman di tengah layar, s = skala. Antar kunci di-ease, tahan di kunci. */
export const camAt = (frame: number, keys: readonly CamKey[]): { x: number; y: number; s: number; r: number } => {
  if (frame <= keys[0].f) return { ...keys[0], r: keys[0].r ?? 0 };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (frame <= b.f) {
      const t = ramp(frame, a.f, b.f, Easing.inOut(Easing.cubic));
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s + (b.s - a.s) * t, r: (a.r ?? 0) + ((b.r ?? 0) - (a.r ?? 0)) * t };
    }
  }
  const z = keys[keys.length - 1];
  return { ...z, r: z.r ?? 0 };
};

/** Getar kamera singkat setelah benturan (BRAK!). */
export const shake = (frame: number, at: number, dur = 10, amp = 14): [number, number] => {
  if (frame < at || frame > at + dur) return [0, 0];
  const k = 1 - (frame - at) / dur;
  const q = Math.floor(frame / 2);
  return [(random(`sx${q}`) - 0.5) * 2 * amp * k, (random(`sy${q}`) - 0.5) * 2 * amp * k];
};

/** Halaman komik dengan kamera. Isi memakai koordinat halaman 1080x1920. */
export const PAGE_H = 1920;

/** Meja di luar halaman: kayu gelap bertitik biru. */
export const Desk: React.FC = () => {
  const d = dotsPath([-900, -900, W + 1800, PAGE_H + 1800], { c: P.blue, s: 18, r0: 0.08, r1: 0.3, p0: [-900, -900], p1: [W + 900, PAGE_H + 900] }, 1);
  return (
    <g>
      <rect x={-900} y={-900} width={W + 1800} height={PAGE_H + 1800} fill={P.desk} />
      <path d={d} fill={P.blue} opacity={0.35} />
      {/* tumpukan halaman di bawah */}
      <rect x={10} y={14} width={W} height={PAGE_H} fill={P.paperShade} stroke={P.ink} strokeWidth={3} />
      <rect x={20} y={26} width={W} height={PAGE_H} fill={P.ink} opacity={0.4} />
    </g>
  );
};

export const Page: React.FC<{ cam: readonly CamKey[]; shakes?: readonly number[]; children: React.ReactNode; seed?: number; num?: number; desk?: boolean }> = ({
  cam, shakes = [], children, seed, num, desk = false,
}) => {
  const frame = useCurrentFrame();
  const c = camAt(frame, cam);
  // kamera tidak pernah keluar halaman (meja tidak terlihat)
  c.s = Math.max(1, c.s);
  c.x = Math.min(W - W / 2 / c.s, Math.max(W / 2 / c.s, c.x));
  c.y = Math.min(PAGE_H - H / 2 / c.s, Math.max(H / 2 / c.s, c.y));
  let sx = 0, sy = 0;
  for (const s of shakes) {
    const [a, b] = shake(frame, s);
    sx += a; sy += b;
  }
  return (
    <g transform={`translate(${W / 2 + sx} ${H / 2 + sy}) rotate(${c.r}) scale(${c.s}) translate(${-c.x} ${-c.y})`}>
      {desk ? <Desk /> : <rect x={14} y={18} width={W} height={PAGE_H} fill={P.ink} opacity={0.45} />}
      <Paper seed={seed} h={PAGE_H} />
      {children}
      {num ? (
        <text x={W / 2} y={PAGE_H - 22} textAnchor="middle" fontFamily="Bangers" fontSize={34} fill={P.ink} letterSpacing={4}>
          {`- ${num} -`}
        </text>
      ) : null}
    </g>
  );
};

/**
 * Lembar halaman baru yang diletakkan di atas halaman lama: geser dari kanan, sedikit miring,
 * dengan bayangan jatuh di halaman bawah. Ini pengganti potong keras.
 */
export const PageSlide: React.FC<{ at: number; dur?: number; children: React.ReactNode }> = ({ at, dur = 20, children }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = ramp(frame, at, at + dur, Easing.out(Easing.cubic));
  const x = (1 - t) * (W + 120);
  const rot = (1 - t) * 7;
  return (
    <g transform={`translate(${x} ${(1 - t) * 60}) rotate(${rot} 0 ${H})`}>
      <rect x={-40} y={0} width={W + 80} height={H} fill={P.ink} opacity={0.35 * (1 - t * 0.8)} transform="translate(-24 18)" />
      {children}
    </g>
  );
};

export type Reveal = "left" | "right" | "top" | "bottom" | "pop" | "none";

/**
 * Panel komik: bingkai tinta tebal, isi terpotong rapi, muncul dengan geser + sedikit lewat (overshoot).
 * Isi memakai koordinat lokal 0..w, 0..h. `push` = kamera di dalam panel (perbesaran pelan).
 */
export const Panel: React.FC<{
  x: number; y: number; w: number; h: number;
  at?: number; from?: Reveal; bg?: string;
  push?: { s0: number; s1: number; ax?: number; ay?: number; f0: number; f1: number };
  children: React.ReactNode;
  border?: number;
}> = ({ x, y, w, h, at = 0, from = "pop", bg = P.white, push, children, border = 9 }) => {
  const frame = useCurrentFrame();
  const id = "pn" + useId().replace(/[^a-zA-Z0-9]/g, "");
  if (frame < at) return null;
  const t = from === "none" ? 1 : ramp(frame, at, at + 12, Easing.out(Easing.back(1.5)));
  const lin = from === "none" ? 1 : ramp(frame, at, at + 9, Easing.out(Easing.quad));
  let dx = 0, dy = 0, sc = 1;
  if (from === "left") dx = -(1 - t) * 160;
  if (from === "right") dx = (1 - t) * 160;
  if (from === "top") dy = -(1 - t) * 160;
  if (from === "bottom") dy = (1 - t) * 160;
  if (from === "pop") sc = 0.82 + 0.18 * t;
  let inner = "";
  if (push) {
    const p = interpolate(frame, [push.f0, push.f1], [push.s0, push.s1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
    const ax = push.ax ?? w / 2, ay = push.ay ?? h / 2;
    inner = `translate(${ax} ${ay}) scale(${p}) translate(${-ax} ${-ay})`;
  }
  return (
    <g transform={`translate(${x + w / 2 + dx} ${y + h / 2 + dy}) scale(${sc}) translate(${-w / 2} ${-h / 2})`} opacity={Math.min(1, lin * 1.4)}>
      <rect x={10} y={12} width={w} height={h} fill={P.ink} opacity={0.85} />
      <clipPath id={id}>
        <rect width={w} height={h} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect width={w} height={h} fill={bg} />
        <g transform={inner}>{children}</g>
      </g>
      <rect width={w} height={h} fill="none" stroke={P.ink} strokeWidth={border} strokeLinejoin="miter" />
    </g>
  );
};

/** Garis fokus (speed lines memusat) ke titik cx,cy. Digambar ulang tiap 2 frame supaya bergetar. */
export const FocusLines: React.FC<{ w: number; h: number; cx: number; cy: number; inner: number; n?: number; color?: string; seed?: string; opacity?: number }> = ({
  w, h, cx, cy, inner, n = 70, color = P.ink, seed = "fl", opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const q = Math.floor(frame / 2);
  const R = Math.hypot(w, h);
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + random(`${seed}a${i}`) * 0.08;
    const r0 = inner * (0.9 + random(`${seed}r${i}-${q}`) * 0.6);
    const wdt = 0.012 + random(`${seed}w${i}`) * 0.02;
    const p = (ang: number, r: number) => `${(cx + Math.cos(ang) * r).toFixed(1)} ${(cy + Math.sin(ang) * r).toFixed(1)}`;
    d += `M ${p(a, r0)} L ${p(a - wdt, R)} L ${p(a + wdt, R)} Z `;
  }
  return <path d={d} fill={color} opacity={opacity} />;
};

/** Garis kecepatan sejajar (gerak cepat ke satu arah). */
export const SpeedLines: React.FC<{ x: number; y: number; w: number; h: number; n?: number; angle?: number; seed?: string; opacity?: number }> = ({
  x, y, w, h, n = 18, angle = 0, seed = "sl", opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const q = Math.floor(frame / 2);
  let d = "";
  for (let i = 0; i < n; i++) {
    const yy = y + (i / n) * h + random(`${seed}y${i}`) * (h / n);
    const len = w * (0.35 + random(`${seed}l${i}-${q}`) * 0.6);
    const xx = x + random(`${seed}x${i}-${q}`) * (w - len);
    const th = 2 + random(`${seed}t${i}`) * 5;
    d += `M ${xx.toFixed(1)} ${yy.toFixed(1)} L ${(xx + len).toFixed(1)} ${(yy - th / 2).toFixed(1)} L ${(xx + len).toFixed(1)} ${(yy + th / 2).toFixed(1)} Z `;
  }
  return <path d={d} fill={P.ink} opacity={opacity} transform={`rotate(${angle} ${x + w / 2} ${y + h / 2})`} />;
};

/** Latar ledakan: sinar bergantian dua warna + titik raster memusat (untuk panel kejutan/splash). */
export const Burst: React.FC<{ w: number; h: number; cx: number; cy: number; c1?: string; c2?: string; rays?: number; spin?: number }> = ({
  w, h, cx, cy, c1 = P.yellow, c2 = P.red, rays = 22, spin = 0,
}) => {
  const R = Math.hypot(w, h);
  let d = "";
  for (let i = 0; i < rays; i += 2) {
    const a0 = ((i / rays) * 360 + spin) * (Math.PI / 180);
    const a1 = (((i + 1) / rays) * 360 + spin) * (Math.PI / 180);
    d += `M ${cx} ${cy} L ${(cx + Math.cos(a0) * R).toFixed(1)} ${(cy + Math.sin(a0) * R).toFixed(1)} L ${(cx + Math.cos(a1) * R).toFixed(1)} ${(cy + Math.sin(a1) * R).toFixed(1)} Z `;
  }
  const dots = dotsPath([0, 0, w, h], { kind: "rad", c: P.red, s: 16, r0: 0, r1: 0.42, at: [cx, cy], R: R * 0.55 }, 1);
  return (
    <g>
      <rect width={w} height={h} fill={c1} />
      <path d={d} fill={c2} opacity={0.9} />
      <path d={dots} fill={P.red} opacity={0.55} />
    </g>
  );
};


/** Butir cetak di atas segalanya (layar): serat kertas + sedikit noda tinta, dikali. Statis, tidak berkedip. */
export const PrintGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.5 }) => (
  <g style={{ mixBlendMode: "multiply" }} opacity={opacity}>
    <defs>
      <filter id="printgrain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.65 0.5" numOctaves={2} seed={9} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0.22 0" />
      </filter>
    </defs>
    <rect width={W} height={H} filter="url(#printgrain)" />
  </g>
);