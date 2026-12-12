import { ACT, compileActor, SEAT_DROP } from "../world/acting";
import type { Actor, CastEntry, Kind } from "../world/acting";
import { handInWorld } from "../world/Character";
import type { V3 } from "../world/rich/set";
import { planWalk, walkFacing, walkPosition, WalkPlan } from "../world/walk";
import { ACTS, flipFor } from "./acting";
import { CAST, Person } from "./cast";
import { SETS } from "./index";
import { cameraOf, Placing, StoryShot } from "./shots";

/**
 * A NEW STORY LEAVES THIS FILE ALONE.
 *
 * Where people are in a shot, shared by Scene.tsx, which draws them, and by a light that
 * has to follow one of them. This file uses React components, so scripts/check-shots.mjs
 * must never load it: only Scene.tsx and lightTrack.ts import it.
 */

/** A figure's height in world units. Their head centre is at y 1.55 standing and 1.31 seated. */
export const HEIGHT = 2.25;

const setOf = (shot: StoryShot) => SETS[shot.set as keyof typeof SETS];

/** A placing's head centre: a seat, a mark, or a world point. */
export const seatOf = (shot: StoryShot, placing: Placing): V3 => {
  if (typeof placing.seat !== "string") return placing.seat;
  const set = setOf(shot);
  const at = set.seats[placing.seat] ?? set.marks[placing.seat];
  if (!at) throw new Error(`Shot ${shot.id}: "${placing.seat}" is not a seat or mark of set ${shot.set}.`);
  return at;
};

/** The foot of the drawing. On the floor when standing. Seated, below it, and the bench hides the legs. */
export const baseOf = (seat: V3, placing: Placing): [number, number, number] => [seat[0], placing.standing || placing.walk ? 0 : -SEAT_DROP, seat[2]];

/** Who is in this shot, in blocking order. Their index is their slot. */
export const peopleIn = (shot: StoryShot) => Object.entries(shot.blocking) as [Person, Placing][];

const plans = new Map<string, WalkPlan | null>();

/** A person's walk in this shot, compiled once. null if they stay put. */
export const walkOf = (shot: StoryShot, who: Person): WalkPlan | null => {
  const key = `${shot.id}:${who}`;
  const known = plans.get(key);
  if (known !== undefined) return known;
  const placing = shot.blocking[who];
  let plan: WalkPlan | null = null;
  if (placing?.walk?.length) {
    const set = setOf(shot);
    const point = (p: string | V3): V3 => {
      if (typeof p !== "string") return p;
      // "front" is the lens at the start of the shot, so a person can end up facing the viewer.
      if (p === "front") return cameraOf(shot, shot.s).pos;
      // A cast id means wherever that person is placed in this shot.
      const other = shot.blocking[p as Person];
      if (other) return seatOf(shot, other);
      const at = set.seats[p] ?? set.marks[p];
      if (!at) throw new Error(`Shot ${shot.id}: "${p}" is not a seat or mark of set ${shot.set}.`);
      return at;
    };
    const legs = placing.walk.map((leg) => ({ ...leg, to: point(leg.to), face: leg.face === undefined ? undefined : point(leg.face) }));
    const from = seatOf(shot, placing);
    const firstHeading = placing.facing === undefined ? null : ((f: V3) => Math.atan2(f[0] - from[0], f[2] - from[2]))(point(placing.facing));
    plan = planWalk(from, legs, HEIGHT / ACT.figure, firstHeading);
  }
  plans.set(key, plan);
  return plan;
};

/** Where a person stands on this frame: their seat, or wherever their walk has got to. */
export const standAt = (shot: StoryShot, who: Person, frame: number): [number, number, number] => {
  const plan = walkOf(shot, who);
  return plan ? walkPosition(plan, frame) : baseOf(seatOf(shot, shot.blocking[who] as Placing), shot.blocking[who] as Placing);
};

/** Everything a look or a pointing arm can name in this shot. A walker is wherever they are on this frame. */
export const placesIn = (shot: StoryShot, frame: number): Readonly<Record<string, V3>> => {
  const set = setOf(shot);
  return { ...set.seats, ...set.marks, ...Object.fromEntries(peopleIn(shot).map(([who, placing]) => [who, walkOf(shot, who) ? standAt(shot, who, frame) : seatOf(shot, placing)])) };
};

/** A Look for a person's body: where a walker's heading points, or the Placing's own facing. */
export const facingOf = (shot: StoryShot, who: Person, frame: number): V3 | string | undefined => {
  const plan = walkOf(shot, who);
  return plan ? walkFacing(plan, frame) : shot.blocking[who]?.facing;
};

/** How the drawing is compiled, so the hand below is the hand on screen. */
const actorSpec = (shot: StoryShot, who: Person, slot: number) => {
  const cast: CastEntry = CAST[who];
  const walk = walkOf(shot, who) ?? undefined;
  return { kind: who as Kind, seed: slot * 1.7, mood: "calm" as const, role: "focus" as const, acts: ACTS[who], still: shot.tense ?? false, habits: cast.habits, glances: cast.glances, slot, walk, tilt: cast.tilt, seated: !shot.blocking[who]?.standing && !shot.blocking[who]?.walk };
};

const actors = new Map<string, Actor>();

/**
 * Where a person's hand is in the world on a frame: the torch lens of a phone they hold,
 * or else the right palm. null when they are not in this shot. Use it for a light carried
 * in the hand, as lightTrack.ts does for the torch.
 */
export const handWorld = (who: Person, shot: StoryShot, frame: number): V3 | null => {
  const slot = peopleIn(shot).findIndex(([name]) => name === who);
  if (slot < 0) return null;
  const placing = shot.blocking[who] as Placing;
  const seat = seatOf(shot, placing);
  const cam = cameraOf(shot, frame);
  const flip = flipFor(seat, placing.walk ? cameraOf(shot, shot.s).pos : cam.pos);
  const key = `${shot.id}:${who}`;
  const actor = actors.get(key) ?? compileActor(actorSpec(shot, who, slot));
  actors.set(key, actor);
  return handInWorld({ position: standAt(shot, who, frame), camPos: cam.pos, flip, height: HEIGHT, lookX: flip ? -16 : 16, facing: facingOf(shot, who, frame), places: placesIn(shot, frame), table: setOf(shot).table }, actor, frame);
};
