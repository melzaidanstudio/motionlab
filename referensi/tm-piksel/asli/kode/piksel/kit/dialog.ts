/**
 * Kotak dialog ala RPG: bingkai emas bersudut terpotong, gradasi dither, tab ikon, teks mengetik
 * huruf demi huruf, panah "lanjut" berkedip. Warna UI dari palet cerita (tidak ikut cahaya).
 */
import { bay, type Pix } from "./pix";
import { measure, text, wrap } from "./font";

export type Ui = {
  readonly bg: number;
  readonly bg2: number;
  readonly border: number;
  readonly text: number;
  readonly shadow: number;
  readonly accent: number;
};

export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** Kotak standar: x 6-174, y 214-250 dalam = y 1284-1500 di layar. Tokoh harus di atas y 210. */
export const BOX: Box = { x: 6, y: 214, w: 168, h: 36 };

/** Ikon 1 warna per huruf: "#" = border, "t" = text, "a" = accent, "." = kosong. */
export type Icon = readonly string[];

export type Caption = { readonly from: number; readonly text: string };

export type DialogOpt = {
  readonly ui: Ui;
  readonly captions: readonly Caption[];
  /** Frame kotak mulai membuka (6 frame). */
  readonly openAt?: number;
  readonly box?: Box;
  readonly icon?: Icon;
  /** Huruf per frame (1 = 30 huruf per detik). */
  readonly speed?: number;
};

/** Ikon cangkir (warung). */
export const ICON_CUP: Icon = ["..t.t..", ".t.t...", ".......", "#######.", "#.....##", "#aaaaaa.#", "#.....##", ".#####.", "#######"];
/** Ikon obor (petualangan). */
export const ICON_TORCH: Icon = ["...a...", "..aat..", "..att..", ".aatta.", "..aaa..", "...#...", "...#...", "...#...", "..###.."];

export const dialogBox = (d: Pix, frame: number, o: DialogOpt): void => {
  const { ui } = o;
  const openAt = o.openAt ?? 0;
  if (frame < openAt) return;
  const B = o.box ?? BOX;
  const open = Math.min(1, (frame - openAt + 1) / 6);
  const h = Math.max(4, Math.round(B.h * open));
  const y = B.y + Math.round((B.h - h) / 2);
  const { x, w } = B;
  d.rect(x + 2, y + 2, w, h, ui.shadow);
  d.rect(x + 1, y, w - 2, h, ui.border);
  d.rect(x, y + 1, w, h - 2, ui.border);
  d.rect(x + 1, y + 1, w - 2, h - 2, ui.shadow);
  d.rect(x + 2, y + 2, w - 4, h - 4, ui.bg);
  for (let yy = y + 2; yy < y + 2 + Math.min(10, h - 4); yy++)
    for (let xx = x + 2; xx < x + w - 2; xx++) if (bay(xx, yy) < 1 - (yy - y - 2) / 10) d.set(xx, yy, ui.bg2);
  d.rect(x + 3, y + 3, w - 6, 1, ui.bg2);
  if (open < 1) return;

  if (o.icon) {
    const tx = x + 6;
    const ty = y - 9;
    d.rect(tx - 1, ty - 1, 15, 12, ui.border);
    d.rect(tx, ty, 13, 10, ui.bg);
    o.icon.forEach((row, r) => {
      for (let k = 0; k < row.length; k++) {
        const ch = row[k];
        const c = ch === "#" ? ui.border : ch === "t" ? ui.text : ch === "a" ? ui.accent : -1;
        if (c >= 0) d.set(tx + 2 + k, ty + r, c);
      }
    });
  }

  const cap = o.captions.filter((c) => frame >= c.from).pop();
  if (!cap) return;
  const shown = Math.max(0, Math.floor((frame - cap.from) * (o.speed ?? 1)));
  const lines = wrap(cap.text, w - 20);
  const lineH = 12;
  const top = y + Math.round((h - lines.length * lineH) / 2) + 2;
  let left = shown;
  lines.forEach((line, i) => {
    const chars = Array.from(line);
    const part = chars.slice(0, Math.max(0, left)).join("");
    left -= chars.length + 1;
    text(d, part, Math.round(x + (w - measure(line)) / 2), top + i * lineH, ui.text, ui.shadow);
  });
  const total = lines.reduce((n, l) => n + Array.from(l).length + 1, 0);
  if (shown >= total + 2) {
    const bob = Math.floor(frame / 8) % 2;
    const ax = x + w - 11;
    const ay = y + h - 7 + bob;
    d.poly([[ax, ay], [ax + 5, ay], [ax + 2.5, ay + 3]], ui.border);
  }
};
