/**
 * Tokoh garis spidol (doodle papan tulis): kepala bulat, wajah sederhana, badan bergaris luar, lengan/kaki satu garis
 * tebal. Hasilnya daftar garis (Pt[][]) yang dijadwalkan dengan sequence()/stroke() dari kit/ink.
 *
 *   const dina = person({ x: 300, y: 820, s: 0.9, hair: "hijab", face: "smug", arms: "hips" });
 *   const items = sequence(toItems(dina, "dina"), 20);       // digambar mulai frame 20
 *
 * Bagian dipisah (head, face, body, arms, fills) supaya kepala bisa digeleng/wajah diganti sesudah tergambar:
 * gambar `face` dan `head` di <g transform> sendiri.
 */
import { arc, circle, curve, line, Pt } from "./geom";
import { fill, FillItem, stroke, StrokeItem } from "./ink";
import { InkName } from "./palette";

export type Face = "smile" | "smug" | "shock" | "frown" | "grin" | "think" | "sad";
export type Hair = "hijab" | "short" | "bun" | "bald" | "cap";
export type Arms = "down" | "hips" | "wave" | "point" | "hold" | "cross" | "up";

export type Figure = {
  head: Pt[][];
  face: Pt[][];
  body: Pt[][];
  arms: Pt[][];
  /** arsiran warna: bentuk tertutup + warna */
  fills: { shape: Pt[]; color: InkName | string }[];
  /** titik penting (koordinat papan) untuk menaruh benda di tangan, balon kata, dll. */
  anchor: { head: Pt; handL: Pt; handR: Pt; feet: Pt; mouth: Pt };
};

/** Wajah saja (dipakai person(), atau untuk mengganti ekspresi sesudah tergambar). cx,cy = pusat kepala. */
export const face = (cx: number, cy: number, s: number, kind: Face, seed: string, look = 0): Pt[][] => {
  const e = 24 * s;
  const ey = cy - 4 * s;
  const lx = look * 8 * s;
  const out: Pt[][] = [];
  // mata: titik tebal (garis pendek tegak)
  const eye = (x: number, h: number) => line([x + lx, ey - h], [x + lx, ey + h], seed + x, 0.3);
  if (kind === "shock") {
    out.push(circle(cx - e + lx, ey, 9 * s, seed + "el", 11 * s, 0.1), circle(cx + e + lx, ey, 9 * s, seed + "er", 11 * s, 0.1));
  } else if (kind === "smug") {
    out.push(line([cx - e - 10 * s, ey], [cx - e + 10 * s, ey + 1], seed + "l", 0.3), line([cx + e - 10 * s, ey], [cx + e + 10 * s, ey + 1], seed + "r", 0.3));
  } else {
    out.push(eye(cx - e, 7 * s), eye(cx + e, 7 * s));
  }
  // alis
  const browY = ey - 22 * s;
  if (kind === "frown" || kind === "think")
    out.push(line([cx - e - 13 * s, browY - 6 * s], [cx - e + 11 * s, browY + 4 * s], seed + "bl"), line([cx + e - 11 * s, browY + 4 * s], [cx + e + 13 * s, browY - 6 * s], seed + "br"));
  else if (kind === "shock" || kind === "sad")
    out.push(arc(cx - e, browY - 2 * s, 13 * s, Math.PI * 1.15, Math.PI * 1.85, seed + "bl"), arc(cx + e, browY - 2 * s, 13 * s, Math.PI * 1.15, Math.PI * 1.85, seed + "br"));
  else if (kind === "smug")
    out.push(line([cx - e - 12 * s, browY + 2 * s], [cx - e + 11 * s, browY - 2 * s], seed + "bl"), line([cx + e - 11 * s, browY - 8 * s], [cx + e + 13 * s, browY - 3 * s], seed + "br"));
  // mulut
  const my = cy + 30 * s;
  if (kind === "smile") out.push(arc(cx, my - 14 * s, 22 * s, 0.35, Math.PI - 0.35, seed + "m", 14 * s));
  else if (kind === "grin") out.push(curve([[cx - 26 * s, my - 6 * s], [cx, my + 14 * s], [cx + 26 * s, my - 6 * s], [cx - 26 * s, my - 6 * s]], seed + "m", 0.6));
  else if (kind === "smug") out.push(curve([[cx - 18 * s, my], [cx + 4 * s, my + 4 * s], [cx + 22 * s, my - 8 * s]], seed + "m", 0.5));
  else if (kind === "shock") out.push(circle(cx, my + 2 * s, 11 * s, seed + "m", 14 * s, 0.1));
  else if (kind === "frown" || kind === "sad") out.push(arc(cx, my + 10 * s, 18 * s, Math.PI + 0.4, Math.PI * 2 - 0.4, seed + "m", 10 * s));
  else out.push(line([cx - 14 * s, my + 2 * s], [cx + 12 * s, my - 2 * s], seed + "m", 0.6));
  return out;
};

/**
 * Tokoh berdiri menghadap depan. x = tengah, y = pusat kepala, s = skala (1 = tinggi kira-kira 560 px).
 * handL/handR (opsional) menimpa posisi tangan (koordinat papan) untuk pose khusus: memegang benda, menunjuk.
 */
export const person = (o: {
  x: number;
  y: number;
  s?: number;
  hair?: Hair;
  face?: Face;
  arms?: Arms;
  seed?: string;
  handL?: Pt;
  handR?: Pt;
  /** warna arsiran baju (opsional) */
  shirt?: InkName | string;
  /** warna arsiran kerudung/rambut (opsional) */
  hairColor?: InkName | string;
  skirt?: boolean;
}): Figure => {
  const { x, y, s = 1, hair = "short", arms = "down", seed = "p" } = o;
  const r = 64 * s;
  const head: Pt[][] = [];
  const fills: Figure["fills"] = [];
  if (hair === "hijab") {
    // kerudung: bingkai wajah + kain jatuh ke bahu
    const hood: Pt[] = curve(
      [
        [x - 70 * s, y + 46 * s],
        [x - 84 * s, y - 20 * s],
        [x - 52 * s, y - 80 * s],
        [x, y - 94 * s],
        [x + 52 * s, y - 80 * s],
        [x + 84 * s, y - 20 * s],
        [x + 72 * s, y + 46 * s],
        [x + 104 * s, y + 118 * s],
        [x + 40 * s, y + 140 * s],
        [x - 40 * s, y + 140 * s],
        [x - 104 * s, y + 118 * s],
        [x - 70 * s, y + 46 * s],
      ],
      seed + "hood",
      1.2,
    );
    head.push(hood, circle(x, y, 56 * s, seed + "face", 60 * s, 0.15));
    if (o.hairColor) fills.push({ shape: hood, color: o.hairColor });
  } else {
    head.push(circle(x, y, r, seed + "head", r * 1.04));
    if (hair === "short" || hair === "bun") {
      const top = curve(
        [
          [x - r * 1.02, y + 2 * s],
          [x - r * 0.95, y - r * 0.75],
          [x - r * 0.3, y - r * 1.12],
          [x + r * 0.45, y - r * 1.08],
          [x + r * 1.0, y - r * 0.6],
          [x + r * 1.03, y + 4 * s],
          [x + r * 0.7, y - r * 0.38],
          [x + r * 0.2, y - r * 0.5],
          [x - r * 0.2, y - r * 0.36],
          [x - r * 0.55, y - r * 0.5],
          [x - r * 1.02, y + 2 * s],
        ],
        seed + "hair",
        1,
      );
      head.push(top);
      fills.push({ shape: top, color: o.hairColor ?? "black" });
      if (hair === "bun") head.push(circle(x + r * 0.2, y - r * 1.25, 24 * s, seed + "bun"));
    }
    if (hair === "cap") {
      head.push(curve([[x - r * 1.0, y - r * 0.2], [x - r * 0.7, y - r * 1.0], [x + r * 0.4, y - r * 1.12], [x + r * 1.0, y - r * 0.3]], seed + "cap"));
      head.push(line([x - r * 1.05, y - r * 0.22], [x + r * 1.7, y - r * 0.32], seed + "brim"));
    }
    // telinga
    head.push(arc(x - r * 1.0, y + 4 * s, 12 * s, Math.PI * 0.5, Math.PI * 1.5, seed + "el"), arc(x + r * 1.0, y + 4 * s, 12 * s, -Math.PI * 0.5, Math.PI * 0.5, seed + "er"));
  }
  const fc = face(x, y, s, o.face ?? "smile", seed + "f");

  // badan
  const sh = y + 120 * s; // bahu
  const wa = y + 300 * s; // pinggang/ujung baju
  const body: Pt[][] = [];
  const torso: Pt[] = curve(
    [
      [x - 30 * s, y + r + 6 * s],
      [x - 76 * s, sh],
      [x - 84 * s, wa],
      [x + 84 * s, wa],
      [x + 76 * s, sh],
      [x + 30 * s, y + r + 6 * s],
    ],
    seed + "torso",
    1.2,
  );
  if (hair !== "hijab") body.push(curve([[x - 30 * s, y + r + 6 * s], [x, y + r + 26 * s], [x + 30 * s, y + r + 6 * s]], seed + "neck"));
  body.push(torso);
  if (o.shirt) fills.push({ shape: [...torso, torso[0]], color: o.shirt });
  const legTop = wa;
  const foot = y + 500 * s;
  if (o.skirt) {
    const skirt = curve([[x - 84 * s, wa], [x - 104 * s, y + 430 * s], [x + 104 * s, y + 430 * s], [x + 84 * s, wa]], seed + "skirt", 1);
    body.push(skirt);
    body.push(line([x - 34 * s, y + 432 * s], [x - 36 * s, foot], seed + "ll"), line([x + 34 * s, y + 432 * s], [x + 36 * s, foot], seed + "lr"));
  } else {
    body.push(line([x - 36 * s, legTop], [x - 40 * s, foot], seed + "ll"), line([x + 36 * s, legTop], [x + 40 * s, foot], seed + "lr"));
  }
  body.push(line([x - 40 * s, foot], [x - 72 * s, foot + 2 * s], seed + "fl"), line([x + 40 * s, foot], [x + 72 * s, foot + 2 * s], seed + "fr"));

  // lengan: bahu -> siku -> tangan
  const shL: Pt = [x - 74 * s, sh + 6 * s];
  const shR: Pt = [x + 74 * s, sh + 6 * s];
  const pose: Record<Arms, [Pt, Pt, Pt, Pt]> = {
    down: [[x - 100 * s, sh + 100 * s], [x - 104 * s, sh + 190 * s], [x + 100 * s, sh + 100 * s], [x + 104 * s, sh + 190 * s]],
    hips: [[x - 150 * s, sh + 70 * s], [x - 84 * s, wa - 30 * s], [x + 150 * s, sh + 70 * s], [x + 84 * s, wa - 30 * s]],
    wave: [[x - 100 * s, sh + 100 * s], [x - 104 * s, sh + 190 * s], [x + 150 * s, sh - 10 * s], [x + 170 * s, sh - 120 * s]],
    point: [[x - 100 * s, sh + 100 * s], [x - 104 * s, sh + 190 * s], [x + 150 * s, sh + 30 * s], [x + 250 * s, sh + 10 * s]],
    hold: [[x - 110 * s, sh + 90 * s], [x - 40 * s, sh + 150 * s], [x + 110 * s, sh + 90 * s], [x + 40 * s, sh + 150 * s]],
    cross: [[x - 100 * s, sh + 90 * s], [x + 50 * s, sh + 80 * s], [x + 100 * s, sh + 90 * s], [x - 50 * s, sh + 95 * s]],
    up: [[x - 140 * s, sh - 40 * s], [x - 160 * s, sh - 160 * s], [x + 140 * s, sh - 40 * s], [x + 160 * s, sh - 160 * s]],
  };
  const [eL, hL0, eR, hR0] = pose[arms];
  const hL = o.handL ?? hL0;
  const hR = o.handR ?? hR0;
  const elbow = (a: Pt, h: Pt, e: Pt): Pt => (o.handL || o.handR ? [(a[0] + h[0]) / 2 + (e[0] - (a[0] + h[0]) / 2) * 0.5, (a[1] + h[1]) / 2 + 20 * s] : e);
  const armsL: Pt[][] = [
    curve([shL, elbow(shL, hL, eL), hL], seed + "al", 1),
    curve([shR, elbow(shR, hR, eR), hR], seed + "ar", 1),
    circle(hL[0], hL[1], 13 * s, seed + "hl", 13 * s, 0.1),
    circle(hR[0], hR[1], 13 * s, seed + "hr", 13 * s, 0.1),
  ];
  return { head, face: fc, body, arms: armsL, fills, anchor: { head: [x, y], handL: hL, handR: hR, feet: [x, foot], mouth: [x, y + 30 * s] } };
};

/**
 * Figure -> item spidol berurutan (kepala, wajah, badan, lengan, lalu arsiran warna).
 * Lebar garis: kepala/badan 8, wajah 7, lengan/kaki 9. Pakai sequence(items, t0) untuk menjadwalkan.
 */
export const toItems = (fg: Figure, opts: { w?: number; fills?: boolean } = {}): (StrokeItem | FillItem)[] => {
  const w = opts.w ?? 8;
  const out: (StrokeItem | FillItem)[] = [];
  fg.head.forEach((p) => out.push(stroke(p, 0, 1, "black", { w })));
  fg.face.forEach((p) => out.push(stroke(p, 0, 1, "black", { w: w * 0.9 })));
  fg.body.forEach((p) => out.push(stroke(p, 0, 1, "black", { w })));
  fg.arms.forEach((p) => out.push(stroke(p, 0, 1, "black", { w: w * 1.1 })));
  if (opts.fills !== false) fg.fills.forEach((fl) => out.push(fill(fl.shape, 0, 1, fl.color, { w: 20, alpha: fl.color === "black" ? 0.95 : 0.55 })));
  return out;
};
