import React, { useId } from "react";
import { C } from "./palette";
import { Stroke } from "./rig";
import { ellipse } from "./shapes";

/**
 * Wajah: mata (dengan kelopak untuk kedip/menyipit), pupil yang melirik, alis yang berakting,
 * dan mulut berbentuk viseme untuk lip-sync. Ruang lokal = pusat kepala, tokoh menghadap +x.
 */

export type Viseme =
  | "X" // diam, senyum tipis
  | "M" // m b p: bibir rapat
  | "A" // a: terbuka lebar
  | "E" // e i: lebar pipih
  | "O" // o u: bulat
  | "F" // f v: gigi atas di bibir bawah
  | "smile"
  | "grin" // tertawa lebar
  | "frown"
  | "wavy" // canggung
  | "shock"
  | "smirk";

export type EyeKind = "open" | "wide" | "squint" | "happy" | "closed" | "half";
export type BrowKind = "neutral" | "up" | "high" | "angry" | "worried" | "skeptic";

export type Face = {
  eyes?: EyeKind;
  look?: readonly [number, number];
  brow?: BrowKind;
  mouth?: Viseme;
  blush?: number;
  sweat?: number; // 0..1 setetes keringat jatuh
};

/** Posisi fitur wajah (tampak 3/4). */
export const FACE = {
  eyeN: [26, -6] as const,
  eyeF: [-14, -8] as const,
  mouth: [28, 36] as const,
};

const Eye: React.FC<{ cx: number; cy: number; rx: number; ry: number; kind: EyeKind; look: readonly [number, number]; open: number }> = ({ cx, cy, rx, ry, kind, look, open }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (kind === "happy") return <Stroke d={`M${cx - rx} ${cy + 4} Q${cx} ${cy - ry * 1.1} ${cx + rx} ${cy + 4}`} w={6} />;
  if (kind === "closed" || open < 0.08) return <Stroke d={`M${cx - rx} ${cy} Q${cx} ${cy + ry * 0.5} ${cx + rx} ${cy}`} w={5.5} />;
  const sy = kind === "wide" ? ry * 1.18 : ry;
  const sx = kind === "wide" ? rx * 1.1 : rx;
  const pr = kind === "wide" ? rx * 0.42 : rx * 0.58;
  const lidOpen = kind === "squint" ? Math.min(open, 0.5) : kind === "half" ? Math.min(open, 0.62) : open;
  const lidY = cy - sy + 2 * sy * (1 - lidOpen);
  const lowY = kind === "squint" ? cy + sy * 0.45 : cy + sy + 2;
  const px = cx + look[0] * sx * 0.42;
  const py = cy + look[1] * sy * 0.4 + 2;
  return (
    <g>
      <clipPath id={`e${id}`}>
        <path d={ellipse(cx, cy, sx, sy)} />
      </clipPath>
      <path d={ellipse(cx, cy, sx, sy)} fill={C.eyeWhite} />
      <g clipPath={`url(#e${id})`}>
        <circle cx={px} cy={py} r={pr} fill={C.pupil} />
        <circle cx={px - pr * 0.35} cy={py - pr * 0.4} r={pr * 0.32} fill={C.white} />
        {/* kelopak atas */}
        <rect x={cx - sx - 2} y={cy - sy - 4} width={sx * 2 + 4} height={Math.max(0, lidY - (cy - sy - 4))} fill={C.skin} />
        {/* kelopak bawah saat menyipit */}
        <rect x={cx - sx - 2} y={lowY} width={sx * 2 + 4} height={sy * 2} fill={C.skin} />
      </g>
      <path d={ellipse(cx, cy, sx, sy)} fill="none" stroke={C.line} strokeWidth={4} />
      {lidOpen < 0.98 ? <Stroke d={`M${cx - sx} ${lidY + 3} Q${cx} ${lidY - 3} ${cx + sx} ${lidY + 3}`} w={5} /> : null}
      {kind === "squint" ? <Stroke d={`M${cx - sx} ${lowY - 2} Q${cx} ${lowY + 3} ${cx + sx} ${lowY - 2}`} w={4} /> : null}
    </g>
  );
};

/** Alis: [naik, miring dalam] untuk tiap jenis. Miring positif = ujung dalam naik (cemas). */
const BROW: Record<BrowKind, readonly [number, number]> = {
  neutral: [0, 0],
  up: [-10, 2],
  high: [-20, 4],
  angry: [4, -12],
  worried: [-6, 12],
  skeptic: [0, 0],
};

const Brow: React.FC<{ cx: number; cy: number; w: number; kind: BrowKind; inner: 1 | -1; far?: boolean }> = ({ cx, cy, w, kind, inner, far }) => {
  let [lift, tilt] = BROW[kind];
  if (kind === "skeptic") [lift, tilt] = far ? [4, -6] : [-16, 4];
  const ix = cx + inner * w * 0.5, ox = cx - inner * w * 0.5;
  const iy = cy + lift - tilt * 0.5, oy = cy + lift + tilt * 0.5;
  return <Stroke d={`M${ox} ${oy + 3} Q${cx} ${(iy + oy) / 2 - 7} ${ix} ${iy}`} w={far ? 7 : 8} />;
};

const MOUTH_PATH: Partial<Record<Viseme, string>> = {
  A: "M-17 -5 Q0 -9 17 -5 Q15 22 0 25 Q-15 22 -17 -5Z",
  E: "M-21 -4 Q0 -7 21 -4 Q17 12 0 14 Q-17 12 -21 -4Z",
  O: ellipse(0, 3, 10, 13),
  F: "M-15 -1 Q0 -4 15 -1 Q12 10 0 10 Q-12 10 -15 -1Z",
  grin: "M-26 -7 Q0 -2 26 -9 Q20 26 0 29 Q-19 26 -26 -7Z",
  shock: ellipse(0, 6, 14, 20),
};

export const Mouth: React.FC<{ v: Viseme }> = ({ v }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const d = MOUTH_PATH[v];
  if (d) {
    return (
      <g>
        <clipPath id={`m${id}`}>
          <path d={d} />
        </clipPath>
        <path d={d} fill={C.mouth} />
        <g clipPath={`url(#m${id})`}>
          {v !== "O" ? <rect x={-30} y={-14} width={60} height={v === "F" ? 15 : 13} fill={C.teeth} /> : null}
          {v === "A" || v === "grin" || v === "shock" ? <ellipse cx={2} cy={v === "shock" ? 24 : 24} rx={14} ry={9} fill={C.tongue} /> : null}
        </g>
        <path d={d} fill="none" stroke={C.line} strokeWidth={4.5} strokeLinejoin="round" />
      </g>
    );
  }
  switch (v) {
    case "M":
      return <Stroke d="M-14 2 Q0 4 14 0" w={5} />;
    case "smile":
      return <Stroke d="M-20 -4 Q0 16 20 -6" w={5.5} />;
    case "frown":
      return <Stroke d="M-15 7 Q0 -5 15 7" w={5} />;
    case "wavy":
      return <Stroke d="M-17 3 Q-11 -4 -5 3 Q1 9 7 3 Q12 -2 17 3" w={4.5} />;
    case "smirk":
      return <Stroke d="M-13 4 Q5 8 17 -7" w={5} />;
    case "X":
    default:
      return <Stroke d="M-14 0 Q0 7 14 -2" w={5} />;
  }
};

/** Semua fitur wajah sekaligus. `open` = kelopak (dikontrol kedip otomatis). `glasses` untuk tokoh berkacamata. */
export const FaceFeatures: React.FC<{ face: Face; open: number; glasses?: boolean; sweatT?: number; frame: number }> = ({ face, open, glasses, frame }) => {
  const look = face.look ?? [0.3, 0];
  const eyes = face.eyes ?? "open";
  const brow = face.brow ?? "neutral";
  const [nx, ny] = FACE.eyeN;
  const [fx, fy] = FACE.eyeF;
  const sweat = face.sweat ?? 0;
  return (
    <g>
      {face.blush ? (
        <g opacity={face.blush}>
          <ellipse cx={nx + 8} cy={ny + 30} rx={16} ry={8} fill={C.blush} />
          <ellipse cx={fx - 4} cy={fy + 30} rx={10} ry={7} fill={C.blush} />
        </g>
      ) : null}
      <Eye cx={fx} cy={fy} rx={10} ry={17} kind={eyes} look={look} open={open} />
      <Eye cx={nx} cy={ny} rx={14} ry={19} kind={eyes} look={look} open={open} />
      {glasses ? (
        <g>
          <ellipse cx={nx} cy={ny} rx={25} ry={24} fill="rgba(255,255,255,0.12)" stroke={C.glass} strokeWidth={5.5} />
          <ellipse cx={fx - 2} cy={fy} rx={17} ry={23} fill="rgba(255,255,255,0.12)" stroke={C.glass} strokeWidth={5} />
          <Stroke d={`M${fx + 15} ${fy - 2} Q${(fx + nx) / 2} ${fy - 8} ${nx - 25} ${ny - 2}`} w={5} />
          <Stroke d={`M${fx - 19} ${fy - 4} L-46 -10`} w={5} />
          <path d={`M${nx - 12} ${ny - 14} L${nx - 2} ${ny - 18}`} stroke={C.white} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        </g>
      ) : null}
      <Brow cx={fx} cy={fy - (glasses ? 34 : 30)} w={22} kind={brow} inner={1} far />
      <Brow cx={nx} cy={ny - (glasses ? 36 : 32)} w={30} kind={brow} inner={-1} />
      <g transform={`translate(${FACE.mouth[0]} ${FACE.mouth[1]})`}>
        <Mouth v={face.mouth ?? "X"} />
      </g>
      {sweat > 0 ? (
        <g transform={`translate(${-34} ${-40 + sweat * 34 + Math.sin(frame * 0.6) * 1.5})`} opacity={Math.min(1, (1 - sweat) * 4)}>
          <path d="M0 -16 Q10 0 6 8 Q0 14 -6 8 Q-10 0 0 -16Z" fill={C.sweat} stroke={C.line} strokeWidth={3.5} strokeLinejoin="round" />
          <ellipse cx={-2} cy={4} rx={2.4} ry={4} fill={C.white} />
        </g>
      ) : null}
    </g>
  );
};
