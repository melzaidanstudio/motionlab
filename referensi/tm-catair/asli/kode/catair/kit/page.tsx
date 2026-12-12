/**
 * Halaman kertas: vinyet ilustrasi bertepi basah, transisi cat merembes, cipratan margin,
 * butir kertas cold-press. Semua di ruang layar (1080x1920), tidak ikut kamera.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Pt } from "./paint";

export type Rect = { x0: number; y0: number; x1: number; y1: number };

/** Vinyet setinggi layar: ilustrasi memenuhi 9:16, hanya tepi kertas tipis yang tersisa. */
export const FULL_PAGE: Rect = { x0: 24, y0: 44, x1: 1056, y1: 1876 };

/** Jalur tepi vinyet: kotak membulat bergelombang. Digeser noise di filter `edgewarp`. */
export const vignettePath = (v: Rect): string => {
  const w = v.x1 - v.x0;
  const h = v.y1 - v.y0;
  return `M ${v.x0 + 120} ${v.y0 + 30}
    C ${v.x0 + w * 0.36} ${v.y0 - 10} ${v.x1 - w * 0.36} ${v.y0 + 18} ${v.x1 - 110} ${v.y0 + 24}
    C ${v.x1 - 10} ${v.y0 + 40} ${v.x1 + 4} ${v.y0 + 160} ${v.x1 - 8} ${v.y0 + h * 0.28}
    C ${v.x1 - 20} ${v.y0 + h * 0.55} ${v.x1 + 6} ${v.y1 - h * 0.25} ${v.x1 - 24} ${v.y1 - 110}
    C ${v.x1 - 50} ${v.y1 - 10} ${v.x1 - w * 0.3} ${v.y1 + 4} ${v.x0 + w * 0.5} ${v.y1 - 14}
    C ${v.x0 + w * 0.25} ${v.y1 - 4} ${v.x0 + 40} ${v.y1 + 6} ${v.x0 + 18} ${v.y1 - 130}
    C ${v.x0 - 4} ${v.y1 - h * 0.32} ${v.x0 + 14} ${v.y0 + h * 0.42} ${v.x0 + 10} ${v.y0 + 220}
    C ${v.x0 + 8} ${v.y0 + 90} ${v.x0 + 40} ${v.y0 + 40} ${v.x0 + 120} ${v.y0 + 30} Z`;
};

/** Jari-jari lingkaran rembesan untuk t 0..1 (cukup untuk menutup layar dari titik mana pun). */
export const bleedRadius = (t: number) => 60 + 2150 * Math.pow(t, 1.15);

/** Filter halaman. Pasang sekali di <defs>. */
export const PageFilters: React.FC = () => (
  <>
    <filter id="edgewarp" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="2" seed="4" result="n1" />
      <feDisplacementMap in="SourceGraphic" in2="n1" scale="70" xChannelSelector="R" yChannelSelector="G" result="d1" />
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="8" result="n2" />
      <feDisplacementMap in="d1" in2="n2" scale="24" xChannelSelector="R" yChannelSelector="G" result="d2" />
      <feGaussianBlur in="d2" stdDeviation="4" />
    </filter>
    <filter id="bleedwarp" filterUnits="userSpaceOnUse" x="-600" y="-600" width="2280" height="3120" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.005" numOctaves="2" seed="21" result="n1" />
      <feDisplacementMap in="SourceGraphic" in2="n1" scale="220" xChannelSelector="R" yChannelSelector="G" result="d1" />
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="5" result="n2" />
      <feDisplacementMap in="d1" in2="n2" scale="40" xChannelSelector="R" yChannelSelector="G" result="d2" />
      <feGaussianBlur in="d2" stdDeviation="3" />
    </filter>
    <filter id="splat" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.2" numOctaves="2" seed="6" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="s" />
      <feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="A" />
      <feGaussianBlur in="A" stdDeviation="1.2" result="Ab" />
      <feComposite in="A" in2="Ab" operator="arithmetic" k2="2" k3="-2" result="e" />
      <feComponentTransfer in="s" result="dk">
        <feFuncR type="linear" slope="0.6" />
        <feFuncG type="linear" slope="0.6" />
        <feFuncB type="linear" slope="0.6" />
      </feComponentTransfer>
      <feComposite in="dk" in2="e" operator="in" result="rim" />
      <feMerge>
        <feMergeNode in="s" />
        <feMergeNode in="rim" />
      </feMerge>
    </filter>
    {/* efek halaman: pigmen mengumpul di tepi vinyet + cat menipis di puncak butir kertas */}
    <filter id="pagefx" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="A" />
      <feGaussianBlur in="A" stdDeviation="9" result="Ab" />
      <feComposite in="A" in2="Ab" operator="arithmetic" k1="0" k2="1.5" k3="-1.5" k4="0" result="edge" />
      <feComponentTransfer in="SourceGraphic" result="dk">
        <feFuncR type="linear" slope="0.62" />
        <feFuncG type="linear" slope="0.6" />
        <feFuncB type="linear" slope="0.66" />
      </feComponentTransfer>
      <feComposite in="dk" in2="edge" operator="in" result="rim" />
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="4" seed="3" result="pn" />
      <feColorMatrix in="pn" type="matrix" values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1" result="pg" />
      <feComposite in="SourceGraphic" in2="pg" operator="arithmetic" k1="-0.3" k2="1.13" k3="0" k4="0" result="thin" />
      <feMerge>
        <feMergeNode in="thin" />
        <feMergeNode in="rim" />
      </feMerge>
    </filter>
  </>
);

export const VignetteMask: React.FC<{ id: string; v: Rect }> = ({ id, v }) => (
  <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">
    <rect width="1080" height="1920" fill="#000" />
    <g filter="url(#edgewarp)">
      <path d={vignettePath(v)} fill="#fff" />
    </g>
  </mask>
);

/** Masker cat merembes: lingkaran membesar dari `origin`, tepinya digeser noise besar. */
export const BleedMask: React.FC<{ id: string; origin: Pt; t: number }> = ({ id, origin, t }) => (
  <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">
    <rect width="1080" height="1920" fill="#000" />
    <g filter="url(#bleedwarp)">
      <circle cx={origin.x} cy={origin.y} r={bleedRadius(t)} fill="#fff" />
    </g>
  </mask>
);

/** Cincin pigmen basah di depan rembesan. */
export const BleedRing: React.FC<{ origin: Pt; t: number; color: string; vig: string }> = ({ origin, t, color, vig }) => (
  <g filter="url(#bleedwarp)" mask={`url(#${vig})`}>
    <circle cx={origin.x} cy={origin.y} r={bleedRadius(t)} fill="none" stroke={color} strokeWidth={24} opacity={0.45 * (1 - t)} />
  </g>
);

export type Dot = [number, number, number, string];
export const DEFAULT_DOTS: Dot[] = [
  [40, 1460, 7, "#5C6AA8"], [58, 1486, 3.5, "#5C6AA8"], [30, 1500, 2.5, "#5C6AA8"],
  [1036, 64, 6, "#E89A5E"], [1012, 40, 3, "#E89A5E"], [1050, 92, 2.5, "#E89A5E"],
  [1040, 1890, 8, "#C8665B"], [1016, 1906, 3.5, "#C8665B"],
  [70, 30, 4, "#7FA28A"], [96, 18, 2, "#7FA28A"],
];

/** Cipratan cat kecil di margin kertas. Statis. */
export const Splatter: React.FC<{ dots?: Dot[] }> = ({ dots = DEFAULT_DOTS }) => (
  <g filter="url(#splat)">
    {dots.map(([x, y, r, c], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill={c} opacity={0.75} />
    ))}
  </g>
);

/** Tekstur kertas cold-press di atas segalanya (multiply), statis seperti kertas sungguhan. */
export const PaperGrain: React.FC<{ height?: number }> = ({ height = 1920 }) => (
  <AbsoluteFill style={{ mixBlendMode: "multiply", pointerEvents: "none" }}>
    <svg width={1080} height={height}>
      <defs>
        <filter id="paper" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height={height}>
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="4" seed="3" result="n" />
          <feDiffuseLighting in="n" surfaceScale="1.5" diffuseConstant="1.18" lightingColor="#FFFDF7" result="l">
            <feDistantLight azimuth="235" elevation="58" />
          </feDiffuseLighting>
          <feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves="2" seed="13" result="m" />
          <feColorMatrix in="m" type="matrix" values="0 0 0 0 1  0 0 0 0 0.97  0 0 0 0 0.92  0.5 0 0 0 -0.12" result="mott" />
          <feBlend in="mott" in2="l" mode="multiply" />
        </filter>
      </defs>
      <rect width={1080} height={height} filter="url(#paper)" />
    </svg>
  </AbsoluteFill>
);
