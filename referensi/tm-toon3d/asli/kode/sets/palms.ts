import * as THREE from "three";
import type { Kit } from "../world/rich/kit";
import { LINE } from "../world/rich/kit";
import { fallenLeaves, groundPlane, horizonRing, pebbles, weeds } from "../world/rich/parts";
import type { SetDef, V3 } from "../world/rich/set";

/**
 * A planted palm garden. An outdoor example with moving leaves: a clearing round the world
 * origin, palms closing in on every heading, and a lane left open toward the lens.
 *
 * Light it with one of the EXTERIOR_MOON presets at night, or EXTERIOR_SHADE_DAY by day.
 * Its fronds carry aSway, so `leafWind` below moves them. See references/building-sets.md.
 */

const rand = (seed: number) => {
  let a = seed * 2654435761;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** A saw-edged frond along +x, arching up and then over. Both sides, so it never culls. Pass moves false for one lying on the ground. */
export const frond = (len: number, rise: number, droop: number, width: number, moves = true) => {
  const N = 16;
  const pos: number[] = [];
  const idx: number[] = [];
  const give: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    // The tip takes the wind, the stem stays. A short frond moves less than a long one.
    const g = moves ? Math.pow(t, 1.6) * Math.min(1, len / 2) : 0;
    give.push(g, g, g);
    const x = len * t;
    const y = rise * t - droop * t * t;
    const w = width * Math.sin(Math.PI * Math.min(1, Math.pow(t, 0.7) * 0.98 + 0.02)) * (i % 2 ? 0.82 : 1);
    pos.push(x, y, 0, x, y - w * 0.3, w, x, y - w * 0.3, -w);
  }
  for (let i = 0; i < N; i++) {
    const c = i * 3;
    const n = (i + 1) * 3;
    for (const [a, b] of [[c + 1, n + 1], [c + 2, n + 2]]) idx.push(c, a, n, a, b, n, c, n, a, a, n, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aSway", new THREE.Float32BufferAttribute(give, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const GREENS = ["#35573E", "#3F6848", "#4C7A50", "#2C4A38"];
const BARK = "#4A4234";

export const palm = (k: Kit, x: number, z: number, height: number, seed: number) => {
  const r = rand(seed);
  const lean: V3 = [(r() - 0.5) * 0.05, 0, (r() - 0.5) * 0.05];
  k.cyl("wood", [x, height / 2, z], 0.3, 0.44, height, BARK, { seg: 10, line: LINE.ridge, rot: lean, tex: 1.4 });
  // The cut bases of old fronds, climbing the trunk.
  const stubs = Math.round(height * 7);
  for (let i = 0; i < stubs; i++) {
    const a = i * 2.399 + r();
    const y = 0.9 + ((height - 0.9) * i) / stubs;
    k.box("wood", [x + Math.cos(a) * 0.38, y, z + Math.sin(a) * 0.38], [0.2 + r() * 0.16, 0.1, 0.2], i % 3 ? "#544A38" : "#3C3628", { rot: [0, -a, 0.5 + r() * 0.5], line: LINE.seam });
  }
  // Roots spreading where the trunk meets the ground.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r();
    const len = 0.7 + r() * 0.5;
    const tilt = 1.36;
    k.cyl("wood", [x + Math.cos(a) * (0.36 + Math.sin(tilt) * len * 0.5), Math.cos(tilt) * len * 0.5 + 0.03, z + Math.sin(a) * (0.36 + Math.sin(tilt) * len * 0.5)], 0.025, 0.09, len, "#3A3226", { seg: 6, line: LINE.seam, rot: [Math.sin(a) * tilt, 0, -Math.cos(a) * tilt], tex: 1.4 });
  }
  // Old fronds hanging dead below the crown.
  for (let i = 0; i < 7; i++) {
    k.geo("plaster", frond(2.2 + r() * 0.9, -0.3, 2.3 + r(), 0.24), [x, height - 0.35, z], i % 2 ? "#6A5A38" : "#57492E", { rot: [0, r() * 6.28, 0], line: LINE.seam });
  }
  const crown = 32;
  for (let i = 0; i < crown; i++) {
    const a = i * 2.399 + r() * 0.3;
    const old = i / crown;
    const len = 3.0 + r() * 1.3;
    const rise = 2.6 - old * 3.1 + r() * 0.5;
    const droop = 1.5 + old * 1.4 + r() * 0.5;
    k.geo("plaster", frond(len, rise, droop, 0.42 + r() * 0.12), [x, height - 0.05, z], GREENS[Math.floor(r() * GREENS.length)], { rot: [0, a, 0], line: LINE.seam });
  }
};

/** A clump of fern at the foot of things. */
export const fern = (k: Kit, x: number, z: number, seed: number, scale = 1) => {
  const r = rand(seed);
  for (let i = 0; i < 10; i++) {
    const len = (0.75 + r() * 0.6) * scale;
    k.geo("plaster", frond(len, (0.55 + r() * 0.5) * scale, 0.85 * scale, 0.12 * scale), [x, 0.02, z], ["#2E5A3A", "#3B6A44", "#264C34", "#47764A"][Math.floor(r() * 4)], { rot: [0, i * 2.399 + r(), 0], line: LINE.seam });
  }
};

/** Dead fronds lying on the ground, brown and dry. They do not move. */
const deadFrond = (k: Kit, x: number, z: number, yaw: number, seed: number) => {
  const r = rand(seed);
  k.geo("plaster", frond(2.6 + r() * 1.4, 0.05, 0.02, 0.3, false), [x, 0.05, z], r() > 0.5 ? "#6E5A36" : "#7E6840", { rot: [0, yaw, 0], line: LINE.seam });
};

const build = (k: Kit) => {
  // Nearly neutral on purpose: the moon makes it cool and a lamp makes it warm. See references/light-rigs.md.
  groundPlane(k, { centre: [0, -10], size: 170, colour: "#37352F" });
  const area = (x0: number, x1: number, z0: number, z1: number) => ({ x0, x1, z0, z1 });
  const brown = ["#5E4A2A", "#6E5832", "#4A3A22", "#7E6A3A", "#3E4A2C"];
  fallenLeaves(k, area(-10, -2.4, -9, 8), 420, 51, brown);
  fallenLeaves(k, area(2.6, 10, -9, 8), 420, 53, brown);
  fallenLeaves(k, area(-2.4, 2.6, -9, -2.2), 220, 55, brown);
  fallenLeaves(k, area(-2.6, 2.6, 0.4, 8), 150, 57, ["#54422A", "#4A3A24", "#3E3320"]);
  weeds(k, area(-9, -2.6, -6, 5), 90, 7, ["#3E5A38", "#2F4C33", "#4A6840"]);
  weeds(k, area(2.8, 9, -6, 5), 90, 13, ["#3E5A38", "#2F4C33", "#4A6840"]);
  weeds(k, area(-9, 9, -20, -6), 180, 19, ["#37523A", "#2C4632"]);
  pebbles(k, area(-3, 3, -2, 3), 40, 21, ["#6A5E4C", "#54493A"]);

  // The planted rows, clear round the middle and clear down the way the lens looks.
  const r = rand(41);
  for (let ix = -4; ix <= 4; ix++) {
    for (let iz = -6; iz <= 6; iz++) {
      const x = ix * 4.7 + (iz % 2 ? 2.35 : 0) + (r() - 0.5) * 0.5;
      const z = iz * 4.4 - 3.4 + (r() - 0.5) * 0.5;
      if (Math.hypot(x, z + 0.6) < 3.8) continue;
      if (z > 2 && z < 9) continue;
      palm(k, x, z, 5.4 + r() * 1.6, 100 + ix * 13 + iz * 7);
    }
  }
  deadFrond(k, -2.2, -4.4, 0.2, 17);
  deadFrond(k, 3.4, -5.2, 1.4, 19);
  // Ferns along the edges of the clearing and round the trunks.
  const fr = rand(91);
  for (let i = 0; i < 90; i++) {
    const x = (fr() - 0.5) * 24;
    const z = -11 + fr() * 20;
    if (Math.hypot(x, z + 0.6) < 2.6 || (Math.abs(x - 0.4) < 2.3 && z > -0.2) || (z > 1 && x > -3.6 && x < 9.5)) continue;
    fern(k, x, z, 200 + i, 0.75 + fr() * 0.8);
  }
  horizonRing(k, { seed: 9, hills: ["#14281F", "#182E25"], trees: ["#102119", "#16291F"] });
};

export const PALMS: SetDef = {
  id: "palms",
  room: null,
  openings: [],
  skyFrom: [-0.14, 0, -0.99],
  leafWind: 0.17,
  practicals: [],
  seats: {
    left: [-1.4, 1.55, 0],
    right: [1.4, 1.55, 0],
    middle: [0, 1.55, 0.6],
    far: [0.6, 1.55, -5.5],
  },
  marks: {
    lens: [0.2, 1.4, 6.4],
    horizon: [0, 1.6, -12],
    side: [9, 1.6, 0.4],
  },
  table: null,
  palette: {},
  build,
  bounceAt: [0, 1.4, 0],
  matOpts: {
    plaster: { grime: 0.3, grimeHigh: 0, mottle: 0.5 },
    wood: { grime: 0.3, grimeHigh: 0 },
  },
  contacts: [],
};
