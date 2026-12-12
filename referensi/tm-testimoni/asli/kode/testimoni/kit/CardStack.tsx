import React from "react";
import { EASE_IO, clamp01, lerp } from "./motion";

/**
 * Tumpukan kartu yang dikocok. `items[0]` mulai di paling atas.
 * Tiap waktu di `shuffles` (frame lokal) kartu teratas meluncur keluar ke kanan,
 * berputar, lalu masuk lagi di paling bawah; kartu lain naik satu tingkat.
 */
export const CardStack: React.FC<{
  items: React.ReactNode[];
  t: number;
  shuffles: number[];
  dur?: number;
  width: number;
  spread?: number;
}> = ({ items, t, shuffles, dur = 26, width, spread = 26 }) => {
  const n = items.length;
  // urutan sesudah kocokan yang sudah selesai
  let order = items.map((_, i) => i);
  let active = -1;
  let p = 0;
  for (const s of shuffles) {
    if (t >= s + dur) order = [...order.slice(1), order[0]];
    else if (t >= s) {
      active = order[0];
      p = clamp01((t - s) / dur);
    }
  }
  const tilt = [-3, 2.5, -1.5, 3.5, -2.5, 1.5];
  const depthOf = (idx: number): number => {
    const d = order.indexOf(idx);
    if (active < 0) return d;
    if (idx === active) return lerp(0, n - 1, EASE_IO(clamp01((p - 0.35) / 0.65)));
    return lerp(d, d - 1, EASE_IO(clamp01((p - 0.2) / 0.6)));
  };
  const zOf = (idx: number): number => {
    if (idx === active) return p < 0.5 ? 100 : 0;
    return 50 - order.indexOf(idx);
  };
  return (
    <div style={{ position: "relative", width }}>
      {items.map((node, idx) => {
        const d = depthOf(idx);
        let x = 0;
        let rot = tilt[idx % tilt.length] * Math.min(1, d);
        if (idx === active) {
          const out = Math.sin(Math.PI * clamp01(p / 0.9));
          x = out * width * 0.72;
          rot += out * 14;
        }
        return (
          <div
            key={idx}
            style={{
              position: idx === 0 ? "relative" : "absolute",
              left: 0,
              top: 0,
              width,
              zIndex: zOf(idx),
              transformOrigin: "50% 100%",
              transform: `translate(${x}px, ${-d * spread}px) rotate(${rot}deg) scale(${1 - d * 0.045})`,
              filter: `brightness(${1 - Math.min(d, 3) * 0.04})`,
            }}
          >
            {node}
          </div>
        );
      })}
    </div>
  );
};
