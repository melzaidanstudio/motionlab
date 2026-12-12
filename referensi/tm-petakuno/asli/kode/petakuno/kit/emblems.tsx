/**
 * Sisipan khas peta kuno: medali bergambar (Medallion + ikon ukiran), pita label (Ribbon/RibbonTag),
 * kartus judul (Cartouche), peta sisipan berbingkai (Inset), papan "A vs B" (VsBoard).
 *
 * IKON BARU: salin pola Clove/Nutmeg. Gambar di sekitar (0,0) selebar ~80, garis INK 1.1-1.4, isi PAPER_LT/oker.
 * Pakai p 0..1: garis tergambar dulu (draw(line)), lalu isi muncul (fillOpacity={fill}). Medallion menskalakan ikon r/50.
 */
import React from "react";
import { Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { draw, Write } from "./ink";
import { FONT, INK, INK2, PAPER, PAPER_LT, RED } from "./palette";

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Ranting cengkih ukiran: tiga kuncup merah-oker, dua daun. Pusat ~ (0,0), tinggi ~80. */
export const Clove: React.FC<{ p: number }> = ({ p }) => {
  const line = clamp(p / 0.7);
  const fill = clamp((p - 0.45) / 0.4);
  const bud = (x0: number, y0: number, x1: number, y1: number, k: number) => {
    const a = Math.atan2(y1 - y0, x1 - x0);
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    const w0 = 2.2;
    const w1 = 4.2;
    const tube = `M${x0 + nx * w0} ${y0 + ny * w0} L${x1 + nx * w1} ${y1 + ny * w1} L${x1 - nx * w1} ${y1 - ny * w1} L${x0 - nx * w0} ${y0 - ny * w0} Z`;
    const hx = x1 + Math.cos(a) * 6.5;
    const hy = y1 + Math.sin(a) * 6.5;
    const sep = [-0.9, -0.3, 0.3, 0.9].map((o) => {
      const aa = a + o;
      return `M${x1} ${y1} L${x1 + Math.cos(aa) * 7} ${y1 + Math.sin(aa) * 7}`;
    });
    return (
      <g key={k}>
        <path d={tube} fill="#8a3b1c" fillOpacity={fill} stroke={INK} strokeWidth={1.1} {...draw(line)} />
        <path d={sep.join(" ")} stroke={INK} strokeWidth={1.4} fill="none" {...draw(line)} />
        <circle cx={hx} cy={hy} r={4.6} fill="#a2502a" fillOpacity={fill} stroke={INK} strokeWidth={1.1} {...draw(line)} />
        <path d={`M${hx - 2} ${hy - 1.5} q2 -1.5 4 0`} stroke={PAPER_LT} strokeWidth={0.8} fill="none" opacity={fill * 0.8} />
      </g>
    );
  };
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* daun */}
      <path d="M-2 18 C-22 14 -34 2 -38 -10 C-24 -8 -10 2 -2 18 Z" fill={PAPER_LT} fillOpacity={fill} stroke={INK} strokeWidth={1.2} {...draw(line)} />
      <path d="M-2 18 C-14 8 -26 -2 -36 -9" stroke={INK} strokeWidth={0.8} fill="none" {...draw(line)} />
      <path d="M2 26 C20 24 34 14 40 2 C26 2 10 12 2 26 Z" fill={PAPER_LT} fillOpacity={fill} stroke={INK} strokeWidth={1.2} {...draw(line)} />
      <path d="M2 26 C14 18 28 10 38 3" stroke={INK} strokeWidth={0.8} fill="none" {...draw(line)} />
      <g stroke={INK} strokeWidth={0.6} opacity={fill * 0.7}>
        <path d="M-12 8 l-4 -6 M-20 4 l-4 -6 M-28 -1 l-3 -5 M10 18 l4 -6 M18 14 l4 -6 M26 9 l4 -5" />
      </g>
      {/* batang */}
      <path d="M0 40 C-1 24 0 8 1 -8" stroke={INK} strokeWidth={2} fill="none" {...draw(line)} />
      <path d="M1 -8 C-4 -14 -10 -20 -14 -26 M1 -8 C2 -16 2 -24 2 -30 M1 -8 C6 -14 12 -19 17 -24" stroke={INK} strokeWidth={1.4} fill="none" {...draw(line)} />
      {bud(-14, -26, -22, -40, 1)}
      {bud(2, -30, 2, -46, 2)}
      {bud(17, -24, 26, -37, 3)}
    </g>
  );
};

/** Buah pala terbelah: daging buah, biji gelap, fuli merah. Pusat ~ (0,0), lebar ~70. */
export const Nutmeg: React.FC<{ p: number }> = ({ p }) => {
  const line = clamp(p / 0.7);
  const fill = clamp((p - 0.45) / 0.4);
  const mace = clamp((p - 0.6) / 0.4);
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* daun & tangkai */}
      <path d="M2 -30 C14 -44 30 -46 40 -40 C30 -30 16 -28 2 -30 Z" fill={PAPER_LT} fillOpacity={fill} stroke={INK} strokeWidth={1.2} {...draw(line)} />
      <path d="M2 -30 C16 -36 28 -39 38 -40" stroke={INK} strokeWidth={0.8} fill="none" {...draw(line)} />
      <path d="M0 -24 C1 -28 2 -34 4 -40" stroke={INK} strokeWidth={1.8} fill="none" {...draw(line)} />
      {/* belahan kiri & kanan daging buah */}
      <path d="M-2 -24 C-26 -22 -34 0 -28 16 C-22 30 -8 34 -4 30 C-14 18 -16 -8 -2 -24 Z" fill="#e9d29a" fillOpacity={fill} stroke={INK} strokeWidth={1.3} {...draw(line)} />
      <path d="M2 -24 C26 -22 34 0 28 16 C22 30 8 34 4 30 C14 18 16 -8 2 -24 Z" fill="#e9d29a" fillOpacity={fill} stroke={INK} strokeWidth={1.3} {...draw(line)} />
      <g stroke={INK} strokeWidth={0.6} opacity={fill * 0.6}>
        <path d="M-26 -4 l-4 2 M-27 4 l-4 2 M-25 12 l-4 2 M-21 19 l-4 3 M26 -4 l4 2 M27 4 l4 2 M25 12 l4 2 M21 19 l4 3" />
      </g>
      {/* biji */}
      <ellipse cx={0} cy={6} rx={12} ry={15} fill={INK2} fillOpacity={fill} stroke={INK} strokeWidth={1.2} {...draw(line)} />
      {/* fuli (renda merah) */}
      <g stroke={RED} strokeWidth={2.2} fill="none" opacity={mace}>
        <path d="M-9 -6 C-4 0 -12 6 -6 12 C-2 16 -8 20 -3 22" />
        <path d="M0 -9 C4 -2 -3 4 2 10 C6 15 0 19 3 21" />
        <path d="M9 -5 C5 1 12 6 7 12 C3 16 9 18 5 21" />
        <path d="M-10 4 C-4 2 4 6 10 3 M-9 14 C-3 12 3 16 9 13" strokeWidth={1.4} />
      </g>
      <ellipse cx={-4} cy={-1} rx={3} ry={2} fill="#f3e2b8" opacity={fill * 0.35} />
    </g>
  );
};

/** Medali bundar seperti sisipan gambar di peta kuno. */
export const Medallion: React.FC<{ p: number; r: number; children: React.ReactNode }> = ({ p, r, children }) => {
  const ring = clamp(p / 0.5);
  return (
    <g>
      <circle r={r + 3} fill="#000" opacity={0.16 * ring} transform="translate(3 4)" />
      <circle r={r} fill={PAPER_LT} opacity={Math.min(1, ring * 1.5)} />
      <circle r={r} fill="none" stroke={INK} strokeWidth={2} {...draw(ring)} />
      <circle r={r - 5} fill="none" stroke={RED} strokeWidth={0.9} opacity={0.8} {...draw(ring)} />
      <g opacity={ring}>
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return <line key={i} x1={Math.cos(a) * (r - 5)} y1={Math.sin(a) * (r - 5)} x2={Math.cos(a) * r} y2={Math.sin(a) * r} stroke={INK} strokeWidth={0.6} />;
        })}
      </g>
      <g transform={`scale(${(r - 8) / 50})`}>{children}</g>
    </g>
  );
};

/** Pita label (scroll) dengan ekor bertakik di sisi `tail`. Lebar w, tinggi h, pusat (0,0). u = progres buka 0..1. */
export const Ribbon: React.FC<{ w: number; h: number; u: number; tail: "left" | "up" }> = ({ w, h, u, tail }) => {
  const hw = w / 2;
  const hh = h / 2;
  const t = h * 0.6;
  return (
    <g transform={`scale(${0.2 + 0.8 * u} 1)`} opacity={Math.min(1, u * 3)}>
      <path d={`M${-hw} ${-hh} L${hw} ${-hh} L${hw} ${hh} L${-hw} ${hh} Z`} fill="#000" opacity={0.18} transform="translate(4 5)" />
      {tail === "left" ? (
        <path d={`M${-hw} ${-hh} L${-hw - t} ${-hh} L${-hw - t * 0.55} 0 L${-hw - t} ${hh} L${-hw} ${hh} Z`} fill="#d9be86" stroke={INK} strokeWidth={1.6} />
      ) : null}
      <path d={`M${-hw} ${-hh} L${hw} ${-hh} L${hw} ${hh} L${-hw} ${hh} Z`} fill={PAPER_LT} stroke={INK} strokeWidth={2} />
      <path d={`M${-hw + 6} ${-hh + 6} L${hw - 6} ${-hh + 6} L${hw - 6} ${hh - 6} L${-hw + 6} ${hh - 6} Z`} fill="none" stroke={RED} strokeWidth={1} opacity={0.75} />
    </g>
  );
};

/** Pita berisi teks, ukuran teks tetap px di layar (s = zoom kamera). Untuk nama asal/tujuan di tepi peta. */
export const RibbonTag: React.FC<{ at: { x: number; y: number }; text: string; u: number; tail?: "left" | "up"; px: number; s: number }> = ({ at, text, u, tail = "left", px, s }) => {
  const size = px / s;
  const tw = text.length * size * 0.66 + 40 / s;
  return (
    <g transform={`translate(${at.x} ${at.y})`}>
      <Ribbon w={tw} h={size * 1.5} u={u} tail={tail} />
      <text x={0} y={size * 0.04} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT.fellSc} fontSize={size} letterSpacing={size * 0.08} fill={INK} opacity={ramp(u, 0.5, 1)}>
        {text}
      </text>
    </g>
  );
};

/**
 * Kartus judul: bingkai bergulung dengan ornamen, judul Cinzel menulis sendiri + subjudul script merah.
 * start = frame judul mulai ditulis (bingkai muncul 6 frame sebelumnya). hw = setengah lebar kotak (default 330).
 */
export const Cartouche: React.FC<{
  id: string;
  frame: number;
  at: { x: number; y: number };
  start: number;
  title: string;
  subtitle?: string;
  hw?: number;
  titleSize?: number;
  subSize?: number;
  titleW?: number;
  subW?: number;
}> = ({ id, frame, at, start, title, subtitle, hw = 330, titleSize = 74, subSize = 56, titleW, subW }) => {
  const cartP = ramp(frame, start - 6, start + 18, Easing.out(Easing.back(1.4)));
  const cartLine = ramp(frame, start - 6, start + 26);
  if (cartLine <= 0) return null;
  const e = hw;
  return (
    <g transform={`translate(${at.x} ${at.y})`} opacity={Math.min(1, cartLine * 3)}>
      <g transform={`scale(${0.35 + 0.65 * cartP} ${0.6 + 0.4 * cartP})`}>
        <path d={`M${-e} -95 L${e} -95 L${e} 95 L${-e} 95 Z`} fill="#000" opacity={0.18} transform="translate(6 8)" filter="url(#pk-blur3)" />
        {[-1, 1].map((sx) => (
          <g key={sx} transform={`scale(${sx} 1)`}>
            <path
              d={`M${e} -95 C${e + 42} -95 ${e + 42} -55 ${e + 20} -55 C${e + 6} -55 ${e + 6} -75 ${e + 20} -75 L${e + 20} 75 C${e + 6} 75 ${e + 6} 95 ${e} 95 Z`}
              fill={PAPER_LT}
              stroke={INK}
              strokeWidth={1.8}
            />
            <path d={`M${e + 20} -55 L${e + 20} 75`} stroke={INK} strokeWidth={1.2} />
            <path d={`M${e + 10} -50 L${e + 10} 80 M${e + 15} -55 L${e + 15} 80`} stroke={INK} strokeWidth={0.6} opacity={0.6} />
            <path d={`M${e} 95 C${e + 20} 95 ${e + 36} 85 ${e + 26} 70`} fill="none" stroke={INK} strokeWidth={1.4} />
          </g>
        ))}
        <rect x={-e} y={-95} width={2 * e} height={190} fill={PAPER_LT} stroke={INK} strokeWidth={2.2} />
        <rect x={-e + 12} y={-83} width={2 * e - 24} height={166} fill="none" stroke={INK} strokeWidth={1} {...draw(cartLine)} />
        <rect x={-e + 18} y={-77} width={2 * e - 36} height={154} fill="none" stroke={RED} strokeWidth={0.8} opacity={0.7} {...draw(cartLine)} />
        {[-1, 1].map((sy) => (
          <g key={`o${sy}`} transform={`scale(1 ${sy})`} fill="none" stroke={INK} strokeWidth={1.5} opacity={cartLine}>
            <path d="M-60 -95 C-50 -125 -18 -128 -10 -110 C-4 -98 -22 -92 -26 -104 M60 -95 C50 -125 18 -128 10 -110 C4 -98 22 -92 26 -104" />
            <path d="M0 -95 L0 -132 M-6 -126 L0 -138 L6 -126" />
            <circle cx={0} cy={-142} r={4} fill={RED} stroke="none" />
          </g>
        ))}
      </g>
      <Write
        id={`${id}-t`}
        frame={frame}
        start={start}
        dur={22}
        at={{ x: 0, y: subtitle ? -20 : 0 }}
        text={title}
        size={titleSize}
        font={FONT.cinzel}
        spacing={6}
        w={titleW ?? title.length * titleSize * 0.72}
      />
      {subtitle ? (
        <Write id={`${id}-s`} frame={frame} start={start + 16} dur={20} at={{ x: 0, y: 50 }} text={subtitle} size={subSize} font={FONT.script} color={RED} w={subW ?? subtitle.length * subSize * 0.42} />
      ) : null}
    </g>
  );
};

/**
 * Peta sisipan berbingkai (layar), meluncur dari kanan. Isi `children` digambar di koordinat sisipan
 * (pusat 0,0; kotak dalam -w/2+12 .. w/2-12) dan dipotong rapi. `over` = di atas bingkai (judul Write).
 * enter 0..1 = meluncur masuk.
 */
export const Inset: React.FC<{
  id: string;
  x: number;
  y: number;
  enter: number;
  opacity?: number;
  w?: number;
  h?: number;
  rot?: number;
  slide?: number;
  children: React.ReactNode;
  over?: React.ReactNode;
}> = ({ id, x, y, enter, opacity = 1, w = 400, h = 540, rot = 3, slide = 560, children, over }) => {
  if (enter <= 0 || opacity <= 0) return null;
  const hw = w / 2;
  const hh = h / 2;
  const seaY = Array.from({ length: Math.ceil(h / 22) }).map((_, i) => -hh + 12 + i * 22);
  let wave = "";
  for (let k = 0; k < Math.ceil(w / 50) + 1; k++) wave += k === 0 ? "q25 -3 50 0" : " t50 0";
  return (
    <g transform={`translate(${x + (1 - enter) * slide} ${y}) rotate(${rot})`} opacity={opacity}>
      <defs>
        <clipPath id={`pk-inset-${id}`}>
          <rect x={-hw + 12} y={-hh + 12} width={w - 24} height={h - 24} />
        </clipPath>
      </defs>
      <rect x={-hw} y={-hh} width={w} height={h} fill="#000" opacity={0.35} transform="translate(8 12)" filter="url(#pk-blur14)" />
      <rect x={-hw} y={-hh} width={w} height={h} fill={PAPER_LT} stroke={INK} strokeWidth={3.5} />
      <g clipPath={`url(#pk-inset-${id})`}>
        <g stroke={INK2} strokeWidth={1} opacity={0.35} fill="none">
          {seaY.map((yy, i) => (
            <path key={i} d={`M${-hw} ${yy} ${wave}`} />
          ))}
        </g>
        {children}
      </g>
      <rect x={-hw + 12} y={-hh + 12} width={w - 24} height={h - 24} fill="none" stroke={INK} strokeWidth={1.2} />
      <rect x={-hw + 18} y={-hh + 18} width={w - 36} height={h - 36} fill="none" stroke={RED} strokeWidth={0.9} opacity={0.7} />
      {over}
    </g>
  );
};

/** Daratan untuk isi Inset (path sendiri) yang menggambar sendiri. hi = daratan sorotan (oker + arsir). */
export const InsetLand: React.FC<{ d: string; p: number; hi?: boolean }> = ({ d, p, hi = false }) =>
  hi ? (
    <>
      <path d={d} fill="none" stroke={INK} strokeWidth={9} opacity={0.18 * p} />
      <path d={d} fill="#e2b58a" fillOpacity={ramp(p, 0.5, 1)} stroke={INK} strokeWidth={2.6} {...draw(p)} />
      <path d={d} fill="url(#pk-hatch)" opacity={0.35 * ramp(p, 0.6, 1)} />
    </>
  ) : (
    <path d={d} fill={PAPER} stroke={INK} strokeWidth={2} {...draw(p)} />
  );

/**
 * Papan "A vs B" melintang di layar (koordinat layar, bukan dunia). vp = buka papan, op = opasitas,
 * mt = frame sejak B muncul (negatif = belum). Maksimal ~11 huruf per sisi pada size 56.
 */
export const VsBoard: React.FC<{ left: string; right: string; vp: number; op: number; mt: number; y?: number; size?: number }> = ({ left, right, vp, op, mt, y = 1112, size = 56 }) => {
  if (vp <= 0 || op <= 0) return null;
  const ms = mt < 0 ? 0 : mt < 4 ? 1.1 - 0.1 * (mt / 4) : 1;
  return (
    <g opacity={op}>
      <g transform={`translate(540 ${y}) scale(${0.6 + 0.4 * vp} 1)`} opacity={Math.min(1, vp * 2)}>
        <rect x={-505} y={-72} width={1010} height={144} fill="#000" opacity={0.3} transform="translate(5 8)" filter="url(#pk-blur3)" />
        <rect x={-505} y={-72} width={1010} height={144} fill={PAPER_LT} stroke={INK} strokeWidth={3} />
        <rect x={-493} y={-60} width={986} height={120} fill="none" stroke={RED} strokeWidth={1} opacity={0.7} />
      </g>
      <text x={258} y={y + 6} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT.cinzel} fontSize={size} letterSpacing={1} fill={RED} opacity={ramp(vp, 0.5, 1)}>
        {left}
      </text>
      {mt >= 0 ? (
        <g opacity={Math.min(1, mt / 2 + 0.3)}>
          <text x={530} y={y - 6} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT.script} fontSize={74} fill={RED}>
            vs
          </text>
          <g transform={`translate(800 ${y + 6}) scale(${ms})`}>
            {mt < 12 ? <rect x={-232} y={-46} width={464} height={92} fill="none" stroke={RED} strokeWidth={4} opacity={1 - mt / 12} /> : null}
            <text x={0} y={0} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT.cinzel} fontSize={size} letterSpacing={1} fill={INK}>
              {right}
            </text>
          </g>
        </g>
      ) : null}
    </g>
  );
};

/** Medali + label merah di atasnya, di koordinat LAYAR (r besar = 120-170 supaya terbaca di HP). */
export const IconMedal: React.FC<{ x: number; y: number; r: number; p: number; op?: number; label?: string; labelPx?: number; children: React.ReactNode }> = ({
  x,
  y,
  r,
  p,
  op = 1,
  label,
  labelPx = 72,
  children,
}) => {
  if (p <= 0 || op <= 0) return null;
  return (
    <g opacity={op}>
      <g transform={`translate(${x} ${y})`}>
        <Medallion p={p} r={r}>
          {children}
        </Medallion>
      </g>
      {label ? (
        <text x={x} y={y - r - 34} textAnchor="middle" fontFamily={FONT.fell} fontSize={labelPx} fill={RED} stroke="#f1e3bf" strokeWidth={12} strokeLinejoin="round" paintOrder="stroke" opacity={ramp(p, 0.45, 0.8)}>
          {label}
        </text>
      ) : null}
    </g>
  );
};
