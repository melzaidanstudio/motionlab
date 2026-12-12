/**
 * Monitor tabung (CRT) dan kamera.
 *
 *   <Screen f={f} cam={{ x: 180, y: 300, z: 1.4 }} glitch={0.5} hud={<Caption .../>}>
 *     ...isi desktop dalam satuan LOGIS 360x640...
 *   </Screen>
 *
 * Lapisan dari belakang ke depan: isi desktop (kena kamera) -> hud (koordinat VIDEO 1080x1920, tidak kena kamera,
 * untuk teks besar dan label) -> garis pindai, pita terang bergulir, vinyet, kilap kaca -> bingkai monitor.
 * Bloom fosfor dan glitch adalah filter SVG; semua deterministik dari nomor frame.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { H, K, LH, LW, U, W } from "./palette";

export type Cam = { x: number; y: number; z: number };
/** Kamera awal: seluruh desktop terlihat. */
export const FULL: Cam = { x: LW / 2, y: LH / 2, z: 1 };

/** Transformasi kamera: titik logis (x,y) diletakkan di tengah layar video dengan perbesaran z. */
/** Jaga kamera tidak keluar dari layar logis (z >= 1). */
export const clampCam = (c: Cam): Cam => {
  if (c.z < 1) return c;
  const hw = LW / 2 / c.z;
  const hh = LH / 2 / c.z;
  return { x: Math.max(hw, Math.min(LW - hw, c.x)), y: Math.max(hh, Math.min(LH - hh, c.y)), z: c.z };
};

export const camT = (c: Cam, sx = 0, sy = 0, sh = H) => `translate(${(W / 2 + sx).toFixed(2)} ${(sh / 2 + sy).toFixed(2)}) scale(${(U * c.z).toFixed(4)}) translate(${(-c.x).toFixed(2)} ${(-c.y).toFixed(2)})`;

/** Titik logis -> titik video (untuk memeriksa teks/benda tetap di y 300-1450). */
export const toVideo = (p: { x: number; y: number }, c: Cam) => ({ x: W / 2 + (p.x - c.x) * U * c.z, y: H / 2 + (p.y - c.y) * U * c.z });

/**
 * Kamera berkunci: daftar {f, cam}; di antara kunci bergerak halus (ease in-out). Sebelum kunci pertama / sesudah
 * kunci terakhir diam. Pakai untuk dorong ke jendela, ikuti kursor, tarik mundur.
 */
export const camAt = (f: number, keys: { f: number; cam: Cam }[]): Cam => {
  if (f <= keys[0].f) return keys[0].cam;
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i].f) {
      const t = ramp(f, keys[i - 1].f, keys[i].f);
      const a = keys[i - 1].cam;
      const b = keys[i].cam;
      return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t) };
    }
  }
  return keys[keys.length - 1].cam;
};

/** Getar singkat (px video) sejak frame `at`, hilang dalam `len` frame. */
export const jolt = (f: number, at: number, len = 12, amp = 14) => (f >= at && f < at + len ? Math.sin(f * 2.7) * amp * (1 - (f - at) / len) : 0);

/** Lonjakan glitch 0..1 di sekitar frame `at` (naik cepat, turun dalam `len`). */
export const glitchPulse = (f: number, at: number, len = 10) => (f >= at - 2 && f < at + len ? (f < at ? (f - at + 3) / 3 : 1 - (f - at) / len) : 0);

const SX = 16; // tebal bingkai monitor (px video)
const RAD = 64;

export const Screen: React.FC<{
  f: number;
  cam?: Cam;
  /** 0..1 kekuatan glitch (sobekan horizontal + pecah RGB). */
  glitch?: number;
  /** 0..1 proses mati tabung (garis lalu titik). 0 = menyala. */
  off?: number;
  /** 0..1 menyala dari titik (kebalikan off). 1 = menyala penuh. */
  on?: number;
  shakeX?: number;
  shakeY?: number;
  /** Tinggi kanvas video (1920 untuk reel, 1350 untuk Still sampul). Kamera tetap di tengah. */
  height?: number;
  /** Kekuatan bloom fosfor (0..1). */
  bloom?: number;
  hud?: React.ReactNode;
  children: React.ReactNode;
}> = ({ f, cam = FULL, glitch = 0, off = 0, on = 1, shakeX = 0, shakeY = 0, bloom = 0.55, hud, children, height = H }) => {
  const SH = height;
  // mati/nyala tabung: susut vertikal ke garis, lalu horizontal ke titik
  const p = Math.max(off, 1 - on);
  const sy = p < 0.55 ? lerp(1, 0.006, ramp(p, 0, 0.55)) : 0.006;
  const sxs = p < 0.55 ? 1 : lerp(1, 0.004, ramp(p, 0.55, 0.9));
  const white = p > 0 ? Math.min(1, p * 2.2) : 0;
  const fade = p > 0.9 ? 1 - ramp(p, 0.9, 1) : 1;
  const roll = ((f * 7) % (SH + 600)) - 300;
  const flick = 0.035 + 0.025 * Math.sin(f * 1.7) * Math.sin(f * 0.37);
  const g = Math.max(0, Math.min(1, glitch));
  const seed = Math.floor(f / 2) % 97;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={W} height={SH} viewBox={`0 0 ${W} ${SH}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="crt-glass">
            <rect x={SX} y={SX} width={W - 2 * SX} height={SH - 2 * SX} rx={RAD} />
          </clipPath>
          <filter id="crt-bloom" x={0} y={0} width={W} height={SH} filterUnits="userSpaceOnUse">
            <feGaussianBlur in="SourceGraphic" stdDeviation={7} result="b" />
            <feColorMatrix in="b" type="matrix" values={`${bloom} 0 0 0 0  0 ${bloom} 0 0 0  0 0 ${bloom} 0 0  0 0 0 1 0`} result="b2" />
            <feBlend in="SourceGraphic" in2="b2" mode="screen" />
          </filter>
          {g > 0 && (
            <filter id={`crt-glitch-${seed}`} x={0} y={0} width={W} height={SH} filterUnits="userSpaceOnUse">
              <feTurbulence type="fractalNoise" baseFrequency="0 0.035" numOctaves={1} seed={seed} result="n" />
              <feComponentTransfer in="n" result="nq">
                <feFuncR type="discrete" tableValues="0.5 0.5 0.15 0.5 0.85 0.5 0.5 0.3 0.5" />
              </feComponentTransfer>
              <feColorMatrix in="nq" type="matrix" values="1 0 0 0 0  0 0 0 0 0.5  0 0 0 0 0  0 0 0 0 1" result="nm" />
              <feDisplacementMap in="SourceGraphic" in2="nm" scale={g * 180} xChannelSelector="R" yChannelSelector="G" result="d" />
              <feColorMatrix in="d" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
              <feOffset in="r" dx={g * 14} dy={0} result="r2" />
              <feColorMatrix in="d" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
              <feBlend in="r2" in2="gb" mode="screen" />
            </filter>
          )}
          <pattern id="crt-scan" width={4} height={U} patternUnits="userSpaceOnUse">
            <rect y={U - 1} width={4} height={1} fill="#000" />
          </pattern>
          <radialGradient id="crt-vig" cx="50%" cy="48%" r="72%">
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="0.86" stopColor="#000" stopOpacity={0.38} />
            <stop offset="1" stopColor="#000" stopOpacity={0.85} />
          </radialGradient>
          <linearGradient id="crt-roll" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0} />
            <stop offset="0.5" stopColor="#fff" stopOpacity={0.06} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="crt-gloss" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0.09} />
            <stop offset="0.35" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="crt-bez" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor={K.bezelHi} />
            <stop offset="1" stopColor={K.bezel} />
          </linearGradient>
        </defs>
        <g clipPath="url(#crt-glass)">
          <rect width={W} height={SH} fill={K.glass} />
          <g opacity={fade} transform={`translate(${W / 2} ${SH / 2}) scale(${sxs} ${sy}) translate(${-W / 2} ${-SH / 2})`}>
            <g filter="url(#crt-bloom)">
              <g filter={g > 0 ? `url(#crt-glitch-${seed})` : undefined}>
                <rect width={W} height={SH} fill={K.glass} />
                <g transform={camT(clampCam(cam), shakeX, shakeY, SH)}>{children}</g>
                {hud}
              </g>
            </g>
            {white > 0 && <rect width={W} height={SH} fill="#EFFFF4" opacity={white} />}
          </g>
          <rect width={W} height={SH} fill="url(#crt-scan)" opacity={0.32} />
          <rect x={0} y={roll} width={W} height={260} fill="url(#crt-roll)" />
          <rect width={W} height={SH} fill="#000" opacity={flick} />
          <rect width={W} height={SH} fill="url(#crt-vig)" />
          <rect width={W} height={SH} fill="url(#crt-gloss)" />
        </g>
        {/* bingkai monitor + tepi kaca */}
        <path fillRule="evenodd" d={`M0 0H${W}V${SH}H0Z M${SX + RAD} ${SX} H${W - SX - RAD} A${RAD} ${RAD} 0 0 1 ${W - SX} ${SX + RAD} V${SH - SX - RAD} A${RAD} ${RAD} 0 0 1 ${W - SX - RAD} ${SH - SX} H${SX + RAD} A${RAD} ${RAD} 0 0 1 ${SX} ${SH - SX - RAD} V${SX + RAD} A${RAD} ${RAD} 0 0 1 ${SX + RAD} ${SX}Z`} fill="url(#crt-bez)" />
        <rect x={SX} y={SX} width={W - 2 * SX} height={SH - 2 * SX} rx={RAD} fill="none" stroke="#000" strokeWidth={6} opacity={0.7} />
      </svg>
    </AbsoluteFill>
  );
};
