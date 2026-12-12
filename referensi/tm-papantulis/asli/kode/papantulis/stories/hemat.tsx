/**
 * Cerita contoh "Celengan Dina" (29,5 dtk, 885 frame @30 fps). Versi 2 sesudah panel persona: hook teks provokatif +
 * celengan dicoret di frame 0, tengah dipadatkan, klimaks panah PENGHASILAN menembus BATAS, twist sekitar detik 21.
 * Dina super hemat, tetangganya Bima "boros" beli oven. Tiap subuh antrean roti Bima makin panjang.
 * Penjelasan: hemat ada batasnya (paling mentok seluruh gaji ditabung), penghasilan tidak ada atapnya.
 * Twist: Dina memecahkan celengannya... dan buka toko roti persis di sebelah Bima.
 *
 * Semua waktu = frame global, disamakan dengan VO (lihat out/papantulis/cerita/timeline.md).
 * Area papan: H hook (540,-1480) | A Dina (540,960) | B celengan (540,2400) | C rumah Bima (1900,2400) | D penjelasan (1900,3900)
 *             F dua toko (3500,2400) | CTA (540,7000).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { BoardMotion, BoardStage, Cam, camAt, CamKey, camTransform, PenHand, WipeClean } from "../kit/board";
import { arc, box, circle, curve, line, Pt } from "../kit/geom";
import { MarkerHand } from "../kit/hand";
import { endOf, fill, Ink, Item, sequence, stroke, write } from "../kit/ink";
import { face, person, toItems } from "../kit/people";
import { bread, cash, coin, crack, cross, cup, drawingItems, hammer, oven, piggy, piggySlot, shop, sunrise, ticket, tiny } from "../kit/props";
import { Brand, Caption, say } from "../kit/text";

export const CERITA_FRAMES = 885;

const S = <T extends Item>(items: T[], t0: number, speed = 55, gap = 1) => sequence(items, t0, speed, gap);
/** cepat: benda banyak garis pendek */
const Q = <T extends Item>(items: T[], t0: number, speed = 130) => sequence(items, t0, speed, 0, 2);

// ------------------------------------------------------------- H: hook (0-42) celengan dicoret + teks provokatif
const HP: [number, number, number] = [560, -1440, 1.3];
const hookPig: Item[] = S(drawingItems(piggy(HP[0], HP[1], HP[2], "hpig")), -400, 200, 0);
const HX = cross(HP[0], HP[1] - 20, 190, "hx");
const H: Item[] = [...hookPig, stroke(HX[0], -5, 9, "red", { w: 20 }), stroke(HX[1], 7, 9, "red", { w: 20 })];

// ------------------------------------------------------------- A: Dina super hemat (42-150)
const dina = person({ x: 300, y: 800, s: 0.95, hair: "hijab", hairColor: "blue", face: "smug", arms: "hips", skirt: true, seed: "dina" });
const dinaPre = S([...dina.head.map((p) => stroke(p, 0, 1)), ...dina.body.map((p) => stroke(p, 0, 1)), ...dina.arms.map((p) => stroke(p, 0, 1, "black", { w: 9 })), ...dina.fills.map((f) => fill(f.shape, 0, 1, f.color, { alpha: 0.55 }))], -400);
const dinaFace = Q(dina.face.map((p) => stroke(p, 0, 1, "black", { w: 7 })), 46, 30);
const cupItems = Q(drawingItems(cup(800, 860, 1.0, "cup")), endOf(dinaFace) + 2, 90);
const X1 = cross(800, 830, 120, "x1");
const tk = Q(drawingItems(ticket(800, 1180, 1.0, "tk", "FILM")), 106, 100);
const X2 = cross(800, 1180, 110, "x2");
const A: Item[] = [
  ...dinaPre,
  ...dinaFace,
  ...cupItems,
  stroke(X1[0], 94, 6, "red", { w: 15 }),
  stroke(X1[1], 101, 6, "red", { w: 15 }),
  ...tk,
  stroke(X2[0], 134, 6, "red", { w: 15 }),
  stroke(X2[1], 141, 6, "red", { w: 15 }),
];

// ------------------------------------------------------------- B: celengan (152-225), lalu dipecah (595-646)
const PIG: [number, number, number] = [-560, 2500, 1.25];
const slot = piggySlot(PIG[0], PIG[1], PIG[2]);
const pigItems = Q(drawingItems(piggy(PIG[0], PIG[1], PIG[2], "pig")), 150, 240);
const COIN1: Item[] = Q(drawingItems(coin(slot[0], slot[1] - 230, 1.2, "c1")), endOf(pigItems) + 1, 110);
const B: Item[] = [...pigItems, ...COIN1];
/** koin yang jatuh ke lubang (gambar sendiri, bukan tangan). Koin pertama = koin yang baru digambar tangan. */
const COIN_DROPS = [endOf(COIN1) + 3, endOf(COIN1) + 12, endOf(COIN1) + 20];
const COIN1_SET = new Set(COIN1);

// palu + retak + koin tumpah
const ham = Q(drawingItems(hammer(PIG[0] + 150, PIG[1] - 290, 1.1, -38, "ham")), 597, 110);
const cracks = Q(
  [
    stroke(crack([PIG[0] - 30, PIG[1] - 140], [PIG[0] - 10, PIG[1] + 40], "k1", 6, 26), 0, 1, "black", { w: 10 }),
    stroke(crack([PIG[0] - 20, PIG[1] - 40], [PIG[0] + 110, PIG[1] + 20], "k2", 5, 20), 0, 1, "black", { w: 9 }),
    stroke(crack([PIG[0] - 25, PIG[1] - 20], [PIG[0] - 140, PIG[1] + 50], "k3", 5, 20), 0, 1, "black", { w: 9 }),
  ],
  Math.max(608, endOf(ham) + 1),
  70,
);
const B2: Item[] = [
  ...ham,
  ...cracks,
  ...Q([...[0, 1, 2, 3].flatMap((i) => drawingItems(coin(PIG[0] - 180 + i * 110, PIG[1] + 250 + (i % 2) * 30, 1.0, "sp" + i)))], endOf(cracks) + 1, 140),
  ...Q(
    [-1, 1].flatMap((sg, i) => [
      stroke(line([PIG[0] + sg * 220, PIG[1] - 120], [PIG[0] + sg * 270, PIG[1] - 160], "bl" + i), 0, 1, "black", { w: 6 }),
      stroke(line([PIG[0] + sg * 236, PIG[1] - 60], [PIG[0] + sg * 296, PIG[1] - 70], "bm" + i), 0, 1, "black", { w: 6 }),
    ]),
    endOf(cracks) - 4,
    60,
  ).map((it) => ({ ...it, noHand: true })),
];

// ------------------------------------------------------------- C: Bima + oven satu gambar cepat (227-338), "Boros!" (340-366), subuh + antrean (368-466)
const bima = person({ x: 1720, y: 2190, s: 0.92, hair: "short", face: "grin", arms: "point", shirt: "orange", seed: "bima" });
const bimaItems = Q(toItems(bima), 229, 200);
const cashItems = Q(drawingItems(cash(1500, 2560, 1.0, "cash")), Math.max(283, endOf(bimaItems) + 1), 170);
const ovenItems = Q(drawingItems(oven(2120, 2470, 1.0, "oven")), endOf(cashItems) + 1, 170);
const C: Item[] = [
  ...bimaItems,
  ...cashItems,
  ...ovenItems,
  stroke(curve([[1590, 2480], [1800, 2400], [1990, 2440]], "arrC", 1.5), endOf(ovenItems) + 1, 6, "black", { w: 7, arrow: true }),
  stroke(line([1940, 2580], [2300, 2580], "table"), endOf(ovenItems) + 8, 4, "black", { w: 8 }),
];
// kepala Dina menyembul dari kiri, langsung menggeleng
const DH: Pt = [1300, 2250];
const dinaHead = person({ x: DH[0], y: DH[1], s: 0.85, hair: "hijab", hairColor: "blue", face: "frown", seed: "dh" });
const C2: Item[] = Q([...dinaHead.head.map((p) => stroke(p, 0, 1)), ...dinaHead.face.map((p) => stroke(p, 0, 1, "black", { w: 7 })), fill(dinaHead.fills[0].shape, 0, 1, "blue", { alpha: 0.55 })], endOf(ovenItems) + 12, 340);
const SHAKE = [endOf(C2) + 1, 374];
const sunItems = Q(drawingItems(sunrise(1990, 2090, 80, "sun")), 370, 110);
const breadItems = Q(drawingItems(bread(2120, 2340, 0.8, "bread")), endOf(sunItems) + 1, 90);
const C3: Item[] = [
  ...sunItems,
  ...breadItems,
  ...Q([-140, 140].map((dx, i) => stroke(curve([[2120 + dx, 2300], [2120 + dx * 1.1 + 14, 2260], [2120 + dx * 1.2 - 10, 2220], [2120 + dx * 1.3, 2180]], "arom" + i, 1), 0, 1, "black", { w: 5 })), endOf(breadItems) + 1, 60),
];
// antrean: orang kecil digambar cepat makin ke kiri
const QUEUE: Item[] = Q(
  Array.from({ length: 6 }, (_, i) => tiny(1440 - i * 112, 2690, 1.05, "q" + i)).flat().map((p) => stroke(p, 0, 1, "black", { w: 7 })),
  Math.max(410, endOf(C3) + 1),
  120,
);

// ------------------------------------------------------------- D: penjelasan (468-593), klimaks panah penghasilan
const JAR = { x: 1620, y: 3860, w: 260, h: 560 };
const jarLines: Item[] = Q(
  [
    stroke(curve([[JAR.x, JAR.y], [JAR.x - 4, JAR.y + JAR.h * 0.5], [JAR.x + 8, JAR.y + JAR.h], [JAR.x + JAR.w - 8, JAR.y + JAR.h], [JAR.x + JAR.w + 4, JAR.y + JAR.h * 0.5], [JAR.x + JAR.w, JAR.y]], "jar", 1.5), 0, 1, "black", { w: 9 }),
    write("GAJI", JAR.x + JAR.w / 2, JAR.y + JAR.h + 80, 62, 0, 1),
  ],
  470,
  110,
);
const CEIL_Y = JAR.y - 10;
const ceiling: Item[] = [
  stroke(line([JAR.x - 150, CEIL_Y], [JAR.x + JAR.w + 330, CEIL_Y], "ceil"), Math.max(486, endOf(jarLines) + 1), 10, "red", { w: 11, dash: 28 }),
  write("[red:BATAS]", JAR.x - 150, CEIL_Y - 34, 86, 498, 9, { anchor: "start" }),
];
// isi tabungan naik sampai mentok
const bands = [0, 1, 2, 3].map((i) => {
  const h = JAR.h / 4;
  const y0 = JAR.y + JAR.h - (i + 1) * h;
  return fill(box(JAR.x + 6, y0 + 4, JAR.w - 12, h - 2, "band" + i), 0, 1, "green", { alpha: 0.6, w: 26, angle: -20 });
});
const bandItems = Q(bands, 508, 300);
const saving: Item[] = [...bandItems, write("100%", JAR.x + JAR.w / 2, JAR.y + 90, 70, endOf(bandItems) + 1, 6)];
const ARROW_X = 2180;
const growth: Item[] = [
  write("[blue:PENGHASILAN]", ARROW_X, JAR.y + JAR.h + 84, 74, 529, 11),
  stroke(curve([[ARROW_X - 10, JAR.y + JAR.h], [ARROW_X + 10, JAR.y + 200], [ARROW_X - 6, CEIL_Y - 200], [ARROW_X, CEIL_Y - 470]], "grow", 2), 542, 16, "blue", { w: 20 }),
  stroke(line([ARROW_X, CEIL_Y - 472], [ARROW_X + 4, CEIL_Y - 560], "grow2", 1), 558, 6, "blue", { w: 20, arrow: true, noHand: true }),
  ...Q([stroke(line([ARROW_X - 80, CEIL_Y - 20], [ARROW_X - 34, CEIL_Y + 22], "br1"), 0, 1, "red", { w: 8 }), stroke(line([ARROW_X + 36, CEIL_Y - 22], [ARROW_X + 84, CEIL_Y + 16], "br2"), 0, 1, "red", { w: 8 }), stroke(line([ARROW_X - 20, CEIL_Y - 60], [ARROW_X - 46, CEIL_Y - 100], "br3"), 0, 1, "red", { w: 7 })], 552, 60).map((it) => ({ ...it, noHand: true })),
];
const D: Item[] = [...jarLines, ...ceiling, ...saving, ...growth];

// ------------------------------------------------------------- F: dua toko (648-743)
const shopB = sequence(drawingItems(shop(3290, 2470, 1.15, "shB", "ROTI BIMA", "orange")), -300, 170, 0, 2);
const shopD = Q(drawingItems(shop(3700, 2470, 1.15, "shD", "ROTI DINA", "blue")), 654, 120);
const F: Item[] = [...shopB, ...shopD];
// wajah di pintu: Dina senyum puas, Bima kaget
const dinaDoor = person({ x: 3700, y: 2556, s: 0.6, hair: "hijab", hairColor: "blue", face: "smug", seed: "dd" });
const bimaShock = face(3290, 2556, 0.62, "shock", "bshock");
const doorD = Q([...dinaDoor.head.map((p) => stroke(p, 0, 1, "black", { w: 6 })), ...dinaDoor.face.map((p) => stroke(p, 0, 1, "black", { w: 5 })), fill(dinaDoor.fills[0].shape, 0, 1, "blue", { alpha: 0.55 })], endOf(shopD) + 1, 110);
const doorB = Q([...[circle(3290, 2556, 40, "bhead", 41)].map((p) => stroke(p, 0, 1, "black", { w: 6 })), ...bimaShock.map((p) => stroke(p, 0, 1, "black", { w: 5 }))], Math.max(712, endOf(doorD) + 2), 100);
const F2: Item[] = [
  ...doorD,
  ...doorB,
  ...Q([stroke(line([3350, 2470], [3372, 2428], "ex1"), 0, 1, "red", { w: 8 }), stroke(line([3384, 2488], [3418, 2458], "ex2"), 0, 1, "red", { w: 8 })], endOf(doorB) + 1, 60),
];
/** waktu selesai tiap bagian (untuk mencocokkan VO/SFX) */
export const MARKS = {
  tk: endOf(tk),
  pig: endOf(pigItems),
  coin1: endOf(COIN1),
  oven: endOf(ovenItems),
  c2: endOf(C2),
  c3: endOf(C3),
  queue: endOf(QUEUE),
  jar: endOf(jarLines),
  bands: endOf(bandItems),
  ham: endOf(ham),
  cracks: endOf(cracks),
  shopD: endOf(shopD),
  doorD: endOf(doorD),
  doorB: endOf(doorB),
  coinDrops: COIN_DROPS,
};

// ------------------------------------------------------------- CTA (762-885): tulisan mulai tepat saat sapuan selesai
const CTA0 = 762;
const CY = 7000 - 960; // area penutup: layar y + CY = papan y
const CTA: Item[] = [
  write("Mau bikin video", 540, CY + 560, 84, CTA0, 12),
  write("kayak gini dari ketikan?", 540, CY + 668, 72, CTA0 + 13, 13),
  write("Komen [red:MAU], link aku", 540, CY + 860, 72, CTA0 + 28, 12),
  write("kirim ke DM", 540, CY + 958, 72, CTA0 + 41, 7),
  stroke(circle(395, CY + 836, 92, "mau", 58, 0.25), CTA0 + 50, 8, "red", { w: 9 }),
  stroke(curve([[540, CY + 1010], [560, CY + 1110], [520, CY + 1180]], "ctaArr", 1), CTA0 + 59, 6, "black", { w: 7, arrow: true }),
  write("Dibuat dari 1 cerita yang diketik · TypeMotion", 540, CY + 1300, 42, CTA0 + 64, 8, { font: "note", base: "gray", noHand: true }),
];

const ALL: Item[] = [...H, ...A, ...B, ...B2, ...C, ...C2, ...C3, ...QUEUE, ...D, ...F, ...F2, ...CTA];

// ------------------------------------------------------------- kamera
const KEYS: CamKey[] = [
  { f: 0, x: 540, y: -1480, z: 1.0 },
  { f: 0, dur: 38, x: 545, y: -1470, z: 1.1, ease: Easing.out(Easing.quad) },
  { f: 38, dur: 10, x: 540, y: 980, z: 1.0 },
  { f: 148, dur: 10, x: -560, y: 2430, z: 1.0 },
  { f: 226, dur: 9, x: 1880, y: 2420, z: 1.0 },
  { f: 318, dur: 10, x: 1700, y: 2420, z: 0.92 },
  { f: 404, dur: 50, x: 1560, y: 2440, z: 0.78, ease: Easing.inOut(Easing.quad) },
  { f: 462, dur: 10, x: 1900, y: 4200, z: 1.0 },
  // klimaks: kamera ikut panah melesat ke atas lalu menahan
  { f: 540, dur: 20, x: 2020, y: 3780, z: 0.9, ease: Easing.inOut(Easing.cubic) },
  { f: 560, dur: 30, x: 2020, y: 3740, z: 0.94, ease: Easing.out(Easing.quad) },
  { f: 590, dur: 10, x: -560, y: 2440, z: 1.0 },
  { f: 643, dur: 10, x: 3500, y: 2440, z: 0.98 },
  { f: 700, dur: 40, x: 3500, y: 2420, z: 0.92, ease: Easing.out(Easing.quad) },
  { f: CTA0, x: 540, y: 7000, z: 1.0 },
];

/** Koin jatuh ke celengan. */
const CoinDrops: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {COIN_DROPS.map((t, i) => {
      if (f < t - (i === 0 ? 0 : 8) || f > t + 12) return null;
      const u = interpolate(f, [t, t + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
      const appear = i === 0 ? 1 : interpolate(f, [t - 8, t - 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const items = drawingItems(coin(slot[0], slot[1] - 230, 1.2, "c1")).map((it) => ({ ...it, t0: -10, t1: -9 }));
      return (
        <g key={i} opacity={appear} transform={`translate(${slot[0]} ${slot[1] - 230 + u * 230}) scale(1 ${1 - u * 0.6}) translate(${-slot[0]} ${-(slot[1] - 230)})`}>
          <Ink items={items as Item[]} t={0} idp={"cd" + i} />
        </g>
      );
    })}
  </g>
);

export const CeritaHemat: React.FC = () => {
  const f = useCurrentFrame();
  const cam0: Cam = camAt(KEYS, f);
  // getar kecil saat panah menembus BATAS
  const hit = f >= 552 && f < 566 ? Math.sin(f * 2.4) * 10 * (1 - (f - 552) / 14) : 0;
  const cam: Cam = { ...cam0, x: cam0.x + hit, y: cam0.y + hit * 0.6 };
  // item yang sudah dipakai koin pertama disembunyikan sesudah jatuh
  const coinGone = f >= COIN_DROPS[0];
  const items = ALL.filter((it) => !(coinGone && COIN1_SET.has(it)));
  // Dina menggeleng cepat sesudah kepalanya tergambar
  const sh = (f - SHAKE[0]) / (SHAKE[1] - SHAKE[0]);
  const shakeA = sh > 0 && sh < 1 ? Math.sin(sh * Math.PI * 5) * 11 * (1 - sh * 0.6) : 0;
  const headItems = new Set(C2);
  const wipe = interpolate(f, [CTA0 - 10, CTA0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill>
      <BoardStage cam={cam}>
        <BoardMotion cam={cam}>
          <g transform={camTransform(cam)}>
            <Ink items={items.filter((it) => !headItems.has(it))} t={f} idp="all" />
            <g transform={`rotate(${shakeA} ${DH[0]} ${DH[1] + 120})`}>
              <Ink items={C2} t={f} idp="dh" />
            </g>
            {shakeA !== 0 ? (
              <g opacity={0.8}>
                <Ink items={[stroke(arc(DH[0], DH[1], 120, Math.PI * 1.15, Math.PI * 1.45, "sh1"), 0, 1, "black", { w: 5 }), stroke(arc(DH[0], DH[1], 120, Math.PI * 1.55, Math.PI * 1.85, "sh2"), 0, 1, "black", { w: 5 })]} t={5} idp="shk" />
              </g>
            ) : null}
            <CoinDrops f={f} />
          </g>
        </BoardMotion>
        {/* caption VO (layar) */}
        <Caption f={f} from={0} to={41} words={say("Hemat tapi nggak [red:kaya?]", [-3, -3, -3, -3])} size={104} y={430} max={16} />
        <Caption f={f} from={42} to={80} words={say("Dina hemat [red:banget.]", [44, 52, 62])} />
        <Caption f={f} from={81} to={150} words={say("Kopi? [red:Coret!] Nonton? [red:Coret!]", [85, 100, 118, 137])} />
        <Caption f={f} from={152} to={225} words={say("Tiap bulan, [green:sejuta] masuk celengan.", [152, 161, 181, 202, 210])} />
        <Caption f={f} from={227} to={281} words={say("Tetangganya, [orange:Bima?]", [227, 257])} />
        <Caption f={f} from={282} to={338} words={say("Gajian, langsung beli [orange:oven.]", [283, 310, 322, 328])} />
        <Caption f={f} from={340} to={367} words={say("[red:Boros!]", [342])} size={120} />
        <Caption f={f} from={368} to={406} words={say("Tapi tiap subuh...", [371, 383, 392])} />
        <Caption f={f} from={407} to={466} words={say("antrean [orange:roti] Bima makin [red:panjang.]", [410, 421, 430, 439, 449])} />
        <Caption f={f} from={468} to={527} words={say("Hemat itu ada [red:batasnya.]", [471, 483, 496, 500])} />
        <Caption f={f} from={529} to={593} words={say("Penghasilan? Nggak ada [blue:atapnya!]", [529, 559, 564, 570])} />
        <Caption f={f} from={595} to={646} words={say("Dina mecahin [red:celengan...]", [597, 608, 621])} />
        <Caption f={f} from={648} to={700} words={say("...dan buka [orange:toko roti.]", [651, 659, 667, 676])} />
        <Caption f={f} from={701} to={CTA0 - 8} words={say("Persis di sebelah [red:Bima.]", [704, 721, 724, 733])} />
        <WipeClean p={f < CTA0 ? wipe : 0} />
        <Brand opacity={f >= CTA0 ? 0 : 1} />
        <PenHand items={items} f={f} cam={cam} />
      </BoardStage>
    </AbsoluteFill>
  );
};

/** Still Sampul 1080x1350: judul besar + nama gaya + tangan menggambar celengan. */
export const SampulHemat: React.FC = () => {
  const cam: Cam = { x: 540, y: 675, z: 1, vx: 0, vy: 0 };
  const pig = drawingItems(piggy(560, 820, 1.15, "spig")).map((it) => ({ ...it, t0: -10, t1: -9 })) as Item[];
  const X = cross(560, 800, 170, "sx");
  const items: Item[] = [
    ...pig,
    write("Hemat", 540, 300, 150, -10, 1),
    write("tapi nggak [red:kaya?]", 540, 450, 110, -10, 1),
    stroke(X[0], -10, 1, "red", { w: 18 }),
    stroke(X[1], 0, 10, "red", { w: 18 }),
    write("Papan Tulis Tangan", 540, 1180, 52, -10, 1, { font: "note", base: "gray" }),
  ];
  return (
    <AbsoluteFill>
      <BoardStage cam={cam} height={1350}>
        <g>
          <Ink items={items} t={5} idp="sp" />
        </g>
        <Brand y={1262} />
        <MarkerHand x={X[1][Math.floor(X[1].length * 0.55)][0]} y={X[1][Math.floor(X[1].length * 0.55)][1]} angle={50} color="#E0402F" flex={0.5} />
      </BoardStage>
    </AbsoluteFill>
  );
};
