import React from "react";

/**
 * Filter SVG gaya kapur. Pasang sekali di tiap <svg> (lewat <Board/>).
 * Semua noise memakai userSpaceOnUse, jadi butir kapur menempel di papan dan tidak berkedip.
 *
 * kp-chalk : garis kapur pecah-pecah (lubang butir) + tepi sedikit bergerigi
 * kp-halo  : debu kapur tipis di sekitar garis
 * kp-side  : kapur dimiringkan (arsiran lebar bergaris)
 * kp-ghost : bekas hapusan (blur melebar ke arah gosokan)
 */
export const ChalkDefs: React.FC<{ w?: number; h?: number }> = ({ w = 1080, h = 1920 }) => {
  const box = { filterUnits: "userSpaceOnUse" as const, x: -300, y: -300, width: w + 600, height: h + 600 };
  return (
    <defs>
      <filter id="kp-chalk" {...box} colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.9 0.6" numOctaves={2} seed={4} result="g" />
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.6 0 0 0 -1.15" result="holes" />
        <feComposite in="SourceGraphic" in2="holes" operator="in" result="broken" />
        <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={9} result="warp" />
        <feDisplacementMap in="broken" in2="warp" scale={6} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      {/* untuk tulisan kecil: butir sama, gerigi lebih halus supaya tetap terbaca di layar HP */}
      <filter id="kp-chalk-fine" {...box} colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.9 0.6" numOctaves={2} seed={4} result="g" />
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.2 0 0 0 -0.85" result="holes" />
        <feComposite in="SourceGraphic" in2="holes" operator="in" result="broken" />
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={9} result="warp" />
        <feDisplacementMap in="broken" in2="warp" scale={2.5} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="kp-halo" {...box} colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={5} result="b" />
        <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves={1} seed={17} result="g" />
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -1.2" result="specks" />
        <feComposite in="b" in2="specks" operator="in" />
      </filter>
      <filter id="kp-side" {...box} colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.7 0.07" numOctaves={3} seed={23} result="g" />
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4.2 0 0 0 -1.75" result="streaks" />
        <feComposite in="SourceGraphic" in2="streaks" operator="in" result="s" />
        <feGaussianBlur in="s" stdDeviation={0.7} />
      </filter>
      <filter id="kp-ghost" {...box}>
        <feGaussianBlur stdDeviation="11 4" />
      </filter>
      <filter id="kp-soft" {...box}>
        <feGaussianBlur stdDeviation={14} />
      </filter>
      <filter id="kp-board-mottle" x={0} y={0} width={w} height={h} filterUnits="userSpaceOnUse">
        <feTurbulence type="fractalNoise" baseFrequency="0.0045 0.009" numOctaves={4} seed={31} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.9  0 0 0 0 0.95  0 0 0 0 0.9  0.55 0 0 0 -0.2" />
      </filter>
      <filter id="kp-board-grain" x={0} y={0} width={w} height={h} filterUnits="userSpaceOnUse">
        <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves={2} seed={41} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.4 0 0 0 -1.32" />
      </filter>
      <filter id="kp-wood" x={0} y={0} width={w} height={h} filterUnits="userSpaceOnUse">
        <feTurbulence type="fractalNoise" baseFrequency="0.004 0.18" numOctaves={3} seed={5} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0 0.03  1.3 0 0 0 -0.45" result="grainc" />
        <feComposite in="grainc" in2="SourceGraphic" operator="in" result="g2" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="g2" />
        </feMerge>
      </filter>
    </defs>
  );
};
