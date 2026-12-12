/**
 * Latar sederhana: warna rata + sedikit detail. Gaya ini TIDAK membangun ruangan rumit — cukup dinding,
 * lantai, satu jendela/lampu, atau langit malam dengan bintang. Latar polos berwarna juga sah (sorot tokoh).
 */
import React from "react";
import { C, H, W } from "./palette";
import { Moon, Star } from "./props";
import { hash } from "./util";

/** Ruang dalam: dinding + garis lis + lantai papan. `floorY` = garis lantai. `night` = jendela gelap berbintang. */
export const Room: React.FC<{ f: number; floorY?: number; wall?: string; night?: boolean; lamp?: boolean; window?: number }> = ({
  f,
  floorY = 1300,
  wall = C.wall,
  night = true,
  lamp = true,
  window: winX = 820,
}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={floorY + 200} fill={wall} />
    {Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M${i * 140 - 40},${-200} L${i * 140 - 40},${floorY - 70}`} stroke={C.wallDark} strokeWidth={6} />
    ))}
    <rect x={-200} y={floorY - 70} width={W + 400} height={70} fill={C.wallDark} stroke={C.ink} strokeWidth={5} />
    <rect x={-200} y={floorY} width={W + 400} height={H - floorY + 200} fill={C.floor} stroke={C.ink} strokeWidth={6} />
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} d={`M-200,${floorY + 60 + i * 90} L${W + 200},${floorY + 60 + i * 90}`} stroke={C.woodDark} strokeWidth={4} opacity={0.5} />
    ))}
    {winX > -1000 ? (
      <g transform={`translate(${winX} ${floorY - 620})`}>
        <rect x={-120} y={-170} width={240} height={300} rx={8} fill={night ? C.night : "#BFE3EF"} stroke={C.ink} strokeWidth={7} />
        {night ? (
          <g>
            <Moon x={50} y={-90} s={0.55} />
            <Star x={-60} y={-110} s={0.6} tw={0.5 + 0.5 * Math.sin(f * 0.2)} />
            <Star x={-30} y={20} s={0.45} tw={0.5 + 0.5 * Math.sin(f * 0.25 + 2)} />
          </g>
        ) : null}
        <path d="M0,-170 L0,130 M-120,-20 L120,-20" stroke={C.ink} strokeWidth={7} />
        <rect x={-140} y={130} width={280} height={22} fill={C.wood} stroke={C.ink} strokeWidth={5} />
      </g>
    ) : null}
    {lamp ? (
      <g transform={`translate(300 ${-200}) rotate(${Math.sin(f * 0.06) * 3})`}>
        <path d="M0,0 L0,780" stroke={C.ink} strokeWidth={5} />
        <path d="M-70,840 Q0,760 70,840 Z" fill={C.green} stroke={C.ink} strokeWidth={6} />
        <circle cx={0} cy={846} r={18} fill={C.lamp} stroke={C.ink} strokeWidth={4} />
        <path d={`M-70,846 L-220,${floorY + 200} L220,${floorY + 200} L70,846 Z`} fill={C.lamp} opacity={0.18} />
      </g>
    ) : null}
  </g>
);

/** Langit malam penuh + bintang berkedip + tanah gelap di `groundY`. */
export const NightSky: React.FC<{ f: number; groundY?: number; moon?: { x: number; y: number } }> = ({ f, groundY = 1400, moon = { x: 820, y: 760 } }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.night} />
    {Array.from({ length: 26 }, (_, i) => (
      <Star key={i} x={hash(i * 2.3) * W} y={300 + hash(i * 5.1) * (groundY - 500)} s={0.35 + hash(i) * 0.4} tw={0.5 + 0.5 * Math.sin(f * 0.15 + i)} color={C.lamp} />
    ))}
    <Moon x={moon.x} y={moon.y} s={1.2} />
    <rect x={-200} y={groundY} width={W + 400} height={H - groundY + 200} fill="#4E5A4A" stroke={C.ink} strokeWidth={6} />
  </g>
);

/** Latar sorot polos: satu warna + lingkaran cahaya di belakang tokoh (untuk punch-in lucu). */
export const Spot: React.FC<{ color?: string; x?: number; y?: number; r?: number; ring?: string }> = ({ color = C.blue, x = 540, y = 1050, r = 430, ring = C.yellow }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={color} />
    {Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const b = a + Math.PI / 16;
      return <path key={i} d={`M${x},${y} L${x + Math.cos(a) * 2000},${y + Math.sin(a) * 2000} L${x + Math.cos(b) * 2000},${y + Math.sin(b) * 2000} Z`} fill={C.white} opacity={0.08} />;
    })}
    <circle cx={x} cy={y} r={r} fill={ring} stroke={C.ink} strokeWidth={8} />
  </g>
);

/** Lantai/daratan luar ruangan rata dengan rumput kecil. */
export const Ground: React.FC<{ y: number; color?: string; sky?: string }> = ({ y, color = C.hill, sky = "#BFE3EF" }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={y + 200} fill={sky} />
    <rect x={-200} y={y} width={W + 400} height={H - y + 200} fill={color} stroke={C.ink} strokeWidth={6} />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M${hash(i * 4.4) * W},${y + 40 + hash(i * 1.7) * 300} l8,-16 l8,16`} fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
    ))}
  </g>
);
