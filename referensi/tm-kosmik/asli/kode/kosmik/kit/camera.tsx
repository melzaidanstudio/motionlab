/**
 * Kamera + transisi.
 * - <Stage>: satu <svg> 1080x1920 dengan KDefs; isi lapisanmu; vinyet otomatis.
 * - cam(...): transform kamera dunia: taruh titik dunia `at` di titik layar `to`, zoom z.  <g transform={cam(...)}>
 * - camPath(f, keys): kamera mulus di antara keyframe {f, x, y, z} (easing inOut cubic) -> {x, y, z}.
 * - <Scenes>: daftar adegan dengan transisi khas gaya ini:
 *     "zoomIn"  = adegan lama menyelam ke titik `focus` (skala naik besar), adegan baru membesar dari kecil
 *                 (pakai untuk "masuk ke" planet/sel/benda);
 *     "zoomOut" = kebalikannya (mundur ke gambaran besar);
 *     "fade"    = larut 10 frame; "cut" = potong.
 *   Transisi milik adegan yang KELUAR (`out`). Lama transisi ~12 frame di sekitar batas `to`.
 */
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { KDefs, Vignette } from "./space";
import { H, W } from "./palette";

export const Stage: React.FC<{ children: React.ReactNode; vignette?: boolean }> = ({ children, vignette = true }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
    <KDefs />
    {children}
    {vignette && <Vignette />}
  </svg>
);

/** Titik dunia `at` tampil di titik layar `to` dengan zoom z. */
export const cam = (at: [number, number], z = 1, to: [number, number] = [540, 960]) =>
  `translate(${to[0]} ${to[1]}) scale(${z}) translate(${-at[0]} ${-at[1]})`;

export type CamKey = { f: number; x: number; y: number; z: number };
export const camPath = (f: number, keys: CamKey[]): CamKey => {
  if (f <= keys[0].f) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f <= b.f) {
      const t = ramp(f, a.f, b.f);
      // zoom diinterpolasi secara logaritmik supaya terasa mulus
      return { f, x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), t)) };
    }
  }
  return keys[keys.length - 1];
};
export const camOf = (k: CamKey, to: [number, number] = [540, 960]) => cam([k.x, k.y], k.z, to);

/** Getar kecil (benturan, ledakan). */
export const shake = (f: number, amp: number) => `translate(${Math.sin(f * 2.3) * amp} ${Math.cos(f * 2.9) * amp * 0.7})`;

export type SceneDef = {
  from: number;
  to: number;
  el: (f: number) => React.ReactNode;
  out?: "zoomIn" | "zoomOut" | "fade" | "cut";
  /** titik layar tujuan zoom keluar (zoomIn) */
  focus?: [number, number];
};

const T = 7; // setengah durasi transisi

export const Scenes: React.FC<{ f: number; list: SceneDef[] }> = ({ f, list }) => (
  <AbsoluteFill style={{ isolation: "isolate", zIndex: 0 }}>
    {list.map((sc, i) => {
      const prev = list[i - 1];
      const pk = prev?.out ?? "cut";
      const ok = sc.out ?? "cut";
      const inPad = i === 0 || pk === "cut" ? 0 : T;
      const outPad = i === list.length - 1 || ok === "cut" ? 0 : T;
      if (f < sc.from - inPad || f >= sc.to + outPad) return null;
      let scale = 1;
      let op = 1;
      let origin = "50% 50%";
      // masuk
      if (inPad && f < sc.from + T) {
        const t = ramp(f, sc.from - T, sc.from + T, Easing.out(Easing.cubic));
        op = ramp(f, sc.from - T, sc.from + 1);
        if (pk === "zoomIn") scale = lerp(0.45, 1, t);
        if (pk === "zoomOut") scale = lerp(2.6, 1, t);
      }
      // keluar
      if (outPad && f >= sc.to - T) {
        const t = ramp(f, sc.to - T, sc.to + T, Easing.in(Easing.cubic));
        op = Math.min(op, ok === "zoomOut" ? 1 - ramp(f, sc.to - T, sc.to + 1) : 1 - ramp(f, sc.to - 1, sc.to + T));
        if (ok === "zoomIn") {
          scale = lerp(1, 4.5, t);
          const fc = sc.focus ?? [540, 960];
          origin = `${fc[0]}px ${fc[1]}px`;
        }
        if (ok === "zoomOut") scale = lerp(1, 0.7, t);
      }
      return (
        <AbsoluteFill key={i} style={{ opacity: op, transform: `scale(${scale})`, transformOrigin: origin, zIndex: outPad && f >= sc.to - T ? 2 : 1 }}>
          {sc.el(f)}
        </AbsoluteFill>
      );
    })}
    {/* kilau putih singkat di setiap batas zoom */}
    {list.map((sc, i) => {
      if (!sc.out || sc.out === "cut" || sc.out === "fade" || i === list.length - 1) return null;
      const d = Math.abs(f - sc.to + 0.5);
      if (d > 5) return null;
      return <AbsoluteFill key={`fl${i}`} style={{ background: "#FFF6E0", opacity: 0.28 * (1 - d / 5), zIndex: 3 }} />;
    })}
  </AbsoluteFill>
);
