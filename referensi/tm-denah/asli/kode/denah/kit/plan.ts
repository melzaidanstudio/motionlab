/**
 * Data denah. Satu rumah = satu objek `Plan`, ditulis seperti daftar di atas kertas:
 *
 * - Koordinat dalam METER, dilihat dari atas seperti denah di kertas:
 *   x ke KANAN, y ke BAWAH, dan sisi DEPAN rumah (jalan) ada di BAWAH (y paling besar).
 * - Di dunia 3D: X = x, Z = y, Y = tinggi. Kamera "dari depan" berada di Z besar.
 * - Dinding diukur di as (garis tengah). Luas ruang = luas poligon as-ke-as, jadi jumlah semua
 *   ruang di dalam bangunan = luas bangunan (mis. 36 m²). Periksa dengan `checkPlan()`.
 *
 * Pembeli cukup mengganti isi `Plan` di file cerita: dinding, bukaan (pintu/jendela), ruang, perabot.
 */

export type P2 = readonly [number, number];

export type Opening = {
  readonly kind: "pintu" | "jendela" | "bukaan";
  /** Jarak dari titik awal dinding (a) ke tepi bukaan, meter. */
  readonly at: number;
  /** Lebar bukaan, meter. */
  readonly w: number;
  /** Pintu: engsel di ujung mana ("a" = sisi dekat titik awal). */
  readonly hinge?: "a" | "b";
  /** Pintu: daun membuka ke sisi kiri (+1) atau kanan (-1) dari arah a→b. */
  readonly side?: 1 | -1;
  /** Jendela: tinggi ambang bawah (default 0.9) dan atas (default 2.1). */
  readonly sill?: number;
  readonly top?: number;
  /** Pintu utama (warna kayu lebih gelap, tetap tertutup di tampak depan). */
  readonly main?: boolean;
};

export type Wall = {
  readonly a: P2;
  readonly b: P2;
  /** Tebal dinding, default 0.15. */
  readonly t?: number;
  readonly open?: readonly Opening[];
  /** Dinding luar yang menghadap kamera boneka: dipotong rendah saat tampak potongan (dollhouse). */
  readonly cut?: boolean;
};

export type FloorKind = "kayu" | "keramik" | "paving" | "rumput" | "teras";

export type Room = {
  readonly id: string;
  readonly name: string;
  readonly poly: readonly P2[];
  readonly floor: FloorKind;
  /** Titik label (default: titik tengah kotak batas). */
  readonly label?: P2;
  /** Nama pendek untuk ruang sempit di denah (mis. "K. Mandi"). */
  readonly short?: string;
  /** Titik pil nama di tampak potongan bila bertabrakan dengan pil lain. */
  readonly tag?: P2;
  /** Di luar bangunan (carport, taman): tidak dihitung ke luas bangunan, tanpa plafon. */
  readonly outside?: boolean;
};

export type FurnitureType =
  | "sofa"
  | "mejaTamu"
  | "rakTv"
  | "karpet"
  | "tanaman"
  | "kasur"
  | "kasurSingle"
  | "nakas"
  | "lemari"
  | "meja"
  | "dapur"
  | "kulkas"
  | "mejaMakan"
  | "kloset"
  | "wastafel"
  | "shower"
  | "mobil"
  | "pohon";

export type Furniture = {
  readonly type: FurnitureType;
  readonly at: P2;
  /** Putaran dalam derajat. 0 = menghadap ke depan rumah (y+). */
  readonly rot?: number;
  /** Ruang tempat perabot ini (untuk urutan muncul per ruang). */
  readonly room: string;
  /** Ukuran khusus [lebar, dalam] bila perlu (dapur, lemari, karpet). */
  readonly size?: P2;
  readonly color?: string;
};

export type Plan = {
  readonly name: string;
  /** Kavling: [x0, y0, x1, y1]. */
  readonly lot: readonly [number, number, number, number];
  /** Bangunan: [x0, y0, x1, y1] (untuk atap dan ukuran). */
  readonly building: readonly [number, number, number, number];
  readonly height: number;
  readonly walls: readonly Wall[];
  readonly rooms: readonly Room[];
  readonly furniture: readonly Furniture[];
  /** Atap pelana: bubungan sejajar arah depan-belakang (segitiga terlihat dari depan). */
  readonly roof?: { readonly pitch: number; readonly overhang: number; readonly color: string };
};

export const DEFAULT_T = 0.15;

export const polyArea = (poly: readonly P2[]): number => {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
};

export const bbox = (poly: readonly P2[]): [number, number, number, number] => {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

export const roomLabelAt = (r: Room): P2 => {
  if (r.label) return r.label;
  const [x0, y0, x1, y1] = bbox(r.poly);
  return [(x0 + x1) / 2, (y0 + y1) / 2];
};

export const rect = (x0: number, y0: number, x1: number, y1: number): P2[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

/** "9 m²", "4,5 m²" (koma desimal Indonesia). */
export const fmtArea = (a: number): string => {
  const r = Math.round(a * 10) / 10;
  return `${Number.isInteger(r) ? r.toFixed(0) : r.toFixed(1).replace(".", ",")} m²`;
};

/** "6,00" untuk garis ukuran. */
export const fmtLen = (m: number): string => m.toFixed(2).replace(".", ",");

export const wallLen = (w: Wall): number => Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);

/** Bagian dinding: [s0, s1, y0, y1, jenis]. Jenis dipakai untuk menyembunyikan ambang saat denah. */
export type Piece = { s0: number; s1: number; y0: number; y1: number; part: "solid" | "ambang" | "atas" };

export const wallPieces = (w: Wall, H: number): Piece[] => {
  const L = wallLen(w);
  const t = w.t ?? DEFAULT_T;
  const ops = [...(w.open ?? [])].sort((p, q) => p.at - q.at);
  const out: Piece[] = [];
  let s = -t / 2; // dinding diperpanjang setengah tebal supaya sudut tertutup
  for (const o of ops) {
    if (o.at > s) out.push({ s0: s, s1: o.at, y0: 0, y1: H, part: "solid" });
    const top = o.kind === "jendela" ? (o.top ?? 2.1) : 2.1;
    if (o.kind === "jendela") out.push({ s0: o.at, s1: o.at + o.w, y0: 0, y1: o.sill ?? 0.9, part: "ambang" });
    if (o.kind !== "bukaan" || top < H) out.push({ s0: o.at, s1: o.at + o.w, y0: top, y1: H, part: "atas" });
    s = o.at + o.w;
  }
  if (L + t / 2 > s) out.push({ s0: s, s1: L + t / 2, y0: 0, y1: H, part: "solid" });
  return out;
};

/** Ringkasan luas untuk diperiksa sebelum render: jumlah ruang dalam = luas bangunan. */
export const checkPlan = (p: Plan): { building: number; rooms: number; lot: number; ok: boolean } => {
  const [bx0, by0, bx1, by1] = p.building;
  const [lx0, ly0, lx1, ly1] = p.lot;
  const building = (bx1 - bx0) * (by1 - by0);
  const rooms = p.rooms.filter((r) => !r.outside).reduce((s, r) => s + polyArea(r.poly), 0);
  const lot = (lx1 - lx0) * (ly1 - ly0);
  return { building, rooms, lot, ok: Math.abs(building - rooms) < 0.01 };
};
