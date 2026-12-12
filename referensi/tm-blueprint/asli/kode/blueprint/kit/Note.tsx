// Caption gaya cetak biru: "kartu catatan" di layar (tidak ikut kamera), bingkai tergambar, label nomor
// kecil, teks diketik cepat. Taruh di dalam `overlay` Sheet. Satu catatan = 1-2 baris, ganti tiap 2-3 detik.
import React from "react";
import { interpolate } from "remotion";
import { C, COND, MONO } from "./palette";
import { Line, parseRich } from "./draw";

export type NoteSpec = { from: number; to: number; tag: string; text: string };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const Note: React.FC<{ frame: number; note: NoteSpec; index: number; x?: number; y?: number; w?: number; size?: number }> = ({
  frame,
  note,
  index,
  x = 64,
  y = 292,
  w = 952,
  size = 64,
}) => {
  const f = frame - note.from;
  if (frame < note.from || frame >= note.to) return null;
  const tBox = clamp01(f / 9);
  const out = interpolate(frame, [note.to - 7, note.to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lines = note.text.split("\n");
  const h = 86 + lines.length * size * 1.08;
  const corner = 22;
  const box = `M${x + corner} ${y}H${x + w}V${y + h}H${x}V${y + corner}Z`;
  // huruf diketik ~3 per frame setelah kotak tergambar
  let budget = Math.max(0, (f - 5) * 3.2);
  return (
    <g opacity={out}>
      <path d={box} fill="#0A2C50" opacity={0.9 * tBox} />
      <Line d={box} t={tBox} w={3} />
      <path d={`M${x + 8} ${y + h - 8}h26M${x + w - 8} ${y + 8}v26`} stroke={C.cyan} strokeWidth={3} opacity={tBox} />
      <text x={x + 34} y={y + 50} fontFamily={MONO} fontSize={28} fontWeight={600} letterSpacing="0.14em" fill={C.cyan} opacity={tBox}>
        {`CATATAN ${String(index).padStart(2, "0")} · ${note.tag}`}
      </text>
      <path d={`M${x + 34} ${y + 66}H${x + w - 34}`} stroke={C.faint} strokeWidth={1.4} opacity={0.5 * tBox} />
      {lines.map((ln, i) => {
        const segs = parseRich(ln, C.line);
        return (
          <text key={i} x={x + 34} y={y + 66 + size * 1.02 * (i + 1)} fontFamily={COND} fontSize={size} fontWeight={600} letterSpacing="0.01em">
            {segs.map((s, k) => {
              const n = Math.max(0, Math.min(s.s.length, Math.floor(budget)));
              budget -= s.s.length;
              return (
                <tspan key={k} fill={s.c}>
                  {s.s.slice(0, n)}
                </tspan>
              );
            })}
          </text>
        );
      })}
    </g>
  );
};
