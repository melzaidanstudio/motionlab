/**
 * Kamera di atas meja + panggung layar.
 *
 * Dunia = satu meja/papan besar dalam koordinat dunia (px). Kamera = { x, y, z, r }: titik dunia yang ada di
 * TENGAH layar (540, 960), perbesaran z, putaran r derajat. Kamera bergerak antar keyframe:
 *
 *   const cam = camAt(f, [[0, { x: 520, y: 760, z: 2.4, r: -4 }], [50, { x: 600, y: 900, z: 1.1, r: 0 }]]);
 *   <Stage f={f} cam={cam} blur={whip(f, 48, 10)} hud={<Caption .../>}>  ...dunia...  </Stage>
 *
 * - Zoom masuk ke kata = z 2-4 di titik kata; tarik mundur = z 0.7-1.
 * - `whip(f, at, len, dir)` memberi blur arah untuk sapuan cepat antar dokumen (pasangkan dengan lompatan kamera).
 * - Kamera selalu sedikit melayang (handheld halus) kecuali `still`.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Defs } from "./defs";
import { D, H, W } from "./palette";
import { Pt, clamp01, hash } from "./util";

export type Cam = { x: number; y: number; z: number; r?: number };
export type Key = [number, Cam] | [number, Cam, ((t: number) => number) | undefined];

const EASE = Easing.inOut(Easing.cubic);

/** Kamera pada frame f dari daftar keyframe [frame, cam, easing?] (easing berlaku untuk segmen MENUJU key itu). */
export const camAt = (f: number, keys: Key[]): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [b, cb, eb] = keys[i];
    const [a, ca] = keys[i - 1];
    if (f <= b) {
      const t = (eb ?? EASE)(clamp01((f - a) / (b - a)));
      // zoom diinterpolasi logaritmik: terasa rata saat mendekat dari jauh
      const z = Math.exp(Math.log(ca.z) + (Math.log(cb.z) - Math.log(ca.z)) * t);
      return { x: ca.x + (cb.x - ca.x) * t, y: ca.y + (cb.y - ca.y) * t, z, r: (ca.r ?? 0) + ((cb.r ?? 0) - (ca.r ?? 0)) * t };
    }
  }
  return keys[keys.length - 1][1];
};

/** Goyang tangan halus (px dunia dibagi zoom supaya terasa sama di semua zoom). */
export const handheld = (f: number, c: Cam, amt = 1): Cam => ({
  ...c,
  x: c.x + (Math.sin(f * 0.031) * 5 + Math.sin(f * 0.077 + 1) * 2.5) * amt / c.z,
  y: c.y + (Math.cos(f * 0.027) * 5 + Math.sin(f * 0.069 + 2) * 2.5) * amt / c.z,
  r: (c.r ?? 0) + Math.sin(f * 0.019) * 0.25 * amt,
});

export const camT = (c: Cam) => `translate(${W / 2} ${H / 2}) rotate(${(c.r ?? 0).toFixed(3)}) scale(${c.z.toFixed(4)}) translate(${(-c.x).toFixed(2)} ${(-c.y).toFixed(2)})`;

/** Titik dunia -> titik layar (cek teks besar tidak menutup benda penting). */
export const toScreen = (p: Pt, c: Cam): Pt => {
  const r = ((c.r ?? 0) * Math.PI) / 180;
  const dx = (p.x - c.x) * c.z;
  const dy = (p.y - c.y) * c.z;
  return { x: W / 2 + dx * Math.cos(r) - dy * Math.sin(r), y: H / 2 + dx * Math.sin(r) + dy * Math.cos(r) };
};

/** Blur arah untuk sapuan cepat: puncak di tengah [at, at+len]. dir = "x" | "y" | "z" (z = zoom, blur rata). */
export const whip = (f: number, at: number, len = 10, dir: "x" | "y" | "z" = "x", amt = 38): { x: number; y: number } => {
  const t = clamp01((f - at) / len);
  const k = Math.sin(t * Math.PI) * amt;
  return dir === "x" ? { x: k, y: k * 0.08 } : dir === "y" ? { x: k * 0.08, y: k } : { x: k * 0.5, y: k * 0.5 };
};

/** Getar singkat setelah benturan (stempel, kertas dibanting). Tambahkan ke cam.x/cam.y. */
export const shake = (f: number, at: number, len = 10, amp = 10) =>
  f >= at && f < at + len ? { x: Math.sin(f * 2.7) * amp * (1 - (f - at) / len), y: Math.cos(f * 3.1) * amp * (1 - (f - at) / len) } : { x: 0, y: 0 };

/** Debu di sorot lampu (layar). */
const Motes: React.FC<{ f: number; n?: number }> = ({ f, n = 26 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = (hash(i * 3.3) * W + f * (0.3 + hash(i) * 0.6) + Math.sin(f * 0.02 + i) * 20) % W;
      const y = (hash(i * 7.1) * H - f * (0.2 + hash(i * 2) * 0.4) + H * 4) % H;
      return <circle key={i} cx={x} cy={y} r={1 + hash(i * 5) * 2.4} fill="#FFE9C4" opacity={0.08 + 0.18 * hash(i * 9)} />;
    })}
  </g>
);

/**
 * Panggung satu adegan: svg 1080x1920 + Defs + dunia di bawah kamera + lampu meja + vinyet + debu + hud (layar).
 * `blur` = hasil whip(); `dark` 0..1 = meredup (mis. sebelum kejutan); `lamp` = kuat sorot lampu.
 */
export const Stage: React.FC<{
  f: number;
  cam: Cam;
  blur?: { x: number; y: number };
  dark?: number;
  lamp?: number;
  still?: boolean;
  hud?: React.ReactNode;
  children: React.ReactNode;
  bg?: string;
  opacity?: number;
}> = ({ f, cam, blur, dark = 0, lamp = 1, still, hud, children, bg = D.desk0, opacity = 1 }) => {
  const c = still ? cam : handheld(f, cam);
  const bx = blur ? blur.x : 0;
  const by = blur ? blur.y : 0;
  const bl = bx > 0.5 || by > 0.5;
  return (
    <AbsoluteFill style={{ opacity }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, background: bg }}>
        <Defs />
        {bl ? (
          <defs>
            <filter id="whipBlur" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} />
            </filter>
          </defs>
        ) : null}
        <g filter={bl ? "url(#whipBlur)" : undefined}>
          <g transform={camT(c)}>{children}</g>
        </g>
        <rect width={W} height={H} fill="url(#lamp)" opacity={lamp} style={{ mixBlendMode: "screen" }} />
        <rect width={W} height={H} fill="url(#vig)" />
        {dark > 0 ? <rect width={W} height={H} fill="#050201" opacity={dark} /> : null}
        <Motes f={f} />
        {hud}
      </svg>
    </AbsoluteFill>
  );
};

/** Kilat putih (lampu kilat kamera / kejutan). */
export const Flash: React.FC<{ f: number; at: number; len?: number; color?: string }> = ({ f, at, len = 8, color = "#FFF6E6" }) => {
  if (f < at || f > at + len) return null;
  return <AbsoluteFill style={{ background: color, opacity: interpolate(f, [at, at + 1, at + len], [0, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />;
};

/** Opasitas adegan [from, to] dengan potong cepat (fade 3 f) atau dissolve (fade lebih panjang). */
export const shotOp = (f: number, from: number, to: number, fadeIn = 3, fadeOut = 3) =>
  Math.min(fadeIn ? clamp01((f - from) / fadeIn) : f >= from ? 1 : 0, fadeOut ? clamp01((to - f) / fadeOut) : f < to ? 1 : 0);
