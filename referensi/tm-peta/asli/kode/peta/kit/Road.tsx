import React from "react";
import { C, BODY } from "./tokens";
import { ROAD_W, Road as RoadT, RoadClass } from "./mapdata";
import { polyStr, useMap } from "./camera";
import { pointAtLen, strokeToPolygon, cumLengths } from "./geom";

const FILL: Record<RoadClass, string> = { arterial: C.arterial, collector: C.collector, lane: C.lane };
const CASE: Record<RoadClass, string> = { arterial: C.arterialCasing, collector: C.casing, lane: C.casing };

/**
 * Jalan dengan hierarki: tepi (casing) dulu untuk semua jalan, lalu isi, lalu garis tengah jalan raya.
 * Urutan ini membuat simpang terlihat menyatu seperti peta cetak.
 */
export const Roads: React.FC<{ roads: RoadT[] }> = ({ roads }) => {
  const { project } = useMap();
  const order: RoadClass[] = ["lane", "collector", "arterial"];
  const sorted = [...roads].sort((a, b) => order.indexOf(a.cls) - order.indexOf(b.cls));
  return (
    <g>
      {sorted.map((r, i) => (
        <polygon key={`c${i}`} points={polyStr(project, strokeToPolygon(r.pts, ROAD_W[r.cls] + 8))} fill={CASE[r.cls]} />
      ))}
      {sorted.map((r, i) => (
        <polygon key={`f${i}`} points={polyStr(project, strokeToPolygon(r.pts, ROAD_W[r.cls]))} fill={FILL[r.cls]} />
      ))}
      {sorted
        .filter((r) => r.cls === "arterial")
        .map((r, i) => (
          <polyline
            key={`m${i}`}
            points={polyStr(project, r.pts)}
            fill="none"
            stroke={C.centerLine}
            strokeWidth={2.5}
            strokeDasharray="14 12"
          />
        ))}
    </g>
  );
};

/** Nama jalan menempel searah jalan, selalu terbaca tegak. `at` = 0..1 sepanjang jalan. */
export const RoadName: React.FC<{ road: RoadT; at?: number; opacity?: number }> = ({ road, at = 0.5, opacity = 1 }) => {
  const { project, cam } = useMap();
  if (!road.name) return null;
  const L = cumLengths(road.pts);
  const p = pointAtLen(road.pts, L[L.length - 1] * at);
  const a = project(p.x, p.y);
  const b = project(p.x + p.dx * 20, p.y + p.dy * 20);
  let ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  if (ang > 90) ang -= 180;
  if (ang < -90) ang += 180;
  const size = Math.max(15, Math.min(30, (road.cls === "arterial" ? 22 : 18) * a.k * cam.zoom));
  return (
    <text
      x={a.x}
      y={a.y}
      transform={`rotate(${ang} ${a.x} ${a.y})`}
      textAnchor="middle"
      dominantBaseline="central"
      fontFamily={BODY}
      fontWeight={800}
      fontSize={size}
      fill={C.ink2}
      stroke={road.cls === "arterial" ? C.arterial : C.white}
      strokeWidth={size * 0.28}
      paintOrder="stroke"
      letterSpacing={1}
      opacity={opacity}
    >
      {road.name}
    </text>
  );
};
