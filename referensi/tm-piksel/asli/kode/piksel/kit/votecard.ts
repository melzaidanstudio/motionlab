/**
 * Kartu vote "Pilih mana?" ala menu game: judul besar (huruf 2x), dua panel pilihan A (kiri) dan
 * B (kanan) dengan ikon, huruf besar, label, dan kursor tangan yang berpindah A <-> B.
 * Masuk 14 frame (judul jatuh memantul, panel geser dari samping), lalu diam supaya terbaca.
 * Tahan kartu minimal 2 detik (60 frame) sesudah masuk. Latar adegan sebaiknya digelapkan dulu
 * (dimBehind) supaya kartu menonjol.
 *
 * Tata letak buffer: judul y 54-82, panel y 92-196 (layar 552-1176), aman dari UI ponsel.
 */
import { bay, OUT, type Pix } from "./pix";
import { measure, text, wrap } from "./font";

export type VoteSide = {
  /** Label pendek (maks 2 baris x 11 huruf). */
  label: string;
  /** Gambar ikon 44x40 piksel dengan pojok kiri atas (x, y). */
  icon: (d: Pix, x: number, y: number, frame: number) => void;
  /** Warna aksen [terang, gelap]. */
  col: readonly [number, number];
};

export type VoteCardOpt = {
  title?: string;
  a: VoteSide;
  b: VoteSide;
  ui: { bg: number; bg2: number; border: number; text: number; shadow: number };
  /** Frame kartu mulai masuk. */
  from: number;
};

/** Gelapkan adegan di belakang kartu (bayangan ber-dither 2 tingkat). Panggil sebelum voteCard. */
export const dimBehind = (d: Pix, k: number): void => {
  if (k <= 0) return;
  d.shade(() => Math.min(1, k * 1.2));
  d.shade(() => Math.min(1, k) * 0.55);
};

const panel = (d: Pix, x: number, y: number, w: number, h: number, ui: VoteCardOpt["ui"], col: readonly [number, number], hot: boolean): void => {
  d.rect(x + 3, y + 3, w, h, ui.shadow);
  d.rect(x + 1, y, w - 2, h, hot ? col[0] : col[1]);
  d.rect(x, y + 1, w, h - 2, hot ? col[0] : col[1]);
  d.rect(x + 2, y + 2, w - 4, h - 4, ui.shadow);
  d.rect(x + 3, y + 3, w - 6, h - 6, ui.bg);
  for (let yy = y + 3; yy < y + 15; yy++) for (let xx = x + 3; xx < x + w - 3; xx++) if (bay(xx, yy) < 1 - (yy - y - 3) / 12) d.set(xx, yy, ui.bg2);
};

/** Kursor tangan menunjuk (piksel 2x). */
const POINTER = ["..##......", ".#..#.....", ".#..#.....", ".#..####..", ".#..#..###", "##..#..#.#", "#.....#..#", "#........#", ".#......#.", "..######.."];

export const voteCard = (d: Pix, frame: number, o: VoteCardOpt): void => {
  const t = frame - o.from;
  if (t < 0) return;
  const { ui } = o;
  const title = o.title ?? "Pilih mana?";
  // judul jatuh dan memantul (bilangan bulat)
  const drop = t < 8 ? Math.round(-60 * Math.pow(1 - t / 8, 2)) : t < 12 ? Math.round(-3 * Math.sin(((t - 8) / 4) * Math.PI)) : 0;
  const tw = measure(title, 2);
  const ty = 58 + drop;
  const bx = Math.round((d.w - tw) / 2) - 8;
  d.rect(bx + 2, ty - 6 + 2, tw + 16, 28, ui.shadow);
  d.rect(bx, ty - 6, tw + 16, 28, ui.border);
  d.rect(bx + 2, ty - 4, tw + 12, 24, ui.bg);
  d.rect(bx + 2, ty - 4, tw + 12, 3, ui.bg2);
  text(d, title, bx + 8, ty, ui.text, ui.shadow, 2);

  const pw = 76;
  const ph = 104;
  const py = 92;
  const sides = [
    { s: o.a, letter: "A", x: 10, enter: t - 4, dir: -1 },
    { s: o.b, letter: "B", x: 94, enter: t - 7, dir: 1 },
  ];
  const cursor = t < 20 ? -1 : Math.floor((t - 20) / 22) % 2;
  // pelat gelap ber-dither di belakang panel: adegan tidak mengintip di sela panel
  if (t >= 4)
    for (let y = py - 4; y < py + ph + 6; y++)
      for (let x = 6; x < d.w - 6; x++) if (bay(x, y) < 0.75) d.set(x, y, ui.shadow);
  sides.forEach(({ s, letter, x, enter, dir }, i) => {
    if (enter < 0) return;
    const slide = enter < 7 ? Math.round(dir * 90 * Math.pow(1 - enter / 7, 2)) : 0;
    const X = x + slide;
    const hot = cursor === i;
    panel(d, X, py, pw, ph, ui, s.col, hot);
    // huruf besar di lencana
    d.rect(X + 4, py + 4, 20, 22, s.col[1]);
    d.rect(X + 5, py + 5, 18, 20, s.col[0]);
    text(d, letter, X + 9, py + 8, ui.shadow, undefined, 2);
    text(d, letter, X + 8, py + 7, ui.text, undefined, 2);
    // ikon
    s.icon(d, X + 28, py + 6, frame);
    // label
    const lines = wrap(s.label, pw - 10);
    lines.slice(0, 2).forEach((ln, k) => text(d, ln, X + Math.round((pw - measure(ln)) / 2), py + 56 + k * 12, ui.text, ui.shadow));
    // garis bawah menyala pada pilihan yang ditunjuk
    if (hot) for (let xx = X + 8; xx < X + pw - 8; xx += 2) d.rect(xx, py + ph - 14, 1, 2, s.col[0]);
    // tombol "pilih" kecil
    const tag = `pilih ${letter}`;
    const tw2 = measure(tag);
    d.rect(X + Math.round((pw - tw2) / 2) - 3, py + ph - 12, tw2 + 6, 9, hot ? s.col[0] : s.col[1]);
    text(d, tag, X + Math.round((pw - tw2) / 2), py + ph - 11, hot ? ui.shadow : ui.text);
  });
  if (cursor >= 0) {
    // kursor di pojok kanan bawah panel, menunjuk tombol "pilih", tidak menutup label
    const cx = (cursor === 0 ? 10 : 94) + pw - 21;
    const cy = py + ph - 24 + (Math.floor(frame / 6) % 2);
    POINTER.forEach((row, r) => {
      for (let k = 0; k < row.length; k++) {
        if (row[k] === "#") d.rect(cx + k * 2, cy + r * 2, 2, 2, OUT);
        else if (row[k] === "." && r > 0 && row.slice(0, k).includes("#") && row.slice(k).includes("#")) d.rect(cx + k * 2, cy + r * 2, 2, 2, ui.text);
      }
    });
  }
};
