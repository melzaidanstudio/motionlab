/**
 * Penanda waktu: angka periode raksasa (tahun besar) dan pita linimasa dengan penanda peristiwa.
 *
 *   <BigPeriod period={race.period(f)} x={1030} y={1275} />                 // "1998"
 *   <BigPeriod period={p} label={(n) => `MINGGU ${n}`} size={120} />          // dataset non-tahun
 *   <Ticker period={p} from={1990} to={2024} y={1365} marks={[{ at: 1998, text: "Krisis 1998", color: C.danger }]} />
 */
import React from "react";
import { C, NUM, SANS } from "./palette";

/** Angka periode besar, rata kanan. Berdenyut kecil tiap kali angkanya berganti. */
export const BigPeriod: React.FC<{
  period: number;
  x?: number;
  y?: number;
  size?: number;
  opacity?: number;
  color?: string;
  label?: (n: number) => string;
}> = ({ period, x = 1030, y = 1275, size = 230, opacity = 0.2, color = C.ink, label = (n) => String(n) }) => {
  const n = Math.floor(period + 1e-6);
  const frac = period - n;
  // denyut: membesar sesaat di awal periode baru
  const pop = 1 + 0.05 * Math.max(0, 1 - frac / 0.18);
  return (
    <g transform={`translate(${x} ${y}) scale(${pop})`} opacity={opacity}>
      <text x={0} y={0} textAnchor="end" fontFamily={NUM} fontWeight={800} fontSize={size} fill={color} letterSpacing={-2}>
        {label(n)}
      </text>
    </g>
  );
};

export type Mark = { at: number; text: string; color?: string };

/** Pita linimasa: garis dari `from` ke `to`, bagian yang sudah lewat terisi, kepala bercahaya, penanda peristiwa. */
export const Ticker: React.FC<{
  period: number;
  from: number;
  to: number;
  y?: number;
  x0?: number;
  x1?: number;
  marks?: Mark[];
  every?: number; // jarak label angka di bawah garis
  label?: (n: number) => string;
}> = ({ period, from, to, y = 1365, x0 = 90, x1 = 990, marks = [], every = 10, label = (n) => String(n) }) => {
  const X = (p: number) => x0 + ((Math.min(to, Math.max(from, p)) - from) / (to - from)) * (x1 - x0);
  const head = X(period);
  const ticks: number[] = [];
  for (let p = Math.ceil(from / every) * every; p <= to; p += every) ticks.push(p);
  if (!ticks.includes(from)) ticks.unshift(from);
  if (!ticks.includes(to)) ticks.push(to);
  return (
    <g>
      <rect x={x0} y={y - 4} width={x1 - x0} height={8} rx={4} fill="rgba(160,175,255,0.16)" />
      <rect x={x0} y={y - 4} width={head - x0} height={8} rx={4} fill={C.hi} />
      {ticks.map((t) => (
        <g key={t}>
          <rect x={X(t) - 1.5} y={y + 10} width={3} height={12} fill={C.ink3} />
          <text x={X(t)} y={y + 52} textAnchor="middle" fontFamily={NUM} fontWeight={700} fontSize={30} fill={period >= t ? C.ink2 : C.ink3}>
            {label(t)}
          </text>
        </g>
      ))}
      {marks.map((m) => {
        const on = period >= m.at;
        const col = m.color ?? C.hi;
        return (
          <g key={m.text} transform={`translate(${X(m.at)} ${y})`} opacity={on ? 1 : 0.45}>
            <circle r={on ? 11 : 8} fill={on ? col : "none"} stroke={col} strokeWidth={3} />
            <text x={0} y={-24} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={26} fill={col}>
              {m.text}
            </text>
          </g>
        );
      })}
      <circle cx={head} cy={y} r={22} fill={C.hi} opacity={0.25} />
      <circle cx={head} cy={y} r={11} fill="#FFFFFF" />
    </g>
  );
};
