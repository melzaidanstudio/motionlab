/**
 * Halaman kertas: vinyet ilustrasi bertepi basah, transisi cat merembes, butir kertas cold-press.
 * Semua di ruang layar (1080x1920), tidak ikut kamera.
 */
import React from "react";
import { AbsoluteFill } from "remotion";

/** Batas vinyet ilustrasi di layar. Caption tinggal di kertas di bawahnya. */
export const VIGNETTE = { x0: 34, y0: 96, x1: 1046, y1: 1336 };
/** Vinyet shot dekat: lebih pendek, seperti ilustrasi setengah halaman. */
export const VIGNETTE_CLOSE = { x0: 40, y0: 196, x1: 1040, y1: 1296 };
export const vignetteAt = (k: number) => ({
  x0: VIGNETTE.x0 + (VIGNETTE_CLOSE.x0 - VIGNETTE.x0) * k,
  y0: VIGNETTE.y0 + (VIGNETTE_CLOSE.y0 - VIGNETTE.y0) * k,
  x1: VIGNETTE.x1 + (VIGNETTE_CLOSE.x1 - VIGNETTE.x1) * k,
  y1: VIGNETTE.y1 + (VIGNETTE_CLOSE.y1 - VIGNETTE.y1) * k,
});

const R = (t: number) => 60 + 1550 * Math.pow(t, 1.15);

export const PageDefs: React.FC<{ frame: number; b2: number; b3: number }> = ({ b2, b3 }) => {
  const v = vignetteAt(b2);
  // tepi vinyet: kotak membulat + gumpalan, lalu digeser noise besar dan halus
  const vig = `M ${v.x0 + 120} ${v.y0 + 30}
    C ${v.x0 + 380} ${v.y0 - 10} ${v.x1 - 380} ${v.y0 + 18} ${v.x1 - 110} ${v.y0 + 24}
    C ${v.x1 - 10} ${v.y0 + 40} ${v.x1 + 4} ${v.y0 + 160} ${v.x1 - 8} ${v.y0 + 360}
    C ${v.x1 - 20} ${v.y0 + 700} ${v.x1 + 6} ${v.y1 - 300} ${v.x1 - 24} ${v.y1 - 110}
    C ${v.x1 - 50} ${v.y1 - 10} ${v.x1 - 300} ${v.y1 + 4} ${v.x0 + 520} ${v.y1 - 14}
    C ${v.x0 + 260} ${v.y1 - 4} ${v.x0 + 40} ${v.y1 + 6} ${v.x0 + 18} ${v.y1 - 130}
    C ${v.x0 - 4} ${v.y1 - 400} ${v.x0 + 14} ${v.y0 + 520} ${v.x0 + 10} ${v.y0 + 220}
    C ${v.x0 + 8} ${v.y0 + 90} ${v.x0 + 40} ${v.y0 + 40} ${v.x0 + 120} ${v.y0 + 30} Z`;
  return (
    <>
      <filter id="edgewarp" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="2" seed="4" result="n1" />
        <feDisplacementMap in="SourceGraphic" in2="n1" scale="90" xChannelSelector="R" yChannelSelector="G" result="d1" />
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="8" result="n2" />
        <feDisplacementMap in="d1" in2="n2" scale="26" xChannelSelector="R" yChannelSelector="G" result="d2" />
        <feGaussianBlur in="d2" stdDeviation="4" />
      </filter>
      <mask id="vig" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">
        <rect width="1080" height="1920" fill="#000" />
        <g filter="url(#edgewarp)">
          <path d={vig} fill="#fff" />
        </g>
      </mask>
      <filter id="bleedwarp" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1880" height="2720" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.005" numOctaves="2" seed="21" result="n1" />
        <feDisplacementMap in="SourceGraphic" in2="n1" scale="220" xChannelSelector="R" yChannelSelector="G" result="d1" />
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="5" result="n2" />
        <feDisplacementMap in="d1" in2="n2" scale="40" xChannelSelector="R" yChannelSelector="G" result="d2" />
        <feGaussianBlur in="d2" stdDeviation="3" />
      </filter>
      <mask id="bleed2" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">
        <rect width="1080" height="1920" fill="#000" />
        <g filter="url(#bleedwarp)">
          <circle cx={600} cy={760} r={R(b2)} fill="#fff" />
        </g>
      </mask>
      <mask id="bleed3" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">
        <rect width="1080" height="1920" fill="#000" />
        <g filter="url(#bleedwarp)">
          <circle cx={800} cy={830} r={R(b3)} fill="#fff" />
        </g>
      </mask>
      <g id="bleedring2" filter="url(#bleedwarp)" mask="url(#vig)">
        <circle cx={600} cy={760} r={R(b2)} fill="none" stroke="#6C4E7A" strokeWidth={22} opacity={0.45 * (1 - b2)} />
      </g>
      <g id="bleedring3" filter="url(#bleedwarp)" mask="url(#vig)">
        <circle cx={800} cy={830} r={R(b3)} fill="none" stroke="#9A5A3C" strokeWidth={22} opacity={0.45 * (1 - b3)} />
      </g>
      <filter id="splat" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.2" numOctaves="2" seed="6" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="s" />
        <feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="A" />
        <feGaussianBlur in="A" stdDeviation="1.2" result="Ab" />
        <feComposite in="A" in2="Ab" operator="arithmetic" k2="2" k3="-2" result="e" />
        <feComponentTransfer in="s" result="dk"><feFuncR type="linear" slope="0.6" /><feFuncG type="linear" slope="0.6" /><feFuncB type="linear" slope="0.6" /></feComponentTransfer>
        <feComposite in="dk" in2="e" operator="in" result="rim" />
        <feMerge><feMergeNode in="s" /><feMergeNode in="rim" /></feMerge>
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
        {/* granulasi: pigmen mengendap di lembah kertas (noise sama persis dengan tekstur kertas) */}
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
};

/** Cipratan cat kecil di margin kertas: tanda tangan buku cat air. Statis, posisi tetap. */
export const Splatter: React.FC = () => {
  const dots: [number, number, number, string][] = [
    [70, 1395, 7, "#5C6AA8"], [92, 1418, 3.5, "#5C6AA8"], [58, 1430, 2.5, "#5C6AA8"],
    [1010, 82, 6, "#E89A5E"], [988, 60, 3, "#E89A5E"], [1032, 112, 2.5, "#E89A5E"],
    [1000, 1560, 9, "#C8665B"], [1024, 1586, 4, "#C8665B"], [976, 1590, 2.5, "#C8665B"],
    [120, 60, 4, "#7FA28A"], [146, 44, 2, "#7FA28A"],
  ];
  return (
    <g filter="url(#splat)">
      {dots.map(([x, y, r, c], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={c} opacity={0.75} />
      ))}
    </g>
  );
};

/** Tekstur kertas cold-press di atas segalanya (multiply), statis seperti kertas sungguhan. */
export const PaperGrain: React.FC = () => (
  <AbsoluteFill style={{ mixBlendMode: "multiply", pointerEvents: "none" }}>
    <svg width={1080} height={1920}>
      <defs>
        <filter id="paper" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="4" seed="3" result="n" />
          <feDiffuseLighting in="n" surfaceScale="1.5" diffuseConstant="1.18" lightingColor="#FFFDF7" result="l">
            <feDistantLight azimuth="235" elevation="58" />
          </feDiffuseLighting>
          <feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves="2" seed="13" result="m" />
          <feColorMatrix in="m" type="matrix" values="0 0 0 0 1  0 0 0 0 0.97  0 0 0 0 0.92  0.5 0 0 0 -0.12" result="mott" />
          <feBlend in="mott" in2="l" mode="multiply" />
        </filter>
      </defs>
      <rect width={1080} height={1920} filter="url(#paper)" />
    </svg>
  </AbsoluteFill>
);
