/**
 * Semua gradien + filter bersama. Dipasang sekali per <svg> oleh <Frame>.
 * id yang tersedia: sky, moonDisk, moonTint, moonHalo, rayFade, streak, farBld, nearBld, haze, water, ground,
 * plaza, shaftLit, shaftShade, glow, pool, vignette, moonClip, lavaGlow, sunDisk, sunHalo, stoneLit, stoneShade, mist,
 * filter: b1 b2 b6 b18 b40 (blur), moonTex, grain (berubah tiap frame).
 */
import React from "react";

export const Defs: React.FC<{ f: number; sky: string[] }> = ({ f, sky }) => (
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={sky[0]} />
      <stop offset="0.2" stopColor={sky[1]} />
      <stop offset="0.36" stopColor={sky[2]} />
      <stop offset="0.47" stopColor={sky[3]} />
      <stop offset="0.56" stopColor={sky[4]} />
      <stop offset="0.61" stopColor={sky[5]} />
    </linearGradient>
    <radialGradient id="moonDisk" cx="0.42" cy="0.38" r="0.7">
      <stop offset="0" stopColor="#FFFDF6" />
      <stop offset="0.55" stopColor="#FBEFE0" />
      <stop offset="0.9" stopColor="#EBCFC6" />
      <stop offset="1" stopColor="#D9B4B9" />
    </radialGradient>
    <linearGradient id="moonTint" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.35" stopColor="#FF9E6E" stopOpacity="0" />
      <stop offset="1" stopColor="#FF8A5C" stopOpacity="0.55" />
    </linearGradient>
    <radialGradient id="moonHalo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0.28" stopColor="#FFF1DC" stopOpacity="0.85" />
      <stop offset="0.4" stopColor="#FFD1B8" stopOpacity="0.38" />
      <stop offset="0.65" stopColor="#F59AB0" stopOpacity="0.12" />
      <stop offset="1" stopColor="#F59AB0" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="rayFade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="900">
      <stop offset="0.1" stopColor="#FFF4E0" stopOpacity="0.55" />
      <stop offset="1" stopColor="#FFF4E0" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="streak" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
      <stop offset="0.35" stopColor="#FFF3F8" stopOpacity="0.55" />
      <stop offset="0.7" stopColor="#FFFFFF" stopOpacity="0.95" />
      <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="farBld" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7E4E88" />
      <stop offset="1" stopColor="#A25E86" />
    </linearGradient>
    <linearGradient id="nearBld" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3F2550" />
      <stop offset="1" stopColor="#1E1029" />
    </linearGradient>
    <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFB98A" stopOpacity="0" />
      <stop offset="0.6" stopColor="#FFB08A" stopOpacity="0.45" />
      <stop offset="1" stopColor="#F28E8E" stopOpacity="0.7" />
    </linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#5A3360" />
      <stop offset="1" stopColor="#1C0F26" />
    </linearGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#170C1D" />
      <stop offset="1" stopColor="#0C0611" />
    </linearGradient>
    <radialGradient id="plaza" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#8E6C86" stopOpacity="0.95" />
      <stop offset="0.6" stopColor="#5B3F5E" stopOpacity="0.8" />
      <stop offset="1" stopColor="#2A1730" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="shaftLit" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFF8EE" />
      <stop offset="0.6" stopColor="#F4E0D2" />
      <stop offset="1" stopColor="#D9BCC0" />
    </linearGradient>
    <linearGradient id="shaftShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#D3B2C4" />
      <stop offset="1" stopColor="#7E5878" />
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFF6DA" stopOpacity="1" />
      <stop offset="0.25" stopColor="#FFD58A" stopOpacity="0.75" />
      <stop offset="1" stopColor="#FF9E5A" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="pool" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFE2A8" stopOpacity="0.7" />
      <stop offset="1" stopColor="#FFC27A" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.47" r="0.75">
      <stop offset="0.55" stopColor="#12051A" stopOpacity="0" />
      <stop offset="1" stopColor="#0A0210" stopOpacity="0.78" />
    </radialGradient>
    <clipPath id="moonClip">
      <circle cx="0" cy="0" r="100" />
    </clipPath>
    <filter id="b1" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="0.8" />
    </filter>
    <filter id="moonTex" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="4" seed="4" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.62  0 0 0 0 0.5  0 0 0 0 0.58  0 0 0 1.6 -0.7" />
    </filter>
    <filter id="b2" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2" />
    </filter>
    <filter id="b6" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
    <filter id="b18" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
    <filter id="b40" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="40" />
    </filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 9} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.5  0 0 0 1.4 -0.55" />
    </filter>
    {/* tambahan kit: lava, matahari, batu, kabut */}
    <radialGradient id="lavaGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFB060" stopOpacity="0.9" />
      <stop offset="1" stopColor="#FF5A20" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="sunDisk" cx="0.45" cy="0.42" r="0.6">
      <stop offset="0" stopColor="#FFFFF4" />
      <stop offset="0.6" stopColor="#FFF0C2" />
      <stop offset="1" stopColor="#FFC870" />
    </radialGradient>
    <radialGradient id="sunHalo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0.2" stopColor="#FFF4D0" stopOpacity="0.95" />
      <stop offset="0.38" stopColor="#FFC97A" stopOpacity="0.45" />
      <stop offset="0.7" stopColor="#F28A6A" stopOpacity="0.12" />
      <stop offset="1" stopColor="#F28A6A" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="stoneLit" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#9A8290" />
      <stop offset="1" stopColor="#56405A" />
    </linearGradient>
    <linearGradient id="stoneShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#4A3450" />
      <stop offset="1" stopColor="#24142C" />
    </linearGradient>
    <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFD8C0" stopOpacity="0" />
      <stop offset="0.5" stopColor="#FFC8B4" stopOpacity="0.55" />
      <stop offset="1" stopColor="#F0A8A8" stopOpacity="0" />
    </linearGradient>
  </defs>
);
