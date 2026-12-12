import React, { createContext, useContext, useId } from "react";
import { bboxOf } from "./geom";
import { MISREG, P } from "./palette";

/**
 * TITIK RASTER (Ben-Day / halftone) sungguhan: grid titik yang diputar (sudut layar cetak),
 * ukuran titik berubah menurut nada. Satu <path> berisi semua lingkaran, di-cache per bentuk.
 *
 * r0/r1 = jari-jari titik sebagai pecahan jarak grid (0.15 = titik kecil, 0.5 = titik saling sentuh,
 * 0.7 = hampir rata). Nada: "lin" (gradasi dari p0 ke p1), "rad" (dari pusat ke luar), "flat".
 */
export type Tone =
  | { kind?: "lin"; c: string; s?: number; a?: number; r0: number; r1: number; p0?: readonly [number, number]; p1?: readonly [number, number]; op?: number }
  | { kind: "rad"; c: string; s?: number; a?: number; r0: number; r1: number; at: readonly [number, number]; R: number; op?: number }
  | { kind: "flat"; c: string; s?: number; a?: number; r: number; op?: number };

/** Sudut layar per tinta, seperti cetak sungguhan (supaya tidak moire). */
export const ANGLE: Record<string, number> = { [P.red]: 15, [P.yellow]: 0, [P.blue]: 75, [P.ink]: 45 };

/** Skala titik: di dalam grup yang diperbesar, jarak titik dibagi supaya raster tetap seukuran cetak. */
const DotScale = createContext(1);
export const useDotScale = () => useContext(DotScale);

/** Grup yang diperbesar/diperkecil; raster di dalamnya tetap ukuran cetak. */
export const Scaled: React.FC<{ x?: number; y?: number; s?: number; rot?: number; children: React.ReactNode; opacity?: number }> = ({
  x = 0, y = 0, s = 1, rot = 0, children, opacity,
}) => {
  const k = useDotScale();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
      <DotScale.Provider value={k * Math.abs(s)}>{children}</DotScale.Provider>
    </g>
  );
};

const cache = new Map<string, string>();

export const dotsPath = (box: readonly [number, number, number, number], t: Tone, k: number): string => {
  const key = `${box.join(",")}|${JSON.stringify(t)}|${k.toFixed(3)}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const s = (t.s ?? 12) / k;
  const ang = (((t.a ?? ANGLE[t.c] ?? 45) * Math.PI) / 180);
  const [bx, by, bw, bh] = box;
  const cx = bx + bw / 2, cy = by + bh / 2;
  const R = Math.hypot(bw, bh) / 2 + s;
  const n = Math.ceil(R / s);
  const cos = Math.cos(ang), sin = Math.sin(ang);
  const radAt = (x: number, y: number): number => {
    if (t.kind === "flat") return t.r;
    if (t.kind === "rad") {
      const d = Math.min(1, Math.hypot(x - t.at[0], y - t.at[1]) / t.R);
      return t.r0 + (t.r1 - t.r0) * d;
    }
    const p0 = t.p0 ?? [bx, by];
    const p1 = t.p1 ?? [bx + bw, by + bh];
    const vx = p1[0] - p0[0], vy = p1[1] - p0[1];
    const L2 = vx * vx + vy * vy || 1;
    const u = Math.max(0, Math.min(1, ((x - p0[0]) * vx + (y - p0[1]) * vy) / L2));
    return t.r0 + (t.r1 - t.r0) * u;
  };
  const parts: string[] = [];
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const x = cx + (i * cos - j * sin) * s;
      const y = cy + (i * sin + j * cos) * s;
      if (x < bx - s || x > bx + bw + s || y < by - s || y > by + bh + s) continue;
      const r = radAt(x, y) * s;
      if (r < 0.35) continue;
      const rx = Math.round(r * 10) / 10;
      parts.push(`M${(x - rx).toFixed(1)} ${y.toFixed(1)}a${rx} ${rx} 0 1 0 ${(2 * rx).toFixed(1)} 0a${rx} ${rx} 0 1 0 ${(-2 * rx).toFixed(1)} 0`);
    }
  }
  const d = parts.join("");
  cache.set(key, d);
  return d;
};

const sid = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "");

/** Lapisan titik yang dipotong ke bentuk d. */
export const Dots: React.FC<{ d: string; tone: Tone; box?: readonly [number, number, number, number] }> = ({ d, tone, box }) => {
  const k = useDotScale();
  const id = "c" + sid(useId());
  const b = box ?? bboxOf(d);
  return (
    <>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={dotsPath(b, tone, k)} fill={tone.c} opacity={tone.op} />
      </g>
    </>
  );
};

/**
 * Satu bentuk komik: isi warna rata + titik raster (bergeser sedikit = salah cetak),
 * lalu garis tinta tebal di atasnya dengan bobot lebih berat di sisi kanan-bawah.
 */
export const Ink: React.FC<{
  d: string;
  fill?: string;
  tones?: readonly Tone[];
  sw?: number;
  stroke?: string;
  noStroke?: boolean;
  opacity?: number;
  box?: readonly [number, number, number, number];
}> = ({ d, fill = P.paper, tones = [], sw = 6, stroke = P.ink, noStroke, opacity, box }) => {
  const k = useDotScale();
  const mx = MISREG.x / k, my = MISREG.y / k;
  return (
    <g opacity={opacity}>
      <g transform={`translate(${mx} ${my})`}>
        {fill !== "none" ? <path d={d} fill={fill} /> : null}
        {tones.map((t, i) => (
          <Dots key={i} d={d} tone={t} box={box} />
        ))}
      </g>
      {!noStroke && sw > 0 ? (
        <>
          <path d={d} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
          <path
            d={d}
            fill="none"
            stroke={stroke}
            strokeWidth={sw * 0.55}
            strokeLinejoin="round"
            transform={`translate(${sw * 0.32} ${sw * 0.32})`}
          />
        </>
      ) : null}
    </g>
  );
};

/** Garis tinta saja (alis, mulut, lipatan baju). */
export const Line: React.FC<{ d: string; sw?: number; c?: string; opacity?: number }> = ({ d, sw = 5, c = P.ink, opacity }) => (
  <path d={d} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />
);

/** Nada siap pakai. */
export const T = {
  /** Kulit: titik merah di atas kertas, makin besar ke arah bayangan. */
  skin: (r0 = 0.2, r1 = 0.38): Tone => ({ c: P.red, s: 11, r0, r1 }),
  /** Bayangan tinta hitam di sisi kanan-bawah. */
  shade: (r1 = 0.32, s = 10): Tone => ({ c: P.ink, s, r0: 0, r1 }),
  flat: (c: string, r: number, s = 12): Tone => ({ kind: "flat", c, s, r }),
};
