/**
 * Tokoh kit: penjelajah kecil (topi gabus, jaket oranye, syal merah, ransel hijau, obor).
 * Tiga tampak: depan (penjelajahDepan), belakang (penjelajahBelakang), samping (penjelajahSamping).
 * Satuan: tinggi berdiri 45 satuan (chibi, kepala besar). s = piksel per satuan:
 *   s 2.2-2.5 shot lebar (100-110 px), s 5-5.5 dekat (dipotong batu/bingkai di pinggang).
 * Titik (x, y) = tengah telapak kaki di lantai. Lantai harus di y itu: kaki tidak tembus lantai.
 *
 * Urutan gambar sudah benar di dalam fungsi: dua lengan tepat sekali, tangan paling akhir
 * (di depan obor yang dipegang). Hitung anggota tubuh: 2 lengan, 2 tangan, 2 kaki, 1 kepala.
 */
import { anim, face, hand, limb, type Eyes, type HandKind, type Mouth } from "./sprite";
import { C } from "./warna";
import { OUT, part, type Pix, type Pt } from "./pix";

const SEG = 6.2; // panjang lengan atas = bawah (satuan). Jangkauan tangan maks 2*SEG*s dari bahu.

// ---------------------------------------------------------------------------------------------
// Obor

/**
 * Obor dipegang di titik grip (posisi tangan). ang = kemiringan gagang (0 tegak, + condong kanan).
 * Api selalu naik ke atas (tidak ikut miring). Mengembalikan pusat api (untuk torchLight).
 */
export const torch = (d: Pix, grip: Pt, ang: number, s: number, frame: number, seed = 0): Pt => {
  const u: Pt = [Math.sin(ang), -Math.cos(ang)];
  const bot: Pt = [grip[0] - u[0] * 3.6 * s, grip[1] - u[1] * 3.6 * s];
  const top: Pt = [grip[0] + u[0] * 4.6 * s, grip[1] + u[1] * 4.6 * s];
  part(d, (m) => m.seg(bot[0], bot[1], top[0], top[1], Math.max(2, 1.3 * s), 1), C.ST1, C.ST0);
  part(d, (m) => m.ell(top[0], top[1], 1.5 * s, 1.2 * s, 1), C.SC0, C.ST0);
  const k = anim(frame, 3) / 3 + seed * 7;
  const w1 = Math.sin(k * 1.7);
  const w2 = Math.cos(k * 2.3);
  const cx = top[0] + u[0] * 1.4 * s;
  const cy = top[1] - 2.6 * s;
  const flame = (rx: number, ry: number, tip: number, oy: number, c: number) => {
    d.ell(cx + w1 * 0.3 * s, cy + oy * s, rx * s, ry * s, c);
    d.poly(
      [
        [cx - rx * 0.8 * s, cy + oy * s - ry * 0.2 * s],
        [cx + w1 * 0.9 * s + w2 * 0.4 * s, cy + oy * s - tip * s],
        [cx + rx * 0.8 * s, cy + oy * s - ry * 0.2 * s],
      ],
      c,
    );
  };
  flame(2.6, 3.0, 6.6 + w2 * 0.8, 0, C.FR0);
  flame(1.9, 2.3, 5.0 + w1 * 0.6, 0.3, C.FR1);
  flame(1.25, 1.6, 3.2, 0.7, C.FR2);
  d.ell(cx, cy + 1.0 * s, Math.max(1, 0.6 * s), Math.max(1, 0.8 * s), C.FR3);
  // bara naik, 2x2 supaya terbaca di ponsel
  for (let i = 0; i < 3; i++) {
    const age = (anim(frame, 2) + i * 9 + seed * 5) % 27;
    const ex = cx + Math.sin(age * 0.5 + i * 2) * 2.2 * s;
    const ey = cy - 4 * s - age * 0.55 * s * 0.5;
    if (age < 22) d.rect(Math.round(ex), Math.round(ey), 2, 2, age < 10 ? C.FR2 : C.FR0);
  }
  return [cx, cy];
};

// ---------------------------------------------------------------------------------------------
// Bagian bersama

const SKIN = [C.SK1, C.SK0] as const;
const JACKET = [C.JK1, C.JK0] as const;
const FACE = { skinDark: C.SK0, blushC: C.PINK, white: C.EYEW, mouthIn: C.HR0, tongue: C.RED };

const hat = (d: Pix, fx: number, fy: number, s: number): void => {
  part(d, (m) => m.ell(fx, fy - 7.3 * s, 5.4 * s, 3.7 * s, 1), C.HT1, C.HT0, { hi: C.DAY });
  part(d, (m) => m.ell(fx, fy - 5.0 * s, 8.6 * s, 1.75 * s, 1), C.HT1, C.HT0);
  d.rect(Math.round(fx - 5.0 * s), Math.round(fy - 6.6 * s), Math.round(10 * s), Math.max(2, Math.round(0.9 * s)), C.SC1);
};

export type ExplorerFront = {
  x: number;
  y: number;
  s: number;
  dy?: number;
  shrug?: number;
  tilt?: number;
  eyes: Eyes;
  mouth: Mouth;
  brows?: number | "worry";
  look?: number;
  handL: Pt; // tangan di sisi KIRI layar
  handR: Pt;
  kindL?: HandKind;
  kindR?: HandKind;
  /** Obor di tangan kiri (-1) atau kanan (1) layar. */
  torchSide?: -1 | 1;
  torchAng?: number;
  /** Geser kaki (satuan) [kiri, kanan] dan angkat kaki [kiri, kanan] untuk melangkah. */
  feet?: readonly [number, number];
  lift?: readonly [number, number];
  /** Jangan gambar kaki (tokoh dipotong batu / bingkai). */
  noLegs?: boolean;
};

const UF = (p: { x: number; y: number; s: number; dy?: number }, ux: number, uy: number): Pt => [p.x + ux * p.s, p.y + (uy + (p.dy ?? 0)) * p.s];

export const frontShoulders = (p: ExplorerFront): [Pt, Pt] => {
  const sh = (p.shrug ?? 0) * 1.6;
  return [UF(p, -5.6, -24.8 - sh), UF(p, 5.6, -24.8 - sh)];
};
export const frontFace = (p: ExplorerFront): Pt => UF(p, p.tilt ?? 0, -33.6 - (p.shrug ?? 0) * 0.5);

const legs = (d: Pix, p: { x: number; y: number; s: number; dy?: number }, feet: readonly [number, number], lift: readonly [number, number]) => {
  const s = p.s;
  ([-1, 1] as const).forEach((side, i) => {
    const hip = UF(p, side * 2.3, -11);
    const foot: Pt = [p.x + (side * 2.6 + feet[i]) * s, p.y - (2.4 + lift[i]) * s];
    part(d, (m) => m.seg(hip[0], hip[1], foot[0], foot[1], 2.9 * s, 1), C.PN1, C.PN0);
    part(d, (m) => {
      m.ell(foot[0] + side * 0.3 * s, p.y - (1.35 + lift[i]) * s, 2.3 * s, 1.45 * s, 1);
      m.rect(foot[0] - 1.5 * s, p.y - (3.2 + lift[i]) * s, 3 * s, 1.6 * s, 1);
    }, C.BT1, C.BT0);
  });
};

/** Tampak depan. */
export const penjelajahDepan = (d: Pix, p: ExplorerFront, frame: number): Pt | null => {
  const s = p.s;
  const [fx, fy] = frontFace(p);
  const sh = (p.shrug ?? 0) * 1.6;
  const [shL, shR] = frontShoulders(p);
  // kuncir di belakang kepala
  part(d, (m) => m.ell(fx + 6.4 * s, fy + 1.6 * s, 1.9 * s, 3.6 * s, 1), C.HR1, C.HR0);
  if (!p.noLegs) legs(d, p, p.feet ?? [0, 0], p.lift ?? [0, 0]);
  part(d, (m) => m.poly([UF(p, -5.2, -15.6), UF(p, 5.2, -15.6), UF(p, 5.5, -10), UF(p, -5.5, -10)], 1), C.PN1, C.PN0);
  part(
    d,
    (m) => {
      m.poly([UF(p, -5.8, -26 - sh), UF(p, 5.8, -26 - sh), UF(p, 6.3, -14.6), UF(p, -6.3, -14.6)], 1);
      m.ell(shL[0], shL[1], 1.9 * s, 1.9 * s, 1);
      m.ell(shR[0], shR[1], 1.9 * s, 1.9 * s, 1);
    },
    C.JK1,
    C.JK0,
    { hi: s > 3 ? C.FR2 : undefined },
  );
  const t2 = s > 3 ? 2 : 1;
  d.seg(...UF(p, 0, -24.5 - sh), ...UF(p, 0, -15.5), t2, C.JK0);
  for (const sx of [-3.3, 3.3]) {
    const a = UF(p, sx - 1.3, -20.2);
    d.rect(a[0], a[1], 2.6 * s, Math.max(2, 0.45 * s), C.JK0);
  }
  d.rect(...UF(p, -6.2, -15.4), 12.4 * s, Math.max(2, 1.0 * s), C.BT0);
  d.rect(...UF(p, -0.8, -15.6), Math.max(2, 1.6 * s), Math.max(2, 1.3 * s), C.FR2);
  for (const sx of [-3.6, 3.6]) part(d, (m) => m.seg(...UF(p, sx, -25.6 - sh), ...UF(p, sx * 0.9, -16.4), 1.4 * s, 1), C.BP1, C.BP0, { out: null });
  // syal
  part(d, (m) => {
    m.ell(...UF(p, 0, -26.3 - sh), 4.7 * s, 1.8 * s, 1);
    m.poly([UF(p, 1.0, -25.6 - sh), UF(p, 3.9, -20.6), UF(p, 2.0, -20.2)], 1);
  }, C.SC1, C.SC0);

  // lengan
  const tside = p.torchSide;
  const arms = ([-1, 1] as const).map((side) =>
    limb(d, side < 0 ? shL : shR, side < 0 ? p.handL : p.handR, SEG * s, 3.0 * s, side < 0 ? 1 : -1, JACKET),
  );

  // kepala
  part(d, (m) => m.ell(fx, fy - 1.2 * s, 7.0 * s, 6.9 * s, 1), C.HR1, C.HR0);
  part(d, (m) => m.ell(fx, fy + 0.5 * s, 6.0 * s, 5.7 * s, 1), C.SK1, C.SK0);
  part(
    d,
    (m) =>
      m.poly(
        ([
          [-6.5, -0.2],
          [-5.2, -3.0],
          [-3.4, -1.1],
          [-1.7, -3.4],
          [0.4, -1.3],
          [2.4, -3.4],
          [4.0, -1.0],
          [5.6, -2.8],
          [6.6, -0.2],
          [6.8, -5.0],
          [-6.8, -5.0],
        ] as const).map(([ux, uy]) => [fx + ux * s, fy + uy * s] as Pt),
        1,
      ),
    C.HR1,
    C.HR0,
    { out: null },
  );
  face(d, fx, fy, s, { ...FACE, eyes: p.eyes, mouth: p.mouth, brows: p.brows, look: p.look });
  hat(d, fx, fy, s);

  let flame: Pt | null = null;
  if (tside) {
    const g = tside < 0 ? p.handL : p.handR;
    flame = torch(d, g, p.torchAng ?? tside * 0.12, s * 0.95, frame);
  }
  ([-1, 1] as const).forEach((side, i) => {
    const kind = (side < 0 ? p.kindL : p.kindR) ?? (tside === side ? "grip" : "rest");
    hand(d, side < 0 ? p.handL : p.handR, arms[i].dir, kind, s, side, SKIN);
  });
  return flame;
};

// ---------------------------------------------------------------------------------------------

export type ExplorerBack = {
  x: number;
  y: number;
  s: number;
  dy?: number;
  shrug?: number;
  /** Kepala menoleh: -1 ke kiri layar, 1 ke kanan, 0 lurus ke depan (menjauhi kamera). */
  look?: number;
  handL: Pt;
  handR: Pt;
  torchSide?: -1 | 1;
  torchAng?: number;
  feet?: readonly [number, number];
  lift?: readonly [number, number];
  /** Kuncir berayun (satuan). */
  sway?: number;
};

/** Tampak belakang (berjalan menjauhi kamera, ransel terlihat). */
export const penjelajahBelakang = (d: Pix, p: ExplorerBack, frame: number): Pt | null => {
  const s = p.s;
  const sh = (p.shrug ?? 0) * 1.6;
  const look = p.look ?? 0;
  const fx = p.x + look * 0.8 * s;
  const fy = p.y + (-33.6 + (p.dy ?? 0) + (p.shrug ?? 0) * 0.4) * s;
  const shL = UF(p, -5.6, -24.8 - sh);
  const shR = UF(p, 5.6, -24.8 - sh);
  // obor dipegang di depan badan: gagang tertutup badan, api terlihat di atas bahu
  let flame: Pt | null = null;
  const tside = p.torchSide;
  legs(d, p, p.feet ?? [0, 0], p.lift ?? [0, 0]);
  part(d, (m) => m.poly([UF(p, -5.2, -15.6), UF(p, 5.2, -15.6), UF(p, 5.5, -10), UF(p, -5.5, -10)], 1), C.PN1, C.PN0);
  const arms = ([-1, 1] as const).map((side) => {
    const h = side < 0 ? p.handL : p.handR;
    return { h, side, sh: side < 0 ? shL : shR };
  });
  part(
    d,
    (m) => {
      m.poly([UF(p, -5.8, -26 - sh), UF(p, 5.8, -26 - sh), UF(p, 6.3, -14.6), UF(p, -6.3, -14.6)], 1);
      m.ell(shL[0], shL[1], 1.9 * s, 1.9 * s, 1);
      m.ell(shR[0], shR[1], 1.9 * s, 1.9 * s, 1);
    },
    C.JK1,
    C.JK0,
  );
  // ransel + gulungan selimut
  part(d, (m) => {
    m.rect(...UF(p, -4.7, -25.0 - sh * 0.6), 9.4 * s, 10.4 * s, 1);
    m.ell(...UF(p, 0, -14.8), 4.7 * s, 1.2 * s, 1);
  }, C.BP1, C.BP0, { hi: C.MS1 });
  d.rect(...UF(p, -4.7, -21.6 - sh * 0.6), 9.4 * s, Math.max(2, 0.6 * s), C.BP0);
  part(d, (m) => m.rect(...UF(p, -2.6, -19.4), 5.2 * s, 3.6 * s, 1), C.BP1, C.BP0);
  d.rect(...UF(p, -0.6, -21.4 - sh * 0.6), Math.max(2, 1.2 * s), Math.max(2, 1.4 * s), C.FR2);
  part(d, (m) => m.ell(...UF(p, 0, -26.2 - sh * 0.6), 5.4 * s, 1.5 * s, 1), C.SN2, C.SN1);
  // lengan (dari belakang: lengan bawah sedikit tertutup badan bila tangan di depan)
  const dirs = arms.map((a) => limb(d, a.sh, a.h, SEG * s, 3.0 * s, a.side < 0 ? 1 : -1, JACKET).dir);
  // pipi yang menoleh (digambar sebelum rambut supaya rambut menutup sebagian)
  if (Math.abs(look) > 0.15) {
    const side = Math.sign(look);
    const k = Math.min(1, Math.abs(look));
    part(d, (m) => m.ell(fx + side * 4.6 * s, fy + 1.1 * s, (1.4 + 1.6 * k) * s, 3.8 * s, 1), C.SK1, C.SK0);
  }
  // kuncir di punggung
  const sw = p.sway ?? 0;
  part(d, (m) => m.ell(fx + sw * s, fy + 6.4 * s, 1.9 * s, 3.8 * s, 1), C.HR1, C.HR0);
  d.rect(fx + sw * s - 1.4 * s, fy + 3.2 * s, 2.8 * s, Math.max(2, 0.8 * s), C.SC1);
  // rambut belakang kepala
  part(d, (m) => m.ell(fx - look * 1.0 * s, fy - 0.6 * s, 6.6 * s, 6.5 * s, 1), C.HR1, C.HR0, { hi: s > 3 ? C.HR1 : undefined });
  if (Math.abs(look) > 0.5) {
    const side = Math.sign(look);
    d.rect(Math.round(fx + side * 5.2 * s) - 1, Math.round(fy + 0.2 * s), 2, 3, OUT);
    d.set(fx + side * 6.6 * s, fy + 1.6 * s, C.SK1);
  }
  hat(d, fx - look * 0.6 * s, fy, s);
  if (tside) {
    const g = tside < 0 ? p.handL : p.handR;
    flame = torch(d, g, p.torchAng ?? tside * 0.15, s * 0.95, frame, 1);
  }
  arms.forEach((a, i) => hand(d, a.h, dirs[i], tside === a.side ? "grip" : "rest", s, a.side, SKIN));
  return flame;
};

// ---------------------------------------------------------------------------------------------

export type ExplorerSide = {
  x: number;
  y: number;
  s: number;
  /** 1 = menghadap kanan, -1 = kiri. */
  face: 1 | -1;
  /** Fase langkah 0..3 (pakai anim). */
  step: number;
  walking: boolean;
  eyes: "open" | "wide" | "squint";
  mouth: "line" | "o" | "smile";
  /** Tangan depan memegang obor di titik ini. */
  handF: Pt;
  torchAng?: number;
};

const FEET: readonly (readonly [number, number, number, number])[] = [
  [3.2, 0, -2.4, 0],
  [1.0, 0, 0.2, 1.3],
  [-2.2, 0, 3.0, 0],
  [0.4, 1.3, 1.2, 0],
];

/** Tampak samping, berjalan. */
export const penjelajahSamping = (d: Pix, p: ExplorerSide, frame: number): Pt => {
  const s = p.s;
  const f = p.face;
  const st = p.walking ? FEET[p.step % 4] : ([1.6, 0, -1.2, 0] as const);
  const bob = p.walking && p.step % 2 === 1 ? -0.7 : 0;
  const V = (ux: number, uy: number): Pt => [p.x + ux * f * s, p.y + (uy + (uy < -10 ? bob : 0)) * s];
  const sh = V(0.4, -24.4);
  // tangan belakang berayun
  const handB = V(-1.2 + (st[0] - 0.4) * 0.8, -15.8);
  limb(d, sh, handB, SEG * s, 2.8 * s, f > 0 ? 1 : -1, [C.JK0, C.JK0]);
  hand(d, handB, [0, 1], "rest", s, -f, [C.SK0, C.SK0]);
  // kaki (belakang lebih gelap)
  const leg = (fxu: number, lift: number, back: boolean) => {
    const hip = V(0, -11);
    const foot = V(fxu, -2.4 - lift);
    part(d, (m) => m.seg(hip[0], hip[1], foot[0], foot[1], 2.9 * s, 1), back ? C.PN0 : C.PN1, C.PN0);
    part(d, (m) => {
      const b = V(fxu + 0.9, -1.35 - lift);
      m.ell(b[0], b[1], 2.6 * s, 1.4 * s, 1);
    }, back ? C.BT0 : C.BT1, C.BT0);
  };
  leg(st[2], st[3], true);
  leg(st[0], st[1], false);
  part(d, (m) => m.poly([V(-3.2, -15.6), V(3.4, -15.6), V(3.4, -10), V(-3.2, -10)], 1), C.PN1, C.PN0);
  // kuncir (di belakang kepala)
  const swing = p.walking ? (p.step % 2) * 0.8 : 0;
  part(d, (m) => m.ell(...V(-6.6, -32.4 + swing), 2.0 * s, 3.4 * s, 1), C.HR1, C.HR0);
  // ransel
  part(d, (m) => {
    const a = V(-3.0, -25.4);
    const b = V(-7.8, -14.6);
    m.rect(Math.min(a[0], b[0]), a[1], Math.abs(b[0] - a[0]), b[1] - a[1], 1);
  }, C.BP1, C.BP0);
  part(d, (m) => m.ell(...V(-5.2, -26.2), 3.0 * s, 1.6 * s, 1), C.SN2, C.SN1);
  part(d, (m) => m.poly([V(-3.6, -26), V(3.8, -26), V(4.2, -14.6), V(-3.8, -14.6)], 1), C.JK1, C.JK0);
  d.rect(Math.min(...[V(-3.8, -15.4)[0], V(4.2, -15.4)[0]]), V(0, -15.4)[1], 8 * s, Math.max(2, s), C.BT0);
  // syal + ujung berkibar
  const flap = p.walking ? Math.floor(frame / 4) % 2 : 0;
  part(d, (m) => {
    m.ell(...V(0.4, -26.2), 3.6 * s, 1.7 * s, 1);
    m.poly([V(-2.0, -26.6), V(-6.6, -25.4 + flap), V(-6.0, -23.4 + flap), V(-2.0, -24.8)], 1);
  }, C.SC1, C.SC0);
  // kepala
  part(d, (m) => m.ell(...V(-0.6, -34.2), 6.3 * s, 6.5 * s, 1), C.HR1, C.HR0);
  part(d, (m) => m.ell(...V(1.6, -33.2), 4.6 * s, 5.3 * s, 1), C.SK1, C.SK0);
  part(d, (m) => m.poly([V(-2, -39), V(5.6, -37.6), V(5.4, -35.6), V(3.4, -36.6), V(2.2, -35.0), V(0.4, -36.4), V(-2, -34)], 1), C.HR1, C.HR0, { out: null });
  const e = V(3.3, -33.0);
  if (p.eyes === "wide") {
    part(d, (m) => m.ell(e[0], e[1], 1.1 * s, 1.4 * s, 1), C.EYEW, C.EYEW);
    d.rect(e[0] + (f > 0 ? 0 : -1), e[1] - 1, 2, 3, OUT);
  } else if (p.eyes === "squint") d.rect(e[0] - 1, e[1], 3, 2, OUT);
  else {
    d.rect(e[0] - 1, e[1] - 1.2 * s, 2, Math.max(3, Math.round(1.2 * s)), OUT);
    d.set(e[0] - 1, e[1] - 1.2 * s, C.EYEW);
  }
  const br = V(3.0, -35.6);
  d.rect(br[0] - 1.2 * s, br[1], 2.2 * s, 2, C.SK0);
  part(d, (m) => m.ell(...V(6.0, -32.4), 0.8 * s, 0.8 * s, 1), C.SK1, C.SK0, { out: null });
  d.rect(...V(2.2, -31.0), 3, 1, C.PINK);
  const mo = V(4.4, -30.0);
  if (p.mouth === "o") part(d, (m) => m.ell(mo[0], mo[1], 0.8 * s, 0.9 * s, 1), C.HR0, C.HR0);
  else d.seg(mo[0] - 0.8 * s, mo[1] - (p.mouth === "smile" ? 1 : 0), mo[0] + 0.6 * s, mo[1], 1, OUT);
  hat(d, V(0.2, 0)[0], V(0, -33.6)[1], s);
  // lengan depan + obor + tangan
  const { dir } = limb(d, sh, p.handF, SEG * s, 3.0 * s, f > 0 ? 1 : -1, JACKET);
  const flame = torch(d, p.handF, p.torchAng ?? f * 0.25, s * 0.95, frame, 2);
  hand(d, p.handF, dir, "grip", s, f, SKIN);
  return flame;
};
