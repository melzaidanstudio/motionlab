/**
 * Stage: panggung acara kuis yang digambar dengan kode.
 * Lapisan: latar biru bergradasi, dinding LED melengkung (titik-titik bercahaya), lampu sorot lembut yang menyapu,
 * lantai panggung mengilap dengan cincin LED, dan penonton siluet di depan yang ikut bersorak.
 * `mood` mengatur pola LED: idle (gelombang pelan), tense (berdenyut tiap detik, makin merah),
 * correct (cincin emas memancar dari titik `burstAt`), party (kejar-kejaran warna-warni).
 */
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { C, H, W } from "./tokens";

export type Mood = "idle" | "tense" | "correct" | "party";

type Props = {
  frame: number;
  mood: Mood;
  /** Frame sejak mood dimulai (dipakai untuk denyut dan cincin). */
  moodT: number;
  /** Untuk mood tense: 0..1 waktu yang sudah habis. */
  urgency?: number;
  /** Titik pusat semburan emas (px kanvas). */
  burstAt?: { x: number; y: number };
  /** 0..1 penonton bersorak (tangan naik). */
  cheer?: number;
};

const ROWS = 22;
const COLS = 26;

/** Posisi titik LED di dinding melengkung (silinder dilihat dari dalam). */
const ledPos = (r: number, c: number) => {
  const u = (c / (COLS - 1)) * 2 - 1; // -1..1
  const v = r / (ROWS - 1); // 0..1
  // lebar kolom membesar di tepi (dinding melengkung mendekat ke kamera)
  const x = 540 + Math.sin(u * 1.25) / Math.sin(1.25) * 600;
  const sag = (1 - Math.cos(u * 1.25)) / (1 - Math.cos(1.25));
  const y = 70 + v * 1330 + sag * (v - 0.55) * 160;
  const size = 7.5 + sag * 5;
  return { x, y, size };
};

const hexToRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
};

export const Stage: React.FC<Props> = ({ frame, mood, moodT, urgency = 0, burstAt = { x: 540, y: 1200 }, cheer = 0 }) => {
  const dots: React.ReactNode[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const { x, y, size } = ledPos(r, c);
      let color: string = C.ledA;
      let a = 0.1;
      if (mood === "idle") {
        const w = Math.sin(c * 0.45 + r * 0.3 - frame * 0.12);
        a = 0.12 + Math.max(0, w) * 0.42;
        color = w > 0.55 ? C.ledC : (c + r) % 2 ? C.ledA : C.ledB;
      } else if (mood === "tense") {
        const beat = (moodT % 30) / 30; // denyut tiap detik
        const pulse = Math.exp(-beat * 5);
        const ring = Math.abs(Math.hypot(x - 540, y - 900) / 900 - beat);
        a = 0.1 + pulse * 0.22 + Math.max(0, 0.2 - ring) * 2.0;
        color = mix(C.ledA, C.wrong, Math.min(1, urgency * 1.3));
      } else if (mood === "correct") {
        const d = Math.hypot(x - burstAt.x, y - burstAt.y);
        const front = moodT * 34;
        const k = Math.max(0, 1 - Math.abs(d - front) / 160);
        const trail = d < front ? 0.24 * Math.exp(-(front - d) / 500) : 0;
        a = 0.1 + k * 0.85 + trail;
        color = k > 0.3 ? C.goldLight : C.gold;
      } else {
        const lane = (c * 3 + r * 2 + Math.floor(frame / 3)) % 9;
        a = lane < 3 ? 0.55 : 0.12;
        color = [C.ledA, C.ledB, C.ledC][(c + Math.floor(frame / 9)) % 3];
      }
      // sedikit acak supaya terasa layar LED nyata
      a *= 0.85 + random(`led-${r}-${c}`) * 0.3;
      dots.push(<circle key={`${r}-${c}`} cx={x} cy={y} r={size} fill={color} opacity={Math.min(1, a)} />);
    }
  }

  const beams = [
    { x: 120, base: 18, speed: 0.021, ph: 0 },
    { x: 400, base: 6, speed: 0.017, ph: 1.7 },
    { x: 680, base: -6, speed: 0.019, ph: 3.1 },
    { x: 960, base: -18, speed: 0.023, ph: 4.4 },
  ];
  const beamBoost = mood === "correct" ? 0.12 * Math.max(0, 1 - moodT / 30) : 0;

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% 45%, ${C.stageGlow} 0%, ${C.stageMid} 38%, ${C.stageTop} 100%)` }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="kuis-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
          <filter id="kuis-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <linearGradient id="kuis-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="kuis-floor" cx="0.5" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#2B3BC4" />
            <stop offset="0.6" stopColor={C.floor} />
            <stop offset="1" stopColor="#05071F" />
          </radialGradient>
          <linearGradient id="kuis-wallshade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#05071F" stopOpacity="0.55" />
            <stop offset="0.25" stopColor="#05071F" stopOpacity="0" />
            <stop offset="0.75" stopColor="#05071F" stopOpacity="0" />
            <stop offset="1" stopColor="#05071F" stopOpacity="0.55" />
          </linearGradient>
        </defs>

        {/* dinding LED: bezel lengkung lalu titik-titik */}
        <path d="M -20 40 Q 540 -10 1100 40 L 1100 1470 Q 540 1400 -20 1470 Z" fill="#0A0F45" opacity={0.55} />
        <g filter="url(#kuis-glow)">{dots}</g>
        <g>{dots}</g>
        <rect x={0} y={0} width={W} height={1500} fill="url(#kuis-wallshade)" />
        <path d="M -20 40 Q 540 -10 1100 40" stroke={C.floorRing} strokeWidth={6} fill="none" opacity={0.5} />

        {/* lantai panggung */}
        <path d="M -40 1500 Q 540 1440 1120 1500 L 1120 1920 L -40 1920 Z" fill="url(#kuis-floor)" />
        {[0, 1, 2].map((i) => {
          const glow = mood === "party" ? 0.6 + 0.4 * Math.sin(frame * 0.3 + i) : 0.35 + 0.15 * Math.sin(frame * 0.08 + i * 1.3);
          return (
            <ellipse key={i} cx={540} cy={1640 + i * 8} rx={330 + i * 120} ry={70 + i * 34} fill="none"
              stroke={mood === "correct" && moodT < 40 ? C.gold : C.floorRing} strokeWidth={5 - i} opacity={glow * (1 - i * 0.22)} />
          );
        })}
        <ellipse cx={540} cy={1650} rx={260} ry={60} fill="#FFFFFF" opacity={0.07} filter="url(#kuis-blur)" />

        {/* lampu sorot: kerucut lembut yang menyapu pelan */}
        <g style={{ mixBlendMode: "screen" }} filter="url(#kuis-blur)">
          {beams.map((b, i) => {
            const ang = b.base + Math.sin(frame * b.speed + b.ph) * 9;
            return (
              <g key={i} transform={`rotate(${ang} ${b.x} -40)`}>
                <path d={`M ${b.x - 26} -40 L ${b.x + 26} -40 L ${b.x + 190} 1650 L ${b.x - 190} 1650 Z`} fill="url(#kuis-beam)" opacity={0.15 + beamBoost} />
              </g>
            );
          })}
        </g>
        {beams.map((b, i) => (
          <g key={`lamp${i}`}>
            <ellipse cx={b.x} cy={-6} rx={46} ry={22} fill="#FFFFFF" opacity={0.9} filter="url(#kuis-glow)" />
          </g>
        ))}
      </svg>
      <Crowd frame={frame} cheer={cheer} />
    </AbsoluteFill>
  );
};

/** Penonton siluet di bawah layar. Selalu bergoyang; `cheer` 0..1 mengangkat tangan dan melompat. */
export const Crowd: React.FC<{ frame: number; cheer: number }> = ({ frame, cheer }) => {
  const people = Array.from({ length: 9 }, (_, i) => {
    const x = 40 + i * 125 + (random(`cx${i}`) - 0.5) * 40;
    const s = 1.05 + random(`cs${i}`) * 0.35;
    const ph = random(`cp${i}`) * 6.28;
    const bob = Math.sin(frame * 0.12 + ph) * 5 - cheer * Math.abs(Math.sin(frame * 0.35 + ph)) * 28;
    return { x, s, ph, bob };
  });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {people.map((p, i) => {
        const y = 1790 + p.bob;
        const armUp = cheer * (0.75 + 0.25 * Math.sin(frame * 0.4 + p.ph));
        const armL = `M ${p.x - 52 * p.s} ${y + 40} L ${p.x - (58 + armUp * 20) * p.s} ${y + 40 - armUp * 150 * p.s}`;
        const armR = `M ${p.x + 52 * p.s} ${y + 40} L ${p.x + (58 + armUp * 20) * p.s} ${y + 40 - armUp * 150 * p.s}`;
        return (
          <g key={i} fill="#04061C" stroke="#04061C">
            {armUp > 0.05 && (
              <>
                <path d={armL} strokeWidth={22 * p.s} strokeLinecap="round" fill="none" />
                <path d={armR} strokeWidth={22 * p.s} strokeLinecap="round" fill="none" />
              </>
            )}
            <circle cx={p.x} cy={y - 30 * p.s} r={44 * p.s} />
            <path d={`M ${p.x - 30 * p.s} ${y - 62 * p.s} A ${44 * p.s} ${44 * p.s} 0 0 1 ${p.x + 30 * p.s} ${y - 62 * p.s}`} stroke={C.ledA} strokeWidth={4} fill="none" opacity={0.55} />
            <rect x={p.x - 70 * p.s} y={y + 20 * p.s} width={140 * p.s} height={200} rx={60 * p.s} />
          </g>
        );
      })}
    </svg>
  );
};
