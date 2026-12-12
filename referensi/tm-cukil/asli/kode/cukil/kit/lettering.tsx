import React from "react";
import { Easing, interpolate, random } from "remotion";
import { flow, roughPoly, taper } from "./gouge";
import { Ink, onThrees } from "./print";
import { CARVE, INK, InkName, PAPER } from "./palette";

const P = PAPER.light;

/** Perkiraan lebar teks Alfa Slab One (em per huruf). */
const textW = (s: string, size: number) => s.length * size * 0.585;

/**
 * Papan huruf pahat: blok tinta bertepi kasar, huruf dicungkil (warna kertas), serat kayu
 * tercetak tipis. Huruf terbuka dari kiri ke kanan seperti sedang dipahat (`t` = frame sejak
 * mulai), serpihan kayu terlempar di ujung pahatan.
 */
export const Plank: React.FC<{
  lines: string[];
  x: number; // tengah
  y: number; // atas
  size: number;
  t: number;
  id: string;
  c?: InkName;
  speed?: number; // huruf per frame
  maxW?: number;
  tilt?: number;
}> = ({ lines, x, y, size, t, id, c = "black", speed = 1.1, maxW = 980, tilt = 0 }) => {
  if (t < 0) return null;
  const lh = size * 1.18;
  const padX = size * 0.55;
  const padY = size * 0.38;
  const widest = Math.max(...lines.map((l) => textW(l, size)));
  const w = Math.min(maxW, widest + padX * 2);
  const h = lines.length * lh + padY * 2 - size * 0.12;
  const x0 = x - w / 2;
  // papan muncul dulu (ditekan), lalu huruf dipahat
  const st = onThrees(t, 2);
  const pop = interpolate(st, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  const total = lines.reduce((a, l) => a + l.length, 0);
  const shown = Math.max(0, (st - 4) * speed);
  const board = roughPoly(
    [
      [x0, y],
      [x0 + w, y + 4],
      [x0 + w - 3, y + h],
      [x0 + 2, y + h - 3],
    ],
    3.5,
    `${id}bd`,
    10,
  );
  const grain = flow({
    curve: (u, v) => [x0 + 8 + u * (w - 16), y + 6 + v * (h - 12) + Math.sin(u * 5 + v * 4 + random(id) * 6) * 5],
    lines: Math.round(h / 16),
    w: () => 1.8,
    seg: [0.15, 0.5],
    skip: [0.05, 0.25],
    seed: `${id}gr`,
  });
  const nicks =
    taper([[x0 + 10, y + 12], [x0 + 26, y + 8], [x0 + 46, y + 14]], 6) +
    taper([[x0 + w - 52, y + h - 12], [x0 + w - 30, y + h - 9], [x0 + w - 12, y + h - 14]], 6);
  let used = 0;
  let cursor: [number, number] | null = null;
  const texts = lines.map((l, i) => {
    const n = Math.max(0, Math.min(l.length, Math.floor(shown - used)));
    const lw = textW(l, size);
    const baseY = y + padY + size * 0.86 + i * lh;
    if (n > 0 && n < l.length) cursor = [x - lw / 2 + textW(l.slice(0, n), size), baseY - size * 0.35];
    used += l.length;
    return { l, n, baseY, lw };
  });
  if (!cursor && shown < total && shown > 0) cursor = [x - texts[0].lw / 2, texts[0].baseY - size * 0.35];
  let chipD = "";
  if (cursor) {
    const [cx, cy] = cursor as [number, number];
    for (let k = 0; k < 6; k++) {
      const age = ((st + k * 2) % 8) / 8;
      const a = -Math.PI / 2 - 0.2 + (random(`${id}ch${k}`) - 0.5) * 1.6;
      const d = 14 + age * 60;
      const px = cx + Math.cos(a) * d;
      const py = cy + Math.sin(a) * d + age * age * 50;
      chipD += taper([[px - 6, py - 3], [px, py], [px + 7, py + 2]], 6 * (1 - age));
    }
  }
  const compress = (lw: number) => (lw > w - padX * 1.4 ? w - padX * 1.4 : undefined);
  return (
    <g transform={`translate(${x} ${y + h / 2}) rotate(${tilt}) scale(${0.85 + 0.15 * pop}) translate(${-x} ${-(y + h / 2)})`} opacity={pop > 0 ? 1 : 0}>
      <Ink c={c}>
        <path d={board} fill={INK[c]} stroke={P} strokeWidth={6} paintOrder="stroke" />
        <path d={grain} fill={P} opacity={0.26} />
        <path d={nicks} fill={P} />
        {texts.map(({ l, n, baseY, lw }, i) => (
          <text
            key={i}
            x={x}
            y={baseY}
            textAnchor="middle"
            fontFamily={CARVE}
            fontSize={size}
            fill={P}
            textLength={compress(lw)}
            lengthAdjust="spacingAndGlyphs"
          >
            {l.split("").map((ch, k) => (
              <tspan key={k} fillOpacity={k < n ? 1 : 0}>
                {ch}
              </tspan>
            ))}
          </text>
        ))}
      </Ink>
      {chipD ? (
        <Ink c="black">
          <path d={chipD} fill={INK.black} stroke={P} strokeWidth={2} paintOrder="stroke" />
        </Ink>
      ) : null}
    </g>
  );
};

/** Huruf tinta langsung di kertas (tanpa papan), untuk baris penutup. Dipahat per huruf. */
export const InkWords: React.FC<{ text: string; x: number; y: number; size: number; t: number; c?: InkName; speed?: number }> = ({ text, x, y, size, t, c = "red", speed = 1 }) => {
  if (t < 0) return null;
  const n = Math.floor(Math.max(0, onThrees(t, 2)) * speed);
  return (
    <Ink c={c}>
      <text x={x} y={y} textAnchor="middle" fontFamily={CARVE} fontSize={size} fill={INK[c]} stroke={P} strokeWidth={8} paintOrder="stroke">
        {text.split("").map((ch, k) => (
          <tspan key={k} fillOpacity={k < n ? 1 : 0} strokeOpacity={k < n ? 1 : 0}>
            {ch}
          </tspan>
        ))}
      </text>
    </Ink>
  );
};

/** Cap merah (stempel pencetak) ditekan di akhir: kotak merah, huruf dicungkil. `t` frame sejak tekan. */
export const Seal: React.FC<{ x: number; y: number; size: number; t: number; text: string; id: string }> = ({ x, y, size, t, text, id }) => {
  if (t < 0) return null;
  const st = onThrees(t, 2);
  const z = interpolate(st, [0, 4, 8], [1.6, 0.94, 1], { extrapolateRight: "clamp" });
  const o = interpolate(st, [0, 2], [0, 1], { extrapolateRight: "clamp" });
  const box = roughPoly(
    [
      [x - size / 2, y - size / 2],
      [x + size / 2, y - size / 2],
      [x + size / 2, y + size / 2],
      [x - size / 2, y + size / 2],
    ],
    3,
    `${id}s`,
    6,
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${z}) rotate(-4) translate(${-x} ${-y})`} opacity={o}>
      <Ink c="red">
        <path d={box} fill={INK.red} />
        <rect x={x - size * 0.4} y={y - size * 0.4} width={size * 0.8} height={size * 0.8} fill="none" stroke={P} strokeWidth={size * 0.035} />
        {text.split("").map((ch, i) => (
          <text key={i} x={x + (i % 2 === 0 ? -size * 0.17 : size * 0.17)} y={y - size * 0.06 + (i < 2 ? 0 : size * 0.36)} textAnchor="middle" fontFamily={CARVE} fontSize={size * 0.32} fill={P}>
            {ch}
          </text>
        ))}
      </Ink>
    </g>
  );
};
