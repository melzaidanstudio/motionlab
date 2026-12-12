import * as THREE from "three";
import type { Kit } from "../world/rich/kit";
import { LINE } from "../world/rich/kit";
import { bareTable, ceiling, dado, doorway, drawerDesk, floor, opening, schoolDesk, shellWalls, skyCard, yard } from "../world/rich/parts";
import type { Opening, Painter, RoomDef, SetDef, V3 } from "../world/rich/set";
import { paintFloorTerrazzo } from "../world/rich/textures";

/**
 * Example set: a school classroom, for people on their feet in a room that is not a
 * kitchen. Two windows on the left, a blackboard and an open doorway on the back wall,
 * rows of desks toward the front, and a yard outside the door. The world origin is the
 * middle of the front desk. Compare it with kitchen.ts: same parts system, nothing shared
 * but the shell, so a new room need not look like the same house.
 */

const ROOM: RoomDef = { x: 3.4, left: -3.4, back: -2.2, front: 4.7, ceiling: 3.6, wall: 0.22 };

const WINDOW_BARS = { bars: [0.25, 0.5, 0.75], barWidth: 0.032, rails: [0.34, 0.67], railWidth: 0.04, curtainNear: 0, curtainFar: 0, curtainLow: 0 } as const;

const WINDOW_A: Opening = { wall: "left", y0: 0.98, y1: 2.85, a0: -1.8, a1: -0.1, ...WINDOW_BARS };
const WINDOW_B: Opening = { wall: "left", y0: 0.98, y1: 2.85, a0: 0.95, a1: 2.65, ...WINDOW_BARS };
/** An opening with y0 near 0 is a doorway. The sun and the sky come through it like a window. */
const DOORWAY: Opening = { wall: "back", y0: 0.02, y1: 2.55, a0: 1.05, a1: 2.45, bars: [], barWidth: 0.03, rails: [], railWidth: 0.03, curtainNear: 0, curtainFar: 0, curtainLow: 0 };

const OPENINGS = [WINDOW_A, WINDOW_B, DOORWAY];

const PALETTE = {
  wood: "#8E6238",
  woodDark: "#5C3D24",
  woodWarm: "#A87442",
  wall: "#D6D1BF",
  band: "#6F9A86",
  tile: "#E7DEC8",
  tileA: "#D4CCB5",
  tileB: "#EEE7D6",
  steel: "#B9BCC4",
  curtain: "#CFC0AB",
  iron: "#3D3A44",
  rod: "#2E2B33",
  plank: "#3A2618",
  floorA: "#C8BFAF",
  floorB: "#BDB3A4",
  slab: "#33241C",
  ceiling: "#B9A98E",
  batten: "#D9CCB2",
  beam: "#7B5A3A",
  beamWorn: "#C4A06C",
  roof: "#1A1520",
};

/** A green board, a few chalk sums and a house. decalSize below makes this canvas landscape. */
const paintBoard: Painter = (ctx, w, h) => {
  ctx.fillStyle = "#2F4C40";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(220,230,220,0.08)";
  ctx.fillRect(w * 0.04, h * 0.08, w * 0.5, h * 0.55);
  ctx.fillRect(w * 0.42, h * 0.32, w * 0.5, h * 0.45);
  ctx.fillStyle = "#EEF1E6";
  ctx.font = `600 ${h * 0.14}px "Barlow", sans-serif`;
  ctx.fillText("3 + 4 = 7", w * 0.08, h * 0.32);
  ctx.fillText("9 - 2 = 7", w * 0.08, h * 0.56);
  ctx.strokeStyle = "#EEF1E6";
  ctx.lineWidth = h * 0.012;
  ctx.beginPath();
  ctx.moveTo(w * 0.62, h * 0.74);
  ctx.lineTo(w * 0.62, h * 0.5);
  ctx.lineTo(w * 0.7, h * 0.34);
  ctx.lineTo(w * 0.78, h * 0.5);
  ctx.lineTo(w * 0.78, h * 0.74);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w * 0.86, h * 0.26, h * 0.08, 0, Math.PI * 2);
  ctx.stroke();
};

const paintNotice: Painter = (ctx, w, h) => {
  ctx.fillStyle = "#EDE4CC";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#4A5B86";
  ctx.lineWidth = 4;
  for (let y = h * 0.16; y < h * 0.9; y += h * 0.09) {
    ctx.beginPath();
    ctx.moveTo(w * 0.12, y);
    ctx.lineTo(w * (0.5 + 0.38 * Math.abs(Math.sin(y))), y);
    ctx.stroke();
  }
};

const DESK_ROWS: readonly (readonly [number, number])[] = [
  [-2.5, 1.35],
  [-1.0, 1.35],
  [1.35, 1.35],
  [2.75, 1.35],
  [-2.5, 2.75],
  [-1.0, 2.75],
  [1.35, 2.75],
  [2.75, 2.75],
];

/** The things on the front desk: a book, a tin and a small bell. */
const onTheDesk = (k: Kit, top: number) => {
  k.box("paper", [-0.45, top + 0.02, -0.1], [0.3, 0.035, 0.22], "#E6DCC2", { rot: [0, 0.2, 0], line: LINE.seam });
  k.box("paper", [-0.45, top + 0.045, -0.1], [0.26, 0.012, 0.19], "#3F5C82", { rot: [0, 0.14, 0], line: LINE.none });
  k.box("metal", [-0.35, top + 0.04, 0.12], [0.2, 0.08, 0.12], "#B9BCC4");
  k.cyl("metal", [-0.05, top + 0.06, -0.2], 0.025, 0.07, 0.11, "#C7A350", { seg: 14 });
  k.cyl("wood", [-0.05, top + 0.155, -0.2], 0.018, 0.018, 0.11, "#5C3D24", { seg: 8 });
};

const backWall = (k: Kit, p: Readonly<Record<string, string>>, room: RoomDef) => {
  const z = room.back;
  // Blackboard with its frame and chalk tray.
  k.box("decal1", [-1.1, 1.72, z + 0.03], [3.2, 1.2, 0.012], "#FFFFFF", { tile: true, line: LINE.none });
  k.box("wood", [-1.1, 2.37, z + 0.04], [3.4, 0.1, 0.05], p.woodDark);
  k.box("wood", [-1.1, 1.07, z + 0.04], [3.4, 0.1, 0.05], p.woodDark);
  k.box("wood", [-2.75, 1.72, z + 0.04], [0.1, 1.4, 0.05], p.woodDark);
  k.box("wood", [0.55, 1.72, z + 0.04], [0.1, 1.4, 0.05], p.woodDark);
  k.box("wood", [-1.1, 1.05, z + 0.11], [3.2, 0.03, 0.13], p.wood);
  k.box("paper", [-0.5, 1.085, z + 0.11], [0.09, 0.02, 0.02], "#F2F2E6", { line: LINE.none });
  k.box("plastic", [-1.5, 1.09, z + 0.11], [0.16, 0.05, 0.07], "#4A4A55");
  // Clock and two framed pictures above the board.
  k.cyl("plastic", [-1.1, 2.92, z + 0.05], 0.2, 0.2, 0.05, "#2F2B33", { rot: [Math.PI / 2, 0, 0], seg: 28 });
  k.cyl("paper", [-1.1, 2.92, z + 0.08], 0.17, 0.17, 0.012, "#F1EEE2", { rot: [Math.PI / 2, 0, 0], seg: 28, line: LINE.none });
  k.box("metal", [-1.1, 3.0, z + 0.09], [0.012, 0.15, 0.006], "#23222B", { line: LINE.none });
  k.box("metal", [-1.04, 2.92, z + 0.09], [0.12, 0.012, 0.006], "#23222B", { line: LINE.none });
  for (const x of [-2.15, -0.05]) {
    k.box("wood", [x, 2.88, z + 0.03], [0.5, 0.64, 0.03], p.woodDark);
    k.box("decal2", [x, 2.88, z + 0.05], [0.4, 0.54, 0.01], "#FFFFFF", { tile: true, line: LINE.none });
  }
  // Notice board by the door.
  k.box("wood", [2.95, 1.75, z + 0.03], [0.76, 1.0, 0.04], p.woodDark);
  k.box("plaster", [2.95, 1.75, z + 0.05], [0.66, 0.9, 0.01], "#A78A63", { line: LINE.none });
  k.box("decal3", [2.82, 1.82, z + 0.06], [0.26, 0.36, 0.006], "#FFFFFF", { tile: true, line: LINE.none, rot: [0, 0, 0.05] });
  k.box("paper", [3.1, 1.6, z + 0.06], [0.24, 0.32, 0.006], "#EDE4CC", { line: LINE.none, rot: [0, 0, -0.06] });
  // Corner cupboard with exercise books and a globe.
  const cx = -3.05;
  k.box("wood", [cx, 0.8, z + 0.3], [0.6, 1.6, 0.5], p.wood, { tex: 1 });
  k.box("wood", [cx, 1.61, z + 0.3], [0.68, 0.04, 0.56], p.woodDark);
  for (let i = 0; i < 5; i++) k.box("paper", [cx + 0.02, 1.65 + i * 0.03, z + 0.3], [0.34, 0.028, 0.24], i % 2 ? "#D8CFB6" : "#8FA3B5", { rot: [0, i * 0.11, 0], line: LINE.seam });
  k.geo("glaze", new THREE.SphereGeometry(0.13, 16, 12), [cx + 0.15, 2.03, z + 0.42], "#5F8FB0");
};

/** Two fluorescent fittings on the ceiling. Dead here: daylight and a torch only catch them as objects. */
const tubes = (k: Kit, room: RoomDef) => {
  for (const [x, z] of [
    [-1.3, 0.7],
    [1.4, 0.7],
  ] as const) {
    const y = room.ceiling - 0.28;
    k.box("metal", [x, y + 0.03, z], [0.16, 0.05, 1.3], "#C9CAC4");
    k.cyl("glass", [x, y - 0.025, z], 0.03, 0.03, 1.2, "#E8EDE4", { rot: [Math.PI / 2, 0, 0], seg: 8, line: LINE.seam });
    for (const s of [-0.5, 0.5]) k.box("metal", [x, y + 0.14, z + s], [0.012, 0.22, 0.012], "#6F6F77", { line: LINE.none });
  }
};

const rightWall = (k: Kit, p: Readonly<Record<string, string>>, room: RoomDef) => {
  const x = room.x;
  k.box("wood", [x - 0.14, 1.65, 0.1], [0.26, 0.04, 1.3], p.woodDark);
  for (let i = 0; i < 7; i++) k.box("paper", [x - 0.14, 1.8, -0.4 + i * 0.13], [0.2, 0.26 + (i % 3) * 0.04, 0.09], i % 2 ? "#B5784A" : "#6D8FA3", { line: LINE.seam });
};

const TOP = 0.82;

const build = (k: Kit, p: Readonly<Record<string, string>>) => {
  shellWalls(k, ROOM, p, OPENINGS);
  skyCard(k, [-6.4, 2.4, 1], [0.05, 8, 16]);
  floor(k, ROOM, p, { tile: 0.5 });
  ceiling(k, ROOM, p, { beams: [-1.2, 1.1, 3.4] });
  dado(k, ROOM, p, OPENINGS);
  opening(k, ROOM, WINDOW_A, p.woodWarm, p);
  opening(k, ROOM, WINDOW_B, p.woodWarm, p);
  doorway(k, ROOM, DOORWAY, p.woodDark, p);
  yard(k, ROOM, "back", { centre: 1.2 });
  backWall(k, p, ROOM);
  rightWall(k, p, ROOM);
  drawerDesk(k, p, { top: TOP });
  onTheDesk(k, TOP);
  for (const [x, z] of DESK_ROWS) schoolDesk(k, p, x, z);
  // A spare table by the right wall, with nothing on it.
  bareTable(k, p, { at: [2.6, 0.55], halfX: 0.5, halfZ: 0.4, top: 0.76 });
  tubes(k, ROOM);
};

export const CLASSROOM: SetDef = {
  id: "classroom",
  room: ROOM,
  openings: OPENINGS,
  // The sun's side: the left windows, and a little from behind so it also reaches the yard.
  skyFrom: [-0.92, 0, -0.14],
  practicals: [],
  /** Head centres of people standing, y 1.55. Nobody is here unless a shot's blocking puts them here. */
  seats: {
    byBoard: [-1.5, 1.55, -0.6],
    byDoor: [2.5, 1.55, -0.15],
    aisle: [0.45, 1.55, 1.57],
  },
  marks: {
    door: [1.75, 1.3, -2.2],
    board: [-1.1, 1.7, -2.2],
    window: [-3.4, 1.9, -0.95],
    desk: [0, 0.85, 0],
  },
  table: { halfX: 0.8, halfZ: 0.4, top: TOP, reach: 0.5, handSpread: 0.24, bowlShare: 0.56 },
  palette: PALETTE,
  build,
  bounceAt: [-1, 1.5, 0.6],
  paint: { floor: (ctx, w) => paintFloorTerrazzo(ctx, w), decal1: paintBoard, decal3: paintNotice },
  decalSize: { decal1: [640, 240] },
  matOpts: {
    floor: { quiet: { near: 2.2, far: 5, amount: 0.7, base: 0.3, away: 0.3, mean: "#B8B0A0" } },
  },
  contacts: [
    ...DESK_ROWS.map(([x, z]) => ({ p: [x, 0.012, z + 0.2] as V3, s: [1.3, 1.25] as const })),
    { p: [0, 0.012, 0], s: [1.8, 1.1] },
    { p: [-3.05, 0.012, -1.9], s: [0.8, 0.7] },
    { p: [2.6, 0.012, 0.55], s: [1.2, 1] },
  ],
};
