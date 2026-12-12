/**
 * Panggung: kelir (kain), blencong (satu lampu), kamera, dan "World" yang menggambar adegan dua kali:
 * sekali sebagai bayangan di kain (gelap, tajam di inti, lembut di tepi), sekali sebagai boneka berwarna.
 */
import React, { createContext, useContext } from "react";
import { Easing, interpolate, random } from "remotion";
import { noise2D } from "@remotion/noise";
import { Pfx, Pt, SharedDefs, usePid } from "./core";

export const STAGE = { x0: 24, x1: 1056, y0: 262, y1: 1390 };
export const SC = { x: 540, y: (STAGE.y0 + STAGE.y1) / 2 };
export const LAMP = { x: 540, y: 196 };

// ------------------------------------------------------------------ kamera
export type Cam = { cx: number; cy: number; s: number };
export const camStr = (c: Cam) => `translate(${SC.x},${SC.y}) scale(${c.s}) translate(${-c.cx},${-c.cy})`;
export const toWorld = (c: Cam, x: number, y: number): Pt => ({ x: (x - SC.x) / c.s + c.cx, y: (y - SC.y) / c.s + c.cy });
export const toScreen = (c: Cam, p: Pt): Pt => ({ x: (p.x - c.cx) * c.s + SC.x, y: (p.y - c.cy) * c.s + SC.y });

/** kamera dari kunci-kunci [frame, cam]; antar kunci ber-easing sinus (tidak pernah potong keras) */
export const camKeys = (f: number, keys: [number, Cam][]): Cam => {
  const fr = keys.map((k) => k[0]);
  const opt = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const, easing: Easing.inOut(Easing.sin) };
  // interpolasi per ruas supaya easing berlaku di tiap perpindahan
  let i = 0;
  while (i < keys.length - 2 && f > fr[i + 1]) i++;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  if (a === b) return a[1];
  const t = interpolate(f, [a[0], b[0]], [0, 1], opt);
  // skala dicampur secara logaritmik: zoom terasa rata
  const s = Math.exp(Math.log(a[1].s) + (Math.log(b[1].s) - Math.log(a[1].s)) * t);
  return { cx: a[1].cx + (b[1].cx - a[1].cx) * t, cy: a[1].cy + (b[1].cy - a[1].cy) * t, s };
};

/** getar kelir kecil (hentakan) yang cepat reda */
export const shake = (f: number, at: number, amp = 6, len = 12): Pt => {
  const t = f - at;
  if (t < 0 || t > len) return { x: 0, y: 0 };
  const k = (1 - t / len) ** 2;
  return { x: Math.sin(t * 2.7) * amp * k, y: Math.cos(t * 3.3) * amp * 0.6 * k };
};

/** lampu berkedip lembut: dua lapis noise lambat, tidak pernah menyentak */
export const flicker = (f: number) => noise2D("blencong", f * 0.06, 0) * 0.6 + noise2D("blencong2", f * 0.17, 3) * 0.4;

// ------------------------------------------------------------------ bayangan
type ShadowInfo = { shadow: boolean; lamp: Pt };
export const ShadowCtx = createContext<ShadowInfo>({ shadow: false, lamp: { x: 540, y: 196 } });
export const useShadow = () => useContext(ShadowCtx);

export type WorldProps = {
  cam: Cam;
  id: string;
  f: number;
  render: (shadow: boolean) => React.ReactNode;
  /** jarak boneka dari kelir: makin besar, bayangan makin besar dan bergeser. Default 1. */
  throwK?: number;
};

/**
 * Adegan = bayangan + boneka. Bayangan diperbesar dari titik lampu (benda makin jauh dari lampu,
 * makin bergeser), ikut bergoyang dengan nyala api.
 */
export const World: React.FC<WorldProps> = ({ cam, id, f, render, throwK = 1 }) => {
  const lw = toWorld(cam, LAMP.x, LAMP.y);
  const fl = flicker(f);
  const k = 1 + (0.075 + fl * 0.006) * throwK;
  const ox = fl * 4;
  return (
    <g transform={camStr(cam)}>
      <g filter="url(#wy-shadow)" transform={`translate(${lw.x + ox},${lw.y + 10 * throwK}) scale(${k}) translate(${-lw.x},${-lw.y})`}>
        <ShadowCtx.Provider value={{ shadow: true, lamp: lw }}>
          <Pfx.Provider value={`${id}s`}>{render(true)}</Pfx.Provider>
        </ShadowCtx.Provider>
      </g>
      <ShadowCtx.Provider value={{ shadow: false, lamp: lw }}>
        <Pfx.Provider value={`${id}c`}>{render(false)}</Pfx.Provider>
      </ShadowCtx.Provider>
    </g>
  );
};

/**
 * Boneka yang diangkat menjauhi kelir (mendekat ke lampu): di lapis bayangan diperbesar dan
 * dikaburkan sesuai `z` (0 = menempel kain, 1 = dekat lampu, bayangan raksasa kabur).
 * Di lapis warna tidak berubah. Ini alat utama "teater bayangan".
 */
export const Depth: React.FC<{ z: number; name: string; children: React.ReactNode }> = ({ z, name, children }) => {
  const { shadow, lamp } = useShadow();
  const fid = usePid(`dz-${name}`);
  if (!shadow || z <= 0.001) return <>{children}</>;
  const k = 1 + z * 0.45;
  return (
    <g>
      <filter id={fid} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation={z * 9} />
      </filter>
      <g filter={`url(#${fid})`} transform={`translate(${lamp.x},${lamp.y}) scale(${k}) translate(${-lamp.x},${-lamp.y})`}>
        {children}
      </g>
    </g>
  );
};

/** hanya di lapis warna (uap, cahaya, teks di benda yang tidak berbayang) */
export const ColorOnly: React.FC<{ children: React.ReactNode }> = ({ children }) => (useShadow().shadow ? null : <>{children}</>);

// ------------------------------------------------------------------ defs bersama panggung
export type LightMix = { center: string; mid: string; edge: string };

export const StageDefs: React.FC<{ light: LightMix; fl: number; shadowAlpha?: number }> = ({ light, fl, shadowAlpha = 0.86 }) => (
  <>
    <SharedDefs />
    <clipPath id="wy-stage">
      <rect x={STAGE.x0} y={STAGE.y0} width={STAGE.x1 - STAGE.x0} height={STAGE.y1 - STAGE.y0} />
    </clipPath>
    {/* bayangan: inti tajam (tatahan terbaca) + penumbra lembut, warna coklat-hitam */}
    <filter id="wy-shadow" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values={`0 0 0 0 0.07  0 0 0 0 0.035  0 0 0 0 0.03  0 0 0 ${shadowAlpha} 0`} result="a" />
      <feGaussianBlur in="a" stdDeviation={1.6 + fl * 0.3} result="core" />
      <feGaussianBlur in="a" stdDeviation={13} result="soft" />
      <feComponentTransfer in="soft" result="soft2">
        <feFuncA type="linear" slope={0.5} />
      </feComponentTransfer>
      <feMerge>
        <feMergeNode in="soft2" />
        <feMergeNode in="core" />
      </feMerge>
    </filter>
    <filter id="wy-fiber" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.003 0.16" numOctaves={2} seed={7} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.18  0 0 0 0 0.06  1.8 0 0 0 -0.75" />
    </filter>
    <filter id="wy-blur6" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={6} />
    </filter>
    <filter id="wy-blur8" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={9} />
    </filter>
    <radialGradient id="wy-light" cx={LAMP.x} cy={LAMP.y + 160} r={1500} gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor={light.center} />
      <stop offset="0.42" stopColor={light.mid} />
      <stop offset="1" stopColor={light.edge} />
    </radialGradient>
    <radialGradient id="wy-lampglow" cx={LAMP.x} cy={LAMP.y} r={420} gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="#ffd88a" stopOpacity="0.9" />
      <stop offset="0.35" stopColor="#ffb85a" stopOpacity="0.35" />
      <stop offset="1" stopColor="#ff9a3a" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="wy-sun" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#ffd98a" stopOpacity="0.95" />
      <stop offset="0.25" stopColor="#ffb860" stopOpacity="0.5" />
      <stop offset="1" stopColor="#ff8a40" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="wy-beam" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#ffe6a8" stopOpacity="0.1" />
      <stop offset="0.6" stopColor="#ffd27a" stopOpacity="0.45" />
      <stop offset="1" stopColor="#ffbe5a" stopOpacity="0.15" />
    </linearGradient>
    <radialGradient id="wy-inner" cx="0.4" cy="0.6" r="0.75">
      <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.95" />
      <stop offset="0.6" stopColor="#ffbe5a" stopOpacity="0.55" />
      <stop offset="1" stopColor="#c86a20" stopOpacity="0.2" />
    </radialGradient>
    <radialGradient id="wy-flame" cx="0.5" cy="0.75" r="0.6">
      <stop offset="0" stopColor="#fff6c8" />
      <stop offset="0.5" stopColor="#ffb440" />
      <stop offset="1" stopColor="#d8501a" />
    </radialGradient>
    <linearGradient id="wy-gun" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stopColor="#5c1408" />
      <stop offset="0.45" stopColor="#9a2c12" />
      <stop offset="0.8" stopColor="#c45a1c" />
      <stop offset="1" stopColor="#e89a3a" />
    </linearGradient>
    <linearGradient id="wy-velvet" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#120604" />
      <stop offset="1" stopColor="#4a0f0a" />
    </linearGradient>
    <linearGradient id="wy-bar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2a140a" />
      <stop offset="0.5" stopColor="#170a05" />
      <stop offset="1" stopColor="#0e0603" />
    </linearGradient>
    <linearGradient id="wy-gedebog" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3a3a1a" />
      <stop offset="0.3" stopColor="#8e9256" />
      <stop offset="0.5" stopColor="#a2a06a" />
      <stop offset="0.8" stopColor="#6a6a34" />
      <stop offset="1" stopColor="#242410" />
    </linearGradient>
    <radialGradient id="wy-gong" cx="0.4" cy="0.35" r="0.75">
      <stop offset="0" stopColor="#9a6a24" />
      <stop offset="0.7" stopColor="#3a220a" />
      <stop offset="1" stopColor="#1a0e04" />
    </radialGradient>
    <radialGradient id="wy-floorlight" cx="540" cy="1460" r="620" gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="#ffb860" stopOpacity="0.3" />
      <stop offset="1" stopColor="#ff9a3a" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="wy-floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#24110a" />
      <stop offset="0.5" stopColor="#0c0604" />
      <stop offset="1" stopColor="#040202" />
    </linearGradient>
    <linearGradient id="wy-cloth" x1="0" y1="0" x2="1" y2="0">
      {Array.from({ length: 9 }).map((_, i) => (
        <stop key={i} offset={i / 8} stopColor={i % 2 ? "#efdcb2" : "#f6e7c4"} />
      ))}
    </linearGradient>
  </>
);

/** kain kelir polos (dipanggil di dalam clip panggung, sebelum World) */
export const KelirCloth: React.FC = () => (
  <>
    <rect x={0} y={0} width={1080} height={1920} fill="url(#wy-cloth)" />
    <rect x={0} y={0} width={1080} height={1920} fill="url(#wy-weave)" />
  </>
);

/** cahaya blencong di atas semua boneka: multiply (warna & jatuh-terang) + pendar + debu */
export const KelirLight: React.FC<{ f: number; fl: number; warm: number; dust?: number }> = ({ f, fl, warm, dust = 1 }) => {
  const bright = 0.06 + fl * 0.035;
  return (
    <>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#wy-light)" style={{ mixBlendMode: "multiply" }} />
      <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={Math.max(0, 0.05 - bright)} />
      <rect x={0} y={0} width={1080} height={1920} fill="url(#wy-lampglow)" opacity={0.28 + fl * 0.08} style={{ mixBlendMode: "screen" }} />
      {dust > 0 ? <Debu f={f} warm={warm} amount={dust} /> : null}
    </>
  );
};

/** debu berkilau di sorot blencong */
export const Debu: React.FC<{ f: number; warm: number; amount?: number }> = ({ f, warm, amount = 1 }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: 34 }).map((_, i) => {
      const bx = 120 + random(`dx${i}`) * 840;
      const by = 300 + random(`dy${i}`) * 1000;
      const sp = 0.25 + random(`ds${i}`) * 0.5;
      const y = ((by - f * sp - 260 + 2000) % 1130) + 262;
      const x = bx + Math.sin(f * 0.02 + i) * 18;
      const near = Math.max(0, 1 - Math.hypot(x - 540, y - 380) / 900);
      const tw = 0.5 + 0.5 * Math.sin(f * 0.11 + i * 1.7);
      return (
        <circle key={i} cx={x} cy={y} r={1.2 + random(`dr${i}`) * 2.2} fill="#ffe4a8" opacity={(0.15 + 0.55 * tw) * near * (0.5 + warm * 0.5) * amount} />
      );
    })}
  </g>
);
