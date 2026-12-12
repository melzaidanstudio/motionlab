/**
 * Mesin piksel kecil. Semua gambar ditulis ke buffer NOMOR WARNA berukuran 180x320 (resolusi dalam),
 * lalu diperbesar 6x tanpa penghalusan. Tidak ada anti-alias: setiap bentuk dirasterisasi sendiri
 * dengan aturan "pusat piksel di dalam bentuk", jadi tepinya selalu tangga piksel yang bersih.
 */
/** Nomor warna garis tepi. Semua palet (definePalette) menaruh OUT di indeks 1. */
export const OUT = 1;

/** Peta naik/turun satu anak tangga dari palet (Palette.LIT / Palette.SHADE). */
export type Ramps = { readonly LIT: readonly number[]; readonly SHADE: readonly number[] };

export const W = 180;
export const H = 320;
export const SCALE = 6;

export type Pt = readonly [number, number];

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Ambang Bayer 4x4, 0..1. Piksel "menyala" kalau nilai < ambang. */
export const bay = (x: number, y: number): number => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

export class Pix {
  readonly b: Uint8Array;
  constructor(
    readonly w = W,
    readonly h = H,
    /** Ramp palet untuk light()/shade(). Buffer adegan WAJIB diberi; topeng tidak perlu. */
    public ramps?: Ramps,
  ) {
    this.b = new Uint8Array(w * h);
  }
  clear(c = 0): void {
    this.b.fill(c);
  }
  set(x: number, y: number, c: number): void {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    if (xi < 0 || yi < 0 || xi >= this.w || yi >= this.h) return;
    this.b[yi * this.w + xi] = c;
  }
  get(x: number, y: number): number {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    return this.b[y * this.w + x];
  }
  rect(x: number, y: number, w: number, h: number, c: number): void {
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x + w));
    const y1 = Math.min(this.h, Math.round(y + h));
    for (let yy = y0; yy < y1; yy++) this.b.fill(c, yy * this.w + x0, yy * this.w + Math.max(x0, x1));
  }
  /** Elips terisi, sumbu tegak. */
  ell(cx: number, cy: number, rx: number, ry: number, c: number): void {
    if (rx < 0.6 && ry < 0.6) return this.set(cx, cy, c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y + 0.5 - cy) / ry;
      if (dy * dy > 1) continue;
      const half = rx * Math.sqrt(1 - dy * dy);
      const x0 = Math.ceil(cx - half - 0.5);
      const x1 = Math.floor(cx + half - 0.5);
      for (let x = x0; x <= x1; x++) this.set(x, y, c);
    }
  }
  /** Elips terisi yang diputar a radian. */
  ellRot(cx: number, cy: number, rx: number, ry: number, a: number, c: number): void {
    const r = Math.max(rx, ry);
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const px = x + 0.5 - cx;
        const py = y + 0.5 - cy;
        const u = (px * ca + py * sa) / rx;
        const v = (-px * sa + py * ca) / ry;
        if (u * u + v * v <= 1) this.set(x, y, c);
      }
  }
  /** Poligon terisi (aturan genap-ganjil, uji pusat piksel). */
  poly(pts: readonly Pt[], c: number): void {
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const p of pts) {
      y0 = Math.min(y0, p[1]);
      y1 = Math.max(y1, p[1]);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const py = y + 0.5;
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        if ((a[1] <= py && b[1] > py) || (b[1] <= py && a[1] > py)) {
          xs.push(a[0] + ((py - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) this.set(x, y, c);
      }
    }
  }
  /** Garis. t<=1: Bresenham satu piksel; t>1: kapsul setebal t. */
  seg(x0: number, y0: number, x1: number, y1: number, t: number, c: number): void {
    if (t <= 1.2) {
      let ax = Math.round(x0);
      let ay = Math.round(y0);
      const bx = Math.round(x1);
      const by = Math.round(y1);
      const dx = Math.abs(bx - ax);
      const dy = -Math.abs(by - ay);
      const sx = ax < bx ? 1 : -1;
      const sy = ay < by ? 1 : -1;
      let err = dx + dy;
      for (;;) {
        this.set(ax, ay, c);
        if (ax === bx && ay === by) break;
        const e2 = 2 * err;
        if (e2 >= dy) {
          err += dy;
          ax += sx;
        }
        if (e2 <= dx) {
          err += dx;
          ay += sy;
        }
      }
      return;
    }
    const r = t / 2;
    const vx = x1 - x0;
    const vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1e-6;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++)
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0;
        const py = y + 0.5 - y0;
        const k = Math.max(0, Math.min(1, (px * vx + py * vy) / len2));
        const ex = px - k * vx;
        const ey = py - k * vy;
        if (ex * ex + ey * ey <= r * r) this.set(x, y, c);
      }
  }
  line(pts: readonly Pt[], t: number, c: number): void {
    for (let i = 0; i + 1 < pts.length; i++) this.seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c);
  }
  /** Tempel buffer lain (0 = tembus). */
  stamp(src: Pix): void {
    for (let i = 0; i < this.b.length; i++) if (src.b[i]) this.b[i] = src.b[i];
  }
  /** Kolam cahaya ber-dither: piksel di dalam bentuk naik satu anak tangga warna kalau lolos Bayer. */
  light(test: (x: number, y: number) => number): void {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const s = test(x, y);
        if (s > 0 && bay(x, y) < s) {
          const i = y * this.w + x;
          if (this.ramps) this.b[i] = this.ramps.LIT[this.b[i]];
        }
      }
  }
  /** Bayangan ber-dither: kebalikan light(). */
  shade(test: (x: number, y: number) => number): void {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const s = test(x, y);
        if (s > 0 && bay(x, y) < s) {
          const i = y * this.w + x;
          if (this.ramps) this.b[i] = this.ramps.SHADE[this.b[i]];
        }
      }
  }
  /** Cahaya berwarna ber-dither: piksel di dalam bentuk DIGANTI warna c kalau lolos Bayer (pantulan cahaya ajaib). */
  tint(test: (x: number, y: number) => number, c: number, only?: (old: number) => boolean): void {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const s = test(x, y);
        const i = y * this.w + x;
        if (s > 0 && bay(x, y) < s && (!only || only(this.b[i]))) this.b[i] = c;
      }
  }
  /** Salin isi buffer lain apa adanya. */
  copy(src: Pix): void {
    this.b.set(src.b);
  }
}

const mask = new Pix();

export type PartOpt = {
  /** Arah bayangan tepi (piksel yang tetangganya di arah ini kosong jadi gelap). */
  dx?: number;
  dy?: number;
  /** Warna kilau di tepi atas-kiri (opsional). */
  hi?: number;
  /** Warna garis tepi; null = tanpa garis. */
  out?: number | null;
};

/**
 * Satu BAGIAN sprite: bentuk digambar sebagai topeng, lalu otomatis diberi garis tepi 1 piksel,
 * warna terang, bayangan tepi kanan-bawah (cahaya dari kiri-atas), dan kilau opsional.
 * Ini yang membuat bentuk kode terasa seperti sprite yang digambar tangan.
 */
export const part = (dst: Pix, draw: (m: Pix) => void, light: number, dark: number, opt: PartOpt = {}): void => {
  const dx = opt.dx ?? 1;
  const dy = opt.dy ?? 1;
  const out = opt.out === undefined ? OUT : opt.out;
  mask.clear();
  draw(mask);
  const w = mask.w;
  const hgt = mask.h;
  let x0 = w;
  let y0 = hgt;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < hgt; y++)
    for (let x = 0; x < w; x++)
      if (mask.b[y * w + x]) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) return;
  if (out !== null) {
    for (let y = y0 - 1; y <= y1 + 1; y++)
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (mask.get(x, y)) continue;
        if (mask.get(x - 1, y) || mask.get(x + 1, y) || mask.get(x, y - 1) || mask.get(x, y + 1)) dst.set(x, y, out);
      }
  }
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      if (!mask.b[y * w + x]) continue;
      let c = light;
      if (!mask.get(x + dx, y + dy) || (dx > 1 && !mask.get(x + 1, y + 1))) c = dark;
      else if (opt.hi !== undefined && (!mask.get(x - 1, y) || !mask.get(x, y - 1)) && !mask.get(x - 1, y - 1)) c = opt.hi;
      dst.set(x, y, c);
    }
};

export const rot = (p: Pt, a: number): Pt => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];

/** Siku dari bahu ke tangan (IK dua ruas). bend = +1 / -1 memilih sisi tekuk. */
export const elbow = (s: Pt, h: Pt, l1: number, l2: number, bend: number): Pt => {
  const vx = h[0] - s[0];
  const vy = h[1] - s[1];
  let d = Math.hypot(vx, vy);
  d = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(l1 + l2 - 0.01, d));
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const hh = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const n = Math.hypot(vx, vy) || 1;
  const ux = vx / n;
  const uy = vy / n;
  return [s[0] + a * ux - bend * hh * uy, s[1] + a * uy + bend * hh * ux];
};
