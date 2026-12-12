// Lembar cetak biru + kamera. Semua gambar hidup di koordinat "dunia" (lembar); kamera menggeser dan
// memperbesar lembar di bawah layar. Tekstur serat kertas ikut kamera, jadi tidak "melayang".
import React from "react";
import { Easing, interpolate } from "remotion";
import { C, MONO } from "./palette";
import { HatchDefs } from "./draw";

export type Cam = { x: number; y: number; s: number };
export type CamKey = Cam & { f: number };

/** Kamera dari daftar kunci {f, x, y, s}: bergerak ber-easing di antara kunci, plus napas kecil supaya tidak mati. */
export const camAt = (frame: number, keys: CamKey[], drift = 1): Cam => {
  let i = 0;
  while (i < keys.length - 2 && frame >= keys[i + 1].f) i++;
  const a = keys[i];
  const b = keys[i + 1] ?? a;
  const t = b.f === a.f ? 1 : interpolate(frame, [a.f, b.f], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const s = Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * t);
  return {
    x: a.x + (b.x - a.x) * t + Math.sin(frame * 0.021) * 5 * drift,
    y: a.y + (b.y - a.y) * t + Math.cos(frame * 0.017) * 4 * drift,
    s,
  };
};

export type SheetSpec = { x: number; y: number; w: number; h: number };

type SheetProps = {
  cam: Cam;
  sheet: SheetSpec;
  /** Ukuran layar. */
  vw: number;
  vh: number;
  /** Titik layar tempat pusat kamera jatuh (subjek di bawah kotak catatan). */
  focus?: [number, number];
  /** Garis lipatan: x vertikal dan y horizontal, koordinat dunia. */
  creases?: { x?: number[]; y?: number[] };
  zones?: boolean;
  children?: React.ReactNode;
  overlay?: React.ReactNode;
};

/** Lembar: meja gelap, kertas biru berserat, kisi halus, bingkai dobel dengan huruf zona, lipatan, vinyet. */
export const Sheet: React.FC<SheetProps> = ({ cam, sheet, vw, vh, focus = [vw / 2, vh / 2], creases = {}, zones = true, children, overlay }) => {
  const tx = focus[0] - cam.x * cam.s;
  const ty = focus[1] - cam.y * cam.s;
  // area layar dalam koordinat dunia (untuk tekstur, supaya filter tidak sebesar seluruh lembar)
  const vx = -tx / cam.s;
  const vy = -ty / cam.s;
  const vW = vw / cam.s;
  const vH = vh / cam.s;
  const { x, y, w, h } = sheet;
  const m = 46; // margin bingkai
  const gridMinor: string[] = [];
  for (let gx = x + 50; gx < x + w; gx += 50) gridMinor.push(`M${gx} ${y}V${y + h}`);
  for (let gy = y + 50; gy < y + h; gy += 50) gridMinor.push(`M${x} ${gy}H${x + w}`);
  const nz = 6;
  const letters = "ABCDEFGH";
  return (
    <svg width={vw} height={vh} viewBox={`0 0 ${vw} ${vh}`} style={{ position: "absolute", inset: 0 }}>
      <HatchDefs />
      <defs>
        <linearGradient id="bp-paper" gradientUnits="userSpaceOnUse" x1={x} y1={y} x2={x + w} y2={y + h}>
          <stop offset="0" stopColor={C.paperEdge} />
          <stop offset="0.35" stopColor={C.paper} />
          <stop offset="0.7" stopColor="#11487D" />
          <stop offset="1" stopColor={C.paperEdge} />
        </linearGradient>
        <radialGradient id="bp-vig" cx="50%" cy="48%" r="75%">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#020A16" stopOpacity={0.55} />
        </radialGradient>
        <filter id="bp-grain" filterUnits="userSpaceOnUse" x={vx} y={vy} width={vW} height={vH}>
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.0045" numOctaves={3} seed={9} result="m" />
          <feColorMatrix in="m" type="matrix" values="0 0 0 0 0.8  0 0 0 0 0.9  0 0 0 0 1  2.2 0 0 0 -1.05" result="mot" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.09" numOctaves={2} seed={4} result="f" />
          <feColorMatrix in="f" type="matrix" values="0 0 0 0 0.85  0 0 0 0 0.93  0 0 0 0 1  3 0 0 0 -1.75" result="fib" />
          <feMerge>
            <feMergeNode in="mot" />
            <feMergeNode in="fib" />
          </feMerge>
        </filter>
        <clipPath id="bp-sheetclip">
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
        <linearGradient id="bp-crease-v" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity={0} />
          <stop offset="0.45" stopColor="#021022" stopOpacity={0.38} />
          <stop offset="0.55" stopColor="#CFE6FF" stopOpacity={0.16} />
          <stop offset="1" stopColor="#CFE6FF" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="bp-crease-h" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0} />
          <stop offset="0.45" stopColor="#021022" stopOpacity={0.38} />
          <stop offset="0.55" stopColor="#CFE6FF" stopOpacity={0.16} />
          <stop offset="1" stopColor="#CFE6FF" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width={vw} height={vh} fill={C.table} />
      <g transform={`translate(${tx} ${ty}) scale(${cam.s})`}>
        <rect x={x + 18} y={y + 26} width={w} height={h} fill="#000" opacity={0.45} />
        <rect x={x} y={y} width={w} height={h} fill="url(#bp-paper)" />
        <g clipPath="url(#bp-sheetclip)">
          <rect x={vx} y={vy} width={vW} height={vH} filter="url(#bp-grain)" opacity={0.16} />
          <path d={gridMinor.join("")} stroke={C.faint} strokeWidth={1} opacity={0.075} />
          {(creases.x ?? []).map((cx) => (
            <rect key={"cx" + cx} x={cx - 26} y={y} width={52} height={h} fill="url(#bp-crease-v)" />
          ))}
          {(creases.y ?? []).map((cy) => (
            <rect key={"cy" + cy} x={x} y={cy - 26} width={w} height={52} fill="url(#bp-crease-h)" />
          ))}
        </g>
        <rect x={x + m} y={y + m} width={w - 2 * m} height={h - 2 * m} fill="none" stroke={C.line} strokeWidth={5} opacity={0.85} />
        <rect x={x + m - 16} y={y + m - 16} width={w - 2 * m + 32} height={h - 2 * m + 32} fill="none" stroke={C.line} strokeWidth={1.6} opacity={0.6} />
        {zones
          ? Array.from({ length: nz }).map((_, i) => {
              const zx = x + m + ((w - 2 * m) * (i + 0.5)) / nz;
              const zy = y + m + ((h - 2 * m) * (i + 0.5)) / nz;
              const tickX = x + m + ((w - 2 * m) * i) / nz;
              const tickY = y + m + ((h - 2 * m) * i) / nz;
              return (
                <g key={i} fontFamily={MONO} fontSize={20} fill={C.faint} opacity={0.7} textAnchor="middle">
                  <text x={zx} y={y + m - 1}>{i + 1}</text>
                  <text x={x + m - 23} y={zy + 7}>{letters[i]}</text>
                  {i ? <path d={`M${tickX} ${y + m - 16}V${y + m}M${x + m - 16} ${tickY}H${x + m}`} stroke={C.line} strokeWidth={1.6} opacity={0.7} /> : null}
                </g>
              );
            })
          : null}
        {children}
      </g>
      <rect width={vw} height={vh} fill="url(#bp-vig)" />
      {overlay}
    </svg>
  );
};
