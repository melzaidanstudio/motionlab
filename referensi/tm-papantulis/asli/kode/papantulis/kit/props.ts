/**
 * Benda-benda doodle papan tulis. Tiap fungsi mengembalikan Drawing: garis hitam + arsiran warna + label.
 * drawingItems(d) mengubahnya jadi item spidol; jadwalkan dengan sequence(items, t0, kecepatan).
 *
 * Pola membuat benda baru: susun garis dari curve()/line()/circle()/box() di sekitar (cx, cy) dikali skala s,
 * satu garis = satu sapuan tangan (jangan terlalu banyak garis pendek, tangan jadi sibuk). Warna hanya lewat fills.
 */
import { arc, box, circle, curve, line, poly, Pt } from "./geom";
import { fill, FillItem, stroke, StrokeItem, write, WriteItem } from "./ink";
import { InkName } from "./palette";

export type Drawing = {
  lines: Pt[][];
  fills: { shape: Pt[]; color: InkName | string; alpha?: number }[];
  labels: { text: string; x: number; y: number; size: number; font?: "marker" | "note"; rot?: number }[];
};
const D = (lines: Pt[][], fills: Drawing["fills"] = [], labels: Drawing["labels"] = []): Drawing => ({ lines, fills, labels });

/** Drawing -> item. Urutan: garis, arsiran, label. w = tebal garis. */
export const drawingItems = (d: Drawing, w = 8): (StrokeItem | FillItem | WriteItem)[] => [
  ...d.lines.map((p) => stroke(p, 0, 1, "black", { w })),
  ...d.fills.map((f) => fill(f.shape, 0, 1, f.color, { w: 20, alpha: f.alpha ?? 0.6 })),
  ...d.labels.map((l) => write(l.text, l.x, l.y, l.size, 0, 1, { font: l.font ?? "note", rot: l.rot })),
];

/** Cangkir kopi dengan uap. */
export const cup = (cx: number, cy: number, s = 1, seed = "cup", color: InkName | string = "orange"): Drawing => {
  const rim = circle(cx, cy - 60 * s, 72 * s, seed + "rim", 16 * s, 0.12);
  const bodyP = curve([[cx - 72 * s, cy - 60 * s], [cx - 64 * s, cy + 20 * s], [cx - 40 * s, cy + 70 * s], [cx + 40 * s, cy + 70 * s], [cx + 64 * s, cy + 20 * s], [cx + 72 * s, cy - 60 * s]], seed + "b", 1);
  const handle = curve([[cx + 68 * s, cy - 30 * s], [cx + 112 * s, cy - 28 * s], [cx + 110 * s, cy + 14 * s], [cx + 58 * s, cy + 26 * s]], seed + "h", 1);
  const saucer = curve([[cx - 120 * s, cy + 66 * s], [cx - 60 * s, cy + 92 * s], [cx + 60 * s, cy + 92 * s], [cx + 120 * s, cy + 66 * s]], seed + "s", 1);
  const steam = [-28, 6, 38].map((dx, i) =>
    curve([[cx + dx * s, cy - 90 * s], [cx + (dx - 14) * s, cy - 120 * s], [cx + (dx + 12) * s, cy - 150 * s], [cx + dx * s, cy - 182 * s]], seed + "st" + i, 1),
  );
  const shape: Pt[] = [...bodyP, [cx - 72 * s, cy - 60 * s]];
  return D([rim, bodyP, handle, saucer, ...steam], [{ shape, color }]);
};

/** Tiket bioskop (kotak bertakik + bintang + tulisan). */
export const ticket = (cx: number, cy: number, s = 1, seed = "tk", label = "FILM"): Drawing => {
  const w = 220 * s;
  const h = 120 * s;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const outline = curve(
    [[x, y], [x + w, y + 2], [x + w, y + h * 0.35], [x + w - 16 * s, y + h * 0.5], [x + w, y + h * 0.65], [x + w - 2, y + h], [x + 2, y + h], [x, y + h * 0.65], [x + 16 * s, y + h * 0.5], [x, y + h * 0.35], [x, y]],
    seed,
    1,
  );
  const perf = line([x + w * 0.7, y + 10 * s], [x + w * 0.7, y + h - 10 * s], seed + "p", 0.5);
  const star = poly(
    Array.from({ length: 11 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = (i % 2 ? 11 : 26) * s;
      return [x + w * 0.85 + Math.cos(a) * r, cy + Math.sin(a) * r] as Pt;
    }),
    seed + "s",
    0.6,
  );
  return D([outline, perf, star], [{ shape: outline, color: "yellow", alpha: 0.45 }], [{ text: label, x: x + w * 0.36, y: cy + 16 * s, size: 50 * s, font: "marker" }]);
};

/** Celengan babi menghadap kanan. Kembalikan juga titik lubang koin lewat slot(). */
export const piggy = (cx: number, cy: number, s = 1, seed = "pig", color: InkName | string = "#F08FA8"): Drawing => {
  const body = circle(cx, cy, 150 * s, seed + "b", 112 * s, 0.12);
  const snout = circle(cx + 156 * s, cy - 6 * s, 24 * s, seed + "sn", 34 * s, 0.1);
  const nos = [line([cx + 150 * s, cy - 16 * s], [cx + 150 * s, cy - 2 * s], seed + "n1", 0.2), line([cx + 162 * s, cy - 16 * s], [cx + 162 * s, cy - 2 * s], seed + "n2", 0.2)];
  const ear = poly([[cx + 52 * s, cy - 96 * s], [cx + 84 * s, cy - 150 * s], [cx + 104 * s, cy - 80 * s]], seed + "e", 1);
  const eye = line([cx + 92 * s, cy - 40 * s], [cx + 92 * s, cy - 26 * s], seed + "ey", 0.2);
  const legs = [-90, -40, 40, 90].map((dx, i) => poly([[cx + dx * s - 14 * s, cy + 98 * s], [cx + dx * s - 14 * s, cy + 140 * s], [cx + dx * s + 14 * s, cy + 140 * s], [cx + dx * s + 14 * s, cy + 98 * s]], seed + "l" + i, 0.6));
  const tail = curve([[cx - 148 * s, cy - 10 * s], [cx - 180 * s, cy - 24 * s], [cx - 178 * s, cy - 54 * s], [cx - 160 * s, cy - 44 * s], [cx - 176 * s, cy - 18 * s], [cx - 204 * s, cy - 20 * s]], seed + "t", 0.8);
  const slot = line([cx - 40 * s, cy - 100 * s], [cx + 30 * s, cy - 104 * s], seed + "sl", 0.4);
  return D([body, snout, ...nos, ear, eye, ...legs, tail, slot], [{ shape: body, color, alpha: 0.5 }]);
};
/** Titik lubang koin celengan (untuk animasi koin jatuh). */
export const piggySlot = (cx: number, cy: number, s = 1): Pt => [cx - 5 * s, cy - 102 * s];

/** Koin "Rp". */
export const coin = (cx: number, cy: number, s = 1, seed = "coin"): Drawing => {
  const c = circle(cx, cy, 34 * s, seed, 34 * s, 0.15);
  return D([c, circle(cx, cy, 24 * s, seed + "i", 24 * s, 0.05)], [{ shape: c, color: "yellow", alpha: 0.85 }], [{ text: "Rp", x: cx, y: cy + 9 * s, size: 26 * s }]);
};

/** Tanda silang besar (coret!). Default merah, tebal. Kembalikan 2 garis. */
export const cross = (cx: number, cy: number, r: number, seed = "x"): Pt[][] => [
  curve([[cx - r, cy - r * 0.9], [cx, cy + 4], [cx + r, cy + r]], seed + "a", 3),
  curve([[cx + r * 0.95, cy - r], [cx + 4, cy - 2], [cx - r, cy + r * 0.92]], seed + "b", 3),
];

/** Oven listrik kecil di meja. */
export const oven = (cx: number, cy: number, s = 1, seed = "ov"): Drawing => {
  const w = 260 * s;
  const h = 170 * s;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const outer = box(x, y, w, h, seed + "o");
  const win = box(x + 22 * s, y + 26 * s, w * 0.62, h * 0.66, seed + "w");
  const knobs = [0.3, 0.62].map((k, i) => circle(x + w * 0.86, y + h * k, 15 * s, seed + "k" + i, 15 * s, 0.1));
  const feet = [line([x + 20 * s, y + h], [x + 20 * s, y + h + 18 * s], seed + "f1"), line([x + w - 20 * s, y + h], [x + w - 20 * s, y + h + 18 * s], seed + "f2")];
  const glow = box(x + 30 * s, y + 34 * s, w * 0.62 - 16 * s, h * 0.66 - 16 * s, seed + "g");
  return D([outer, win, ...knobs, ...feet], [{ shape: glow, color: "orange", alpha: 0.55 }]);
};

/** Roti tawar/bantal dengan sayatan. */
export const bread = (cx: number, cy: number, s = 1, seed = "br"): Drawing => {
  const loaf = curve([[cx - 80 * s, cy + 36 * s], [cx - 86 * s, cy - 10 * s], [cx - 50 * s, cy - 46 * s], [cx, cy - 54 * s], [cx + 50 * s, cy - 46 * s], [cx + 86 * s, cy - 10 * s], [cx + 80 * s, cy + 36 * s], [cx - 80 * s, cy + 36 * s]], seed, 1);
  const cuts = [-36, 0, 36].map((dx, i) => curve([[cx + (dx - 14) * s, cy - 10 * s], [cx + dx * s, cy - 24 * s], [cx + (dx + 14) * s, cy - 34 * s]], seed + i, 0.5));
  return D([loaf, ...cuts], [{ shape: loaf, color: "orange", alpha: 0.5 }]);
};

/** Garis aroma bergelombang naik (3 garis). */
export const aroma = (cx: number, cy: number, s = 1, seed = "ar"): Pt[][] =>
  [-30, 0, 30].map((dx, i) =>
    curve([[cx + dx * s, cy], [cx + (dx + 16) * s, cy - 36 * s], [cx + (dx - 12) * s, cy - 74 * s], [cx + (dx + 10) * s, cy - 112 * s]], seed + i, 1),
  );

/** Toko/rumah kecil dengan atap, tenda bergaris, pintu, dan papan nama. */
export const shop = (cx: number, cy: number, s = 1, seed = "sh", sign = "ROTI", awning: InkName | string = "red"): Drawing => {
  const w = 300 * s;
  const x = cx - w / 2;
  const top = cy - 160 * s;
  const roof = poly([[x - 20 * s, top], [cx, top - 110 * s], [x + w + 20 * s, top]], seed + "r", 1.2);
  const walls = poly([[x, top], [x, cy + 150 * s], [x + w, cy + 150 * s], [x + w, top]], seed + "w", 1.2);
  const awn = curve([[x - 10 * s, top + 70 * s], [x + w * 0.25, top + 92 * s], [x + w * 0.5, top + 70 * s], [x + w * 0.75, top + 92 * s], [x + w + 10 * s, top + 70 * s]], seed + "a", 1);
  const awnTop = line([x - 10 * s, top + 20 * s], [x + w + 10 * s, top + 20 * s], seed + "at", 0.8);
  const door = poly([[cx - 40 * s, cy + 150 * s], [cx - 40 * s, cy + 30 * s], [cx + 40 * s, cy + 30 * s], [cx + 40 * s, cy + 150 * s]], seed + "d", 1);
  const awnShape: Pt[] = [[x - 10 * s, top + 20 * s], [x + w + 10 * s, top + 20 * s], ...awn.slice().reverse()];
  return D([roof, walls, awnTop, awn, door], [{ shape: awnShape, color: awning, alpha: 0.6 }], [{ text: sign, x: cx, y: top - 26 * s, size: 44 * s, font: "marker" }]);
};

/** Orang kecil (ikon antrean): kepala + badan setengah lingkar. */
export const tiny = (cx: number, cy: number, s = 1, seed = "tn"): Pt[][] => [circle(cx, cy, 22 * s, seed + "h", 22 * s, 0.1), arc(cx, cy + 74 * s, 38 * s, Math.PI, Math.PI * 2, seed + "b", 44 * s)];

/** Retakan zig-zag dari a ke b (celengan pecah, tanah retak). */
export const crack = (a: Pt, b: Pt, seed = "ck", n = 6, amp = 22): Pt[] => {
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const nx = -(b[1] - a[1]);
    const ny = b[0] - a[0];
    const l = Math.hypot(nx, ny) || 1;
    const k = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * amp;
    pts.push([a[0] + (b[0] - a[0]) * u + (nx / l) * k, a[1] + (b[1] - a[1]) * u + (ny / l) * k]);
  }
  return poly(pts, seed, 0.6);
};

/** Palu miring (kepala + gagang). ang = derajat putar terhadap (cx, cy) = pusat kepala palu. */
export const hammer = (cx: number, cy: number, s = 1, ang = -30, seed = "hm"): Drawing => {
  const r = (ang * Math.PI) / 180;
  const R = (p: Pt): Pt => [cx + (p[0] * Math.cos(r) - p[1] * Math.sin(r)) * s, cy + (p[0] * Math.sin(r) + p[1] * Math.cos(r)) * s];
  const head = poly([R([-70, -26]), R([70, -26]), R([70, 26]), R([-70, 26]), R([-70, -24])], seed + "h", 0.8);
  const handle = poly([R([-14, 26]), R([-14, 240]), R([14, 240]), R([14, 26])], seed + "g", 0.8);
  return D([head, handle], [{ shape: handle, color: "orange", alpha: 0.6 }]);
};

/** Matahari terbit: setengah lingkaran di garis cakrawala + sinar. */
export const sunrise = (cx: number, cy: number, r = 90, seed = "sun"): Drawing => {
  const disc = arc(cx, cy, r, Math.PI, Math.PI * 2, seed, r, 0.02);
  const hz = line([cx - r * 1.8, cy], [cx + r * 1.8, cy], seed + "hz");
  const rays = [-0.85, -0.6, -0.35, -0.15].flatMap((k, i) => {
    const a1 = Math.PI * (1 + Math.abs(k));
    const a2 = Math.PI * 2 - Math.PI * Math.abs(k);
    return [a1, a2].map((a, j) => line([cx + Math.cos(a) * r * 1.2, cy + Math.sin(a) * r * 1.2], [cx + Math.cos(a) * r * 1.55, cy + Math.sin(a) * r * 1.55], seed + "r" + i + j, 0.4));
  });
  const shape: Pt[] = [...disc, [cx - r, cy]];
  return D([disc, hz, ...rays], [{ shape, color: "yellow", alpha: 0.8 }]);
};

/** Tumpukan uang kertas (3 lembar) dengan "Rp". */
export const cash = (cx: number, cy: number, s = 1, seed = "cs"): Drawing => {
  const sheets = [0, 1, 2].map((i) => box(cx - 80 * s + i * 8 * s, cy - 44 * s - i * 14 * s, 160 * s, 80 * s, seed + i));
  const top = sheets[2];
  return D([...sheets, circle(cx + 16 * s, cy - 44 * s, 20 * s, seed + "c", 20 * s, 0.1)], [{ shape: top, color: "green", alpha: 0.5 }], [{ text: "Rp", x: cx - 36 * s, y: cy - 30 * s, size: 34 * s }]);
};

/** Kotak batang (grafik doodle), dari garis dasar y ke atas setinggi h. */
export const bar = (x: number, base: number, w: number, h: number, seed = "bar"): Pt[] => box(x, base - h, w, h, seed);
