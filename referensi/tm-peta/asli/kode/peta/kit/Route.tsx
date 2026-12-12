import React from "react";
import { Easing, interpolate } from "remotion";
import { C } from "./tokens";
import { useMap } from "./camera";
import { P, cumLengths, pointAtLen, slicePolyline } from "./geom";

/** Kemajuan 0..1 sebuah rute pada frame tertentu (dipakai Route dan Vehicle supaya sinkron). */
export const routeProgress = (frame: number, start: number, dur: number) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

/** Panjang rute dalam satuan dunia. */
export const routeLength = (pts: P[]) => {
  const L = cumLengths(pts);
  return L[L.length - 1];
};

/**
 * Garis rute yang menggambar dirinya: tepi putih, isi warna, kepala bulat bercahaya,
 * lalu setelah selesai ada titik-titik putih yang mengalir menunjukkan arah.
 */
export const Route: React.FC<{
  pts: P[];
  start: number;
  dur: number;
  color?: string;
  width?: number;
  /** 0..1 untuk memudarkan rute lama */
  opacity?: number;
}> = ({ pts, start, dur, color = C.route, width = 12, opacity = 1 }) => {
  const { project, frame, cam } = useMap();
  if (frame < start) return null;
  const p = routeProgress(frame, start, dur);
  const total = routeLength(pts);
  const part = slicePolyline(pts, total * p);
  // titik per 20 satuan supaya garis ikut perspektif dengan halus
  const dense: P[] = [];
  for (let s = 0; s <= total * p; s += 20) dense.push(pointAtLen(pts, s));
  dense.push(part[part.length - 1]);
  const scr = dense.map((q) => project(q.x, q.y));
  const d = scr.map((q, i) => `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" ");
  const w = width * Math.max(0.75, Math.min(1.3, cam.zoom + 0.2));
  const head = scr[scr.length - 1];
  const done = p >= 1;
  return (
    <g opacity={opacity}>
      <path d={d} fill="none" stroke="rgba(42,40,56,0.18)" strokeWidth={w + 14} strokeLinecap="round" strokeLinejoin="round" transform="translate(0 5)" />
      <path d={d} fill="none" stroke={C.white} strokeWidth={w + 10} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      {done ? (
        <path
          d={d}
          fill="none"
          stroke={C.white}
          strokeWidth={w * 0.38}
          strokeLinecap="round"
          strokeDasharray={`0.1 ${w * 2.6}`}
          strokeDashoffset={-frame * 2.2}
          opacity={0.9}
        />
      ) : (
        <g>
          <circle cx={head.x} cy={head.y} r={w * 1.6 + Math.sin(frame * 0.5) * 2} fill={color} opacity={0.3} />
          <circle cx={head.x} cy={head.y} r={w * 0.9} fill={C.white} stroke={color} strokeWidth={4} />
        </g>
      )}
      {/* titik awal rute */}
      <circle cx={scr[0].x} cy={scr[0].y} r={w * 0.75} fill={C.white} stroke={color} strokeWidth={4} />
    </g>
  );
};
