import React from "react";
import { random } from "remotion";
import { polyD, Pt, r2 } from "./geom";
import { Motif, pencilSoFar, waxSoFar } from "./motif";
import { MALAM, MORI, NILA, PENSIL } from "./palette";

/**
 * Keadaan kain pada satu frame. Semua angka berasal dari frame cerita, bukan jam.
 * flood: batas atas pewarna (y lokal kain). Di bawah garis itu kain sudah kena celupan.
 *        >= h berarti belum kena sama sekali, < 0 berarti seluruh kain.
 */
export type ClothState = {
  pencil: number; // progres garis pensil 0..1
  pencilAlpha: number;
  wax: number; // progres malam 0..1
  waxTint: number; // 1 = malam masih menempel, 0 = sudah dilorod
  flood1: number; // celupan pertama (nila muda)
  flood2: number; // celupan kedua (nila pekat)
  crackle: number; // 0..1 kelihatan retak (remukan)
  ripple: number; // amplitudo riak kain, px
  wet: number; // 0..1 kain basah (lebih gelap, mengilap)
};

/** Garis depan pewarna yang merembes: tidak lurus, bergelombang seperti kain menyerap. */
const floodPoly = (m: Motif, level: number, seed: string): string => {
  if (level >= m.h + 30) return "";
  const pts: Pt[] = [];
  for (let x = -40; x <= m.w + 40; x += 20) {
    const n = Math.sin(x * 0.019 + random(seed) * 6) * 13 + Math.sin(x * 0.051 + 2) * 6 + (random(seed + x) - 0.5) * 7;
    pts.push([x, level + n]);
  }
  pts.push([m.w + 40, m.h + 60], [-40, m.h + 60]);
  return polyD(pts);
};

export const Cloth: React.FC<{ m: Motif; s: ClothState; frame: number; idp: string }> = ({ m, s, frame, idp }) => {
  const { w, h } = m;
  const wax = waxSoFar(m, s.wax);
  const pencil = pencilSoFar(m, s.pencil);
  const f1 = floodPoly(m, s.flood1, idp + "f1");
  const f2 = floodPoly(m, s.flood2, idp + "f2");
  const id = (n: string) => `${idp}-${n}`;
  const waxUse = (fill: string) => (
    <>
      <use href={`#${id("wax")}`} fill={fill} />
      {wax.fills.map((f, i) => (
        <path key={i} d={f.poly} fill={fill} opacity={f.a} />
      ))}
    </>
  );
  // riak kain: turbulensi digeser pelan setiap frame
  const ox = r2(frame * 1.6);
  const oy = r2(frame * 0.9);

  return (
    <g>
      <defs>
        <path id={id("wax")} d={wax.d || "M0 0"} />
        <clipPath id={id("clip")}>
          <rect x={0} y={0} width={w} height={h} />
        </clipPath>
        <mask id={id("m1")} maskUnits="userSpaceOnUse" x={-50} y={-50} width={w + 100} height={h + 100}>
          <path d={f1 || "M0 0"} fill="white" />
          {waxUse("black")}
        </mask>
        <mask id={id("m2")} maskUnits="userSpaceOnUse" x={-50} y={-50} width={w + 100} height={h + 100}>
          <path d={f2 || "M0 0"} fill="white" />
          {waxUse("black")}
        </mask>
        <mask id={id("mw")} maskUnits="userSpaceOnUse" x={-50} y={-50} width={w + 100} height={h + 100}>
          {waxUse("white")}
        </mask>
        <mask id={id("mf")} maskUnits="userSpaceOnUse" x={-50} y={-50} width={w + 100} height={h + 100}>
          <path d={f1 || "M0 0"} fill="white" />
        </mask>
        <pattern id={id("weave")} width={6} height={6} patternUnits="userSpaceOnUse">
          <rect width={6} height={3} fill="#000" opacity={0.07} />
          <rect width={3} height={6} fill="#000" opacity={0.05} />
          <rect x={0} y={0} width={1} height={1} fill="#fff" opacity={0.15} />
        </pattern>
        <filter id={id("mottle")} x={0} y={0} width={w} height={h} filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.02" numOctaves={3} seed={7} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.04  0 0 0 0 0.07  0 0 0 0 0.16  0 0 0 -1.6 1.1" />
        </filter>
        <filter id={id("mottleM")} x={0} y={0} width={w} height={h} filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves={3} seed={11} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.62  0 0 0 0 0.5  0 0 0 0 0.32  0 0 0 -1.4 0.85" />
        </filter>
        <filter id={id("rip")} x={-1000} y={-600} width={w + 1100} height={h + 700} filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.006" numOctaves={2} seed={3} result="t" />
          <feOffset in="t" dx={ox} dy={oy} result="to" />
          <feDisplacementMap in="SourceGraphic" in2="to" scale={s.ripple} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <linearGradient id={id("fold")} x1="0" y1="0" x2="1" y2="0.35">
          {[0, 0.18, 0.36, 0.54, 0.72, 0.9, 1].map((o, i) => {
            const v = Math.sin(i * 1.9 + frame * 0.05);
            return <stop key={i} offset={o} stopColor={v > 0 ? "#fff" : "#2a1405"} stopOpacity={Math.abs(v) * (0.05 + s.ripple * 0.004)} />;
          })}
        </linearGradient>
      </defs>
      {/* bayangan kain di atas latar */}
      <rect x={10} y={18} width={w} height={h} fill="#1a0a02" opacity={0.45} rx={4} style={{ filter: "blur(14px)" }} />
      <g filter={`url(#${id("rip")})`}>
        <g clipPath={`url(#${id("clip")})`}>
          <rect width={w} height={h} fill={MORI.base} />
          <rect width={w} height={h} opacity={0.5} filter={`url(#${id("mottleM")})`} />
          {pencil ? <path d={pencil} fill="none" stroke={PENSIL} strokeWidth={2.2} opacity={0.75 * s.pencilAlpha} strokeLinecap="round" strokeLinejoin="round" /> : null}
          {f1 ? (
            <g mask={`url(#${id("m1")})`}>
              <rect x={-20} y={-20} width={w + 40} height={h + 40} fill={NILA.light} />
              <rect width={w} height={h} fill={NILA.deep} opacity={0.6} filter={`url(#${id("mottle")})`} />
            </g>
          ) : null}
          {f2 ? (
            <g mask={`url(#${id("m2")})`}>
              <rect x={-20} y={-20} width={w + 40} height={h + 40} fill={NILA.mid} />
              <rect width={w} height={h} fill={NILA.ink} opacity={0.9} filter={`url(#${id("mottle")})`} />
            </g>
          ) : null}
          {s.crackle > 0 && f1 ? (
            <g mask={`url(#${id("mw")})`}>
              <g mask={`url(#${id("mf")})`}>
                <path d={m.crackle} fill="none" stroke={NILA.mid} strokeWidth={1.7} opacity={s.crackle} strokeLinejoin="round" />
              </g>
            </g>
          ) : null}
          {s.waxTint > 0.001 && wax.d ? (
            <g opacity={s.waxTint}>
              <g transform="translate(1.4 2)" opacity={0.35}>
                {waxUse(MALAM.waxDeep)}
              </g>
              <g transform="translate(-0.9 -1.1)" opacity={0.7}>
                {waxUse(MALAM.gloss)}
              </g>
              <g opacity={0.72}>{waxUse(MALAM.wax)}</g>
            </g>
          ) : null}
          {s.wet > 0 ? <rect width={w} height={h} fill={NILA.ink} opacity={0.18 * s.wet} /> : null}
          <rect width={w} height={h} fill={`url(#${id("weave")})`} />
          <rect width={w} height={h} fill={`url(#${id("fold")})`} />
          <rect x={1.5} y={1.5} width={w - 3} height={h - 3} fill="none" stroke="#000" strokeOpacity={0.12} strokeWidth={3} />
        </g>
      </g>
    </g>
  );
};
