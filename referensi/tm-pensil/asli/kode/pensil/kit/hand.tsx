/**
 * Tangan pensil yang digambar seperti tangan sungguhan: punggung tangan/telapak, empat jari terpisah dengan tiga ruas,
 * buku jari (lipatan dan tonjolan), kuku, ibu jari dua ruas. Garis bantu konstruksi (elips telapak, busur buku jari)
 * sengaja dibiarkan samar.
 *
 * Pose:
 *  - "open"  : tangan terbuka, jari sedikit merenggang (melambai, menekan kaca, bertumpu)
 *  - "relax" : tangan menggantung, jari sedikit menekuk
 *  - "grip"  : genggaman dilihat dari samping ibu jari: jari melengkung huruf C di sekeliling benda tegak
 *              (gumpalan tirai, gagang); ibu jari menutup di atasnya
 *  - "wrap"  : dilihat dari punggung tangan, jari melingkari benda tegak (tirai) dan ujungnya hilang di baliknya
 *  - "hook"  : jari mengait di tepi benda (selimut, ambang jendela), dilihat dari depan: buku jari di atas tepi,
 *              ruas tengah dan ujung jatuh di muka benda, kuku terlihat. `palm={false}` = punggung tangan tertutup benda.
 *
 * `Finger` dan `fingerChain` juga dipakai untuk jari pucat di lemari (room.tsx).
 */
import React from "react";
import { FormHatch, GuideEllipse, Line, PaperFill, Smudge } from "./marks";
import { GRAPHITE, P, PAPER, smooth, spline } from "./pencil";

/* ------------------------------------------------------------------ geometri jari */

/** Titik sendi rantai ruas: mulai dari `base`, arah `ang`, tiap ruas berbelok `bends[i]` radian. */
export const fingerChain = (base: P, ang: number, lens: readonly number[], bends: readonly number[]): { pts: P[]; angs: number[] } => {
  const pts: P[] = [base];
  const angs: number[] = [];
  let a = ang;
  let p = base;
  lens.forEach((l, i) => {
    a += bends[i] ?? 0;
    angs.push(a);
    p = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
    pts.push(p);
  });
  return { pts, angs };
};

const avgAng = (a: number, b: number) => Math.atan2(Math.sin(a) + Math.sin(b), Math.cos(a) + Math.cos(b));

/** Garis luar satu jari: meruncing, menggembung sedikit di tiap buku, menyempit di tengah ruas, ujung bulat. */
export const fingerOutline = (pts: readonly P[], angs: readonly number[], w0: number, w1: number, knuckle = 0.1): P[] => {
  const n = pts.length;
  const left: P[] = [];
  const right: P[] = [];
  const wAt = (t: number) => w0 + (w1 - w0) * t;
  for (let i = 0; i < n; i++) {
    const a = i === 0 ? angs[0] : i === n - 1 ? angs[n - 2] : avgAng(angs[i - 1], angs[i]);
    let w = wAt(i / (n - 1));
    if (i > 0 && i < n - 1) w *= 1 + knuckle;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    left.push([pts[i][0] + nx * w, pts[i][1] + ny * w]);
    right.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
    if (i < n - 1) {
      const m: P = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
      const am = angs[i];
      const wm = wAt((i + 0.5) / (n - 1)) * 0.93;
      left.push([m[0] - Math.sin(am) * wm, m[1] + Math.cos(am) * wm]);
      right.push([m[0] + Math.sin(am) * wm, m[1] - Math.cos(am) * wm]);
    }
  }
  const aT = angs[n - 2];
  const tip = pts[n - 1];
  const cap: P[] = [];
  for (let k = 1; k < 6; k++) {
    const th = aT + Math.PI / 2 - (Math.PI * k) / 6;
    cap.push([tip[0] + Math.cos(th) * w1 * 1.05, tip[1] + Math.sin(th) * w1 * 1.05]);
  }
  return [...left, ...cap, ...right.reverse()];
};

type FingerProps = {
  pts: readonly P[];
  angs: readonly number[];
  w0: number;
  w1: number;
  seed: string;
  lw: number;
  /** 0..1 gelap bayangan di sisi jauh dari cahaya */
  shade: number;
  /** sisi yang gelap: 1 = kiri arah jari, -1 = kanan */
  shadeSide: number;
  nail?: boolean;
  /** warna isi (kertas, atau abu pucat untuk jari seram) */
  fill?: string;
  /** tebal garis luar relatif */
  dark?: number;
  /** jumlah lipatan di tiap buku (1-3) */
  creases?: number;
  knuckle?: number;
};

/** Satu jari: isi, arsiran lintas-kontur di sisi gelap, garis luar, lipatan buku, kuku. */
export const Finger: React.FC<FingerProps> = ({ pts, angs, w0, w1, seed, lw, shade, shadeSide, nail = false, fill = PAPER, dark = 0.85, creases = 2, knuckle = 0.1 }) => {
  const out = fingerOutline(pts, angs, w0, w1, knuckle);
  const n = pts.length;
  const wAt = (t: number) => w0 + (w1 - w0) * t;
  const tip = pts[n - 1];
  const aT = angs[n - 2];
  const tx = Math.cos(aT);
  const ty = Math.sin(aT);
  const nnx = -ty;
  const nny = tx;
  // kuku: di ruas terakhir, dari 30% ruas sampai dekat ujung
  const prev = pts[n - 2];
  const nb: P = [prev[0] + (tip[0] - prev[0]) * 0.32, prev[1] + (tip[1] - prev[1]) * 0.32];
  const wn = w1 * 0.62;
  const nailPts: P[] = [
    [nb[0] + nnx * wn, nb[1] + nny * wn],
    [tip[0] - tx * w1 * 0.35 + nnx * wn, tip[1] - ty * w1 * 0.35 + nny * wn],
    [tip[0] + tx * w1 * 0.25, tip[1] + ty * w1 * 0.25],
    [tip[0] - tx * w1 * 0.35 - nnx * wn, tip[1] - ty * w1 * 0.35 - nny * wn],
    [nb[0] - nnx * wn, nb[1] - nny * wn],
    [nb[0] + tx * w1 * 0.25, nb[1] + ty * w1 * 0.25],
  ];
  return (
    <g>
      <path d={smooth(out, true)} fill={fill} />
      <FormHatch axis={pts} width={(t) => wAt(t)} side={shadeSide} amount={0.18 + shade * 0.5} seed={seed + "fh"} spacing={lw * 1.7} w={lw * 0.45} dark={0.65} bow={0.5} clip={out} />
      <Line pts={spline(out, 3)} seed={seed + "o"} w={lw * 0.85} dark={dark} amp={lw * 0.18} step={lw * 2.2} closed overshoot={false} />
      {pts.slice(1, n - 1).map((j, i) => {
        const a = avgAng(angs[i], angs[i + 1]);
        const w = wAt((i + 1) / (n - 1)) * 0.75;
        const jx = -Math.sin(a);
        const jy = Math.cos(a);
        const ux = Math.cos(a);
        const uy = Math.sin(a);
        return Array.from({ length: creases }).map((_, c) => {
          const off = (c - (creases - 1) / 2) * lw * 1.3;
          const cx = j[0] + ux * off;
          const cy = j[1] + uy * off;
          return (
            <Line
              key={`${i}_${c}`}
              pts={[[cx + jx * w, cy + jy * w], [cx + ux * lw * 0.9, cy + uy * lw * 0.9], [cx - jx * w, cy - jy * w]]}
              seed={`${seed}cr${i}${c}`}
              w={lw * 0.42}
              dark={0.5}
              amp={lw * 0.1}
              step={lw * 2}
            />
          );
        });
      })}
      {nail && <Line pts={spline(nailPts, 3)} seed={seed + "nl"} w={lw * 0.5} dark={0.55} amp={lw * 0.08} step={lw * 1.5} closed overshoot={false} />}
    </g>
  );
};

/* ------------------------------------------------------------------ tangan */

export type HandPose = "open" | "relax" | "grip" | "hook" | "wrap";

type HandProps = {
  /** pergelangan */
  at: P;
  /** arah dari pergelangan ke ujung jari (radian) */
  dir: number;
  pose?: HandPose;
  /** kompatibel lama: grip = pose "grip" */
  grip?: boolean;
  seed: string;
  lw: number;
  amp?: number;
  sp?: number;
  ln?: number;
  shade: number;
  /** -1 / 1: sisi ibu jari (cermin untuk tangan kiri/kanan) */
  side: number;
  /** sisi cahaya di layar: 1 kanan, -1 kiri */
  lightSide?: number;
  /** gambar punggung tangan (false = tertutup benda, hanya jari) */
  palm?: boolean;
  guides?: boolean;
  /** skala tangan (1 = ukuran tokoh standar, panjang ~150 unit) */
  size?: number;
  /** 0..1 untuk "grip"/"hook": seberapa erat jari menekuk */
  curl?: number;
};

type FingerDef = { u: number; v: number; w0: number; w1: number; lens: [number, number, number] };
/** telunjuk, tengah, manis, kelingking (u = sepanjang tangan, v = melintang; ibu jari di v negatif) */
const FINGERS: FingerDef[] = [
  { u: 64, v: -21, w0: 8.6, w1: 6.2, lens: [32, 20, 17] },
  { u: 68, v: -6.5, w0: 9.0, w1: 6.4, lens: [36, 23, 18] },
  { u: 66, v: 8, w0: 8.5, w1: 6.1, lens: [33, 21, 17] },
  { u: 59, v: 21.5, w0: 7.3, w1: 5.3, lens: [25, 16, 14] },
];

export const Hand: React.FC<HandProps> = ({ at, dir, pose: poseIn, grip, seed, lw, shade, side, lightSide = 1, palm = true, guides = true, size = 1, curl = 1 }) => {
  const pose: HandPose = poseIn ?? (grip ? "grip" : "open");
  const ux = Math.cos(dir);
  const uy = Math.sin(dir);
  const nx = -uy;
  const ny = ux;
  const L = (u: number, v: number): P => [at[0] + (ux * u + nx * v * side) * size, at[1] + (uy * u + ny * v * side) * size];
  /** sudut relatif tangan -> sudut layar (dicerminkan untuk sisi ibu jari) */
  const A = (rel: number) => dir + rel * side;
  const lwS = lw;
  // sisi gelap jari: normal yang menjauhi cahaya
  const darkSideFor = (ang: number) => {
    const lx = -Math.sin(ang);
    return lx * lightSide < 0 ? 1 : -1;
  };

  // punggung tangan / telapak
  const knU = pose === "grip" ? 56 : pose === "hook" ? 52 : 64;
  const palmShape: P[] =
    pose === "grip"
      ? [L(0, -21), L(14, -27), L(36, -27), L(knU, -20), L(knU + 4, -6), L(knU + 2, 8), L(knU - 4, 19), L(36, 26), L(12, 23), L(0, 20)]
      : [L(-4, -15), L(16, -26), L(40, -31), L(knU, -27), L(knU + 5, -14), L(knU + 6, 0), L(knU + 4, 14), L(knU - 3, 27), L(38, 31), L(14, 23), L(-4, 14)];

  // definisi tiap pose
  type FD = { base: P; ang: number; lens: number[]; bends: number[]; w0: number; w1: number; nail: boolean; creases: number };
  const fingers: FD[] = FINGERS.map((F, i) => {
    const fan = [-0.15, -0.05, 0.05, 0.16][i];
    if (pose === "open") {
      return { base: L(F.u, F.v), ang: A(fan), lens: F.lens.map((l) => l * size), bends: [0, 0.07 * side, 0.06 * side], w0: F.w0 * size, w1: F.w1 * size, nail: false, creases: 2 };
    }
    if (pose === "relax") {
      return { base: L(F.u, F.v), ang: A(fan * 0.6), lens: F.lens.map((l) => l * size), bends: [0, -0.32 * side * curl, -0.26 * side * curl], w0: F.w0 * size, w1: F.w1 * size, nail: false, creases: 2 };
    }
    if (pose === "wrap") {
      // dilihat dari punggung tangan: jari melingkari benda tegak, ruas memendek, ujung hilang di balik benda
      const f = [0.66, 0.5, 0.28];
      return {
        base: L(F.u, F.v),
        ang: A(fan * 0.5),
        lens: F.lens.map((l, k) => l * f[k] * size),
        bends: [0, 0.22 * side * curl, 0.3 * side * curl],
        w0: F.w0 * 1.05 * size,
        w1: F.w1 * 1.1 * size,
        nail: false,
        creases: 2,
      };
    }
    if (pose === "hook") {
      // buku jari di tepi benda, ruas pertama memendek (menunjuk ke kita), ruas tengah dan ujung jatuh di muka benda
      const f = [0.5, 1.0, 0.95];
      return {
        base: L(F.u - 12, F.v * 0.95),
        ang: A(fan * 0.7 + (i - 1.5) * 0.02),
        lens: F.lens.map((l, k) => l * f[k] * size),
        bends: [0, (0.05 - 0.1 * curl) * side, (-0.04 - 0.12 * curl) * side],
        w0: F.w0 * 1.15 * size,
        w1: F.w1 * 1.1 * size,
        nail: true,
        creases: 2,
      };
    }
    // grip: jari bertumpuk (dilihat dari sisi ibu jari), melengkung C ke arah ibu jari
    const stackV = [-12, -4, 4, 11][i];
    return {
      base: L(F.u - i * 2, stackV),
      ang: A(-0.15 - i * 0.04),
      lens: F.lens.map((l) => l * size * (i === 3 ? 0.95 : 1)),
      bends: [0, -1.25 * curl * side, -1.05 * curl * side],
      w0: F.w0 * size,
      w1: F.w1 * size,
      nail: false,
      creases: 1,
    };
  });

  // ibu jari
  const thumb =
    pose === "grip"
      ? fingerChain(L(12, -24), A(-0.55), [26 * size, 22 * size], [0, 0.75 * side])
      : pose === "wrap"
        ? fingerChain(L(18, -27), A(-0.45), [25 * size, 19 * size], [0, 0.55 * side])
      : pose === "relax"
        ? fingerChain(L(14, -26), A(-0.5), [26 * size, 21 * size], [0, 0.2 * side])
        : fingerChain(L(14, -27), A(-0.8), [27 * size, 22 * size], [0, 0.35 * side]);
  const showThumb = pose !== "hook";

  // urutan: grip = kelingking dulu (paling jauh), telunjuk paling dekat; lainnya sama saja
  const order = pose === "grip" ? [3, 2, 1, 0] : [0, 1, 2, 3];

  const drawFinger = (i: number) => {
    const F = fingers[i];
    const ch = fingerChain(F.base, F.ang, F.lens, F.bends);
    return (
      <Finger
        key={i}
        pts={ch.pts}
        angs={ch.angs}
        w0={F.w0}
        w1={F.w1}
        seed={`${seed}f${i}`}
        lw={lwS}
        shade={shade}
        shadeSide={darkSideFor(ch.angs[0])}
        nail={F.nail}
        creases={F.creases}
      />
    );
  };

  const thumbEl = showThumb ? (
    <Finger pts={thumb.pts} angs={thumb.angs} w0={10.5 * size} w1={7.4 * size} seed={seed + "th"} lw={lwS} shade={shade} shadeSide={darkSideFor(thumb.angs[0])} nail={pose === "grip"} creases={1} knuckle={0.14} />
  ) : null;

  // busur buku jari di punggung tangan
  const knuckleArc: P[] = [L(knU - 2, -26), L(knU + 4, -13), L(knU + 5, 1), L(knU + 2, 15), L(knU - 5, 26)];
  const tendon = (v: number): P[] => [L(16, v * 0.55), L(knU - 8, v)];

  return (
    <g>
      {/* ibu jari di belakang telapak (open/relax), di depan jari (grip) */}
      {pose !== "grip" && thumbEl}
      {palm && (
        <g>
          <PaperFill shape={palmShape} />
          <FormHatch
            axis={[L(0, 0), L(knU, 0)]}
            width={(t) => (22 + t * 8) * size}
            side={darkSideFor(dir)}
            amount={0.1 + shade * 0.3}
            seed={seed + "pfh"}
            spacing={lwS * 1.9}
            w={lwS * 0.45}
            dark={0.6}
            bow={0.4}
            clip={palmShape}
          />
          <Line pts={spline(palmShape, 3)} seed={seed + "palm"} w={lwS * 0.9} dark={0.85} amp={lwS * 0.15} step={lwS * 2.5} closed overshoot={false} />
          {/* tendon dan busur buku jari: garis tipis */}
          {[-18, -6, 7, 19].map((v, i) => (
            <Line key={i} pts={tendon(v)} seed={`${seed}tn${i}`} w={lwS * 0.32} dark={0.3} amp={lwS * 0.1} step={lwS * 3} />
          ))}
          <Line pts={spline(knuckleArc, 3)} seed={seed + "kna"} w={lwS * 0.4} dark={0.35} amp={lwS * 0.1} step={lwS * 2} />
          <Smudge shape={[L(4, -18), L(knU - 6, -22), L(knU - 6, -8), L(4, -6)]} dark={0.06 + shade * 0.12} blur="S" />
        </g>
      )}
      {order.map(drawFinger)}
      {pose === "grip" && thumbEl}
      {pose === "hook" && (
        // tonjolan buku jari di tepi: busur kecil di atas tiap jari
        <g>
          {fingers.map((F, i) => (
            <Line
              key={i}
              pts={[
                [F.base[0] + Math.cos(F.ang + Math.PI / 2) * F.w0 * 0.9, F.base[1] + Math.sin(F.ang + Math.PI / 2) * F.w0 * 0.9],
                [F.base[0] - Math.cos(F.ang) * F.w0 * 0.55, F.base[1] - Math.sin(F.ang) * F.w0 * 0.55],
                [F.base[0] - Math.cos(F.ang + Math.PI / 2) * F.w0 * 0.9, F.base[1] - Math.sin(F.ang + Math.PI / 2) * F.w0 * 0.9],
              ]}
              seed={`${seed}kb${i}`}
              w={lwS * 0.8}
              dark={0.8}
              amp={lwS * 0.1}
              step={lwS * 2}
            />
          ))}
        </g>
      )}
      {guides && (
        <g opacity={0.9}>
          <GuideEllipse cx={L(knU * 0.5, 0)[0]} cy={L(knU * 0.5, 0)[1]} rx={knU * 0.62 * size} ry={34 * size} rot={(dir * 180) / Math.PI} dark={0.1} />
          <path
            d={smooth([L(knU + 2, -40), L(knU + 9, -12), L(knU + 9, 12), L(knU + 2, 38)])}
            stroke={GRAPHITE}
            strokeOpacity={0.12}
            strokeWidth={lwS * 0.4}
            fill="none"
          />
        </g>
      )}
    </g>
  );
};
