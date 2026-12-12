import { Easing, interpolate } from "remotion";

/**
 * The camera is a list of segments. Each one lerps two poses with a single eased
 * progress value, so nothing can overshoot or keep moving through a key. There is
 * no noise, no roll and no orbit: a shot rests, drifts, or makes one eased move.
 */

export type V3 = [number, number, number];

export type Pose = { readonly pos: V3; readonly look: V3; readonly fov: number };

/**
 * The world point at a place on screen, for standing a near prop on the frame edge from a
 * shot's first pose. ndcX and ndcY run -1 to 1, right and up. depth is world units along the view.
 */
export const atScreen = (first: Pose, ndcX: number, ndcY: number, depth: number): V3 => {
  const d = [first.look[0] - first.pos[0], first.look[1] - first.pos[1], first.look[2] - first.pos[2]];
  const n = Math.hypot(d[0], d[1], d[2]) || 1;
  const f = [d[0] / n, d[1] / n, d[2] / n];
  const rn = Math.hypot(f[0], f[2]) || 1;
  const r = [-f[2] / rn, 0, f[0] / rn];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const halfH = Math.tan((first.fov * Math.PI) / 360);
  const halfW = halfH * 0.5625;
  const at = (i: number) => first.pos[i] + f[i] * depth + r[i] * ndcX * halfW * depth + u[i] * ndcY * halfH * depth;
  return [at(0), at(1), at(2)];
};

/**
 * drift      constant speed, holds of 0.6-2.5 s. Ramps in or out wherever it meets a stop.
 * bell-hold  holds over 2.5 s, from and to zero speed
 * connector  one eased move between two holds, 0.8-1.4 s
 * settle     arrives moving under a dissolve and lands on the speed of the hold after it
 * freeze     from === to, exactly zero speed
 * clip       part of a longer segment, so two shots can ride one move through their dissolve
 */
export type SegEase = "drift" | "bell-hold" | "connector" | "settle" | "freeze" | "clip";

export type Seg = {
  /** Absolute episode frames. */
  readonly f0: number;
  readonly f1: number;
  readonly from: Pose;
  readonly to: Pose;
  readonly ease: SegEase;
  /** drift only: frames of ramp from and to zero speed. 0 keeps the cruise speed through that end. */
  readonly rampIn?: number;
  readonly rampOut?: number;
  /** settle only: speed it lands on, as a share of its own mean speed. */
  readonly landing?: number;
  /** clip only: the whole move this is a part of. */
  readonly whole?: Seg;
};

const bell = Easing.inOut(Easing.sin);
const connector = Easing.bezier(0.4, 0, 0.7, 1);
const settleBase = Easing.out(Easing.cubic);

/** Distance covered by a smoothstep ramp in speed, from 0 to x of its length. */
const rampDistance = (x: number) => x ** 3 - x ** 4 / 2;

/** Cruise speed of a drift as a share of its mean, once the ramps have taken their part. */
const cruise = (r0: number, r1: number) => 1 / (1 - (r0 + r1) / 2);

/** Constant speed, with smooth ramps to zero speed at either end. r0 and r1 are shares of the length. */
const driftProgress = (u: number, r0: number, r1: number) => {
  const vc = cruise(r0, r1);
  if (r0 > 0 && u < r0) return vc * r0 * rampDistance(u / r0);
  if (r1 > 0 && u > 1 - r1) return 1 - vc * r1 * rampDistance((1 - u) / r1);
  return vc * (r0 / 2 + (u - r0));
};

const rampShares = (seg: Seg) => {
  const length = Math.max(1, seg.f1 - seg.f0);
  const r0 = (seg.rampIn ?? 0) / length;
  const r1 = (seg.rampOut ?? 0) / length;
  // A drift too short for both ramps shares its length between them.
  const over = Math.max(1, (r0 + r1) / 0.8);
  return [r0 / over, r1 / over] as const;
};

/** How far along a segment a share of its time has got. Never overshoots, and lands exactly on 1. */
const progress = (seg: Seg, u: number) => {
  switch (seg.ease) {
    case "drift": {
      const [r0, r1] = rampShares(seg);
      return driftProgress(u, r0, r1);
    }
    case "bell-hold":
      return bell(u);
    case "connector":
      return connector(u);
    case "settle":
      // The cubic adds this much speed at the end and nothing at the start, with the same end points.
      return settleBase(u) + (seg.landing ?? 0) * u * u * (u - 1);
    case "freeze":
      return 0;
    case "clip":
      return u;
  }
};

/** A segment's move as one vector: where the camera goes and where it looks. */
const moveOf = (seg: Seg) =>
  [...seg.to.pos, ...seg.to.look].map((v, i) => v - [...seg.from.pos, ...seg.from.look][i]);

const travel = (seg: Seg) => Math.hypot(...moveOf(seg));

/** True when two moves carry on the same way, so one can hand its speed to the other. */
const sameWay = (a: Seg, b: Seg) => {
  const p = moveOf(a);
  const q = moveOf(b);
  const along = p.reduce((sum, v, i) => sum + v * q[i], 0);
  return along / Math.max(travel(a) * travel(b), 1e-9) > SAME_WAY;
};

/** Frames a drift takes to start from or come to a stop. */
const DRIFT_RAMP = 10;
/** Cosine between two moves that count as one direction. */
const SAME_WAY = 0.97;

/**
 * Joins a shot's segments so the camera's speed never steps. A settle lands on the
 * speed of the drift after it, when the two go the same way. Anywhere else a drift meets
 * a stop, a freeze or a connector it eases in or out. The ends of a shot sit under a
 * dissolve, so they keep moving.
 */
export const chainSegs = (segs: readonly Seg[]): readonly Seg[] => {
  const ramped = segs.map((seg, i) => {
    if (seg.ease !== "drift") return seg;
    const before = segs[i - 1];
    const after = segs[i + 1];
    return {
      ...seg,
      rampIn: before && !(before.ease === "settle" && sameWay(before, seg)) ? DRIFT_RAMP : 0,
      rampOut: after ? DRIFT_RAMP : 0,
    };
  });
  return ramped.map((seg, i) => {
    const next = ramped[i + 1];
    if (seg.ease !== "settle" || next?.ease !== "drift" || !sameWay(seg, next)) return seg;
    const [r0, r1] = rampShares(next);
    const nextSpeed = (travel(next) / (next.f1 - next.f0)) * cruise(r0, r1);
    const ownSpeed = travel(seg) / (seg.f1 - seg.f0);
    return { ...seg, landing: Math.min(1, nextSpeed / Math.max(ownSpeed, 1e-6)) };
  });
};

const mix = (a: number, b: number, e: number) => a + (b - a) * e;
const mix3 = (a: V3, b: V3, e: number): V3 => [mix(a[0], b[0], e), mix(a[1], b[1], e), mix(a[2], b[2], e)];

const mixPose = (a: Pose, b: Pose, e: number): Pose => ({
  pos: mix3(a.pos, b.pos, e),
  look: mix3(a.look, b.look, e),
  fov: mix(a.fov, b.fov, e),
});

/** Where the camera is at an absolute frame. Holds the first and last pose outside the list. */
export const poseAt = (segs: readonly Seg[], frame: number): Pose => {
  const seg = segs.find((s) => frame < s.f1) ?? segs[segs.length - 1];
  if (seg.whole) return poseAt([seg.whole], frame);
  const u = Math.min(1, Math.max(0, (frame - seg.f0) / Math.max(1, seg.f1 - seg.f0)));
  return mixPose(seg.from, seg.to, progress(seg, u));
};

/** The stretch of a move between two frames. Both shots of a dissolve can hold one, and so match exactly. */
export const clipSeg = (seg: Seg, f0: number, f1: number): Seg => ({
  f0,
  f1,
  from: poseAt([seg], f0),
  to: poseAt([seg], f1),
  ease: "clip",
  whole: seg,
});

/**
 * Sine dissolve, 0 at frame s and 1 at frame s + D. The incoming shot sits on top
 * and only its opacity animates, so CSS gives the plain sRGB mix.
 */
export const dissolveAlpha = (frame: number, s: number, D: number) =>
  D <= 0
    ? 1
    : interpolate(frame, [s, s + D], [0, 1], {
        easing: Easing.inOut(Easing.sin),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

export type Punch = { readonly scale: number; readonly y: number };

const PUNCH_FRAMES = 9;

/**
 * Impact punch for a physical hit, from a frozen camera. The whole change lands on
 * the hit frame, with no oscillation. Exactly nothing before the hit, and about 12%
 * stays for the rest of the shot. Goes on the shot layer as a CSS transform.
 */
export const punchAt = (frame: number, hit: number, A: number): Punch => {
  const k = frame - hit;
  if (k < 0) return { scale: 1, y: 0 };
  const body = k < PUNCH_FRAMES ? (1 - k / PUNCH_FRAMES) ** 2 : 0;
  const level = 0.12 + 0.88 * body;
  return { scale: 1 + A * level, y: 10 * (A / 0.04) * level };
};
