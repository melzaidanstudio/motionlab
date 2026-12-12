/**
 * Kertas sketsa: warna dasar putih gading dan serat halus.
 * Gigi kertas (bintik kertas di arsiran) TIDAK lagi ditaburkan rata di atas seluruh gambar: itu membuat bidang
 * paling gelap penuh "salju" putih. Gigi kertas sekarang dipasang per shot lewat filter `toothMid` (lihat
 * marks.tsx), yang hanya memecah nada tengah. Di sini tinggal serat kertas yang sangat halus.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAPER, PAPER_LIGHT } from "./pencil";

export const PaperBase: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${PAPER_LIGHT} 0%, ${PAPER} 70%, #e2dccf 100%)` }} />
);

/**
 * Serat kertas, taruh paling atas (di atas gambar dan teks).
 * `speckle` = bintik gigi rata di seluruh layar (cara lama, hanya untuk adegan siang yang terang).
 */
export const PaperTooth: React.FC<{ width: number; height: number; strength?: number; speckle?: boolean }> = ({ width, height, strength = 0.6, speckle = false }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="tooth" filterUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
          <feTurbulence type="fractalNoise" baseFrequency="1.5 1.1" numOctaves={2} seed={7} result="n" />
          <feColorMatrix
            in="n"
            type="matrix"
            values={`0 0 0 0 0.955  0 0 0 0 0.94  0 0 0 0 0.91  ${9 * strength} 0 0 0 ${-5.0 * strength}`}
          />
          <feComponentTransfer>
            <feFuncA type="linear" slope={0.75} />
          </feComponentTransfer>
        </filter>
        <filter id="fiber" filterUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.03" numOctaves={3} seed={3} result="f" />
          <feColorMatrix in="f" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.42  0 0 0 0 0.38  0.9 0 0 0 -0.38" />
        </filter>
      </defs>
      {speckle && <rect x={0} y={0} width={width} height={height} filter="url(#tooth)" />}
      <rect x={0} y={0} width={width} height={height} filter="url(#fiber)" opacity={0.3} />
    </svg>
  </AbsoluteFill>
);
