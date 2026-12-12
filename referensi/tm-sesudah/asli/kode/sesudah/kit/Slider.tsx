import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene } from "./scene";
import { C } from "./tokens";
import { lineXAt, rightOfLine } from "./motion";

/**
 * SLIDER sebelum-sesudah. SEBELUM di kiri garis, SESUDAH di kanan garis.
 * pos 0..1 = posisi garis (0 = semua SESUDAH, 1 = semua SEBELUM).
 * tilt = miring garis dalam derajat (0 = tegak, 12 = diagonal ringan).
 * knobY 0..1 = tinggi kenop di garis.
 * Komponen ini mengisi kotaknya (pakai di dalam Card). Tangan digambar terpisah di level frame
 * memakai `sliderKnob()` supaya lengannya bisa keluar dari kartu.
 */
export const Slider: React.FC<{ scene: Scene; frame: number; pos: number; tilt?: number; knobY?: number; handle?: number; grab?: number }> = ({
  scene,
  frame,
  pos,
  tilt = 0,
  knobY = 0.5,
  handle = 1,
  grab = 0,
}) => {
  const { w, h } = scene;
  const cx = pos * w;
  const cy = knobY * h;
  const Before = scene.before;
  const After = scene.after;
  const xt = lineXAt(cx, cy, tilt, 0);
  const xb = lineXAt(cx, cy, tilt, h);
  const kr = 54 * (1 + grab * 0.12);
  return (
    <AbsoluteFill>
      <AbsoluteFill>
        <Before frame={frame} w={w} h={h} />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: rightOfLine(w, h, cx, cy, tilt) }}>
        <After frame={frame} w={w} h={h} />
      </AbsoluteFill>
      {handle > 0 && (
        <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: handle }}>
          <line x1={xt} y1={0} x2={xb} y2={h} stroke="rgba(46,42,59,0.25)" strokeWidth={16} />
          <line x1={xt} y1={0} x2={xb} y2={h} stroke="#FFFFFF" strokeWidth={9} />
          <g transform={`translate(${cx} ${cy})`}>
            <circle r={kr + 10} fill={C.fresh} opacity={0.25 * grab} />
            <circle r={kr} fill="#FFFFFF" stroke={C.ink} strokeWidth={6} />
            <path d="M-14 -18 L-32 0 L-14 18 Z M14 -18 L32 0 L14 18 Z" fill={C.ink} />
          </g>
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** Posisi kenop slider dalam koordinat frame (untuk menaruh ujung jari tangan). */
export const sliderKnob = (card: { x: number; y: number }, scene: Scene, pos: number, knobY = 0.5) => ({
  x: card.x + pos * scene.w,
  y: card.y + knobY * scene.h,
});
