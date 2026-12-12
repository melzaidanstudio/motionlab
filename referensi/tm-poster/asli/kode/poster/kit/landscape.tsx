/**
 * Alam: gunung api, bara, batu siluet depan, punggung bukit berlapis, kabut, laut berpantulan.
 * Semua siluet gelap dengan tepi cahaya tipis dari arah benda langit (warna rim).
 * Api/lava harus TERANG dan jelas (lava oranye + glow + asap bergerak); jangan hanya titik merah kecil.
 */
import React from "react";
import { H, W, hash } from "./palette";

/** Gunung api: puncak bergerigi, lava di kawah + mengalir di lereng, asap membubung. horizon = y kaki gunung. */
export const Volcano: React.FC<{ f: number; x: number; w: number; h: number; seed: number; fill: string; horizon: number }> = ({ f, x, w, h, seed, fill, horizon: PH }) => {
  const glowPulse = 0.8 + 0.2 * Math.sin(f * 0.21);
  const jag = Array.from({ length: 7 }, (_, i) => {
    const t = i / 6;
    return `${(x - w * 0.14 + t * w * 0.28).toFixed(1)},${(PH - h + (i % 2 ? 10 : 0) + hash(seed + i) * 14).toFixed(1)}`;
  }).join(" ");
  return (
    <g>
      <polygon points={`${x - w},${PH + 10} ${jag} ${x + w},${PH + 10}`} fill={fill} />
      <ellipse cx={x} cy={PH - h + 6} rx={w * 0.16} ry={10} fill="#FF7A3A" opacity={0.95 * glowPulse} filter="url(#b2)" />
      <circle cx={x} cy={PH - h} r={w * 0.5} fill="url(#lavaGlow)" opacity={0.7 * glowPulse} />
      {[-0.35, 0.1, 0.42].map((d, i) => (
        <path
          key={i}
          d={`M${x + d * w * 0.2},${PH - h + 8} Q${x + d * w * 0.6},${PH - h * 0.5} ${x + d * w * 0.9},${PH}`}
          stroke="#FF8A40"
          strokeWidth={4 + i}
          fill="none"
          opacity={0.75 * glowPulse}
          filter="url(#b2)"
        />
      ))}
      {Array.from({ length: 7 }, (_, i) => {
        const ph = (f * 0.008 + i / 7) % 1;
        return <circle key={i} cx={x + Math.sin(i * 2 + f * 0.01) * 30 + ph * 120} cy={PH - h - 30 - ph * 420} r={40 + ph * 120} fill="#3A1A30" opacity={0.55 * (1 - ph)} filter="url(#b18)" />;
      })}
    </g>
  );
};

/** Bara api naik dari bawah layar. */
export const Embers: React.FC<{ f: number; n?: number; color?: string }> = ({ f, n = 40, color = "#FFB070" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const ph = (f * (0.004 + hash(i) * 0.006) + hash(i * 3.3)) % 1;
      return <circle key={i} cx={hash(i * 7.7) * W + Math.sin(f * 0.05 + i) * 20} cy={H - ph * H * 1.1} r={1.5 + hash(i * 2.9) * 3} fill={color} opacity={0.8 * Math.sin(ph * Math.PI)} />;
    })}
  </g>
);

/** Batu siluet di kiri dan kanan bawah (bingkai depan), dengan tepi cahaya. */
export const ForeRocks: React.FC<{ rim?: string; fill?: string }> = ({ rim = "#FF9A60", fill = "#0E040C" }) => (
  <g>
    <path d={`M-100,${H} L-100,1640 Q60,1580 160,1650 Q260,1700 330,1760 Q380,1820 420,${H} Z`} fill={fill} />
    <path d={`M${W + 100},${H} L${W + 100},1600 Q980,1560 900,1640 Q820,1720 760,1800 L720,${H} Z`} fill={fill} />
    <path d={`M-100,1640 Q60,1580 160,1650`} stroke={rim} strokeWidth={3} fill="none" opacity={0.5} />
    <path d={`M${W + 100},1600 Q980,1560 900,1640`} stroke={rim} strokeWidth={3} fill="none" opacity={0.5} />
  </g>
);

/** Punggung bukit siluet melintang layar. y = garis rata-rata, amp = tinggi gelombang, rim = tepi cahaya. */
export const Ridge: React.FC<{ y: number; amp: number; seed: number; fill: string; rim?: string; bumps?: number }> = ({ y, amp, seed, fill, rim, bumps = 7 }) => {
  const pts = Array.from({ length: 41 }, (_, i) => {
    const x = -120 + i * ((W + 240) / 40);
    const v = Math.sin(i * (bumps / 40) * Math.PI + seed) * 0.6 + (hash(seed * 7 + i) - 0.5) * 0.25 + Math.sin(i * 0.9 + seed * 3) * 0.2;
    return `${x.toFixed(1)},${(y - v * amp).toFixed(1)}`;
  });
  const top = `M${pts.join(" L")}`;
  return (
    <g>
      <path d={`${top} L${W + 120},${H + 100} L-120,${H + 100} Z`} fill={fill} />
      {rim && <path d={top} stroke={rim} strokeWidth={3} fill="none" opacity={0.55} />}
    </g>
  );
};

/** Pita kabut melayang (kedalaman). */
export const Mist: React.FC<{ f: number; y: number; h?: number; o?: number; speed?: number }> = ({ f, y, h = 220, o = 0.7, speed = 0.4 }) => (
  <g opacity={o}>
    <rect x={-200 + ((f * speed) % 200)} y={y - h / 2} width={W + 400} height={h} fill="url(#mist)" filter="url(#b18)" />
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={((hash(i * 5.1) * 1400 + f * speed * (1 + i * 0.4)) % 1700) - 300} cy={y + (i - 1) * h * 0.2} rx={360} ry={h * 0.18} fill="#FFE2D0" opacity={0.25} filter="url(#b18)" />
    ))}
  </g>
);

/** Laut dengan pantulan benda langit (kolom garis) dan ombak bergulir ke kamera. top = cakrawala. */
export const Sea: React.FC<{ f: number; top: number; reflW: number; reflX?: number; fill: string; swell?: number; color?: string }> = ({
  f,
  top: PH,
  reflW,
  reflX = 540,
  fill,
  swell = 0.4,
  color = "#FFD9B8",
}) => (
  <g>
    <rect x={-100} y={PH} width={W + 200} height={H - PH + 100} fill={fill} />
    {Array.from({ length: 22 }, (_, i) => {
      const y = PH + 6 + Math.pow(i / 22, 1.3) * (H - PH);
      const wv = reflW * (1 - i * 0.025) * (0.5 + 0.5 * hash(i * 3 + Math.floor(f / 3)));
      return <rect key={i} x={reflX - wv / 2 + Math.sin(f * 0.18 + i) * 18} y={y} width={wv} height={3 + i * 0.5} fill={color} opacity={0.55 - i * 0.02} />;
    })}
    {Array.from({ length: 7 }, (_, i) => {
      const ph = ((f * 1.1 + i * 14) % 98) / 98;
      const y = PH + Math.pow(ph, 1.5) * (H - PH + 40);
      const o = Math.sin(ph * Math.PI);
      return <rect key={i} x={-100} y={y} width={W + 200} height={3 + 10 * ph} fill="#FFC9A8" opacity={o * swell} filter="url(#b2)" style={{ mixBlendMode: "screen" }} />;
    })}
  </g>
);
