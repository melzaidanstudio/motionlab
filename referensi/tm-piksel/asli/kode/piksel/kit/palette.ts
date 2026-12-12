/**
 * Pabrik palet Piksel 16-bit. Gambar disimpan sebagai NOMOR warna (indeks), bukan RGB. Cahaya diganti
 * dengan menukar palet (palette swap), persis seperti konsol 16-bit: piksel tidak berubah, warnanya
 * yang berganti.
 *
 * Setiap warna punya TIGA versi untuk tingkat cahaya t = 0 / 0.5 / 1 (mis. malam / fajar / pagi, atau
 * gelap / obor / terang). Tulis tiga hex sendiri, atau satu hex saja: versi gelap dan terang lalu
 * diturunkan otomatis (gelap = condong ke nila tua, terang = condong ke krem hangat).
 *
 * Aturan wajib: indeks 0 = NONE (tembus), indeks 1 = OUT (garis tepi). `part()` di pix.ts memakai 1.
 */
export type Tri = readonly [string, string, string];
export type PalEntry = readonly [string, string | Tri];

export type Palette<N extends string> = {
  /** Nama warna -> nomor warna. */
  readonly C: Record<N, number>;
  readonly size: number;
  /** Peta "lebih terang satu anak tangga" (kolam cahaya ber-dither). */
  readonly LIT: number[];
  /** Peta "lebih gelap satu anak tangga" (bayangan ber-dither). */
  readonly SHADE: number[];
  /** Daftarkan ramp gelap -> terang supaya light()/shade() bisa naik-turun satu tingkat. */
  ramp: (...names: N[]) => void;
  /** Palet Uint32 (ABGR, siap untuk ImageData) pada tingkat cahaya t dan kecerahan bright (0..1). */
  at: (t: number, bright?: number) => Uint32Array;
};

const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

export const definePalette = <const D extends readonly PalEntry[]>(
  def: D,
  opt: { steps?: number; dark?: string; darkK?: number; light?: string; lightK?: number } = {},
): Palette<D[number][0]> => {
  type N = D[number][0];
  if (def[0]?.[0] !== "NONE" || def[1]?.[0] !== "OUT") throw new Error("palet: indeks 0 harus NONE dan 1 harus OUT");
  const steps = opt.steps ?? 10;
  const dk = hex(opt.dark ?? "#0a0a20");
  const lt = hex(opt.light ?? "#fff4d6");
  const C = Object.fromEntries(def.map(([n], i) => [n, i])) as Record<N, number>;
  const rgb = def.map(([, v]) => {
    if (typeof v !== "string") return v.map(hex);
    const mid = hex(v);
    return [mix(mid, dk, opt.darkK ?? 0.62), mid, mix(mid, lt, opt.lightK ?? 0.28)];
  });
  const size = def.length;
  const LIT = Array.from({ length: size }, (_, i) => i);
  const SHADE = Array.from({ length: size }, (_, i) => i);
  const cache = new Map<string, Uint32Array>();
  return {
    C,
    size,
    LIT,
    SHADE,
    ramp: (...names) => {
      for (let i = 0; i < names.length - 1; i++) {
        LIT[C[names[i]]] = C[names[i + 1]];
        SHADE[C[names[i + 1]]] = C[names[i]];
      }
    },
    at: (t, bright = 1) => {
      // dibulatkan ke anak tangga: terasa seperti "palette fade" konsol lama
      const q = Math.round(Math.max(0, Math.min(1, t)) * steps) / steps;
      const bq = Math.round(Math.max(0, Math.min(1, bright)) * 4) / 4;
      const key = `${q}|${bq}`;
      const hit = cache.get(key);
      if (hit) return hit;
      const out = new Uint32Array(size);
      rgb.forEach((tri, i) => {
        const [a, b, k] = q <= 0.5 ? [tri[0], tri[1], q / 0.5] : [tri[1], tri[2], (q - 0.5) / 0.5];
        const c = a.map((v, j) => Math.round((v + (b[j] - v) * k) * bq));
        out[i] = (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0];
      });
      cache.set(key, out);
      return out;
    },
  };
};
