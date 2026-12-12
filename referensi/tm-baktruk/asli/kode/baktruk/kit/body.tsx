import React from "react";
import { C } from "./palette";

/**
 * Anggota tubuh tokoh lukisan: "pipa" cat dengan outline hitam (dua stroke bertumpuk), tangan bulat kartun.
 * Tidak ada siku: lengan = satu kurva Q dari bahu ke tangan yang melengkung ke luar badan, jadi
 * tangan BOLEH ditaruh di mana saja (memegang benda, menunjuk, menutup mulut) tanpa sendi patah.
 */

/** Pipa cat: outline hitam selebar ow, isi selebar w. */
export const Limb: React.FC<{ d: string; w: number; ow: number; color: string }> = ({ d, w, ow, color }) => (
  <g>
    <path d={d} fill="none" stroke={C.ink} strokeWidth={ow} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** fist = kepal/menggenggam, flat = telapak menampar/menahan, point = menunjuk (arah r), thumb = jempol, open = jari terbuka (kaget/melambai). */
export type HandKind = "fist" | "flat" | "point" | "thumb" | "open";
/** Posisi tangan di koordinat lokal tokoh. r = rotasi derajat (point: 0 = menunjuk ke kanan, 90 = ke bawah). */
export type HandP = { x: number; y: number; k: HandKind; r?: number };

/** hs = skala tangan (1 = tangan macan, 0.6 untuk tokoh kecil). */
export const Hand: React.FC<{ h: HandP; color?: string; palm?: string; hs?: number }> = ({ h, color = C.orange, palm = C.cream, hs = 1 }) => {
  const r = h.r ?? 0;
  const st = { stroke: C.ink, strokeWidth: 8, strokeLinejoin: "round" as const };
  return (
    <g transform={`translate(${h.x} ${h.y}) rotate(${r})${hs !== 1 ? ` scale(${hs})` : ""}`}>
      {h.k === "flat" ? (
        <>
          <ellipse rx={44} ry={52} fill={color} {...st} />
          <path d="M-18 -46 L-18 -10 M2 -50 L2 -10 M22 -46 L22 -10" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={0} cy={18} rx={22} ry={16} fill={palm} />
        </>
      ) : h.k === "point" ? (
        <>
          <rect x={14} y={-14} width={70} height={30} rx={15} fill={color} {...st} />
          <circle r={40} fill={color} {...st} />
          <path d="M-14 -22 Q0 -30 14 -22 M-18 0 Q0 -8 18 0" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        </>
      ) : h.k === "thumb" ? (
        <>
          <rect x={-44} y={-30} width={88} height={80} rx={28} fill={color} {...st} />
          <rect x={-16} y={-92} width={34} height={74} rx={16} fill={color} {...st} />
          <path d="M-24 0 L24 0 M-24 22 L24 22" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        </>
      ) : h.k === "open" ? (
        <>
          {[-30, -10, 10, 30].map((a, i) => (
            <circle key={i} cx={Math.sin((a * Math.PI) / 180) * 44} cy={-Math.cos((a * Math.PI) / 180) * 44} r={15} fill={color} {...st} strokeWidth={6} />
          ))}
          <circle r={40} fill={color} {...st} />
          <ellipse cx={0} cy={6} rx={20} ry={15} fill={palm} />
        </>
      ) : (
        <>
          <circle r={40} fill={color} {...st} />
          <path d="M-16 -20 Q0 -28 16 -20 M-20 2 Q0 -6 20 2" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

/**
 * Lengan dari bahu (side*shoulderX, shoulderY) ke tangan h. side -1 = kiri layar, 1 = kanan layar.
 * Lengkung selalu ke luar badan, maksimal `bend`. Gambar SETELAH badan supaya lengan di depan badan.
 * Benda yang dipegang: gambar benda dulu di titik tangan, lalu Arm (kepalan menutupi gagang).
 */
export const Arm: React.FC<{ side: number; h: HandP; color?: string; palm?: string; shoulderX?: number; shoulderY?: number; w?: number; ow?: number; bend?: number; hs?: number }> = ({
  side, h, color = C.orange, palm, shoulderX = 150, shoulderY = 205, w = 46, ow = 64, bend = 70, hs = 1,
}) => {
  const sx = side * shoulderX;
  const sy = shoulderY;
  const dx = h.x - sx;
  const dy = h.y - sy;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if (nx * side < 0) {
    nx = -nx;
    ny = -ny;
  }
  const b = Math.min(bend, len * 0.25);
  const d = `M${sx} ${sy} Q${(sx + h.x) / 2 + nx * b} ${(sy + h.y) / 2 + ny * b} ${h.x} ${h.y}`;
  return (
    <g>
      <Limb d={d} w={w} ow={ow} color={color} />
      <Hand h={h} color={color} palm={palm} hs={hs} />
    </g>
  );
};

/**
 * Dua kaki dari pinggul. "stand" lurus menapak, "sit" terduduk (telapak menghadap kamera), "run" berayun (run = fase, mis. f*0.75).
 * hips = [xKiri, xKanan, y]. len = panjang kaki berdiri. Telapak berdiri ada di y = hips.y + len + 24.
 */
export const Legs: React.FC<{ mode: "stand" | "sit" | "run"; run?: number; hips?: [number, number, number]; len?: number; color?: string; palm?: string; w?: number; ow?: number }> = ({
  mode, run = 0, hips = [-80, 80, 465], len = 210, color = C.orange, palm = C.cream, w = 60, ow = 78,
}) => {
  const out: React.ReactNode[] = [];
  const pts: [number, number][] = [[hips[0], hips[2]], [hips[1], hips[2]]];
  pts.forEach(([hx, hy], i) => {
    const s = i ? 1 : -1;
    if (mode === "sit") {
      out.push(<Limb key={`l${i}`} d={`M${hx} ${hy} L${hx + s * 50} ${hy + 70}`} w={w} ow={ow} color={color} />);
      out.push(
        <g key={`ft${i}`} transform={`translate(${hx + s * 58} ${hy + 112})`}>
          <ellipse rx={54} ry={62} fill={color} stroke={C.ink} strokeWidth={9} />
          <ellipse cy={14} rx={30} ry={26} fill={palm} />
          {[-24, 0, 24].map((t) => <circle key={t} cx={t} cy={-30} r={10} fill={palm} />)}
        </g>,
      );
    } else {
      const a = mode === "run" ? (i ? -1 : 1) * 34 * Math.sin(run) : 0;
      const rad = (a * Math.PI) / 180;
      const ax = hx + s * 12 + Math.sin(rad) * len;
      const ay = hy + Math.cos(rad) * len;
      out.push(<Limb key={`l${i}`} d={`M${hx} ${hy} L${ax} ${ay}`} w={w} ow={ow} color={color} />);
      out.push(<ellipse key={`ft${i}`} cx={ax + s * 14} cy={ay + 24} rx={62} ry={30} fill={color} stroke={C.ink} strokeWidth={9} />);
    }
  });
  return <g>{out}</g>;
};
