/**
 * Cat Air Dongeng: lapisan "cat air" yang dipakai semua benda.
 *
 * Setiap benda digambar sebagai bentuk SVG biasa, lalu dibungkus:
 *   <Wash>  bidang warna basah: tepi bergelombang, pigmen mengumpul di tepi, mekar basah, butir granulasi
 *   <Part>  Wash + garis tinta otomatis di siluetnya (morfologi), garis "mendidih" 10 fps
 *   <Ink>   goresan tinta tangan (mata, mulut, serat kayu), juga mendidih
 *
 * Semua parameter filter dihitung ulang per kamera (zoom), supaya tekstur cat tetap seukuran layar
 * di shot lebar maupun dekat. Lihat PaintDefs.
 */
import React, { createContext, useContext } from "react";

export const INK = "#3A2620";
export const PAPER = "#FCF7EC";

export type Pt = { x: number; y: number };
export type PaintInfo = { sfx: string; z: number };
export const PaintCtx = createContext<PaintInfo>({ sfx: "c1", z: 1 });
export const usePaint = (): PaintInfo => useContext(PaintCtx);

type Kind = "wa" | "wb" | "ws";

/** Bidang cat air. wa = latar transparan, wb = tokoh/benda (lebih pekat), ws = lembut (cahaya, uap). */
export const Wash: React.FC<{
  children: React.ReactNode;
  k?: Kind;
  o?: number;
  blend?: React.CSSProperties["mixBlendMode"];
}> = ({ children, k = "wa", o = 1, blend }) => {
  const { sfx } = usePaint();
  return (
    <g filter={`url(#${k}-${sfx})`} opacity={o} style={blend ? { mixBlendMode: blend } : undefined}>
      {children}
    </g>
  );
};

/** Bidang cat + garis tinta di siluet. Anak-anaknya digambar dua kali, jadi jangan beri id di dalamnya. */
export const Part: React.FC<{ children: React.ReactNode; k?: Kind; line?: boolean; o?: number; thin?: boolean }> = ({
  children,
  k = "wb",
  line = true,
  o = 1,
  thin = false,
}) => {
  const { sfx } = usePaint();
  return (
    <g opacity={o}>
      <g filter={`url(#${k}-${sfx})`}>{children}</g>
      {line ? <g filter={`url(#${thin ? "ot" : "ol"}-${sfx})`}>{children}</g> : null}
    </g>
  );
};

/** Goresan tinta. Lebar w dalam satuan dunia pada zoom 1; di zoom lain sedikit menebal (akar zoom). */
export const Ink: React.FC<{
  d: string | string[];
  w?: number;
  c?: string;
  o?: number;
  fill?: string;
  dash?: string;
}> = ({ d, w = 2.2, c = INK, o = 1, fill, dash }) => {
  const { sfx, z } = usePaint();
  const ds = Array.isArray(d) ? d : [d];
  const sw = w / Math.sqrt(z);
  return (
    <g filter={`url(#ik-${sfx})`} opacity={o}>
      {ds.map((p, i) => (
        <path
          key={i}
          d={p}
          fill={fill ?? "none"}
          stroke={fill ? "none" : c}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={dash}
        />
      ))}
    </g>
  );
};

/** Goresan kuas basah (warna, bukan tinta): dipakai untuk loreng kucing, serat kayu tebal, lipatan kain. */
export const Brush: React.FC<{ d: string | string[]; w: number; c: string; o?: number }> = ({ d, w, c, o = 1 }) => {
  const ds = Array.isArray(d) ? d : [d];
  return (
    <Wash k="wb" o={o}>
      {ds.map((p, i) => (
        <path key={i} d={p} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </Wash>
  );
};

/** Noise alpha: peta nilai fractalNoise R (sekitar 0.3..0.7) ke alpha lo..hi. */
const alphaMap = (lo: number, hi: number): string => {
  const k = (hi - lo) / 0.4;
  const b = lo - 0.3 * k;
  return `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${k.toFixed(3)} 0 0 0 ${b.toFixed(3)}`;
};
const ALPHA_ONLY = "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0";

type WashOpt = {
  warp: number;
  edge: number;
  rim: number;
  dark: number;
  bloom: [number, number];
  grain: number;
  seed: number;
  /** lebar sela kertas putih di sekeliling bentuk (px layar), 0 = tanpa */
  halo: number;
  /** kekuatan geser warna basah-dalam-basah */
  hue: number;
};

const washFilter = (id: string, z: number, o: WashOpt) => (
  <filter
    id={id}
    key={id}
    x="-25%"
    y="-25%"
    width="150%"
    height="150%"
    colorInterpolationFilters="sRGB"
  >
    {/* tepi basah: bentuk digeser noise frekuensi rendah */}
    <feTurbulence type="fractalNoise" baseFrequency={0.02 * z} numOctaves={3} seed={o.seed} result="n1" />
    <feDisplacementMap in="SourceGraphic" in2="n1" scale={o.warp / z} xChannelSelector="R" yChannelSelector="G" result="shape" />
    {/* pita tepi: alpha dikurangi alpha yang diburamkan = pigmen yang mengumpul di tepi saat kering */}
    <feColorMatrix in="shape" type="matrix" values={ALPHA_ONLY} result="A" />
    <feGaussianBlur in="A" stdDeviation={o.edge / z} result="Ab" />
    <feComposite in="A" in2="Ab" operator="arithmetic" k1={0} k2={o.rim} k3={-o.rim} k4={0} result="edge" />
    {/* mekar basah: kepekatan tidak rata, frekuensi sangat rendah */}
    <feTurbulence type="fractalNoise" baseFrequency={0.0045 * z} numOctaves={2} seed={o.seed + 11} result="n2" />
    <feColorMatrix in="n2" type="matrix" values={alphaMap(o.bloom[0], o.bloom[1])} result="bloom" />
    {/* granulasi pigmen: butir halus */}
    <feTurbulence type="fractalNoise" baseFrequency={0.9 * z} numOctaves={2} seed={o.seed + 23} result="n3" />
    <feColorMatrix in="n3" type="matrix" values={alphaMap(o.grain, 1.05)} result="grain" />
    <feComposite in="shape" in2="bloom" operator="in" result="s1" />
    <feComposite in="s1" in2="grain" operator="in" result="body0" />
    {/* basah-dalam-basah: warna sedikit bergeser hangat/dingin dari noise RGB */}
    <feTurbulence type="fractalNoise" baseFrequency={0.006 * z} numOctaves={2} seed={o.seed + 31} result="hue" />
    <feComposite in="body0" in2="hue" operator="arithmetic" k1={o.hue} k2={1 - o.hue / 2} k3={0} k4={0} result="body" />
    <feComponentTransfer in="shape" result="dk">
      <feFuncR type="linear" slope={o.dark} />
      <feFuncG type="linear" slope={o.dark} />
      <feFuncB type="linear" slope={o.dark * 1.05} />
    </feComponentTransfer>
    <feComposite in="dk" in2="edge" operator="in" result="rim0" />
    <feComposite in="rim0" in2="bloom" operator="in" result="rim" />
    {o.halo > 0 ? <feMorphology in="A" operator="dilate" radius={o.halo / z} result="Ad" /> : null}
    {o.halo > 0 ? <feFlood floodColor={PAPER} floodOpacity={0.78} result="pf" /> : null}
    {o.halo > 0 ? <feComposite in="pf" in2="Ad" operator="in" result="halo" /> : null}
    <feMerge>
      {o.halo > 0 ? <feMergeNode in="halo" /> : null}
      <feMergeNode in="body" />
      <feMergeNode in="rim" />
    </feMerge>
  </filter>
);

/** Garis tinta di siluet: alpha dilebarkan lalu dikurangi aslinya = cincin. Diputus noise supaya longgar. */
const outlineFilter = (id: string, z: number, boil: number, width: number) => (
  <filter id={id} key={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency={0.03 * z} numOctaves={2} seed={40 + boil} result="n" />
    <feDisplacementMap in="SourceAlpha" in2="n" scale={6 / z} xChannelSelector="R" yChannelSelector="G" result="a" />
    <feMorphology in="a" operator="dilate" radius={width / Math.sqrt(z)} result="d" />
    <feComposite in="d" in2="a" operator="out" result="ring" />
    <feTurbulence type="fractalNoise" baseFrequency={0.016 * z} numOctaves={2} seed={70 + boil} result="bn" />
    <feColorMatrix in="bn" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 0 0 0 -1.8" result="brk" />
    <feComposite in="ring" in2="brk" operator="in" result="ring2" />
    <feFlood floodColor={INK} floodOpacity={0.92} />
    <feComposite in2="ring2" operator="in" />
  </filter>
);

/** Satu set filter untuk satu kamera. sfx unik per kamera, z = zoom kamera. */
export const PaintDefs: React.FC<{ sfx: string; z: number; frame: number }> = ({ sfx, z, frame }) => {
  const boil = Math.floor(frame / 3) % 4; // garis digambar ulang 10 fps, siklus 4 gambar
  return (
    <>
      {washFilter(`wa-${sfx}`, z, { warp: 11, edge: 6, rim: 1.9, dark: 0.58, bloom: [0.68, 1], grain: 0.88, seed: 3, halo: 0, hue: 0.3 })}
      {washFilter(`wb-${sfx}`, z, { warp: 6, edge: 4, rim: 2.2, dark: 0.6, bloom: [0.93, 1.06], grain: 0.9, seed: 5, halo: 2.3, hue: 0.16 })}
      <filter id={`ws-${sfx}`} x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={0.015 * z} numOctaves={2} seed={9} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={22 / z} xChannelSelector="R" yChannelSelector="G" result="s" />
        <feGaussianBlur in="s" stdDeviation={5 / z} result="b" />
        <feTurbulence type="fractalNoise" baseFrequency={0.01 * z} numOctaves={2} seed={19} result="n2" />
        <feColorMatrix in="n2" type="matrix" values={alphaMap(0.45, 1)} result="bloom" />
        <feComposite in="b" in2="bloom" operator="in" />
      </filter>
      {outlineFilter(`ol-${sfx}`, z, boil, 1.9)}
      {outlineFilter(`ot-${sfx}`, z, boil, 1.1)}
      <filter id={`ik-${sfx}`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={0.045 * z} numOctaves={2} seed={30 + boil} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={4 / z} xChannelSelector="R" yChannelSelector="G" result="l" />
        <feTurbulence type="fractalNoise" baseFrequency={0.35 * z} numOctaves={1} seed={12} result="g" />
        <feColorMatrix in="g" type="matrix" values={alphaMap(0.55, 1.1)} result="ga" />
        <feComposite in="l" in2="ga" operator="in" />
      </filter>
      {/* hujan: goresan kuas tipis yang bergetar dan berbutir */}
      <filter id={`rn-${sfx}`} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={0.05 * z} numOctaves={2} seed={50 + boil} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={4 / z} xChannelSelector="R" yChannelSelector="G" result="l" />
        <feGaussianBlur in="l" stdDeviation={0.7 / z} result="b" />
        <feTurbulence type="fractalNoise" baseFrequency={0.5 * z} numOctaves={1} seed={14} result="g" />
        <feColorMatrix in="g" type="matrix" values={alphaMap(0.45, 1.1)} result="ga" />
        <feComposite in="b" in2="ga" operator="in" />
      </filter>
      {/* pantulan di jalan basah: diseret tegak, bergelombang mendatar, buram */}
      <filter id={`rf-${sfx}`} x="-10%" y="-10%" width="120%" height="140%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={`${0.006 * z} ${0.07 * z}`} numOctaves={2} seed={61} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={26 / z} xChannelSelector="R" yChannelSelector="G" result="d" />
        <feGaussianBlur in="d" stdDeviation={`${1.5 / z} ${9 / z}`} />
      </filter>
    </>
  );
};
