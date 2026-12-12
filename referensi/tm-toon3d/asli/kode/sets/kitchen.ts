import type { Kit } from "../world/rich/kit";
import { paintFloorTile } from "../world/rich/textures";
import { benchRail, benches, boards, ceiling, counterRun, dishRack, door, floor, foreground, gasBottle, hangingBulb, hanging, oilLamp, opening, overhead, shelves, shellWalls, skyCard, standFan, table, tableClutter, wainscot, ware, waterAndCorner } from "../world/rich/parts";
import type { Opening, Practical, RoomDef, SetDef, V3 } from "../world/rich/set";

/**
 * Example set: a long kitchen with a table down its middle, benches on both sides, a
 * counter on the back wall and one tall window on the left. The world origin is the middle
 * of the table. It works under any rig, from one oil lamp to full daylight.
 *
 * To make a new room, copy this file, change the numbers and pick other parts.
 */

const ROOM: RoomDef = { x: 3.9, left: -3.1, back: -4.9, front: 6, ceiling: 3.75, wall: 0.22 };

/** The tall window. Above its half curtain the sky comes in as a slit that lands across the table. */
const WINDOW: Opening = {
  wall: "left",
  y0: 0.92,
  y1: 3.25,
  a0: -2.6,
  a1: -0.4,
  bars: [0.17, 0.33, 0.5, 0.67, 0.83],
  barWidth: 0.038,
  rails: [0.32, 0.64],
  railWidth: 0.05,
  curtainNear: 0.11,
  curtainFar: 0.24,
  curtainLow: 0.652,
};

/** A high vent nearer the lens, planked over. */
const VENT: Opening = {
  wall: "left",
  y0: 2.3,
  y1: 2.9,
  a0: 0.85,
  a1: 2.35,
  bars: [0.5],
  barWidth: 0.05,
  rails: [0.3, 0.65],
  railWidth: 0.11,
  curtainNear: 0,
  curtainFar: 0,
  curtainLow: 0,
  boarded: true,
};

/** A low barred window beside the lens, planked over. */
const SIDE: Opening = {
  wall: "left",
  y0: 1.7,
  y1: 2.75,
  a0: 2.3,
  a1: 3.85,
  bars: [0.17, 0.33, 0.5, 0.67, 0.83],
  barWidth: 0.05,
  rails: [0.5],
  railWidth: 0.05,
  curtainNear: 0,
  curtainFar: 0,
  curtainLow: 0,
  boarded: true,
};

const OPENINGS = [WINDOW, VENT, SIDE];

const PALETTE = {
  wood: "#8B5A33",
  woodDark: "#5E3A22",
  woodWarm: "#A06A3A",
  wall: "#7ECDBA",
  band: "#2E5E58",
  tile: "#E7DEC8",
  tileA: "#D4CCB5",
  tileB: "#EEE7D6",
  steel: "#B9BCC4",
  curtain: "#CFC0AB",
  iron: "#3D3A44",
  rod: "#2E2B33",
  plank: "#3A2618",
  floorA: "#C4BBAD",
  floorB: "#AEA497",
  slab: "#33241C",
  ceiling: "#6A472E",
  batten: "#C9AE86",
  beam: "#7B5030",
  beamWorn: "#C4A06C",
  roof: "#1A1520",
};

const LAMP_FOOT: V3 = [0, 0.88, 0];
const BULB: V3 = [0.08, 2.46, 1.4];

const PRACTICALS: readonly Practical[] = [
  { id: "lamp", kind: "flame", at: [0, 1.3, 0], glowPx: 190 },
  { id: "bulb", kind: "bulb", at: BULB, glowPx: 150 },
];

/**
 * Six places at the table. The two rows zigzag, so from either end of the table no head
 * sits straight behind the next. L is the window side, R the far side, 1 the end by the counter.
 */
const SEATS: Readonly<Record<string, V3>> = {
  L1: [-1.14, 1.31, -1.5],
  L2: [-1.42, 1.31, 0],
  L3: [-1.06, 1.31, 1.6],
  R1: [1.14, 1.31, -1.5],
  R2: [1.42, 1.31, 0],
  R3: [1.06, 1.31, 1.6],
};

/** A bowl in front of each place. */
const WARE: readonly (readonly [number, number])[] = Object.values(SEATS).map((s) => [Math.sign(s[0]) * 0.48, s[2]]);

const build = (k: Kit, p: Readonly<Record<string, string>>) => {
  shellWalls(k, ROOM, p, OPENINGS);
  skyCard(k, [-5.1, 2, -0.6], [0.05, 5.5, 10]);
  floor(k, ROOM, p);
  ceiling(k, ROOM, p);
  wainscot(k, ROOM, p, OPENINGS, { railBreak: WINDOW });
  opening(k, ROOM, WINDOW, p.woodWarm, p);
  opening(k, ROOM, VENT, p.woodDark, p);
  opening(k, ROOM, SIDE, p.woodDark, p);
  boards(k, ROOM, VENT, p);
  boards(k, ROOM, SIDE, p);
  door(k, ROOM, p);
  counterRun(k, p);
  gasBottle(k);
  shelves(k, ROOM, p);
  dishRack(k, ROOM, p);
  hanging(k, ROOM, p);
  waterAndCorner(k, ROOM);
  table(k, p);
  benches(k, p);
  benchRail(k, p);
  oilLamp(k, LAMP_FOOT);
  tableClutter(k);
  ware(k, WARE, { hero: [0, 5] });
  hangingBulb(k, BULB, ROOM.ceiling);
  standFan(k);
  foreground(k);
  overhead(k, ROOM);
};

export const KITCHEN: SetDef = {
  id: "kitchen",
  room: ROOM,
  openings: OPENINGS,
  skyFrom: [-0.86, 0, -0.04],
  practicals: PRACTICALS,
  seats: SEATS,
  marks: {
    table: [0, 0.9, 0],
    lamp: [0, 1.3, 0],
    door: [2.55, 1.2, -4.9],
    window: [-3.9, 2.1, -1.5],
  },
  table: { halfX: 0.85, halfZ: 2.5, top: 0.9, reach: 0.7, handSpread: 0.24, bowlShare: 0.56 },
  palette: PALETTE,
  build,
  bounceAt: [0, 1.7, 0],
  paint: { floor: (ctx, w) => paintFloorTile(ctx, w, undefined, 0.55) },
  matOpts: {
    floor: { quiet: { near: 2.2, far: 5, amount: 0.8, base: 0.45, away: 0.3, mean: "#B79C7F" } },
    cloth: { quiet: { near: 2, far: 4.4, amount: 0.72, base: 0.15, away: 0.2, mean: "#B98175" } },
    ware: { quiet: { near: 1.2, far: 2.8, amount: 0.3, mean: "#E2DAC8" } },
  },
  contacts: [
    { p: [-1.25, 0.012, 0], s: [1.2, 5.6] },
    { p: [1.25, 0.012, 0], s: [1.2, 5.6] },
    { p: [0, 0.012, 2.25], s: [1.8, 0.7] },
    { p: [0, 0.012, -2.25], s: [1.8, 0.7] },
    { p: [-1.3, 0.012, -4.4], s: [5.4, 1.5] },
    { p: [3.5, 0.012, -4.3], s: [1.2, 1.2] },
    { p: [-0.3, 0.012, 3.72], s: [1.05, 0.9] },
    { p: [-0.74, 0.012, 3.04], s: [0.8, 0.8] },
    { p: [0.74, 0.012, 3.44], s: [0.9, 0.9] },
    { p: [1.42, 0.012, -4.35], s: [0.9, 0.9] },
    { p: [3.45, 0.012, 1.9], s: [1.1, 2.4] },
  ],
  seatContact: { clothEdge: 0.87, clothTop: 0.88, benchInner: 0.955, benchTop: 0.48 },
  steam: WARE.map(([x, z]): V3 => [x, 1.42, z]),
};
