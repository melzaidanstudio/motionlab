import React from "react";
import { BODY, C, H, W } from "./tokens";
import { polyStr, useMap } from "./camera";
import { P, circlePts } from "./geom";
import { backOut, clamp01 } from "./color";

const grown = (frame: number, start: number, dur: number) => Math.max(0, backOut((frame - start) / dur, 1.2));

/**
 * Lingkaran radius antar yang meluas di tanah (ikut miring peta), garis putus-putus berputar pelan,
 * riak yang terus keluar, dan penggaris jari-jari dengan label jarak.
 * Taruh di prop `ground` MapView supaya gedung berdiri di atasnya.
 */
export const Radius: React.FC<{
  center: P;
  r: number;
  start: number;
  dur?: number;
  color?: string;
  rulerLabel?: string;
  /** sudut penggaris (derajat dunia, 0 = timur) */
  rulerAngle?: number;
  rulerHideAt?: number;
  /** "ground" = lingkaran saja (taruh di prop ground), "top" = penggaris + label saja (taruh sebagai anak, di atas gedung) */
  layer?: "ground" | "top" | "all";
}> = ({ center, r, start, dur = 40, color = C.radius, rulerLabel, rulerAngle = -20, rulerHideAt, layer = "all" }) => {
  const { project, frame } = useMap();
  const f = frame - start;
  if (f < 0) return null;
  const R = r * grown(frame, start, dur);
  const ring = circlePts(center, R, 96);
  const ripples: React.ReactNode[] = [];
  for (let k = 0; k < 3; k++) {
    const u = ((f - dur * 0.6 + k * 20) % 60) / 60;
    if (f < dur * 0.6 || u < 0) continue;
    ripples.push(
      <polygon
        key={k}
        points={polyStr(project, circlePts(center, r * (1 + u * 0.16), 72))}
        fill="none"
        stroke={color}
        strokeWidth={4}
        opacity={(1 - u) * 0.5}
      />,
    );
  }
  const ang = (rulerAngle * Math.PI) / 180;
  const edge = { x: center.x + Math.cos(ang) * R, y: center.y + Math.sin(ang) * R };
  const c = project(center.x, center.y);
  const e = project(edge.x, edge.y);
  const rulerT = clamp01((f - dur * 0.5) / 14) * (rulerHideAt === undefined ? 1 : 1 - clamp01((frame - rulerHideAt) / 8));
  const mid = { x: c.x + (e.x - c.x) * 0.62, y: c.y + (e.y - c.y) * 0.62 };
  const fs = 40;
  const pw = (rulerLabel?.length ?? 0) * fs * 0.62 + 40;
  return (
    <g>
      {layer !== "top" ? (
        <g>
      <polygon points={polyStr(project, ring)} fill={color} fillOpacity={0.2} />
      {ripples}
      <polygon
        points={polyStr(project, ring)}
        fill="none"
        stroke={color}
        strokeWidth={7}
        strokeDasharray="24 14"
        strokeDashoffset={-frame * 1.2}
        strokeLinejoin="round"
      />
        </g>
      ) : null}
      {layer !== "ground" && rulerLabel && rulerT > 0 ? (
        <g opacity={rulerT}>
          <line x1={c.x} y1={c.y} x2={c.x + (e.x - c.x) * rulerT} y2={c.y + (e.y - c.y) * rulerT} stroke={color} strokeWidth={6} strokeDasharray="2 12" strokeLinecap="round" />
          <circle cx={e.x} cy={e.y} r={10} fill={C.white} stroke={color} strokeWidth={5} />
          <g transform={`translate(${mid.x} ${mid.y}) scale(${backOut(rulerT, 2)})`}>
            <rect x={-pw / 2} y={-30} width={pw} height={60} rx={30} fill={color} stroke={C.white} strokeWidth={4} />
            <text y={2} textAnchor="middle" dominantBaseline="central" fontFamily={BODY} fontWeight={900} fontSize={fs} fill={C.white}>
              {rulerLabel}
            </text>
          </g>
        </g>
      ) : null}
    </g>
  );
};

/**
 * Meredupkan semua yang ada di LUAR radius, supaya area antar langsung terbaca.
 * Taruh sebagai anak MapView (di atas gedung).
 */
export const RadiusDim: React.FC<{ center: P; r: number; start: number; dur?: number; hideAt?: number; amount?: number }> = ({
  center,
  r,
  start,
  dur = 40,
  hideAt,
  amount = 0.55,
}) => {
  const { project, frame } = useMap();
  const t = clamp01((frame - start - dur * 0.4) / 16) * (hideAt === undefined ? 1 : 1 - clamp01((frame - hideAt) / 14));
  if (t <= 0) return null;
  const pts = circlePts(center, r * grown(frame, start, dur), 96).map((p) => project(p.x, p.y));
  const d = `M0 0 H${W} V${H} H0 Z M${pts.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" L")} Z`;
  return <path d={d} fill={C.paper} fillRule="evenodd" opacity={t * amount} />;
};
