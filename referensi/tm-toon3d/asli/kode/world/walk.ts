/**
 * Walking between marks. Pure maths, no drawing: everything is a function of the frame.
 *
 * A planted foot must not slide, so a foot is never animated on the canvas. Each step
 * picks a fixed point on the ground, and what the rig draws is that point minus where the
 * body has got to. The feet cannot slip, whatever the speed, the easing or the camera.
 *
 * Written from one measured walk of a professional 2D cartoon, technique only: a step of
 * 11 frames, a cycle of 22, a foot on the ground for 14 of those 22, and a head that rises
 * and falls about a fifth of its own width on every step.
 */

type P3 = readonly [number, number, number];

/** Rig pixels per world unit come from the figure's height, so the caller passes `unit` (world per rig px). */
export type Gait = "stroll" | "hurry" | "creep" | "run";

type GaitDef = {
  /** Frames for a full cycle: two steps. */
  readonly cycle: number;
  /** Frames one foot spends on the ground, out of the cycle. */
  readonly stance: number;
  /** How far one foot travels in a cycle, rig px. */
  readonly stride: number;
  /** How far the head rises and falls on each step, rig px. */
  readonly bob: number;
  /** How high a swinging foot gets, rig px. */
  readonly lift: number;
  /** Forward lean while moving, radians. */
  readonly lean: number;
  /** How far an empty hand swings out and back, rig px. */
  readonly arm: number;
  /** How far the hips sway across the path, rig px. */
  readonly sway: number;
  /** Sits the body lower while moving, rig px. For a sneaking walk. */
  readonly crouch: number;
};

/** The measured walk is `stroll`. The others are the same machine at other tempos. */
export const GAITS: Readonly<Record<Gait, GaitDef>> = {
  stroll: { cycle: 22, stance: 14, stride: 250, bob: 55, lift: 34, lean: 0.08, arm: 62, sway: 8, crouch: 0 },
  hurry: { cycle: 15, stance: 9, stride: 330, bob: 42, lift: 46, lean: 0.18, arm: 90, sway: 6, crouch: 8 },
  creep: { cycle: 34, stance: 23, stride: 150, bob: 20, lift: 22, lean: 0.14, arm: 24, sway: 6, crouch: 30 },
  /** Both feet are off the ground for a moment on every step. */
  run: { cycle: 12, stance: 5, stride: 400, bob: 44, lift: 62, lean: 0.3, arm: 120, sway: 5, crouch: 18 },
};

/** A walk to one mark. Give it `at`, the frame the walk starts, or `arrive`, the frame the last foot lands, or both. */
export type WalkLeg = {
  /** First frame of the walk, on the film's clock. */
  readonly at?: number;
  /** Last frame of the walk. Use this to land on a word. */
  readonly arrive?: number;
  /** A seat or mark of the set, a cast id, or a world point. */
  readonly to: string | P3;
  /** Default stroll. */
  readonly gait?: Gait;
  /** Turn toward this after arriving: a cast id, a seat or mark, a world point, or "front" for the lens. Default: keep the heading. */
  readonly face?: string | P3;
};

/** A WalkLeg whose names have been resolved to world points. */
export type ResolvedLeg = Omit<WalkLeg, "to" | "face"> & { readonly to: P3; readonly face?: P3 };

type Leg = {
  readonly f0: number;
  readonly f1: number;
  readonly T: number;
  readonly from: P3;
  readonly to: P3;
  readonly dist: number;
  readonly ux: number;
  readonly uz: number;
  readonly heading: number;
  readonly faceHeading?: number;
  readonly def: GaitDef;
  readonly v: number;
  readonly ramp: number;
  readonly stepF: number;
  readonly steps: number;
  readonly swing: number;
  /** Where step k lands, rig px from the start of the leg. plants[0] is 0: both feet start there. */
  readonly plants: readonly number[];
};

export type WalkPlan = {
  readonly start: P3;
  readonly unit: number;
  readonly legs: readonly Leg[];
  /** Which way the body points before the first leg, radians. Null: down the first leg. */
  readonly firstHeading: number | null;
};

/** One foot on one frame. */
type Foot = {
  /** Along the path from the body, rig px. Ahead is positive. */
  readonly o: number;
  /** Height off the ground, rig px. */
  readonly lift: number;
  /** 1 on the ground, 0 at the top of a swing. */
  readonly down: number;
  /** 0 to 1 through a swing, 0 otherwise. */
  readonly swing: number;
};

export type WalkPose = {
  /** 0 standing, 1 in full stride. */
  readonly amt: number;
  readonly feet: readonly [Foot, Foot];
  /** Added to the body's height. Positive is lower. */
  readonly rootY: number;
  readonly sway: number;
  readonly lean: number;
  /** Arm swing, rig px along the path. Canvas left, right. */
  readonly arms: readonly [number, number];
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const u = clamp01(v);
  return u * u * (3 - 2 * u);
};
const lerpAngle = (a: number, b: number, u: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * u;
/** Turns take this long, and start this far ahead of the first step. */
const TURN_FRAMES = 11;
const TURN_LEAD = 8;

const legOf = (from: P3, spec: ResolvedLeg, unit: number, earliest: number): Leg | null => {
  const dx = spec.to[0] - from[0];
  const dz = spec.to[2] - from[2];
  const length = Math.hypot(dx, dz);
  if (length < 0.01) return null;
  const dist = length / unit;
  const def = GAITS[spec.gait ?? "stroll"];
  const step0 = def.cycle / 2;
  const v0 = def.stride / def.cycle;

  let f0: number;
  let f1: number;
  if (spec.at !== undefined && spec.arrive !== undefined) {
    f0 = spec.at;
    f1 = spec.arrive;
  } else {
    // At a natural speed, a whole number of steps. It starts and stops with one step of easing.
    const n = Math.max(2, Math.round((dist / v0 + step0) / step0));
    const frames = n * step0;
    if (spec.arrive !== undefined) {
      f1 = spec.arrive;
      f0 = f1 - frames;
    } else {
      f0 = spec.at ?? earliest;
      f1 = f0 + frames;
    }
  }
  f0 = Math.max(earliest, f0);
  f1 = Math.max(f0 + def.cycle * 0.75, f1);

  const T = f1 - f0;
  const steps = Math.max(2, Math.round(T / step0));
  const stepF = T / steps;
  const ramp = stepF;
  const v = dist / Math.max(1, T - ramp);
  const swing = (stepF * 2 * (def.cycle - def.stance)) / def.cycle;
  const lead = v * stepF * (def.stance / def.cycle);

  const leg = { f0, f1, T, from, to: spec.to, dist, ux: dx / length, uz: dz / length, heading: Math.atan2(dx, dz), def, v, ramp, stepF, steps, swing };
  const plants = [0];
  for (let k = 1; k <= steps; k++) plants.push(k >= steps - 1 ? dist : Math.min(dist, distanceAt(leg, k * stepF) + lead));
  const faceHeading = spec.face ? Math.atan2(spec.face[0] - spec.to[0], spec.face[2] - spec.to[2]) : undefined;
  return { ...leg, plants, faceHeading };
};

/** How far along the leg the body is at t frames, rig px. Eased over the first and last step. */
function distanceAt(leg: { readonly T: number; readonly v: number; readonly ramp: number; readonly dist: number }, t: number) {
  const { T, v, ramp: r, dist } = leg;
  if (t <= 0) return 0;
  if (t >= T) return dist;
  if (t < r) {
    const u = t / r;
    return v * r * (u * u * u - (u * u * u * u) / 2);
  }
  if (t > T - r) {
    const w = (T - t) / r;
    return dist - v * r * (w * w * w - (w * w * w * w) / 2);
  }
  return v * (t - r / 2);
}

/**
 * Compiles the walk. Legs follow each other in order. `from` is the floor point the person
 * starts on. `unit` is world units per rig pixel.
 */
export const planWalk = (from: P3, legs: readonly ResolvedLeg[], unit: number, firstHeading: number | null = null): WalkPlan => {
  const out: Leg[] = [];
  let at: P3 = [from[0], 0, from[2]];
  let earliest = -1e6;
  for (const spec of legs) {
    const leg = legOf(at, spec, unit, earliest);
    if (!leg) continue;
    out.push(leg);
    at = leg.to;
    earliest = leg.f1;
  }
  return { start: from, unit, legs: out, firstHeading };
};

/** The leg under way on this frame, or the last one done. Null before the first. */
const legAt = (plan: WalkPlan, frame: number) => {
  let found: Leg | null = null;
  for (const leg of plan.legs) {
    if (frame < leg.f0) break;
    found = leg;
  }
  return found;
};

/** Where the person stands on the floor on this frame. */
export const walkPosition = (plan: WalkPlan, frame: number): [number, number, number] => {
  const leg = legAt(plan, frame);
  if (!leg) return [plan.start[0], 0, plan.start[2]];
  const s = distanceAt(leg, frame - leg.f0) * plan.unit;
  return [leg.from[0] + leg.ux * s, 0, leg.from[2] + leg.uz * s];
};

/** The way the body points, in world radians: 0 is +z. It eases round before a leg and after an arrival. */
export const walkHeading = (plan: WalkPlan, frame: number) => {
  const first = plan.legs[0];
  let h = plan.firstHeading ?? first?.heading ?? 0;
  for (const leg of plan.legs) {
    if (frame <= leg.f0 - TURN_LEAD) break;
    h = lerpAngle(h, leg.heading, smooth((frame - (leg.f0 - TURN_LEAD)) / TURN_FRAMES));
    if (leg.faceHeading !== undefined && frame > leg.f1 - 2) {
      h = lerpAngle(h, leg.faceHeading, smooth((frame - (leg.f1 - 2)) / TURN_FRAMES));
    }
  }
  return h;
};

/** A world point straight ahead, far enough that the person's own position does not matter. Pass it as `facing`. */
export const walkFacing = (plan: WalkPlan, frame: number): [number, number, number] => {
  const at = walkPosition(plan, frame);
  const h = walkHeading(plan, frame);
  return [at[0] + Math.sin(h) * 6, 0, at[2] + Math.cos(h) * 6];
};

const REST: WalkPose = {
  amt: 0,
  feet: [
    { o: 0, lift: 0, down: 1, swing: 0 },
    { o: 0, lift: 0, down: 1, swing: 0 },
  ],
  rootY: 0,
  sway: 0,
  lean: 0,
  arms: [0, 0],
};

/** One foot. Foot 0 takes steps 1, 3, 5, foot 1 takes 2, 4, 6. */
const footAt = (leg: Leg, foot: 0 | 1, t: number, body: number): Foot => {
  let k = foot === 0 ? 1 : 2;
  let onGround = 0;
  for (; k <= leg.steps; k += 2) {
    const land = k * leg.stepF;
    const up = land - leg.swing;
    if (t < up) break;
    const target = leg.plants[k];
    if (t < land) {
      const q = (t - up) / leg.swing;
      const world = onGround + (target - onGround) * smooth(q);
      const lift = leg.def.lift * Math.sin(Math.PI * Math.pow(q, 0.85));
      return { o: world - body, lift, down: 1 - Math.sin(Math.PI * q), swing: q };
    }
    onGround = target;
  }
  return { o: onGround - body, lift: 0, down: 1, swing: 0 };
};

/** Everything the legs and the body do on this frame. Exactly neutral while standing. */
export const walkPoseAt = (plan: WalkPlan, frame: number): WalkPose => {
  const leg = legAt(plan, frame);
  if (!leg || frame >= leg.f1) return REST;
  const t = frame - leg.f0;
  const { stepF, ramp, T, def } = leg;
  const amt = smooth(t / ramp) * (1 - smooth((t - (T - ramp)) / ramp));
  const body = distanceAt(leg, t);
  const beat = (2 * Math.PI * t) / stepF;
  // Lowest just after a foot lands, highest as the feet pass.
  const bob = (def.bob / 2) * (1 + Math.cos(beat - (2 * Math.PI * 2) / stepF)) * amt;
  // An arm comes forward with the opposite foot, a frame or so behind it.
  const swing = Math.cos(Math.PI * ((t - stepF - 1.5) / stepF));
  return {
    amt,
    feet: [footAt(leg, 0, t, body), footAt(leg, 1, t, body)],
    rootY: bob + def.crouch * amt,
    sway: def.sway * Math.sin(beat / 2 + 0.6) * amt,
    lean: (def.lean + 0.012 * Math.sin(beat)) * amt,
    arms: [-swing * def.arm * amt, swing * def.arm * amt],
  };
};

/**
 * Where the two feet are in the world, for dark patches under the shoes. Each is
 * [x, z, how much it is on the ground]. Only the along-path part is true; the sideways
 * offset is left to the caller.
 */
export const walkFeet = (plan: WalkPlan, frame: number, pose: WalkPose) => {
  const leg = legAt(plan, frame);
  const at = walkPosition(plan, frame);
  if (!leg) return null;
  return pose.feet.map((f) => [at[0] + leg.ux * f.o * plan.unit, at[2] + leg.uz * f.o * plan.unit, f.down] as const);
};

/** How long a walk over this distance takes at a gait, in frames. For laying a walk out against words. */
export const walkFrames = (distance: number, unit: number, gait: Gait = "stroll") => {
  const def = GAITS[gait];
  const step = def.cycle / 2;
  return Math.max(2, Math.round((distance / unit / (def.stride / def.cycle) + step) / step)) * step;
};
