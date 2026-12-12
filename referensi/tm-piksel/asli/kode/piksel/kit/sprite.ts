/**
 * Alat bantu sprite: animasi 8-12 fps, lengan IK dua ruas, tangan, wajah (mata, alis, mulut).
 * Semua digambar langsung pada ukurannya (s = piksel per satuan), tidak pernah diperbesar.
 */
import { elbow, OUT, part, type Pix, type Pt } from "./pix";

/** Frame dibulatkan: pose berganti 30/every kali per detik (3 = 10 fps, 4 = 7.5 fps). */
export const anim = (f: number, every = 3): number => Math.floor(f / every) * every;

/** Pasangan warna ramp untuk satu bagian (terang, gelap). */
export type Duo = readonly [number, number];

export type HandKind = "rest" | "grip" | "open" | "point";

/**
 * Lengan dua ruas dari bahu ke tangan. bend = +1 / -1 memilih sisi tekuk siku.
 * Mengembalikan arah ruas bawah (untuk menghadapkan tangan). Tangan digambar terpisah (hand()).
 */
export const limb = (d: Pix, sh: Pt, h: Pt, seg: number, thick: number, bend: number, col: Duo): { el: Pt; dir: Pt } => {
  const el = elbow(sh, h, seg, seg, bend);
  const n = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1;
  const dir: Pt = [(h[0] - el[0]) / n, (h[1] - el[1]) / n];
  const wrist: Pt = [h[0] - dir[0] * thick * 0.35, h[1] - dir[1] * thick * 0.35];
  part(
    d,
    (m) => {
      m.seg(sh[0], sh[1], el[0], el[1], thick, 1);
      m.seg(el[0], el[1], wrist[0], wrist[1], thick * 0.9, 1);
    },
    col[0],
    col[1],
  );
  return { el, dir };
};

/** Tangan. grip = kepalan melingkari gagang; open = telapak terbuka (kaget); point = menunjuk. */
export const hand = (d: Pix, h: Pt, dir: Pt, kind: HandKind, s: number, side: number, skin: Duo): void => {
  const [hx, hy] = h;
  part(
    d,
    (m) => {
      if (kind === "grip") m.ell(hx, hy, 1.6 * s, 1.8 * s, 1);
      else m.ell(hx, hy, 1.8 * s, 1.6 * s, 1);
      if (kind === "open") {
        for (const k of [-1, 0, 1]) m.ell(hx + k * 0.95 * s, hy - 1.7 * s, 0.5 * s, 0.9 * s, 1);
        m.ell(hx - side * 1.8 * s, hy - 0.3 * s, 0.55 * s, 0.8 * s, 1);
      }
      if (kind === "point") m.seg(hx, hy, hx + dir[0] * 3 * s, hy + dir[1] * 3 * s, 1.1 * s, 1);
    },
    skin[0],
    skin[1],
  );
  if (s < 1.8) return;
  if (kind === "grip") for (const k of [-0.6, 0.4]) d.seg(hx - 1.1 * s, hy + k * s, hx + 1.0 * s, hy + k * s, 1, skin[1]);
};

export type Eyes = "open" | "wide" | "happy" | "squint" | "worried" | "closed";
export type Mouth = "line" | "smile" | "o" | "grin" | "wobble" | "bite";

export type FaceOpt = {
  eyes: Eyes;
  mouth: Mouth;
  /** Bola mata bergeser (piksel), negatif = ke kiri layar. */
  look?: number;
  /** Alis: 0 netral, 1 naik (kaget), -1 turun ke tengah (tegas), "worry" = ujung dalam naik. */
  brows?: number | "worry";
  blush?: number;
  /** Warna kulit gelap (alis, hidung) dan rona. */
  skinDark: number;
  blushC: number;
  white: number;
  mouthIn: number;
  tongue: number;
};

/** Wajah untuk s >= 1.8. fx, fy = pusat wajah (piksel). Mata 2x3 dengan kilau 1 piksel. */
export const face = (d: Pix, fx: number, fy: number, s: number, o: FaceOpt): void => {
  const look = Math.round(o.look ?? 0);
  const ey = Math.round(fy + 0.6 * s);
  const ew = Math.max(2, Math.round(0.7 * s));
  const eh = Math.max(3, Math.round(1.25 * s));
  for (const side of [-1, 1]) {
    const ex = Math.round(fx + side * 2.3 * s);
    // alis 2 piksel tebal supaya terbaca di ponsel
    const bw = Math.round(1.3 * s);
    const by = Math.round(fy - 1.5 * s);
    const bt = Math.max(1, Math.round(s * 0.35));
    if (o.brows === "worry") {
      d.seg(ex - bw / 2, by - (side < 0 ? 0 : 1) * Math.round(0.6 * s), ex + bw / 2, by - (side < 0 ? 1 : 0) * Math.round(0.6 * s), bt + 0.2, o.skinDark);
    } else {
      const b = (o.brows as number | undefined) ?? 0;
      const lift = Math.round(b > 0 ? b * 0.9 * s : 0);
      const slant = b < 0 ? Math.round(-b * 0.6 * s) : 0;
      d.seg(ex - bw / 2, by - lift - (side < 0 ? 0 : slant), ex + bw / 2, by - lift - (side < 0 ? slant : 0), bt + 0.2, o.skinDark);
    }
    const x0 = ex - Math.floor(ew / 2) + look;
    if (o.eyes === "open" || o.eyes === "worried") {
      d.rect(x0, ey - eh + 1, ew, eh, OUT);
      d.set(x0, ey - eh + 1, o.white);
    } else if (o.eyes === "wide") {
      part(d, (m) => m.ell(ex + 0.5, ey - 0.5, 1.15 * s, 1.4 * s, 1), o.white, o.white);
      d.rect(x0 + (ew > 2 ? 1 : 0), ey - eh + 2, Math.max(2, ew - 1), eh - 1, OUT);
    } else if (o.eyes === "happy") {
      d.seg(ex - ew, ey, ex, ey - ew + 1, 1.4, OUT);
      d.seg(ex, ey - ew + 1, ex + ew, ey, 1.4, OUT);
    } else if (o.eyes === "squint") {
      d.rect(x0, ey - 1, ew + 1, 2, OUT);
    } else d.seg(ex - ew, ey, ex + ew, ey, 1.4, OUT);
  }
  if ((o.blush ?? 1) > 0 && o.eyes !== "wide") for (const side of [-1, 1]) d.rect(Math.round(fx + side * 3.5 * s) - 1, Math.round(fy + 2.2 * s), 3, 1, o.blushC);
  d.set(fx + 0.3 * s, fy + 1.9 * s, o.skinDark);
  const mx = Math.round(fx);
  const my = Math.round(fy + 3.4 * s);
  const mw = 1.5 * s;
  if (o.mouth === "line") d.seg(mx - mw * 0.5, my, mx + mw * 0.5, my, 1, OUT);
  else if (o.mouth === "smile") {
    d.seg(mx - mw * 0.8, my - 1, mx - mw * 0.3, my, 1, OUT);
    d.seg(mx - mw * 0.3, my, mx + mw * 0.3, my, 1, OUT);
    d.seg(mx + mw * 0.3, my, mx + mw * 0.8, my - 1, 1, OUT);
  } else if (o.mouth === "o") part(d, (m) => m.ell(mx + 0.5, my + 0.5, 0.75 * s, 0.95 * s, 1), o.mouthIn, o.mouthIn);
  else if (o.mouth === "wobble") {
    // mulut cemas bergelombang
    for (let k = 0; k <= Math.round(mw * 1.4); k++) d.set(mx - Math.round(mw * 0.7) + k, my + ((k >> 1) % 2 === 0 ? 0 : -1), OUT);
  } else if (o.mouth === "bite") {
    d.seg(mx - mw * 0.6, my, mx + mw * 0.6, my, 1, OUT);
    d.rect(mx - 1, my + 1, 2, 1, o.white);
  } else {
    const rx = 1.3 * s;
    const ry = 1.0 * s;
    part(
      d,
      (m) => {
        m.ell(mx + 0.5, my - 0.5, rx, ry, 1);
        m.rect(mx + 0.5 - rx, my - 0.5 - ry, rx * 2, ry, 0);
      },
      o.mouthIn,
      o.mouthIn,
    );
    d.ell(mx + 0.5, my + ry * 0.45, rx * 0.5, ry * 0.3, o.tongue);
    d.seg(mx - rx + 1.5, my - 0.5, mx + rx - 0.5, my - 0.5, 1, o.white);
  }
};
