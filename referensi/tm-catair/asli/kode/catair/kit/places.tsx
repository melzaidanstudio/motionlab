/**
 * Potongan tempat yang dipakai ulang: langit bergradasi, rumah kampung, pagar tembok, tiang lampu,
 * pohon gumpal, jalan basah. Polanya: bidang besar = `Wash wa` pucat bergradasi + 1-3 kembang air,
 * benda = `Part` (cat + garis tinta), detail = `Ink` putus-putus.
 */
import React from "react";
import { Ink, Part, Wash, usePaint, type Pt } from "./paint";
import { HAND } from "./fonts";
import type { View } from "./Reel";

/** Langit: satu persegi bergradasi tiga warna, hanya seluas area terlihat. */
export const SkyWash: React.FC<{ v: View; top: string; mid: string; low: string; y0?: number; y1?: number; id: string }> = ({
  v,
  top,
  mid,
  low,
  y0 = 0,
  y1 = 1000,
  id,
}) => {
  const { sfx } = usePaint();
  const gid = `sky-${id}-${sfx}`;
  return (
    <g>
      <defs>
        <linearGradient id={gid} x1="0" y1={y0} x2="0" y2={y1} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={top} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
      </defs>
      <Wash k="wa">
        <rect x={v.x0 - 60} y={Math.min(y0, v.y0) - 60} width={v.x1 - v.x0 + 120} height={y1 - Math.min(y0, v.y0) + 60} fill={`url(#${gid})`} />
      </Wash>
    </g>
  );
};

/** Awan: sapuan basah mendatar. */
export const Cloud: React.FC<{ x: number; y: number; w: number; h: number; color: string; o?: number }> = ({ x, y, w, h, color, o = 0.8 }) => (
  <Wash k="wa" o={o}>
    <path
      d={`M ${x - w / 2} ${y + h * 0.3} C ${x - w * 0.35} ${y - h * 0.6} ${x - w * 0.05} ${y - h * 0.7} ${x + w * 0.1} ${y - h * 0.2} C ${x + w * 0.25} ${y - h * 0.8} ${x + w * 0.5} ${y - h * 0.3} ${x + w / 2} ${y + h * 0.3} C ${x + w * 0.2} ${y + h * 0.55} ${x - w * 0.2} ${y + h * 0.5} ${x - w / 2} ${y + h * 0.3} Z`}
      fill={color}
    />
  </Wash>
);

/** Rumah kampung: dinding, atap genteng, pintu, jendela (bisa menyala). gy = garis tanah. */
export const House: React.FC<{
  x: number;
  gy: number;
  w: number;
  h: number;
  wall: string;
  roof: string;
  trim?: string;
  lit?: number;
  door?: boolean;
  roofH?: number;
}> = ({ x, gy, w, h, wall, roof, trim = "#6B4B3A", lit = 0, door = true, roofH = 0.45 }) => {
  const top = gy - h;
  const rh = h * roofH;
  const win = (wx: number) => (
    <g key={wx}>
      <Part k="wb" thin>
        <rect x={wx} y={top + h * 0.3} width={w * 0.2} height={h * 0.28} fill={lit > 0 ? "#F7C766" : "#4E5C7E"} />
      </Part>
      {lit > 0 ? (
        <Wash k="ws" o={0.6 * lit} blend="screen">
          <circle cx={wx + w * 0.1} cy={top + h * 0.44} r={w * 0.28} fill="#FFC56A" />
        </Wash>
      ) : null}
      <Ink w={1.6} o={0.8} d={[`M ${wx + w * 0.1} ${top + h * 0.3} l 0 ${h * 0.28}`, `M ${wx} ${top + h * 0.44} l ${w * 0.2} 0`]} />
    </g>
  );
  return (
    <g>
      <Part k="wa">
        <rect x={x - w / 2} y={top} width={w} height={h} fill={wall} />
      </Part>
      <Part k="wb">
        <path d={`M ${x - w / 2 - 26} ${top + 6} L ${x - w * 0.32} ${top - rh} L ${x + w * 0.32} ${top - rh} L ${x + w / 2 + 26} ${top + 6} Z`} fill={roof} />
      </Part>
      <Ink w={1.4} o={0.5} d={[0.25, 0.5, 0.75].map((k) => `M ${x - w / 2 - 20 + k * 12} ${top + 4 - rh * k} L ${x + w / 2 + 20 - k * 12} ${top + 4 - rh * k}`)} dash="6 10" />
      {win(x - w * 0.38)}
      {door ? (
        <Part k="wb" thin>
          <rect x={x + w * 0.04} y={top + h * 0.34} width={w * 0.2} height={h * 0.66} fill={trim} />
        </Part>
      ) : (
        win(x + w * 0.08)
      )}
      {win(x + w * 0.3 - w * 0.1)}
    </g>
  );
};

/** Tembok pagar bata dicat dengan tutup di atas. */
export const Wall: React.FC<{ x0: number; x1: number; y0: number; y1: number; color: string; cap?: string }> = ({ x0, x1, y0, y1, color, cap = "#B9A98E" }) => (
  <g>
    <Part k="wa">
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={color} />
    </Part>
    <Part k="wb" thin>
      <rect x={x0 - 6} y={y0 - 14} width={x1 - x0 + 12} height={18} fill={cap} />
    </Part>
    <Ink
      w={1.3}
      o={0.4}
      dash="18 12"
      d={Array.from({ length: Math.floor((y1 - y0) / 36) }, (_, i) => `M ${x0 + 8} ${y0 + 30 + i * 36} L ${x1 - 8} ${y0 + 30 + i * 36}`)}
    />
  </g>
);

/** Tiang lampu jalan. on 0..1 menyalakan cahaya hangat yang mekar (screen). */
export const LampPost: React.FC<{ x: number; gy: number; h: number; on: number }> = ({ x, gy, h, on }) => (
  <g>
    <Part k="wb">
      <path d={`M ${x - 7} ${gy} L ${x - 5} ${gy - h} L ${x + 5} ${gy - h} L ${x + 7} ${gy} Z`} fill="#4A4F62" />
    </Part>
    <Part k="wb" thin>
      <path d={`M ${x} ${gy - h} Q ${x + 10} ${gy - h - 40} ${x + 60} ${gy - h - 40} L ${x + 64} ${gy - h - 30} Q ${x + 18} ${gy - h - 28} ${x + 8} ${gy - h} Z`} fill="#4A4F62" />
      <path d={`M ${x + 40} ${gy - h - 32} L ${x + 84} ${gy - h - 32} L ${x + 74} ${gy - h - 14} L ${x + 50} ${gy - h - 14} Z`} fill={on > 0.1 ? "#FCE6A2" : "#9EA6B8"} />
    </Part>
    {on > 0 ? (
      <Wash k="ws" o={on} blend="screen">
        <defs>
          <radialGradient id={`lamp-${Math.round(x)}-${Math.round(gy)}`}>
            <stop offset="0" stopColor="#FFD98A" stopOpacity="0.9" />
            <stop offset="0.35" stopColor="#F5B860" stopOpacity="0.45" />
            <stop offset="1" stopColor="#F5B860" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={x + 62} cy={gy - h - 10} r={190} fill={`url(#lamp-${Math.round(x)}-${Math.round(gy)})`} />
        <path d={`M ${x + 46} ${gy - h - 14} L ${x + 78} ${gy - h - 14} L ${x + 240} ${gy} L ${x - 120} ${gy} Z`} fill="#F7C978" opacity={0.25} />
      </Wash>
    ) : null}
  </g>
);

/** Pohon gumpal satu bentuk dengan batang. */
export const Tree: React.FC<{ x: number; gy: number; r: number; color: string; trunk?: string }> = ({ x, gy, r, color, trunk = "#6E5442" }) => (
  <g>
    <Part k="wb">
      <path d={`M ${x - r * 0.08} ${gy} L ${x - r * 0.05} ${gy - r * 1.4} L ${x + r * 0.06} ${gy - r * 1.4} L ${x + r * 0.1} ${gy} Z`} fill={trunk} />
    </Part>
    <Part k="wa">
      <path
        d={`M ${x - r} ${gy - r * 1.5} C ${x - r * 1.2} ${gy - r * 2.3} ${x - r * 0.4} ${gy - r * 2.9} ${x + r * 0.1} ${gy - r * 2.6} C ${x + r * 0.9} ${gy - r * 2.8} ${x + r * 1.3} ${gy - r * 2.0} ${x + r} ${gy - r * 1.5} C ${x + r * 0.7} ${gy - r * 1.05} ${x - r * 0.6} ${gy - r * 1.0} ${x - r} ${gy - r * 1.5} Z`}
        fill={color}
      />
    </Part>
  </g>
);

/** Papan nama bertulisan tangan. */
export const Sign: React.FC<{ c: Pt; w: number; h: number; text: string; bg?: string; ink?: string; size?: number }> = ({
  c,
  w,
  h,
  text,
  bg = "#F2E9D2",
  ink = "#2F5E5A",
  size = 44,
}) => {
  const { sfx } = usePaint();
  return (
    <g>
      <Part k="wb" thin>
        <rect x={c.x - w / 2} y={c.y - h / 2} width={w} height={h} rx={6} fill={bg} />
      </Part>
      <g filter={`url(#ik-${sfx})`}>
        <text x={c.x} y={c.y + size * 0.33} textAnchor="middle" fontFamily={HAND} fontSize={size} fill={ink}>
          {text}
        </text>
      </g>
    </g>
  );
};

/** Jalan aspal basah: bidang gelap kebiruan + sapuan kertas mengilap mendatar. */
export const WetRoad: React.FC<{ x0: number; x1: number; y0: number; y1: number; color: string; sheen?: string }> = ({
  x0,
  x1,
  y0,
  y1,
  color,
  sheen = "#E8EEF8",
}) => (
  <g>
    <Wash k="wa">
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={color} />
    </Wash>
    <Wash k="ws" o={0.35}>
      {[0.2, 0.45, 0.7].map((k, i) => (
        <path
          key={i}
          d={`M ${x0 + (x1 - x0) * (0.1 + i * 0.25)} ${y0 + (y1 - y0) * k} c ${(x1 - x0) * 0.12} -8 ${(x1 - x0) * 0.25} -4 ${(x1 - x0) * 0.32} 4 c -${(x1 - x0) * 0.1} 8 -${(x1 - x0) * 0.22} 6 -${(x1 - x0) * 0.32} -4 Z`}
          fill={sheen}
        />
      ))}
    </Wash>
  </g>
);
