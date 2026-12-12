import * as THREE from "three";
import type { Pose } from "../camera";
import { atScreen } from "../camera";
import { Kit, LINE } from "./kit";
import { alongAxis, Opening, RoomDef, V3, Wall } from "./set";

/**
 * Real parts for building a set: every plank, tile, bar and slat. A set's `build` calls
 * the ones it wants. Each builder takes a room and a palette where it needs them, and
 * every placement is an option whose default suits a room about 8 wide around a table
 * at the world origin. A new room passes its own numbers instead of editing these.
 */

export type Palette = Readonly<Record<string, string>>;

const rand = (seed: number) => {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

/** A colour at this share of its own display value: 0.6 is a seam at 60% of the board's luma. */
export const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s: number) =>
    Math.min(255, Math.round(((n >> s) & 255) * f))
      .toString(16)
      .padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};

const WALL = { tex: 0.4, noWear: true, line: LINE.seam } as const;

const zcOf = (room: RoomDef) => (room.back + room.front) / 2;
const xcOf = (room: RoomDef) => (room.left + room.x) / 2;
/** The floor and ceiling grids start here, so a room's tiles stay centred on the table. */
const halfOf = (room: RoomDef) => Math.max(room.x, -room.left);

/**
 * A wall's own coordinates: `a` along it, `y` up, `n` into the room from its surface.
 * A part written in these numbers lands right on any wall.
 */
const wallFrame = (room: RoomDef, wall: Wall) => {
  const onZ = alongAxis(wall) === "z";
  const at = (a: number, y: number, n: number): V3 => {
    if (wall === "left") return [room.left + n, y, a];
    if (wall === "right") return [room.x - n, y, a];
    if (wall === "back") return [a, y, room.back + n];
    return [a, y, room.front - n];
  };
  const size = (sa: number, sy: number, sn: number): V3 => (onZ ? [sn, sy, sa] : [sa, sy, sn]);
  const rod: V3 = onZ ? [Math.PI / 2, 0, 0] : [0, 0, Math.PI / 2];
  return { at, size, rod };
};

/** The four walls, with holes wherever the set has openings. */
export const shellWalls = (k: Kit, room: RoomDef, palette: Palette, openings: readonly Opening[]) => {
  const t = room.wall;
  const C = room.ceiling;
  const colour = palette.wall;
  (["back", "front", "left", "right"] as const).forEach((wall) => {
    const onZ = alongAxis(wall) === "z";
    const from = onZ ? room.back : room.left - t;
    const to = onZ ? room.front : room.x + t;
    const id = k.newId();
    const f = wallFrame(room, wall);
    const box = (a: number, y: number, sa: number, sy: number) => k.box("plaster", f.at(a, y, -t / 2), f.size(sa, sy, t), colour, { id, ...WALL });
    const holes = openings.filter((o) => o.wall === wall).sort((a, b) => a.a0 - b.a0);
    let cursor = from;
    const solid = (a0: number, a1: number) => {
      if (a1 > a0) box((a0 + a1) / 2, C / 2, a1 - a0, C + 0.3);
    };
    for (const h of holes) {
      solid(cursor, h.a0);
      const am = (h.a0 + h.a1) / 2;
      const w = h.a1 - h.a0;
      box(am, h.y0 / 2, w, h.y0);
      box(am, (h.y1 + C + 0.3) / 2, w, C + 0.3 - h.y1);
      cursor = h.a1;
    }
    solid(cursor, to);
  });
};

/** What is seen beyond the bars. The rig tints and brightens it. */
export const skyCard = (k: Kit, at: V3, size: V3) => {
  k.box("sky", at, size, "#FFFFFF", { tile: true, line: LINE.none });
};

export const floor = (k: Kit, room: RoomDef, palette: Palette, opts: { readonly tile?: number } = {}) => {
  const s = opts.tile ?? 0.42;
  const r = rand(11);
  const half = halfOf(room);
  for (let ix = 0; ix * s < half * 2; ix++) {
    for (let iz = 0; iz * s < room.front - room.back; iz++) {
      const x = -half + s / 2 + ix * s;
      const z = room.back + s / 2 + iz * s;
      const y = -0.018 - r() * 0.003;
      const colour = r() > 0.16 ? palette.floorA : palette.floorB;
      const turn = Math.floor(r() * 4);
      if (x < room.left - s || x > room.x + s) continue;
      k.box("floor", [x, y, z], [s - 0.002, 0.036, s - 0.002], colour, { tile: true, turn, line: LINE.seam });
    }
  }
  // Slab under the tiles, so the tile gaps show dark.
  k.box("plaster", [xcOf(room), -0.05, zcOf(room)], [room.x - room.left + 0.8, 0.02, room.front - room.back + 0.5], palette.slab, { line: LINE.none, noWear: true });
};

/** Ceiling boards and the beams that carry them. */
export const ceiling = (k: Kit, room: RoomDef, palette: Palette, opts: { readonly beams?: readonly number[] } = {}) => {
  const C = room.ceiling;
  const boardWidth = 0.24;
  const board = palette.ceiling;
  const r = rand(23);
  const boardsId = k.newId();
  const length = room.front - room.back + 0.2;
  const half = halfOf(room);
  const zc = zcOf(room);
  for (let i = 0; i * boardWidth < half * 2 + 0.2; i++) {
    // Boards butt up with no gap. The seam is a real value step: a strip at 60% of the board's luma.
    const tone = 0.82 + r() * 0.36;
    const x = -half - 0.1 + boardWidth / 2 + i * boardWidth;
    if (x < room.left - room.wall - boardWidth || x > room.x + room.wall + boardWidth) continue;
    k.box("wood", [x, C + 0.02, zc], [boardWidth, 0.04, length], shade(board, tone), { tex: 0.5, id: boardsId, line: LINE.seam });
    k.box("wood", [x + boardWidth / 2, C - 0.0008, zc], [0.012, 0.0016, length], shade(board, tone * 0.6), { tex: 0.5, id: boardsId, line: LINE.seam, noWear: true });
    if (i % 3 === 1) {
      // A cover batten on every third seam: the room's one big rhythm up there.
      k.box("wood", [x + boardWidth / 2, C - 0.012, zc], [0.05, 0.024, length], palette.batten, { tex: 1.2, line: LINE.ridge });
    }
  }
  const xc = xcOf(room);
  const span = room.x - room.left + 0.3;
  (opts.beams ?? [-3.4, -1.2, 1.0, 3.2, 5.3]).forEach((z) => {
    const beam = k.newId();
    k.box("wood", [xc, C - 0.1, z], [span, 0.18, 0.22], palette.beam, { tex: 0.8, id: beam });
    // Two worn strips on the underside, inset so the ridge line does not bury them.
    for (const side of [-1, 1]) {
      k.box("wood", [xc, C - 0.191, z + side * 0.06], [span, 0.002, 0.032], palette.beamWorn, { tex: 1.2, id: beam, noWear: true });
    }
  });
  // Roof sheet over the boards, so no sky comes in from above.
  k.box("plaster", [xc, C + 0.18, zc], [room.x - room.left + 2 * room.wall + 0.3, 0.05, room.front - room.back + 1], palette.roof, { line: LINE.none, noWear: true });
};

/** Glazed wall tile, one box each. */
const tiled = (k: Kit, palette: Palette, from: number, to: number, height: number, tileOnAxis: (u: number, v: number) => V3, size: (ts: number) => V3, skip?: (u: number) => boolean) => {
  const ts = 0.2;
  const r = rand(from + to + height);
  for (let u = from; u < to; u += ts) {
    if (skip?.(u + ts / 2)) continue;
    for (let v = 0; v < height; v += ts) {
      const tint = r() < 0.08 ? palette.tileA : r() < 0.2 ? palette.tileB : palette.tile;
      k.box("glaze", tileOnAxis(u + ts / 2, v + ts / 2), size(ts), tint, { tex: 1, line: LINE.seam, tile: true });
    }
  }
};

export type WainscotOpts = {
  readonly height?: number;
  /** A stretch of the back wall with no tile, for a door. */
  readonly backGap?: readonly [number, number];
  /** Stretches of the right wall that carry the dark band. */
  readonly rightBands?: readonly (readonly [number, number])[];
  /** The opening that breaks the left wall's rail. */
  readonly railBreak?: Opening;
};

/** Glazed tile on the back and right walls, vertical boards and a rail on the left, skirting. */
export const wainscot = (k: Kit, room: RoomDef, palette: Palette, openings: readonly Opening[], opts: WainscotOpts = {}) => {
  const H = opts.height ?? 1.2;
  const gap = opts.backGap ?? [1.8, 3.3];
  tiled(k, palette, room.left, room.x, H, (u, v) => [u, v, room.back + 0.018], (ts) => [ts - 0.006, ts - 0.006, 0.03], (x) => x > gap[0] && x < gap[1]);
  k.box("glaze", [(room.left + gap[0]) / 2, H + 0.03, room.back + 0.022], [gap[0] - room.left, 0.06, 0.04], palette.band);
  tiled(k, palette, room.back, room.front, H, (u, v) => [room.x - 0.018, v, u], (ts) => [0.03, ts - 0.006, ts - 0.006]);
  for (const [a, b] of opts.rightBands ?? [
    [room.back, -2.5],
    [-0.9, room.front],
  ]) {
    k.box("glaze", [room.x - 0.022, H + 0.03, (a + b) / 2], [0.04, 0.06, b - a], palette.band);
  }
  // Left wall: vertical boards, rail on top, all the way along.
  const boardW = 0.13;
  const r = rand(5);
  const left = openings.filter((o) => o.wall === "left");
  for (let z = room.back; z < room.front; z += boardW) {
    const cover = left.find((h) => z + boardW / 2 > h.a0 - 0.03 && z + boardW / 2 < h.a1 + 0.03 && h.y0 < 1.3);
    const boardTop = cover ? cover.y0 - 0.04 : 1.2;
    k.box("wood", [room.left + 0.025, boardTop / 2, z + boardW / 2], [0.05, boardTop, boardW - 0.008], r() > 0.25 ? palette.woodWarm : palette.wood, { tex: 1.1, line: LINE.seam });
  }
  const brk = opts.railBreak;
  if (brk) {
    k.box("wood", [room.left + 0.06, 1.26, (room.back + brk.a0) / 2], [0.08, 0.1, brk.a0 - room.back], palette.woodDark, { tex: 0.8 });
    k.box("wood", [room.left + 0.06, 1.26, (brk.a1 + room.front) / 2], [0.08, 0.1, room.front - brk.a1], palette.woodDark, { tex: 0.8 });
  } else {
    k.box("wood", [room.left + 0.06, 1.26, zcOf(room)], [0.08, 0.1, room.front - room.back], palette.woodDark, { tex: 0.8 });
  }
  // Skirting.
  k.box("wood", [xcOf(room), 0.08, room.back + 0.05], [room.x - room.left, 0.16, 0.05], palette.woodDark);
  k.box("wood", [room.x - 0.04, 0.08, zcOf(room)], [0.05, 0.16, room.front - room.back], palette.woodDark);
};

/** A window or vent on any wall: real frame, bars, curtains and a sill. */
export const opening = (k: Kit, room: RoomDef, o: Opening, trim: string, palette: Palette) => {
  const { y0, y1, a0, a1, bars, barWidth, rails, railWidth, curtainNear, curtainFar, curtainLow } = o;
  const f = wallFrame(room, o.wall);
  const yMid = (y0 + y1) / 2;
  const aMid = (a0 + a1) / 2;
  const h = y1 - y0;
  const w = a1 - a0;
  const n = 0.03;
  const rodColour = palette.rod;
  const curtainColour = palette.curtain;
  // Trim.
  k.box("wood", f.at(aMid, y1 + 0.08, n), f.size(w + 0.34, 0.16, 0.08), trim);
  k.box("wood", f.at(aMid, y0 - 0.06, n), f.size(w + 0.44, 0.08, 0.12), trim);
  k.box("wood", f.at(a0 - 0.08, yMid, n), f.size(0.16, h + 0.32, 0.08), trim);
  k.box("wood", f.at(a1 + 0.08, yMid, n), f.size(0.16, h + 0.32, 0.08), trim);
  // Sill with a chipped apron.
  k.box("wood", f.at(aMid, y0 - 0.13, n + 0.06), f.size(w + 0.5, 0.05, 0.2), palette.woodDark);
  // Reveal inside the wall thickness.
  k.box("wood", f.at(aMid, y1 - 0.01, -0.1), f.size(w, 0.02, 0.22), palette.wood, { line: LINE.seam });
  k.box("wood", f.at(aMid, y0 + 0.01, -0.1), f.size(w, 0.02, 0.22), palette.wood, { line: LINE.seam });
  k.box("wood", f.at(a0 + 0.01, yMid, -0.1), f.size(0.02, h, 0.22), palette.wood, { line: LINE.seam });
  k.box("wood", f.at(a1 - 0.01, yMid, -0.1), f.size(0.02, h, 0.22), palette.wood, { line: LINE.seam });
  // Iron bars and rails. Thin and dark already: an ink line would only fatten them.
  for (const b of bars) k.cyl("metal", f.at(a0 + b * w, yMid, -0.06), barWidth / 2, barWidth / 2, h, palette.iron, { seg: 8, line: LINE.none });
  for (const r of rails) k.box("metal", f.at(aMid, y0 + r * h, -0.06), f.size(w, railWidth, railWidth * 0.8), palette.iron, { line: LINE.none });
  // A shutter frame rail outside, so the top sits dark.
  k.box("wood", f.at(aMid, yMid, -0.21), f.size(w * 0.98, h * 0.04, 0.02), palette.woodDark, { line: LINE.seam });
  // Rod and rings.
  k.cyl("metal", f.at(aMid, y1 + 0.17, n + 0.05), 0.016, 0.016, w + 0.5, rodColour, { rot: f.rod, seg: 6, line: LINE.none });
  if (curtainFar > 0) {
    // Curtains, pleat by pleat, in the same shape the light sees.
    const pleats = 7;
    [
      { start: a0, dir: 1 },
      { start: a1, dir: -1 },
    ].forEach(({ start, dir }) => {
      // Two extra pleats hang past the hole, so an oblique camera never finds sky around them.
      for (let i = -2; i < pleats; i++) {
        const u = ((i + 0.5) / pleats) * curtainFar;
        const vTop = u < curtainNear ? 1 : (curtainFar - u) / (curtainFar - curtainNear);
        const top = y0 + h * Math.min(1.04, vTop) + 0.05;
        const low = y0;
        const width = (curtainFar * w) / pleats + 0.01;
        k.box("curtain", f.at(start + dir * u * w, (top + low) / 2, n + 0.13 + 0.02 * (((i % 2) + 2) % 2)), f.size(width, top - low, 0.03), curtainColour, { tex: 1.2, line: LINE.seam, noWear: true });
      }
    });
    // Valance: short pleats across the top.
    for (let i = 0; i < 26; i++) {
      const a = a0 - 0.15 + (i + 0.5) * ((w + 0.3) / 26);
      k.box("curtain", f.at(a, y1 + 0.02, n + 0.16 + 0.02 * (i % 2)), f.size((w + 0.3) / 26 + 0.01, 0.25, 0.03), curtainColour, { tex: 1.2, line: LINE.seam, noWear: true });
    }
  }
  if (curtainLow > 0) {
    // Half curtain across the lower sash, the same shape the sky's gobo uses.
    const pleats = 22;
    const top = y0 + h * curtainLow;
    const pleat = w / pleats;
    for (let i = 0; i < pleats; i++) {
      k.box("curtain", f.at(a0 + (i + 0.5) * pleat, (y0 - 0.05 + top) / 2, 0.12 + (i % 2 ? 0.01 : -0.01)), f.size(pleat + 0.01, top - y0 + 0.05, 0.03), curtainColour, { tex: 1.2, line: LINE.seam, noWear: true });
    }
    k.cyl("metal", f.at(aMid, top + 0.01, 0.1), 0.012, 0.012, w, rodColour, { rot: f.rod, seg: 6, line: LINE.none });
  }
};

/** Planks nailed up behind a barred opening, so no sky passes and the hole reads dark. */
export const boards = (k: Kit, room: RoomDef, o: Opening, palette: Palette) => {
  const f = wallFrame(room, o.wall);
  const h = o.y1 - o.y0;
  const w = o.a1 - o.a0;
  const count = Math.max(3, Math.round(h / 0.15));
  const pitch = h / count;
  const r = rand(o.a0 * 17 + 5);
  for (let i = 0; i < count; i++) {
    k.box("wood", f.at((o.a0 + o.a1) / 2, o.y0 + (i + 0.5) * pitch, -0.15), f.size(w + 0.12, pitch + 0.01, 0.03), shade(palette.plank, 0.8 + r() * 0.3), { tex: 1.1, line: LINE.seam });
  }
};

/** A panelled door on the back wall. */
export const door = (k: Kit, room: RoomDef, palette: Palette, opts: { readonly x0?: number; readonly x1?: number; readonly top?: number } = {}) => {
  const z = room.back + 0.02;
  const x0 = opts.x0 ?? 1.95;
  const x1 = opts.x1 ?? 3.15;
  const xMid = (x0 + x1) / 2;
  const top = opts.top ?? 2.25;
  const { wood, woodDark, woodWarm } = palette;
  k.box("wood", [x0 - 0.09, top / 2, z + 0.03], [0.17, top + 0.14, 0.05], woodWarm);
  k.box("wood", [x1 + 0.09, top / 2, z + 0.03], [0.17, top + 0.14, 0.05], woodWarm);
  k.box("wood", [xMid, top + 0.09, z + 0.03], [x1 - x0 + 0.36, 0.17, 0.05], woodWarm);
  const id = k.newId();
  k.box("wood", [xMid, top / 2, z], [x1 - x0, top, 0.05], wood, { id, line: LINE.seam });
  const stileW = 0.12;
  for (const x of [x0 + stileW / 2, x1 - stileW / 2, xMid]) k.box("wood", [x, top / 2, z + 0.035], [stileW, top, 0.03], woodDark, { line: LINE.seam });
  for (const y of [0.06, 0.9, 1.5, top - 0.06]) k.box("wood", [xMid, y, z + 0.035], [x1 - x0, 0.12, 0.03], woodDark, { line: LINE.seam });
  for (const [y, h] of [
    [0.48, 0.6],
    [1.2, 0.4],
    [1.85, 0.55],
  ]) {
    for (const x of [xMid - 0.31, xMid + 0.31]) k.box("wood", [x, y, z + 0.022], [0.46, h, 0.012], woodWarm, { line: LINE.seam });
  }
  k.geo("metal", new THREE.SphereGeometry(0.035, 10, 8), [x1 - 0.1, 1.05, z + 0.075], "#D5B05A");
  k.box("metal", [x1 - 0.1, 1.05, z + 0.04], [0.06, 0.16, 0.04], "#8F7A3A");
};

const placed = (k: Kit, gx: number, gy: number, gz: number) => ({
  box: (mat: Parameters<Kit["box"]>[0], c: V3, s: V3, col: string, o?: Parameters<Kit["box"]>[4]) => k.box(mat, [c[0] + gx, c[1] + gy, c[2] + gz], s, col, o),
  cyl: (mat: Parameters<Kit["cyl"]>[0], c: V3, a: number, b: number, h: number, col: string, o?: Parameters<Kit["cyl"]>[6]) => k.cyl(mat, [c[0] + gx, c[1] + gy, c[2] + gz], a, b, h, col, o),
});

/** A kitchen counter against the back wall: doors, tiled top, stove, wok, kettle, board, rice cooker, plates. */
export const counterRun = (k: Kit, palette: Palette, opts: { readonly z?: number; readonly x0?: number; readonly x1?: number } = {}) => {
  const z = opts.z ?? -4.48;
  const x0 = opts.x0 ?? -2.85;
  const x1 = opts.x1 ?? 0.9;
  // What stands on the counter is placed from its left end.
  const X = (x: number) => x0 + (x + 2.85);
  const xc = (x0 + x1) / 2;
  const w = x1 - x0;
  const { woodWarm, woodDark } = palette;
  k.box("wood", [xc, 0.45, z], [w, 0.9, 0.78], woodWarm, { tex: 0.9 });
  const doors = 6;
  for (let i = 0; i < doors; i++) {
    const dw = w / doors;
    const dx = x0 + dw * (i + 0.5);
    k.box("wood", [dx, 0.45, z + 0.405], [dw - 0.02, 0.76, 0.03], i % 2 ? "#9B6638" : woodWarm);
    k.box("wood", [dx, 0.45, z + 0.425], [dw - 0.16, 0.56, 0.012], woodDark, { line: LINE.seam });
    k.geo("metal", new THREE.SphereGeometry(0.02, 8, 6), [dx + dw * 0.32, 0.65, z + 0.44], "#D5B05A");
  }
  // Tiled top, one row of tiles.
  for (let i = 0; i < 22; i++) {
    k.box("glaze", [x0 + 0.1 + i * 0.2, 0.93, z + 0.05], [0.196, 0.04, 0.68], "#CFC8B7", { line: LINE.seam });
    k.box("glaze", [x0 + 0.1 + i * 0.2, 0.93, z - 0.33], [0.196, 0.04, 0.12], "#DDD4C0", { line: LINE.seam });
  }
  // Two-ring gas stove on the top, burners and pan supports.
  const stove = placed(k, X(-2.0), 0.95, z);
  stove.box("metal", [0, 0.045, 0], [1.05, 0.09, 0.55], "#D7D2C4");
  stove.box("metal", [0, 0.1, 0.27], [1.05, 0.05, 0.03], "#8C8C93");
  for (const dx of [-0.26, 0.26]) {
    stove.cyl("metal", [dx, 0.11, 0], 0.13, 0.15, 0.03, "#2E2C32", { seg: 14 });
    for (let a = 0; a < 4; a++) {
      const t = (a * Math.PI) / 2 + 0.4;
      stove.box("metal", [dx + Math.cos(t) * 0.13, 0.14, Math.sin(t) * 0.13], [0.18, 0.02, 0.02], "#1F1E24", { rot: [0, -t, 0], id: 99991 });
    }
    stove.cyl("metal", [dx, 0.04, 0.26], 0.018, 0.018, 0.04, "#2E2C32", { rot: [Math.PI / 2, 0, 0], seg: 8 });
  }
  // Wok with a long handle on the left ring, kettle on the right.
  const wok = new THREE.SphereGeometry(0.3, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI * 0.42);
  k.geo("metal", wok, [X(-2.26), 1.2, z], "#1E2024", { rot: [Math.PI, 0, 0] });
  k.box("metal", [X(-1.76), 1.15, z + 0.18], [0.4, 0.035, 0.05], "#2B2A2F", { rot: [0, 0.55, 0.05] });
  const kettle = placed(k, X(-1.74), 1.08, z);
  kettle.cyl("metal", [0, 0.13, 0], 0.13, 0.16, 0.24, "#B8BCC6", { seg: 18 });
  kettle.cyl("metal", [0, 0.27, 0], 0.08, 0.13, 0.06, "#A7ABB5", { seg: 18 });
  kettle.cyl("plastic", [0, 0.31, 0], 0.02, 0.02, 0.05, "#1C1B22", { seg: 8 });
  kettle.box("plastic", [0, 0.37, 0], [0.28, 0.03, 0.05], "#1C1B22");
  kettle.cyl("metal", [0.2, 0.14, 0], 0.025, 0.04, 0.17, "#B8BCC6", { rot: [0, 0, -0.9], seg: 8 });
  // Cutting board, knife, onions.
  k.box("wood", [X(-1.1), 0.965, z + 0.05], [0.55, 0.03, 0.32], "#C49A62", { tex: 1.4 });
  k.box("metal", [X(-1.12), 0.985, z + 0.08], [0.26, 0.012, 0.05], "#C8CAD0", { rot: [0, 0.3, 0] });
  k.box("plastic", [X(-0.92), 0.985, z + 0.03], [0.12, 0.018, 0.03], "#1C1B22", { rot: [0, 0.3, 0] });
  for (let i = 0; i < 3; i++) k.geo("plastic", new THREE.SphereGeometry(0.05, 10, 8), [X(-0.9 + i * 0.09), 1.0, z + 0.12 - i * 0.04], "#B25A4A");
  // Rice cooker and a stack of plates.
  const cooker = placed(k, X(-0.28), 0.95, z);
  cooker.cyl("plastic", [0, 0.16, 0], 0.2, 0.2, 0.3, "#E7E0CC", { seg: 20 });
  cooker.cyl("plastic", [0, 0.33, 0], 0.21, 0.21, 0.05, "#CF6556", { seg: 20 });
  cooker.cyl("plastic", [0, 0.37, 0], 0.02, 0.02, 0.05, "#2A2730", { seg: 8 });
  for (let i = 0; i < 7; i++) k.cyl("glaze", [X(0.45), 0.965 + i * 0.024, z + 0.12], 0.16, 0.13, 0.018, i % 2 ? "#E6E0D0" : "#D8D0BE", { seg: 18, id: 777 });
};

/** A gas bottle standing on the floor, with its regulator and a loop of hose. */
export const gasBottle = (k: Kit, at: readonly [number, number] = [-0.74, 3.04]) => {
  const [x, z] = at;
  const lpg = placed(k, x, 0, z);
  const lpgId = k.newId();
  lpg.cyl("metal", [0, 0.27, 0], 0.2, 0.2, 0.42, "#6CCF7A", { seg: 20, id: lpgId, line: LINE.hero });
  lpg.cyl("metal", [0, 0.5, 0], 0.13, 0.2, 0.06, "#6CCF7A", { seg: 20, id: lpgId, line: LINE.hero });
  lpg.cyl("metal", [0, 0.03, 0], 0.2, 0.21, 0.06, "#2C5A36", { seg: 20, id: lpgId, line: LINE.hero });
  lpg.cyl("metal", [0, 0.58, 0], 0.08, 0.1, 0.08, "#2E6B3B", { seg: 14, id: lpgId, line: LINE.hero });
  lpg.box("metal", [0, 0.66, 0], [0.09, 0.05, 0.09], "#9A9CA6", { line: LINE.hero });
  const hose: [number, number, number][] = [
    [x, 0.68, z],
    [x + 0.12, 0.62, z - 0.02],
    [x + 0.16, 0.3, z - 0.06],
    [x + 0.08, 0.08, z - 0.1],
  ];
  for (let i = 0; i < hose.length - 1; i++) {
    const a = hose[i];
    const b = hose[i + 1];
    const mid: [number, number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const e = new THREE.Euler().setFromQuaternion(q);
    k.cyl("plastic", mid, 0.012, 0.012, len, "#23303A", { rot: [e.x, e.y, e.z], seg: 6, id: 888, line: LINE.none });
  }
};

export type ShelfRow = readonly [y: number, x0: number, x1: number];

/** Shelves on the back wall, crowded with jars and tins, each its own height. */
export const shelves = (k: Kit, room: RoomDef, palette: Palette, opts: { readonly rows?: readonly ShelfRow[] } = {}) => {
  const r = rand(3);
  const z = room.back + 0.28;
  const { woodWarm, woodDark } = palette;
  for (const [y, x0, x1] of opts.rows ?? ([[1.78, -2.95, 0.4], [2.46, -2.95, -0.6]] as const)) {
    const xc = (x0 + x1) / 2;
    const w = x1 - x0;
    k.box("wood", [xc, y, z], [w, 0.05, 0.36], woodWarm, { tex: 0.9 });
    k.box("wood", [xc, y - 0.04, z + 0.15], [w, 0.04, 0.03], woodDark);
    // Brackets.
    for (let bx = x0 + 0.22; bx < x1; bx += 0.84) {
      k.box("wood", [bx, y - 0.14, room.back + 0.11], [0.05, 0.28, 0.04], woodDark);
      k.box("wood", [bx, y - 0.075, room.back + 0.23], [0.05, 0.05, 0.24], woodDark, { rot: [Math.atan2(0.14, 0.24), 0, 0] });
    }
    const jars = ["#C33831", "#E2B23C", "#2F8078", "#3F7FBF", "#E7E0CC", "#7F4A2A", "#D08A3D", "#A23F52", "#5C6E3E"];
    let px = x0 + 0.14;
    while (px < x1 - 0.14) {
      const kind = r();
      const col = jars[Math.floor(r() * jars.length)];
      const yy = y + 0.025;
      if (kind < 0.42) {
        const rad = 0.05 + r() * 0.05;
        const h = 0.16 + r() * 0.2;
        k.cyl("metal", [px, yy + h / 2, z + (r() - 0.5) * 0.1], rad, rad, h, col, { seg: 12 });
        k.cyl("metal", [px, yy + h + 0.008, z], rad * 1.02, rad * 1.02, 0.018, "#9B9CA5", { seg: 12, id: 12345 });
        px += rad * 2 + 0.05;
      } else if (kind < 0.72) {
        const rad = 0.08 + r() * 0.03;
        const h = 0.2 + r() * 0.1;
        k.cyl("glaze", [px, yy + h / 2, z], rad, rad * 0.92, h, "#BFD5CE", { seg: 14 });
        k.cyl("metal", [px, yy + h + 0.02, z], rad * 0.86, rad * 0.86, 0.03, col, { seg: 14 });
        px += rad * 2 + 0.05;
      } else if (kind < 0.88) {
        // Bottle.
        const h = 0.3 + r() * 0.14;
        k.cyl("glaze", [px, yy + h * 0.36, z], 0.05, 0.05, h * 0.68, col, { seg: 10 });
        k.cyl("glaze", [px, yy + h * 0.82, z], 0.018, 0.04, h * 0.3, col, { seg: 8 });
        px += 0.15;
      } else {
        // Stacked plates, side on.
        for (let i = 0; i < 4; i++) k.cyl("glaze", [px, yy + 0.008 + i * 0.02, z], 0.11, 0.09, 0.016, "#E3DCC9", { seg: 14, id: 333 });
        px += 0.27;
      }
    }
  }
};

/** A wire rack on the wall above a counter, with plates and mugs in it. */
export const dishRack = (k: Kit, room: RoomDef, palette: Palette, opts: { readonly x0?: number; readonly y?: number; readonly wide?: number } = {}) => {
  const x0 = opts.x0 ?? -0.6;
  const y = opts.y ?? 1.25;
  const z = room.back + 0.24;
  const wide = opts.wide ?? 1.15;
  const id = k.newId();
  const steel = palette.steel;
  for (const yy of [y, y + 0.26, y + 0.54]) k.box("metal", [x0 + wide / 2, yy, z], [wide, 0.012, 0.012], steel, { id, line: LINE.seam });
  for (let i = 0; i <= 11; i++) k.box("metal", [x0 + (i * wide) / 11, y + 0.27, z], [0.008, 0.56, 0.008], steel, { id, line: LINE.seam });
  for (let i = 0; i <= 11; i++) k.box("metal", [x0 + (i * wide) / 11, y + 0.27, z + 0.12], [0.008, 0.56, 0.008], steel, { id, line: LINE.seam });
  for (let i = 0; i < 8; i++) {
    const px = x0 + 0.1 + i * 0.13;
    k.cyl("glaze", [px, y + 0.2, z + 0.06], 0.14, 0.14, 0.012, i % 3 === 0 ? "#D9CBB1" : "#EFE7D7", { rot: [0, 0, Math.PI / 2], seg: 18 });
  }
  for (let i = 0; i < 4; i++) {
    const mug = k.newId();
    k.cyl("glaze", [x0 + 0.18 + i * 0.25, y + 0.42, z + 0.07], 0.05, 0.045, 0.1, ["#CF6556", "#4C86B8", "#F0E9D8", "#6E9A63"][i], { seg: 12, id: mug });
  }
};

/** What hangs on the walls: a pot rail, strings of onions, a socket, a clock, a calendar, a photo, a poster, a towel rail. */
export const hanging = (k: Kit, room: RoomDef, palette: Palette) => {
  const z = room.back + 0.1;
  const steel = palette.steel;
  // Pot rail under the top shelf.
  k.box("metal", [-1.5, 2.08, z], [2.1, 0.014, 0.014], steel, { line: LINE.seam });
  // Pans and a ladle on hooks.
  [
    { x: -2.3, r: 0.2, h: 0.1 },
    { x: -1.85, r: 0.14, h: 0.09 },
    { x: -1.35, r: 0.11, h: 0.08 },
  ].forEach(({ x, r, h }) => {
    k.box("metal", [x, 2.02, z], [0.02, 0.1, 0.02], "#6F6F77");
    k.cyl("metal", [x, 1.94 - r * 0.45, z + 0.02], r, r * 0.8, h, "#3C3F4C", { rot: [Math.PI / 2, 0, 0], seg: 18 });
  });
  k.box("metal", [-0.85, 1.82, z], [0.022, 0.42, 0.022], "#B4B7BF");
  k.cyl("metal", [-0.85, 1.6, z + 0.02], 0.075, 0.06, 0.04, "#B4B7BF", { seg: 12, rot: [Math.PI / 2, 0, 0] });
  k.box("metal", [-0.55, 1.84, z], [0.022, 0.4, 0.022], "#6F5B3F");
  k.box("metal", [-0.55, 1.62, z], [0.1, 0.02, 0.06], "#B4B7BF");
  // Strings of shallots and garlic drying on a nail.
  [
    { x: -2.8, n: 7, col: "#A84E5C" },
    { x: 0.55, n: 5, col: "#E2D8BE" },
  ].forEach(({ x, n, col }) => {
    k.box("wood", [x, 2.38, z + 0.05], [0.012, 0.6, 0.012], "#B69A5E");
    for (let i = 0; i < n; i++) {
      k.geo("plastic", new THREE.SphereGeometry(0.058, 10, 8), [x + (i % 2 ? 0.05 : -0.05), 2.18 + i * 0.075, z + 0.08], col);
    }
  });
  // Wall socket with a cable taped along the tile line.
  k.box("plastic", [1.0, 1.5, room.back + 0.015], [0.14, 0.2, 0.03], "#E6E0D0");
  k.box("plastic", [0.2, 1.31, room.back + 0.012], [2.8, 0.016, 0.01], "#E6E0D0", { line: LINE.seam });
  // A wall clock.
  k.cyl("plastic", [0.98, 2.72, room.back + 0.03], 0.2, 0.2, 0.04, "#DDD5C0", { rot: [Math.PI / 2, 0, 0], seg: 24 });
  k.cyl("metal", [0.98, 2.72, room.back + 0.05], 0.19, 0.19, 0.005, "#EFEADD", { rot: [Math.PI / 2, 0, 0], seg: 24, line: LINE.none });
  k.box("plastic", [0.98, 2.79, room.back + 0.058], [0.018, 0.13, 0.004], "#201C26", { rot: [0, 0, 0.5], line: LINE.none });
  k.box("plastic", [1.01, 2.72, room.back + 0.058], [0.08, 0.018, 0.004], "#201C26", { rot: [0, 0, 0.2], line: LINE.none });
  // A calendar on a nail, paper against the wall, with its own frame strip.
  k.box("decal1", [1.55, 2.5, room.back + 0.02], [0.72, 1.04, 0.02], "#FFFFFF", { tile: true });
  k.box("wood", [1.55, 3.03, room.back + 0.028], [0.78, 0.04, 0.03], palette.woodDark);
  // A framed photo and a shop poster on the side wall.
  k.box("wood", [room.x - 0.035, 2.45, 2.2], [0.04, 0.72, 0.56], palette.woodDark);
  k.box("decal2", [room.x - 0.056, 2.45, 2.2], [0.008, 0.6, 0.44], "#FFFFFF", { tile: true, rot: [0, Math.PI, 0] });
  k.box("wood", [room.x - 0.035, 2.05, 3.55], [0.035, 0.96, 0.72], palette.wood);
  k.box("decal3", [room.x - 0.056, 2.05, 3.55], [0.008, 0.84, 0.6], "#FFFFFF", { tile: true, rot: [0, Math.PI, 0] });
  // Left wall: a tray and a towel rail.
  k.box("wood", [room.left + 0.06, 1.5, 3.6], [0.04, 0.03, 1.1], palette.woodDark);
  for (let i = 0; i < 3; i++) k.box("curtain", [room.left + 0.07, 1.3, 3.3 + i * 0.28], [0.015, 0.42, 0.24], ["#FFFFFF", "#F0D0B8", "#FFFFFF"][i], { line: LINE.seam, noWear: true });
};

/** A water gallon on a dispenser, a broom and a pail by the door, crates against the right wall. */
export const waterAndCorner = (k: Kit, room: RoomDef) => {
  const g = placed(k, 0.78, 0.95, -4.42);
  g.box("plastic", [0, 0.26, 0], [0.42, 0.52, 0.42], "#E5E2DA");
  g.box("plastic", [0, 0.42, 0.21], [0.26, 0.14, 0.02], "#C8C2B4");
  g.box("plastic", [-0.06, 0.34, 0.23], [0.03, 0.05, 0.04], "#3F7FBF");
  g.box("plastic", [0.06, 0.34, 0.23], [0.03, 0.05, 0.04], "#C33831");
  g.cyl("glaze", [0, 0.86, 0], 0.22, 0.22, 0.6, "#5FB5EE", { seg: 20 });
  g.cyl("glaze", [0, 0.54, 0], 0.11, 0.11, 0.06, "#80BFE0", { seg: 14 });
  // A broom and a pail by the door jamb.
  k.cyl("wood", [3.65, 1.0, -3.5], 0.013, 0.013, 1.5, "#A98A54", { rot: [0, 0, -0.09], seg: 6 });
  k.cyl("plastic", [3.72, 0.2, -3.5], 0.06, 0.16, 0.5, "#BC9A5E", { seg: 10 });
  k.cyl("plastic", [2.7, 0.18, -3.55], 0.24, 0.18, 0.34, "#3F7FBF", { seg: 18 });
  k.cyl("metal", [2.7, 0.36, -3.55], 0.245, 0.245, 0.018, "#5C8FD1", { seg: 18 });
  // Crates stacked against the right wall: slatted, with bottles.
  const X = room.x;
  for (const [y, z] of [
    [0.22, 1.5],
    [0.68, 1.5],
    [0.22, 2.3],
  ]) {
    for (let i = 0; i < 4; i++) {
      const sy = y - 0.18 + i * 0.12;
      k.box("wood", [X - 0.4, sy, z - 0.32], [0.6, 0.08, 0.02], "#C4A36C", { tex: 1.5 });
      k.box("wood", [X - 0.4, sy, z + 0.32], [0.6, 0.08, 0.02], "#C4A36C", { tex: 1.5 });
      k.box("wood", [X - 0.7, sy, z], [0.02, 0.08, 0.64], "#C4A36C", { tex: 1.5 });
      k.box("wood", [X - 0.1, sy, z], [0.02, 0.08, 0.64], "#C4A36C", { tex: 1.5 });
    }
    k.box("wood", [X - 0.4, y - 0.2, z], [0.6, 0.02, 0.64], "#A6875A");
    for (let i = 0; i < 3; i++) {
      k.cyl("glaze", [X - 0.6 + i * 0.18, y + 0.06, z - 0.1], 0.045, 0.05, 0.28, "#3D7A4A", { seg: 10 });
      k.cyl("glaze", [X - 0.6 + i * 0.18, y + 0.24, z - 0.1], 0.016, 0.04, 0.12, "#3D7A4A", { seg: 8 });
    }
  }
};

/** A long table with a pleated cloth, centred on the world origin. */
export const table = (k: Kit, palette: Palette, opts: { readonly halfX?: number; readonly halfZ?: number; readonly top?: number } = {}) => {
  const hx = opts.halfX ?? 0.92;
  const hz = opts.halfZ ?? 2.59;
  const topY = opts.top ?? 0.88;
  // The top overhangs the skirt, so the fold tops stay hidden under it instead of catching a flame.
  k.box("cloth", [0, topY - 0.03, 0], [hx * 2, 0.06, hz * 2], "#FFFFFF", { tex: 1.3, line: LINE.ridge });
  // Cloth skirt, folded down the edges.
  const sideX = hx - 0.04;
  const sideZ = hz - 0.04;
  for (const [cx, cz, sx, sz] of [
    [sideX, 0, 0.02, sideZ * 2],
    [-sideX, 0, 0.02, sideZ * 2],
    [0, sideZ, (hx - 0.03) * 2, 0.02],
    [0, -sideZ, (hx - 0.03) * 2, 0.02],
  ]) {
    // Each side is cut into pleats, so the cloth visibly hangs in folds.
    const along = sx > sz;
    const span = Math.max(sx, sz);
    const pleat = 0.11;
    const count = Math.round(span / pleat);
    for (let i = 0; i < count; i++) {
      const u = -span / 2 + (i + 0.5) * pleat;
      const fold = i % 2 ? 0.006 : -0.012;
      const dropLen = 0.26 + (i % 3 === 0 ? 0.02 : 0);
      const px = along ? cx + u : cx + fold;
      const pz = along ? cz + fold : cz + u;
      k.box("cloth", [px, topY - 0.05 - dropLen / 2, pz], along ? [pleat + 0.004, dropLen, sz + 0.02] : [sx + 0.02, dropLen, pleat + 0.004], i % 2 ? "#FFF2E4" : "#FFD9C8", { tex: 1.3, line: LINE.seam, noWear: true, uvOffset: [0.33, 0.13 + i * pleat * 1.3] });
    }
  }
  // Under-frame and legs.
  const legX = hx - 0.2;
  const legZ = hz - 0.34;
  for (const x of [-legX, legX]) k.box("wood", [x, 0.72, 0], [0.08, 0.1, legZ * 2 + 0.3], palette.woodDark);
  for (const [x, z] of [
    [-legX, -legZ],
    [legX, -legZ],
    [-legX, legZ],
    [legX, legZ],
  ]) {
    k.box("wood", [x, 0.4, z], [0.1, 0.8, 0.1], palette.wood);
  }
  k.box("wood", [0, 0.26, legZ], [legX * 2 + 0.06, 0.06, 0.05], palette.woodDark);
  k.box("wood", [0, 0.26, -legZ], [legX * 2 + 0.06, 0.06, 0.05], palette.woodDark);
};

/** Benches along both long sides: three boards each, legs and a stretcher. */
export const benches = (k: Kit, palette: Palette, opts: { readonly xs?: readonly number[]; readonly top?: number; readonly length?: number } = {}) => {
  const top = opts.top ?? 0.48;
  const len = opts.length ?? 5.1;
  (opts.xs ?? [-1.25, 1.25]).forEach((bx) => {
    // Three boards drawn as one shape: the joints between them are value steps, not ink.
    const seat = k.newId();
    for (const dx of [-0.2, 0, 0.2]) k.box("wood", [bx + dx, top - 0.03, 0], [0.2, 0.06, len], palette.wood, { tex: 0.8, id: seat });
    for (const dx of [-0.1, 0.1]) k.box("wood", [bx + dx, top + 0.0007, 0], [0.012, 0.002, len], shade(palette.wood, 0.6), { tex: 0.8, id: seat, noWear: true });
    for (const z of [-2.3, -0.8, 0.8, 2.3]) k.box("wood", [bx, top * 0.45, z], [0.5, top * 0.9, 0.07], palette.woodDark);
    k.box("wood", [bx, 0.18, 0], [0.06, 0.06, 4.8], palette.woodDark);
  });
};

/** A rail along the back of a bench: it cuts the straight bottoms of the figures' cards. */
export const benchRail = (k: Kit, palette: Palette, opts: { readonly x?: number; readonly from?: number; readonly to?: number } = {}) => {
  const x = opts.x ?? 1.55;
  const from = opts.from ?? -2.55;
  const to = opts.to ?? 2.55;
  const dark = palette.woodDark;
  k.box("wood", [x, 0.9, (from + to) / 2], [0.06, 0.07, to - from], dark, { tex: 0.9 });
  k.box("wood", [x, 0.7, (from + to) / 2], [0.05, 0.05, to - from], dark, { tex: 0.9 });
  for (const z of [-2.4, -0.8, 0.8, 2.4]) k.box("wood", [x, 0.4675, z], [0.07, 0.935, 0.07], dark, { tex: 0.9, line: Math.abs(z) > 2 ? LINE.hero : LINE.ridge });
};

/** A brass oil lamp, turned on a lathe: foot, waist, font, then the burner. `at` is its foot. The flame is a Practical. */
export const oilLamp = (k: Kit, at: V3) => {
  const p = (pts: readonly (readonly [number, number])[]) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 28);
  const lampId = k.newId();
  k.geo(
    "metal",
    p([
      [0.0005, 0],
      [0.16, 0],
      [0.168, 0.01],
      [0.16, 0.03],
      [0.135, 0.05],
      [0.118, 0.075],
      [0.122, 0.098],
      [0.142, 0.122],
      [0.158, 0.148],
      [0.152, 0.176],
      [0.128, 0.2],
      [0.09, 0.218],
      [0.058, 0.226],
    ]),
    at,
    "#C99A3F",
    { id: lampId, line: LINE.hero, tex: 1.5 },
  );
  k.geo(
    "metal",
    p([
      [0.055, 0.225],
      [0.085, 0.228],
      [0.125, 0.24],
      [0.13, 0.25],
      [0.128, 0.262],
      [0.105, 0.265],
      [0.05, 0.268],
      [0.035, 0.285],
      [0.03, 0.29],
      [0.0005, 0.29],
    ]),
    at,
    "#8A6A2A",
    { id: lampId, line: LINE.hero, tex: 1.5 },
  );
};

/** Sauce, spoons and cups on a table. A dark surface in a cup keeps a lit cup from reading as a candle. */
export const tableClutter = (k: Kit, opts: { readonly top?: number } = {}) => {
  const y = opts.top ?? 0.88;
  k.cyl("glaze", [0.26, y + 0.12, 0.4], 0.05, 0.05, 0.22, "#2B1A15", { seg: 12 });
  k.cyl("glaze", [0.26, y + 0.25, 0.4], 0.018, 0.04, 0.09, "#2B1A15", { seg: 8 });
  k.box("metal", [-0.12, y + 0.015, 1.55], [0.28, 0.012, 0.04], "#C4C5CC", { rot: [0, 0.4, 0], line: LINE.seam });
  k.box("metal", [-0.25, y + 0.015, -1.55], [0.28, 0.012, 0.04], "#C4C5CC", { rot: [0, -0.5, 0], line: LINE.seam });
  for (const [x, z, col] of [
    [-0.45, -0.3, "#E8E2D2"],
    [0.48, 2.05, "#3C6E8F"],
  ] as const) {
    k.cyl("glaze", [x, y + 0.05, z], 0.09, 0.08, 0.1, col, { seg: 14 });
    k.cyl("plastic", [x, y + 0.102, z], 0.074, 0.074, 0.004, "#3A1E10", { seg: 14, line: LINE.none });
  }
};

/** Bowls with a dark glaze inside: a white rim right beside a flame can only ever burn out. `spots` are [x, z]. */
export const ware = (k: Kit, spots: readonly (readonly [number, number])[], opts: { readonly top?: number; readonly hero?: readonly number[] } = {}) => {
  const y = opts.top ?? 0.88;
  const body = new THREE.LatheGeometry(
    [new THREE.Vector2(0.001, 0), new THREE.Vector2(0.1, 0), new THREE.Vector2(0.13, 0.02), new THREE.Vector2(0.22, 0.14), new THREE.Vector2(0.24, 0.17)],
    26,
  );
  const rim = new THREE.LatheGeometry([new THREE.Vector2(0.24, 0.17), new THREE.Vector2(0.23, 0.18), new THREE.Vector2(0.21, 0.155), new THREE.Vector2(0.001, 0.11)], 26);
  spots.forEach(([x, z], i) => {
    const id = k.newId();
    const line = opts.hero?.includes(i) ? LINE.hero : LINE.ridge;
    k.geo("ware", body, [x, y, z], "#C0B9AD", { id, line });
    k.geo("plastic", rim, [x, y, z], "#27405C", { id, line });
    k.cyl("plastic", [x, y + 0.15, z], 0.205, 0.205, 0.012, "#6B3A18", { seg: 24, line: LINE.none });
  });
};

/** A bulb on a cloth cable. `at` is the middle of the glass. The glass itself is a Practical, so no light reaches it. */
export const hangingBulb = (k: Kit, at: V3, ceilingY: number) => {
  const fx = at[0];
  const fy = at[1] + 0.04;
  const fz = at[2];
  const steps = 6;
  let prev: [number, number, number] = [fx - 0.05, ceilingY - 0.12, fz];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const pos: [number, number, number] = [fx - 0.05 + 0.05 * t + Math.sin(t * 3) * 0.015, ceilingY - 0.12 + (fy + 0.18 - (ceilingY - 0.12)) * t, fz];
    const mid: [number, number, number] = [(prev[0] + pos[0]) / 2, (prev[1] + pos[1]) / 2, (prev[2] + pos[2]) / 2];
    const len = Math.hypot(pos[0] - prev[0], pos[1] - prev[1], pos[2] - prev[2]);
    k.cyl("plastic", mid, 0.009, 0.009, len + 0.01, "#201E26", { rot: [0, 0, Math.atan2(prev[0] - pos[0], prev[1] - pos[1])], seg: 6, id: 4242, line: LINE.none });
    prev = pos;
  }
  k.cyl("metal", [fx, fy + 0.13, fz], 0.03, 0.05, 0.1, "#2F2C36", { seg: 10 });
  k.cyl("metal", [fx, fy + 0.07, fz], 0.05, 0.05, 0.05, "#3A3641", { seg: 10 });
};

/** A stand fan. `at` is the middle of its head. A good near object for the corner of a frame. */
export const standFan = (k: Kit, at: readonly [number, number, number] = [0.74, 0.92, 3.42]) => {
  const [hx, hy, hz] = at;
  const body = k.newId();
  k.cyl("plastic", [hx, 0.035, hz + 0.02], 0.3, 0.32, 0.07, "#D6D0C2", { seg: 20, id: body, line: LINE.hero });
  k.cyl("plastic", [hx, 0.46, hz + 0.02], 0.022, 0.028, 0.85, "#DFD8CA", { seg: 8, id: body, line: LINE.hero });
  k.cyl("plastic", [hx, 0.86, hz], 0.05, 0.05, 0.16, "#7FB6D0", { seg: 10, id: body, line: LINE.hero });
  k.cyl("plastic", [hx, hy, hz - 0.09], 0.12, 0.13, 0.14, "#7FB6D0", { rot: [Math.PI / 2, 0, 0], seg: 18, id: body, line: LINE.hero });
  k.cyl("plastic", [hx, hy, hz], 0.05, 0.05, 0.1, "#4B7E97", { rot: [Math.PI / 2, 0, 0], seg: 12, id: body, line: LINE.hero });
  // Blades.
  for (let i = 0; i < 3; i++) {
    const a = i * ((2 * Math.PI) / 3) + 0.5;
    k.box("plastic", [hx + Math.cos(a) * 0.2, hy + Math.sin(a) * 0.2, hz + 0.02], [0.24, 0.13, 0.01], "#4C8EAF", { rot: [0.25, 0, a] });
  }
  // Cage: rings and radial wires, front and back. Wires stay thin, the outer ring carries the line.
  const cage = k.newId();
  [0.33, 0.25, 0.17].forEach((r, i) => {
    k.geo("metal", new THREE.TorusGeometry(r, 0.006, 6, 42), [hx, hy, hz + 0.075 + i * 0.01], "#C9CCD3", { id: cage, line: LINE.seam });
  });
  k.geo("metal", new THREE.TorusGeometry(0.34, 0.012, 6, 42), [hx, hy, hz + 0.02], "#D5D8DF", { id: cage, line: LINE.hero });
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    k.cyl("metal", [hx + Math.cos(a) * 0.17, hy + Math.sin(a) * 0.17, hz + 0.08], 0.003, 0.003, 0.33, "#C9CCD3", {
      rot: [0, 0, a - Math.PI / 2],
      seg: 4,
      id: cage,
      line: LINE.seam,
    });
  }
  k.cyl("plastic", [hx, hy, hz + 0.095], 0.05, 0.05, 0.015, "#3B6780", { rot: [Math.PI / 2, 0, 0], seg: 16, id: cage });
};

/** Sacks and a plastic basin, low at the near edge of frame. `at` is the [x, z] of the first sack. */
export const foreground = (k: Kit, at: readonly [number, number] = [-0.3, 3.72]) => {
  const [x, z] = at;
  const sack = new THREE.SphereGeometry(0.31, 14, 10);
  sack.scale(1, 0.72, 0.8);
  k.geo("plastic", sack, [x, 0.22, z], "#D9C7A0", { rot: [0.05, 0.5, 0.05], line: LINE.ridge, tex: 2.5 });
  k.cyl("plastic", [x, 0.5, z], 0.08, 0.16, 0.16, "#CDB98F", { seg: 12, line: LINE.seam });
  k.cyl("plastic", [x, 0.58, z], 0.085, 0.06, 0.03, "#8A6D3F", { seg: 10 });
  k.geo("plastic", sack, [x - 0.42, 0.22, z + 0.28], "#C9B58C", { rot: [0, 1.4, 0], line: LINE.ridge, tex: 2.5 });
  k.cyl("plastic", [x + 0.2, 0.08, z + 0.28], 0.28, 0.2, 0.14, "#C33831", { seg: 18 });
};

/** Hanging from the beams: a woven basket, a dried bunch, a coil of rope, a cable taped along the wood. */
export const overhead = (k: Kit, room: RoomDef, opts: { readonly beamZ?: number } = {}) => {
  const C = room.ceiling;
  const beamZ = opts.beamZ ?? 1.0;
  const beamY = C - 0.2;
  const bx = -1.35;
  k.box("metal", [bx, beamY - 0.1, beamZ], [0.015, 0.25, 0.015], "#6F6F77");
  for (let i = 0; i < 6; i++) {
    const y = beamY - 0.28 - i * 0.055;
    const r = 0.2 - i * 0.018;
    k.geo("wood", new THREE.TorusGeometry(r, 0.022, 6, 22), [bx, y, beamZ], i % 2 ? "#C39A5A" : "#A87F46", { rot: [Math.PI / 2, 0, 0], id: 610 });
  }
  const cx = 1.05;
  k.box("wood", [cx, beamY - 0.09, beamZ], [0.015, 0.2, 0.015], "#B69A5E");
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const rr = 0.04 + i * 0.012;
    k.cyl("plastic", [cx + Math.cos(a) * rr, beamY - 0.2 - i * 0.022, beamZ + Math.sin(a) * rr], 0.01, 0.02, 0.1, i % 2 ? "#C33831" : "#A32E2A", { seg: 6, rot: [0.5 * Math.cos(a), 0, 0.5 * Math.sin(a)] });
  }
  for (let i = 0; i < 4; i++) {
    k.geo("wood", new THREE.TorusGeometry(0.13 + i * 0.012, 0.012, 5, 22), [2.1, C - 0.33 - i * 0.03, -1.2], "#A58553", { rot: [Math.PI / 2, 0.1 * i, 0], id: 611 });
  }
  k.box("plastic", [-0.5, C - 0.195, beamZ + 0.1], [3.2, 0.012, 0.01], "#23202A", { line: LINE.none });
};

/** An open doorway: an Opening whose y0 is near 0, with its frame and the door standing open. */
export const doorway = (k: Kit, room: RoomDef, o: Opening, trim: string, palette: Palette, opts: { readonly leaf?: "out" | "in" | "none"; readonly hinge?: "a0" | "a1" } = {}) => {
  opening(k, room, o, trim, palette);
  const leaf = opts.leaf ?? "out";
  if (leaf === "none") return;
  const f = wallFrame(room, o.wall);
  const w = o.a1 - o.a0;
  const top = o.y1 - 0.03;
  const a = (opts.hinge ?? "a1") === "a1" ? o.a1 + 0.05 : o.a0 - 0.05;
  const n = leaf === "out" ? -(room.wall + w / 2) : w / 2 + 0.04;
  k.box("wood", f.at(a, top / 2, n), f.size(0.05, top, w), shade(palette.wood, 0.9), { tex: 0.8 });
};

/** A plain painted band round the room and a skirting board, broken at any door or low window. */
export const dado = (k: Kit, room: RoomDef, palette: Palette, openings: readonly Opening[], opts: { readonly height?: number; readonly walls?: readonly Wall[] } = {}) => {
  const H = opts.height ?? 0.86;
  const paint = { noWear: true, line: LINE.seam, tex: 0.4 } as const;
  (opts.walls ?? (["back", "front", "left", "right"] as const)).forEach((wall) => {
    const f = wallFrame(room, wall);
    const onZ = alongAxis(wall) === "z";
    const from = onZ ? room.back : room.left;
    const to = onZ ? room.front : room.x;
    const run = (a0: number, a1: number) => {
      if (a1 - a0 < 0.02) return;
      k.box("plaster", f.at((a0 + a1) / 2, H / 2, 0.008), f.size(a1 - a0, H, 0.012), palette.band, paint);
      k.box("wood", f.at((a0 + a1) / 2, 0.07, 0.02), f.size(a1 - a0, 0.14, 0.04), palette.woodDark, { line: LINE.seam });
    };
    let cursor = from;
    for (const o of openings.filter((p) => p.wall === wall && p.y0 < H).sort((a, b) => a.a0 - b.a0)) {
      run(cursor, o.a0 - 0.18);
      cursor = o.a1 + 0.18;
    }
    run(cursor, to);
  });
};

/** A bare wooden table: top, apron and four legs, no cloth. Centred on `at`, the world origin by default. */
export const bareTable = (k: Kit, palette: Palette, opts: { readonly at?: readonly [number, number]; readonly halfX?: number; readonly halfZ?: number; readonly top?: number } = {}) => {
  const [x, z] = opts.at ?? [0, 0];
  const hx = opts.halfX ?? 0.8;
  const hz = opts.halfZ ?? 0.45;
  const top = opts.top ?? 0.82;
  const id = k.newId();
  k.box("wood", [x, top - 0.025, z], [hx * 2, 0.05, hz * 2], palette.woodWarm, { tex: 1.2, id, line: LINE.ridge });
  for (const s of [-1, 1]) {
    k.box("wood", [x, top - 0.1, z + s * (hz - 0.06)], [hx * 2 - 0.16, 0.1, 0.03], palette.wood, { tex: 1.2, line: LINE.seam });
    k.box("wood", [x + s * (hx - 0.06), top - 0.1, z], [0.03, 0.1, hz * 2 - 0.16], palette.wood, { tex: 1.2, line: LINE.seam });
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box("wood", [x + sx * (hx - 0.08), (top - 0.05) / 2, z + sz * (hz - 0.08)], [0.07, top - 0.05, 0.07], palette.wood, { tex: 1.2 });
};

/** A bare desk with a modesty panel and a bank of drawers, facing +z. Centred on `at`, the world origin by default. */
export const drawerDesk = (k: Kit, palette: Palette, opts: { readonly at?: readonly [number, number]; readonly top?: number } = {}) => {
  const [x, z] = opts.at ?? [0, 0];
  const top = opts.top ?? 0.82;
  k.box("wood", [x, top - 0.025, z], [1.6, 0.05, 0.8], palette.woodWarm, { tex: 1.2, line: LINE.ridge });
  k.box("wood", [x, top - 0.32, z + 0.33], [1.45, 0.55, 0.03], palette.wood, { tex: 1.2, line: LINE.ridge });
  k.box("wood", [x - 0.52, top - 0.3, z], [0.42, 0.56, 0.68], palette.woodDark, { tex: 1.2 });
  for (const y of [0.58, 0.36]) k.box("wood", [x - 0.52, y, z + 0.345], [0.36, 0.18, 0.012], palette.wood, { line: LINE.seam });
  for (const sx of [-0.72, 0.72]) for (const sz of [-0.34, 0.34]) k.box("wood", [x + sx, (top - 0.05) / 2, z + sz], [0.07, top - 0.05, 0.07], palette.wood);
};

/** A two-seat school desk and the bench behind it. `x, z` is the middle of the desk, the bench toward +z. */
export const schoolDesk = (k: Kit, palette: Palette, x: number, z: number, opts: { readonly top?: number } = {}) => {
  const top = opts.top ?? 0.72;
  const id = k.newId();
  k.box("wood", [x, top, z], [1.1, 0.045, 0.46], palette.woodWarm, { tex: 1.3, id });
  k.box("wood", [x, top - 0.13, z], [1.02, 0.02, 0.36], palette.woodDark, { tex: 1.3, line: LINE.seam });
  k.box("wood", [x, top - 0.08, z - 0.2], [1.02, 0.13, 0.025], palette.wood, { tex: 1.3, line: LINE.seam });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box("wood", [x + sx * 0.5, (top - 0.02) / 2, z + sz * 0.18], [0.05, top - 0.02, 0.05], palette.wood, { tex: 1.3 });
  const bz = z + 0.52;
  k.box("wood", [x, 0.42, bz], [1.06, 0.04, 0.26], palette.woodWarm, { tex: 1.3 });
  k.box("wood", [x, 0.72, bz + 0.13], [1.06, 0.1, 0.03], palette.woodWarm, { tex: 1.3 });
  for (const sx of [-1, 1]) {
    k.box("wood", [x + sx * 0.48, 0.21, bz - 0.09], [0.05, 0.42, 0.05], palette.wood);
    k.box("wood", [x + sx * 0.48, 0.38, bz + 0.12], [0.05, 0.76, 0.05], palette.wood);
  }
};

/** A strip of outdoors beyond one wall: packed earth, a bamboo fence, trees and a sky card. Put it on the sun's side of the building, or it stands in the building's shadow. */
export const yard = (k: Kit, room: RoomDef, wall: Wall, opts: { readonly centre?: number; readonly width?: number; readonly fence?: boolean } = {}) => {
  const f = wallFrame(room, wall);
  const onZ = alongAxis(wall) === "z";
  const centre = opts.centre ?? (onZ ? zcOf(room) : xcOf(room));
  const width = opts.width ?? 20;
  const out = (n: number) => -(room.wall + n);
  k.box("plaster", f.at(centre, -0.08, out(4)), f.size(width, 0.04, 8), "#CDB788", { line: LINE.none, noWear: true, tex: 0.5 });
  if (opts.fence !== false) {
    for (let i = 0; i < 30; i++) k.cyl("wood", f.at(centre - 7.5 + i * 0.5, 0.55, out(3.9)), 0.05, 0.05, 1.2, i % 2 ? "#BFA36A" : "#A98D58", { seg: 8, line: LINE.seam });
    k.box("wood", f.at(centre, 0.85, out(3.8)), f.size(16, 0.06, 0.05), "#8E7344", { line: LINE.seam });
  }
  for (const [a, y, r, c] of [
    [-2, 3.1, 1.6, "#4E8A4C"],
    [0.4, 3.4, 1.9, "#5C9A54"],
    [2.7, 3.0, 1.5, "#467F48"],
  ] as const) {
    k.geo("plaster", new THREE.SphereGeometry(r, 12, 10), f.at(centre + a, y, out(5.2)), c, { line: LINE.seam });
    k.cyl("wood", f.at(centre + a, 1, out(5.2)), 0.16, 0.2, 2.2, "#5C3D24", { seg: 8 });
  }
  skyCard(k, f.at(centre, 3.2, out(8.1)), f.size(24, 10, 0.05));
};

// ---- Exteriors ------------------------------------------------------------------
// A set with room: null. Everything here is placed along a road that runs along z, through
// the world origin. A road surface is y 0, so anyone standing on it is on the ground.

export type RoadSide = -1 | 1;

export type GroundArea = { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };

/** The ground under everything, out past the haze. Its top sits just under the road. */
export const groundPlane = (k: Kit, opts: { readonly centre?: readonly [number, number]; readonly size?: number; readonly colour?: string } = {}) => {
  const [x, z] = opts.centre ?? [0, -20];
  const size = opts.size ?? 170;
  k.box("ground", [x, -0.07, z], [size, 0.1, size], opts.colour ?? "#C8AE88", { line: LINE.none, noWear: true });
};

/** A strip of road along z. Its top is y 0. */
export const roadStrip = (k: Kit, area: GroundArea, colour = "#6E6D73") => {
  k.box("road", [(area.x0 + area.x1) / 2, -0.04, (area.z0 + area.z1) / 2], [area.x1 - area.x0, 0.08, area.z1 - area.z0], colour, { line: LINE.none, noWear: true });
};

/** An open drain along a road edge: two concrete lips and a dark channel between them. */
export const roadDrain = (k: Kit, o: { readonly x: number; readonly z0: number; readonly z1: number; readonly width?: number; readonly concrete?: string; readonly bed?: string }) => {
  const w = o.width ?? 0.5;
  const zc = (o.z0 + o.z1) / 2;
  const len = o.z1 - o.z0;
  const concrete = o.concrete ?? "#B3AEA2";
  for (const edge of [o.x - w / 2, o.x + w / 2]) k.box("plaster", [edge, 0.02, zc], [0.11, 0.1, len], concrete, { tex: 0.7, line: LINE.seam });
  k.box("plaster", [o.x, -0.006, zc], [w - 0.1, 0.012, len], o.bed ?? "#2C2A2C", { line: LINE.none, noWear: true });
};

/** Planks laid over a drain, where a path crosses it. */
export const plankBridge = (k: Kit, o: { readonly x: number; readonly z: number; readonly width?: number; readonly length?: number; readonly colour?: string }) => {
  const width = o.width ?? 1.1;
  const length = o.length ?? 0.92;
  const planks = 7;
  for (let i = 0; i < planks; i++) {
    const z = o.z + (i - (planks - 1) / 2) * (width / planks);
    k.box("wood", [o.x, 0.09, z], [length, 0.035, (width / planks) * 0.94], shade(o.colour ?? "#7A5A3C", 0.84 + (i % 3) * 0.1), { tex: 1.2, rot: [0, 0.015 * (i % 2 ? 1 : -1), 0], line: LINE.seam });
  }
};

/** Small stones lying on the ground. */
export const pebbles = (k: Kit, area: GroundArea, count: number, seed: number, colours: readonly string[] = ["#A89A86", "#8E8272", "#C2B6A2"]) => {
  const r = rand(seed);
  for (let i = 0; i < count; i++) {
    const size = 0.02 + r() * r() * 0.06;
    const g = new THREE.IcosahedronGeometry(1, 0);
    g.scale(size * (0.8 + r() * 0.6), size * (0.4 + r() * 0.3), size * (0.8 + r() * 0.6));
    k.geo("plaster", g, [area.x0 + r() * (area.x1 - area.x0), size * 0.25, area.z0 + r() * (area.z1 - area.z0)], colours[Math.floor(r() * colours.length)], { rot: [r(), r() * 6, r()], line: LINE.seam });
  }
};

/**
 * A bank of earth right in front of the lens, for a close-up that ends at the waist: it hides the
 * cut where the legs would be and gives the caption dark ground to sit on. Use it in shot.build.
 * Keep the colour nearly neutral so the rig decides whether it reads cool or warm. depth is world
 * units from the lens, about 1.3 for a close-up.
 */
export const nearBank = (ndcX: number, depth: number, colour = "#47443E") => (k: Kit, first: Pose) => {
  const lump = (r: number, flat: number, seed: number) => {
    const g = new THREE.IcosahedronGeometry(1, 2);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const b = 1 + 0.2 * Math.sin(x * 5 + seed) * Math.cos(z * 4 + seed * 2) + 0.1 * Math.sin(y * 11 + seed * 3);
      p.setXYZ(i, x * b * r, y * b * r * flat, z * b * r);
    }
    g.computeVertexNormals();
    return g;
  };
  const [x, y, z] = atScreen(first, ndcX, -0.9, depth);
  const v = Math.tan((first.fov * Math.PI) / 360) * depth;
  const r = (0.58 * v) / 0.62;
  k.geo("plaster", new THREE.IcosahedronGeometry(1, 3).scale(r * 1.5, r * 0.62, r), [x, y, z], colour, { line: LINE.ridge });
  const heading = Math.atan2(first.look[2] - first.pos[2], first.look[0] - first.pos[0]);
  const dirX = Math.cos(heading + Math.PI / 2);
  const dirZ = Math.sin(heading + Math.PI / 2);
  let seed = 1234567 + Math.floor(Math.abs(first.pos[0] * 9173 + first.pos[2] * 4177));
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 90; i++) {
    const u = (rnd() - 0.5) * 1.9;
    const w = rnd() * 0.9;
    const c = 1 - u * u - w * w;
    if (c <= 0.02) continue;
    const size = 0.006 + rnd() * rnd() * 0.02;
    k.geo("plaster", lump(size, 0.72, rnd() * 9), [x + dirX * u * r * 1.5 - Math.cos(heading) * w * r, y + r * 0.62 * Math.sqrt(c) + size * 0.3, z + dirZ * u * r * 1.5 - Math.sin(heading) * w * r], rnd() > 0.6 ? "#4A3A28" : rnd() > 0.5 ? "#3E2F20" : "#332618", { line: LINE.seam });
  }
};

/** Tufts of grass: a few thin blades leaning out from one root. */
export const weeds = (k: Kit, area: GroundArea, count: number, seed: number, colours: readonly string[] = ["#7E9A46", "#5F8A40", "#9AA850", "#6E8E3C"]) => {
  const r = rand(seed);
  for (let i = 0; i < count; i++) {
    const x = area.x0 + r() * (area.x1 - area.x0);
    const z = area.z0 + r() * (area.z1 - area.z0);
    const blades = 4 + Math.floor(r() * 4);
    const colour = colours[Math.floor(r() * colours.length)];
    for (let b = 0; b < blades; b++) {
      const h = 0.1 + r() * 0.2;
      const lean = 0.08 + r() * 0.5;
      const turn = r() * Math.PI * 2;
      const [tx, tz] = [Math.cos(turn) * lean, Math.sin(turn) * lean];
      const g = new THREE.ConeGeometry(0.012 + r() * 0.012, h, 4);
      const verts = g.getAttribute("position") as THREE.BufferAttribute;
      g.setAttribute("aSway", new THREE.Float32BufferAttribute(Array.from({ length: verts.count }, (_, v) => Math.max(0, (verts.getY(v) + h / 2) / h) * 0.45), 1));
      k.geo("plaster", g, [x - Math.sin(tz) * Math.cos(tx) * (h / 2), Math.cos(tz) * Math.cos(tx) * (h / 2), z + Math.sin(tx) * (h / 2)], colour, { rot: [tx, 0, tz], line: LINE.none });
    }
  }
};

/** Fallen leaves, flat on the ground. */
export const fallenLeaves = (k: Kit, area: GroundArea, count: number, seed: number, colours: readonly string[] = ["#A87A3E", "#7E8A3E", "#B8923E", "#8A5A2E"]) => {
  const r = rand(seed);
  for (let i = 0; i < count; i++) {
    const g = new THREE.CircleGeometry(1, 12);
    g.scale(0.05 + r() * 0.05, 0.012 + r() * 0.018, 1);
    k.geo("paper", g, [area.x0 + r() * (area.x1 - area.x0), 0.006, area.z0 + r() * (area.z1 - area.z0)], colours[Math.floor(r() * colours.length)], { rot: [-Math.PI / 2, 0, r() * 6], line: LINE.none });
  }
};

/** A low wall along z. Open blockwork in the bays named by `roster`, and `gaps` left open. */
export const blockWall = (
  k: Kit,
  o: {
    readonly x: number;
    readonly z0: number;
    readonly z1: number;
    readonly height?: number;
    readonly colour: string;
    readonly cap?: string;
    readonly roster?: readonly number[];
    readonly gaps?: readonly (readonly [number, number])[];
    readonly bay?: number;
  },
) => {
  const H = o.height ?? 1.45;
  const T = 0.16;
  const cap = o.cap ?? shade(o.colour, 0.76);
  const count = Math.max(1, Math.round((o.z1 - o.z0) / (o.bay ?? 2.1)));
  const stride = (o.z1 - o.z0) / count;
  const open = (a: number, b: number) => (o.gaps ?? []).some(([g0, g1]) => b > g0 + 0.001 && a < g1 - 0.001);
  const wallAt = (a: number, y: number, n: number): V3 => [o.x + n, y, a];
  const pier = (a: number) => {
    k.box("plaster", wallAt(a, (H + 0.14) / 2, 0), [0.3, H + 0.14, 0.3], o.colour, { tex: 0.5, line: LINE.ridge });
    k.box("plaster", wallAt(a, H + 0.19, 0), [0.38, 0.1, 0.38], cap, { line: LINE.ridge });
  };
  for (let i = 0; i < count; i++) {
    const a0 = o.z0 + i * stride;
    const a1 = a0 + stride;
    if (open(a0, a1)) continue;
    const mid = (a0 + a1) / 2;
    const openwork = (o.roster ?? []).indexOf(i) >= 0;
    const solidTo = openwork ? H * 0.5 : H;
    k.box("plaster", wallAt(mid, solidTo / 2, 0), [T, solidTo, stride], o.colour, { tex: 0.5, noWear: true, line: LINE.seam });
    if (openwork) {
      // Hollow blocks: a grid of bars, so the sun comes through the holes.
      const cell = 0.26;
      const rows = Math.max(1, Math.round((H - solidTo) / cell));
      const cols = Math.max(1, Math.round(stride / cell));
      const pale = shade(o.colour, 1.05);
      for (let r = 0; r <= rows; r++) k.box("plaster", wallAt(mid, solidTo + (r * (H - solidTo)) / rows, 0), [T, 0.045, stride], pale, { tex: 0.7, line: LINE.seam });
      for (let c = 1; c < cols; c++) k.box("plaster", wallAt(a0 + (c * stride) / cols, (solidTo + H) / 2, 0), [T, H - solidTo, 0.045], pale, { tex: 0.7, line: LINE.seam });
    }
    k.box("plaster", wallAt(mid, H + 0.02, 0), [T + 0.08, 0.06, stride], cap, { line: LINE.seam });
    if (!open(a0 - stride, a0)) pier(a0);
    if (i === count - 1 || open(a1, a1 + stride)) pier(a1);
  }
};

export type HouseOpts = {
  /** Which side of the road it stands on: -1 left, 1 right. */
  readonly side: RoadSide;
  /** World x of the front wall. */
  readonly x: number;
  /** Along the road. */
  readonly z0: number;
  readonly z1: number;
  readonly depth?: number;
  readonly wallH?: number;
  /** How far the ridge stands above the top of the wall. */
  readonly rise?: number;
  /** "along" keeps the ridge parallel to the road. "across" faces the gable to the road. */
  readonly ridge?: "along" | "across";
  readonly wall: string;
  readonly trim: string;
  readonly door: string;
  readonly roof: string;
  /** Where along the front, as shares from z0. Default two windows. */
  readonly windows?: readonly number[];
  readonly doorAt?: number;
  /** A lean-to on posts over the front. */
  readonly porch?: boolean;
};

/** A house whose front faces the road, in plaster, with a tiled roof, windows and a door. */
export const houseFront = (k: Kit, o: HouseOpts) => {
  const width = o.z1 - o.z0;
  const zc = (o.z0 + o.z1) / 2;
  const depth = o.depth ?? 6;
  const H = o.wallH ?? 3.3;
  const rise = o.rise ?? 1.7;
  const over = 0.42;
  const side = o.side;
  // `a` along the road, `y` up, `n` out from the front wall toward the road.
  const at = (a: number, y: number, n: number): V3 => [o.x - side * n, y, a];
  const size = (sa: number, sy: number, sn: number): V3 => [sn, sy, sa];
  const seam = { tex: 0.4, noWear: true, line: LINE.seam } as const;

  k.box("plaster", at(zc, H / 2, -depth / 2), size(width, H, depth), o.wall, seam);
  k.box("plaster", at(zc, 0.2, 0.02), size(width + 0.05, 0.4, 0.05), shade(o.wall, 0.58), { tex: 0.6, line: LINE.ridge });

  const framed = (a: number, y0: number, y1: number, w: number, frame: number) => {
    const my = (y0 + y1) / 2;
    k.box("wood", at(a, y1 + frame / 2, 0.035), size(w + frame * 2, frame, 0.07), o.trim, { tex: 1.2, line: LINE.ridge });
    k.box("wood", at(a - w / 2 - frame / 2, my, 0.035), size(frame, y1 - y0, 0.07), o.trim, { tex: 1.2, line: LINE.ridge });
    k.box("wood", at(a + w / 2 + frame / 2, my, 0.035), size(frame, y1 - y0, 0.07), o.trim, { tex: 1.2, line: LINE.ridge });
  };
  (o.windows ?? [0.22, 0.78]).forEach((share, i) => {
    const a = o.z0 + width * share;
    const [w, y0, y1] = [1.16, 1.05, 2.42];
    k.box("glass", at(a, (y0 + y1) / 2, 0.012), size(w, y1 - y0, 0.02), i % 2 ? "#33506A" : "#2C4254", { line: LINE.none });
    // A pale curtain behind the glass, and the cross of the frame.
    k.box("paper", at(a - w * 0.26, (y0 + y1) / 2, 0.024), size(w * 0.42, y1 - y0, 0.006), "#D9CFB9", { line: LINE.none });
    k.box("wood", at(a, (y0 + y1) / 2, 0.05), size(0.05, y1 - y0, 0.04), o.trim, { tex: 1.2, line: LINE.seam });
    k.box("wood", at(a, y0 + (y1 - y0) * 0.6, 0.05), size(w, 0.05, 0.04), o.trim, { tex: 1.2, line: LINE.seam });
    framed(a, y0, y1, w, 0.09);
    k.box("wood", at(a, y0 - 0.05, 0.08), size(w + 0.3, 0.1, 0.16), shade(o.trim, 1.25), { tex: 1.2, line: LINE.ridge });
  });
  const doorA = o.z0 + width * (o.doorAt ?? 0.5);
  const [doorW, doorH] = [1.04, 2.42];
  k.box("wood", at(doorA, doorH / 2, 0.03), size(doorW, doorH, 0.05), o.door, { tex: 1, line: LINE.ridge });
  for (const y of [0.72, 1.74]) k.box("wood", at(doorA, y, 0.06), size(doorW * 0.72, 0.72, 0.012), shade(o.door, 1.22), { tex: 1.1, line: LINE.seam });
  k.box("metal", at(doorA - doorW * 0.36, 1.15, 0.08), size(0.05, 0.14, 0.04), "#C4A652", { line: LINE.none });
  framed(doorA, 0, doorH, doorW, 0.1);

  const roof = { tex: 0.55, noWear: true, line: LINE.seam } as const;
  const trimBoard = { tex: 1.1, line: LINE.ridge } as const;
  if ((o.ridge ?? "along") === "along") {
    const tan = rise / (depth / 2);
    const ang = Math.atan(tan);
    const len = (depth / 2 + over) / Math.cos(ang);
    const eaveY = H - over * tan;
    const midY = (H + rise + eaveY) / 2;
    const span = width + over * 1.6;
    k.box("roof", at(zc, midY, (over - depth / 2) / 2), size(span, 0.06, len), o.roof, { ...roof, rot: [0, 0, side * ang] });
    k.box("roof", at(zc, midY, -depth * 0.75 - over / 2), size(span, 0.06, len), o.roof, { ...roof, rot: [0, 0, -side * ang] });
    k.box("roof", at(zc, H + rise + 0.03, -depth / 2), size(span + 0.04, 0.1, 0.2), shade(o.roof, 0.72), { ...roof, line: LINE.ridge });
    k.box("wood", at(zc, eaveY - 0.08, over + 0.02), size(span, 0.18, 0.04), o.trim, trimBoard);
    const tri = new THREE.Shape([new THREE.Vector2(-depth / 2, 0), new THREE.Vector2(depth / 2, 0), new THREE.Vector2(0, rise)]);
    const gable = new THREE.ExtrudeGeometry(tri, { depth: 0.08, bevelEnabled: false });
    for (const z of [o.z0, o.z1 - 0.08]) k.geo("plaster", gable, [o.x + side * (depth / 2), H, z], o.wall, { tex: 0.4, line: LINE.seam });
  } else {
    const half = width / 2;
    const tan = rise / half;
    const ang = Math.atan(tan);
    const len = (half + over) / Math.cos(ang);
    const eaveY = H - over * tan;
    const midY = (H + rise + eaveY) / 2;
    const xc = o.x + side * (depth / 2);
    const span = depth + over * 1.6;
    k.box("roof", [xc, midY, (o.z0 - over + zc) / 2], [span, 0.06, len], o.roof, { ...roof, rot: [-ang, 0, 0] });
    k.box("roof", [xc, midY, (o.z1 + over + zc) / 2], [span, 0.06, len], o.roof, { ...roof, rot: [ang, 0, 0] });
    k.box("roof", [xc, H + rise + 0.03, zc], [span + 0.04, 0.1, 0.2], shade(o.roof, 0.72), { ...roof, line: LINE.ridge });
    const tri = new THREE.Shape([new THREE.Vector2(-half, 0), new THREE.Vector2(half, 0), new THREE.Vector2(0, rise)]);
    const gable = new THREE.ExtrudeGeometry(tri, { depth: 0.08, bevelEnabled: false });
    k.geo("plaster", gable, [o.x - (side > 0 ? 0 : 0.08), H, zc], o.wall, { rot: [0, Math.PI / 2, 0], tex: 0.4, line: LINE.seam });
    // The barge boards up the gable.
    for (const s of [-1, 1]) k.box("wood", at(zc + (s * (half + over)) / 2, (H + rise + eaveY) / 2 - 0.02, 0.1), size(len, 0.14, 0.05), o.trim, { ...trimBoard, rot: [s * ang, 0, 0] });
  }

  if (o.porch) {
    const reach = 1.5;
    const beamY = 2.62;
    const slope = Math.atan((H - beamY) / reach);
    const roofLen = (reach + 0.28) / Math.cos(slope);
    for (const a of [o.z0 + 0.3, zc, o.z1 - 0.3]) k.box("wood", at(a, beamY / 2, reach), size(0.14, beamY, 0.14), o.trim, trimBoard);
    k.box("wood", at(zc, beamY + 0.06, reach), size(width, 0.14, 0.1), o.trim, trimBoard);
    k.box("roof", at(zc, (H + beamY) / 2 - 0.02, reach / 2 + 0.14), size(width + 0.3, 0.05, roofLen), o.roof, { ...roof, rot: [0, 0, side * slope] });
  }
};

/** A plain box of a house with a pitched roof and no detail, for the far distance. */
export const farHouse = (k: Kit, at: readonly [number, number], o: { readonly width?: number; readonly depth?: number; readonly wallH?: number; readonly wall: string; readonly roof: string; readonly turn?: number }) => {
  const [x, z] = at;
  const [w, d, H] = [o.width ?? 5, o.depth ?? 5, o.wallH ?? 3];
  const rise = d * 0.34;
  const rot = o.turn ?? 0;
  k.box("plaster", [x, H / 2, z], [w, H, d], o.wall, { tex: 0.3, noWear: true, line: LINE.seam, rot: [0, rot, 0] });
  const tilt = Math.atan2(rise, d / 2);
  const len = Math.hypot(rise, d / 2) + 0.3;
  for (const s of [-1, 1]) {
    const dz = (s * d) / 4;
    k.box("roof", [x + Math.sin(rot) * dz, H + rise / 2, z + Math.cos(rot) * dz], [w + 0.5, 0.08, len], o.roof, { tex: 0.5, noWear: true, line: LINE.seam, rot: [s * tilt, rot, 0] });
  }
};

/** The hazy edge of the world, all the way round: hills, then a broken line of trees. */
export const horizonRing = (k: Kit, o: { readonly hills?: readonly string[]; readonly trees?: readonly string[]; readonly seed?: number; readonly clear?: (x: number, z: number) => boolean } = {}) => {
  const r = rand(o.seed ?? 3);
  const hills = o.hills ?? ["#7E9C92", "#6F8F8A", "#8AA69A"];
  const trees = o.trees ?? ["#5E8A58", "#4C7A4E", "#6E9A5E", "#40704A"];
  for (let i = 0; i < 18; i++) {
    const a = ((i + r() * 0.7) / 18) * Math.PI * 2;
    const R = 64 + r() * 9;
    const g = new THREE.SphereGeometry(1, 12, 8);
    const wide = 15 + r() * 14;
    g.scale(wide, 7 + r() * 10, wide * 0.6);
    k.geo("plaster", g, [Math.sin(a) * R, -1, Math.cos(a) * R], hills[i % hills.length], { rot: [0, a, 0], line: LINE.none });
  }
  for (let i = 0; i < 110; i++) {
    const a = r() * Math.PI * 2;
    const R = 40 + r() * 16;
    const [x, z] = [Math.sin(a) * R, Math.cos(a) * R];
    const s = 2.4 + r() * 2.4;
    if (o.clear?.(x, z)) continue;
    const g = new THREE.SphereGeometry(1, 10, 7);
    g.scale(s, s * (0.8 + r() * 0.5), s);
    k.geo("plaster", g, [x, s * 0.7 + 0.4, z], trees[Math.floor(r() * trees.length)], { line: LINE.none });
  }
};

/** A round, soft-cornered mass of leaves. Its normals stay smooth, so it shades like one thing. */
const leafBlob = (radius: number, flatten: number, seed: number, detail = 1) => {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  const n = g.getAttribute("normal") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const bump = 1 + 0.15 * Math.sin(x * 5.1 + seed) * Math.cos(y * 4.3 + seed * 1.7) + 0.1 * Math.sin(z * 7.7 + seed * 2.3);
    p.setXYZ(i, x * bump * radius, y * bump * radius * flatten, z * bump * radius);
    n.setXYZ(i, x, y / flatten, z);
  }
  g.normalizeNormals();
  return g;
};

/** A leafy tree: a bent trunk, a few limbs, and a heap of soft masses that throw a real shadow. */
export const leafyTree = (k: Kit, at: readonly [number, number], o: { readonly height?: number; readonly spread?: number; readonly seed?: number; readonly leaves?: readonly string[]; readonly bark?: string; readonly detail?: number } = {}) => {
  const [x, z] = at;
  const H = o.height ?? 4.6;
  const S = o.spread ?? 2.5;
  const r = rand(o.seed ?? 5);
  const bark = o.bark ?? "#5E4632";
  const leaves = o.leaves ?? ["#508342", "#5F9445", "#7BA94E", "#90BA55", "#9CC35F"];
  const lean = (r() - 0.5) * 0.08;
  k.cyl("wood", [x, H * 0.42, z], 0.14, 0.24, H * 0.84, bark, { seg: 10, line: LINE.ridge, rot: [lean, 0, -lean], tex: 1.6 });
  for (let i = 0; i < 4; i++) {
    const a = r() * Math.PI * 2;
    const tilt = 0.5 + r() * 0.5;
    const len = H * (0.32 + r() * 0.16);
    k.cyl("wood", [x + Math.cos(a) * Math.sin(tilt) * len * 0.5, H * 0.72 + Math.cos(tilt) * len * 0.5, z + Math.sin(a) * Math.sin(tilt) * len * 0.5], 0.05, 0.11, len, bark, { seg: 7, line: LINE.seam, rot: [Math.sin(a) * tilt, 0, -Math.cos(a) * tilt], tex: 1.6 });
  }
  // A few big masses inside, so nothing shows through, then a shell of small ones for a broken edge.
  const centreY = H + S * 0.42;
  for (let i = 0; i < 8; i++) {
    const a = r() * Math.PI * 2;
    const out = S * 0.32 * r();
    k.geo("plaster", leafBlob(S * (0.36 + r() * 0.2), 0.84, r() * 9), [x + Math.cos(a) * out, centreY + (r() - 0.4) * S * 0.36, z + Math.sin(a) * out], leaves[3], { line: LINE.none });
  }
  const shell = 36 + Math.floor(S * 5);
  for (let i = 0; i < shell; i++) {
    const a = r() * Math.PI * 2;
    const tilt = Math.acos(-0.12 + r() * 1.08);
    const [px, py, pz] = [Math.sin(tilt) * Math.cos(a) * S, Math.cos(tilt) * S * 0.74, Math.sin(tilt) * Math.sin(a) * S];
    const blobR = S * (0.13 + r() * 0.16);
    // Lighter toward the top, where the sun reaches.
    const tone = Math.min(leaves.length - 1, Math.max(0, Math.floor((py / S + 0.1) * 2.6 + r() * 2.2)));
    k.geo("plaster", leafBlob(blobR, 0.82 + r() * 0.22, r() * 9, o.detail ?? 1), [x + px, centreY + py, z + pz], leaves[tone], { line: LINE.seam });
  }
};

/** Where a pole's three wires are held, for a cable to start from. */
export const poleWires = (at: readonly [number, number], height = 7.3): readonly V3[] => {
  const [x, z] = at;
  const y = height - 0.5;
  return [
    [x - 0.62, y + 0.12, z],
    [x, y + 0.12, z],
    [x + 0.62, y + 0.12, z],
  ];
};

/** A power pole in concrete, with a cross arm, three insulators and a grey can. */
export const utilityPole = (k: Kit, at: readonly [number, number], o: { readonly height?: number; readonly colour?: string; readonly can?: boolean } = {}) => {
  const [x, z] = at;
  const H = o.height ?? 7.3;
  const colour = o.colour ?? "#A8A49A";
  const armY = H - 0.5;
  k.cyl("plaster", [x, H / 2, z], 0.075, 0.13, H, colour, { seg: 10, line: LINE.ridge, tex: 0.5 });
  k.box("metal", [x, armY, z], [1.6, 0.09, 0.09], "#3A3638", { line: LINE.ridge });
  for (const dx of [-0.62, 0, 0.62]) {
    k.cyl("glaze", [x + dx, armY + 0.09, z], 0.03, 0.045, 0.1, "#D8D2C4", { seg: 8, line: LINE.seam });
    k.cyl("metal", [x + dx, armY + 0.15, z], 0.012, 0.012, 0.06, "#3A3638", { seg: 6, line: LINE.none });
  }
  if (o.can !== false) {
    k.cyl("metal", [x + 0.25, armY - 1.1, z], 0.19, 0.19, 0.74, "#7C8488", { seg: 12, line: LINE.ridge });
    k.box("metal", [x + 0.12, armY - 1.1, z], [0.1, 0.5, 0.2], "#3A3638", { line: LINE.seam });
  }
};

/** A wire with a sag, as one thin tube. Real geometry, so it throws a shadow and blurs with its distance. */
export const cable = (k: Kit, a: V3, b: V3, sag = 0.5, o: { readonly radius?: number; readonly colour?: string } = {}) => {
  const points = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t);
  });
  const curve = new THREE.CatmullRomCurve3(points);
  k.geo("metal", new THREE.TubeGeometry(curve, 32, o.radius ?? 0.015, 5, false), [0, 0, 0], o.colour ?? "#26222A", { line: LINE.none });
};
