/**
 * <Defs/>: semua filter, pola, dan gradasi bersama. Dipasang SEKALI per <Stage> (kamera/stage sudah memasangnya).
 *
 * Bayangan:   filter="url(#shS)" kecil (kertas menempel), "url(#shM)" (kertas di atas kertas), "url(#shL)" (benda terangkat/jatuh)
 * Tinta:      filter="url(#ink)"   tepi tinta sedikit kasar (ketikan, tulisan tangan)
 *             filter="url(#stamp)" tinta stempel bolong-bolong
 *             filter="url(#marker)" goresan spidol sedikit bergerigi
 * Pola:       fill="url(#grain)" bintik kertas (tumpuk di atas kertas, opacity 0.5-1)
 *             fill="url(#cork)"  bintik papan gabus
 *             fill="url(#dots)"  raster titik (foto koran)
 * Gradasi:    url(#age) tepi kertas menguning, url(#lamp) cahaya lampu meja, url(#vig) vinyet
 */
import React from "react";
import { D } from "./palette";
import { hash } from "./util";

const specks = (n: number, size: number, seed: number, rMax: number, color: string, opMax: number) =>
  Array.from({ length: n }, (_, i) => (
    <circle
      key={i}
      cx={(hash(seed + i * 3.1) * size).toFixed(1)}
      cy={(hash(seed + i * 7.7) * size).toFixed(1)}
      r={(0.3 + hash(seed + i * 1.3) * rMax).toFixed(2)}
      fill={color}
      opacity={(0.15 + hash(seed + i * 5.9) * opMax).toFixed(2)}
    />
  ));

export const Defs: React.FC = () => (
  <defs>
    <filter id="shS" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#140A05" floodOpacity="0.45" />
    </filter>
    <filter id="shM" x="-15%" y="-15%" width="140%" height="140%">
      <feDropShadow dx="6" dy="12" stdDeviation="9" floodColor="#140A05" floodOpacity="0.5" />
    </filter>
    <filter id="shL" x="-25%" y="-25%" width="160%" height="160%">
      <feDropShadow dx="18" dy="34" stdDeviation="22" floodColor="#0E0603" floodOpacity="0.55" />
    </filter>
    <filter id="ink" x="-5%" y="-20%" width="110%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="marker" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="1" seed="9" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="stamp" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves="2" seed="5" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4 0 0 0 2.95" result="holes" />
      <feComposite in="SourceGraphic" in2="holes" operator="in" result="cut" />
      <feDisplacementMap in="cut" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
    <pattern id="grain" width="160" height="160" patternUnits="userSpaceOnUse">
      {specks(90, 160, 11, 0.9, "#5A4630", 0.35)}
      {specks(40, 160, 71, 0.6, "#FFFFFF", 0.4)}
    </pattern>
    <pattern id="cork" width="120" height="120" patternUnits="userSpaceOnUse">
      {specks(110, 120, 23, 1.8, D.corkDot, 0.6)}
      {specks(50, 120, 91, 1.4, "#E7B98A", 0.5)}
    </pattern>
    <pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse">
      <circle cx="4.5" cy="4.5" r="2.1" fill="#2B2A2E" />
    </pattern>
    <pattern id="dotsFine" width="6" height="6" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.2" fill="#2B2A2E" />
    </pattern>
    <radialGradient id="age" cx="50%" cy="45%" r="75%">
      <stop offset="0.55" stopColor={D.paperOld} stopOpacity="0" />
      <stop offset="1" stopColor="#B08A52" stopOpacity="0.45" />
    </radialGradient>
    <radialGradient id="lamp" cx="42%" cy="34%" r="70%">
      <stop offset="0" stopColor={D.lamp} stopOpacity="0.28" />
      <stop offset="0.5" stopColor={D.lamp} stopOpacity="0.08" />
      <stop offset="1" stopColor={D.lamp} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="vig" cx="50%" cy="46%" r="72%">
      <stop offset="0.5" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#0A0503" stopOpacity="0.72" />
    </radialGradient>
    <linearGradient id="curl" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.25" />
      <stop offset="0.7" stopColor="#FFFFFF" stopOpacity="0" />
      <stop offset="1" stopColor="#6B4A1E" stopOpacity="0.25" />
    </linearGradient>
    <radialGradient id="pinBall" cx="35%" cy="32%" r="70%">
      <stop offset="0" stopColor="#FF8A8A" />
      <stop offset="0.35" stopColor={D.pin} />
      <stop offset="1" stopColor="#6A0A10" />
    </radialGradient>
    <radialGradient id="glass" cx="40%" cy="35%" r="70%">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.22" />
      <stop offset="0.8" stopColor="#FFFFFF" stopOpacity="0.02" />
      <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.18" />
    </radialGradient>
  </defs>
);
