/**
 * KnitBag: foto produk digambar dengan SVG. Badan diisi pola tusuk rajut "V" bertumpuk,
 * pinggiran rib, tali rajut bertitik. Ganti `shape` untuk produk lain; untuk merek non-rajut,
 * buat komponen gambar produk sendiri dengan props yang sama (color, size).
 */
import React from "react";
import { YARN, type YarnKey } from "./tokens";

export type BagShape = "sabit" | "tote" | "ember" | "dompet" | "bulat";

type Props = { shape: BagShape; color: YarnKey; size?: number; id: string; tilt?: number };

export const KnitBag: React.FC<Props> = ({ shape, color, size = 140, id, tilt = 0 }) => {
  const c = YARN[color];
  const pid = `knit-${id}`;
  const rid = `rib-${id}`;
  const body = (() => {
    switch (shape) {
      case "sabit":
        return "M22,92 L178,92 A78,78 0 0 1 22,92 Z";
      case "tote":
        return "M42,74 L158,74 L166,176 Q166,184 158,184 L42,184 Q34,184 34,176 Z";
      case "ember":
        return "M50,70 L150,70 L162,174 Q100,192 38,174 Z";
      case "dompet":
        return "M34,96 L166,96 Q176,96 176,106 L176,164 Q176,176 164,176 L36,176 Q24,176 24,164 L24,106 Q24,96 34,96 Z";
      case "bulat":
        return "M100,62 A62,62 0 1 1 99.9,62 Z";
    }
  })();
  const handle = (() => {
    switch (shape) {
      case "sabit":
        return "M52,92 C52,14 148,14 148,92";
      case "tote":
        return "M66,76 C66,26 96,26 96,76 M104,76 C104,26 134,26 134,76";
      case "ember":
        return "M58,72 C40,10 160,10 142,72";
      case "dompet":
        return "M60,96 C60,70 140,70 140,96";
      case "bulat":
        return "M48,110 C30,20 170,20 152,110";
    }
  })();
  const band = (() => {
    switch (shape) {
      case "sabit":
        return { x: 22, y: 88, w: 156, h: 14 };
      case "tote":
        return { x: 41, y: 72, w: 118, h: 16 };
      case "ember":
        return { x: 49, y: 68, w: 102, h: 16 };
      case "dompet":
        return { x: 24, y: 96, w: 152, h: 30 };
      case "bulat":
        return null;
    }
  })();
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ display: "block", transform: `rotate(${tilt}deg)`, overflow: "visible" }}>
      <defs>
        <pattern id={pid} width="12" height="11" patternUnits="userSpaceOnUse">
          <rect width="12" height="11" fill={c.body} />
          <path d="M0.5,0.5 L6,9.5" stroke={c.light} strokeWidth="3.2" strokeLinecap="round" opacity="0.75" />
          <path d="M11.5,0.5 L6,9.5" stroke={c.dark} strokeWidth="3.2" strokeLinecap="round" opacity="0.55" />
        </pattern>
        <pattern id={rid} width="7" height="20" patternUnits="userSpaceOnUse">
          <rect width="7" height="20" fill={c.dark} />
          <rect x="1" width="4" height="20" rx="2" fill={c.body} />
        </pattern>
        <radialGradient id={`shade-${id}`} cx="35%" cy="30%" r="85%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="60%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="190" rx="70" ry="7" fill="#000" opacity="0.12" />
      <path d={handle} fill="none" stroke={c.dark} strokeWidth="13" strokeLinecap="round" />
      <path d={handle} fill="none" stroke={c.body} strokeWidth="9" strokeLinecap="round" strokeDasharray="5 4" />
      <path d={body} fill={`url(#${pid})`} stroke={c.dark} strokeWidth="2.5" strokeLinejoin="round" />
      <path d={body} fill={`url(#shade-${id})`} />
      {band ? <rect x={band.x} y={band.y} width={band.w} height={band.h} rx="5" fill={`url(#${rid})`} /> : null}
      {shape === "dompet" ? <circle cx="100" cy="128" r="9" fill="#f7efe1" stroke={c.dark} strokeWidth="3" /> : null}
      {shape === "sabit" ? (
        <g>
          <circle cx="100" cy="128" r="10" fill="#f7efe1" stroke={c.dark} strokeWidth="2.5" />
          <circle cx="100" cy="128" r="3.5" fill={c.dark} />
        </g>
      ) : null}
      {shape === "ember" ? (
        <g>
          <path d="M62,78 Q100,92 138,78" fill="none" stroke="#f7efe1" strokeWidth="4" strokeDasharray="3 5" />
          <circle cx="140" cy="94" r="8" fill="#f7efe1" stroke={c.dark} strokeWidth="2.5" />
        </g>
      ) : null}
      {shape === "bulat" ? <circle cx="100" cy="124" r="22" fill="none" stroke={c.dark} strokeWidth="3" strokeDasharray="4 4" /> : null}
    </svg>
  );
};
