/**
 * Cerita uji "Katrol" (11 dtk, 330 frame). Dibuat hanya dari SKILL.md + kit, sebagai pola terpendek untuk disalin.
 * Beat: (1) hook: kenapa angkat beban pakai katrol? tangan sudah menggambar panah merah di frame 0;
 * (2) katrol tetap hanya membalik arah tarikan; (3) papan geser: katrol bergerak, tarikan kira-kira setengahnya.
 * Fakta (fisika dasar, katrol ideal tanpa gesekan): katrol tetap keuntungan mekanis 1 (hanya mengubah arah gaya),
 * satu katrol bergerak keuntungan mekanis 2 (gaya kira-kira setengah berat beban, tali ditarik dua kali lebih panjang).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BoardMotion, BoardStage, camAt, CamKey, camTransform, PenHand } from "../kit/board";
import { arc, box, circle, curve, line, Pt } from "../kit/geom";
import { endOf, fill, Ink, Item, sequence, stroke, write } from "../kit/ink";
import { person, toItems } from "../kit/people";
import { Brand, Caption, say } from "../kit/text";

export const UJI_FRAMES = 330;

/** Balok langit-langit + arsiran miring di atasnya. */
const beam = (x0: number, x1: number, y: number, seed: string): Pt[][] => [
  line([x0, y], [x1, y], seed),
  ...Array.from({ length: Math.floor((x1 - x0) / 60) }, (_, i) => line([x0 + 20 + i * 60, y], [x0 + 50 + i * 60, y - 34], seed + i, 0.6)),
];
/** Katrol: roda + poros (+ gantungan ke atas bila hangTo diberi). */
const pulley = (cx: number, cy: number, r: number, seed: string, hangTo?: number): Pt[][] => [
  ...(hangTo !== undefined ? [line([cx, hangTo], [cx, cy], seed + "h")] : []),
  circle(cx, cy, r, seed, r, 0.15),
  circle(cx, cy, 9, seed + "p", 9, 0.1),
];
/** Beban kotak berlabel. */
const load = (cx: number, top: number, seed: string): { lines: Pt[][]; shape: Pt[] } => {
  const b = box(cx - 75, top, 150, 120, seed);
  return { lines: [b], shape: b };
};
const blk = (pts: Pt[][], w = 8) => pts.map((p) => stroke(p, 0, 1, "black", { w }));

// ---------------------------------------------------------------- area A (540,960): katrol tetap
const LA = load(484, 1180, "la");
const worker = person({ x: 800, y: 1010, s: 0.62, hair: "cap", face: "think", arms: "down", handL: [652, 1112], seed: "wk" });
const preA: Item[] = sequence(
  [
    ...blk(beam(220, 860, 680, "bA")),
    ...blk(pulley(540, 780, 56, "pA", 680)),
    ...blk([line([484, 780], [484, 1180], "rA1", 0.6), curve([[596, 780], [624, 950], [652, 1100]], "rA2", 0.6)], 6),
    ...blk(LA.lines),
    fill(LA.shape, 0, 1, "orange", { alpha: 0.5 }),
    ...toItems(worker),
  ],
  -500,
  80,
  0,
);
const liveA: Item[] = [
  stroke(line([700, 860], [702, 1060], "arrA"), -4, 12, "red", { w: 13, arrow: true }),
  ...sequence(
    [
      write("BEBAN", 484, 1262, 40, 0, 1, { font: "note" }),
      stroke(line([380, 1160], [380, 980], "upA"), 0, 1, "blue", { w: 13, arrow: true }),
      write("[red:tarik turun]", 760, 840, 44, 0, 1, { font: "note" }),
      write("[blue:naik]", 330, 950, 44, 0, 1, { font: "note" }),
      write("katrol tetap", 680, 760, 46, 0, 1, { font: "note", anchor: "start" }),
    ],
    14,
    60,
    3,
  ),
  // beat 2: arah putar katrol + "tenaga sama" (ada perubahan tiap ~1 detik)
  stroke(arc(540, 780, 92, Math.PI * 1.1, Math.PI * 1.9, "putar"), 132, 10, "red", { w: 8, arrow: true }),
  write("[red:tenaga sama]", 760, 1340, 52, 160, 14, { font: "note" }),
  stroke(line([660, 1360], [860, 1362], "garisSama"), 176, 6, "red", { w: 6 }),
];

// ---------------------------------------------------------------- area B (1900,960): katrol bergerak
const LB = load(1830, 1160, "lb");
const B: Item[] = sequence(
  [
    ...blk(beam(1580, 2220, 680, "bB")),
    ...blk(pulley(2000, 780, 56, "pB1", 680)),
    ...blk(pulley(1830, 1010, 56, "pB2")),
    ...blk(
      [
        line([1774, 680], [1774, 1010], "rB1", 0.6),
        line([1886, 1010], [1944, 780], "rB2", 0.6),
        line([2056, 780], [2070, 1130], "rB3", 0.6),
        line([1830, 1066], [1830, 1160], "rB4", 0.6),
      ],
      6,
    ),
    ...blk(LB.lines),
    fill(LB.shape, 0, 1, "orange", { alpha: 0.5 }),
    write("BEBAN", 1830, 1242, 40, 0, 1, { font: "note" }),
    stroke(line([2130, 960], [2132, 1080], "arrB"), 0, 1, "green", { w: 13, arrow: true }),
    write("[green:kira-kira 1/2]", 2010, 1180, 50, 0, 1, { font: "note", anchor: "start" }),
    write("katrol bergerak", 1700, 1340, 46, 0, 1, { font: "note" }),
  ],
  204,
  150,
  0,
  2,
);

const ALL: Item[] = [...preA, ...liveA, ...B];
/** frame item terakhir selesai (cek: harus < UJI_FRAMES - 30 supaya gambar lengkap terlihat 1 detik) */
export const UJI_END = endOf(ALL);

const KEYS: CamKey[] = [
  { f: 0, x: 600, y: 1000, z: 1.45 },
  { f: 4, dur: 22, x: 540, y: 990, z: 1.0 },
  { f: 190, dur: 13, x: 1900, y: 990, z: 1.0 },
];

export const UjiKatrol: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(KEYS, f);
  return (
    <AbsoluteFill>
      <BoardStage cam={cam}>
        <BoardMotion cam={cam}>
          <g transform={camTransform(cam)}>
            <Ink items={ALL} t={f} idp="uk" />
          </g>
        </BoardMotion>
        <Caption f={f} from={0} to={92} words={say("Kenapa angkat beban pakai [red:katrol?]", [-3, 8, 18, 30, 40])} />
        <Caption f={f} from={94} to={188} words={say("Katrol tetap cuma [red:membalik arah] tarikan.", [96, 106, 118, 128, 140, 152])} />
        <Caption f={f} from={192} to={330} words={say("Tambah katrol bergerak: tarikan jadi kira-kira [green:setengahnya.]", [194, 206, 222, 240, 252, 262, 274])} />
        <Brand />
        <PenHand items={ALL} f={f} cam={cam} />
      </BoardStage>
    </AbsoluteFill>
  );
};
