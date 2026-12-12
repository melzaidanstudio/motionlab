/**
 * Gerak sebagai fungsi nomor frame: titik kunci ber-easing, IK dua tulang, vektor kecil.
 * Tokoh digerakkan "on twos" (stepped(f, 2)) supaya terasa digambar tangan.
 */
import { Easing, interpolate } from "remotion";
import type { Pt } from "./paint";
export { lerp, ramp, stepped } from "../../../core/ease";

export const IO = Easing.inOut(Easing.cubic);
export const OUT = Easing.out(Easing.cubic);
export const SINE = Easing.inOut(Easing.sin);

/** Interpolasi banyak titik kunci [frame, nilai], easing per segmen. */
export const key = (f: number, pts: [number, number][], ease = IO): number =>
  interpolate(
    f,
    pts.map((p) => p[0]),
    pts.map((p) => p[1]),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease },
  );

/** Titik kunci [frame, x, y]. */
export const keyPt = (f: number, pts: [number, number, number][], ease = IO): Pt => ({
  x: key(f, pts.map((p) => [p[0], p[1]] as [number, number]), ease),
  y: key(f, pts.map((p) => [p[0], p[2]] as [number, number]), ease),
});

export const P = (x: number, y: number): Pt => ({ x, y });
export const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
export const mul = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k });
export const dist = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y);
export const mix = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const angOf = (a: Pt, b: Pt): number => Math.atan2(b.y - a.y, b.x - a.x);
export const polar = (a: Pt, ang: number, r: number): Pt => ({ x: a.x + Math.cos(ang) * r, y: a.y + Math.sin(ang) * r });
/** Putar titik (derajat) mengelilingi titik asal. */
export const rot = (p: Pt, deg: number): Pt => {
  const r = (deg * Math.PI) / 180;
  return { x: p.x * Math.cos(r) - p.y * Math.sin(r), y: p.x * Math.sin(r) + p.y * Math.cos(r) };
};

/**
 * IK dua tulang. s = pangkal (bahu/pinggul), t = ujung (pergelangan/pergelangan kaki).
 * Dari dua kemungkinan sendi tengah, dipilih yang paling searah `pref` (mis. siku keluar-bawah {x:±0.6, y:1},
 * lutut ke depan {x:arah, y:-0.2}). Kalau t terlalu jauh, lengan lurus ke arah t.
 */
export const ik = (s: Pt, t: Pt, l1: number, l2: number, pref: Pt): Pt => {
  const dx = t.x - s.x;
  const dy = t.y - s.y;
  const d = Math.min(l1 + l2 - 0.5, Math.max(Math.abs(l1 - l2) + 0.5, Math.hypot(dx, dy)));
  const a = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const base = Math.atan2(dy, dx);
  const cands = [base + a, base - a].map((ang) => ({ x: s.x + l1 * Math.cos(ang), y: s.y + l1 * Math.sin(ang) }));
  const score = (e: Pt) => (e.x - s.x) * pref.x + (e.y - s.y) * pref.y;
  return score(cands[0]) >= score(cands[1]) ? cands[0] : cands[1];
};

/** Acak tetap dari bilangan bulat (tanpa Math.random). */
export const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
