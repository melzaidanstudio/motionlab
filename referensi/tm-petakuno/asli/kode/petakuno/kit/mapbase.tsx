/**
 * Peta dasar dari sebuah Region: garis laut, graticule, cincin pantai, daratan + cat air, arsir, gunung,
 * lalu garis pantai tinta yang menggambar sendiri dari titik fokus (reveal).
 *
 *   <MapClip>
 *     <MapBase region={R} rev={rev} glow={{ sorot: 0.6 }} clear={[{ ...COMPASS, r: 118 }]} />
 *     <Rhumb at={COMPASS} p={1} />           // opsional, di bawah garis pantai
 *     <CoastInk region={R} rev={rev} />
 *     ...rute, kapal, label...
 *   </MapClip>
 *
 * rev = jari-jari tinta (px dunia) dari region.focus. 0 = kosong, REV_ALL = semua tergambar.
 * Pola umum: rev = 330 + 1500 * ramp(frame, -55, 80, Easing.in(Easing.quad))  (sudah bergerak di frame 0).
 */
import React from "react";
import type { Dot, Group, P, Region } from "./geo";
import { FRAME, FRAME_INNER } from "./paper";
import { H, INK, INK2, PAPER, PAPER_LT, RED, W, WASH } from "./palette";

export const REV_ALL = 6000;

/** Progres garis pantai sebuah daratan pada jarak `dist` dari fokus. */
export const coastP = (rev: number, dist: number) => Math.max(0, Math.min(1, (rev + 110 - dist) / 230));

const seaLines = (() => {
  const out: string[] = [];
  for (let y = FRAME.y0 + 18, r = 0; y < FRAME.y1 - 10; y += 11, r++) {
    let d = "";
    for (let x = FRAME.x0; x <= FRAME.x1; x += 9) {
      const yy = y + Math.sin(x * 0.045 + r * 1.7) * 1.5 + Math.sin(x * 0.011 + r * 0.6) * 1.2;
      d += `${x === FRAME.x0 ? "M" : "L"}${x} ${yy.toFixed(1)}`;
    }
    out.push(d);
  }
  return out;
})();

/** Gunung kecil bergaya ukiran, kaki di (0,0). */
export const hillPath = (s: number) => `M${-11 * s} 0 Q${-5 * s} ${-13 * s} ${0} ${-14 * s} Q${5 * s} ${-12 * s} ${11 * s} 0`;

export const Hill: React.FC<{ at: P; s: number }> = ({ at, s: hs }) => (
  <g transform={`translate(${at.x} ${at.y})`}>
    <path d={hillPath(hs)} />
    <path d={`M${1 * hs} ${-12 * hs} L${3 * hs} ${-1 * hs} M${4 * hs} ${-10 * hs} L${6.5 * hs} ${-1 * hs} M${7 * hs} ${-6 * hs} L${8.5 * hs} ${-1 * hs}`} strokeWidth={0.7} />
  </g>
);

export type Graticule = { lons: number[]; lats: number[]; equator?: boolean };

export const MapBase: React.FC<{
  region: Region;
  /** jari-jari tinta (px dunia) dari region.focus */
  rev: number;
  /** tambahan cat air per kelompok 0..1 (mis. { sorot: 0.8 } membuat pulau sorotan menyala merah) */
  glow?: Partial<Record<Group, number>>;
  /** lingkaran yang dikosongkan dari garis laut (mis. di bawah kompas) */
  clear?: { x: number; y: number; r: number }[];
  /** garis bujur/lintang putus-putus; default tiap 10 derajat dengan khatulistiwa merah ganda */
  graticule?: Graticule;
  /** ketebalan cincin pantai (ukiran air dangkal). Kecilkan untuk peta zoom besar dengan selat sempit. */
  rings?: number[];
}> = ({ region, rev, glow = {}, clear = [], graticule, rings = [34, 22, 12] }) => {
  const { lands, proj } = region;
  const maskEdge = 140;
  const revStop = Math.max(0.01, (rev - maskEdge) / rev);
  const g: Graticule = graticule ?? (() => {
    const lons: number[] = [];
    const lats: number[] = [];
    for (let lo = -180; lo <= 180; lo += 10) {
      const x = proj(lo, 0).x;
      if (x > FRAME.x0 && x < FRAME.x1) lons.push(lo);
    }
    for (let la = -80; la <= 80; la += 10) {
      const y = proj(0, la).y;
      if (la !== 0 && y > FRAME.y0 && y < FRAME.y1) lats.push(la);
    }
    return { lons, lats, equator: true };
  })();
  const fillOp = (grp: Group) => (grp === "tetangga" ? 0.08 + 0.35 * (glow.tetangga ?? 0) : 0.17 + 0.35 * (glow[grp] ?? 0));
  return (
    <>
      <defs>
        <clipPath id="pk-land">
          {lands.map((l) => (
            <path key={l.id} d={l.d} />
          ))}
        </clipPath>
        <radialGradient id="pk-rev" gradientUnits="userSpaceOnUse" cx={region.focus.x} cy={region.focus.y} r={rev}>
          <stop offset={0} stopColor="#fff" />
          <stop offset={revStop} stopColor="#fff" />
          <stop offset={1} stopColor="#000" />
        </radialGradient>
        <mask id="pk-revmask" maskUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
          <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#pk-rev)" />
        </mask>
        <mask id="pk-seamask" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
          <g filter="url(#pk-blur34)">
            {lands.map((l) => (
              <path key={l.id} d={l.d} fill="#fff" stroke="#fff" strokeWidth={230} strokeLinejoin="round" />
            ))}
          </g>
          {lands.map((l) => (
            <path key={`b${l.id}`} d={l.d} fill="#000" stroke="#000" strokeWidth={42} strokeLinejoin="round" />
          ))}
          {clear.map((c, i) => (
            <circle key={i} cx={c.x} cy={c.y} r={c.r} fill="#000" />
          ))}
        </mask>
      </defs>
      <g mask="url(#pk-revmask)">
        <g mask="url(#pk-seamask)" stroke={INK2} strokeWidth={0.8} fill="none" opacity={0.42}>
          {seaLines.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
        <g stroke={INK} strokeWidth={0.8} opacity={0.32} strokeDasharray="2 5">
          {g.lons.map((lo) => {
            const x = proj(lo, 0).x;
            return <line key={lo} x1={x} y1={FRAME.y0} x2={x} y2={FRAME.y1} />;
          })}
          {g.lats.map((la) => {
            const y = proj(0, la).y;
            return <line key={la} x1={FRAME.x0} y1={y} x2={FRAME.x1} y2={y} />;
          })}
        </g>
        {g.equator ? (
          <g stroke={RED} opacity={0.5}>
            <line x1={FRAME.x0} y1={proj(0, 0).y - 2} x2={FRAME.x1} y2={proj(0, 0).y - 2} strokeWidth={0.8} />
            <line x1={FRAME.x0} y1={proj(0, 0).y + 2} x2={FRAME.x1} y2={proj(0, 0).y + 2} strokeWidth={0.8} />
          </g>
        ) : null}
        {rings.map((w) => (
          <g key={w} fill="none" strokeLinejoin="round">
            {lands.map((l) => (
              <path key={l.id} d={l.d} stroke={INK} strokeWidth={w + 1.7} />
            ))}
            {lands.map((l) => (
              <path key={`e${l.id}`} d={l.d} stroke={PAPER} strokeWidth={w} />
            ))}
          </g>
        ))}
        {lands.map((l) => (
          <path key={l.id} d={l.d} fill={PAPER_LT} />
        ))}
        <g clipPath="url(#pk-land)" filter="url(#pk-wash)">
          {lands.map((l) => (
            <path key={l.id} d={l.d} fill={WASH[l.g]} fillOpacity={fillOp(l.g)} stroke={WASH[l.g]} strokeWidth={14} strokeOpacity={l.g === "tetangga" ? 0.3 : 0.5} />
          ))}
        </g>
        <g clipPath="url(#pk-land)" fill="none">
          {lands.map((l) => (
            <path key={l.id} d={l.d} stroke={INK} strokeWidth={13} strokeDasharray="0.9 2.6" opacity={0.75} />
          ))}
        </g>
        <g fill={PAPER_LT} stroke={INK} strokeWidth={1.1} strokeLinecap="round">
          {region.hills.map((h, i) => (
            <Hill key={i} at={h.p} s={h.s} />
          ))}
        </g>
      </g>
    </>
  );
};

/** Garis pantai tinta yang menggambar sendiri dari fokus + pulau titik. dotOpacity(dot) untuk menyembunyikan titik tertentu. */
export const CoastInk: React.FC<{ region: Region; rev: number; dotOpacity?: (d: Dot) => number }> = ({ region, rev, dotOpacity = () => 1 }) => (
  <g filter="url(#pk-wobble)" fill="none" stroke={INK} strokeLinejoin="round" strokeLinecap="round">
    {region.lands.map((l) => {
      const p = coastP(rev, l.dist);
      if (p <= 0) return null;
      return <path key={l.id} d={l.d} strokeWidth={l.g === "tetangga" ? 1.7 : 2.1} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />;
    })}
    {region.dots.map((d) => {
      const pr = coastP(rev, d.dist);
      if (pr <= 0) return null;
      return <circle key={d.id} cx={d.p.x} cy={d.p.y} r={d.r} fill={d.red ? RED : PAPER_LT} strokeWidth={1.2} opacity={pr * dotOpacity(d)} />;
    })}
  </g>
);

/** Garis rhumb (16 arah, merah-hitam) dari pusat kompas. p = panjang 0..1. */
export const Rhumb: React.FC<{ at: P; p: number; opacity?: number; inner?: number; len?: number }> = ({ at, p, opacity = 1, inner = 112, len = 1500 }) => (
  <g stroke={INK} strokeWidth={0.7} opacity={0.28 * opacity}>
    {Array.from({ length: 16 }).map((_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const L = len * p;
      return <line key={i} x1={at.x + Math.cos(a) * inner} y1={at.y + Math.sin(a) * inner} x2={at.x + Math.cos(a) * (inner + L)} y2={at.y + Math.sin(a) * (inner + L)} stroke={i % 2 ? INK : RED} />;
    })}
  </g>
);

/** Kotak dalam bingkai (berguna untuk clip sisipan). */
export const MAP_BOX = FRAME_INNER;
