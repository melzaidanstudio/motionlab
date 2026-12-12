/** Pembuat path untuk lapis latar (string "d" SVG). Isi dengan warna lalu bungkus <Paper>. */
import { H, W } from "./palette";
import { hash } from "./util";
import { lerp } from "../../../core/ease";

/** Pita ombak/bukit bergelombang: tepi atas bergerak menurut f*spd. base = y tepi atas, thick = tebal pita. */
export const waveStrip = (base: number, thick: number, amp: number, k: number, ph: number, f: number, spd: number, x0 = -120, x1 = W + 120) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 24) {
    const y = base + amp * Math.sin(x * k + ph + f * spd) + amp * 0.35 * Math.sin(x * k * 2.3 + ph * 1.7 - f * spd * 0.7);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  for (let x = x1; x >= x0; x -= 40) {
    const y = base + thick + amp * 0.5 * Math.sin(x * k * 0.8 + ph + 1 + f * spd * 0.8);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
};

export const ridge = (y0: number, amp: number, step: number, seed: number, x0 = -100, x1 = W + 100, bottom = H + 100) => {
  const pts: string[] = [];
  let i = 0;
  for (let x = x0; x <= x1; x += step) {
    const y = y0 - amp * (0.5 + 0.5 * Math.sin(x * 0.006 + seed)) - amp * 0.45 * hash(seed * 31 + i);
    pts.push(`${x},${y.toFixed(1)}`);
    i++;
  }
  return `M ${x0},${bottom} L ${pts.join(" L ")} L ${x1},${bottom} Z`;
};

export const cliff = (side: number, top: number, width: number, seed: number, bottom = H + 100) => {
  const pts: string[] = [];
  const edgeX = (y: number, i: number) => {
    const w = width * (0.75 + 0.25 * Math.sin(y * 0.004 + seed)) + 40 * hash(seed + i * 7.3);
    return side < 0 ? w : W - w;
  };
  const outer = side < 0 ? -120 : W + 120;
  pts.push(`${outer},${top + 60}`);
  let i = 0;
  for (let y = top; y <= bottom; y += 70) {
    const x = edgeX(y, i);
    const xx = y === top ? lerp(outer, x, 0.75) : x;
    pts.push(`${xx.toFixed(1)},${y}`);
    i++;
  }
  pts.push(`${outer},${bottom}`);
  return `M ${pts.join(" L ")} Z`;
};

/** Tepi bawah awan badai bergelombang (isi dari atas). */
export const cloudBank = (yBase: number, amp: number, seed: number, shift: number) => {
  const pts: string[] = [`-300,-300`, `${W + 300},-300`];
  let i = 0;
  for (let x = W + 300; x >= -300; x -= 90) {
    const xx = x + (shift % 180);
    const y = yBase + amp * (0.4 + 0.6 * hash(seed + i)) + Math.sin(x * 0.01 + seed) * amp * 0.5;
    pts.push(`${xx.toFixed(1)},${y.toFixed(1)}`);
    i++;
  }
  return `M ${pts.join(" L ")} Z`;
};
