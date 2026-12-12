/**
 * Permukaan dunia: meja kayu gelap (`Desk`) dan papan gabus berbingkai (`Cork`).
 * Keduanya digambar di koordinat DUNIA (di dalam <g transform={camT(cam)}>), jadi ikut bergerak bersama kamera.
 * Buat besar (mis. x -1200..2400) supaya kamera tidak pernah melihat tepinya.
 */
import React from "react";
import { D } from "./palette";
import { hash, hs } from "./util";

/** Meja kayu: gradasi papan + serat bergelombang + 2 mata kayu + sambungan papan. */
export const Desk: React.FC<{ x?: number; y?: number; w?: number; h?: number; seed?: number; tone?: number }> = ({
  x = -1400,
  y = -1400,
  w = 4000,
  h = 5200,
  seed = 1,
  tone = 0,
}) => {
  const plank = 420;
  const planks = Math.ceil(w / plank);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={D.desk1} />
      {Array.from({ length: planks }, (_, i) => (
        <rect key={`p${i}`} x={x + i * plank} y={y} width={plank} height={h} fill={i % 2 ? D.desk0 : D.desk2} opacity={0.25 + 0.25 * hash(seed + i) + tone * 0.1} />
      ))}
      {Array.from({ length: planks * 9 }, (_, i) => {
        const gx = x + (i / 9) * plank + hash(seed * 3 + i) * 30;
        const amp = 6 + hash(seed + i * 2) * 16;
        const per = 700 + hash(seed + i * 5) * 900;
        let d = `M${gx.toFixed(0)} ${y}`;
        for (let yy = y; yy <= y + h; yy += 120) d += ` L${(gx + Math.sin((yy + i * 97) / per * Math.PI * 2) * amp).toFixed(1)} ${yy}`;
        return <path key={`g${i}`} d={d} stroke={D.grain} strokeWidth={1 + hash(seed + i * 9) * 3} fill="none" opacity={0.18 + hash(i * 1.7) * 0.25} />;
      })}
      {Array.from({ length: planks }, (_, i) => (
        <line key={`s${i}`} x1={x + i * plank} y1={y} x2={x + i * plank} y2={y + h} stroke="#120904" strokeWidth={4} opacity={0.6} />
      ))}
      {[0, 1, 2].map((k) => {
        const kx = x + w * (0.25 + 0.3 * k) + hs(seed + k) * 100;
        const ky = y + h * (0.3 + 0.25 * k);
        return (
          <g key={`k${k}`} opacity={0.35}>
            <ellipse cx={kx} cy={ky} rx={26} ry={60} fill="none" stroke={D.grain} strokeWidth={4} />
            <ellipse cx={kx} cy={ky} rx={12} ry={30} fill={D.grain} opacity={0.6} />
          </g>
        );
      })}
    </g>
  );
};

/** Papan gabus dengan bingkai kayu. Paku + benang merah ditaruh di atasnya (lihat marks.tsx). */
export const Cork: React.FC<{ x: number; y: number; w: number; h: number; frame?: number }> = ({ x, y, w, h, frame = 46 }) => (
  <g>
    <rect x={x - frame} y={y - frame} width={w + frame * 2} height={h + frame * 2} rx={8} fill="#5A3A22" filter="url(#shL)" />
    <rect x={x - frame + 8} y={y - frame + 8} width={w + frame * 2 - 16} height={h + frame * 2 - 16} rx={6} fill="none" stroke="#7C5534" strokeWidth={6} />
    <rect x={x} y={y} width={w} height={h} fill={D.cork0} />
    <rect x={x} y={y} width={w} height={h} fill={D.cork1} opacity={0.35} />
    <rect x={x} y={y} width={w} height={h} fill="url(#cork)" />
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#3D2412" strokeWidth={10} opacity={0.5} />
  </g>
);
