import React from "react";
import { C, DISPLAY, MONO } from "./tokens";
import { shortRp } from "./BarChart";
import { clamp01 } from "./motion";

export type Marker = { x: number; label: string; sub?: string; side?: "left" | "right"; dy?: number };

/**
 * LineChart: garis yang tergambar dari kiri ke kanan (draw 0..1), area di bawahnya diarsir aksen,
 * titik penanda muncul saat garis melewatinya. `fn` = rumus y dari x (data kumulatif).
 */
export const LineChart: React.FC<{
  width: number;
  height: number;
  xMax: number;
  yMax: number;
  fn: (x: number) => number;
  draw: number;
  markers: Marker[];
  xTicks: { x: number; label: string }[];
  yTicks: number[];
  dots?: number[];
  /** Label kecil yang ikut ujung garis selama tergambar (mis. nilai berjalan). */
  tipLabel?: (x: number) => string;
}> = ({ width, height, xMax, yMax, fn, draw, markers, xTicks, yTicks, dots = [], tipLabel }) => {
  const axisW = 130;
  const base = height - 70;
  const top = 40;
  const right = width - 30;
  const X = (x: number) => axisW + (x / xMax) * (right - axisW);
  const Y = (v: number) => base - (v / yMax) * (base - top);
  const xEnd = xMax * clamp01(draw);
  const steps = 60;
  let line = "";
  for (let i = 0; i <= steps; i++) {
    const x = (xEnd * i) / steps;
    line += `${i === 0 ? "M" : "L"}${X(x).toFixed(1)} ${Y(fn(x)).toFixed(1)} `;
  }
  const area = `${line} L${X(xEnd).toFixed(1)} ${base} L${X(0)} ${base} Z`;
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      {yTicks.map((v) => (
        <g key={v}>
          <line
            x1={axisW}
            x2={right}
            y1={Y(v)}
            y2={Y(v)}
            stroke={v === 0 ? C.ink : C.ruleStrong}
            strokeWidth={v === 0 ? 4 : 2}
            strokeDasharray={v === 0 ? undefined : "2 10"}
          />
          <text x={axisW - 16} y={Y(v) + 11} textAnchor="end" fontFamily={MONO} fontWeight={500} fontSize={30} fill={C.ink2}>
            {shortRp(v)}
          </text>
        </g>
      ))}
      {xTicks.map((t) => (
        <g key={t.x}>
          <line x1={X(t.x)} x2={X(t.x)} y1={base} y2={base + 14} stroke={C.ink} strokeWidth={3} />
          <text x={X(t.x)} y={base + 52} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={30} fill={C.ink2}>
            {t.label}
          </text>
        </g>
      ))}
      {draw > 0 ? (
        <>
          <path d={area} fill={C.accentSoft} />
          <path d={line} fill="none" stroke={C.accent} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
      {dots.map((x) => {
        const on = clamp01((xEnd - x) / (xMax * 0.04));
        return <circle key={x} cx={X(x)} cy={Y(fn(x))} r={7 * on} fill={C.ink} />;
      })}
      {draw > 0 ? <circle cx={X(xEnd)} cy={Y(fn(xEnd))} r={16} fill={C.accent} stroke={C.paper} strokeWidth={6} /> : null}
      {tipLabel && draw > 0.04 && draw < 0.97 ? (
        <g transform={`translate(${Math.max(X(xEnd) - 26, 250)} ${Y(fn(xEnd)) - 34})`} opacity={Math.min(1, (0.97 - draw) * 12)}>
          <rect x={-250} y={-44} width={250} height={56} fill={C.ink} />
          <text x={-125} y={-6} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={30} fill={C.paper}>
            {tipLabel(xEnd)}
          </text>
        </g>
      ) : null}
      {markers.map((m) => {
        const on = clamp01((xEnd - m.x) / (xMax * 0.06));
        if (on <= 0) return null;
        const mx = X(m.x);
        const my = Y(fn(m.x)) + (m.dy ?? 0);
        const left = m.side === "left";
        const tx = left ? mx - 34 : mx + 34;
        return (
          <g key={m.x} opacity={on}>
            <circle cx={mx} cy={Y(fn(m.x))} r={14} fill={C.paper} stroke={C.ink} strokeWidth={6} />
            <text x={tx} y={my - 10} textAnchor={left ? "end" : "start"} fontFamily={DISPLAY} fontWeight={800} fontSize={46} fill={C.ink}>
              {m.label}
            </text>
            {m.sub ? (
              <text x={tx} y={my + 30} textAnchor={left ? "end" : "start"} fontFamily={MONO} fontWeight={500} fontSize={28} fill={C.ink2}>
                {m.sub}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};
