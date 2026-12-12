import { Easing, interpolate } from "remotion";
import type { Person } from "./cast";
import { atScreen, chainSegs, clipSeg, Pose, poseAt, Seg, SegEase, V3 } from "../world/camera";
import type { Kit } from "../world/rich/kit";
import { LINE } from "../world/rich/kit";
import type { LightTrim } from "../world/rich/light";
import type { V3 as SetPoint } from "../world/rich/set";
import type { WalkLeg } from "../world/walk";
import { TOTAL_FRAMES, W } from "./timing";

/**
 * NEW STORY: replace the poses and ROWS. Keep the helpers.
 *
 * The cut of the film as data: five setups, four dissolves. Everything is absolute film
 * frames. Nobody is wrapped in a Sequence, so both sides of a dissolve show one moment,
 * and a character's acting never restarts.
 *
 * The camera rules, which scripts/check-shots.mjs tests from these poses without rendering:
 *   - Land, drift, at most one eased connector in a shot. No orbit, no constant motion.
 *   - Lens 76-88 indoors, 50-65 outdoors. The horizon 35-60% from the top.
 *   - Dissolves of 8 to 21 frames. There are no hard cuts.
 *   - A drift steps sideways in camera axes with truck(), so it shows depth rather than a pure push.
 *   - Under a dissolve the outgoing camera is almost still.
 */

const P = (pos: V3, look: V3, fov: number): Pose => ({ pos, look, fov });
const seg = (f0: number, f1: number, from: Pose, to: Pose, ease: SegEase): Seg => ({ f0, f1, from, to, ease });

const sine = Easing.inOut(Easing.sin);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Focus at one distance for the whole shot. */
const hold = (distance: number) => () => distance;
/** Focus pulled between two distances, eased. */
const rack = (f0: number, f1: number, a: number, b: number) => (frame: number) => interpolate(frame, [f0, f1], [a, b], { ...clamp, easing: sine });

/** The same pose moved along the camera's own axes, forward and to its right. The view does not turn. */
const truck = (p: Pose, forward: number, side: number): Pose => {
  const dx = p.look[0] - p.pos[0];
  const dz = p.look[2] - p.pos[2];
  const l = Math.hypot(dx, dz) || 1;
  const [fx, fz] = [dx / l, dz / l];
  const move = (v: V3): V3 => [v[0] + fx * forward - fz * side, v[1], v[2] + fz * forward + fx * side];
  return { pos: move(p.pos), look: move(p.look), fov: p.fov };
};

/** Where a person is in a shot. seat is a name from the set's seats or marks, or a world point for the head centre. */
export type Placing = {
  readonly seat: string | SetPoint;
  /** On their feet on the floor, with legs. Their head centre is at y 1.55. Default: on a bench, head centre at y 1.31. */
  readonly standing?: boolean;
  /** Scales the point light on this person. */
  readonly pointScale?: number;
  /** Scales the sun on this person: 0 for someone standing in the shade of a wall or a tree, outdoors. Default 1. */
  readonly skyScale?: number;
  /** Throws a shape-true shadow. Default true. */
  readonly castCard?: boolean;
  /** A prop from shot.build hides this person's legs, which stops check-shots warning about feet in the caption band. check-text-clear still has the last word. */
  readonly legsHidden?: boolean;
  /** Where the body points while not walking: a cast id, a seat or mark, or a world point. Default: across the table if there is one, else the lens. */
  readonly facing?: string | SetPoint;
  /**
   * Walks inside this shot. The person starts on `seat` and is always on their feet, so
   * `standing` is implied. Each leg is { to, at or arrive, gait?, face? }. See world/walk.ts.
   */
  readonly walk?: readonly WalkLeg[];
};

export type StoryShot = {
  readonly id: string;
  /** A key of SETS. */
  readonly set: string;
  /** First frame the shot appears on. */
  readonly s: number;
  /** Frames its opacity takes to reach 1, after s. 0 for the opening shot. */
  readonly D: number;
  /** First frame it has gone: the end of the next shot's dissolve. */
  readonly end: number;
  /** The last frame that is its own, before the next shot starts to fade in. */
  readonly lastOwn: number;
  readonly segs: readonly Seg[];
  readonly focus: (frame: number) => number;
  readonly focusBand: number;
  readonly focusRamp: number;
  /** Who is in this shot, and where. */
  readonly blocking: Readonly<Partial<Record<Person, Placing>>>;
  /** Small per-shot multipliers. Anything over about 1.25 on fill or hemi should be a new rig. */
  readonly trim?: LightTrim;
  /** Slower blinks and no listening nods. */
  readonly tense?: boolean;
  /** Near things appear first through the dissolve. Only for a shot that shares its room with the last. */
  readonly arrive?: boolean;
  /** Which light carries the figures' shadow cards. Default the stronger one at the start of the shot. */
  readonly keyLight?: "point" | "sky";
  /** "cone" for a torch aimed by the rig. Default: a cone when the rig has one. */
  readonly keyType?: "omni" | "cone";
  /** Near props and partitions for this shot only, built once from its first pose. */
  readonly build?: (k: Kit, first: Pose) => void;
  /** Light in the air over this shot: moon shafts (moon 0 to 1), mist (0 to 1), motes, or fire. See references/light-rigs.md. */
  readonly air?: { readonly moon?: number; readonly mist?: number; readonly fire?: boolean };
};

type Row = Omit<StoryShot, "end" | "lastOwn">;

/** The first frame of the night. The light and the sound change here too. */
export const NIGHT_FROM = W.malam - 20;

const TWO_AT_THE_TABLE: StoryShot["blocking"] = { ani: { seat: "L1" }, budi: { seat: "R1" } };

/**
 * A near object for a shot's build: a crate standing on the floor at a place on screen. ndcX
 * runs -1 to 1 across the frame, depth is world units along the view, topY its height.
 * Keep it off faces and acting hands, and in front of nothing that is meant to be read.
 */
const nearCrate = (ndcX: number, depth: number, topY: number) => (k: Kit, first: Pose) => {
  const [x, , z] = atScreen(first, ndcX, 0, depth);
  k.box("wood", [x, topY / 2, z], [0.56, topY, 0.46], "#6F4C30", { tex: 1.2, line: LINE.hero });
  k.box("wood", [x, topY * 0.55, z + 0.235], [0.58, 0.05, 0.012], "#553A27", { line: LINE.seam });
};

/** Outdoors: the lens is 58, the sun is ahead and to the left, and she stands a little right of the middle. */
const ROAD_A = P([1.62, 1.32, 10.3], [1.12, 0.62, 0], 58);
const ROAD_B = truck(ROAD_A, 0.1, -0.22);
const ROAD_C = P([1.42, 1.35, 8.9], [0.88, 0.65, 0], 58);
const ROAD_D = truck(ROAD_C, 0.05, -0.12);

/** The whole room from the near end, the window on the left. */
const WIDE_A = P([2.05, 1.66, 3.2], [-0.82, 1.02, -2.05], 80);
const WIDE_B = truck(WIDE_A, 0.05, -0.22);

/**
 * Past Budi's shoulder onto Ani, with the window behind her. Stepped 2 cm to the camera's
 * left so the widest caption keeps its 16 px from his head while he leans in.
 */
const WINDOW_A = truck(P([2.3, 1.68, -0.2], [-1.427, 1.31, -1.907], 80), 0, -0.02);
/**
 * One long sideways move, shared by the last day shot and the first night shot, so the
 * camera is in exactly the same place on both sides of the dissolve and only the light changes.
 */
const WINDOW_RIDE = seg(W.angin - 12, W.hanya + 2, WINDOW_A, truck(WINDOW_A, 0, 0.16), "drift");

/** Down the table at both of them. */
const TWO_A = P([0.2, 1.48, 2.55], [-0.12, 1.31, -1.6], 78);
const TWO_B = truck(TWO_A, 0.02, -0.1);
const TWO_C = P([0.1, 1.47, 2.25], [-0.28, 1.32, -1.6], 78);
const TWO_D = truck(TWO_C, 0.015, -0.05);

const ROWS: readonly Row[] = [
  {
    id: "street",
    set: "street",
    s: 0,
    D: 0,
    segs: [
      seg(0, W.dia - 12, ROAD_A, ROAD_B, "drift"),
      seg(W.dia - 12, W.melambai + 12, ROAD_B, ROAD_C, "connector"),
      seg(W.melambai + 12, W.siang + 2, ROAD_C, ROAD_D, "drift"),
    ],
    focus: hold(6.4),
    focusBand: 2.6,
    focusRamp: 14,
    // She crosses the road and comes to rest near the lens: a stroll covers about 0.8 units a second.
    blocking: { ani: { seat: "roadStart", walk: [{ at: W.pagi + 6, arrive: W.melambai + 16, to: "road", face: "lens" }] } },
    keyLight: "sky",
  },
  {
    id: "day-wide",
    set: "kitchen",
    s: W.siang - 13,
    D: 15,
    segs: [seg(W.siang - 13, W.angin + 2, WIDE_A, WIDE_B, "drift")],
    focus: hold(4.9),
    focusBand: 2.8,
    focusRamp: 3.4,
    blocking: TWO_AT_THE_TABLE,
    build: nearCrate(0.8, 1.05, 0.95),
  },
  {
    id: "day-window",
    set: "kitchen",
    s: W.angin - 12,
    D: 14,
    segs: [clipSeg(WINDOW_RIDE, W.angin - 12, W.malam + 1)],
    focus: hold(3.7),
    focusBand: 1.7,
    focusRamp: 2.8,
    blocking: TWO_AT_THE_TABLE,
    arrive: true,
  },
  {
    id: "night-window",
    set: "kitchen",
    s: NIGHT_FROM,
    D: 21,
    segs: [clipSeg(WINDOW_RIDE, NIGHT_FROM, W.hanya + 2)],
    focus: hold(3.7),
    focusBand: 1.7,
    focusRamp: 2.8,
    blocking: TWO_AT_THE_TABLE,
    tense: true,
    keyLight: "sky",
  },
  {
    id: "night-torch",
    set: "kitchen",
    s: W.hanya - 12,
    D: 14,
    segs: [
      seg(W.hanya - 12, W.hanya + 2, truck(TWO_A, -0.03, 0.14), TWO_A, "settle"),
      seg(W.hanya + 2, W.menyala - 10, TWO_A, TWO_B, "drift"),
      seg(W.menyala - 10, W.menyala + 24, TWO_B, TWO_C, "connector"),
      seg(W.menyala + 24, TOTAL_FRAMES, TWO_C, TWO_D, "drift"),
    ],
    focus: rack(W.menyala - 10, W.menyala + 24, 4.6, 4.0),
    focusBand: 2.4,
    focusRamp: 3.2,
    blocking: TWO_AT_THE_TABLE,
    tense: true,
    keyLight: "point",
    keyType: "cone",
  },
];

/** A shot stays on screen under the next one until that one's dissolve has finished. */
export const SHOTS: readonly StoryShot[] = ROWS.map((row, i) => {
  const next = ROWS[i + 1];
  return { ...row, end: next ? next.s + next.D : TOTAL_FRAMES, lastOwn: next ? next.s - 1 : TOTAL_FRAMES, segs: chainSegs(row.segs) };
});

/** The shots that reach the screen on a frame, bottom first. Two only during a dissolve. */
export const layersAt = (frame: number): readonly StoryShot[] =>
  SHOTS.filter((shot) => (shot.D === 0 ? frame >= shot.s : frame > shot.s) && frame < shot.end);

/** Where a shot's camera is on a frame. */
export const cameraOf = (shot: StoryShot, frame: number) => poseAt(shot.segs, frame);
