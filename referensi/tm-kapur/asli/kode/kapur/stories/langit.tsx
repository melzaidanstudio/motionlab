import React from "react";
import { Lesson, SceneDef, sceneStarts } from "../kit/Lesson";
import { hatchFill, Item, shade, stroke, write } from "../kit/chalk";
import { arc, arrowWings, circle, hatch, line, poly, Pt, ring, wave } from "../kit/geom";
import { alive, exprAt, kid, POSE, poseAt } from "../kit/Kid";
import { CHALK } from "../kit/palette";
import { ramp } from "../../../core/ease";

/**
 * Explainer sains: kenapa langit biru dan senja jingga.
 * Fakta: sinar matahari berisi semua warna; molekul udara jauh lebih banyak menghamburkan
 * gelombang pendek (biru) daripada gelombang panjang (merah) (hamburan Rayleigh); saat senja
 * cahaya menembus udara jauh lebih panjang, birunya habis terhambur di jalan, tersisa jingga-merah.
 * Penutup: di Mars sebaliknya, senjanya kebiruan (debu halus Mars menghamburkan biru ke depan).
 */

/** Sinar matahari: lingkaran + jari-jari + arsiran. */
const sun = (cx: number, cy: number, r: number, t0: number, seed: string, color = CHALK.yellow, rays = 8): Item[] => {
  const out: Item[] = [stroke(circle(cx, cy, r, seed), color, t0, 8, { w: 9 })];
  out.push(hatchFill(hatch(ring(cx, cy, r * 0.82), -35, Math.max(8, r * 0.16), seed + "h"), color, t0 + 7, 5, 5, 0.7));
  for (let k = 0; k < rays; k++) {
    const a = (k / rays) * Math.PI * 2 + 0.2;
    const p0: Pt = [cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16)];
    const p1: Pt = [cx + Math.cos(a) * (r + 46), cy + Math.sin(a) * (r + 46)];
    out.push(stroke(line(p0, p1, seed + "r" + k), color, t0 + 8 + k * 0.8, 2, { w: 8 }));
  }
  return out;
};

/** Awan: tiga busur sambung + alas, satu goresan. */
const cloud = (x: number, y: number, s: number, t0: number, seed: string): Item[] => {
  const P = Math.PI;
  const pts: Pt[] = [
    ...arc(x - 70 * s, y, 42 * s, P * 0.55, P * 1.6, seed + "a"),
    ...arc(x, y - 22 * s, 58 * s, P * 1.15, P * 1.9, seed + "b"),
    ...arc(x + 72 * s, y, 40 * s, P * 1.35, P * 2.45, seed + "c"),
  ];
  pts.push([x - 84 * s, y + 38 * s]);
  return [stroke(poly(pts, seed, 1.2), CHALK.white, t0, 10, { w: 8 })];
};

/** Molekul udara: dua bulatan menempel (seperti O2 / N2). */
const molecule = (x: number, y: number, t0: number, seed: string, rot = 0): Item[] => {
  const dx = Math.cos(rot) * 15;
  const dy = Math.sin(rot) * 15;
  return [
    stroke(circle(x - dx, y - dy, 15, seed + "a", 0.2), CHALK.white, t0, 3, { w: 6 }),
    stroke(circle(x + dx, y + dy, 15, seed + "b", 0.2), CHALK.white, t0 + 2, 3, { w: 6 }),
  ];
};

const arrow = (pts: Pt[], color: string, t0: number, dur: number, w = 9, size = 26, o = {}): Item[] => {
  const [a, b] = arrowWings(pts, size);
  return [stroke(pts, color, t0, dur, { w, ...o }), stroke(a, color, t0 + dur, 2, { w, noTip: true }), stroke(b, color, t0 + dur + 1, 2, { w, noTip: true })];
};

// ---------------------------------------------------------------- 1. HOOK
const s1: SceneDef = {
  dur: 96,
  wipe: 24,
  focus: [540, 760],
  build: (t) => {
    const pose = alive(
      poseAt(t, [
        [0, POSE.lookUp],
        [38, POSE.scratch, 8],
        [58, POSE.pointUpR, 8],
      ]),
      t,
    );
    const expr = exprAt(t, [
      [0, "curious"],
      [40, "puzzled"],
      [60, "wow"],
    ]);
    // sun, awan, burung digambar "sendiri" (tanpa tangan) supaya tangan tetap di tulisan utama
    const quiet = (items: Item[]) => items.map((it) => ({ ...it, noTip: true }));
    return [
      write("Kenapa langit", 540, 430, 112, -8, 16, { font: "head" }),
      write("[blue:BIRU?]", 540, 650, 230, 8, 14, { font: "head" }),
      stroke(wave([330, 700], [760, 700], 9, 70, "u1"), CHALK.blue, 22, 8, { w: 10 }),
      ...quiet(sun(880, 230, 52, 10, "s1sun")),
      ...quiet(cloud(200, 230, 1, 16, "cl1")),
      stroke(poly([[110, 330], [135, 312], [160, 330]], "bird1", 1), CHALK.white, 26, 3, { w: 6, noTip: true }),
      stroke(poly([[200, 365], [220, 350], [240, 365]], "bird2", 1), CHALK.white, 29, 3, { w: 6, noTip: true }),
      ...kid({ x: 540, feet: 1480, pose, expr, t0: 30, dur: 12, seed: "k1" }),
      stroke(line([380, 1482], [700, 1478], "g1"), CHALK.white, 28, 3, { w: 7, alpha: 0.7 }),
      write("tapi waktu senja kok", 540, 850, 72, 42, 12),
      write("[orange:JINGGA?]", 540, 1030, 190, 54, 11, { font: "head" }),
      stroke(wave([290, 1072], [790, 1072], 8, 80, "u2"), CHALK.orange, 65, 6, { w: 10 }),
      write("?", 690, 1170 + Math.sin(t * 0.25) * 6, 90, 44, 4, { font: "head", base: CHALK.yellow, noTip: true }),
      write("?", 400, 1200 + Math.sin(t * 0.25 + 2) * 6, 70, 62, 4, { font: "head", base: CHALK.orange, noTip: true }),
    ];
  },
};

// ---------------------------------------------------------------- 2. SEMUA WARNA
const RAINBOW = [CHALK.red, CHALK.orange, CHALK.yellow, CHALK.green, CHALK.blue, CHALK.violet];
const s2: SceneDef = {
  dur: 112,
  wipe: 24,
  focus: [560, 820],
  build: (t) => {
    const pose = alive(
      poseAt(t, [
        [0, POSE.shadeEyes],
        [44, POSE.pointR, 8],
      ]),
      t,
    );
    const expr = exprAt(t, [
      [0, "curious"],
      [46, "wow"],
      [70, "happy"],
    ]);
    const items: Item[] = [
      write("Sinar matahari", 540, 400, 104, 0, 14, { font: "head" }),
      write("membawa [red:S][orange:E][yellow:M][green:U][blue:A] warna", 540, 520, 80, 12, 18),
      ...sun(190, 830, 90, 4, "s2sun"),
      // prisma
      stroke(poly([[560, 690], [455, 985], [665, 985], [560, 690]], "prism", 1.5), CHALK.white, 22, 10, { w: 8 }),
      shade(poly([[560, 760], [510, 930], [610, 930]], "prf"), CHALK.white, 28, 6, 50, 0.18),
      // sinar putih masuk
      stroke(line([300, 832], [512, 840], "beam"), CHALK.white, 32, 8, { w: 20 }),
      write("putih", 400, 790, 46, 34, 6, { base: CHALK.white }),
    ];
    RAINBOW.forEach((c, k) => {
      const a: Pt = [606 + k * 3, 838 + k * 7];
      const b: Pt = [1045, 700 + k * 64];
      items.push(stroke(line(a, b, "rb" + k, 1.6), c, 42 + k * 2.2, 10, { w: 14 }));
    });
    items.push(
      write("[red:merah]", 960, 670, 46, 56, 5),
      write("[violet:ungu]", 980, 1080, 46, 60, 5),
      ...kid({ x: 210, feet: 1470, pose, expr, t0: 0, dur: 14, seed: "k2" }),
      stroke(line([90, 1472], [350, 1470], "g2"), CHALK.white, 4, 6, { w: 7, alpha: 0.7 }),
      write("Tapi satu warna", 1040, 1250, 68, 70, 12, { anchor: "end" }),
      write("suka [blue:nyasar]...", 1040, 1345, 84, 82, 12, { anchor: "end", font: "head" }),
    );
    return items;
  },
};

// ---------------------------------------------------------------- 3. HAMBURAN
const SCATTER = [-2.6, -1.9, -1.2, -0.5, 0.3, 1.1, 1.9, 2.6];
const s3: SceneDef = {
  dur: 132,
  wipe: 24,
  focus: [540, 900],
  cool: (t) => ramp(t, 86, 106),
  build: (t) => {
    const pose = alive(
      poseAt(t, [
        [0, POSE.lookUp],
        [92, POSE.cheer, 8],
      ]),
      t,
    );
    const expr = exprAt(t, [
      [0, "curious"],
      [70, "wow"],
      [94, "grin"],
    ]);
    const red = wave([50, 770], [1000, 770], 30, 170, "red");
    const blue = wave([50, 945], [520, 945], 20, 44, "blue");
    const items: Item[] = [
      write("Udara menghamburkan", 540, 390, 90, 0, 14, { font: "head" }),
      write("[blue:BIRU] ke segala arah", 540, 500, 78, 12, 14),
      ...molecule(330, 840, 24, "m1", 0.4),
      ...molecule(560, 945, 26, "m2", -0.3),
      ...molecule(800, 860, 28, "m3", 1.1),
      ...molecule(910, 1060, 30, "m4", 0.2),
      ...molecule(190, 1040, 32, "m5", -0.8),
      write("molekul udara", 860, 952, 42, 30, 6, { noTip: true }),
      stroke(poly([[800, 912], [800, 896]], "ml", 0.5), CHALK.white, 34, 2, { w: 5, noTip: true }),
      ...arrow(red, CHALK.red, 34, 18, 10, 30),
      write("[red:merah]: gelombang panjang, lewat", 540, 690, 50, 52, 10),
      ...arrow(blue, CHALK.blue, 56, 12, 10, 26),
    ];
    SCATTER.forEach((a, k) => {
      const p0: Pt = [560 + Math.cos(a) * 40, 945 + Math.sin(a) * 40];
      const p1: Pt = [560 + Math.cos(a) * 150, 945 + Math.sin(a) * 150];
      items.push(...arrow(line(p0, p1, "sc" + k), CHALK.blue, 70 + k * 0.6, 5, 8, 20, k > 0 ? { noTip: true } : {}));
    });
    items.push(
      write("[blue:biru]: gelombang pendek,", 60, 1190, 50, 74, 8, { anchor: "start" }),
      write("terhambur ke mana-mana", 60, 1250, 50, 82, 8, { anchor: "start" }),
      // langit di atas Bima ikut biru: arsiran biru di belakang kepala
      hatchFill(hatch([[730, 1130], [1040, 1110], [1040, 1200], [730, 1190]], -30, 16, "sky3"), CHALK.blue, 90, 8, 6, 0.55),
      write("Makanya langit [blue:BIRU!]", 380, 1370, 64, 96, 12, { font: "head" }),
      ...kid({ x: 860, feet: 1500, pose, expr, t0: 0, dur: 14, seed: "k3" }),
      stroke(line([740, 1502], [990, 1500], "g3"), CHALK.white, 4, 6, { w: 7, alpha: 0.7 }),
    );
    return items;
  },
};

// ---------------------------------------------------------------- 4. SENJA
const EC: Pt = [540, 2350];
const ER = 1080;
const AR = 1380;
const s4: SceneDef = {
  dur: 140,
  wipe: 24,
  focus: [600, 1050],
  warm: (t) => ramp(t, 60, 100),
  build: (t) => {
    const pose = alive(
      poseAt(t, [
        [0, POSE.lookUp],
        [56, POSE.shadeEyes, 10],
      ]),
      t,
      0.7,
    );
    const expr = exprAt(t, [
      [0, "curious"],
      [60, "wow"],
      [96, "happy"],
    ]);
    const kx = 400;
    const kFeet = EC[1] - Math.sqrt(ER * ER - (kx - EC[0]) ** 2);
    const eye: Pt = [kx + 6, kFeet - 175];
    const noonSun: Pt = [250, 700];
    const setSun: Pt = [1010, 1150];
    // titik masuk udara untuk sinar siang (perpotongan garis dengan lingkaran udara, kira-kira)
    let fIn = 0;
    for (let f = 0; f <= 1; f += 0.01) {
      const x = noonSun[0] + (eye[0] - noonSun[0]) * f;
      const y = noonSun[1] + (eye[1] - noonSun[1]) * f;
      if (Math.hypot(x - EC[0], y - EC[1]) <= AR) {
        fIn = f;
        break;
      }
    }
    const noonIn: Pt = [noonSun[0] + (eye[0] - noonSun[0]) * fIn, noonSun[1] + (eye[1] - noonSun[1]) * fIn];
    const items: Item[] = [
      write("Senja: jalannya", 540, 380, 100, 0, 12, { font: "head" }),
      write("lebih [orange:PANJANG]", 540, 510, 112, 10, 14, { font: "head" }),
      stroke(arc(EC[0], EC[1], ER, -Math.PI / 2 - 0.56, -Math.PI / 2 + 0.56, "earth", 0.004), CHALK.white, 14, 12, { w: 10 }),
      shade(arc(EC[0], EC[1], ER - 30, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5, "grass", 0.004), CHALK.green, 22, 8, 46, 0.45),
      stroke(arc(EC[0], EC[1], AR, -Math.PI / 2 - 0.46, -Math.PI / 2 + 0.46, "air", 0.003), CHALK.blue, 22, 12, { w: 7, dash: 22 }),
      write("[blue:lapisan udara]", 720, 950, 42, 32, 6, { rot: 4 }),
      ...kid({ x: kx, feet: kFeet, pose, expr, t0: 4, dur: 12, seed: "k4", s: 0.62 }),
      // siang: matahari tinggi, jalan pendek
      ...sun(noonSun[0], noonSun[1], 44, 34, "noon", CHALK.yellow, 7),
      write("siang", noonSun[0], noonSun[1] - 80, 46, 36, 6, { base: CHALK.yellow }),
      stroke(line(noonSun, noonIn, "nr1"), CHALK.white, 44, 5, { w: 5, alpha: 0.6, dash: 14 }),
      stroke(line(noonIn, eye, "nr2"), CHALK.yellow, 49, 6, { w: 11 }),
      write("pendek", 250, 1100, 44, 52, 6, { base: CHALK.yellow }),
      // senja: matahari di cakrawala, jalan panjang
      hatchFill(hatch(ring(setSun[0], setSun[1], 56), -35, 10, "ssf"), CHALK.orange, 62, 5, 5, 0.75),
      stroke(circle(setSun[0], setSun[1], 66, "ss"), CHALK.orange, 58, 8, { w: 10 }),
      write("senja", setSun[0] - 30, setSun[1] - 96, 50, 62, 6, { base: CHALK.orange }),
    ];
    // sinar senja berganti warna sepanjang jalan: putih -> kuning -> jingga -> merah
    const segs = [CHALK.white, CHALK.yellow, CHALK.orange, CHALK.red];
    const a: Pt = [setSun[0] - 74, setSun[1] - 4];
    segs.forEach((c, k) => {
      const p0: Pt = [a[0] + ((eye[0] - a[0]) * k) / 4, a[1] + ((eye[1] - a[1]) * k) / 4];
      const p1: Pt = [a[0] + ((eye[0] - a[0]) * (k + 1)) / 4, a[1] + ((eye[1] - a[1]) * (k + 1)) / 4];
      items.push(stroke(line(p0, p1, "ssr" + k), c, 70 + k * 4, 4, { w: 12 }));
    });
    // biru terhambur keluar dari sinar sepanjang perjalanan
    [0.1, 0.22, 0.34, 0.46, 0.58].forEach((f, k) => {
      const x = a[0] + (eye[0] - a[0]) * f;
      const y = a[1] + (eye[1] - a[1]) * f;
      const up = k % 2 === 0 ? -1 : 1;
      const tip: Pt = [x + 20, y + up * 92];
      items.push(...arrow(poly([[x, y + up * 14], [x + 16, y + up * 50], tip], "bs" + k, 1), CHALK.blue, 80 + k * 2.4, 4, 6, 16, { noTip: k > 0 }));
    });
    items.push(
      write("panjang", 700, 1240, 46, 78, 6, { base: CHALK.orange }),
      // langit senja
      hatchFill(hatch([[640, 1012], [1050, 1000], [1050, 1080], [640, 1092]], -12, 15, "dusk"), CHALK.orange, 96, 8, 5, 0.55),
      hatchFill(hatch([[780, 1262], [1050, 1250], [1050, 1330], [800, 1290]], -12, 14, "dusk2"), CHALK.pink, 102, 6, 5, 0.5),
      write("[blue:Biru] habis terhambur di jalan,", 540, 1400, 56, 100, 10),
      write("tinggal [orange:JINGGA] & [red:MERAH]", 540, 1495, 74, 108, 10, { font: "head" }),
    );
    return items;
  },
};

// ---------------------------------------------------------------- 5. RINGKAS + MARS
const s5: SceneDef = {
  dur: 105,
  focus: [540, 900],
  zoom: 0.02,
  build: (t) => {
    const pose = alive(
      poseAt(t, [
        [0, POSE.wave],
        [8, POSE.wave2, 6],
        [16, POSE.wave, 6],
        [24, POSE.wave2, 6],
        [32, POSE.pointL, 8],
        [60, POSE.cheer, 6],
      ]),
      t,
    );
    const expr = exprAt(t, [
      [0, "happy"],
      [58, "wow"],
      [74, "grin"],
    ]);
    return [
      write("Jadi...", 540, 380, 100, 0, 8, { font: "head" }),
      // baris siang
      stroke(poly([[90, 570], [380, 566], [384, 760], [92, 764], [90, 570]], "bx1", 1.5), CHALK.white, 6, 8, { w: 7 }),
      hatchFill(hatch([[104, 582], [370, 580], [372, 750], [106, 752]], -30, 15, "bx1f"), CHALK.blue, 12, 6, 5, 0.6),
      ...sun(240, 640, 26, 12, "m1sun", CHALK.yellow, 6),
      write("[yellow:Siang]: [blue:biru]", 420, 640, 62, 14, 8, { anchor: "start" }),
      write("menyebar ke langit", 420, 725, 56, 20, 8, { anchor: "start" }),
      // baris senja
      stroke(poly([[90, 830], [380, 826], [384, 1020], [92, 1024], [90, 830]], "bx2", 1.5), CHALK.white, 28, 8, { w: 7 }),
      hatchFill(hatch([[104, 842], [370, 840], [372, 930], [106, 932]], -12, 14, "bx2f"), CHALK.orange, 32, 5, 5, 0.65),
      hatchFill(hatch([[104, 935], [370, 933], [372, 984], [106, 986]], -12, 12, "bx2g"), CHALK.red, 34, 4, 5, 0.6),
      stroke(arc(240, 990, 40, Math.PI, Math.PI * 2, "m2sun"), CHALK.orange, 34, 4, { w: 8 }),
      stroke(line([100, 992], [372, 990], "hz"), CHALK.white, 36, 4, { w: 6 }),
      write("[orange:Senja]: biru habis,", 420, 900, 62, 36, 8, { anchor: "start" }),
      write("tinggal jingga", 420, 985, 56, 42, 8, { anchor: "start" }),
      // Mars
      stroke(circle(130, 1150, 44, "mars"), CHALK.red, 54, 6, { w: 9 }),
      hatchFill(hatch(ring(130, 1150, 36), -35, 9, "marsf"), CHALK.red, 58, 4, 5, 0.7),
      write("Di [red:Mars] malah terbalik:", 560, 1190, 60, 56, 10),
      write("senjanya [blue:BIRU!]", 470, 1300, 92, 64, 10, { font: "head" }),
      ...kid({ x: 900, feet: 1500, pose, expr, t0: 0, dur: 10, seed: "k5", s: 0.8 }),
      stroke(line([800, 1502], [1000, 1500], "g5"), CHALK.white, 2, 6, { w: 7, alpha: 0.7 }),
    ];
  },
};

export const SCENES: SceneDef[] = [s1, s2, s3, s4, s5];
export const LANGIT_FRAMES = sceneStarts(SCENES).total;

export const Langit: React.FC = () => <Lesson scenes={SCENES} />;
