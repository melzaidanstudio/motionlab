import * as THREE from "three";
import type { Kit } from "../world/rich/kit";
import { LINE } from "../world/rich/kit";
import { ceiling, dado, doorway, floor, hangingBulb, shellWalls, skyCard } from "../world/rich/parts";
import type { Opening, Painter, RoomDef, SetDef, V3 } from "../world/rich/set";
import { paintFloorTerrazzo } from "../world/rich/textures";

/**
 * Example set: a small roadside shop. The whole front is open to the road on the back wall
 * of the set, so the lens looks down the counter and out through it. The counter runs away
 * from the lens at the world origin: a keeper stands on its right and a customer on its left.
 *
 * It shows three things the other sets do not: an opening that fills a wall, one card that
 * is painted for two times of day (`paintDaySky` for a low sun, `paint.sky` for night), and
 * a lit sign standing outside the room, which is the only source of a night rig.
 *
 *   DUSK:  { ...PRESET.DUSK, skyDay: 1, skyCard: 1.3, skyCardTint: "#FFFFFF" }
 *   NIGHT: { ...PRESET.OUTSIDE_SOURCE, pointAt: SHOP.marks.signLight, lit: { sign: 1 } }
 */

const ROOM: RoomDef = { x: 2.5, left: -2.9, back: -3.3, front: 3.7, ceiling: 3.3, wall: 0.22 };

/** The open shop front. The one post stands right of the counter, so the sign shows beside it. */
const FRONT: Opening = { wall: "back", y0: 0.02, y1: 2.55, a0: -1.45, a1: 1.45, bars: [0.82], barWidth: 0.1, rails: [], railWidth: 0.03, curtainNear: 0, curtainFar: 0, curtainLow: 0 };

const OPENINGS = [FRONT];

const PALETTE = {
  wood: "#8A5F3C",
  woodDark: "#553A27",
  woodWarm: "#A67545",
  wall: "#BFC6AE",
  band: "#5E7F7A",
  tile: "#D8D2C0",
  tileA: "#C7C0AC",
  tileB: "#E2DCCB",
  steel: "#AEB2BA",
  curtain: "#B9AC96",
  iron: "#2E2C34",
  rod: "#2A2830",
  plank: "#3C2A1C",
  floorA: "#A49B8D",
  floorB: "#978E80",
  slab: "#2C231D",
  ceiling: "#94836C",
  batten: "#B9A988",
  beam: "#6A4C33",
  beamWorn: "#A98A5E",
  roof: "#191420",
};

/** The sky card past the road. Its canvas is 512 x 1024, mapped whole onto the card: here 6 wide and 12 tall, so 85 px per unit. */
const CARD = { x: 0, y: 3, z: -5.7, w: 6, h: 12 };
const px = (x: number) => (x - CARD.x + CARD.w / 2) * (512 / CARD.w);
const py = (y: number) => (CARD.y + CARD.h / 2 - y) * (1024 / CARD.h);

/** The sign stands in the road. */
const SIGN_AT: V3 = [-0.32, 2.05, -5.2];
/** A night rig's source stands nearer the front than the sign itself, so the room falls off toward the lens. */
const SIGN_LIGHT: V3 = [-0.3, 2.42, -4.1];

const drawSkyline = (ctx: CanvasRenderingContext2D, colour: string) => {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, py(0));
  ctx.lineTo(0, py(1.4));
  ctx.lineTo(px(-2.2), py(1.55));
  ctx.lineTo(px(-1.5), py(1.0));
  ctx.lineTo(px(-0.3), py(0.95));
  ctx.lineTo(px(0.8), py(1.2));
  ctx.lineTo(px(1.35), py(2.0));
  ctx.lineTo(px(2.1), py(1.1));
  ctx.lineTo(512, py(1.3));
  ctx.lineTo(512, py(0));
  ctx.closePath();
  ctx.fill();
  // Round crowns of far trees.
  for (const [x, y, r] of [
    [1.6, 1.9, 0.55],
    [2.2, 2.3, 0.75],
    [2.75, 1.85, 0.6],
    [-2.6, 1.8, 0.55],
  ] as const) {
    ctx.beginPath();
    ctx.arc(px(x), py(y), r * 85, 0, Math.PI * 2);
    ctx.fill();
  }
  // Road across the bottom.
  ctx.fillRect(0, py(0.35), 512, py(-1) - py(0.35));
};

/** The low sun, shown when the rig has skyDay 1. */
const paintDusk: Painter = (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, py(5.2), 0, py(0.6));
  g.addColorStop(0, "#5E5A96");
  g.addColorStop(0.42, "#C77A72");
  g.addColorStop(0.75, "#F2A65A");
  g.addColorStop(1, "#FFD78C");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const sun = ctx.createRadialGradient(px(-0.95), py(1.35), 4, px(-0.95), py(1.35), 120);
  sun.addColorStop(0, "rgba(255,246,214,1)");
  sun.addColorStop(0.16, "rgba(255,230,170,0.95)");
  sun.addColorStop(0.5, "rgba(255,190,110,0.35)");
  sun.addColorStop(1, "rgba(255,170,90,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);
  drawSkyline(ctx, "#3A2740");
};

/** Night outside, shown when the rig has skyDay 0. The rig's skyCard scales it. */
const paintNight: Painter = (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, py(5), 0, py(0.5));
  g.addColorStop(0, "#39405E");
  g.addColorStop(1, "#59608A");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  drawSkyline(ctx, "#1C1D2C");
};

/** A shop calendar: only coloured blocks, nothing to read closely. */
const paintCalendarPlain: Painter = (ctx, w, h) => {
  ctx.fillStyle = "#EDE6D2";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#A9443C";
  ctx.fillRect(0, 0, w, h * 0.24);
  ctx.fillStyle = "#3C3640";
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) ctx.fillRect(w * (0.08 + c * 0.125), h * (0.34 + r * 0.12), w * 0.07, h * 0.05);
};

/** A faded advertisement: two blocks and a circle. */
const paintPosterPlain: Painter = (ctx, w, h) => {
  ctx.fillStyle = "#C6B48C";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#3F7E80";
  ctx.fillRect(w * 0.1, h * 0.12, w * 0.8, h * 0.5);
  ctx.fillStyle = "#EFE3C4";
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.36, w * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8E3C34";
  ctx.fillRect(w * 0.16, h * 0.7, w * 0.68, h * 0.16);
};

const TOP = 0.98;
const HALF_X = 0.36;
const HALF_Z = 1.35;

/** A wooden counter with boards on all four sides, running along z through the origin. */
const counter = (k: Kit, p: Readonly<Record<string, string>>) => {
  k.box("wood", [0, TOP - 0.03, 0], [HALF_X * 2 + 0.1, 0.06, HALF_Z * 2 + 0.1], p.woodWarm, { tex: 1.1, line: LINE.ridge });
  k.box("wood", [0, (TOP - 0.06) / 2, 0], [HALF_X * 2, TOP - 0.06, HALF_Z * 2], p.woodDark, { tex: 0.8, line: LINE.seam });
  const shade = (i: number) => (i % 2 ? p.wood : p.woodWarm);
  for (const side of [-1, 1]) {
    let i = 0;
    for (let z = -HALF_Z + 0.15; z < HALF_Z; z += 0.3) k.box("wood", [side * (HALF_X + 0.008), 0.46, z], [0.016, 0.86, 0.265], shade(i++), { tex: 1.3, line: LINE.seam });
    // The ends, which face the lens on a shot down the counter.
    i = 0;
    for (let x = -HALF_X + 0.09; x < HALF_X; x += 0.18) k.box("wood", [x, 0.46, side * (HALF_Z + 0.008)], [0.165, 0.86, 0.016], shade(i++), { tex: 1.3, line: LINE.seam });
  }
  k.box("wood", [0, 0.06, 0], [HALF_X * 2 + 0.06, 0.12, HALF_Z * 2 + 0.06], p.plank, { line: LINE.seam });
};

/** What stands on the counter: two glass jars, a tin for coins, a stack of notes. */
const onTheCounter = (k: Kit) => {
  for (const [x, z, colour] of [
    [-0.17, -1.24, "#D9B66A"],
    [0.13, -1.24, "#C98A4E"],
  ] as const) {
    k.cyl("glaze", [x, TOP + 0.16, z], 0.11, 0.11, 0.32, "#CBD6D2", { seg: 18, line: LINE.seam });
    k.cyl("plastic", [x, TOP + 0.35, z], 0.12, 0.12, 0.05, "#B34A3A", { seg: 18 });
    k.cyl("paper", [x, TOP + 0.11, z], 0.09, 0.09, 0.2, colour, { seg: 14, line: LINE.none });
  }
  for (let i = 0; i < 6; i++) k.box("paper", [0.2, TOP + 0.01 + i * 0.008, -0.3], [0.2, 0.008, 0.1], i % 2 ? "#7E9A6C" : "#B06A5C", { rot: [0, 0.2 + i * 0.13, 0], line: LINE.seam });
  k.cyl("metal", [0.14, TOP + 0.05, 0.04], 0.085, 0.085, 0.1, "#C4A652", { seg: 18 });
};

/** Goods on the right wall, behind the keeper. */
const shelvesRight = (k: Kit, p: Readonly<Record<string, string>>) => {
  const x = ROOM.x;
  const colours = ["#B5553F", "#D3A84C", "#55806F", "#D9CFB6", "#4A6C9A", "#8E4A58", "#C87F3A"];
  [1.28, 1.86, 2.44].forEach((y, row) => {
    k.box("wood", [x - 0.2, y, -0.45], [0.4, 0.05, 4.9], p.woodWarm, { tex: 0.9 });
    for (let i = 0; i < 24; i++) {
      const z = -2.72 + i * 0.205;
      const c = colours[(i * (row + 3) + row) % colours.length];
      if ((i + row) % 3 === 0) k.cyl("plastic", [x - 0.2, y + 0.155, z], 0.05, 0.075, 0.26, c, { seg: 10, line: LINE.seam });
      else if ((i + row) % 3 === 1) k.box("paper", [x - 0.2, y + 0.13, z], [0.17, 0.21, 0.16], c, { line: LINE.seam });
      else k.cyl("metal", [x - 0.2, y + 0.105, z], 0.07, 0.07, 0.16, c, { seg: 12, line: LINE.seam });
    }
  });
  k.box("wood", [x - 0.2, 1.28 / 2, -0.45], [0.36, 1.28, 4.86], p.woodDark, { tex: 0.7, line: LINE.seam });
};

/** Strips of sachets and bags hung from rails. */
const hangingGoods = (k: Kit, p: Readonly<Record<string, string>>) => {
  const colours = ["#C9543F", "#E0B53E", "#3F7E80", "#D8D0BC", "#5B6FA8"];
  const rail = (z: number, y: number, xs: readonly number[], base: number) => {
    k.cyl("metal", [0, y, z], 0.018, 0.018, 4.8, p.rod, { rot: [0, 0, Math.PI / 2], seg: 6, line: LINE.none });
    xs.forEach((x, s) => {
      const n = base + (s % 3);
      for (let i = 0; i < n; i++) k.box("paper", [x, y - 0.12 - i * 0.135, z], [0.2, 0.125, 0.012], colours[(s + i) % colours.length], { line: LINE.seam });
    });
  };
  rail(-2.5, ROOM.ceiling - 0.3, [-2.2, -1.86, -1.5, 1.42, 1.72, 2.05], 7);
  rail(0.95, ROOM.ceiling - 0.28, [-2.1, -1.78, -1.46, -1.14, 1.0, 1.32, 1.66, 2.0], 4);
  for (const [x, z, c] of [
    [-1.9, -1.4, "#D9C48E"],
    [-1.45, -1.4, "#C98A4E"],
    [1.55, -1.4, "#D9C48E"],
    [2.0, -1.4, "#B5553F"],
  ] as const) {
    k.cyl("metal", [x, 3.0, z], 0.006, 0.006, 0.3, p.rod, { seg: 5, line: LINE.none });
    k.box("plastic", [x, 2.7, z], [0.2, 0.3, 0.08], c, { line: LINE.seam });
  }
};

/** A chart, a clock and stacked crates on the left: things to see above head height. */
const leftWall = (k: Kit, p: Readonly<Record<string, string>>) => {
  const x = ROOM.left;
  k.box("decal1", [x + 0.02, 2.05, 1.1], [0.012, 0.8, 0.56], "#FFFFFF", { tile: true, line: LINE.none });
  k.box("decal2", [x + 0.02, 1.95, -0.6], [0.012, 0.86, 0.62], "#FFFFFF", { tile: true, line: LINE.none });
  k.cyl("plastic", [x + 0.04, 2.75, 0.3], 0.2, 0.2, 0.05, "#2F2B33", { rot: [0, 0, Math.PI / 2], seg: 28 });
  k.cyl("paper", [x + 0.075, 2.75, 0.3], 0.17, 0.17, 0.012, "#EFEADB", { rot: [0, 0, Math.PI / 2], seg: 28, line: LINE.none });
  k.box("metal", [x + 0.085, 2.8, 0.3], [0.006, 0.13, 0.014], "#23222B", { line: LINE.none });
  k.box("metal", [x + 0.085, 2.75, 0.34], [0.006, 0.012, 0.09], "#23222B", { line: LINE.none });
  for (const [z, h, c] of [
    [-1.9, 0.78, p.wood],
    [-1.3, 0.52, p.woodWarm],
    [2.4, 0.9, p.wood],
    [2.98, 0.6, p.woodWarm],
  ] as const) {
    k.box("wood", [x + 0.34, h / 2, z], [0.56, h, 0.54], c, { tex: 1.2 });
  }
};

/** A plank shelf and two boxes beside the front. */
const backWall = (k: Kit, p: Readonly<Record<string, string>>) => {
  const z = ROOM.back;
  k.box("wood", [-2.2, 2.2, z + 0.16], [1.2, 0.05, 0.32], p.woodWarm);
  k.box("paper", [-2.45, 2.36, z + 0.16], [0.3, 0.27, 0.24], "#B9894F", { line: LINE.ridge });
  k.box("paper", [-2.05, 2.34, z + 0.16], [0.36, 0.23, 0.24], "#4F7C76", { line: LINE.ridge });
  k.box("decal3", [-2.2, 1.45, z + 0.02], [0.62, 0.86, 0.012], "#FFFFFF", { tile: true, line: LINE.none });
  k.box("wood", [2.05, 0.3, z + 0.34], [0.6, 0.6, 0.5], p.wood, { tex: 1.2 });
};

/** The pole of the sign. The panel and letters are the practical. */
const signPole = (k: Kit, p: Readonly<Record<string, string>>) => {
  k.cyl("metal", [SIGN_AT[0], (SIGN_AT[1] - 0.43) / 2, SIGN_AT[2] - 0.06], 0.05, 0.05, SIGN_AT[1] - 0.43, p.rod, { seg: 8, line: LINE.none });
};

const build = (k: Kit, p: Readonly<Record<string, string>>) => {
  shellWalls(k, ROOM, p, OPENINGS);
  // Outside: the verge, then the painted card.
  k.box("plaster", [0, -0.08, -4.6], [8, 0.04, 2.3], "#6C6358", { line: LINE.none, noWear: true, tex: 0.5 });
  skyCard(k, [CARD.x, CARD.y, CARD.z], [CARD.w, CARD.h, 0.05]);
  signPole(k, p);
  floor(k, ROOM, p, { tile: 0.62 });
  ceiling(k, ROOM, p, { beams: [-2.1, -0.3, 1.5, 3.1] });
  dado(k, ROOM, p, OPENINGS, { height: 0.9 });
  doorway(k, ROOM, FRONT, p.woodDark, p, { leaf: "none" });
  backWall(k, p);
  counter(k, p);
  onTheCounter(k);
  shelvesRight(k, p);
  hangingGoods(k, p);
  leftWall(k, p);
  hangingBulb(k, [-0.05, 2.66, -1.1], ROOM.ceiling);
  // hangingBulb draws only the cord and holder. This is the glass of a bulb that stays dead.
  k.geo("glaze", new THREE.SphereGeometry(0.075, 12, 10), [-0.05, 2.64, -1.1], "#2E2A34", { line: LINE.seam });
};

export const SHOP: SetDef = {
  id: "shop",
  room: ROOM,
  openings: OPENINGS,
  // The low sun stands in the road, a little left of the front, so its light rakes to the right.
  skyFrom: [-0.46, 0, -0.89],
  practicals: [{ id: "sign", kind: "sign", at: SIGN_AT, text: "BUKA", size: [2.1, 0.86], onColor: "#5CCBFF" }],
  seats: {
    keeper: [0.82, 1.55, -0.35],
    customer: [-0.85, 1.55, -0.58],
  },
  marks: {
    sign: SIGN_AT,
    signLight: SIGN_LIGHT,
    front: [0, 1.4, -3.3],
    notes: [0.2, 1.0, -0.3],
    tin: [0.14, 1.05, 0.04],
    shelf: [2.3, 1.8, -0.6],
    road: [-1.2, 1.3, -5.6],
  },
  table: { halfX: HALF_X, halfZ: HALF_Z, top: TOP, reach: 0.65, handSpread: 0.24 },
  palette: PALETTE,
  build,
  bounceAt: [0.2, 1.5, -0.5],
  paint: { floor: (ctx, w) => paintFloorTerrazzo(ctx, w, "#A69D8F"), decal1: paintCalendarPlain, decal2: paintPosterPlain, decal3: paintPosterPlain, sky: paintNight },
  paintDaySky: paintDusk,
  matOpts: {
    floor: { quiet: { near: 1.9, far: 4.5, amount: 0.75, base: 0.35, away: 0.3, mean: "#A0978A" } },
  },
  contacts: [
    { p: [0, 0.012, 0], s: [1.5, 3.3] },
    { p: [2.2, 0.012, -0.45], s: [0.9, 5.2] },
    { p: [-2.56, 0.012, -1.6], s: [0.9, 1.4] },
    { p: [-2.56, 0.012, 2.7], s: [0.9, 1.3] },
  ],
};
