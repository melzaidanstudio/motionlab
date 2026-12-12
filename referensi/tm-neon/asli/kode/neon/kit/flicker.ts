import { random } from "remotion";

/**
 * Kedip papan neon yang AMAN: paling banyak 2 kedipan per ledakan, ledakan berjarak >= every/2 frame,
 * jadi tidak pernah lebih dari 3 kedipan per detik. Tiap kedipan adalah lembah halus (gauss), bukan potong.
 * Hasil 0..1 (1 = menyala penuh).
 */
export const flicker = (frame: number, seed: string, every = 96, depth = 0.8): number => {
  let b = 1;
  const k0 = Math.floor(frame / every);
  for (let k = k0 - 1; k <= k0; k++) {
    if (k < 0) continue;
    if (random(`${seed}-skip-${k}`) < 0.25) continue;
    const start = k * every + random(`${seed}-t-${k}`) * every * 0.5;
    const n = random(`${seed}-n-${k}`) < 0.5 ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const t = start + i * 8;
      const bump = Math.exp(-(((frame - t) / 2.2) ** 2));
      b = Math.min(b, 1 - depth * bump * (i === 0 ? 1 : 0.7));
    }
  }
  // dengung sangat halus, lambat (bukan kedip)
  return b * (0.96 + 0.04 * Math.sin(frame * 0.21 + random(seed) * 6));
};

/** Denyut 0..1 sekali tiap `period` frame: naik halus 3 frame, turun pelan. Dipakai untuk "detak" paket. */
export const pulse = (frame: number, period = 30, decay = 5): number => {
  const p = (((frame % period) + period) % period) / period;
  const peak = 0.1;
  return p < peak ? Math.exp(-(((p - peak) / 0.06) ** 2)) : Math.exp(-(p - peak) * decay);
};
