/**
 * Bangunan pahlawan (landmark) generik, digambar sebagai siluet batu bertepi cahaya:
 * - <Candi>: candi berundak (teras persegi + teras bundar berstupa + stupa induk). `built` 0..1 = teras jatuh
 *   dan terkunci satu per satu dari bawah (aksi hook), dengan debu di tiap hentakan.
 * - <StoneBlock>: balok batu close-up (muka depan + atas), dengan tonjolan (knob) di bawah atau lekukan (notch) di atas.
 * Monumen obelisk ada di city.tsx (Monument). Pola landmark baru: fungsi murni dari (cx, baseY, ukuran, f),
 * isi `url(#stoneLit)` / `url(#stoneShade)`, tepi atas `rim`, garis sambungan tipis, tanpa nama/merek nyata.
 */
import React from "react";
import { Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { hash } from "./palette";

const RIM = "#FFD6B0";

/** Stupa lonceng kecil/besar. (x, y) = dasar tengah, s = tinggi total. */
export const Stupa: React.FC<{ x: number; y: number; s: number; lit?: number }> = ({ x, y, s, lit = 0.6 }) => {
  const w = s * 0.62;
  return (
    <g>
      <rect x={x - w * 0.55} y={y - s * 0.1} width={w * 1.1} height={s * 0.1} fill="url(#stoneShade)" />
      <path
        d={`M${x - w / 2},${y - s * 0.1} C${x - w / 2},${y - s * 0.62} ${x - w * 0.18},${y - s * 0.7} ${x},${y - s * 0.7} C${x + w * 0.18},${y - s * 0.7} ${x + w / 2},${y - s * 0.62} ${x + w / 2},${y - s * 0.1} Z`}
        fill="url(#stoneLit)"
      />
      <rect x={x - s * 0.06} y={y - s * 0.82} width={s * 0.12} height={s * 0.12} fill="url(#stoneShade)" />
      <polygon points={`${x - s * 0.035},${y - s * 0.82} ${x + s * 0.035},${y - s * 0.82} ${x},${y - s}`} fill="url(#stoneShade)" />
      <path d={`M${x - w / 2},${y - s * 0.12} C${x - w / 2},${y - s * 0.62} ${x - w * 0.18},${y - s * 0.7} ${x},${y - s * 0.7}`} stroke={RIM} strokeWidth={Math.max(1.5, s * 0.02)} fill="none" opacity={lit} />
    </g>
  );
};

/**
 * Candi berundak. cx = tengah, baseY = tanah, width = lebar kaki, height = tinggi sampai puncak stupa induk.
 * built 0..1: teras ke-i jatuh dari atas (drop px) dan menghentak di urutan i. Kembalikan juga nilai hentakan lewat candiImpact().
 */
export const Candi: React.FC<{ f: number; cx: number; baseY: number; width: number; height: number; built?: number; drop?: number; lit?: number }> = ({
  cx,
  baseY,
  width,
  height,
  built = 1,
  drop = 700,
  lit = 0.7,
}) => {
  const tiers = CANDI_TIERS;
  const n = tiers.length;
  const unit = height / tiers.reduce((a, t) => a + t.h, 0);
  let y = baseY;
  const out: React.ReactNode[] = [];
  tiers.forEach((t, i) => {
    const h = t.h * unit;
    const w = t.w * width;
    const p = ramp(built * n, i, i + 1, Easing.in(Easing.quad));
    if (p <= 0) {
      y -= h;
      return;
    }
    const dy = (1 - p) * drop;
    const top = y - h - dy;
    const x0 = cx - w / 2;
    const blocks: React.ReactNode[] = [];
    if (t.kind === "teras") {
      // garis sambungan batu (bata bersilang)
      const rows = Math.max(2, Math.round(h / 14));
      for (let r = 1; r < rows; r++) blocks.push(<line key={`h${r}`} x1={x0} x2={x0 + w} y1={top + (r * h) / rows} y2={top + (r * h) / rows} stroke="#1E1026" strokeWidth={1.5} opacity={0.6} />);
      const bw = 34;
      for (let r = 0; r < rows; r++)
        for (let k = 0; k * bw < w; k++) {
          const xx = x0 + k * bw + (r % 2 ? bw / 2 : 0);
          if (xx > x0 + 4 && xx < x0 + w - 4) blocks.push(<line key={`v${r}-${k}`} x1={xx} x2={xx} y1={top + (r * h) / rows} y2={top + ((r + 1) * h) / rows} stroke="#1E1026" strokeWidth={1.2} opacity={0.45} />);
        }
    }
    out.push(
      <g key={i}>
        {t.kind === "stupa" ? (
          <Stupa x={cx} y={y - dy} s={h} lit={lit} />
        ) : (
          <>
            <rect x={x0} y={top} width={w} height={h} fill="url(#stoneLit)" />
            <rect x={cx + w * 0.18} y={top} width={w * 0.32} height={h} fill="url(#stoneShade)" opacity={0.75} />
            {blocks}
            {/* lis atas bercahaya */}
            <rect x={x0 - 6} y={top - 4} width={w + 12} height={6} fill="url(#stoneShade)" />
            <rect x={x0 - 6} y={top - 5} width={w + 12} height={2.5} fill={RIM} opacity={lit} />
            {t.small > 0 &&
              Array.from({ length: t.small }, (_, k) => {
                const sx = x0 + ((k + 0.5) / t.small) * w;
                return <Stupa key={k} x={sx} y={top - 4} s={h * 1.15 * (0.85 + 0.15 * hash(k + i * 7))} lit={lit} />;
              })}
          </>
        )}
      </g>,
    );
    y -= h;
  });
  return <g>{out}</g>;
};

/** Susunan candi dari bawah ke atas: lebar relatif, tinggi relatif, stupa kecil di atas teras. */
export const CANDI_TIERS: { w: number; h: number; kind: "teras" | "stupa"; small: number }[] = [
  { w: 1, h: 1.1, kind: "teras", small: 0 },
  { w: 0.88, h: 0.9, kind: "teras", small: 0 },
  { w: 0.76, h: 0.85, kind: "teras", small: 0 },
  { w: 0.64, h: 0.8, kind: "teras", small: 0 },
  { w: 0.5, h: 0.6, kind: "teras", small: 7 },
  { w: 0.38, h: 0.55, kind: "teras", small: 5 },
  { w: 0.26, h: 0.5, kind: "teras", small: 3 },
  { w: 0.2, h: 2.2, kind: "stupa", small: 0 },
];

/** Kekuatan hentakan 0..1 saat teras ke-i mendarat (untuk getar kamera + debu). */
export const candiImpact = (built: number): number => {
  const n = CANDI_TIERS.length;
  const x = built * n;
  const ph = x - Math.floor(x);
  return x <= 0 || x >= n + 0.3 ? 0 : Math.max(0, 1 - ph * 3.5);
};

/** Kepulan debu batu di garis y selebar w (power 0..1). */
export const DustPuff: React.FC<{ f: number; cx: number; y: number; w: number; power: number; seed?: number }> = ({ f, cx, y, w, power, seed = 0 }) => {
  if (power < 0.02) return null;
  return (
    <g style={{ mixBlendMode: "screen" }}>
      {Array.from({ length: 16 }, (_, i) => {
        const k = i + seed * 31;
        const side = i % 2 ? 1 : -1;
        const x = cx + side * (w / 2) * (0.6 + 0.5 * hash(k * 3.1)) + side * (1 - power) * 80;
        const r = (30 + hash(k * 5.3) * 50) * (1.6 - power * 0.6);
        return <circle key={i} cx={x} cy={y - hash(k) * 30 - (1 - power) * 40 + Math.sin(f * 0.1 + i) * 3} r={r} fill="#E8C2B0" opacity={0.42 * power} filter="url(#b18)" />;
      })}
    </g>
  );
};

/**
 * Balok batu close-up. (x, y) = pojok kiri-atas muka depan, w x h ukuran muka, depth = tebal muka atas.
 * knob = tonjolan ekor burung di bawah (masuk ke notch balok lain); notch = lekukan di atas. hot 0..1 = sambungan bersinar emas.
 */
export const StoneBlock: React.FC<{ x: number; y: number; w: number; h: number; depth?: number; knob?: boolean; notch?: boolean; hot?: number; seed?: number }> = ({
  x,
  y,
  w,
  h,
  depth = 60,
  knob = false,
  notch = false,
  hot = 0,
  seed = 1,
}) => {
  const kw = w * 0.32; // lebar leher tonjolan
  const kd = h * 0.32; // dalam tonjolan
  const cx = x + w / 2;
  // dovetail: leher sempit, ujung lebar
  const knobPath = `M${cx - kw / 2},${y + h} L${cx - kw * 0.75},${y + h + kd} L${cx + kw * 0.75},${y + h + kd} L${cx + kw / 2},${y + h} Z`;
  const notchPts = `${cx - kw / 2},${y} ${cx - kw * 0.75},${y + kd} ${cx + kw * 0.75},${y + kd} ${cx + kw / 2},${y}`;
  const topFace = notch
    ? `M${x},${y} L${cx - kw / 2},${y} L${cx - kw / 2 + depth * 0.6},${y - depth} L${x + depth * 0.6},${y - depth} Z M${cx + kw / 2},${y} L${x + w},${y} L${x + w + depth * 0.6},${y - depth} L${cx + kw / 2 + depth * 0.6},${y - depth} Z`
    : `M${x},${y} L${x + w},${y} L${x + w + depth * 0.6},${y - depth} L${x + depth * 0.6},${y - depth} Z`;
  return (
    <g>
      {/* muka samping kanan */}
      <polygon points={`${x + w},${y} ${x + w + depth * 0.6},${y - depth} ${x + w + depth * 0.6},${y + h - depth} ${x + w},${y + h}`} fill="#2A1830" />
      <path d={topFace} fill="#B8A0AE" />
      {/* muka depan, dengan lekukan dipotong */}
      <path
        d={notch ? `M${x},${y} L${notchPts.split(" ").join(" L")} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z` : `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`}
        fill="url(#stoneLit)"
      />
      {notch && <polygon points={notchPts} fill="#140A1A" opacity={0.9} />}
      {knob && <path d={knobPath} fill="#A890A0" stroke="#FFD6B0" strokeWidth={2.5} strokeOpacity={0.7} />}
      {/* pori & goresan pahat (deterministik) */}
      {Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={x + 10 + hash(seed * 13 + i) * (w - 20)} cy={y + 10 + hash(seed * 29 + i * 3.3) * (h - 20)} r={1.5 + hash(i * 7.1 + seed) * 3.5} fill="#2A1830" opacity={0.35} />
      ))}
      {Array.from({ length: 6 }, (_, i) => {
        const yy = y + 16 + hash(seed * 5 + i) * (h - 32);
        return <line key={`g${i}`} x1={x + 12} x2={x + w - 12} y1={yy} y2={yy + (hash(i + seed) - 0.5) * 8} stroke="#3A2440" strokeWidth={1.5} opacity={0.35} />;
      })}
      {/* tepi cahaya */}
      <path d={topFace} fill="none" stroke={RIM} strokeWidth={3} opacity={0.6} />
      <line x1={x} y1={y} x2={x} y2={y + h} stroke={RIM} strokeWidth={3} opacity={0.45} />
      {/* sambungan menyala emas */}
      {hot > 0.01 && knob && <path d={knobPath} fill="none" stroke="#F8D98E" strokeWidth={7} opacity={hot} />}
      {hot > 0.01 && notch && <polygon points={notchPts} fill="none" stroke="#F8D98E" strokeWidth={7} opacity={hot} />}
    </g>
  );
};
