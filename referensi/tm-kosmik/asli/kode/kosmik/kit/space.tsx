/**
 * Latar angkasa + definisi bersama.
 * - <KDefs>: gradasi dan filter yang dipakai benda lain (taruh sekali di tiap <svg>, lewat <Stage>).
 * - <SpaceBg>: gradasi nila-plum, awan nebula lembut, bintang berkelip, debu melayang.
 * - <Stars>, <Dust>: bisa dipakai sendiri (mis. langit malam di pantai).
 * Parameter `drift` menggeser bintang pelan (kamera seolah bergerak).
 */
import React from "react";
import { H, K, W, hash } from "./palette";

export const KDefs: React.FC = () => (
  <defs>
    <linearGradient id="k-space" x1="0" y1="0" x2="0.25" y2="1">
      <stop offset="0" stopColor={K.space0} />
      <stop offset="0.45" stopColor={K.space1} />
      <stop offset="0.8" stopColor={K.space2} />
      <stop offset="1" stopColor={K.space3} />
    </linearGradient>
    <radialGradient id="k-glow-warm">
      <stop offset="0" stopColor="#FFE7A0" stopOpacity="0.95" />
      <stop offset="0.35" stopColor={K.sunGlow} stopOpacity="0.45" />
      <stop offset="1" stopColor={K.sunEdge} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="k-glow-white">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
      <stop offset="0.4" stopColor="#FFF4DD" stopOpacity="0.5" />
      <stop offset="1" stopColor="#FFF4DD" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="k-glow-mint">
      <stop offset="0" stopColor={K.mint} stopOpacity="0.9" />
      <stop offset="1" stopColor={K.mint} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="k-neb-pink">
      <stop offset="0" stopColor={K.nebulaPink} stopOpacity="0.55" />
      <stop offset="1" stopColor={K.nebulaPink} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="k-neb-mint">
      <stop offset="0" stopColor={K.nebulaMint} stopOpacity="0.38" />
      <stop offset="1" stopColor={K.nebulaMint} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="k-neb-blue">
      <stop offset="0" stopColor={K.nebulaBlue} stopOpacity="0.45" />
      <stop offset="1" stopColor={K.nebulaBlue} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="k-sun" cx="0.42" cy="0.38" r="0.62">
      <stop offset="0" stopColor={K.sunCore} />
      <stop offset="0.45" stopColor={K.sunMid} />
      <stop offset="1" stopColor={K.sunEdge} />
    </radialGradient>
    <radialGradient id="k-ocean" cx="0.35" cy="0.32" r="0.75">
      <stop offset="0" stopColor={K.ocean0} />
      <stop offset="0.55" stopColor={K.ocean1} />
      <stop offset="1" stopColor={K.ocean2} />
    </radialGradient>
    <radialGradient id="k-atmo">
      <stop offset="0.78" stopColor="#7FE6FF" stopOpacity="0" />
      <stop offset="0.86" stopColor="#7FE6FF" stopOpacity="0.55" />
      <stop offset="1" stopColor="#7FE6FF" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="k-vig" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.6" stopColor={K.space0} stopOpacity="0" />
      <stop offset="1" stopColor={K.space0} stopOpacity="0.55" />
    </radialGradient>
    <filter id="k-soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="10" />
    </filter>
    <filter id="k-blur3" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3" />
    </filter>
  </defs>
);

/** Bintang deterministik. n buah, kelip dari f. */
export const Stars: React.FC<{ f: number; n?: number; drift?: number; seed?: number; opacity?: number; h?: number }> = ({
  f,
  n = 110,
  drift = 0,
  seed = 1,
  opacity = 1,
  h = H,
}) => (
  <g opacity={opacity}>
    {Array.from({ length: n }, (_, i) => {
      const x = ((hash(i * 3.1 + seed) * (W + 200) - drift * (0.3 + hash(i + seed * 7) * 0.7)) % (W + 200) + W + 200) % (W + 200) - 100;
      const y = hash(i * 7.7 + seed * 3) * h;
      const big = hash(i * 1.9 + seed) > 0.9;
      const r = big ? 3.2 + hash(i) * 2 : 1.2 + hash(i * 5.3) * 1.6;
      const tw = 0.55 + 0.45 * Math.sin(f * (0.06 + hash(i * 2.2) * 0.12) + i);
      return big ? (
        <g key={i} transform={`translate(${x} ${y}) scale(${0.8 + 0.3 * tw})`} opacity={tw}>
          <circle r={r * 3.5} fill="url(#k-glow-white)" opacity={0.6} />
          <path d={`M0 ${-r * 2.6} Q0 0 ${r * 2.6} 0 Q0 0 0 ${r * 2.6} Q0 0 ${-r * 2.6} 0 Q0 0 0 ${-r * 2.6}Z`} fill={K.star} />
        </g>
      ) : (
        <circle key={i} cx={x} cy={y} r={r} fill={K.star} opacity={tw} />
      );
    })}
  </g>
);

/** Debu cahaya melayang pelan ke atas. */
export const Dust: React.FC<{ f: number; n?: number; color?: string; opacity?: number }> = ({ f, n = 26, color = "#FFE9C2", opacity = 0.5 }) => (
  <g opacity={opacity}>
    {Array.from({ length: n }, (_, i) => {
      const sp = 0.4 + hash(i * 4.4) * 0.9;
      const x = hash(i * 9.1) * W + Math.sin(f * 0.02 + i) * 20;
      const y = ((hash(i * 2.7) * (H + 100) - f * sp) % (H + 100) + H + 100) % (H + 100) - 50;
      return <circle key={i} cx={x} cy={y} r={1.5 + hash(i) * 2.5} fill={color} opacity={0.4 + 0.6 * hash(i * 3.3)} />;
    })}
  </g>
);

/** Latar angkasa lengkap. glowAt = posisi cahaya hangat (mis. matahari) di latar. */
export const SpaceBg: React.FC<{ f: number; drift?: number; seed?: number; warm?: number; glowAt?: [number, number] }> = ({
  f,
  drift = 0,
  seed = 1,
  warm = 0,
  glowAt = [540, 900],
}) => (
  <g>
    <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="url(#k-space)" />
    <ellipse cx={180 + Math.sin(f * 0.01) * 30} cy={420} rx={620} ry={480} fill="url(#k-neb-blue)" />
    <ellipse cx={920} cy={1250 + Math.cos(f * 0.012) * 30} rx={640} ry={560} fill="url(#k-neb-pink)" />
    <ellipse cx={260} cy={1650} rx={560} ry={420} fill="url(#k-neb-mint)" />
    {warm > 0 && <circle cx={glowAt[0]} cy={glowAt[1]} r={900} fill="url(#k-glow-warm)" opacity={0.35 * warm} />}
    <Stars f={f} drift={drift} seed={seed} />
    <Dust f={f} />
  </g>
);

/** Vinyet lembut di atas semua (dipasang otomatis oleh Stage). */
export const Vignette: React.FC = () => <rect x={0} y={0} width={W} height={H} fill="url(#k-vig)" />;
