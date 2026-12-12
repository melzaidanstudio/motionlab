import type { Kit } from "../world/rich/kit";
import { LINE } from "../world/rich/kit";
import {
  blockWall,
  cable,
  fallenLeaves,
  farHouse,
  groundPlane,
  horizonRing,
  houseFront,
  leafyTree,
  pebbles,
  plankBridge,
  poleWires,
  roadDrain,
  roadStrip,
  utilityPole,
  weeds,
} from "../world/rich/parts";
import type { SetDef, V3 } from "../world/rich/set";

/**
 * Example exterior: a village street. room is null, so there are no walls, the whole set
 * stands under the sky, and the sun throws real shadows from everything in it.
 *
 * The road runs along z through the world origin, away from the lens. It has a low wall on
 * each side, house fronts behind the walls, a power pole with its wires, a tree, and hazy
 * hills and trees all round the edge of the world, so any heading has something on its
 * horizon. The local touches are the clay roof tiles, the open blockwork in the wall and
 * the planks laid over the drain.
 *
 *   DAY:   PRESET.EXTERIOR_DAY
 *   NIGHT: { ...PRESET.EXTERIOR_NIGHT, pointAt: STREET.marks.lampLight, lit: { lamp: 1 } }
 */

/** Half the width of the road. */
const ROAD = 2.02;
/** The middle of each drain, and the low walls behind them. */
const DRAIN = 2.3;
const WALL = 3.05;

const POLE_NEAR: readonly [number, number] = [2.55, 10.5];
const POLE_MID: readonly [number, number] = [2.55, -6.5];
const POLE_FAR: readonly [number, number] = [2.55, -23];

/** The lamp on the middle pole, and where its light really comes from at night. */
const LAMP: V3 = [1.35, 5.15, -6.5];
const LAMP_LIGHT: V3 = [1.3, 5.08, -6.5];

const PALETTE = {
  ground: "#BE9A66",
  road: "#C9AE80",
  concrete: "#9C978A",
  wallCream: "#E8D49A",
  wallGreen: "#8FC6A0",
  wallPink: "#E79E85",
  wallBlue: "#7FBBCB",
  wallWhite: "#EFD89C",
  fence: "#CFC4A8",
  trimBrown: "#5D4230",
  trimTeal: "#3F6E68",
  doorTeal: "#4C7D74",
  doorRed: "#9C4A3C",
  doorBlue: "#46688A",
  roof: "#B65A3C",
  roofDark: "#955040",
  roofOld: "#A8604A",
};

const build = (k: Kit, p: Readonly<Record<string, string>>) => {
  groundPlane(k, { centre: [0, -20], size: 170, colour: p.ground });
  roadStrip(k, { x0: -ROAD, x1: ROAD, z0: -48, z1: 26 }, p.road);
  // A worn band of repairs down the road, and the verge on either side.
  for (const [x, z, w, l, c] of [
    [-0.75, 1.5, 0.9, 2.2, "#B69A6E"],
    [0.9, -7.5, 1.2, 3.2, "#B59A6E"],
    [-0.3, -15, 1.6, 2.4, "#B89C70"],
  ] as const) {
    k.box("road", [x, 0.002, z], [w, 0.004, l], c, { line: LINE.seam, noWear: true });
  }
  for (const side of [-1, 1] as const) {
    roadDrain(k, { x: side * DRAIN, z0: -48, z1: 26, width: 0.42, concrete: p.concrete, bed: "#454038" });
    const edge = { x0: side > 0 ? ROAD : -WALL, x1: side > 0 ? WALL : -ROAD };
    weeds(k, { ...edge, z0: -32, z1: 20 }, 150, side > 0 ? 7 : 13);
    pebbles(k, { ...edge, z0: -32, z1: 20 }, 70, side > 0 ? 21 : 27);
  }
  // Stones and leaves on the road, thin, because the caption sits here.
  pebbles(k, { x0: -ROAD, x1: ROAD, z0: -30, z1: 16 }, 90, 33, ["#7E7C7E", "#979490", "#5F5E60"]);
  fallenLeaves(k, { x0: -ROAD - 1, x1: ROAD * 0.4, z0: -11, z1: -1 }, 26, 35, ["#94804E", "#7C8050", "#A08A56", "#7E6442"]);
  // Expansion joints across the concrete.
  for (let z = 14; z > -44; z -= 3.3) k.box("road", [0, 0.002, z], [ROAD * 2, 0.004, 0.035], "#7A6A4E", { line: LINE.none, noWear: true });

  // Left of the road, near to far.
  blockWall(k, { x: -WALL, z0: -8, z1: 14, colour: p.fence, roster: [1, 2, 6, 7], gaps: [[-3.8, -2.2]] });
  plankBridge(k, { x: -DRAIN, z: -3, colour: "#7E5F3E" });
  houseFront(k, { side: -1, x: -6.2, z0: 3.5, z1: 12, wall: p.wallCream, trim: p.trimBrown, door: p.doorRed, roof: p.roof, windows: [0.2, 0.8], porch: true });
  houseFront(k, { side: -1, x: -6.2, z0: -9, z1: -0.8, wall: p.wallGreen, trim: p.trimTeal, door: p.doorTeal, roof: p.roofOld, porch: true });
  houseFront(k, { side: -1, x: -3.5, z0: -18, z1: -9.8, ridge: "along", wall: p.wallBlue, trim: p.trimBrown, door: p.doorRed, roof: p.roofDark, windows: [0.15, 0.4, 0.85], doorAt: 0.62, wallH: 3.4 });
  houseFront(k, { side: -1, x: -3.5, z0: -27, z1: -18.8, wall: p.wallPink, trim: p.trimBrown, door: p.doorTeal, roof: p.roof, ridge: "across" });
  houseFront(k, { side: -1, x: -3.5, z0: -36, z1: -27.8, wall: p.wallCream, trim: p.trimTeal, door: p.doorRed, roof: p.roofOld });

  // Right of the road, near to far.
  blockWall(k, { x: WALL, z0: -4, z1: 14, colour: p.fence, roster: [3, 4] });
  houseFront(k, { side: 1, x: 6.2, z0: 4, z1: 13, wall: p.wallBlue, trim: p.trimTeal, door: p.doorRed, roof: p.roofDark, windows: [0.2, 0.8], porch: true });
  houseFront(k, { side: 1, x: 3.7, z0: -12.5, z1: -4.6, wall: p.wallPink, trim: p.trimBrown, door: p.doorTeal, roof: p.roof, ridge: "across", windows: [0.2, 0.8] });
  houseFront(k, { side: 1, x: 3.7, z0: -21.5, z1: -13.2, wall: p.wallCream, trim: p.trimTeal, door: p.doorRed, roof: p.roofOld, windows: [0.15, 0.72], doorAt: 0.42, wallH: 3.4 });
  houseFront(k, { side: 1, x: 3.7, z0: -30, z1: -22.2, wall: p.wallGreen, trim: p.trimBrown, door: p.doorBlue, roof: p.roofDark, ridge: "across" });
  houseFront(k, { side: 1, x: 3.7, z0: -39, z1: -30.8, wall: p.wallWhite, trim: p.trimTeal, door: p.doorTeal, roof: p.roof });

  // A street corner and a row closing the far end of the road.
  for (const [x, z, w, t] of [
    [-9, -43, 8, 0],
    [0, -46, 11, 0],
    [10, -44, 9, 0],
    [-17, -36, 7, 0.2],
    [18, -37, 7, -0.2],
  ] as const) {
    farHouse(k, [x, z], { width: w, depth: 7, wallH: 3.2, wall: x > 0 ? p.wallCream : p.wallWhite, roof: p.roofDark, turn: t });
  }

  // Trees: one big one by the left wall, and a smaller one past it.
  leafyTree(k, [-4.5, -6], { height: 4.6, spread: 2.7, seed: 5, detail: 2 });
  leafyTree(k, [5, -2.8], { height: 3.9, spread: 2, seed: 17, detail: 2 });
  leafyTree(k, [-6.5, -22], { height: 5.2, spread: 3.2, seed: 29 });

  // The power line along the right of the road, with service wires over to the houses.
  utilityPole(k, POLE_NEAR);
  utilityPole(k, POLE_MID);
  utilityPole(k, POLE_FAR);
  const near = poleWires(POLE_NEAR);
  const mid = poleWires(POLE_MID);
  const far = poleWires(POLE_FAR);
  near.forEach((point, i) => cable(k, point, mid[i], 0.7 + i * 0.03));
  mid.forEach((point, i) => cable(k, point, far[i], 0.6 + i * 0.03));
  cable(k, mid[1], [-3.5, 3.5, -8], 0.5);
  cable(k, mid[0], [-3.5, 3.45, -3.5], 0.42);
  cable(k, mid[2], [3.7, 3.55, -7], 0.24);
  cable(k, far[1], [-3.5, 3.5, -20], 0.5);
  // The arm that holds the lamp on the middle pole.
  k.box("metal", [POLE_MID[0] - 0.6, 5.3, POLE_MID[1]], [1.2, 0.05, 0.05], "#3A3638", { line: LINE.ridge });
  k.cyl("metal", [LAMP[0], 5.26, LAMP[2]], 0.17, 0.2, 0.09, "#4A4A48", { seg: 14, line: LINE.seam });

  // Past the row: hills and trees round the edge of the world. None in the road's corridor.
  horizonRing(k, { seed: 3, clear: (x, z) => Math.abs(x) < 6 && z > -40 });
};

export const STREET: SetDef = {
  id: "street",
  room: null,
  openings: [],
  // The sun stands ahead of the lens and to the left, when it looks down the road to -z, so shadows fall back toward it.
  skyFrom: [-0.62, 0, -0.78],
  practicals: [{ id: "lamp", kind: "bulb", at: [LAMP[0], 5.12, LAMP[2]], onColor: "#FFD9A0", offColor: "#55524E", glowPx: 150 }],
  seats: {
    road: [0.72, 1.55, 3.6],
    roadStart: [-0.62, 1.55, 1.7],
    roadFar: [-0.7, 1.55, -1.2],
    gate: [-1.5, 1.55, -3],
  },
  marks: {
    far: [0, 1.6, -30],
    tree: [-4.5, 4.4, -6],
    gate: [-3.05, 1.2, -3],
    pole: [POLE_MID[0], 3.6, POLE_MID[1]],
    lamp: LAMP,
    lampLight: LAMP_LIGHT,
    sky: [1.5, 6, -10],
    lens: [1.4, 1.45, 9.2],
  },
  table: null,
  palette: PALETTE,
  build,
  bounceAt: [0, 1.6, 0],
  matOpts: {
    plaster: { grime: 0.42, grimeHigh: 0, mottle: 0.45 },
    wood: { grime: 0.3, grimeHigh: 0 },
    glaze: { grimeHigh: 0 },
    metal: { grimeHigh: 0 },
  },
  contacts: [],
};
