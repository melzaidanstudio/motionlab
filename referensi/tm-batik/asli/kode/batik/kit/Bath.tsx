import React from "react";
import { random } from "remotion";
import { beadD, beads, ellipse, polyD, Pt } from "./geom";
import { KREM, NILA } from "./palette";
import { Steam } from "./Hand";

/**
 * Bak celup dilihat dari depan: cairan naik menutupi kain lalu turun lagi.
 * Digambar dengan bahasa batik: bidang warna rata + garis ombak krem bermanik (seperti garis malam).
 * kind "nila" = pewarna nila; "air" = air mendidih untuk nglorod (gelembung + uap).
 * level = y permukaan (koordinat induk). x0..x1 = lebar bak.
 */
export const Bath: React.FC<{ kind: "nila" | "air"; level: number; x0: number; x1: number; bottom: number; frame: number }> = ({
  kind,
  level,
  x0,
  x1,
  bottom,
  frame,
}) => {
  if (level >= bottom) return null;
  const surf = (y: number, amp: number, k: number): Pt[] => {
    const pts: Pt[] = [];
    for (let x = x0; x <= x1; x += 12) pts.push([x, y + Math.sin(x * 0.03 + frame * 0.25 + k) * amp + Math.sin(x * 0.011 - frame * 0.1) * amp * 0.7]);
    return pts;
  };
  const top = surf(level, 7, 0);
  const body = polyD([...top, [x1, bottom], [x0, bottom]]);
  const color = kind === "nila" ? NILA.deep : KREM;
  const op = kind === "nila" ? 0.8 : 0.16;
  let lines = beadD(beads(top, 3.4, "bs" + kind, 3));
  for (let k = 1; k <= 24; k++) {
    const y = level + (k <= 3 ? k * 46 : 138 + (k - 3) * 74);
    if (y < bottom - 10) lines += beadD(beads(surf(y, 5, k * 1.7).slice(1 + (k % 3), -1 - ((k + 1) % 3)), 2.2, "bl" + kind + k, 4.5));
  }
  // isen cecek di antara garis ombak (air digambar sebagai motif)
  let cecek = "";
  for (let k = 0; k < 20; k++) {
    const y = level + 172 + k * 74;
    if (y > bottom - 10) break;
    for (let x = x0 + ((k % 2) * 30) + 20; x < x1; x += 60) cecek += beadD([{ x, y: y + Math.sin(x * 0.03 + frame * 0.25 + k) * 3, r: 3 }]);
  }
  let bubbles = "";
  if (kind === "air") {
    for (let i = 0; i < 26; i++) {
      const ph = (frame * 0.03 + random("bb" + i)) % 1;
      const x = x0 + random("bx" + i) * (x1 - x0);
      const y = bottom - ph * (bottom - level) * 1.02;
      if (y < level + 6) continue;
      const r = 5 + random("br" + i) * 9;
      bubbles += beadD(beads(ellipse(x + Math.sin(ph * 9 + i) * 6, y, r, r, 0, 16), 1.6, "bbr" + i, 2.6));
    }
  }
  return (
    <g>
      <path d={body} fill={color} opacity={op} />
      {kind === "nila" ? <path d={body} fill={NILA.ink} opacity={0.3} /> : null}
      <path d={lines} fill={KREM} opacity={kind === "nila" ? 0.75 : 0.85} />
      {cecek ? <path d={cecek} fill={KREM} opacity={kind === "nila" ? 0.45 : 0.5} /> : null}
      {bubbles ? <path d={bubbles} fill={KREM} opacity={0.8} /> : null}
      {kind === "air"
        ? [0.15, 0.4, 0.65, 0.88].map((t, i) => <Steam key={i} x={x0 + (x1 - x0) * t} y={level - 6} frame={frame + i * 13} amount={0.7} n={2} h={56} />)
        : null}
    </g>
  );
};
