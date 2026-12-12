/**
 * Kursor tetikus: panah atau jam pasir, berjalan lewat titik kunci, klik dengan tanda tekan.
 *
 *   const path = [{ f: 0, x: 300, y: 500 }, { f: 30, x: 60, y: 90 }, { f: 40, x: 60, y: 90 }];
 *   const p = cursorAt(f, path, { jitter: 1 });          // jitter > 0 = kursor "bergerak sendiri", gemetar
 *   <Cursor x={p.x} y={p.y} press={isClick(f, [42, 46])} f={f} clicks={[42, 46]} />
 *
 * Satuan logis. Kursor selalu digambar PALING ATAS di dalam <Screen> (sesudah jendela).
 */
import React from "react";
import { Easing } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { Bitmap, ICON } from "./bitmap";
import { K } from "./palette";

export type CKey = { f: number; x: number; y: number };

export const cursorAt = (f: number, keys: CKey[], opt: { jitter?: number } = {}) => {
  let x = keys[0].x;
  let y = keys[0].y;
  if (f >= keys[keys.length - 1].f) {
    x = keys[keys.length - 1].x;
    y = keys[keys.length - 1].y;
  } else if (f > keys[0].f) {
    for (let i = 1; i < keys.length; i++) {
      if (f <= keys[i].f) {
        const t = ramp(f, keys[i - 1].f, keys[i].f, Easing.inOut(Easing.quad));
        x = lerp(keys[i - 1].x, keys[i].x, t);
        y = lerp(keys[i - 1].y, keys[i].y, t);
        break;
      }
    }
  }
  const j = opt.jitter ?? 0;
  if (j) {
    x += (Math.sin(f * 1.9) + Math.sin(f * 0.71)) * j;
    y += (Math.cos(f * 1.3) + Math.sin(f * 0.53)) * j;
  }
  // kursor lama bergerak per piksel layar: bulatkan
  return { x: Math.round(x), y: Math.round(y) };
};

/** true selama 3 frame sesudah tiap frame klik. */
export const isClick = (f: number, clicks: number[]) => clicks.some((c) => f >= c && f < c + 3);

export const Cursor: React.FC<{ x: number; y: number; kind?: "arrow" | "busy"; f?: number; clicks?: number[]; scale?: number }> = ({
  x,
  y,
  kind = "arrow",
  f = 0,
  clicks = [],
  scale = 1.1,
}) => {
  const press = isClick(f, clicks);
  const last = clicks.filter((c) => c <= f).pop();
  const age = last === undefined ? 99 : f - last;
  return (
    <g>
      {/* tanda klik: empat garis pendek memancar sebentar (supaya klik terbaca di HP) */}
      {age < 7 && (
        <g transform={`translate(${x} ${y})`} stroke={K.canary} strokeWidth={1.4} opacity={1 - age / 7} shapeRendering="crispEdges">
          {[0, 1, 2, 3].map((i) => {
            const a = (i * Math.PI) / 2 + Math.PI / 4;
            const r0 = 3 + age * 1.2;
            const r1 = r0 + 4;
            return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} />;
          })}
        </g>
      )}
      <g transform={`translate(${x} ${y + (press ? 1 : 0)}) scale(${scale})`}>
        {kind === "arrow" ? <Bitmap map={ICON.cursor} /> : <Bitmap map={ICON.busy} x={-5} y={-7} />}
      </g>
    </g>
  );
};
