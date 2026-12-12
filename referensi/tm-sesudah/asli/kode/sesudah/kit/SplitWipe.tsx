import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene } from "./scene";
import { lerp, lineXAt, rightOfLine } from "./motion";
import { FoamEdge } from "./Foam";

/**
 * SPLITWIPE: dua cara membandingkan.
 *
 * mode "wipe": SESUDAH menyapu masuk dari kiri ke kanan di belakang garis miring yang berbusa
 *   (seperti dilap). progress 0..1. tilt derajat (diagonal 18-25 paling enak).
 *   Dapatkan posisi garis lewat `wipeLine()` untuk menaruh tangan + sikat di tepinya.
 *
 * mode "split": layar dibelah dua (axis "y" = atas SEBELUM, bawah SESUDAH; "x" = kiri/kanan).
 *   Tiap panel menampilkan lapisannya dengan titik fokus (fx, fy) di tengah panel, skala `zoom`.
 *   progress 0..1 membuka belahan dari satu gambar utuh menjadi dua panel bergaris putih.
 */
export const wipeLine = (scene: Scene, progress: number, tilt: number) => {
  const reach = (scene.h / 2) * Math.abs(Math.tan((tilt * Math.PI) / 180)) + 80;
  const cx = lerp(-reach, scene.w + reach, progress);
  const cy = scene.h / 2;
  return { cx, cy, xt: lineXAt(cx, cy, tilt, 0), xb: lineXAt(cx, cy, tilt, scene.h) };
};

export const SplitWipe: React.FC<{
  scene: Scene;
  frame: number;
  mode: "wipe" | "split";
  progress: number;
  tilt?: number;
  axis?: "x" | "y";
  focus?: { fx: number; fy: number; zoom: number };
  foam?: number;
  gap?: number;
}> = ({ scene, frame, mode, progress, tilt = 20, axis = "y", focus, foam = 1, gap = 14 }) => {
  const { w, h } = scene;
  const Before = scene.before;
  const After = scene.after;

  if (mode === "wipe") {
    const L = wipeLine(scene, progress, tilt);
    return (
      <AbsoluteFill>
        <AbsoluteFill>
          <After frame={frame} w={w} h={h} />
        </AbsoluteFill>
        <AbsoluteFill style={{ clipPath: rightOfLine(w, h, L.cx, L.cy, tilt) }}>
          <Before frame={frame} w={w} h={h} />
        </AbsoluteFill>
        <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
          <FoamEdge x1={L.xt} y1={-20} x2={L.xb} y2={h + 20} frame={frame} amount={foam * (progress > 0 && progress < 1 ? 1 : 0)} seed="wipe" size={36} />
        </svg>
      </AbsoluteFill>
    );
  }

  // split
  const f = focus ?? { fx: w / 2, fy: h / 2, zoom: 1 };
  const panelW = axis === "x" ? (w - gap) / 2 : w;
  const panelH = axis === "y" ? (h - gap) / 2 : h;
  const p = progress;
  const panel = (Layer: React.FC<{ frame: number; w: number; h: number }>, idx: 0 | 1) => {
    const px = axis === "x" ? idx * (panelW + gap) : 0;
    const py = axis === "y" ? idx * (panelH + gap) : 0;
    // dari utuh (p=0: lapisan di posisi asli) ke fokus di tengah panel (p=1)
    const z = lerp(1, f.zoom, p);
    const tx = lerp(-px, panelW / 2 - f.fx * z, p);
    const ty = lerp(-py, panelH / 2 - f.fy * z, p);
    return (
      <div style={{ position: "absolute", left: px, top: py, width: panelW, height: panelH, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${z})` }}>
          <Layer frame={frame} w={w} h={h} />
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ background: "#FFFFFF" }}>
      {panel(Before, 0)}
      {panel(After, 1)}
    </AbsoluteFill>
  );
};
