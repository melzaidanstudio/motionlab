/** Campur dua warna hex. t=0 -> a, t=1 -> b. */
export const mix = (a: string, b: string, t: number): string => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p: number, s: number) => (p >> s) & 255;
  const m = (s: number) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t);
  return `#${((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1)}`;
};

/** Ease keluar dengan sedikit melewati target (gedung "pop" naik, pin memantul). */
export const backOut = (t: number, s = 1.8): number => {
  const u = Math.max(0, Math.min(1, t)) - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
};

/** Pantulan jatuh (pin dijatuhkan): 0..1 -> posisi 0 (atas) .. 1 (tanah) dengan 2 pantulan kecil. */
export const bounceOut = (t: number): number => {
  const x = Math.max(0, Math.min(1, t));
  const n = 7.5625;
  const d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x - 1.5 / d) * (x - 1.5 / d) + 0.75;
  if (x < 2.5 / d) return n * (x - 2.25 / d) * (x - 2.25 / d) + 0.9375;
  return n * (x - 2.625 / d) * (x - 2.625 / d) + 0.984375;
};

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
