import { useLayoutEffect, useMemo, useRef } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import {
  ACT,
  Act,
  Aim,
  CastEntry,
  compileActor,
  FaceMark,
  Hand,
  Kind,
  Look,
  LookPoint,
  Mood,
  Mouth,
  perform,
  Prop,
  Actor,
  RigState,
  Role,
  Span,
  Stage,
  turnOf,
  V3,
} from "./acting";
import { LightPool } from "./lighting";
import { useRigState } from "./Paint";
import { INK } from "./Toon";
import type { WalkPlan } from "./walk";

export type { Act, CastEntry, Kind, Look, Mood, Role, Span } from "./acting";

/** A table centred on the world origin, for hands that rest on it. */
export type TableDef = {
  readonly halfX: number;
  readonly halfZ: number;
  readonly top: number;
  readonly reach: number;
  readonly handSpread: number;
  readonly bowlShare?: number;
};

/** Everything a name can point at in this shot: cast ids, seats and marks. */
export type Places = Readonly<Record<string, V3>>;

// ---------------------------------------------------------------------------
// TUNABLE DRAWING NUMBERS. Rig units are canvas pixels on a figure 960 tall.
// ---------------------------------------------------------------------------
const RIG = {
  /** Height the figure is designed at. `height` in world units maps to this. */
  figure: ACT.figure,
  /** The canvas is wider and taller than the figure so arms and heads have room. */
  width: 1120,
  headroom: 100,
  headR: 138,
  hipY: 640,
  /** Measured up from the hip, along the torso. */
  neck: 224,
  shoulders: 184,
  headUp: 364,
  shoulderX: 80,
  arm: 262,
  limbWidth: 30,
  /** A lighter line either side of a limb, so it reads in the dark. */
  limbEdge: 3,
  /** A short sleeve in the shirt colour, as a share of the arm, so a long reach reads as an arm and not a strap. */
  sleeve: 0.5,
  sleeveWidth: 52,
  sleeveLine: 7,
  handScale: 1.08,
  /** Where a phone stands from the palm holding it, in px: in from the hand's side, and down. */
  phoneInHand: [30, 36],
  speechMouth: 1.2,
  footY: 946,
  /** How much each eye squeezes on the far side of a turned head. */
  farEye: 0.34,
  pitchSlide: 0.3,

  // Face layout. The hairlines sit above browTop, so a raised brow stays on skin.
  eyeY: 16,
  eyeRing: [23, 27],
  eyeWide: [30, 36],
  browGap: 44,
  mouthY: 84,
  browTop: -58,
  browHalo: 18,

  /** Seated: how far the thighs run toward the table, and how thick they are. */
  lapLength: 118,
  lapWidth: 62,
  /** Where the floor meets a seated figure's canvas. */
  seatFootY: 852,

  // Body turn
  /** Torso width in profile, as a share of its front width. */
  sideWidth: 0.68,
  /** Shoulder spread in profile, same. */
  sideShoulders: 0.34,
  /** Leg spread in profile, same. */
  sideLegs: 0.35,
  /** The head sits this far forward of the spine in profile. */
  headForward: 18,
  /** An arm goes behind the torso once the body has turned this far from it. */
  armBehind: 0.35,

  // The lens cheat: people turn toward the camera in close-ups, the way actors do.
  closeFrom: 6.5,
  closeTo: 3.2,
  bodyCheat: 0.25,
  headCheat: 0.5,
  /** With nothing to look at, the head goes this share of the way the body points. */
  headFollow: 0.6,
  /** Past this angle from the lens, in radians, cheats fade out and the back shows. */
  backFrom: 2.1,
  backTo: 2.8,

  // Hair covers the head as it turns away. Radians, and head radii of slide.
  capFrom: 0.52,
  capSpan: 2.44,
  capShift: 2.3,
  /** Extra face slide past profile, in head radii, so it leaves over the edge. */
  backSlide: 1.3,
  /** The hair's edge runs behind the jaw, not under it: the skin window reaches this far past the chin, in head radii. */
  capDrop: 0.3,
  /** Top of the gap in long hair under the chin, in px below the head centre. Hidden behind the head. */
  hairNotch: 96,
  /** A mouth keeps this far inside the jaw, in px, however far the head turns or drops. */
  mouthMargin: 22,
  /** Bottom edge of the mouth's room: this far inside the chin, in px. */
  chinMargin: 14,
  /**
   * The face stops sliding down here, in px, however far the head drops. Past this, looking
   * down is the job of the pupils and lids: the features have run out of face to slide on.
   */
  faceDrop: 15,
  /** The bottom of an eye and the top of the mouth stay this far apart, in px: 10% of the head. */
  faceGap: 28,
  /** Wide eyes are taller, so they sit this much higher and keep the same room above the mouth. */
  wideLift: 12,
  /** The mouth stays this close under the middle of the eyes, in px, so a turned face reads as one shape. */
  mouthUnderEyes: 16,
  /** An eye keeps this far inside the head. Past that it narrows instead of being clipped. */
  eyeMargin: 15,
  /** The narrowest an eye gets at the edge of a turned head. */
  eyeMinSqueeze: 0.5,

  // Hands
  /** Two hands on the table stay at least this far apart on the canvas. */
  handGap: 124,
  /**
   * In a close-up a table behind the billboard lands level with the chin. A hand on it
   * stays at least this far below the shoulder line, and on its own side of the chest.
   */
  closeHandDrop: 170,
  closeHandSide: 44,
  /** A pointing hand sits this far from the shoulder. */
  pointMin: 170,
  pointMax: 272,
  /** A target behind the person keeps at least this share of the full reach, or the arm shrinks to a stub. */
  pointBehind: 0.85,
  /** An arm never crosses its own chest, and only rises this far above the shoulder. */
  pointOut: 90,
  pointUp: 70,
  /** Width of the crossover when a moving camera swaps a pose's side. */
  sideBand: 0.05,
  /** Tie break for a target dead ahead, so a pose never lands half way. */
  sideBias: 0.06,

  // Scene colour, rim and window bars come from Lit in FigureLight.tsx, which re-lights
  // this canvas in its shader. The drawing keeps each person's own colours and only
  // adds the cel shade, turned toward the scene's real light.
  shadeAlpha: 0.16,
  shadeShift: 36,
  /** Phone light on the chin. */
  phoneGlow: 0.42,
  /** Phone light is this much stronger while the phone buzzes. */
  buzzGlow: 1.6,
  /**
   * The window's band of light across the head, in scenes with a window shaft. It is
   * fixed in the room, so a head moves through it. It lands on skin only, under the
   * eyes, and hair stays dark: on hair it reads as a bandage. Alpha is the rig's shaft
   * strength times the pool's reach here plus bandFloor, times bandStrength.
   */
  bandStrength: 2.4,
  /** Share of the band every head gets, however far it sits from the window. */
  bandFloor: 0.45,
  bandMax: 0.85,
  /**
   * The band is the person's own skin, this much brighter. FigureLight finds skin by
   * hue, so a white band would stop being skin and go dark at the edge of the face.
   */
  bandLift: 1.4,
  /** Widest point. It tapers to nothing at both ends, like a streak through a gap. */
  bandWidth: 42,
  /** Rig px, between the eyes (316) and the mouth (384). */
  bandY: 352,
  bandSpread: 22,
  bandSlant: 0.17,

  /**
   * See-through, as a share of the person's fade: none on the head, then the body and
   * legs. Close-ups blend in linear light, so even 2% lifts near-black hair enough to
   * show a face behind it: the head has to stay solid. Heights are shares of the canvas.
   */
  thinFrom: 0.5,
  thinBodyAt: 0.58,
  thinBody: 1,
  thinLegs: 1.7,
} as const;

const W = RIG.width;
const H = RIG.figure + RIG.headroom;
const MOUTH_DARK = "#5A1E2E";
const TONGUE = "#C4505E";
const TEETH = "#FFF8EC";
const SANDAL = "#3E6E9E";
const DOT = "#C9A25E";
const STRIPE = "#1C3A2A";

const EYE_WHITE = "#FFFDF6";
/** The edge of an ink limb. A low value, so only the dark rigs ever notice it. */

type Ctx = CanvasRenderingContext2D;
type Point = readonly [number, number];

const ink = (ctx: Ctx, width = 11) => {
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
};

/**
 * The bend of a noodle limb of fixed length, as the control point of a curve. The
 * bend always goes along `out`, so a hand passing the shoulder cannot flip the arm.
 */
const noodle = (a: Point, b: Point, length: number, bend: number, out: Point): { end: Point; control: Point } => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.max(1, Math.hypot(dx, dy));
  const reach = length * 1.14;
  const end: Point = d > reach ? [a[0] + (dx / d) * reach, a[1] + (dy / d) * reach] : b;
  const span = Math.min(d, reach);
  const h = Math.sqrt(Math.max(0, (length / 2) ** 2 - (span / 2) ** 2)) * Math.abs(bend);
  const mx = (a[0] + end[0]) / 2;
  const my = (a[1] + end[1]) / 2;
  return { end, control: [mx + out[0] * h * 1.2, my + out[1] * h * 1.2] };
};

/** Where an elbow goes: out to the side for positive bends, down and out for negative ones. */
const elbow = (side: number, bend: number): Point => {
  const u = (Math.max(-1, Math.min(1, bend)) + 1) / 2;
  const x = side * (0.55 + 0.45 * u);
  const y = 0.85 - u;
  const d = Math.hypot(x, y);
  return [x / d, y / d];
};

const limbPath = (ctx: Ctx, a: Point, control: Point, end: Point, to = 1) => {
  const c: Point = [a[0] + (control[0] - a[0]) * to, a[1] + (control[1] - a[1]) * to];
  const d: Point = [control[0] + (end[0] - control[0]) * to, control[1] + (end[1] - control[1]) * to];
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.quadraticCurveTo(c[0], c[1], c[0] + (d[0] - c[0]) * to, c[1] + (d[1] - c[1]) * to);
};

const stripeTiles = new Map<string, HTMLCanvasElement>();
/** Sleeves carry the same bands as the shirt, in step with them. */
const stripeCloth = (ctx: Ctx, base: string): string | CanvasPattern => {
  let tile = stripeTiles.get(base);
  if (!tile) {
    tile = document.createElement("canvas");
    tile.width = 1;
    tile.height = 52;
    const c = tile.getContext("2d");
    if (c) {
      c.fillStyle = base;
      c.fillRect(0, 0, 1, 52);
      c.fillStyle = "#243A5A";
      c.fillRect(0, 18.5, 1, 19);
    }
    stripeTiles.set(base, tile);
  }
  return ctx.createPattern(tile, "repeat") ?? base;
};

/** Fills a tapered band along the curve from t0 to t1, widths w0 to w1, grown by extra on every side. */
const taper = (ctx: Ctx, a: Point, c: Point, e: Point, t0: number, t1: number, w0: number, w1: number, extra: number, endCap: boolean) => {
  const N = 18;
  const left: Point[] = [];
  const right: Point[] = [];
  const at = (u: number): Point => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * e[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * e[1]];
  for (let i = 0; i <= N; i++) {
    const u = t0 + ((t1 - t0) * i) / N;
    const dx = 2 * (1 - u) * (c[0] - a[0]) + 2 * u * (e[0] - c[0]);
    const dy = 2 * (1 - u) * (c[1] - a[1]) + 2 * u * (e[1] - c[1]);
    const l = Math.hypot(dx, dy) || 1;
    const half = (w0 + ((w1 - w0) * i) / N) / 2 + extra;
    const p = at(u);
    left.push([p[0] - (dy / l) * half, p[1] + (dx / l) * half]);
    right.push([p[0] + (dy / l) * half, p[1] - (dx / l) * half]);
  }
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (const p of left) ctx.lineTo(p[0], p[1]);
  for (const p of right.reverse()) ctx.lineTo(p[0], p[1]);
  ctx.closePath();
  ctx.fill();
  const s = at(t0);
  ctx.beginPath();
  ctx.arc(s[0], s[1], w0 / 2 + extra, 0, Math.PI * 2);
  ctx.fill();
  if (endCap) {
    const q = at(t1);
    ctx.beginPath();
    ctx.arc(q[0], q[1], w1 / 2 + extra, 0, Math.PI * 2);
    ctx.fill();
  }
};

/** A leg: ink under, colour over. */
const limb = (ctx: Ctx, a: Point, control: Point, end: Point, color: string) => {
  ctx.fillStyle = INK;
  taper(ctx, a, control, end, 0, 1, 36, 25, RIG.sleeveLine, true);
  ctx.fillStyle = color;
  taper(ctx, a, control, end, 0, 1, 36, 25, 0, true);
};

/** The outline of a whole arm, sleeve included. */
const armInk = (ctx: Ctx, a: Point, control: Point, end: Point, sleeveTo: number) => {
  ctx.fillStyle = INK;
  taper(ctx, a, control, end, 0, 1, 36, 25, RIG.sleeveLine, true);
  taper(ctx, a, control, end, 0, sleeveTo, RIG.sleeveWidth + 6, RIG.sleeveWidth - 8, RIG.sleeveLine, false);
};

/** The colour of a whole arm. Laid over the outline, so the sleeve simply stops being cloth. */
const armColor = (ctx: Ctx, a: Point, control: Point, end: Point, sleeveTo: number, skin: string, cloth: string | CanvasPattern) => {
  ctx.fillStyle = skin;
  taper(ctx, a, control, end, 0, 1, 36, 25, 0, true);
  ctx.fillStyle = cloth;
  taper(ctx, a, control, end, 0, sleeveTo, RIG.sleeveWidth + 6, RIG.sleeveWidth - 8, 0, false);
};

const hand = (ctx: Ctx, at: Point, angle: number, shape: Hand, skin: string, side: number, pass: "all" | "ink" | "color" = "all", fingers = true) => {
  ctx.save();
  ctx.translate(at[0], at[1]);
  ctx.rotate(angle);
  ctx.scale(RIG.handScale, RIG.handScale);
  const finger = (pts: readonly Point[], w: number, e: number) => {
    ctx.lineWidth = w + e * 2;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  };
  const palm = (e: number) => {
    // From the wrist, widening to the knuckles.
    ctx.beginPath();
    ctx.moveTo(-8, -12 - e);
    ctx.bezierCurveTo(8, -14 - e, 18, -25 - e, 36, -21 - e);
    ctx.bezierCurveTo(44 + e, -18 - e, 44 + e, 18 + e, 36, 21 + e);
    ctx.bezierCurveTo(18, 25 + e, 8, 14 + e, -8, 12 + e);
    ctx.closePath();
    ctx.fill();
  };
  // Index at -side, little finger at +side, thumb on the side the hand faces.
  const across = (i: number) => (-13.5 + i * 9) * -side;
  const LEN = [0.94, 1, 0.96, 0.8];
  const W = 10.5;
  const paint = (e: number) => {
    palm(e);
    if (!fingers) return;
    if (shape === "open") {
      for (let i = 0; i < 4; i++) {
        const a = (-0.34 + i * 0.22) * -side;
        const b: Point = [38, across(i)];
        const l = 38 * LEN[i];
        finger([b, [b[0] + Math.cos(a) * l * 0.55, b[1] + Math.sin(a) * l * 0.55], [b[0] + Math.cos(a) * l, b[1] + Math.sin(a) * l]], W, e);
      }
      finger([[10, side * 15], [24, side * 30], [38, side * 42]], 12, e);
    } else if (shape === "relax") {
      for (let i = 0; i < 4; i++) {
        const b: Point = [38, across(i) * 0.92];
        const l = 30 * LEN[i];
        finger([b, [b[0] + l * 0.55, b[1] + side * 2], [b[0] + l, b[1] + side * 9]], W, e);
      }
      finger([[12, side * 15], [26, side * 26], [40, side * 28]], 12, e);
    } else if (shape === "flat") {
      for (let i = 0; i < 4; i++) {
        const b: Point = [38, across(i)];
        finger([b, [b[0] + 36 * LEN[i], b[1]]], W, e);
      }
      finger([[12, side * 15], [26, side * 26], [36, side * 30]], 12, e);
    } else if (shape === "point") {
      finger([[38, across(0)], [78, across(0)]], W, e);
      for (let i = 1; i < 4; i++) {
        const b: Point = [38, across(i)];
        finger([b, [b[0] + 10, b[1] + side * 3], [b[0] + 8, b[1] + side * 9]], W + 1, e);
      }
      finger([[12, side * 15], [26, side * 18], [36, side * 8]], 12, e);
    } else {
      // Fist: the fingers folded over the front of the palm, the thumb across them.
      for (let i = 0; i < 4; i++) {
        const b: Point = [34, across(i)];
        finger([b, [b[0] + 13, b[1]]], W + 1.5, e);
      }
      finger([[10, side * 18], [26, side * 16], [38, side * 3]], 12.5, e);
    }
  };
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (pass !== "color") {
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    paint(RIG.sleeveLine - 1);
  }
  if (pass !== "ink") {
    ctx.strokeStyle = skin;
    ctx.fillStyle = skin;
    paint(0);
    // The lines between the fingers, thin, in the ink colour.
    ctx.strokeStyle = "rgba(23,17,43,0.62)";
    ctx.lineWidth = 2.6;
    const gaps = !fingers ? [] : shape === "point" ? [1, 2] : [0, 1, 2];
    for (const i of gaps) {
      const y = (across(i) + across(i + 1)) / 2;
      ctx.beginPath();
      ctx.moveTo(shape === "fist" || shape === "grip" ? 32 : 40, y);
      ctx.lineTo(shape === "fist" || shape === "grip" ? 47 : shape === "flat" ? 70 : shape === "point" ? 46 : shape === "open" ? 58 : 62, y + (shape === "open" ? (i - 1) * side * -5 : shape === "relax" ? side * 2 : 0));
      ctx.stroke();
    }
  }
  ctx.restore();
};

/** Four fingers closed round a handle running along the given angle, and the thumb. Drawn over the prop. */
const fingersOver = (ctx: Ctx, at: Point, angle: number, skin: string) => {
  ctx.save();
  ctx.translate(at[0], at[1]);
  ctx.rotate(angle);
  ctx.scale(RIG.handScale, RIG.handScale);
  ctx.lineCap = "round";
  const xs = [-15, -5, 5, 15];
  const len = [14, 17, 17, 14];
  for (const pass of [0, 1]) {
    ctx.strokeStyle = pass ? skin : INK;
    ctx.lineWidth = pass ? 9.5 : 14.5;
    xs.forEach((x, i) => {
      ctx.beginPath();
      ctx.moveTo(x, -len[i]);
      ctx.quadraticCurveTo(x + 2, 0, x, len[i]);
      ctx.stroke();
    });
    ctx.lineWidth = pass ? 11 : 16;
    ctx.beginPath();
    ctx.moveTo(-24, 13);
    ctx.lineTo(-6, 19);
    ctx.stroke();
  }
  ctx.restore();
};

/** The angle of a hoe's handle for a hand at this height on the canvas. */
const hoeTilt = (y: number) => {
  const L = 320;
  const h = RIG.footY - 14 - y;
  return h >= L ? Math.max(-0.35, 1.45 - (h - L) * 0.0125) : Math.asin(Math.max(0.1, h / L));
};

/** The hoe's shaft: found from the hand's height, or told outright through ha when a swing needs it. */
const hoeAngle = (s: RigState, y: number) => hoeTilt(y) + (s.ha - hoeTilt(y)) * s.hu;

const prop = (ctx: Ctx, at: Point, angle: number, what: Prop, pop: number, lean: number, lit: number, side: number, smear = 0) => {
  if (what === "none" || pop <= 0) return;
  ctx.save();
  ctx.translate(at[0], at[1]);
  ctx.scale(pop, pop);
  if (what === "match") {
    // A match held out, with its small flame at the far end.
    ctx.rotate(angle);
    ctx.lineCap = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(62, 0);
    ctx.stroke();
    ctx.strokeStyle = "#E9D9B6";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(62, -11);
    ctx.quadraticCurveTo(92, 0, 62, 11);
    ctx.quadraticCurveTo(50, 0, 62, -11);
    ctx.closePath();
    ctx.fillStyle = "#FFD27A";
    ctx.fill();
    ink(ctx, 5);
  } else if (what === "notes") {
    // A small fan of banknotes held by one corner.
    ctx.rotate(angle - 0.55);
    for (const [turn, colour] of [
      [-0.2, "#8EAA7C"],
      [0.02, "#A9BF93"],
      [0.24, "#C7A48A"],
    ] as const) {
      ctx.save();
      ctx.rotate(turn);
      ctx.beginPath();
      ctx.roundRect(-6, -26, 104, 52, 5);
      ctx.fillStyle = colour;
      ctx.fill();
      ink(ctx, 6);
      ctx.restore();
    }
  } else if (what === "box") {
    // A taped cardboard box held in front of the body, centred between the two hands.
    ctx.translate(-side * 74, -22);
    ctx.rotate(lean * 0.4);
    ctx.beginPath();
    ctx.roundRect(-112, -84, 224, 168, 10);
    ctx.fillStyle = "#C79B63";
    ctx.fill();
    ink(ctx, 9);
    ctx.fillStyle = "#E8D7AC";
    ctx.fillRect(-16, -80, 32, 160);
    ctx.fillStyle = "#F5F0E2";
    ctx.fillRect(34, -60, 58, 40);
  } else if (what === "hoe") {
    // The blade rests on the ground when the hands are low and comes up with them when they rise.
    const L = 320;
    ctx.rotate(angle);
    // On the fastest frames, one clean drawn smear of the blade's path. Never copies of the tool.
    if (Math.abs(smear) > 0.22) {
      ctx.beginPath();
      ctx.arc(0, 0, L + 42, 0, -smear, smear > 0);
      ctx.arc(0, 0, L * 0.5, -smear, 0, smear < 0);
      ctx.closePath();
      ctx.fillStyle = "rgba(196,190,168,0.42)";
      ctx.fill();
    }
    ctx.lineCap = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(-60, 0);
    ctx.lineTo(L + 6, 0);
    ctx.stroke();
    ctx.strokeStyle = "#9A7A4E";
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(L - 8, -16);
    ctx.lineTo(L + 28, -16);
    ctx.lineTo(L + 46, 92);
    ctx.lineTo(L - 34, 92);
    ctx.closePath();
    ctx.fillStyle = "#7E8A86";
    ctx.fill();
    ink(ctx, 8);
  } else if (what === "petromaks") {
    // Hangs from the hand by its wire, whatever the arm is doing, and swings from there.
    ctx.rotate(angle);
    ctx.translate(0, -16);
    ctx.lineCap = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-46, 74);
    ctx.quadraticCurveTo(0, -30, 46, 74);
    ctx.stroke();
    ctx.strokeStyle = "#D8D2B0";
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.roundRect(-46, 62, 92, 92, 14);
    ctx.fillStyle = "rgba(248,244,214,0.8)";
    ctx.fill();
    ink(ctx, 7);
    ctx.beginPath();
    ctx.ellipse(0, 108, 22, 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#FFF6CC";
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-58, 150, 116, 74, 16);
    ctx.fillStyle = "#7E8A86";
    ctx.fill();
    ink(ctx, 7);
  } else if (what === "senter") {
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.roundRect(-20, -17, 112, 34, 7);
    ctx.fillStyle = "#3C5A52";
    ctx.fill();
    ink(ctx, 7);
    ctx.beginPath();
    ctx.moveTo(92, -24);
    ctx.lineTo(120, -32);
    ctx.lineTo(120, 32);
    ctx.lineTo(92, 24);
    ctx.closePath();
    ctx.fillStyle = "#5C7A70";
    ctx.fill();
    ink(ctx, 7);
    ctx.fillStyle = "#F4F8E4";
    ctx.fillRect(116, -26, 7, 52);
  } else if (what === "broom") {
    // Its head always lands on the floor line, whatever the hand does, and stays inside the canvas.
    const tilt = 1.42;
    const reach = Math.max(150, (RIG.footY - 14 - at[1]) / Math.sin(tilt));
    const neck = reach - 104;
    ctx.rotate(tilt);
    ctx.lineCap = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(-80, 0);
    ctx.lineTo(neck + 8, 0);
    ctx.stroke();
    ctx.strokeStyle = "#B08A55";
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(neck, -20);
    ctx.lineTo(reach, -66);
    ctx.lineTo(reach, 66);
    ctx.lineTo(neck, 20);
    ctx.closePath();
    ctx.fillStyle = "#C7AE6E";
    ctx.fill();
    ink(ctx, 8);
  } else if (what === "spoon") {
    ctx.rotate(angle);
    ctx.lineCap = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(76, 0);
    ctx.stroke();
    ctx.strokeStyle = "#D8DDE6";
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(92, 0, 25, 17, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#D8DDE6";
    ctx.fill();
    ink(ctx, 7);
  } else {
    // The back of the phone, seen from outside. Its screen faces the person. The hand
    // wraps its side, so the phone stands inward of the palm and the arm comes in below it.
    ctx.translate(-side * RIG.phoneInHand[0], RIG.phoneInHand[1]);
    ctx.rotate(lean * 0.5 + 0.1);
    ctx.beginPath();
    ctx.roundRect(-38, -128, 76, 140, 13);
    ctx.fillStyle = "#23304F";
    ctx.fill();
    ink(ctx, 8);
    ctx.fillStyle = "#6F7FA8";
    ctx.beginPath();
    ctx.arc(-16, -106, 7, 0, Math.PI * 2);
    ctx.fill();
    if (lit > 0) {
      // The screen faces the person: from here it is a light round the edges of the phone,
      // laid only over what is already drawn, so it adds nothing to the figure's outline.
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      const halo = ctx.createRadialGradient(0, -58, 40, 0, -58, 150);
      halo.addColorStop(0, `rgba(190,226,255,${0.7 * lit})`);
      halo.addColorStop(0.5, `rgba(150,205,255,${0.3 * lit})`);
      halo.addColorStop(1, "rgba(120,180,255,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -58, 150, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.roundRect(-38, -128, 76, 140, 13);
      ctx.strokeStyle = `rgba(205,232,255,${lit})`;
      ctx.lineWidth = 5;
      ctx.stroke();
    }
  }
  ctx.restore();
};

/** Half the opening in the head's outline where the neck comes in, in radians. */
const NECK_GAP = 0.2;

/** The outline of the head, open where the neck joins it. */
const headRing = (ctx: Ctx, at: number) => {
  ctx.beginPath();
  ctx.ellipse(0, 0, RIG.headR, RIG.headR * 0.96, 0, at + NECK_GAP, at - NECK_GAP + Math.PI * 2);
  ink(ctx, 12);
};

const pathHead = (ctx: Ctx) => {
  ctx.beginPath();
  ctx.ellipse(0, 0, RIG.headR, RIG.headR * 0.96, 0, 0, Math.PI * 2);
};

/** Pigtails sit at the ears, so they swing round the head as it turns. */
const pigtails = (ctx: Ctx, color: string, s: RigState, near: boolean) => {
  const r = RIG.headR;
  const swing = Math.max(-44, Math.min(44, s.trailX)) * 0.42;
  const lagY = Math.max(-26, Math.min(26, s.trailY));
  ctx.fillStyle = color;
  for (const side of [-1, 1]) {
    if (-side * Math.sin(s.phi) > 0.02 !== near) continue;
    const x = side * (r + 18) * Math.cos(s.phi) + swing;
    ctx.beginPath();
    ctx.ellipse(x, -14 + Math.abs(swing) * 0.2 + lagY * 0.5, 34, 36, side * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ink(ctx, 9);
  }
};

const bun = (ctx: Ctx, color: string, s: RigState) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(Math.max(-44, Math.min(44, s.trailX)) * 0.1 - Math.sin(s.phi) * 34, -RIG.headR - 22, 40, 0, Math.PI * 2);
  ctx.fill();
  ink(ctx, 9);
};

/** Hair behind the head: long hair, a bun, pigtails. */
const hairBack = (ctx: Ctx, style: CastEntry["hairStyle"], color: string, s: RigState) => {
  const r = RIG.headR;
  ctx.fillStyle = color;
  const lagX = Math.max(-44, Math.min(44, s.trailX));
  const lagY = Math.max(-26, Math.min(26, s.trailY));
  if (style === "long_centre") {
    // The tips trail the head by a few frames, and the curtain falls behind as the head turns.
    const o = -Math.sin(s.phi) * 34;
    ctx.beginPath();
    ctx.moveTo(-r - 12 + lagX + o, 150 + lagY);
    ctx.quadraticCurveTo(-r - 28, -r - 30, 0, -r - 16);
    ctx.quadraticCurveTo(r + 28, -r - 30, r + 12 + lagX + o, 150 + lagY);
    ctx.quadraticCurveTo(r - 18 + lagX + o, 164 + lagY, r - 34 + lagX + o, 150 + lagY);
    // It falls to either side of the neck, so the chin never sits on black like a beard.
    ctx.lineTo(lagX * 0.5 + o, RIG.hairNotch + lagY);
    ctx.lineTo(-r + 34 + lagX + o, 150 + lagY);
    ctx.quadraticCurveTo(-r + 18 + lagX + o, 164 + lagY, -r - 12 + lagX + o, 150 + lagY);
    ctx.closePath();
    ctx.fill();
    ink(ctx, 9);
  } else if (style === "bun") {
    if (Math.cos(s.phi) >= -0.1) bun(ctx, color, s);
  } else if (style === "pigtails") {
    pigtails(ctx, color, s, false);
  }
};

/** Hair on top of the head. tx and ty slide the hairline with the face. */
const hairFront = (ctx: Ctx, style: CastEntry["hairStyle"], color: string, tx: number, ty: number) => {
  const r = RIG.headR;
  ctx.fillStyle = color;
  ctx.beginPath();
  const x = tx;
  const y = ty;
  if (style === "side_part") {
    ctx.moveTo(-r, -8);
    ctx.quadraticCurveTo(-r - 6, -r - 20, 8, -r - 16);
    ctx.quadraticCurveTo(r + 10, -r, r, -24);
    ctx.quadraticCurveTo(60 + x, -92 + y, -6 + x, -80 + y);
    ctx.quadraticCurveTo(-70 + x, -84 + y, -r, -8);
  } else if (style === "spikes") {
    const spikes = [-1, -0.62, -0.25, 0.14, 0.5];
    ctx.moveTo(-r, -14);
    for (const s of spikes) {
      ctx.lineTo(s * r - 14, -r + 8);
      ctx.lineTo(s * r + 6, -r - 34);
    }
    // The last spike sits past the crown, so it stays short: a tall one stands free of the head like a stick.
    ctx.lineTo(0.74 * r, -r + 22);
    ctx.lineTo(0.84 * r, -r + 8);
    ctx.lineTo(r, -14);
    ctx.quadraticCurveTo(x, -132 + y, -r, -14);
  } else if (style === "bun") {
    ctx.moveTo(-r, 0);
    ctx.quadraticCurveTo(-r, -r - 14, 0, -r - 12);
    ctx.quadraticCurveTo(r, -r - 14, r, 0);
    ctx.quadraticCurveTo(60 + x, -92 + y, x, -84 + y);
    ctx.quadraticCurveTo(-60 + x, -92 + y, -r, 0);
  } else if (style === "long_centre") {
    // Centre part, curtains down both sides of the face.
    ctx.moveTo(-r - 2, 12);
    ctx.quadraticCurveTo(-r - 8, -r - 16, x * 0.4, -r - 12);
    ctx.quadraticCurveTo(r + 8, -r - 16, r + 2, 12);
    ctx.quadraticCurveTo(r - 6 + x * 0.5, -70 + y, 8 + x, -96 + y);
    ctx.quadraticCurveTo(-r + 6 + x * 0.5, -70 + y, -r - 2, 12);
  } else if (style === "pigtails") {
    ctx.moveTo(-r, -8);
    ctx.quadraticCurveTo(-r, -r - 16, 0, -r - 14);
    ctx.quadraticCurveTo(r, -r - 16, r, -8);
    ctx.quadraticCurveTo(56 + x, -60 + y, 16 + x, -84 + y);
    ctx.quadraticCurveTo(-60 + x, -76 + y, -r, -8);
  } else {
    ctx.moveTo(-r, -16);
    ctx.quadraticCurveTo(-r, -r - 12, 0, -r - 10);
    ctx.quadraticCurveTo(r, -r - 12, r, -16);
    ctx.quadraticCurveTo(x, -128 + y, -r, -16);
  }
  ctx.closePath();
  ctx.fill();
  ink(ctx, 9);
  if (style === "peci" || style === "peci_putih") {
    ctx.beginPath();
    ctx.moveTo(-r * 0.93, -r * 0.5);
    ctx.bezierCurveTo(-r * 0.98, -r - 8, -r * 0.7, -r - 30, 0, -r - 32);
    ctx.bezierCurveTo(r * 0.7, -r - 30, r * 0.98, -r - 8, r * 0.93, -r * 0.5);
    ctx.quadraticCurveTo(0, -r * 0.58, -r * 0.93, -r * 0.5);
    ctx.closePath();
    ctx.fillStyle = style === "peci" ? "#17171C" : "#E4E0D2";
    ctx.fill();
    ink(ctx, 9);
  }
};

type EyeArgs = {
  x: number;
  y: number;
  /** -1 for the eye on canvas left, 1 for canvas right. */
  side: number;
  shape: RigState["eyeL"];
  lid: number;
  low: number;
  squeeze: number;
};

const eye = (ctx: Ctx, cast: CastEntry, s: RigState, a: EyeArgs) => {
  const wide = a.shape === "wide";
  const rx = (wide ? RIG.eyeWide : RIG.eyeRing)[0] * a.squeeze;
  const ry = (wide ? RIG.eyeWide : RIG.eyeRing)[1];
  const { x, y, side } = a;

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = INK;
  if (a.shape === "closed" || a.lid >= 0.98) {
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x - rx, y + 4);
    ctx.quadraticCurveTo(x, y + 13, x + rx, y + 4);
    ctx.stroke();
    return;
  }
  // Drawn eyes blink too: the half-lid frame flattens the shape.
  const open = 1 - Math.min(1, a.lid);
  if (a.shape === "happy") {
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x - rx, y + 6);
    ctx.quadraticCurveTo(x, y + 6 - 30 * open, x + rx, y + 6);
    ctx.stroke();
    return;
  }
  if (a.shape === "squeeze") {
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x + side * rx, y - 15 * open);
    ctx.lineTo(x - side * rx * 0.8, y);
    ctx.lineTo(x + side * rx, y + 15 * open);
    ctx.stroke();
    return;
  }

  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = cast.eye ?? EYE_WHITE;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Pupil
  const pr = 15 * s.pupilSize;
  const px = x + s.pupilX * (rx - pr * 0.55);
  const py = y + s.pupilY * (ry - pr * 0.75) * 0.8;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fill();
  if (cast.eyeGlint !== false) {
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(px - pr * 0.32, py - pr * 0.36, pr * 0.27, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lids: skin slides over the eye, with a slanted edge.
  const tilt = s.slant * 14;
  const inner = x - side * rx * 1.4;
  const outer = x + side * rx * 1.4;
  ctx.fillStyle = cast.skin;
  const lineY = (share: number) => y - ry + 2 * ry * share;
  if (a.lid > 0.01) {
    const yl = lineY(a.lid);
    ctx.beginPath();
    ctx.moveTo(inner, yl + tilt);
    ctx.lineTo(outer, yl - tilt);
    ctx.lineTo(outer, y - ry * 2);
    ctx.lineTo(inner, y - ry * 2);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.moveTo(inner, yl + tilt);
    ctx.lineTo(outer, yl - tilt);
    ctx.stroke();
  }
  if (a.low > 0.01) {
    const yl = lineY(1 - a.low);
    ctx.fillStyle = cast.skin;
    ctx.beginPath();
    ctx.moveTo(inner, yl);
    ctx.lineTo(outer, yl);
    ctx.lineTo(outer, y + ry * 2);
    ctx.lineTo(inner, y + ry * 2);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.moveTo(inner, yl);
    ctx.lineTo(outer, yl);
    ctx.stroke();
  }
  ctx.restore();

  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ink(ctx, 7);
};

const SPEECH_MOUTHS: readonly Mouth[] = ["line", "slot", "wide", "teeth", "o", "mid", "big"];

/** How far each mouth reaches from its centre, in px, line included: half width, half height. */
const MOUTH_SIZE: Record<Mouth, readonly [number, number]> = {
  flat: [28, 6],
  line: [32, 7],
  smile: [33, 13],
  frown: [31, 14],
  smirk: [33, 14],
  wavy: [33, 13],
  pout: [16, 8],
  grit: [38, 19],
  grin: [39, 29],
  gasp: [22, 27],
  slot: [25, 13],
  wide: [41, 15],
  teeth: [42, 20],
  o: [22, 25],
  mid: [37, 28],
  big: [41, 41],
};

const mouth = (ctx: Ctx, shape: Mouth, x: number, y: number, squeeze: number, fit: number) => {
  ctx.save();
  ctx.translate(x, y);
  // Speech shapes read a little bigger than resting ones, so they carry in wide shots.
  const size = SPEECH_MOUTHS.includes(shape) ? RIG.speechMouth : 1;
  ctx.scale(squeeze * size, size * fit);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;

  const open = (rx: number, ry: number, teeth: number, tongue: number) => {
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = MOUTH_DARK;
    ctx.fill();
    ctx.save();
    ctx.clip();
    if (tongue > 0) {
      ctx.fillStyle = TONGUE;
      ctx.beginPath();
      ctx.ellipse(0, ry, rx * 0.72, tongue, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (teeth > 0) {
      ctx.fillStyle = TEETH;
      ctx.fillRect(-rx, -ry, rx * 2, teeth);
    }
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.lineWidth = 8;
    ctx.stroke();
  };

  ctx.beginPath();
  switch (shape) {
    case "flat":
    case "line":
      ctx.moveTo(-23, 0);
      ctx.lineTo(23, 0);
      ctx.stroke();
      break;
    case "smile":
      ctx.moveTo(-28, -8);
      ctx.quadraticCurveTo(0, 14, 28, -8);
      ctx.stroke();
      break;
    case "frown":
      ctx.moveTo(-26, 10);
      ctx.quadraticCurveTo(0, -14, 26, 10);
      ctx.stroke();
      break;
    case "smirk":
      ctx.moveTo(-22, 4);
      ctx.quadraticCurveTo(4, 8, 28, -12);
      ctx.stroke();
      break;
    case "wavy":
      ctx.moveTo(-28, 3);
      ctx.quadraticCurveTo(-14, -11, 0, 1);
      ctx.quadraticCurveTo(14, 13, 28, -2);
      ctx.stroke();
      break;
    case "pout":
      ctx.moveTo(-11, 2);
      ctx.quadraticCurveTo(0, -6, 11, 2);
      ctx.stroke();
      break;
    case "grit":
      ctx.roundRect(-33, -14, 66, 28, 9);
      ctx.fillStyle = TEETH;
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-31, 0);
      ctx.lineTo(31, 0);
      for (const tx of [-16, 0, 16]) {
        ctx.moveTo(tx, -13);
        ctx.lineTo(tx, 13);
      }
      ctx.stroke();
      break;
    case "grin":
      ctx.moveTo(-34, -10);
      ctx.quadraticCurveTo(0, -5, 34, -10);
      ctx.quadraticCurveTo(26, 24, 0, 24);
      ctx.quadraticCurveTo(-26, 24, -34, -10);
      ctx.closePath();
      ctx.fillStyle = TEETH;
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.stroke();
      break;
    case "gasp":
      open(17, 22, 0, 7);
      break;
    case "slot":
      open(17, 7, 0, 0);
      break;
    case "wide":
      open(30, 9, 0, 0);
      break;
    case "teeth":
      open(31, 13, 11, 0);
      break;
    case "o":
      open(14, 17, 0, 0);
      break;
    case "mid":
      open(27, 19, 9, 9);
      break;
    case "big":
      open(30, 30, 8, 14);
      break;
  }
  ctx.restore();
};

/** How far the face has slid down a lowered head, or up a raised one, in px. Eases into its limit, so a nod never flat-tops. */
const faceDropOf = (pitch: number) => {
  const fy = pitch * RIG.pitchSlide * RIG.headR;
  return fy > 0 ? RIG.faceDrop * Math.tanh(fy / RIG.faceDrop) : fy;
};

/** Marks beside the head, each a pure function of the frames since its mood landed. */
const faceMark = (ctx: Ctx, kind: FaceMark, p: number, side: number) => {
  const r = RIG.headR;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (kind === "vein") {
    // A throbbing knot at the temple.
    const pulse = 1 + 0.16 * Math.sin(p * 0.85);
    ctx.translate(side * r * 0.78, -r * 0.58);
    ctx.rotate(side * 0.3);
    ctx.scale(pulse, pulse);
    for (const [w, c] of [[14, INK], [6, "#E04A4A"]] as const) {
      ctx.lineWidth = w;
      ctx.strokeStyle = c;
      for (const flip of [1, -1]) {
        ctx.beginPath();
        ctx.moveTo(-22 * flip, -6 * flip);
        ctx.quadraticCurveTo(0, -24 * flip, 22 * flip, -6 * flip);
        ctx.stroke();
      }
    }
  } else if (kind === "drops") {
    // Three drops thrown off the top of the head, then a rest.
    const t = (p % 34) / 16;
    if (t < 1) {
      const size = Math.min(1, t * 5) * Math.min(1, (1 - t) * 3);
      [-0.55, 0, 0.55].forEach((a, i) => {
        const d = r * (1.02 + t * 0.42 + i * 0.02);
        ctx.save();
        ctx.translate(Math.sin(a + side * 0.22) * d, -Math.cos(a) * d);
        ctx.rotate(a + side * 0.22);
        ctx.scale(size, size);
        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.quadraticCurveTo(17, 4, 0, 13);
        ctx.quadraticCurveTo(-17, 4, 0, -22);
        ctx.closePath();
        ctx.fillStyle = "#8FD3F4";
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.restore();
      });
    }
  } else if (p < 10) {
    // One jolt: short strokes ringing the head, opening outward and gone in a moment.
    const t = p / 10;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9 * (1 - t) + 2;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.2;
      const near = r * (1.18 + t * 0.34);
      const far = near + 34 * (1 - t * 0.6);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * near, Math.sin(a) * near);
      ctx.lineTo(Math.cos(a) * far, Math.sin(a) * far);
      ctx.stroke();
    }
  }
  ctx.restore();
};

/** A burst where a hand hit something: spikes open fast and are gone in ten frames. */
const impactStar = (ctx: Ctx, at: Point, p: number) => {
  const t = p / 10;
  const outer = 44 + 58 * Math.sqrt(t);
  const inner = outer * 0.48;
  ctx.save();
  ctx.translate(at[0], at[1]);
  ctx.globalAlpha = 1 - t * t * t;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 16) * Math.PI * 2 + 0.3;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = "#FFF3C4";
  ctx.fill();
  ink(ctx, 7);
  ctx.restore();
};

/** Puffs of dust along the ground where someone landed, thinning out over 26 frames. */
const dustPuffs = (ctx: Ctx, p: number) => {
  const t = p / 26;
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const side = i / 7 - 0.5;
    const x = side * (130 + 240 * t);
    const y = RIG.footY - 6 - (Math.abs(Math.sin(i * 2.3)) * 34 + 6) * Math.sqrt(t);
    const r = (18 + 14 * t) * (0.8 + 0.2 * Math.sin(i * 1.7));
    ctx.globalAlpha = (1 - t) * (1 - t) * 0.85;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "#BFAE98";
    ctx.fill();
  }
  ctx.restore();
};

const face = (ctx: Ctx, cast: CastEntry, s: RigState) => {
  const r = RIG.headR;
  const t = s.turn;
  const fx = t * ACT.faceSlide * r + Math.sign(t) * s.back * RIG.backSlide * r;
  const fy = faceDropOf(s.pitch);
  const gap = 50;
  // The far eye gets closer and narrower, like a real head turning.
  const far = (side: number) => (side * t > 0 ? 1 - RIG.farEye * Math.abs(t) : 1 + 0.08 * Math.abs(t));
  const wideEyes = s.eyeL === "wide" || s.eyeR === "wide";
  const eyeY = RIG.eyeY + fy - (wideEyes ? RIG.wideLift : 0);
  // Width of the head at a height, inside a margin.
  const headHalf = (y: number, margin: number) =>
    (r - margin) * Math.sqrt(Math.max(0, 1 - (y / (r * 0.96 - margin)) ** 2));
  // An eye that would cross the outline narrows and slides back in, so it is never cut.
  const eyeAt = (side: number) => {
    const shape = side < 0 ? s.eyeL : s.eyeR;
    const base = (shape === "wide" ? RIG.eyeWide : RIG.eyeRing)[0];
    const x = fx + side * gap * far(side);
    const squeeze = side * t > 0 ? 1 - 0.3 * Math.abs(t) : 1;
    const room = headHalf(eyeY, RIG.eyeMargin);
    const over = Math.abs(x) + base * squeeze - room;
    if (over <= 0) return { x, squeeze };
    const narrow = Math.max(RIG.eyeMinSqueeze, squeeze - over / (base * 2));
    return { x: Math.sign(x) * Math.max(0, room - base * narrow), squeeze: narrow };
  };
  for (const side of [-1, 1]) {
    const at = eyeAt(side);
    eye(ctx, cast, s, {
      x: at.x,
      y: eyeY,
      side,
      shape: side < 0 ? s.eyeL : s.eyeR,
      lid: side < 0 ? s.lidL : s.lidR,
      low: side < 0 ? s.lowL : s.lowR,
      squeeze: at.squeeze,
    });
  }
  if (s.brows) {
    ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      const a = side < 0 ? s.browLa : s.browRa;
      // A raised brow stops at the hairline, and a skin halo keeps it off the hair.
      const by = Math.max((cast.browTop ?? RIG.browTop) + fy, eyeY - RIG.browGap + (side < 0 ? s.browLy : s.browRy));
      const bx = eyeAt(side).x;
      const half = 26 * eyeAt(side).squeeze;
      for (const [width, color] of [[RIG.browHalo, cast.skin], [10, INK]] as const) {
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(bx - side * half, by - Math.sin(a) * half);
        ctx.lineTo(bx + side * half, by + Math.sin(a) * half);
        ctx.stroke();
      }
    }
  }
  // A turned or lowered head keeps its whole mouth on the face: the shape itself stays
  // inside the jaw, so it can never run into the outline, the collar or the hair. It also
  // stays clear of the eyes. A mouth too tall for the room between them flattens to fit,
  // so the eyes never have to move for it and a bite never jogs them.
  const squeeze = 1 - 0.22 * Math.abs(t);
  const [mouthW, mouthH] = MOUTH_SIZE[s.mouth];
  const roof = eyeY + (wideEyes ? RIG.eyeWide : RIG.eyeRing)[1] + RIG.faceGap;
  const floor = r * 0.96 - RIG.chinMargin;
  const fit = Math.min(1, (floor - roof) / (mouthH * 2));
  const half = mouthH * fit;
  const mouthAtY = Math.max(roof + half, Math.min(RIG.mouthY + fy, floor - half));
  const room = Math.max(0, headHalf(mouthAtY + half * 0.7, RIG.mouthMargin) - mouthW * squeeze);
  const underEyes = (eyeAt(-1).x + eyeAt(1).x) / 2;
  const wanted = Math.max(underEyes - RIG.mouthUnderEyes, Math.min(underEyes + RIG.mouthUnderEyes, fx * 1.08 + s.mouthX));
  if (!cast.mask) {
    mouth(ctx, s.mouth, Math.max(-room, Math.min(room, wanted)), mouthAtY, squeeze, fit);
    return;
  }
  // A medical mask: from under the eyes to the chin, and it never moves.
  const w = r * 0.86;
  const top = roof - 8;
  const low = r * 0.86;
  const mx = fx * 0.7;
  ctx.beginPath();
  ctx.moveTo(mx - w, top + 8);
  ctx.quadraticCurveTo(mx, top - 12, mx + w, top + 8);
  ctx.quadraticCurveTo(mx + w + 8, (top + low) / 2, mx + w * 0.62, low);
  ctx.quadraticCurveTo(mx, low + 20, mx - w * 0.62, low);
  ctx.quadraticCurveTo(mx - w - 8, (top + low) / 2, mx - w, top + 8);
  ctx.closePath();
  ctx.fillStyle = "#BFDAD8";
  ctx.fill();
  ink(ctx, 7);
  for (const dy of [-0.22, 0.05, 0.3]) {
    const y = (top + low) / 2 + dy * (low - top);
    ctx.beginPath();
    ctx.moveTo(mx - w * 0.72, y);
    ctx.quadraticCurveTo(mx, y + 6, mx + w * 0.72, y);
    ctx.strokeStyle = "rgba(40,70,70,0.32)";
    ctx.lineWidth = 3;
    ctx.stroke();
  }
};

const sweatDrop = (ctx: Ctx, phase: number, side: number) => {
  const r = RIG.headR;
  const x = side * (r * 0.74);
  const y = -r * 0.62 + phase * phase * 90;
  const size = Math.min(1, phase * 6) * Math.min(1, (1 - phase) * 6);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.quadraticCurveTo(19, 4, 0, 14);
  ctx.quadraticCurveTo(-19, 4, 0, -24);
  ctx.closePath();
  ctx.fillStyle = "#8FD3F4";
  ctx.fill();
  ink(ctx, 6);
  ctx.restore();
};

/** A colour multiplied up, as "r,g,b", keeping its hue. */
const brighter = (hex: string, by: number) =>
  [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * by))).join(",");

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth01 = (v: number) => {
  const u = clamp01(v);
  return u * u * (3 - 2 * u);
};

type Band = { readonly alpha: number; readonly y: number; readonly slant: number };

type Paint = {
  readonly cast: CastEntry;
  readonly s: RigState;
  readonly lit: number;
  readonly band: Band | null;
  /** How see-through this person is, 0 to 1. */
  readonly thin: number;
  /** 0 standing. Seated, which way the lap points on the canvas, -1 to 1. */
  readonly lap: number;
};

/** Where the torso and head sit on the canvas for this state. The drawing and heldPoint share it. */
const rigFrame = (s: RigState) => {
  const hipX = s.rootX;
  const hipY = RIG.hipY + s.rootY + s.breath * 0.25;
  const cos = Math.cos(s.lean);
  const sin = Math.sin(s.lean);
  /** From the torso's own frame, measured up from the hip, to the canvas. */
  // The spine bends: nothing at the hip, the most at the neck, carried on above it.
  const bowAt = (up: number) => {
    const k = up / RIG.neck;
    return s.bow * (k <= 1 ? k * k : 1 + (k - 1) * 1.5);
  };
  const place = (x: number, up: number): Point => [hipX + x * cos + up * sin, hipY + x * sin - up * cos];
  const torso = (x0: number, up0: number): Point => {
    const up = up0 * s.torsoH;
    return place(x0 * s.torsoW + bowAt(up), up);
  };
  /** The same as torso, without the bend: the control point that makes a side of the torso a curve. */
  const straight = (x0: number, up0: number): Point => place(x0 * s.torsoW, up0 * s.torsoH);

  const shrug = s.sh * 18 - s.breath * 1.5;

  // How the body is turned from the lens. The drawing narrows and its front slides round.
  const sinY = Math.sin(s.bodyYaw);
  const cosY = Math.cos(s.bodyYaw);
  const flat = Math.abs(cosY);
  const wide = Math.hypot(flat, RIG.sideWidth * sinY);
  const shoulderSpread = RIG.shoulderX * Math.hypot(flat, RIG.sideShoulders * sinY);

  // The head comes first, because hands can attach to it.
  const headBase = torso(s.headX * 0.5 + sinY * RIG.headForward, RIG.headUp);
  const cx = headBase[0] + s.headX * 0.5 + s.headLagX;
  const cy = headBase[1] + s.headY + s.headLagY + shrug * 0.7 + s.breath;
  // A lean of an action pose carries the head with it more than a calm lean does.
  const headRot = s.tilt + s.lean * (0.45 + 0.35 * clamp01((Math.abs(s.lean) - 0.08) / 0.2));
  const headCos = Math.cos(headRot);
  const headSin = Math.sin(headRot);
  const onHead = (x0: number, y0: number): Point => {
    const x = x0 * s.headW;
    const y = y0 * s.headH;
    return [cx + x * headCos - y * headSin, cy + x * headSin + y * headCos];
  };
  return { hipX, hipY, cos, sin, torso, straight, shrug, sinY, cosY, flat, wide, shoulderSpread, cx, cy, headRot, headCos, headSin, onHead };
};

/** Hands reach forward, so from behind they go behind the body. So does the far arm of a turned body. */
const armBehind = (s: RigState, side: number) => Math.cos(s.bodyYaw) < -0.2 || (side * Math.sin(s.bodyYaw) > RIG.armBehind && ![s.propR, s.propL].some((p) => p === "hoe" || p === "petromaks" || p === "senter"));

/** Where one arm lies on the canvas this frame. */
const armOf = (s: RigState, f: ReturnType<typeof rigFrame>, side: -1 | 1): { shoulder: Point; attach: number; arm: { end: Point; control: Point } } => {
  const left = side < 0;
  const swing = left ? s.swingL : s.swingR;
  const hx = (left ? s.lx : s.rx) + swing * s.groundSin;
  const hy = (left ? s.ly : s.ry) - swing * 0.55 * s.groundCos;
  const attach = left ? s.la : s.ra;
  const bend = left ? s.lb : s.rb;
  const shoulder = f.torso(side * f.shoulderSpread, RIG.shoulders + f.shrug);
  const onChest = f.torso(hx, RIG.shoulders - hy);
  const onHeadAt = f.onHead(hx, hy);
  // A hand placed in the world stays put on the canvas, so a body that moves does not drag it off the table.
  const pinned = clamp01(left ? s.wl : s.wr);
  const onBody: Point = [onChest[0] + (onHeadAt[0] - onChest[0]) * attach, onChest[1] + (onHeadAt[1] - onChest[1]) * attach];
  const target: Point = [onBody[0] + (hx - onBody[0]) * pinned, onBody[1] + (ACT.shoulderY + hy - onBody[1]) * pinned];
  const hoeSide = s.propR === "hoe" ? 1 : s.propL === "hoe" ? -1 : 0;
  const onHoe: Point | null = hoeSide !== 0 && side === -hoeSide ? (() => {
    const right = armOf(s, f, hoeSide as 1 | -1).arm.end;
    const a = hoeAngle(s, right[1]);
    return [right[0] + Math.cos(a) * 118, right[1] + Math.sin(a) * 118] as Point;
  })() : null;
  const goal = onHoe ?? target;
  const moved: Point = [shoulder[0] + (goal[0] - shoulder[0]) * 0.06, shoulder[1] + (goal[1] - shoulder[1]) * 0.05];
  return { shoulder: moved, attach, arm: noodle(moved, goal, RIG.arm, bend, elbow(side, bend)) };
};

/** What one hand shows. Both hands hold a phone, so it shows in the hand the lens can see. */
const propShown = (s: RigState, side: -1 | 1): Prop => {
  const left = side < 0;
  const own = left ? s.propL : s.propR;
  const other = left ? s.propR : s.propL;
  const swaps = armBehind(s, side) !== armBehind(s, -side);
  return swaps && other === "phone" && !armBehind(s, side) ? "phone" : swaps && own === "phone" && armBehind(s, side) ? "none" : own;
};

/** The lens of a phone, from its own origin in `prop`. */
const PHONE_LENS: Point = [-16, -106];

/** A point on the canvas, in rig px: the torch lens of a phone in hand, or else the right palm. */
const heldPoint = (s: RigState): Point => {
  const f = rigFrame(s);
  const side = ([-1, 1] as const).find((v) => propShown(s, v) === "phone");
  if (side === undefined) {
    const tool = s.propL === "senter" || s.propL === "petromaks" ? -1 : 1;
    const held = armOf(s, f, tool);
    if (s.propR !== "senter" && s.propL !== "senter") return held.arm.end;
    // A torch shines from its lens, not from the palm.
    const a = held.arm.end[0] < held.shoulder[0] ? Math.PI - 0.3 : 0.3;
    return [held.arm.end[0] + Math.cos(a) * 120 * s.propPop, held.arm.end[1] + Math.sin(a) * 120 * s.propPop];
  }
  const end = armOf(s, f, side).arm.end;
  const a = s.lean * 0.5 + 0.1;
  const x = -side * RIG.phoneInHand[0] + PHONE_LENS[0] * Math.cos(a) - PHONE_LENS[1] * Math.sin(a);
  const y = RIG.phoneInHand[1] + PHONE_LENS[0] * Math.sin(a) + PHONE_LENS[1] * Math.cos(a);
  return [end[0] + s.buzz + x * s.propPop, end[1] + y * s.propPop];
};

/** Draws one frame of the rig. Layers: legs, far arms, torso, hair, head, face, near arms. */
const drawRig = (ctx: Ctx, { cast, s, lit, band, thin, lap }: Paint) => {
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, RIG.headroom);

  const frameOf = rigFrame(s);
  const { hipX, torso, straight, shrug, sinY, cosY, flat, wide, cx, cy, headRot, onHead } = frameOf;
  const faceX = s.turn * ACT.faceSlide * RIG.headR;

  // Hands sit on the shoulder line or the head.
  const sleeveTo = cast.outfit === "dress_dots" ? RIG.sleeve * 0.56 : RIG.sleeve;
  const armData = (side: -1 | 1) => {
    const left = side < 0;
    const shape = left ? s.handL : s.handR;
    const what = propShown(s, side);
    const { shoulder, attach, arm } = armOf(s, frameOf, side);
    const forearm = Math.atan2(arm.end[1] - arm.control[1], arm.end[0] - arm.control[0]);
    // A free hand trails its forearm a little when it moves, so the wrist is not a rigid hinge.
    const [vx, vy] = left ? s.velL : s.velR;
    const freeWrist = what === "none" && (shape === "relax" || shape === "open" || shape === "flat");
    const angle = forearm + (freeWrist ? Math.max(-0.5, Math.min(0.5, (vx * Math.sin(forearm) - vy * Math.cos(forearm)) * 0.018)) : 0);
    // A spoon rests at an angle, and swings to point at the mouth as the hand comes up.
    const mouthAt = onHead(faceX, RIG.mouthY + faceDropOf(s.pitch));
    const rest = what === "senter" ? (arm.end[0] < shoulder[0] ? Math.PI - 0.3 : 0.3) : angle - 0.5;
    const toMouth = Math.atan2(mouthAt[1] - arm.end[1], mouthAt[0] - arm.end[0]);
    const turnBy = Math.atan2(Math.sin(toMouth - rest), Math.cos(toMouth - rest));
    // A hand closed on a tool: only its palm is drawn here, and fingersOver closes it.
    const hoeAt = s.propR === "hoe" ? 1 : s.propL === "hoe" ? -1 : 0;
    const second = hoeAt !== 0 && side === -hoeAt;
    const holds = what !== "none" && what !== "phone" && (shape === "grip" || shape === "fist");
    // A closed hand sits on what it holds, so the palm is centred on the grip and does not stick out past the fingers.
    const closed = holds || second;
    const palmAt: Point = closed ? [arm.end[0] - Math.cos(angle) * 20, arm.end[1] - Math.sin(angle) * 20] : arm.end;
    return { shape, what, shoulder, arm, angle, propAngle: what === "hoe" ? hoeAngle(s, arm.end[1]) : what === "petromaks" ? s.lampSwing : rest + turnBy * attach, hoeAt, second, holds, palmAt };
  };
  const drawArmInk = (side: -1 | 1) => {
    const a = armData(side);
    armInk(ctx, a.shoulder, a.arm.control, a.arm.end, sleeveTo);
    hand(ctx, a.palmAt, a.angle, a.shape, cast.skin, side, "ink", !(a.holds || a.second));
  };
  const drawArmColor = (side: -1 | 1) => {
    const a = armData(side);
    armColor(ctx, a.shoulder, a.arm.control, a.arm.end, sleeveTo, cast.skin, cast.outfit === "stripes" ? stripeCloth(ctx, cast.top) : cast.top);
    if (a.holds) {
      hand(ctx, a.palmAt, a.angle, a.shape, cast.skin, side, "color", false);
      prop(ctx, [a.arm.end[0] + s.buzz, a.arm.end[1]], a.propAngle, a.what, s.propPop, s.lean, s.phoneLit, side, a.what === "hoe" ? s.hoeDelta : 0);
      const along = a.what === "hoe" ? hoeAngle(s, a.arm.end[1]) : a.what === "petromaks" ? 0 : a.propAngle;
      fingersOver(ctx, a.arm.end, along, cast.skin);
    } else if (a.second) {
      // The other hand on the hoe's handle.
      hand(ctx, a.palmAt, a.angle, a.shape, cast.skin, side, "color", false);
      fingersOver(ctx, a.arm.end, hoeAngle(s, armOf(s, frameOf, a.hoeAt as 1 | -1).arm.end[1]), cast.skin);
    } else {
      prop(ctx, [a.arm.end[0] + s.buzz, a.arm.end[1]], a.propAngle, a.what, s.propPop, s.lean, s.phoneLit, side, a.what === "hoe" ? s.hoeDelta : 0);
      hand(ctx, a.arm.end, a.angle, a.shape, cast.skin, side, "color");
    }
  };
  const drawArm = (side: -1 | 1) => {
    drawArmInk(side);
    drawArmColor(side);
  };
  const behind = (side: number) => armBehind(s, side);

  // Legs stay planted while the body moves over them. The hem barely follows a dip or a bob: the top half drops into it.
  const HEM_FOLLOW = 0.55;
  const dress = cast.outfit === "dress_dots";
  const buttonWrap = cast.outfit === "button_wrap";
  // Seated, every hem stops at the bench: from the wall side nothing hides what hangs below it.
  const hemY = lap !== 0 ? RIG.hipY + 26 : dress ? 800 : buttonWrap ? 830 : 760;
  const spread = RIG.sideLegs + (1 - RIG.sideLegs) * flat;
  const legs: [number, number, number, number][] = [
    [-1, s.fl, s.ul, s.stepL],
    [1, s.fr, s.ur, s.stepR],
  ];
  for (const [side, slide, lift, step] of lap === 0 ? legs : []) {
    // Walking in profile the legs hinge from one point, so a stride reads as scissors and never as an X.
    const hip = side * 40 * spread * (1 - 0.75 * s.walking * Math.abs(s.groundSin));
    const top: Point = [hipX * 0.8 + hip, hemY - 8 + s.rootY * HEM_FOLLOW];
    // Where this foot stands on the floor, as the lens sees it land on this person's plane.
    // A planted foot's ground point is fixed, so this is what keeps it from sliding at any angle.
    const near = s.lensDepth / Math.max(s.lensDepth * 0.5, s.lensDepth - slide * s.groundCos);
    // In a walk seen from the side the feet stay close to the line of the path instead of going to their own side.
    const hipWidth = side * 46 * spread * (1 - 0.65 * s.walking * Math.abs(s.groundSin));
    const foot: Point = [(hipWidth + side * s.st + slide * s.groundSin) * near, RIG.footY - lift + s.lensHeight * (near - 1)];
    // The leg keeps its standing length when the hips drop, so the knee has to bend.
    const restDistance = Math.hypot(foot[0] - (hipX * 0.8 + hip), foot[1] - (hemY - 8));
    const reach = Math.max(RIG.footY - hemY + 12, restDistance / 1.14 + 1, Math.hypot(foot[0] - top[0], foot[1] - top[1]) / 1.14 + 1);
    // The knee bends out to the side from the front, and forward along the path in profile.
    const leg = noodle(top, foot, reach, 0.5, [side * flat + s.groundSin * (1 - flat), 0]);
    limb(ctx, top, leg.control, leg.end, cast.skin);
    ctx.beginPath();
    // Heel comes up as the foot leaves the ground, toes come up as it reaches for the next plant.
    const pitch = Math.sin(step * Math.PI * 2) * 0.7 * s.groundSin;
    ctx.ellipse(leg.end[0] + side * 12 * flat + sinY * 16, leg.end[1] + 2, 29, 11, pitch, 0, Math.PI * 2);
    ctx.fillStyle = SANDAL;
    ctx.fill();
    ink(ctx, 8);
  }

  for (const side of [-1, 1] as const) {
    if (behind(side)) drawArm(side);
  }
  const overFace = (side: -1 | 1) => Math.hypot(armOf(s, frameOf, side).arm.end[0] - cx, armOf(s, frameOf, side).arm.end[1] - cy) < RIG.headR * 1.45;
  for (const side of [-1, 1] as const) {
    if (!behind(side) && !overFace(side)) drawArmInk(side);
  }

  if (lap !== 0) {
    // Seated: shins down from the knee to the floor, thighs along the bench to the knee.
    const hip: Point = [hipX * 0.8, RIG.hipY + s.rootY * 0.6];
    const knee: Point = [hip[0] + lap * RIG.lapLength, RIG.hipY + 14 + s.rootY * 0.6];
    for (const side of [-1, 1]) {
      const top: Point = [knee[0] + side * 14, knee[1]];
      const foot: Point = [top[0] + lap * 12, RIG.seatFootY];
      limb(ctx, top, [(top[0] + foot[0]) / 2, (top[1] + foot[1]) / 2], foot, cast.skin);
      ctx.beginPath();
      ctx.ellipse(foot[0] + lap * 12, foot[1] + 2, 29, 11, 0, 0, Math.PI * 2);
      ctx.fillStyle = SANDAL;
      ctx.fill();
      ink(ctx, 8);
    }
    ctx.beginPath();
    ctx.moveTo(hip[0], hip[1] - 6);
    ctx.lineTo(knee[0], knee[1]);
    ctx.lineCap = "round";
    ctx.lineWidth = RIG.lapWidth + 20;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = RIG.lapWidth;
    ctx.strokeStyle = dress ? cast.top : cast.low;
    ctx.stroke();
  }

  // Lower body. The waist follows the torso and the hem follows slowly.
  // The hem trails the body a little, and swings with the stride when walking.
  const hemShift = hipX * 0.65 + Math.max(-30, Math.min(30, s.trailX * 0.5)) + (s.fl + s.fr) * 0.08 * s.groundSin * s.walking + (Math.sin(s.stepL * Math.PI) - Math.sin(s.stepR * Math.PI)) * 12 * s.walking;
  const hemHalf = (dress ? 122 : buttonWrap ? 104 : 96) * (0.72 + 0.28 * flat) + (dress || buttonWrap ? (Math.sin(s.stepL * Math.PI) + Math.sin(s.stepR * Math.PI)) * 9 * s.walking : 0);
  /** A soft line of shadow in the cloth. Never ink. */
  const fold = (a: Point, q: Point, b: Point, width = 8, alpha = 0.17) => {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(q[0], q[1], b[0], b[1]);
    ctx.strokeStyle = `rgba(23,17,43,${alpha})`;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.stroke();
  };
  const sway = Math.max(-24, Math.min(24, s.trailX * 0.42)) + (s.fl + s.fr) * 0.06 * s.groundSin * s.walking;
  // One soft wave along the hem. It rolls with the body and tips toward the side the cloth is trailing.
  const hemTilt = Math.max(-16, Math.min(16, s.trailX * 0.3));
  const ripple = (x: number) => Math.sin(x * 0.022 + s.trailX * 0.06 + (s.stepL - s.stepR) * 2.4 * s.walking) * 6 + ((x - hemShift) / Math.max(1, hemHalf)) * hemTilt;
  const waistL = dress ? torso(-40 * wide, RIG.neck - 2) : torso(-92 * wide, 0);
  const waistR = dress ? torso(40 * wide, RIG.neck - 2) : torso(92 * wide, 0);
  const pathLower = () => {
    ctx.beginPath();
    ctx.moveTo(waistL[0], waistL[1]);
    const mid = torso(0, dress ? RIG.neck - 30 : -16);
    ctx.quadraticCurveTo(mid[0], mid[1], waistR[0], waistR[1]);
    const y0 = hemY + s.rootY * HEM_FOLLOW;
    if (!dress && !buttonWrap) {
      // Shorts: a straight hem and a notch between the legs.
      ctx.lineTo(hemShift + hemHalf, y0 + hemTilt * 0.5);
      ctx.lineTo(hemShift + 7, y0 + hemTilt * 0.05);
      ctx.lineTo(hemShift, y0 - 30);
      ctx.lineTo(hemShift - 7, y0 - hemTilt * 0.05);
      ctx.lineTo(hemShift - hemHalf, y0 - hemTilt * 0.5);
    } else {
      ctx.lineTo(hemShift + hemHalf, y0 + ripple(hemShift + hemHalf));
      const n = 5;
      for (let i = 1; i <= n; i++) {
        const x1 = hemShift + hemHalf - (2 * hemHalf * i) / n;
        const xm = hemShift + hemHalf - (2 * hemHalf * (i - 0.5)) / n;
        ctx.quadraticCurveTo(xm, y0 + 17 + ripple(xm), x1, y0 + 12 + ripple(x1));
      }
    }
    ctx.closePath();
  };
  if (!dress) {
    pathLower();
    ctx.fillStyle = cast.low;
    ctx.fill();
    if (buttonWrap) {
      ctx.save();
      ctx.clip();
      ctx.translate(hipX * 0.8 + sinY * 26, s.rootY * 0.5);
      ctx.rotate(s.lean * 0.3);
      ctx.strokeStyle = STRIPE;
      ctx.lineWidth = 12;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 44, 620);
        ctx.lineTo(i * 44, 850);
        ctx.moveTo(-150, 680 + (i + 3) * 30);
        ctx.lineTo(150, 680 + (i + 3) * 30);
        ctx.stroke();
      }
      ctx.restore();
    }
    // Folds falling from the waist. They lag the body a little.
    ctx.save();
    pathLower();
    ctx.clip();
    for (const u of buttonWrap ? [-0.62, -0.26, 0.14, 0.52] : []) {
      const top = torso(u * 88 * wide, -8);
      fold(top, [hemShift + u * hemHalf * 0.8 + sway * 0.5, (top[1] + hemY) / 2], [hemShift + u * hemHalf * 1.02 + sway, hemY + 12], 11, 0.2);
    }
    ctx.restore();
    pathLower();
    ink(ctx);
  }

  // Torso. A rigid capsule that leans from the hip.
  const pathTop = () => {
    if (dress) {
      pathLower();
      return;
    }
    // Shoulders that slope, a waist, and a shirt that hangs loose over the hips.
    const a = torso(-40 * wide, RIG.neck - 2 + shrug * 0.6);
    const b = torso(40 * wide, RIG.neck - 2 + shrug * 0.6);
    const peak = torso(0, RIG.neck - 30 + shrug * 0.6);
    const shR = torso(100 * wide, RIG.neck - 48);
    const shL = torso(-100 * wide, RIG.neck - 48);
    const waistR2 = straight(78 * wide, RIG.neck * 0.42);
    const waistL2 = straight(-78 * wide, RIG.neck * 0.42);
    const hem = (u: number, drop: number): Point => {
      const p = torso(u * wide, drop);
      return [p[0] + sway, p[1] + Math.sin(u * 0.04 + s.trailX * 0.05) * 4 - u * wide * Math.sin(s.lean) * 0.8 + (u / 98) * hemTilt * 0.6];
    };
    const c = hem(98, -30);
    const d = hem(-98, -30);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(peak[0], peak[1], b[0], b[1]);
    ctx.quadraticCurveTo(torso(76 * wide, RIG.neck - 12)[0], torso(76 * wide, RIG.neck - 12)[1], shR[0], shR[1]);
    ctx.quadraticCurveTo(waistR2[0], waistR2[1], c[0], c[1]);
    const h1 = hem(54, -50);
    const h2 = hem(0, -38);
    const h3 = hem(-54, -52);
    ctx.quadraticCurveTo(h1[0], h1[1], h2[0], h2[1]);
    ctx.quadraticCurveTo(h3[0], h3[1], d[0], d[1]);
    ctx.quadraticCurveTo(waistL2[0], waistL2[1], shL[0], shL[1]);
    ctx.quadraticCurveTo(torso(-76 * wide, RIG.neck - 12)[0], torso(-76 * wide, RIG.neck - 12)[1], a[0], a[1]);
    ctx.closePath();
  };
  // The neck and the head share one outline: the line of the jaw turns and runs on down the neck.
  const neckBase = torso(sinY * 8, RIG.neck - 30);
  const nvx = cx - neckBase[0];
  const nvy = cy - neckBase[1];
  const nvl = Math.hypot(nvx, nvy) || 1;
  const [nux, nuy] = [nvx / nvl, nvy / nvl];
  const [npx, npy] = [-nuy, nux];
  const cosH = Math.cos(headRot);
  const sinH = Math.sin(headRot);
  const headPt = (u: number): Point => {
    const x = RIG.headR * Math.cos(u) * s.headW;
    const y = RIG.headR * 0.96 * Math.sin(u) * s.headH;
    return [cx + x * cosH - y * sinH, cy + x * sinH + y * cosH];
  };
  const headTan = (u: number): Point => {
    const x = -RIG.headR * Math.sin(u) * s.headW;
    const y = RIG.headR * 0.96 * Math.cos(u) * s.headH;
    const l = Math.hypot(x, y) || 1;
    return [(x * cosH - y * sinH) / l, (x * sinH + y * cosH) / l];
  };
  const neckGap = Math.atan2((-nvx * -sinH + -nvy * cosH) / 0.96, -nvx * cosH + -nvy * sinH);
  const jawA = neckGap + NECK_GAP;
  const jawB = neckGap - NECK_GAP;
  const pA = headPt(jawA);
  const pB = headPt(jawB);
  const tA = headTan(jawA);
  const tB = headTan(jawB);
  // Which way along the shoulders each side of the neck goes.
  const sideA = (pA[0] - cx) * npx + (pA[1] - cy) * npy >= 0 ? 1 : -1;
  const baseOf = (sgn: number): Point => [neckBase[0] + npx * sgn * 33, neckBase[1] + npy * sgn * 33];
  const bA = baseOf(sideA);
  const bB = baseOf(-sideA);
  const reachIn = 5;
  // Leaving the head along its own curve, then turning to run down and out to the shoulder.
  const neckCurve = (p: Point, tan: Point, dir: number, b: Point) => {
    const run = Math.hypot(p[0] - b[0], p[1] - b[1]) * 0.45;
    ctx.bezierCurveTo(p[0] + tan[0] * dir * reachIn, p[1] + tan[1] * dir * reachIn, b[0] + nux * run, b[1] + nuy * run, b[0], b[1]);
  };
  const traceNeckFill = () => {
    ctx.beginPath();
    ctx.moveTo(pA[0], pA[1]);
    neckCurve(pA, tA, -1, bA);
    ctx.lineTo(bB[0], bB[1]);
    const run = Math.hypot(pB[0] - bB[0], pB[1] - bB[1]) * 0.45;
    ctx.bezierCurveTo(bB[0] + nux * run, bB[1] + nuy * run, pB[0] + tB[0] * reachIn, pB[1] + tB[1] * reachIn, pB[0], pB[1]);
    ctx.closePath();
  };
  traceNeckFill();
  ctx.fillStyle = cast.skin;
  ctx.fill();
  // The head's shadow on the neck, in a warm skin tone: this is what shows where the chin is.
  ctx.save();
  traceNeckFill();
  ctx.clip();
  ctx.fillStyle = "rgba(96,48,36,0.22)";
  ctx.beginPath();
  ctx.ellipse(cx - nux * 10, cy - nuy * 10, RIG.headR * 1.01, RIG.headR * 0.97, headRot, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(pA[0], pA[1]);
  neckCurve(pA, tA, -1, bA);
  ctx.moveTo(pB[0], pB[1]);
  neckCurve(pB, tB, 1, bB);
  ctx.stroke();

  pathTop();
  ctx.fillStyle = cast.top;
  ctx.fill();

  ctx.save();
  pathTop();
  ctx.clip();
  if (dress) {
    ctx.fillStyle = DOT;
    const spots: Point[] = [[-0.3, 0.2], [0.35, 0.36], [-0.5, 0.72], [0.12, 0.8], [0.62, 0.9], [-0.08, 0.5], [0.08, 0.14], [-0.52, 0.42], [0.54, 0.6], [-0.2, 0.92], [0.28, 0.66], [-0.34, 0.56]];
    for (const [u, v] of spots) {
      const top = torso((u + sinY * 0.3) * 148, RIG.neck);
      const x = top[0] + (hemShift + (u + sinY * 0.3) * hemHalf * 2 - top[0]) * v;
      const y = top[1] + (hemY - top[1]) * v;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The front of the shirt slides round with the body, and is gone from behind.
  if (cosY > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, cosY * 3);
    const front = sinY * 84 * wide * 0.72;
    ctx.strokeStyle = INK;
    ctx.lineCap = "round";
    if (buttonWrap) {
      ctx.lineWidth = 5;
      const a = torso(front, RIG.neck - 12);
      const b = torso(front, 6);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      ctx.fillStyle = INK;
      for (const up of [160, 110, 60]) {
        const dot = torso(front + 11, up);
        ctx.beginPath();
        ctx.arc(dot[0], dot[1], 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cast.outfit === "stripes") {
      ctx.lineWidth = 19;
      ctx.strokeStyle = "#243A5A";
      for (const up of [40, 92, 144, 196]) {
        const a = torso(-140, up);
        const b = torso(140, up);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
    } else if (cast.outfit === "pocket") {
      ctx.lineWidth = 5;
      const p = torso(front - 36 * cosY, 148);
      ctx.beginPath();
      ctx.roundRect(p[0] - 19 * flat, p[1], 38 * flat, 40, 4);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Folds that move with the body: from the armpits, across the waist, and falling in a long dress.
  if (dress) {
    for (const u of [-0.6, -0.22, 0.2, 0.58]) {
      const top = torso(u * 120 * wide, 40);
      fold(top, [hemShift + u * hemHalf * 0.8 + sway * 0.5, (top[1] + hemY) / 2], [hemShift + u * hemHalf + sway, hemY + 14], 12, 0.15);
    }
  }
  // One-sided, on the side the body is pulling: never the same mark mirrored.
  const pull = s.lean >= 0 ? 1 : -1;
  fold(torso(pull * 92 * wide, RIG.neck - 70), torso(pull * 52 * wide, RIG.neck * 0.6), torso(pull * 30 * wide, RIG.neck * 0.42), 7, 0.14);
  fold(torso(-pull * 88 * wide, 62), torso(-pull * 46 * wide, 40 + s.lean * 40), torso(-pull * 6 * wide + sway * 0.5, 22), 7, 0.12);
  // Cel shade down the side away from the light, and the head's shadow on the chest.
  const chest = torso(0, RIG.neck * 0.45);
  ctx.fillStyle = `rgba(23,17,43,${RIG.shadeAlpha})`;
  ctx.beginPath();
  ctx.rect(-W, -H, W * 2, H * 2);
  ctx.ellipse(chest[0] + lit * RIG.shadeShift, chest[1], 100 * wide, 330, s.lean, 0, Math.PI * 2);
  ctx.fill("evenodd");
  const collar = torso(sinY * 20, RIG.neck + 6);
  ctx.beginPath();
  ctx.ellipse(collar[0], collar[1], 100 * wide, 38, s.lean, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  pathTop();
  ink(ctx);
  if (!buttonWrap) {
    // The neckline is a seam, not an edge: lighter than the outline of the body.
    const n0 = torso(-40 * wide, RIG.neck - 2 + shrug * 0.6);
    const n1 = torso(0, RIG.neck - 30 + shrug * 0.6);
    const n2 = torso(40 * wide, RIG.neck - 2 + shrug * 0.6);
    const seam = (dy: number, col: string, w: number) => {
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const u = 0.2 + (0.6 * i) / 14;
        const x = (1 - u) * (1 - u) * n0[0] + 2 * (1 - u) * u * n1[0] + u * u * n2[0];
        const y = (1 - u) * (1 - u) * n0[1] + 2 * (1 - u) * u * n1[1] + u * u * n2[1] + dy;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineCap = "butt";
      ctx.stroke();
    };
    seam(-4, cast.skin, 5);
    seam(4, cast.top, 5);
  }


  if (buttonWrap && cosY > 0) {
    const l = torso(-38 * wide, RIG.neck - 3 + shrug * 0.6);
    const m = torso(0, RIG.neck - 29 + shrug * 0.6);
    const q = torso(38 * wide, RIG.neck - 3 + shrug * 0.6);
    for (const [w, col] of [[18, INK], [11, cast.top]] as const) {
      ctx.beginPath();
      ctx.moveTo(l[0], l[1]);
      ctx.quadraticCurveTo(m[0], m[1], q[0], q[1]);
      ctx.lineWidth = w;
      ctx.lineCap = "round";
      ctx.strokeStyle = col;
      ctx.stroke();
    }
  }

  // Head. Rigid: only what is inside it changes.
  const r = RIG.headR;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(headRot);
  ctx.scale(s.headW, s.headH);
  hairBack(ctx, cast.hairStyle, cast.hair, s);

  pathHead(ctx);
  ctx.fillStyle = cast.skin;
  ctx.fill();
  ctx.save();
  pathHead(ctx);
  ctx.clip();
  ctx.fillStyle = `rgba(23,17,43,${RIG.shadeAlpha})`;
  ctx.beginPath();
  ctx.rect(-W, -H, W * 2, H * 2);
  ctx.ellipse(lit * RIG.shadeShift, -12, r * 1.02, r * 0.99, 0, 0, Math.PI * 2);
  ctx.fill("evenodd");
  if (s.propR === "phone" || s.propL === "phone") {
    // Phone light on the chin. Added light, not paint, and it only really shows in the dark.
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glow = ctx.createRadialGradient(0, r * 1.15, 8, 0, r * 1.15, r * 1.2);
    const strength = RIG.phoneGlow * s.propPop * (s.buzz !== 0 ? RIG.buzzGlow : 1);
    glow.addColorStop(0, `rgba(150,205,255,${strength})`);
    glow.addColorStop(0.55, `rgba(120,180,255,${strength * 0.4})`);
    glow.addColorStop(1, "rgba(120,180,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }
  if (band) {
    // Back to room space: the band belongs to the room, and the head moves through it.
    ctx.save();
    ctx.scale(1 / s.headW, 1 / s.headH);
    ctx.rotate(-headRot);
    ctx.translate(0, band.y - cy);
    ctx.rotate(band.slant);
    const long = r * 1.5;
    const across = ctx.createLinearGradient(-long, 0, long, 0);
    const lit = brighter(cast.skin, RIG.bandLift);
    across.addColorStop(0, `rgba(${lit},0)`);
    across.addColorStop(0.3, `rgba(${lit},${band.alpha})`);
    across.addColorStop(0.7, `rgba(${lit},${band.alpha})`);
    across.addColorStop(1, `rgba(${lit},0)`);
    ctx.fillStyle = across;
    ctx.beginPath();
    ctx.moveTo(-long, 0);
    ctx.quadraticCurveTo(0, -RIG.bandWidth, long, 0);
    ctx.quadraticCurveTo(0, RIG.bandWidth, -long, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  headRing(ctx, neckGap);

  const tx = s.turn * ACT.faceSlide * r * 0.8;
  const ty = faceDropOf(s.pitch) * 0.8;
  hairFront(ctx, cast.hairStyle, cast.hair, tx, ty);

  // The face, then hair closing over it as the head turns away. No swap, so no pop.
  ctx.save();
  pathHead(ctx);
  ctx.clip();
  face(ctx, cast, s);
  const cap = clamp01((Math.abs(s.phi) - RIG.capFrom) / RIG.capSpan);
  if (cap > 0) {
    const slide = Math.sign(s.phi) * smooth01(cap) * RIG.capShift * r;
    const drop = RIG.capDrop * r;
    const skinWindow = () => ctx.ellipse(slide, drop, r, r * 0.96 + drop, 0, 0, Math.PI * 2);
    ctx.beginPath();
    ctx.rect(-W, -H, W * 2, H * 2);
    skinWindow();
    ctx.fillStyle = cast.hair;
    ctx.fill("evenodd");
    ctx.beginPath();
    skinWindow();
    ink(ctx, 9);
  }
  ctx.restore();

  headRing(ctx, neckGap);
  if (cast.hairStyle === "pigtails") pigtails(ctx, cast.hair, s, true);
  if (cast.hairStyle === "bun" && Math.cos(s.phi) < -0.1) bun(ctx, cast.hair, s);
  if (s.back === 0 && s.sweat >= 0) sweatDrop(ctx, s.sweat, s.turn >= 0 ? -1 : 1);
  if (s.back === 0 && s.mark) faceMark(ctx, s.mark, s.markP, s.turn >= 0 ? 1 : -1);
  ctx.restore();

  // Near arms go on top so a hand can reach the face.
  for (const side of [-1, 1] as const) {
    if (behind(side)) continue;
    if (overFace(side)) {
      drawArmInk(side);
      const a = armData(side);
      ctx.save();
      pathTop();
      ctx.clip();
      limbPath(ctx, a.shoulder, a.arm.control, a.arm.end, sleeveTo);
      ctx.strokeStyle = cast.top;
      ctx.lineWidth = RIG.sleeveWidth + 6 + RIG.sleeveLine * 2 + 4;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    } else {
      // A soft shadow where the arm lies across the body, in place of a line.
      const a = armData(side);
      ctx.save();
      pathTop();
      ctx.clip();
      limbPath(ctx, a.shoulder, a.arm.control, a.arm.end);
      ctx.strokeStyle = "rgba(23,17,43,0.24)";
      ctx.lineWidth = RIG.limbWidth + 14;
      ctx.lineCap = "round";
      ctx.stroke();
      // The sleeve too, so the arm reads as coming from the shoulder and not from the chest.
      limbPath(ctx, a.shoulder, a.arm.control, a.arm.end, sleeveTo);
      ctx.strokeStyle = "rgba(23,17,43,0.12)";
      ctx.lineCap = "butt";
      ctx.lineWidth = RIG.sleeveWidth + 10;
      ctx.stroke();
      ctx.restore();
    }
    drawArmColor(side);
  }

  for (const e of s.fx) {
    if (e.kind === "star") impactStar(ctx, armOf(s, frameOf, e.side).arm.end, e.p);
    else dustPuffs(ctx, e.p);
  }

  ctx.restore();

  if (thin > 0) {
    // Fades the drawing itself, from the chin down, most at the feet.
    const fade = ctx.createLinearGradient(0, 0, 0, H);
    fade.addColorStop(RIG.thinFrom, "rgba(0,0,0,0)");
    fade.addColorStop(RIG.thinBodyAt, `rgba(0,0,0,${thin * RIG.thinBody})`);
    fade.addColorStop(1, `rgba(0,0,0,${Math.min(1, thin * RIG.thinLegs)})`);
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
  }
};

type StageArgs = {
  readonly position: readonly [number, number, number];
  readonly camPos: readonly [number, number, number];
  readonly flip: boolean;
  readonly height: number;
  readonly look?: Look;
  readonly facing?: Look;
  readonly lookX: number;
  readonly places: Places;
  readonly table: TableDef | null;
};

const worldOf = (l: Look, places: Places): V3 | null => {
  if (typeof l === "number") return null;
  if (typeof l !== "string") return l;
  return places[l] ?? null;
};

/** The table edge this spot can reach, if it is beside the table. A table is centred on the world origin. */
const tableEdge = (x: number, z: number, table: TableDef | null) => {
  if (!table) return null;
  const nx = Math.max(-table.halfX, Math.min(table.halfX, x));
  const nz = Math.max(-table.halfZ, Math.min(table.halfZ, z));
  if (Math.hypot(x - nx, z - nz) > table.reach) return null;
  const along = Math.abs(x) > table.halfX ? ([0, 0, table.handSpread] as const) : ([table.handSpread, 0, 0] as const);
  const on = (s: number): V3 => [nx + along[0] * s, table.top, nz + along[2] * s];
  return {
    hands: [on(-1), on(1)] as const,
    /** The middle of the table, straight across from here. */
    centre: [0, table.top, nz] as V3,
    /** The spot in front of this seat, where a bowl sits. */
    place: [nx * (table.bowlShare ?? 0.56), table.top, nz] as V3,
  };
};

/** This person's place in this shot: which way is which on the canvas, and how the body and head turn. */
export const makeStage = ({ position, camPos, flip, height, look, facing, lookX, places, table }: StageArgs) => {
  const sign = flip ? -1 : 1;
  const yaw = Math.atan2(camPos[0] - position[0], camPos[2] - position[2]);
  const rx = Math.cos(yaw);
  const rz = -Math.sin(yaw);
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  const unit = height / RIG.figure;
  const eyeY = position[1] + height * 0.69;
  const distance = Math.hypot(camPos[0] - position[0], camPos[2] - position[2]);
  const close = clamp01((RIG.closeFrom - distance) / (RIG.closeFrom - RIG.closeTo));
  const edge = Math.abs(position[1]) < 0.5 ? tableEdge(position[0], position[2], table) : null;

  /** True angle of a world point from the lens, seen from this spot. */
  const angleTo = (target: V3) => {
    const dx = target[0] - position[0];
    const dz = target[2] - position[2];
    return Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz);
  };
  // 1 while the lens can see the front of this person, 0 once it is behind them.
  const frontOf = (a: number) => 1 - smooth01((Math.abs(a) - RIG.backFrom) / (RIG.backTo - RIG.backFrom));
  const cheatBody = (a: number) => a * (1 - RIG.bodyCheat * close * frontOf(a));
  const cheatHead = (a: number) => a * (1 - RIG.headCheat * close * frontOf(a));

  const facingAt = facing !== undefined ? worldOf(facing, places) : edge ? edge.centre : null;
  const trueYaw = facingAt ? angleTo(facingAt) : 0;
  const bodyYaw = cheatBody(trueYaw) * sign;
  const restAngle = cheatHead(trueYaw * (1 - (1 - RIG.headFollow) * frontOf(trueYaw)));
  const rest: LookPoint = facingAt ? { turn: turnOf(restAngle) * sign, pitch: 0 } : { turn: lookX / 60, pitch: 0 };

  const toward = (target: V3): { point: LookPoint; angle: number; across: number } => {
    const dx = target[0] - position[0];
    const dy = target[1] - eyeY;
    const dz = target[2] - position[2];
    const across = dx * rx + dz * rz;
    const depth = dx * fx + dz * fz;
    const angle = Math.atan2(across, depth);
    const pitch = -Math.atan2(dy, Math.max(0.2, Math.hypot(across, depth))) / 0.9;
    return {
      point: { turn: turnOf(cheatHead(angle)) * sign, pitch: Math.max(-0.8, Math.min(0.8, pitch)) },
      angle,
      across: Math.sin(angle) * sign,
    };
  };

  const side = (target?: Look) => {
    if (typeof target === "number") return target < 0 ? -sign : sign;
    const at = (target !== undefined ? worldOf(target, places) : null) ?? edge?.centre ?? facingAt;
    if (!at) return 1;
    const n = toward(at).across + RIG.sideBias;
    return Math.max(-1, Math.min(1, n / RIG.sideBand));
  };

  const resolve = (l0: Look | null | undefined): LookPoint => {
    const l = l0 ?? look;
    if (l === undefined || l === null) return rest;
    if (typeof l === "number") return { turn: l * sign, pitch: 0 };
    if (typeof l !== "string") return toward(l).point;
    switch (l) {
      case "front":
        return { turn: 0, pitch: 0 };
      case "left":
        return { turn: -0.75 * sign, pitch: 0 };
      case "right":
        return { turn: 0.75 * sign, pitch: 0 };
      case "up":
        return { turn: rest.turn, pitch: -0.55 };
      case "down":
        return { turn: rest.turn, pitch: 0.6 };
      case "in":
        // Their own place at the table, never the person straight across.
        return edge ? toward(edge.place).point : { turn: 0.7 * side(), pitch: 0 };
      case "out":
        return { turn: -0.7 * side(), pitch: 0 };
      default: {
        // A person who is not in this shot must not crash it: the head just stays at rest.
        const at = worldOf(l, places);
        return at ? toward(at).point : rest;
      }
    }
  };

  /** Where a world point lands on this person's plane, seen from this camera, in canvas px. */
  const onPlane = (p: V3): readonly [number, number] | null => {
    const n = (q: readonly [number, number, number]) => (q[0] - position[0]) * fx + (q[2] - position[2]) * fz;
    const camDepth = n(camPos);
    const gap = camDepth - n(p);
    if (gap < 0.15) return null;
    const k = camDepth / gap;
    const hit = [camPos[0] + (p[0] - camPos[0]) * k, camPos[1] + (p[1] - camPos[1]) * k, camPos[2] + (p[2] - camPos[2]) * k];
    const across = (hit[0] - position[0]) * rx + (hit[2] - position[2]) * rz;
    return [(across * sign) / unit, (position[1] + height - hit[1]) / unit];
  };

  const reach = (aim: Aim, target: Look | undefined, hand: -1 | 1): readonly [number, number] | null => {
    if (aim === "place") {
      if (!edge) return null;
      // A point of the table nearer the lens than this person: the hand on their plane would land behind the table's own surface. The edge in front of them reads just as well, and shows.
      const nearer = (edge.place[0] - position[0]) * fx + (edge.place[2] - position[2]) * fz > 0.05;
      return onPlane(nearer ? edge.hands[hand < 0 ? 0 : 1] : edge.place);
    }
    if (aim === "edge") {
      if (!edge) return null;
      const a = onPlane(edge.hands[0]);
      const b = onPlane(edge.hands[1]);
      if (!a || !b) return null;
      const mid = (a[0] + b[0]) / 2;
      const half = Math.max(Math.abs(a[0] - b[0]), RIG.handGap) / 2;
      const low = a[0] <= b[0] ? a : b;
      const high = a[0] <= b[0] ? b : a;
      const x = mid + hand * half;
      const y = (hand < 0 ? low : high)[1];
      if (close <= 0) return [x, y];
      const inside = hand * x < RIG.closeHandSide ? hand * RIG.closeHandSide : x;
      return [x + (inside - x) * close, Math.max(y, y + (ACT.shoulderY + RIG.closeHandDrop - y) * close)];
    }
    // A pointing arm goes straight at the target, however far off it is.
    const at = (target !== undefined ? worldOf(target, places) : null) ?? edge?.place ?? null;
    if (!at) return null;
    const shoulder = [hand * RIG.shoulderX, ACT.shoulderY] as const;
    const seen = onPlane(at);
    const rawX = (seen ? seen[0] : hand * 300) - shoulder[0];
    const dx = rawX * hand < RIG.pointOut ? hand * RIG.pointOut : rawX;
    const dy = Math.max(-RIG.pointUp, (seen ? seen[1] : ACT.shoulderY) - shoulder[1]);
    const d = Math.max(1, Math.hypot(dx, dy));
    // A target straight down the lens foreshortens the arm: it stays short, at the side.
    // One behind the person does not: that arm reads as going out past the body.
    const { angle } = toward(at);
    const across = Math.max(Math.abs(Math.sin(angle)), Math.abs(angle) > Math.PI / 2 ? RIG.pointBehind : 0);
    const length = RIG.pointMin + (RIG.pointMax - RIG.pointMin) * across;
    return [shoulder[0] + (dx / d) * length, shoulder[1] + (dy / d) * length];
  };

  const ground = { sin: Math.sin(trueYaw) * sign, cos: Math.cos(trueYaw), depth: distance / unit, height: Math.max(0, camPos[1] - position[1]) / unit };
  const stage: Stage = { side, reach, bodyYaw, ground };
  return { resolve, toward, stage };
};

/**
 * Where a person's hand is in the world on this frame: the torch lens of a phone they are
 * holding, or else the right palm. The hand is a drawing on a billboard, so it moves when
 * the camera does. Everything here comes from the frame number, like the drawing itself.
 */
export const handInWorld = (args: StageArgs, actor: Actor, frame: number): readonly [number, number, number] => {
  const { position, camPos, flip, height } = args;
  const aim = makeStage(args);
  const state = perform(actor, frame, aim.resolve, aim.stage);
  const [x, y] = heldPoint(state);
  const unit = height / RIG.figure;
  const yaw = Math.atan2(camPos[0] - position[0], camPos[2] - position[2]);
  const across = x * unit * (flip ? -1 : 1);
  return [position[0] + Math.cos(yaw) * across, position[1] + height - y * unit + state.hop * unit, position[2] - Math.sin(yaw) * across];
};

/** How much of a pool reaches this spot, 0 to 1. */
const poolReach = (p: LightPool, at: readonly [number, number, number]) => {
  const d = Math.hypot(at[0] - p.pos[0], (at[1] + 1.4 - p.pos[1]) * (p.squash ?? 1), at[2] - p.pos[2]);
  return (1 - smooth01((d - p.hold) / Math.max(0.01, p.reach - p.hold))) * p.strength;
};

/** Which side of the canvas this scene's light comes from, -1 to 1. 0 when nothing reaches. */
const lightSide = (
  pools: readonly LightPool[],
  at: readonly [number, number, number],
  across: (p: LightPool) => number,
) => {
  let sum = 0;
  let total = 0;
  for (const p of pools) {
    const k = poolReach(p, at);
    sum += k * across(p);
    total += k;
  }
  if (total <= 0.001) return 0;
  return Math.max(-1, Math.min(1, (sum / total) * 1.2)) * Math.min(1, total * 1.6);
};

type Props = {
  /** The cast id. Also the key for this person's random habits. */
  readonly kind: Kind;
  /** How this person looks. */
  readonly cast: CastEntry;
  /** Cast ids, seats and marks of this shot, for looks and pointing. */
  readonly places: Places;
  /** The table people rest their hands on, if there is one here. */
  readonly table: TableDef | null;
  /** Their index in the cast table, so only one person changes pose at a time. */
  readonly slot?: number;
  /** 0 is solid. Up to 0.15 lets the room through this figure. See rich/RichFigure.tsx. */
  readonly seeThrough?: number;
  /** Canvas resolution, 1 or 1.5. Use figureRes so a close head is never magnified past about 1.2x. */
  readonly res?: number;
  readonly position: [number, number, number];
  readonly height?: number;
  /** Base expression. Acts can change it. */
  readonly mood?: Mood;
  readonly lookX?: number;
  readonly flip?: boolean;
  readonly opacity?: number;
  readonly seed?: number;
  /**
   * Tense stillness: slower blinks, every 2-3 s, and no listening nods. The body keeps
   * the same quiet residual and slow weight shifts, so flipping it moves nobody. Use
   * "hard" for a true freeze, which should only ever last a moment. For a freeze on a
   * word, use `freeze` on the acting track.
   */
  readonly still?: boolean | "hard";
  /** How much light falls on the drawing, 0 to 1. */
  readonly light?: number;
  /** Camera position, so the drawing can turn to face this exact frame. */
  readonly camPos: [number, number, number];
  readonly castsShadow?: boolean;
  /** On a bench at the table: no legs, and the lap points under the table. */
  readonly seated?: boolean;

  /** Walking between marks in this shot. Pass walkPosition as `position` and walkFacing as `facing`. */
  readonly walk?: WalkPlan;
  /** The acting track. Without it the person acts on their own. */
  readonly acts?: readonly Act[];
  /** Seconds on the episode clock. Acts, speech and `hears` run on this. */
  readonly clock?: number;
  /** Lines this person speaks. */
  readonly speech?: readonly Span[];
  /** Lines someone else speaks. This person reacts. */
  readonly hears?: readonly Span[];
  /** Who they turn to while listening. */
  readonly hearFrom?: Look;
  /** Where they look by default. */
  readonly look?: Look;
  /**
   * Where the body points. People beside the table face across it unless told
   * otherwise. A camera behind them sees their back, continuously, and a head with
   * something to look at turns to it as far as the neck goes. Use "front" for the lens.
   */
  readonly facing?: Look;
  /** How much of the room's attention they get. Scales the idle motion. */
  readonly role?: Role;
};

/** One person's direction for a scene. Forward it whole from a per-seat cast prop. */
export type Direction = Pick<
  Props,
  "acts" | "speech" | "hears" | "hearFrom" | "look" | "facing" | "role" | "mood" | "still"
>;

/** A hand-drawn 2D character standing inside the 3D world. */
export const Character: React.FC<Props> = ({
  kind,
  cast,
  places,
  table,
  slot,
  seeThrough = 0,
  res = 1,
  position,
  height = 2.3,
  mood = "calm",
  lookX = 0,
  flip = false,
  opacity = 1,
  seed = 0,
  still = false,
  light = 1,
  camPos,
  castsShadow = true,
  seated = false,
  walk,
  acts,
  clock,
  speech,
  hears,
  hearFrom,
  look,
  facing,
  role = "listener",
}) => {
  const localFrame = useCurrentFrame();
  const frame = clock === undefined ? localFrame : Math.round(clock * ACT.fps);
  const shade = useMemo(
    () => new THREE.Color("#3A3A78").lerp(new THREE.Color("#FFFFFF"), light),
    [light],
  );

  const mesh = useRef<THREE.Mesh>(null);
  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = Math.round(W * res);
    c.height = Math.round(H * res);
    return c;
  }, [res]);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [canvas]);

  const { habits, glances } = cast;
  const actor = useMemo(
    () => compileActor({ kind, seed, mood, role, acts, speech, hears, hearFrom, still, habits, glances, slot, walk, tilt: cast.tilt, seated }),
    [kind, seed, mood, role, acts, speech, hears, hearFrom, still, habits, glances, slot, walk, cast.tilt, seated],
  );

  const { rig, pools } = useRigState();
  const aim = makeStage({ position, camPos, flip, height, look, facing, lookX, places, table });
  const state = perform(actor, frame, aim.resolve, aim.stage);

  // Which way this scene's light falls on the canvas, for the cel shade.
  const lit = lightSide(pools, position, (p) => aim.toward(p.pos).across);
  const windowPool = pools.find((p) => p.id === "window");
  const bandAlpha = windowPool
    ? Math.min(RIG.bandMax, rig.glow.shaft * (RIG.bandFloor + poolReach(windowPool, position)) * RIG.bandStrength)
    : 0;
  const bandSlant = windowPool && aim.toward(windowPool.pos).across < 0 ? -RIG.bandSlant : RIG.bandSlant;
  // See-through is mostly a fade of the finished figure in RichFigure. This is the small part that thins the drawing.
  const thin = 1 - opacity * (1 - seeThrough * 0.7);
  const lap = seated ? aim.stage.side() : 0;

  useLayoutEffect(() => {
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
    const y = RIG.bandY + (random(`band-${kind}`) - 0.5) * RIG.bandSpread;
    const band = bandAlpha > 0.01 ? { alpha: bandAlpha, y, slant: bandSlant } : null;
    ctx.setTransform(res, 0, 0, res, 0, 0);
    drawRig(ctx, { cast, s: state, lit, band, thin, lap });
    texture.needsUpdate = true;
    // RichFigure reads this every frame, so the head's shading follows the head wherever a pose puts it.
    if (mesh.current) {
      const f = rigFrame(state);
      const unit = height / RIG.figure;
      mesh.current.userData.head = [f.cx * unit * (flip ? -1 : 1), height - f.cy * unit + state.hop * unit];
    }
  }, [canvas, texture, kind, cast, res, state, lit, bandAlpha, bandSlant, thin, lap, height, flip]);

  const unit = height / RIG.figure;
  const shadowShape = useMemo(
    () => new THREE.MeshDistanceMaterial({ map: texture, alphaTest: 0.5, side: THREE.DoubleSide }),
    [texture],
  );
  const yaw = Math.atan2(camPos[0] - position[0], camPos[2] - position[2]);
  const lift = state.hop * unit;

  return (
    <group position={position} rotation={[0, yaw, 0]}>
      {/* A round contact shadow, for figures that stand on open ground. */}
      {castsShadow ? (
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[height * 0.17, 24]} />
          <meshBasicMaterial color={INK} transparent opacity={0.3 * opacity * (1 - Math.min(0.6, state.hop / 240))} />
        </mesh>
      ) : null}
      <group position={[0, lift, 0]} rotation={[0, 0, state.spin]}>
        <mesh
          ref={mesh}
          position={[0, (H / 2 - RIG.headroom) * -unit + height, 0]}
          scale={[flip ? -1 : 1, 1, 1]}
          castShadow={castsShadow}
          customDistanceMaterial={shadowShape}
          // Drawn after the opaque room and before other figures, nearest first. It writes
          // depth, so anyone behind it fails the depth test and it only blends with the room.
          renderOrder={seeThrough > 0 ? -1 - 1 / (1 + Math.hypot(camPos[0] - position[0], camPos[2] - position[2])) : 0}
        >
          <planeGeometry args={[W * unit, H * unit]} />
          <meshBasicMaterial
            map={texture}
            color={shade}
            transparent
            alphaTest={0.05}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};

/**
 * The canvas resolution for a figure, from how big its head lands on screen: 1, or 1.5 once
 * the canvas would be magnified past about 1.2x. Call it with the shot's first pose, so a
 * figure keeps one resolution for the whole shot.
 */
export const figureRes = (
  height: number,
  position: readonly [number, number, number],
  camPos: readonly [number, number, number],
  fov: number,
  screenHeight = 1920,
) => {
  const distance = Math.max(0.2, Math.hypot(camPos[0] - position[0], camPos[1] - (position[1] + height * 0.69), camPos[2] - position[2]));
  const worldPerCanvasPx = height / RIG.figure;
  const screenPerWorld = screenHeight / 2 / Math.tan((fov * Math.PI) / 360) / distance;
  return worldPerCanvasPx * screenPerWorld > 1.2 ? 1.5 : 1;
};
