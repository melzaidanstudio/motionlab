import React from "react";
import { random } from "remotion";
import { flow, polyD, Pt, rings, taper } from "./gouge";
import { Ink } from "./print";
import { INK, PAPER } from "./palette";

/**
 * Tokoh cukil: siluet tinta hitam, garis pahat putih mengikuti bentuk otot, pakaian dari blok
 * warna lain (merah/indigo), garis putih pemisah di sekeliling siluet, dan wajah besar yang
 * dicungkil (alis, mata berpupil, hidung, mulut) supaya ekspresi terbaca di layar HP.
 *
 * Sudut lengan/kaki diukur dari arah lurus ke bawah; positif = ke depan (arah hadap).
 * Contoh: lengan lurus ke depan = 1.57, lurus ke atas = 3.14, ke belakang = -0.6.
 * Siku dan lutut menekuk dengan memberi sudut ruas bawah yang berbeda dari ruas atas.
 */
export type Pose = {
  lean: number; // pinggang condong ke depan (+) / belakang (-)
  tilt: number; // kepala menunduk (+) / mendongak (-) relatif dada
  armN: [number, number]; // lengan dekat: [lengan atas, lengan bawah] sudut absolut
  armF: [number, number]; // lengan jauh
  legN: [number, number]; // kaki dekat: [paha, betis]
  legF: [number, number];
  /** punggung membungkuk: dada condong tambahan (radian) di atas pinggang. Positif = membungkuk. */
  hunch?: number;
  /** 0 = profil samping, 1 = tiga perempat menghadap penonton (dada lebar, dua mata terlihat). */
  turn?: number;
};
export type Kind = "bapak" | "ibu" | "anak";
/** tekad = bertekad, tegang = mengejan gigi terkatup, teriak, kaget, senyum, rindu. */
export type Expr = "tekad" | "tegang" | "senyum" | "kaget" | "rindu" | "teriak";

const DIM: Record<Kind, { torso: number; up: number; fore: number; thigh: number; shin: number; head: number; hand: number; wT: number; wA: number; wL: number }> = {
  bapak: { torso: 170, up: 100, fore: 95, thigh: 125, shin: 120, head: 54, hand: 19, wT: 1, wA: 1, wL: 1 },
  ibu: { torso: 158, up: 92, fore: 88, thigh: 118, shin: 116, head: 50, hand: 17, wT: 0.9, wA: 0.85, wL: 0.85 },
  anak: { torso: 112, up: 66, fore: 62, thigh: 78, shin: 76, head: 50, hand: 14, wT: 0.72, wA: 0.72, wL: 0.75 },
};

export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const m = (x: number, y: number) => x + (y - x) * t;
  const m2 = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
  return {
    lean: m(a.lean, b.lean),
    tilt: m(a.tilt, b.tilt),
    armN: m2(a.armN, b.armN),
    armF: m2(a.armF, b.armF),
    legN: m2(a.legN, b.legN),
    legF: m2(a.legF, b.legF),
    hunch: m(a.hunch ?? 0, b.hunch ?? 0),
    turn: m(a.turn ?? 0, b.turn ?? 0),
  };
};

const dirDown = (a: number): Pt => [Math.sin(a), Math.cos(a)];
const add = (p: Pt, v: Pt, k = 1): Pt => [p[0] + v[0] * k, p[1] + v[1] * k];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const SPN = 12;

/** Titik sendi dalam koordinat lokal (pinggul = 0,0; hadap kanan; y ke bawah). */
export const localJoints = (kind: Kind, p: Pose) => {
  const D = DIM[kind];
  const hunch = p.hunch ?? 0;
  const turn = p.turn ?? 0;
  // tulang punggung melengkung: sudut naik dari `lean` di pinggul ke `lean + hunch` di dada
  const angs: number[] = [];
  for (let k = 0; k <= SPN; k++) angs.push(p.lean + hunch * Math.pow(k / SPN, 1.4));
  const pos: Pt[] = [[0, 0]];
  for (let k = 1; k <= SPN; k++) {
    const a = (angs[k - 1] + angs[k]) / 2;
    pos.push(add(pos[k - 1], [Math.sin(a), -Math.cos(a)], D.torso / SPN));
  }
  /** titik di tulang punggung pada jarak `a` dari pinggul, digeser `b` ke depan (+) / belakang (-). */
  const S = (a: number, b: number): Pt => {
    const s = Math.max(0, Math.min(1, a / D.torso)) * SPN;
    const i = Math.min(SPN - 1, Math.floor(s));
    const fr = s - i;
    const ang = lerp(angs[i], angs[i + 1], fr);
    const base = add(pos[i], [pos[i + 1][0] - pos[i][0], pos[i + 1][1] - pos[i][1]], fr);
    const over = Math.max(0, a - D.torso);
    const up: Pt = [Math.sin(ang), -Math.cos(ang)];
    const fw: Pt = [Math.cos(ang), Math.sin(ang)];
    return [base[0] + up[0] * over + fw[0] * b, base[1] + up[1] * over + fw[1] * b];
  };
  const topA = p.lean + hunch;
  const neck = S(D.torso + 4, 4);
  const shN = S(D.torso - 20, turn * 16 * D.wT);
  const shF = S(D.torso - 20, -turn * 22 * D.wT);
  const ha = topA + p.tilt;
  const hUp: Pt = [Math.sin(ha), -Math.cos(ha)];
  const hFw: Pt = [Math.cos(ha), Math.sin(ha)];
  const head = add(neck, hUp, D.head * 1.0);
  const arm = (sh: Pt, a: [number, number]) => {
    const el = add(sh, dirDown(a[0]), D.up);
    const wr = add(el, dirDown(a[1]), D.fore);
    const hand = add(wr, dirDown(a[1]), D.hand * 0.75);
    return { sh, el, wr, hand, a };
  };
  const lowFw: Pt = [Math.cos(p.lean), Math.sin(p.lean)];
  const hipN = add([0, 0], lowFw, turn * 10);
  const hipF = add([0, 0], lowFw, -turn * 10);
  const leg = (hp: Pt, a: [number, number]) => {
    const kn = add(hp, dirDown(a[0]), D.thigh);
    const an = add(kn, dirDown(a[1]), D.shin);
    return { hp, kn, an };
  };
  return { D, S, topA, turn, hunch, neck, shN, shF, head, hUp, hFw, aN: arm(shN, p.armN), aF: arm(shF, p.armF), lN: leg(hipN, p.legN), lF: leg(hipF, p.legF) };
};

/** Sendi dalam koordinat layar, untuk menaruh benda tepat di tangan. */
export const joints = (kind: Kind, p: Pose, x: number, y: number, s: number, facing: 1 | -1) => {
  const J = localJoints(kind, p);
  const W = (q: Pt): Pt => [x + facing * s * q[0], y + s * q[1]];
  return {
    hip: W([0, 0]),
    head: W(J.head),
    sh: W(J.shN),
    handN: W(J.aN.hand),
    handF: W(J.aF.hand),
    wrN: W(J.aN.wr),
    wrF: W(J.aF.wr),
    elN: W(J.aN.el),
    anN: W(J.lN.an),
    anF: W(J.lF.an),
    knN: W(J.lN.kn),
    /** tinggi telapak terendah relatif pinggul (px layar) */
    footDrop: s * (Math.max(J.lN.an[1], J.lF.an[1]) + 14),
  };
};

const capsule = (a: Pt, b: Pt, w1: number, w2: number): string => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const c = (p: Pt, r: number) => `M${p[0] - r} ${p[1]}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  return (
    polyD([
      [a[0] + nx * w1 * 0.5, a[1] + ny * w1 * 0.5],
      [b[0] + nx * w2 * 0.5, b[1] + ny * w2 * 0.5],
      [b[0] - nx * w2 * 0.5, b[1] - ny * w2 * 0.5],
      [a[0] - nx * w1 * 0.5, a[1] - ny * w1 * 0.5],
    ]) +
    c(a, w1 * 0.5) +
    c(b, w2 * 0.5)
  );
};

/** Lengan/kaki dengan otot: lebih tebal di tengah ruas atas (biseps/paha), menyempit ke sendi. */
const limbD = (a: Pt, m: Pt, b: Pt, w: number): string => {
  const bulge = (p: Pt, q: Pt, w1: number, wm: number, w2: number): string => {
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L;
    const ny = dx / L;
    const L1: Pt[] = [];
    const R1: Pt[] = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const ww = (t < 0.4 ? lerp(w1, wm, t / 0.4) : lerp(wm, w2, (t - 0.4) / 0.6)) * 0.5;
      L1.push([p[0] + dx * t + nx * ww, p[1] + dy * t + ny * ww]);
      R1.push([p[0] + dx * t - nx * ww, p[1] + dy * t - ny * ww]);
    }
    const c = (pp: Pt, r: number) => `M${pp[0] - r} ${pp[1]}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
    return polyD([...L1, ...R1.reverse()]) + c(p, w1 * 0.5) + c(q, w2 * 0.5);
  };
  return bulge(a, m, w * 0.92, w * 1.08, w * 0.74) + bulge(m, b, w * 0.78, w * 0.86, w * 0.56);
};

/** Garis pahat sepanjang anggota badan, di sisi `side` (1 = sisi depan/atas). */
const limbCut = (a: Pt, b: Pt, w: number, side: number, cw: number): string => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * side;
  const ny = (dx / L) * side;
  const pts: Pt[] = [];
  for (let i = 0; i <= 6; i++) {
    const t = 0.14 + (0.72 * i) / 6;
    const bow = Math.sin(t * Math.PI) * w * 0.1;
    pts.push([a[0] + dx * t + nx * (w * 0.2 + bow), a[1] + dy * t + ny * (w * 0.2 + bow)]);
  }
  return taper(pts, cw);
};

/** Tangan: telapak lonjong searah lengan bawah + ibu jari. */
const handD = (wr: Pt, hand: Pt, sz: number): string => {
  const dx = hand[0] - wr[0];
  const dy = hand[1] - wr[1];
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const pts: Pt[] = [];
  for (let i = 0; i < 16; i++) {
    const th = (i / 16) * Math.PI * 2;
    const a = Math.cos(th) * sz * 1.15;
    const b = Math.sin(th) * sz * 0.85;
    pts.push([hand[0] + ux * a - uy * b, hand[1] + uy * a + ux * b]);
  }
  const thumb = taper([[hand[0] - ux * sz * 0.6, hand[1] - uy * sz * 0.6], [hand[0] + ux * sz * 0.2 + uy * sz * 1.0, hand[1] + uy * sz * 0.2 - ux * sz * 1.0], [hand[0] + ux * sz * 0.9 + uy * sz * 1.1, hand[1] + uy * sz * 0.9 - ux * sz * 1.1]], sz * 0.75, 0.5, 1);
  return polyD(pts) + thumb;
};

const hull = (pts: Pt[]): Pt[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [];
  for (const q of p) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const hi: Pt[] = [];
  for (const q of [...p].reverse()) {
    while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop();
    hi.push(q);
  }
  return [...lo.slice(0, -1), ...hi.slice(0, -1)];
};

/** Kepala: profil (turn 0) dengan hidung mancung dan dagu, atau tiga perempat (turn 1) lebih bulat. */
export const headD = (c: Pt, r: number, fw: Pt, up: Pt, turn = 0, long = 1): string => {
  const dn: Pt = [-up[0], -up[1]];
  const pts: Pt[] = [];
  const nose = 0.26 * (1 - 0.55 * turn);
  for (let i = 0; i < 64; i++) {
    const th = (i / 64) * Math.PI * 2;
    let k = 1 + 0.05 * turn;
    k += nose * Math.exp(-(((th - 0.26) / 0.13) ** 2)); // hidung
    k += 0.12 * Math.exp(-(((th - 0.95) / 0.26) ** 2)); // dagu
    k += th > 0.3 && th < 1.8 ? 0.12 : 0; // rahang
    k -= 0.06 * Math.exp(-(((th - 0.6) / 0.08) ** 2)); // lekuk antara hidung dan bibir
    const a = Math.cos(th) * r * k;
    const b = Math.sin(th) * r * k * (Math.sin(th) > 0 ? long : 1);
    pts.push([c[0] + fw[0] * a + dn[0] * b, c[1] + fw[1] * a + dn[1] * b]);
  }
  return polyD(pts);
};

/** Tata letak wajah khusus (untuk potret dekat): posisi mata, mulut, hidung, telinga dalam satuan r. */
export type FaceLayout = { eyes: { x: number; s: number }[]; eyeY: number; mouth: [number, number, number]; nose: [number, number][]; ear: number; size: number };

const P = PAPER.light;
const K = INK.black;

/**
 * Wajah dicungkil: alis tebal, mata putih berpupil hitam, hidung, mulut, telinga.
 * Koordinat dalam satuan jari-jari kepala: a = ke depan (arah hadap), b = ke atas.
 * `outline` memberi tepi hitam di sekeliling cungkilan (perlu kalau wajah juga diberi guratan cahaya).
 * `gaze` menggeser pupil (satuan r), `blink` 0..1 menutup mata.
 */
export const Face: React.FC<{
  c: Pt;
  r: number;
  fw: Pt;
  up: Pt;
  expr: Expr;
  turn?: number;
  outline?: number;
  gaze?: Pt;
  blink?: number;
  age?: boolean;
  layout?: FaceLayout;
}> = ({ c, r, fw, up, expr, turn = 0, outline = 0, gaze = [0.04, 0], blink = 0, age = false, layout }) => {
  const at = (a: number, b: number): Pt => [c[0] + fw[0] * a * r + up[0] * b * r, c[1] + fw[1] * a * r + up[1] * b * r];
  const tp = (pts: [number, number][], w: number, shape = 0.55, blunt = 0) => taper(pts.map(([a, b]) => at(a, b)), w * r, shape, blunt);
  const ell = (a: number, b: number, rx: number, ry: number) => {
    const pts: Pt[] = [];
    for (let i = 0; i < 20; i++) {
      const th = (i / 20) * Math.PI * 2;
      pts.push(at(a + Math.cos(th) * rx, b + Math.sin(th) * ry));
    }
    return polyD(pts);
  };
  const poly = (pts: [number, number][]) => polyD(pts.map(([a, b]) => at(a, b)));
  const t = turn;
  const z = layout?.size ?? 1.15;
  const eyes: { x: number; s: number }[] = layout?.eyes ?? (t > 0.3 ? [{ x: lerp(0.46, 0.06, t), s: 1 }, { x: 0.66, s: 0.62 + 0.15 * t }] : [{ x: lerp(0.46, 0.06, t), s: 1 }]);
  const ey = layout?.eyeY ?? 0.06;
  let white = "";
  let black = "";
  const closed = blink > 0.5;
  eyes.forEach(({ x, s }) => {
    const k = s * z;
    const hw = 0.2 * k;
    const V = (v: number) => ey + v * z;
    const gx = x + gaze[0] * s;
    const gy = ey + gaze[1];
    // alis: titik dalam (ke arah hidung, +a), tengah, luar — tinggi relatif mata
    const B: Record<Expr, [number, number, number]> = {
      tekad: [0.1, 0.21, 0.25],
      tegang: [0.07, 0.18, 0.24],
      teriak: [0.09, 0.24, 0.29],
      kaget: [0.3, 0.4, 0.32],
      senyum: [0.22, 0.31, 0.24],
      rindu: [0.3, 0.25, 0.16],
    };
    const [bi, bm, bo] = B[expr];
    white += tp([[x + hw * 1.15, V(bi)], [x, V(bm)], [x - hw * 1.25, V(bo)]], 0.16 * Math.max(0.8, s) * z, 0.45, 1.2);
    if (closed || expr === "senyum") {
      const arc = expr === "senyum" && !closed ? 0.1 : -0.03;
      white += tp([[x - hw, V(-0.02)], [x, V(arc)], [x + hw, V(-0.02)]], 0.09 * z);
    } else if (expr === "teriak" || expr === "tegang") {
      white += tp([[x - hw, V(0.07)], [x + hw * 0.7, V(0)], [x - hw, V(-0.07)]], 0.085 * z, 0.6);
    } else {
      const top = expr === "kaget" ? 0.15 : expr === "rindu" ? 0.02 : expr === "tekad" ? 0.06 : 0.1;
      const bot = expr === "kaget" ? -0.12 : -0.08;
      const inTop = expr === "tekad" ? top - 0.04 : top;
      white += poly([[x - hw, V(0.01)], [x - hw * 0.3, V(top)], [x + hw * 0.5, V(inTop)], [x + hw, V(0)], [x + hw * 0.3, V(bot)], [x - hw * 0.4, V(bot * 0.9)]]);
      const pr = (expr === "kaget" ? 0.055 : 0.078) * Math.max(0.8, s) * z;
      black += ell(Math.min(x + hw * 0.55, gx + hw * 0.15), Math.max(V(bot) + pr * 0.6, Math.min(V(top) - pr * 0.4, gy - 0.01)), pr, pr);
    }
  });
  // hidung
  if (layout) white += tp(layout.nose, 0.075 * z, 0.6);
  else if (t > 0.2) white += tp([[0.36, 0.04], [0.5, -0.1], [0.6, -0.2], [0.5, -0.25]], 0.07 * z, 0.6);
  else white += tp([[0.92, -0.18], [1.0, -0.16]], 0.06 * z);
  // mulut
  const [mx, my, mw] = layout?.mouth ?? [lerp(0.8, 0.42, t), -0.5, lerp(0.15, 0.27, t) * z];
  const M = (v: number) => my + v * z;
  if (expr === "senyum") {
    white += poly([[mx - mw, M(0.07)], [mx, M(0.05)], [mx + mw, M(0.09)], [mx + mw * 0.6, M(-0.07)], [mx, M(-0.13)], [mx - mw * 0.6, M(-0.06)]]);
    black += tp([[mx - mw * 0.7, M(0.02)], [mx + mw * 0.75, M(0.035)]], 0.03 * z);
    white += tp([[mx - mw - 0.14 * z, M(0.24)], [mx - mw - 0.1 * z, M(0.06)], [mx - mw - 0.02, M(-0.02)]], 0.06 * z);
  } else if (expr === "kaget") {
    white += ell(mx, M(-0.03), 0.11 * z, 0.15 * z);
    black += ell(mx, M(-0.03), 0.06 * z, 0.09 * z);
  } else if (expr === "teriak") {
    white += poly([[mx - mw, M(0.09)], [mx + mw, M(0.1)], [mx + mw * 0.75, M(-0.17)], [mx, M(-0.26)], [mx - mw * 0.75, M(-0.16)]]);
    black += poly([[mx - mw * 0.75, M(0.0)], [mx + mw * 0.75, M(0.01)], [mx + mw * 0.55, M(-0.15)], [mx, M(-0.2)], [mx - mw * 0.55, M(-0.14)]]);
    white += tp([[mx - mw - 0.12 * z, M(0.28)], [mx - mw - 0.1 * z, M(0.05)]], 0.05 * z);
  } else if (expr === "tegang") {
    white += poly([[mx - mw, M(0.07)], [mx + mw, M(0.08)], [mx + mw, M(-0.08)], [mx - mw, M(-0.09)]]);
    black += tp([[mx - mw, M(-0.005)], [mx + mw, M(0)]], 0.025 * z, 0.2);
    for (let i = 1; i < 4; i++) {
      const xx = mx - mw + (2 * mw * i) / 4;
      black += tp([[xx, M(0.08)], [xx, M(-0.08)]], 0.022 * z, 0.2);
    }
    white += tp([[mx - mw - 0.12 * z, M(0.28)], [mx - mw - 0.12 * z, M(0.02)]], 0.05 * z);
  } else if (expr === "rindu") {
    white += tp([[mx - mw * 0.8, M(-0.03)], [mx, M(0)], [mx + mw * 0.8, M(-0.04)]], 0.065 * z);
  } else {
    // tekad: bibir terkatup, sudut turun, dagu mengeras
    white += tp([[mx - mw, M(-0.05)], [mx - mw * 0.6, M(0.01)], [mx + mw * 0.6, M(0.01)], [mx + mw, M(-0.04)]], 0.08 * z);
    white += tp([[mx - mw * 0.2, M(-0.2)], [mx + mw * 0.4, M(-0.21)]], 0.04 * z);
  }
  // telinga
  const ex = layout?.ear ?? lerp(-0.12, -0.52, t);
  white += tp([[ex + 0.06 * z, ey + 0.06 * z], [ex - 0.08 * z, ey - 0.02 * z], [ex - 0.06 * z, ey - 0.18 * z], [ex + 0.04 * z, ey - 0.24 * z]], 0.07 * z);
  if (age) {
    // kerut dahi, kaki gagak, garis pipi
    eyes.forEach(({ x, s }) => {
      const k = s * z;
      white += tp([[x - 0.26 * k, ey + 0.04 * z], [x - 0.36 * k, ey - 0.01 * z]], 0.03 * z) + tp([[x - 0.26 * k, ey - 0.04 * z], [x - 0.37 * k, ey - 0.07 * z]], 0.03 * z);
    });
    const ex0 = eyes[0].x - 0.15;
    const ex1 = eyes[eyes.length - 1].x + 0.2;
    white += tp([[ex0, ey + 0.4 * z], [(ex0 + ex1) / 2, ey + 0.43 * z], [ex1, ey + 0.4 * z]], 0.035 * z);
    white += tp([[ex0 + 0.03, ey + 0.49 * z], [(ex0 + ex1) / 2, ey + 0.52 * z], [ex1 - 0.04, ey + 0.49 * z]], 0.03 * z);
    white += tp([[mx - mw - 0.05, M(0.38)], [mx - mw - 0.14 * z, M(0.2)], [mx - mw - 0.12 * z, M(0.04)]], 0.04 * z);
  }
  return (
    <g>
      {outline > 0 ? <path d={white} fill={K} stroke={K} strokeWidth={outline} strokeLinejoin="round" /> : null}
      <path d={white} fill={P} />
      <path d={black} fill={K} />
    </g>
  );
};

/**
 * Tokoh. `x,y` = pinggul di layar, `s` = skala, `facing` 1 kanan / -1 kiri.
 * `held` digambar di antara badan dan lengan dekat: taruh benda yang dipegang di situ
 * (dayung, jala, ikan), supaya tangan dekat menutup gagangnya.
 * `between`: digambar sesudah badan, sebelum benda dipegang dan lengan dekat (lambung depan perahu).
 */
export const Orang: React.FC<{
  kind: Kind;
  pose: Pose;
  x: number;
  y: number;
  s: number;
  facing: 1 | -1;
  expr: Expr;
  id: string;
  held?: React.ReactNode;
  heldBack?: React.ReactNode;
  halo?: number;
  /** true: kaki tidak digambar (tokoh duduk di dalam perahu, tertutup lambung). */
  noLegs?: boolean;
  between?: React.ReactNode;
  gaze?: Pt;
  blink?: number;
}> = ({ kind, pose, x, y, s, facing, expr, id, held, heldBack, halo = 9, noLegs = false, between, gaze, blink = 0 }) => {
  const J = localJoints(kind, pose);
  const D = J.D;
  const S = J.S;
  const turn = J.turn;
  const tf = `translate(${x} ${y}) scale(${facing * s} ${s})`;
  const wA = 30 * D.wA;
  const wL = 44 * D.wL;
  const r = D.head;

  // badan: lebar punggung (-) dan dada/perut (+) sepanjang tulang punggung
  const prof: [number, number, number][] = [
    [0, -30, 28],
    [0.2, -35, 30],
    [0.45, -36, 33],
    [0.68, -35, 42],
    [0.86, -31, 38],
    [1.0, -16, 16],
  ];
  const kb = 1 + 0.2 * turn;
  const kf = 1 + 0.4 * turn;
  const torso = polyD([
    ...prof.map(([u, b]) => S(u * D.torso, b * D.wT * kb)),
    ...prof
      .slice()
      .reverse()
      .map(([u, , f]) => S(u * D.torso, f * D.wT * kf)),
  ]);
  const neck = capsule(S(D.torso - 12, 2), J.neck, 34 * D.wT, 30 * D.wT);
  const head = headD(J.head, r, J.hFw, J.hUp, turn);
  const legD = (l: { hp: Pt; kn: Pt; an: Pt }) => (noLegs ? "" : limbD(l.hp, l.kn, l.an, wL * 0.92));
  const footD = (l: { an: Pt }) =>
    noLegs
      ? ""
      : polyD([
          [l.an[0] - 12 * D.wL, l.an[1] - 12],
          [l.an[0] + 14 * D.wL, l.an[1] - 12],
          [l.an[0] + 48 * D.wL, l.an[1] + 6],
          [l.an[0] + 46 * D.wL, l.an[1] + 14],
          [l.an[0] - 14 * D.wL, l.an[1] + 14],
        ]);
  const armD = (a: { sh: Pt; el: Pt; wr: Pt; hand: Pt }) => limbD(a.sh, a.el, a.wr, wA) + handD(a.wr, a.hand, D.hand * 0.8);

  // pakaian
  const clothes: { d: string; c: "red" | "indigo"; pattern: "check" | "dots" | "none" }[] = [];
  if (kind === "bapak") {
    clothes.push({
      d: polyD(hull([S(14, -38 * kb), S(14, 36 * kf), S(52, 38 * kf), S(52, -38 * kb), add(J.lN.kn, [18, 12]), add(J.lN.kn, [-18, 12]), add(J.lF.kn, [18, 12]), add(J.lF.kn, [-18, 12])])),
      c: "red",
      pattern: "check",
    });
  } else if (kind === "ibu") {
    clothes.push({
      d: polyD(hull([S(16, -40 * kb), S(16, 38 * kf), add(J.lN.an, [28, -6]), add(J.lN.an, [-26, -6]), add(J.lF.an, [28, -6]), add(J.lF.an, [-26, -6])])),
      c: "indigo",
      pattern: "dots",
    });
  } else {
    clothes.push({
      d: polyD(hull([S(10, -32 * kb), S(10, 32 * kf), add(J.lN.kn, [14, -16]), add(J.lN.kn, [-14, -16]), add(J.lF.kn, [14, -16]), add(J.lF.kn, [-14, -16])])),
      c: "indigo",
      pattern: "none",
    });
  }

  // tutup kepala
  let hat = "";
  let scarf = "";
  const hatA = Math.max(-0.35, Math.min(0.35, J.topA + pose.tilt));
  const cUp: Pt = [Math.sin(hatA), -Math.cos(hatA)];
  const cFw: Pt = [Math.cos(hatA), Math.sin(hatA)];
  const at = (a: number, b: number): Pt =>
    kind === "bapak"
      ? [J.head[0] + cFw[0] * a * r + cUp[0] * b * r, J.head[1] + cFw[1] * a * r + cUp[1] * b * r]
      : [J.head[0] + J.hFw[0] * a * r + J.hUp[0] * b * r, J.head[1] + J.hFw[1] * a * r + J.hUp[1] * b * r];
  if (kind === "bapak") {
    hat = polyD([at(-2.1, 0.32), at(-0.7, 0.86), at(0.1, 1.34), at(0.9, 0.88), at(2.2, 0.42), at(2.15, 0.28), at(0.2, 0.5), at(-1.0, 0.46), at(-2.05, 0.2)]);
  } else if (kind === "ibu") {
    const o = -0.32 * turn;
    scarf = polyD([at(0.3, 1.12), at(-0.5, 1.2), at(-1.15, 0.6), at(-1.35, -0.4), at(-1.2, -1.5), at(-0.2, -1.75), at(0.4 + o, -1.2), at(-0.12 + o, -0.62), at(-0.12 + o, 0.36), at(0.5, 0.66), at(0.62, 0.98)]);
  } else {
    hat = polyD([at(-0.95, 0.55), at(-0.65, 1.22), at(-0.2, 1.05), at(0.1, 1.36), at(0.35, 0.98), at(0.75, 1.12), at(0.86, 0.66), at(0.2, 0.78)]);
  }

  // garis pahat di badan dan tungkai
  const cw = 6;
  let cuts = "";
  if (kind !== "ibu" && !noLegs) cuts += limbCut(J.lN.kn, J.lN.an, wL * 0.6, 1, cw) + limbCut(J.lN.hp, J.lN.kn, wL * 0.7, 1, cw * 0.8);
  // punggung mengikuti lengkung
  cuts += taper([0.12, 0.32, 0.52, 0.72, 0.84].map((u) => S(u * D.torso, -22 * D.wT * kb)), 6.5);
  if (kind === "bapak") {
    // dada dan rusuk di sisi depan: makin banyak saat menghadap penonton
    const ch = (u: number, f0: number, f1: number, w: number) => taper([S(u * D.torso + 6, f0 * kf), S(u * D.torso - 4, ((f0 + f1) / 2) * kf), S(u * D.torso + 4, f1 * kf)], w);
    cuts += ch(0.7, 34, 8, 6) + ch(0.55, 30, 10, 4.5) + ch(0.42, 28, 12, 4.5);
    if (turn > 0.3) cuts += ch(0.7, 2, -14, 5) + taper([S(0.62 * D.torso, 4), S(0.4 * D.torso, 6), S(0.25 * D.torso, 4)], 4);
  }
  const torsoFill = kind === "anak" ? INK.red : K;
  const hatCuts =
    kind === "bapak"
      ? flow({
          curve: (u, v) => {
            const a = at(0.1, 1.3);
            const b = at(-1.9 + v * 3.9, 0.4);
            return [a[0] + (b[0] - a[0]) * (0.25 + u * 0.7), a[1] + (b[1] - a[1]) * (0.25 + u * 0.7)];
          },
          lines: 7,
          w: () => 5,
          seg: [0.6, 1],
          samples: 3,
          seed: `${id}hat`,
        })
      : "";

  const patternD = (c: (typeof clothes)[number]) => {
    if (c.pattern === "check") {
      const bx = hull([S(14, -40), add(J.lN.kn, [0, 20]), add(J.lF.kn, [0, 20]), S(52, 40)]);
      const xs = bx.map((p) => p[0]);
      const ys = bx.map((p) => p[1]);
      let d = "";
      const x0 = Math.min(...xs) - 20;
      const x1 = Math.max(...xs) + 20;
      const y0 = Math.min(...ys) - 20;
      const y1 = Math.max(...ys) + 20;
      for (let yy = y0; yy < y1; yy += 26) d += taper([[x0, yy], [x1, yy + 10]], 7, 0.15);
      for (let xx = x0; xx < x1; xx += 30) d += taper([[xx, y0], [xx - 8, y1]], 5, 0.15);
      return d;
    }
    if (c.pattern === "dots") {
      let d = "";
      for (let i = 0; i < 40; i++) {
        const p = add([0, 0], [((i % 5) - 2) * 26 + (Math.floor(i / 5) % 2) * 13, 20 + Math.floor(i / 5) * 30]);
        d += taper([[p[0] - 7, p[1] - 4], [p[0], p[1]], [p[0] + 7, p[1] + 4]], 9);
      }
      return d;
    }
    return "";
  };

  const allSil = [legD(J.lF), footD(J.lF), armD(J.aF), torso, neck, head, legD(J.lN), footD(J.lN), hat, scarf, ...clothes.map((c) => c.d)].join("");
  const nearArm = armD(J.aN);

  return (
    <g>
      {halo > 0 ? (
        <g transform={tf}>
          <path d={allSil + nearArm} fill={P} stroke={P} strokeWidth={halo * 2} strokeLinejoin="round" />
        </g>
      ) : null}
      {heldBack}
      <g transform={tf}>
        <Ink c="black">
          <path d={legD(J.lF) + footD(J.lF)} fill={K} />
          <path d={armD(J.aF)} fill={K} />
          <path d={limbCut(J.aF.sh, J.aF.el, wA, -1, 4)} fill={P} opacity={0.8} />
          <path d={torso + neck} fill={torsoFill} />
        </Ink>
        {clothes.map((c, i) => (
          <Ink key={i} c={c.c}>
            <clipPath id={`${id}cl${i}`}>
              <path d={c.d} />
            </clipPath>
            <path d={c.d} fill={INK[c.c]} />
            {c.pattern === "check" ? <path d={patternD(c)} fill={K} opacity={0.9} clipPath={`url(#${id}cl${i})`} /> : null}
            {c.pattern === "dots" ? <path d={patternD(c)} fill={P} clipPath={`url(#${id}cl${i})`} /> : null}
          </Ink>
        ))}
        <Ink c="black">
          {kind === "ibu" ? null : <path d={legD(J.lN) + footD(J.lN)} fill={K} stroke={P} strokeWidth={5} paintOrder="stroke" />}
          {kind === "ibu" ? <path d={footD(J.lN)} fill={K} /> : null}
          <path d={head} fill={K} />
          {hat ? <path d={hat} fill={K} stroke={P} strokeWidth={5} paintOrder="stroke" /> : null}
          {hatCuts ? <path d={hatCuts} fill={P} /> : null}
          <path d={cuts} fill={P} />
          <Face c={J.head} r={r} fw={J.hFw} up={J.hUp} expr={expr} turn={turn} gaze={gaze} blink={blink} age={kind === "bapak"} />
        </Ink>
        {scarf ? (
          <Ink c="red">
            <path d={scarf} fill={INK.red} stroke={P} strokeWidth={4} paintOrder="stroke" />
            <path d={taper([at(-0.5, 1.0), at(-1.0, 0.4), at(-1.1, -0.6), at(-0.9, -1.4)], 6)} fill={P} />
          </Ink>
        ) : null}
      </g>
      {between}
      {held}
      <g transform={tf}>
        <Ink c="black">
          <path d={nearArm} fill={K} stroke={P} strokeWidth={5} paintOrder="stroke" />
          <path d={limbCut(J.aN.sh, J.aN.el, wA, -1, cw) + limbCut(J.aN.el, J.aN.wr, wA * 0.7, -1, cw * 0.9)} fill={P} />
        </Ink>
      </g>
    </g>
  );
};

/**
 * Potret dekat (close-up) kepala dan bahu, diterangi dari satu sisi (lentera).
 * Sisi yang kena cahaya dicungkil dengan garis lengkung yang makin lebar ke arah cahaya,
 * tepi wajah diberi garis merah (pantulan lentera). `c` = pusat kepala, `r` = jari-jari kepala.
 * `light` 1 = cahaya dari depan wajah, -1 = dari belakang.
 */
const PORTRAIT: FaceLayout = {
  eyes: [
    { x: -0.04, s: 1 },
    { x: 0.64, s: 0.74 },
  ],
  eyeY: 0.02,
  mouth: [0.42, -0.66, 0.27],
  nose: [
    [0.4, -0.02],
    [0.6, -0.18],
    [0.76, -0.32],
    [0.6, -0.38],
  ],
  ear: -0.78,
  size: 1.15,
};

export const Potret: React.FC<{
  c: Pt;
  r: number;
  facing: 1 | -1;
  turn: number;
  tilt: number;
  expr: Expr;
  id: string;
  gaze?: Pt;
  blink?: number;
  /** caping (topi kerucut) di kepala */
  hat?: boolean;
  /** kekuatan cahaya 0..1 (berkedip ikut lentera) */
  glow?: number;
}> = ({ c, r, facing, turn, tilt, expr, id, gaze, blink = 0, hat = true, glow = 1 }) => {
  const tf = `translate(${c[0]} ${c[1]}) scale(${facing} 1)`;
  const up: Pt = [Math.sin(tilt), -Math.cos(tilt)];
  const fw: Pt = [Math.cos(tilt), Math.sin(tilt)];
  const at = (a: number, b: number): Pt => [fw[0] * a * r + up[0] * b * r, fw[1] * a * r + up[1] * b * r];
  const head = headD([0, 0], r, fw, up, turn, 1.22);
  // leher dan bahu (tidak ikut miring kepala)
  const neck = polyD([[-0.55 * r, 0.3 * r], [0.4 * r, 0.5 * r], [0.5 * r, 1.25 * r], [-0.7 * r, 1.3 * r]]);
  const sh = polyD([
    [-2.6 * r, 3.2 * r],
    [-2.3 * r, 1.75 * r],
    [-1.5 * r, 1.18 * r],
    [-0.4 * r, 1.0 * r],
    [0.5 * r, 1.05 * r],
    [1.5 * r, 1.25 * r],
    [2.3 * r, 1.8 * r],
    [2.6 * r, 3.2 * r],
  ]);
  // guratan cahaya: busur konsentris berpusat di sisi gelap, makin lebar ke sisi terang
  const L0: Pt = at(-1.35, 0.1);
  const k = 0.7 + 0.3 * glow;
  const light = rings(L0[0], L0[1], r * 0.7, r * 3.0, r * 0.072, (rr) => Math.max(0, r * 0.075 * k * Math.pow((rr - r * 0.7) / (r * 1.6), 1.3) - 0.4), `${id}lt`);
  const bodyLight = rings(-1.2 * r, 0.6 * r, r * 1.9, r * 4.2, r * 0.09, (rr) => Math.max(0, r * 0.075 * k * Math.pow((rr - r * 1.9) / (r * 2.3), 1.2) - 0.3), `${id}bl`);
  // otot leher, tulang selangka
  const neckCuts = taper([[0.25 * r, 0.6 * r], [0.15 * r, 0.95 * r], [-0.05 * r, 1.2 * r]], r * 0.06) + taper([[-0.2 * r, 1.25 * r], [0.5 * r, 1.32 * r], [1.2 * r, 1.45 * r]], r * 0.05);
  // jambang / janggut tipis: serpihan putih di rahang sisi terang
  let stub = "";
  for (let i = 0; i < 46; i++) {
    const a = 0.1 + random(`${id}sa${i}`) * 0.75;
    const b = -0.55 - random(`${id}sb${i}`) * 0.4;
    if (a * a * 0.6 + (b + 0.2) * (b + 0.2) > 1.2) continue;
    const p = at(a, b);
    stub += taper([[p[0] - 3, p[1] - 5], [p[0], p[1]], [p[0] + 2, p[1] + 6]], r * 0.022);
  }
  // caping: kerucut lebar, bawahnya gelap, atasnya diterangi bulan (guratan memancar)
  const ca = Math.max(-0.3, Math.min(0.3, tilt));
  const cu: Pt = [Math.sin(ca), -Math.cos(ca)];
  const cf: Pt = [Math.cos(ca), Math.sin(ca)];
  const ct = (a: number, bb: number): Pt => { const b = bb + 0.2; return [cf[0] * a * r + cu[0] * b * r, cf[1] * a * r + cu[1] * b * r]; };
  const capD = polyD([ct(-2.15, 0.22), ct(-1.0, 0.74), ct(0.15, 1.4), ct(1.1, 0.95), ct(2.25, 0.44), ct(2.2, 0.28), ct(0.8, 0.5), ct(-0.4, 0.48), ct(-2.1, 0.08)]);
  const capCuts = flow({
    curve: (u, v) => {
      const a = ct(0.15, 1.38);
      const b = ct(-1.95 + v * 4.1, 0.36 + Math.abs(v - 0.5) * 0.1);
      return [a[0] + (b[0] - a[0]) * (0.15 + u * 0.8), a[1] + (b[1] - a[1]) * (0.15 + u * 0.8)];
    },
    lines: 13,
    w: (u) => r * 0.035 * (0.4 + u),
    seg: [0.3, 0.7],
    samples: 4,
    seed: `${id}cap`,
  });
  const rim = taper([ct(-2.05, 0.16), ct(-0.6, 0.44), ct(0.9, 0.46), ct(2.15, 0.33)], r * 0.06, 0.3);
  return (
    <g>
      <g transform={tf}>
        {/* garis putih pemisah */}
        <path d={sh + neck + head + (hat ? capD : "")} fill={P} stroke={P} strokeWidth={18} strokeLinejoin="round" />
        {/* pantulan merah lentera di tepi wajah dan bahu sisi depan */}
        <Ink c="red">
          <g transform={`translate(${r * 0.07} ${r * 0.02})`}>
            <path d={head + sh} fill={INK.red} />
          </g>
        </Ink>
        <Ink c="black">
          <path d={sh + neck} fill={K} />
          <clipPath id={`${id}shc`}>
            <path d={sh} />
          </clipPath>
          <path d={bodyLight} fill={P} clipPath={`url(#${id}shc)`} />
          <path d={neckCuts} fill={P} />
          <path d={head} fill={K} />
          <clipPath id={`${id}hc`}>
            <path d={head} />
          </clipPath>
          <g clipPath={`url(#${id}hc)`}>
            <path d={light} fill={P} />
            <path d={stub} fill={P} />
          </g>
          <Face c={[0, 0]} r={r} fw={fw} up={up} expr={expr} turn={turn} outline={r * 0.07} gaze={gaze} blink={blink} age layout={PORTRAIT} />
          {hat ? (
            <g>
              <path d={capD} fill={K} stroke={P} strokeWidth={10} paintOrder="stroke" />
              <path d={capCuts} fill={P} />
              <path d={rim} fill={P} />
            </g>
          ) : null}
        </Ink>
      </g>
    </g>
  );
};
