import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";

/**
 * Kamera 2D: pan (x,y) + zoom, dengan lapisan parallax.
 * Dunia memakai satuan piksel layar pada zoom 1. Titik pusat layar = (540,960).
 * Lapisan berkedalaman `depth` (0 = langit diam, 1 = bidang tokoh, >1 = latar depan)
 * bergeser sebanding depth dan ikut zoom sebagian -> kesan ruang.
 */
export type Cam = { x: number; y: number; zoom: number; rot?: number };

export const W = 1080;
export const H = 1920;

const CamCtx = createContext<Cam>({ x: 540, y: 960, zoom: 1 });
export const useCam = () => useContext(CamCtx);

export const Camera: React.FC<{ cam: Cam; children: React.ReactNode; bg?: string }> = ({ cam, children, bg }) => (
  <CamCtx.Provider value={cam}>
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        {children}
      </svg>
    </AbsoluteFill>
  </CamCtx.Provider>
);

/** Transformasi satu lapisan. Benda di dalamnya ditulis dalam koordinat dunia. */
export const layerTransform = (cam: Cam, depth: number) => {
  const z = 1 + (cam.zoom - 1) * Math.min(1, depth) + (depth > 1 ? (depth - 1) * 0.35 * cam.zoom : 0);
  const cx = W / 2 + (cam.x - W / 2) * depth;
  const cy = H / 2 + (cam.y - H / 2) * Math.min(depth, 1.2);
  return `translate(${W / 2} ${H / 2}) rotate(${(cam.rot ?? 0) * Math.min(1, depth)}) scale(${z}) translate(${-cx} ${-cy})`;
};

export const Layer: React.FC<{ depth: number; children: React.ReactNode }> = ({ depth, children }) => {
  const cam = useCam();
  return <g transform={layerTransform(cam, depth)}>{children}</g>;
};

/** Titik dunia (bidang tokoh, depth 1) -> layar. Dipakai untuk ekor balon kata. */
export const toScreen = (cam: Cam, p: readonly [number, number]): [number, number] => [
  (p[0] - cam.x) * cam.zoom + W / 2,
  (p[1] - cam.y) * cam.zoom + H / 2,
];

/**
 * Jalur kamera dari kunci-kunci [frame, {x,y,zoom}], ber-easing halus antar kunci.
 * Kunci dengan `cut` = true... tidak ada: gaya ini tidak memakai potong keras.
 */
export const camPath = (frame: number, keys: readonly (readonly [number, Cam])[]): Cam => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, a] = keys[i];
    const [f1, b] = keys[i + 1];
    if (frame <= f1) {
      const t = interpolate(frame, [f0, f1], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, zoom: a.zoom + (b.zoom - a.zoom) * t, rot: (a.rot ?? 0) + ((b.rot ?? 0) - (a.rot ?? 0)) * t };
    }
  }
  return keys[keys.length - 1][1];
};

/** Guncangan kecil (benturan): amplitudo menurun selama `len` frame setelah `at`. */
export const shake = (frame: number, at: number, len = 10, amp = 10): [number, number] => {
  const k = frame - at;
  if (k < 0 || k > len) return [0, 0];
  const a = amp * (1 - k / len);
  return [Math.sin(k * 2.7) * a, Math.cos(k * 3.3) * a * 0.6];
};
