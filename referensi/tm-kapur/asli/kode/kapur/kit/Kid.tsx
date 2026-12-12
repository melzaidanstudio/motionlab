import { Easing, interpolate } from "remotion";
import { CHALK } from "./palette";
import { circle, hatch, line, poly, Pt } from "./geom";
import { Item, shade, stroke } from "./chalk";

/**
 * Tokoh kapur "Bima": kepala bulat, rambut jabrik, baju kuning diarsir, tangan dan kaki dua ruas.
 * Semua sudut dalam derajat, ABSOLUT terhadap layar: 0 = ke bawah, 90 = ke kanan, -90 = ke kiri, 180 = ke atas.
 * Kaki selalu menapak: tokoh digeser supaya kaki terendah tepat di `feet`.
 */
export type Pose = {
  lean: number; // condong badan (+ ke kanan)
  head: number; // miring kepala relatif badan
  armL: [number, number]; // lengan kiri layar: [lengan atas, lengan bawah]
  armR: [number, number];
  legL: [number, number];
  legR: [number, number];
  look?: [number, number]; // arah lirik mata, -1..1
};

export type Expr = "curious" | "puzzled" | "wow" | "happy" | "grin";

export const POSE: Record<string, Pose> = {
  stand: { lean: 0, head: 0, armL: [-14, -8], armR: [14, 8], legL: [-8, -4], legR: [8, 4], look: [0, 0] },
  lookUp: { lean: -4, head: -10, armL: [-18, -10], armR: [16, 10], legL: [-9, -4], legR: [9, 4], look: [0.3, -1] },
  scratch: { lean: 3, head: 12, armL: [-20, -6], armR: [148, -132], legL: [-9, -4], legR: [8, 3], look: [-0.4, -0.9] },
  pointUpR: { lean: -2, head: -6, armL: [-16, -8], armR: [150, 165], legL: [-9, -4], legR: [10, 5], look: [0.6, -0.9] },
  pointL: { lean: -2, head: -4, armL: [-100, -96], armR: [14, 6], legL: [-10, -5], legR: [10, 4], look: [-1, -0.2] },
  pointR: { lean: 2, head: 4, armL: [-14, -6], armR: [100, 96], legL: [-10, -4], legR: [10, 5], look: [1, -0.2] },
  shadeEyes: { lean: -3, head: -6, armL: [-16, -8], armR: [168, -115], legL: [-10, -4], legR: [10, 4], look: [0.8, -0.6] },
  cheer: { lean: 0, head: 0, armL: [-150, -165], armR: [150, 165], legL: [-12, -6], legR: [12, 6], look: [0, -0.2] },
  wave: { lean: 2, head: 6, armL: [-16, -8], armR: [130, 175], legL: [-9, -4], legR: [9, 4], look: [0, 0] },
  wave2: { lean: 2, head: 6, armL: [-16, -8], armR: [130, 145], legL: [-9, -4], legR: [9, 4], look: [0, 0] },
};

const dir = (deg: number): Pt => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
const rot = (p: Pt, c: Pt, deg: number): Pt => {
  const r = (deg * Math.PI) / 180;
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)];
};

const mixPose = (a: Pose, b: Pose, u: number): Pose => {
  const m = (x: number, y: number) => x + (y - x) * u;
  const m2 = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
  const la = a.look ?? [0, 0];
  const lb = b.look ?? [0, 0];
  return {
    lean: m(a.lean, b.lean),
    head: m(a.head, b.head),
    armL: m2(a.armL, b.armL),
    armR: m2(a.armR, b.armR),
    legL: m2(a.legL, b.legL),
    legR: m2(a.legR, b.legR),
    look: m2(la, lb),
  };
};

/**
 * Pose pada frame t dari daftar kunci [frame, pose, lama transisi].
 * Dibulatkan per 2 frame supaya gerak terasa digambar tangan.
 */
export const poseAt = (t: number, keys: [number, Pose, number?][]): Pose => {
  const tt = Math.floor(t / 2) * 2;
  let pose = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [at, p, dur = 8] = keys[i];
    const u = interpolate(tt, [at, at + dur], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    if (u > 0) pose = mixPose(pose, p, u);
  }
  return pose;
};

export const exprAt = (t: number, keys: [number, Expr][]): Expr => {
  let e = keys[0][1];
  for (const [at, x] of keys) if (t >= at) e = x;
  return e;
};

/** Ayunan kecil terus-menerus (napas), supaya tokoh tidak pernah diam mati. */
export const alive = (p: Pose, t: number, amt = 1): Pose => ({
  ...p,
  lean: p.lean + Math.sin(t * 0.11) * 1.5 * amt,
  head: p.head + Math.sin(t * 0.09 + 1) * 3 * amt,
});

export const kid = (o: {
  x: number;
  feet: number;
  pose: Pose;
  expr: Expr;
  t0: number; // mulai digambar
  dur?: number; // lama menggambar seluruh tokoh
  s?: number;
  seed?: string;
  shirt?: string;
}): Item[] => {
  const s = o.s ?? 1;
  const seed = o.seed ?? "kid";
  const P = o.pose;
  const shirt = o.shirt ?? CHALK.yellow;
  const C = CHALK.white;

  // kaki dari pinggul (0,0), lalu geser supaya menapak
  const hipL: Pt = [-15 * s, 0];
  const hipR: Pt = [15 * s, 0];
  const kneeL = add(hipL, dir(P.legL[0]), 58 * s);
  const footL = add(kneeL, dir(P.legL[1]), 56 * s);
  const kneeR = add(hipR, dir(P.legR[0]), 58 * s);
  const footR = add(kneeR, dir(P.legR[1]), 56 * s);
  const low = Math.max(footL[1], footR[1]);
  const off: Pt = [o.x, o.feet - low];
  const T = (p: Pt): Pt => [p[0] + off[0], p[1] + off[1]];

  const hip: Pt = T([0, 0]);
  const up: Pt = [Math.sin((P.lean * Math.PI) / 180), -Math.cos((P.lean * Math.PI) / 180)];
  const shoulderC = add(hip, up, 100 * s);
  const R = (p: Pt) => rot(p, hip, P.lean);
  const hemL = R([hip[0] - 40 * s, hip[1]]);
  const hemR = R([hip[0] + 40 * s, hip[1]]);
  const shL = R([hip[0] - 25 * s, hip[1] - 100 * s]);
  const shR = R([hip[0] + 25 * s, hip[1] - 100 * s]);
  const neck = add(shoulderC, up, 8 * s);
  const H = P.lean + P.head;
  const hc: Pt = add(neck, [Math.sin((H * Math.PI) / 180), -Math.cos((H * Math.PI) / 180)], 40 * s);
  const F = (dx: number, dy: number): Pt => rot([hc[0] + dx * s, hc[1] + dy * s], hc, H);

  const aL0 = R([hip[0] - 26 * s, hip[1] - 92 * s]);
  const aR0 = R([hip[0] + 26 * s, hip[1] - 92 * s]);
  const eL = add(aL0, dir(P.armL[0]), 50 * s);
  const hL = add(eL, dir(P.armL[1]), 48 * s);
  const eR = add(aR0, dir(P.armR[0]), 50 * s);
  const hR = add(eR, dir(P.armR[1]), 48 * s);

  const lk = P.look ?? [0, 0];
  const ex = lk[0] * 5;
  const ey = lk[1] * 4;

  const parts: { pts: Pt[]; c: string; w?: number; side?: boolean; hatch?: boolean }[] = [];
  parts.push({ pts: circle(hc[0], hc[1], 40 * s, seed + "head", 0.3), c: C });
  // rambut jabrik
  [-150, -120, -95, -70, -40].forEach((a, i) => {
    const rr = (deg: number, r: number): Pt => F(Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r);
    parts.push({ pts: poly([rr(a - 8, 38), rr(a + 4, 56 + (i % 2) * 8), rr(a + 16, 38)], seed + "hair" + i, 0.8), c: C, w: 7 });
  });
  // mata (titik) + alis + mulut menurut ekspresi
  const eye = (x: number) => circle(F(x + ex, -4 + ey)[0], F(x + ex, -4 + ey)[1], 3.2 * s, seed + "eye" + x, 0.2);
  const e = o.expr;
  const big = e === "wow" ? 1.6 : 1;
  parts.push({ pts: eye(-14), c: C, w: 7 * big });
  parts.push({ pts: eye(14), c: C, w: 7 * big });
  const browY = e === "wow" ? -24 : e === "happy" || e === "grin" ? -19 : -17;
  if (e === "puzzled") {
    parts.push({ pts: line(F(-24, -16), F(-6, -20), seed + "bl"), c: C, w: 5 });
    parts.push({ pts: line(F(6, -27), F(24, -22), seed + "br"), c: C, w: 5 });
  } else {
    const tiltIn = e === "curious" ? -4 : -2;
    parts.push({ pts: line(F(-24, browY + tiltIn), F(-6, browY), seed + "bl"), c: C, w: 5 });
    parts.push({ pts: line(F(6, browY), F(24, browY + tiltIn), seed + "br"), c: C, w: 5 });
  }
  if (e === "wow") parts.push({ pts: circle(F(0, 18)[0], F(0, 18)[1], 7 * s, seed + "mo", 0.2), c: C, w: 6 });
  else if (e === "happy") parts.push({ pts: poly([F(-14, 12), F(-6, 19), F(6, 19), F(14, 12)], seed + "mh", 0.6), c: C, w: 6 });
  else if (e === "grin")
    parts.push({ pts: poly([F(-17, 10), F(17, 10), F(10, 22), F(-10, 22), F(-17, 10)], seed + "mg", 0.6), c: C, w: 6 });
  else if (e === "puzzled") parts.push({ pts: poly([F(-12, 18), F(-4, 14), F(4, 19), F(12, 15)], seed + "mp", 0.5), c: C, w: 6 });
  else parts.push({ pts: poly([F(-9, 17), F(0, 19), F(9, 15)], seed + "mc", 0.4), c: C, w: 6 });

  // baju: garis luar kuning + arsiran
  const shirtPts = [shL, shR, hemR, hemL, shL];
  parts.push({ pts: poly(shirtPts, seed + "shirt", 1.4), c: shirt, w: 8 });
  parts.push({ pts: hatch([R([hip[0] - 20 * s, hip[1] - 94 * s]), R([hip[0] + 20 * s, hip[1] - 94 * s]), R([hip[0] + 34 * s, hip[1] - 6 * s]), R([hip[0] - 34 * s, hip[1] - 6 * s])], 58 + P.lean, 10 * s, seed + "fill"), c: shirt, w: 4.5, hatch: true });
  // lengan
  parts.push({ pts: poly([aL0, eL, hL], seed + "al", 1.2), c: C });
  parts.push({ pts: circle(hL[0], hL[1], 7 * s, seed + "hl", 0.2), c: C, w: 7 });
  parts.push({ pts: poly([aR0, eR, hR], seed + "ar", 1.2), c: C });
  parts.push({ pts: circle(hR[0], hR[1], 7 * s, seed + "hr", 0.2), c: C, w: 7 });
  // kaki + telapak
  const fL = T(footL);
  const fR = T(footR);
  parts.push({ pts: poly([T(hipL), T(kneeL), fL], seed + "ll", 1.2), c: C });
  parts.push({ pts: line(fL, [fL[0] - 24 * s, fL[1]], seed + "fl"), c: C });
  parts.push({ pts: poly([T(hipR), T(kneeR), fR], seed + "lr", 1.2), c: C });
  parts.push({ pts: line(fR, [fR[0] + 24 * s, fR[1]], seed + "fr"), c: C });

  const dur = o.dur ?? 24;
  const n = parts.length;
  return parts.map((pt, i) => {
    const a = o.t0 + (dur * i) / n;
    const d = Math.max(1, dur / n);
    if (pt.hatch) return stroke(pt.pts, pt.c, a, d, { w: pt.w, alpha: 0.7, boil: 0.5, noDust: true });
    return pt.side ? shade(pt.pts, pt.c, a, d, pt.w ?? 40, 0.5) : stroke(pt.pts, pt.c, a, d, { w: (pt.w ?? 9) * s, boil: 0.8 });
  });
};
