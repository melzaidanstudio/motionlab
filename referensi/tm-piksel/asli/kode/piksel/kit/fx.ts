/**
 * Efek kit (memakai palet kit/warna.ts): guncangan, reruntuhan jatuh, kilau, "!", keringat,
 * cahaya obor ber-dither, suara hantu bergelombang, pantulan genangan.
 * Aturan keterbacaan ponsel: detail yang penting MINIMAL 2 piksel buffer (12 px layar).
 */
import { random } from "remotion";
import { C } from "./warna";
import { bay, OUT, type Pix, type Pt } from "./pix";
import { textOutlined, measure } from "./font";

/** Guncangan kamera: geser bilangan bulat, acak tapi pasti dari frame. amp dalam piksel buffer. */
export const shake = (frame: number, from: number, to: number, amp: number): Pt => {
  if (frame < from || frame >= to) return [0, 0];
  const k = 1 - (frame - from) / (to - from);
  const f = Math.floor(frame / 2);
  const a = Math.max(1, Math.round(amp * k));
  return [Math.round((random(`shx${f}`) * 2 - 1) * a), Math.round((random(`shy${f}`) * 2 - 1) * a * 0.6)];
};

/** Kerikil jatuh dari langit-langit + debu, mulai di frame `from`. */
export const rubble = (d: Pix, frame: number, from: number, x0: number, x1: number, top: number, floor: number, seed: string, n = 12): void => {
  const t = frame - from;
  if (t < 0) return;
  for (let i = 0; i < n; i++) {
    const delay = random(`${seed}d${i}`) * 24;
    const tt = t - delay;
    if (tt < 0) continue;
    const x = Math.round(x0 + random(`${seed}x${i}`) * (x1 - x0));
    const y = Math.round(top + 0.09 * tt * tt);
    const big = random(`${seed}b${i}`) > 0.55;
    if (y < floor) {
      const w = big ? 3 : 2;
      d.rect(x - 1, y - 1, w + 2, w + 2, OUT);
      d.rect(x, y, w, w, big ? C.RK3 : C.RK4);
      // jejak debu di atas kerikil
      for (let k = 1; k < 5; k++) if (bay(x, y - k * 2) < 0.5 - k * 0.1) d.set(x + (k % 2), y - k * 2 - 1, C.RK3);
    } else if (tt - Math.sqrt((floor - top) / 0.09) < 10) {
      // pecah jadi debu di lantai
      const k = tt - Math.sqrt((floor - top) / 0.09);
      for (const [dx, dy] of [[-3, -1], [3, -1], [-2, -3], [2, -3], [0, -4]]) if (bay(x + dx, floor + dy) < 1 - k / 10) d.rect(x + dx * (1 + k / 6), floor + dy - k / 4, 2, 1, C.RK4);
    }
  }
};

/** Kilau bintang 4 sudut, lengan 2 piksel tebal. size 0..1 (berdenyut). */
export const sparkle = (d: Pix, x: number, y: number, size: number, col = C.GEM): void => {
  if (size <= 0.05) return;
  const L = Math.round(3 + size * 6);
  const cx = Math.round(x);
  const cy = Math.round(y);
  d.rect(cx - L - 1, cy - 1, L * 2 + 3, 4, OUT);
  d.rect(cx - 1, cy - L - 1, 4, L * 2 + 3, OUT);
  d.rect(cx - L, cy, L * 2 + 1, 2, col);
  d.rect(cx, cy - L, 2, L * 2 + 1, col);
  d.rect(cx - 1, cy - 1, 4, 4, C.EYEW);
  if (size > 0.6) for (const [dx, dy] of [[-3, -3], [4, -3], [-3, 4], [4, 4]]) d.set(cx + dx, cy + dy, col);
};

/** Gelembung "!" ala game. */
export const bang = (d: Pix, x: number, y: number, pop: number): void => {
  const w = pop > 0.5 ? 13 : 11;
  const h = pop > 0.5 ? 17 : 15;
  const L = Math.round(x - w / 2);
  const T = Math.round(y - h);
  d.rect(L - 1, T, w + 2, h, OUT);
  d.rect(L, T - 1, w, h + 2, OUT);
  d.rect(L, T, w, h, C.EYEW);
  d.poly([[x - 2, T + h], [x + 3, T + h], [x - 1, T + h + 4]], OUT);
  d.poly([[x - 1, T + h - 1], [x + 2, T + h - 1], [x - 0.5, T + h + 2]], C.EYEW);
  const cx = Math.round(x - 1);
  d.rect(cx, T + 3, 3, h - 9, C.RED);
  d.rect(cx, T + h - 4, 3, 2, C.RED);
};

/** Gelembung "?" ala game. */
export const ask = (d: Pix, x: number, y: number): void => {
  const L = Math.round(x - 6);
  const T = Math.round(y - 16);
  d.rect(L - 1, T, 14, 16, OUT);
  d.rect(L, T - 1, 12, 18, OUT);
  d.rect(L, T, 12, 16, C.EYEW);
  d.poly([[x - 2, T + 16], [x + 3, T + 16], [x - 1, T + 20]], OUT);
  const q = [".###.", "##.##", "...##", "..##.", "..##.", ".....", "..##."];
  q.forEach((row, r) => {
    for (let k = 0; k < row.length; k++) if (row[k] === "#") d.rect(L + 1 + k * 2, T + 1 + r * 2, 2, 2, C.UIA0);
  });
};

/** Tetes keringat (cemas). */
export const sweat = (d: Pix, x: number, y: number): void => {
  const X = Math.round(x);
  const Y = Math.round(y);
  d.poly([[X + 1.5, Y - 2], [X + 4.5, Y + 4], [X + 1.5, Y + 6], [X - 1.5, Y + 4]], OUT);
  d.poly([[X + 1.5, Y - 0.5], [X + 3.5, Y + 4], [X + 1.5, Y + 5], [X - 0.5, Y + 4]], C.SKY1);
  d.set(X + 1, Y + 3, C.EYEW);
};

/**
 * Cahaya obor: kolam terang ber-dither di sekitar api, makin jauh makin gelap (bayangan ber-dither).
 * Panggil SESUDAH adegan dan tokoh digambar, SEBELUM UI. flick = denyut kecil 0..1.
 */
export const torchLight = (d: Pix, src: readonly Pt[], r: number, flick: number, dark = 1): void => {
  const R = r * (0.94 + flick * 0.08);
  const near = (x: number, y: number) => {
    let m = 1e9;
    for (const p of src) m = Math.min(m, Math.hypot(x + 0.5 - p[0], (y + 0.5 - p[1]) * 1.1));
    return m / R;
  };
  d.light((x, y) => 1.15 - near(x, y) * 1.25);
  d.light((x, y) => 0.6 - near(x, y) * 1.4);
  if (dark > 0) {
    d.shade((x, y) => (near(x, y) - 0.75) * 1.6 * dark);
    d.shade((x, y) => (near(x, y) - 1.25) * 1.3 * dark);
    d.shade((x, y) => (near(x, y) - 1.9) * 1.0 * dark);
  }
};

/**
 * Pola lapisan sprite: tokoh digambar ke Pix terpisah (0 = tembus), torchLight() diterapkan ke latar
 * saja, lalu tokoh ditempel dengan d.stamp(layer). Sprite tetap bersih (tidak berbintik dither).
 *
 * rimLight:
 * Cahaya tepi: piksel sprite sejauh `width` dari tepi siluet di sisi sumber cahaya (dx -1 = kiri,
 * 1 = kanan) diganti warna c. only = warna yang boleh kena (kulit, kain), supaya mata dan garis aman.
 */
export const rimLight = (layer: Pix, dx: -1 | 1, c: number, only: ReadonlySet<number>, width = 2): void => {
  if (width <= 0) return;
  const src = layer.b.slice();
  const w = layer.w;
  for (let y = 0; y < layer.h; y++)
    for (let x = 0; x < w; x++) {
      const v = src[y * w + x];
      if (!v || !only.has(v)) continue;
      for (let k = 1; k <= width + 1; k++) {
        const nx = x + dx * k;
        if (nx < 0 || nx >= w || src[y * w + nx] === 0) {
          layer.b[y * w + x] = c;
          break;
        }
      }
    }
};

/** Suara hantu: huruf muncul satu-satu, bergelombang naik-turun (6 fps), bertepi gelap. */
export const ghostVoice = (d: Pix, s: string, x: number, y: number, frame: number, from: number, sc = 1): void => {
  const t = frame - from;
  if (t < 0) return;
  const chars = Array.from(s);
  let cx = x - measure(s, sc) / 2;
  chars.forEach((ch, i) => {
    const w = measure(ch, sc) + sc;
    if (t >= i * 3) {
      const wob = Math.round(Math.sin(Math.floor(frame / 5) * 0.9 + i * 0.8) * 2);
      textOutlined(d, ch, cx, y + wob, i % 2 ? C.GH1 : C.EYEW, C.GH0, sc);
    }
    cx += w;
  });
};

/** Satu pantulan di genangan: posisi x sumber cahaya dan dua warnanya (inti, pinggir). */
export type Glint = readonly [x: number, core: number, edge: number];

/**
 * Genangan air ala game: air gelap bergradasi dither, lalu PANTULAN CAHAYA berupa garis-garis
 * putus mendatar (2 piksel tinggi) di bawah tiap sumber cahaya (obor, kristal, pintu), bergoyang
 * riak 7.5 fps. Bukan cermin piksel: cermin jadi noda buram di ukuran ponsel.
 */
export const puddle = (d: Pix, cx: number, cy: number, rx: number, ry: number, frame: number, lights: readonly Glint[] = []): void => {
  const f = Math.floor(frame / 4);
  const inside = (x: number, y: number) => {
    const u = (x + 0.5 - cx) / rx;
    const v = (y + 0.5 - cy) / ry;
    return u * u + v * v <= 1;
  };
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      if (!inside(x, y)) continue;
      const k = (y - (cy - ry)) / (2 * ry);
      d.set(x, y, bay(x, y) < 0.55 - k * 0.5 ? C.WT1 : C.WT0);
    }
  // tepi: bibir gelap di atas, pasir basah di bawah
  for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const u = (x + 0.5 - cx) / rx;
    if (u * u >= 1) continue;
    const e = ry * Math.sqrt(1 - u * u);
    d.set(x, Math.round(cy - e) - 1, C.OUT);
    d.set(x, Math.round(cy + e) + 1, C.SN0);
  }
  // pantulan cahaya: garis putus, makin ke bawah makin pendek
  for (const [lx, core, edge] of lights) {
    if (lx < cx - rx + 3 || lx > cx + rx - 3) continue;
    for (let y = Math.round(cy - ry) + 1, row = 0; y < cy + ry - 1; y += 3, row++) {
      const wob = Math.round(Math.sin(row * 1.7 + f * 0.9) * 2);
      const half = Math.max(1, Math.round(5 - row * 0.9 + Math.sin(row + f) * 1.5));
      for (let x = lx - half + wob; x <= lx + half + wob; x++) {
        if (!inside(x, y) || !inside(x, y + 1)) continue;
        const c = Math.abs(x - lx - wob) <= half / 2 ? core : edge;
        d.set(x, y, c);
        d.set(x, y + 1, c);
      }
    }
  }
  // riak: garis terang 1 piksel melebar
  for (let i = 0; i < 2; i++) {
    const k = ((f + i * 4) % 8) / 8;
    const w = Math.round(rx * (0.25 + k * 0.6));
    const yy = Math.round(cy - ry * 0.2 + i * ry * 0.5);
    for (let x = Math.round(cx - w); x <= cx + w; x += 2) if (inside(x, yy) && bay(x, yy) < 1 - k) d.set(x, yy, C.RK3);
  }
};
