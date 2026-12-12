import React from "react";
import { C, DISPLAY, MONO } from "./tokens";
import { rp, ribuan } from "./format";
import { clamp01 } from "./motion";

export type Bar = {
  label: string;
  value: number;
  /** 0..1: seberapa jauh batang sudah tumbuh. */
  grow: number;
  /** Batang yang sedang dibahas: warna aksen. */
  active?: boolean;
  /** 0..1 kemunculan batang (label + dasar). */
  show?: number;
  /** Batang belum diketahui: kotak putus-putus dengan tanda tanya (memancing rasa ingin tahu). */
  placeholder?: boolean;
};

export type TickSet = { values: number[]; opacity: number };

/** Label sumbu pendek: 0, 100 rb, 1 jt. */
export const shortRp = (v: number): string => (v === 0 ? "0" : v >= 1_000_000 ? `${ribuan(v / 1_000_000)} jt` : `${ribuan(v / 1000)} rb`);

/**
 * BarChart vertikal. Skala (`max`) boleh berubah sambil jalan: batang lama ikut menyusut,
 * garis bantu ikut bergeser. Itu momen "zoom out" yang kuat untuk data story.
 */
export const BarChart: React.FC<{
  width: number;
  height: number;
  bars: Bar[];
  max: number;
  ticks: TickSet[];
  barWidth?: number;
  scaleNote?: { text: string; opacity: number };
  /** Label nilai dibulatkan ke kelipatan ini saat batang tumbuh (mis. 10000 = per hari). */
  labelStep?: number;
}> = ({ width, height, bars, max, ticks, barWidth = 190, scaleNote, labelStep = 1 }) => {
  const axisW = 150;
  const plotW = width - axisW;
  const base = height - 70;
  const top = 80;
  const plotH = base - top;
  const y = (v: number) => base - (v / max) * plotH;
  const slot = plotW / bars.length;
  return (
    <div style={{ position: "relative", width, height }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {ticks.map((set, si) =>
          set.values.map((v) => {
            const yy = y(v);
            if (yy < top - 40 || set.opacity <= 0.01) return null;
            const fade = clamp01((yy - (top - 40)) / 40) * set.opacity;
            return (
              <g key={`${si}-${v}`} opacity={fade}>
                <line
                  x1={axisW}
                  x2={width}
                  y1={yy}
                  y2={yy}
                  stroke={v === 0 ? C.ink : C.ruleStrong}
                  strokeWidth={v === 0 ? 4 : 2}
                  strokeDasharray={v === 0 ? undefined : "2 10"}
                />
                <text x={axisW - 16} y={yy + 11} textAnchor="end" fontFamily={MONO} fontWeight={500} fontSize={30} fill={C.ink2}>
                  {shortRp(v)}
                </text>
              </g>
            );
          }),
        )}
        {bars.map((b, i) => {
          const show = b.show ?? 1;
          const cx = axisW + slot * i + slot / 2;
          const v = b.value * b.grow;
          const h = Math.max(0, base - y(v));
          const fill = b.active ? C.accent : C.ink;
          return (
            <g key={b.label} opacity={show}>
              {b.placeholder ? (
                <g>
                  <rect x={cx - barWidth / 2} y={base - 150} width={barWidth} height={150} fill="none" stroke={C.ink3} strokeWidth={4} strokeDasharray="12 10" />
                  <text x={cx} y={base - 46} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={84} fill={C.ink3}>
                    ?
                  </text>
                </g>
              ) : null}
              <rect x={cx - barWidth / 2} y={base - h} width={barWidth} height={h} fill={fill} />
              <rect x={cx - barWidth / 2 - 10} y={base - h - 6} width={barWidth + 20} height={6} fill={fill} opacity={b.grow > 0.02 ? 1 : 0} />
              <text x={cx} y={base + 50} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={32} fill={b.active ? C.accent : C.ink2} letterSpacing={2}>
                {b.label}
              </text>
              <text
                x={cx}
                y={Math.max(base - h - 24, 20)}
                textAnchor="middle"
                fontFamily={DISPLAY}
                fontWeight={800}
                fontSize={44}
                fill={b.active ? C.accent : C.ink}
                opacity={clamp01(b.grow * 4)}
              >
                {rp(Math.round(v / labelStep) * labelStep)}
              </text>
            </g>
          );
        })}
      </svg>
      {scaleNote && scaleNote.opacity > 0 ? (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: -14,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 28,
            color: C.paper,
            background: C.ink,
            padding: "6px 14px",
            opacity: scaleNote.opacity,
            letterSpacing: 1,
          }}
        >
          {scaleNote.text}
        </div>
      ) : null}
    </div>
  );
};
