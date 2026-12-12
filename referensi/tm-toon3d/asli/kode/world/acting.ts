/**
 * The acting system. Pure maths, no drawing: everything here is a function of
 * the frame number, so any frame can be rendered alone and always looks the same.
 *
 * Character.tsx draws the RigState that perform() returns.
 *
 * Bodies are tweened on ones (a new pose every frame). Face drawings are swapped.
 * Motion is pose to pose, eased in and out, with the peak speed at mid-move.
 */
import { random } from "remotion";
import { walkPoseAt, WalkPlan } from "./walk";

export type V3 = readonly [number, number, number];
/** A cast id: whatever the story's cast table calls this person. */
export type Kind = string;

// ---------------------------------------------------------------------------
// TUNABLE NUMBERS. Every timing and size from the reference measurements lives
// here. HD means head diameter; the rig's head is ACT.hd canvas pixels wide.
// ---------------------------------------------------------------------------
/** [frame, value] pairs, added on top of the pose. They must start at 0. */
type Track = readonly (readonly [number, number])[];

export const ACT = {
  fps: 30,
  hd: 276,

  // Pose to pose
  /** A move asked to overshoot peaks at this share of the snap. */
  overshootPeakAt: 0.75,
  overshootPower: 1.2,
  /** Default overshoot, as a share of the move. Only a hit asks for one. */
  overshoot: 0,
  /** The head starts this many frames after the body and overshoots this much more. */
  headLagFrames: 2,
  headOvershootScale: 1.5,
  /** Hands start this many frames after the body. */
  handLagFrames: 1,
  /** Share of the neck that trails the body on a move. */
  headDrag: 0.7,
  /** Hand shapes swap at this share of the snap. */
  handSwapAt: 0.4,

  // Arm sweeps and the body that goes with them, measured on professional 2D cartoons, technique only.
  /** A hand moving at least this share of a head diameter is a sweep: its length comes from its travel. */
  sweepHD: 0.4,
  /** Sweep length in frames: sweepBase + sweepPerHD x travel in percent of HD, clamped. */
  sweepBase: 6,
  sweepPerHD: 0.05,
  sweepFrames: [6, 14],
  /** A sweep of this many frames or more goes a little past and falls back while the arm stays up. */
  settleFrom: 8,
  settleSize: [0.07, 0.12],
  settleFrames: [4, 6],
  /** A landOn sweep starts this many frames before its word, so its fastest part is on the word. */
  sweepLead: 3,
  /** A hand reaching out this far, in HD, takes the body with it. */
  bodyFollowHD: 0.6,
  /** A gesture smaller than a body-follow keeps this share of its head motion. A head on a calm arm stays put. */
  headShare: 0.25,
  /** Below this hand travel, in HD, a key is not a gesture at all and nothing is reshaped. */
  gestureHD: 0.3,
  /** A hand never takes fewer frames than this, however fast the body goes. */
  handMinSnap: 5,
  /** A hand's second axis starts this share of the move late, so the path curves round the shoulder. */
  arcShare: 0.22,
  arcMaxFrames: 4,
  /** Share of a move that creeps in over the hold after it, so a pose never stops dead. */
  creep: 0.1,
  creepFrames: 72,
  /** Cloth and hair: a spring on the neck, run over the last trailSpan frames. */
  trailOmega: 0.5,
  trailDamp: 0.3,
  trailSpan: 40,
  /** A body turns a little with its head, up to this much. */
  yawFollow: 0.22,
  yawFollowMax: 0.16,
  /** A hit lands on the chest and hips too, not only the head. Shoulder lift, then hip drop in rig px, per frame of the hit. */
  hitShoulder: [0, 0.1, 0.3, 0.42, 0.36, 0.24, 0.12, 0.04, 0],
  hitHip: [0, 1, 3, 5, 5, 4, 2, 1, 0],
  /** The hands of someone terrified shake, rig px. */
  trembleHandPx: 3,
  /** A hanging lamp: a pendulum on the hand. */
  lampOmega: 0.24,
  lampDamp: 0.1,
  lampSpan: 60,
  lampGain: 0.007,
  lampWind: 0.004,

  // Idle micro-shifts
  idleMoveFrames: [6, 8],
  idleRestFrames: [3, 6],
  /** Hands fidget on their own, slower timing. */
  handRestFrames: [6, 10],
  idleSizeHD: 0.015,
  /** Moving hold drift of the head while resting, in canvas px per frame, in every role and mode. */
  idleDrift: 0.28,
  roleScale: { focus: 1.5, listener: 1, background: 0.7 },
  /**
   * Share of idleSizeHD the head and torso really move. One value for relaxed and
   * tense alike, so flipping `still` cannot move anyone: it only changes the blinks.
   */
  residual: 0.5,
  /** Hard freeze: the body steps on this grid. It is for moments of 0.4 s or less. */
  hardGrid: 24,
  breathPx: 1.6,
  breathFrames: 96,
  /** Breath of someone frightened: faster and bigger. Eases in with the face. */
  breathFearPx: 4.2,
  breathFearFrames: 46,
  breathFearIn: 14,

  // Posture: slow weight shifts every few seconds. On in every mode, so flipping
  // `still` never jumps, and tense scenes still drift.
  postureMoveFrames: [22, 36],
  postureRestFrames: [20, 52],
  posturePx: 20,
  postureLean: 0.02,
  postureTilt: 0.022,
  postureTurn: 0.05,
  posturePitch: 0.05,

  // Automatic small acting for people with no acts. The cast shares one clock of
  // slots and each person owns their own, so only one person moves at a time.
  autoSlot: 1.5,
  /** Slots between one person's habit changes. Background people have none. */
  autoCycle: { focus: 3, listener: 6 },
  autoJitter: 0.45,
  autoPoseSnap: 12,
  /** Habits move the hands. The body and head only take this share of the pose. */
  autoQuiet: 0.2,
  autoGlanceEvery: [1.4, 3.8],
  autoGlanceHold: [0.7, 2.2],
  /** An automatic glance is mostly eyes. The head follows this share of the way. */
  autoGlanceHead: 0.3,
  /** No automatic glance for this long after a look the scene asked for. */
  glanceRespect: 2.5,

  // Blinks. Exactly 3 frames: half, closed, half.
  blinkEvery: [0.7, 3.0],
  blinkStareChance: 0.14,
  blinkStare: [2.0, 3.2],
  blinkEveryTense: [2.0, 3.0],
  /** Now and then a second blink follows the first, this many frames later. */
  blinkDoubleChance: 0.1,
  blinkDoubleGap: 6,
  /** One-sided blinks, as a share of all blinks. */
  blinkOneEyeChance: 0.08,
  /** A pose or look change lands on a blink this often. Mood changes always do. */
  blinkOnPoseChance: 0.45,
  /** Mood keys closer than this are a burst: no forced blink between them. */
  burstGapFrames: 6,

  // Face
  faceSwapFrames: 2,
  pupilJumpFrames: 2,
  saccadeEvery: [0.5, 1.6],
  saccadeSize: 0.2,
  /** The head sits off upright by this many degrees, per person, one way or the other. */
  restTiltDegrees: [3, 6],
  /** A person on a bench dips this share of the standing distance, so a table in front does not swallow the face. */
  seatedDip: 0.6,
  /** A hold of a figure gets a small scripted accent this often, in frames, starting this far from the ends. */
  holdJobEvery: [40, 66],
  holdJobClear: 20,
  /** Accents to choose from for a job in a hold. Overlays only. */
  holdJobs: ["finger_tap", "tap", "finger_tap"] as const,
  /** Eyes-only looks land across a blink this often. */
  eyeBlinkChance: 0.65,
  /** Face group slides this share of head radius at full turn. */
  faceSlide: 0.5,
  lookSnap: 6,
  /** How far the head can turn away from the body, in radians. */
  neckLimit: 1.4,
  /** A head turns freely up to the knee, then eases toward the cap. Past that it is the pupils' job: nobody ever shows a blank back of the head. */
  headKnee: 0.72,
  headCap: 1.08,

  // Speech
  /** The mouth leads the voice by this many frames. */
  lipLeadFrames: 2,
  /** Measured mouth holds from the reference, in frames. Mean 2.7. */
  mouthHolds: [1, 4, 2, 3, 2, 4, 6, 4, 1, 2, 3, 1, 1, 7, 2, 1, 1, 3],
  /** Drop the head this share of HD in nodDown frames, recover in nodUp. */
  nodSizeHD: 0.07,
  nodDown: 2,
  nodUp: 5,
  nodEvery: 7,
  nodLeadFrames: 3,
  /** Nods come in short runs on stressed syllables, then a gap. */
  nodRun: [2, 4],
  nodGap: [12, 26],
  /** Head tilt accent, degrees, frames in, held, out. */
  tiltDegrees: [8, 10],
  tiltIn: 4,
  tiltHold: 14,
  tiltOut: 4,
  tiltEvery: [2.2, 4],
  /** Listeners nod this much of a speaker's nod. */
  listenerNod: 0.45,
  listenerNodEvery: [1.2, 2.4],
  listenerTurnDelay: [4, 9],

  // Accents on a word, spec 5.3-5.5. Every one is exactly neutral outside its moment.
  /** Head hit: [width %, height %] per frame from the start. Median of 23 reference hits. */
  headHit: [
    [0, 0], [2.0, -1.1], [4.8, -4.0], [6.0, -5.5], [5.4, -4.2], [3.5, -2.4], [1.8, -0.6],
    [-0.3, 1.0], [-0.7, 1.8], [-1.0, 2.0], [-0.4, 1.6], [-0.3, 1.1], [0.1, 0.5], [0, 0],
  ],
  /** How far a hit lifts the head, per frame from its start, in percent of HD. Negative is up. */
  hitLift: [0, -1.5, -4, -5, -4, -2.5, -0.5, 1, 2, 2, 1, 0],
  /** Strength range of the small hit every gesture gets when it arrives. */
  autoHit: [0.8, 1.1],
  /** Share of hits that only squash, with no lift. */
  hitPure: 0.3,
  hitMaxStrength: 1.8,
  /** Two hits on one head stay at least this far apart, in frames. */
  hitMinGap: 10,
  /** Head puff: uniform scale, up then down, in frames. */
  puffSize: 0.2,
  puffUp: 6,
  puffDown: 8,
  /** Full-body flinch: torso [width, height] per frame from the start. */
  flinch: [[1.16, 0.93], [1.11, 0.98], [1.07, 1.03], [1.03, 1.06], [1.015, 1.03]],
  /** A full freeze lasts this long at most, then eases back into the moving body. */
  freezeMax: 18,
  thawFrames: 4,
  /** An act's nod at or above this size is a named nod: a whole head motion that holds at the bottom. */
  bigNodFrom: 0.6,
  /** A named nod: rig px down, and its shape in [frame, share] pairs. */
  bigNodPx: 52,
  bigNodTrack: [[0, 0], [6, 1], [12, 0.92], [20, 0]] as Track,
  bigNodPitch: 0.45,
  bigNodTilt: 0.16,
  /** Every nod tilts the head this much at its full size. Sign alternates. */
  nodTilt: 0.16,

  // Faces. Between the authored moods a face changes drawing about this often, in frames.
  faceEvery: [20, 34],
  /** The first change waits this long after a mood lands. */
  faceFirst: [12, 24],
  /** No automatic change this close before an authored mood. */
  faceClear: 14,

  /** A buzzing phone jumps this far, this often. */
  buzzPx: 7,
  buzzEvery: 2,
  /** A held lid settles over this many frames. */
  lidFrames: 2,

  /** The rig is designed on a figure this tall, in canvas px. */
  figure: 960,
  /** Shoulder line, in canvas px down from the top of the figure. */
  shoulderY: 456,
} as const;

// ---------------------------------------------------------------------------
// Vocabulary
// ---------------------------------------------------------------------------
export type Hand = "relax" | "open" | "fist" | "point" | "grip" | "flat";
export type Prop = "none" | "spoon" | "phone" | "match" | "box" | "broom" | "notes" | "hoe" | "senter" | "petromaks";
/** A contact answer drawn with the figure: a burst at the hand, or dust at the feet. */
export type FxKind = "star" | "dust";
/** How long an answer lasts, in frames. */
export const FX_FRAMES: Record<FxKind, number> = { star: 10, dust: 26 };
export type EyeShape = "ring" | "wide" | "closed" | "happy" | "squeeze";
export type ClosedMouth = "flat" | "smile" | "frown" | "smirk" | "wavy" | "grit" | "grin" | "pout" | "gasp";
export type SpeechMouth = "line" | "slot" | "wide" | "teeth" | "o" | "mid" | "big";
export type Mouth = ClosedMouth | SpeechMouth;

/**
 * Numbers that tween. Hands are measured from the shoulder line, or from the head when la/ra
 * is 1, or from the canvas when wl/wr is 1: a hand on a table stays on the table while the body moves.
 */
const CHANNELS = [
  "rootX", "rootY", "lean", "bow", "turn", "pitch", "tilt", "headX", "headY", "sh",
  "lx", "ly", "la", "lb", "rx", "ry", "ra", "rb",
  "wl", "wr",
  "fl", "fr", "ul", "ur", "hop", "spin", "bite",
  "ha", "hu", "st",
] as const;
type Channel = (typeof CHANNELS)[number];
type Chan = Record<Channel, number>;

const BASE: Chan = {
  rootX: 0, rootY: 0, lean: 0, bow: 0, turn: 0, pitch: 0, tilt: 0, headX: 0, headY: 0, sh: 0,
  lx: -120, ly: 224, la: 0, lb: 0.55, rx: 120, ry: 224, ra: 0, rb: 0.55,
  wl: 0, wr: 0,
  fl: 0, fr: 0, ul: 0, ur: 0, hop: 0, spin: 0, bite: 0,
  ha: 0, hu: 0, st: 0,
};


type PoseDef = {
  /** Channels that differ from the neutral body. */
  set?: Partial<Chan>;
  /** Keep the current body and only play the tracks. For nods and head shakes. */
  overlay?: boolean;
  handL?: Hand;
  handR?: Hand;
  propL?: Prop;
  propR?: Prop;
  /** Frames for the move. 2 to 12. */
  snap: number;
  overshoot?: number;
  tracks?: Partial<Record<Channel, Track>>;
  /** Loop the tracks with this period, in frames. */
  loop?: number;
  /** Multiplies the idle micro-shifts while this pose is held. */
  idle?: number;
  /** World aims for the hands. They replace the hand's position per camera, when there is something to reach. */
  aimL?: Aim;
  aimR?: Aim;
  /** Fade the tracks in over this many frames, for tracks that do not start at 0. */
  ramp?: number;
  /** Seconds a fidget lasts before the person goes back to what they were doing. */
  oneShot?: number;
  /** An answer that goes with this pose: dust, or a burst at the hand. `at` is frames after the move starts. Default: its arrival. */
  fx?: readonly { readonly kind: FxKind; readonly at?: number }[];
  /** Frames of preparation before this pose starts, for a pose that is a launch. An act's own `antic` wins. */
  antic?: number;
};

/** One spoonful, shared by the two ways of eating. */
const EAT_LOOP = 44;
const EAT_TRACKS = {
  ra: [[0, 0], [8, 0], [15, 1], [24, 1], [32, 0], [44, 0]],
  rx: [[0, 0], [8, 0], [15, 8], [24, 8], [32, 0], [44, 0]],
  ry: [[0, 0], [8, 8], [15, 72], [24, 72], [32, 0], [44, 0]],
  pitch: [[0, 0], [12, 0], [16, -0.2], [24, -0.16], [30, 0.04], [44, 0]],
  bite: [[0, 0], [12, 0], [14, 1], [21, 1], [22, 0], [26, 0], [27, 0.5], [29, 0], [31, 0.5], [33, 0], [44, 0]],
  headY: [[0, 0], [24, 0], [27, 5], [29, 0], [31, 5], [33, 0], [44, 0]],
} as const;

/**
 * The pose library, written as if the action goes toward canvas +x. Which side that
 * really is gets worked out per camera, from `toward`, or the table, or the body's
 * facing. `mirror` plays it to the other side. aimL and aimR put a hand on a world
 * point instead, so hands land on the table and fingers point at people in any shot.
 * The numbers in `set` stay as the fallback when there is no table to reach.
 */
export const POSES = {
  /** Standing free. A little uneven, so the shape is never a mirror. */
  neutral: { snap: 6, set: { lx: -150, ly: 228, lb: 0.62, rx: 156, ry: 204, rb: 0.42 } },
  /** Both hands on the table edge. With no table in reach they hang loosely in front. */
  table: {
    snap: 6,
    set: { lx: -132, ly: 150, lb: 0.32, rx: 132, ry: 150, rb: 0.32 },
    handL: "flat",
    handR: "flat",
    aimL: "edge",
    aimR: "edge",
  },
  /** One hand on the table, weight on it, the other down. The asymmetric version. */
  table_lean: {
    snap: 6,
    set: { lean: 0.05, tilt: 0.05, rootX: 8, sh: 0.2, lx: -122, ly: 206, rx: 132, ry: 150, rb: 0.32 },
    handR: "flat",
    aimR: "edge",
  },
  talk: {
    snap: 7,
    set: { lean: 0.035, tilt: 0.03, rx: 196, ry: 18, rb: -0.7, lx: -120, ly: 214 },
    handR: "open",
  },
  explain: {
    snap: 7,
    set: { lean: -0.02, tilt: -0.03, lx: -158, ly: 40, lb: -1, rx: 166, ry: -44, rb: -1 },
    handL: "open",
    handR: "open",
  },
  point: {
    snap: 5,
    overshoot: 0.09,
    set: { lean: 0.1, bow: 10, rootX: 12, turn: 0.32, rx: 322, ry: -30, rb: -0.25, lx: -122, ly: 192 },
    handR: "point",
    aimR: "target",
  },
  point_down: {
    snap: 5,
    set: { lean: 0.09, rootX: 12, pitch: 0.45, rx: 214, ry: 96, rb: -0.5, lx: -122, ly: 190 },
    handR: "point",
    aimR: "target",
  },
  shrug: {
    snap: 7,
    overshoot: 0.1,
    set: { sh: 1, tilt: 0.13, headY: 10, lx: -188, ly: 54, lb: -1, rx: 188, ry: -6, rb: -1 },
    handL: "open",
    handR: "open",
  },
  hands_head: {
    snap: 6,
    set: {
      rootY: 8, headY: 10, pitch: 0.12, sh: 0.5,
      lx: -128, ly: -44, la: 1, lb: -1, rx: 128, ry: -104, ra: 1, rb: -1,
    },
    handL: "open",
    handR: "open",
    tracks: { tilt: [[0, 0], [10, 0.05], [18, -0.05], [26, 0.03], [34, 0]] },
  },
  chin: {
    snap: 6,
    set: { tilt: -0.1, turn: -0.14, lean: -0.02, rx: 52, ry: 116, ra: 1, rb: -0.45, lx: 34, ly: 132, lb: 0.8 },
    handL: "fist",
    handR: "fist",
  },
  arms_crossed: {
    snap: 6,
    set: { lean: -0.035, pitch: -0.05, lx: 70, ly: 96, lb: 1, rx: -70, ry: 114, rb: 1 },
    handL: "fist",
    handR: "fist",
  },
  eat: {
    snap: 6,
    set: { pitch: 0.14, rx: 96, ry: 56, rb: 0.3, lx: -112, ly: 70, lb: 0.32 },
    handL: "flat",
    handR: "grip",
    propR: "spoon",
    aimL: "edge",
    loop: EAT_LOOP,
    tracks: EAT_TRACKS,
  },
  /** Eating with one hand, the other down out of sight on a phone. Add `mirror` for the far hand. */
  eat_left: {
    snap: 6,
    set: { pitch: 0.14, rx: 96, ry: 56, rb: 0.3, lx: -104, ly: 232, lb: 0.5 },
    handR: "grip",
    propR: "spoon",
    loop: EAT_LOOP,
    tracks: EAT_TRACKS,
  },
  /** Slow chewing with the hands resting. The mouth works and the head rides on it. */
  chew: {
    snap: 5,
    set: { pitch: 0.1, lx: -132, ly: 150, lb: 0.32, rx: 132, ry: 150, rb: 0.32 },
    handL: "flat",
    handR: "flat",
    aimL: "edge",
    aimR: "edge",
    loop: 30,
    tracks: {
      bite: [[0, 0], [5, 0.5], [9, 0.5], [12, 0], [19, 0.5], [23, 0.5], [26, 0], [30, 0]],
      headY: [[0, 0], [6, 3], [12, 0], [20, 3], [26, 0], [30, 0]],
    },
  },
  /** Two big pulses of the shoulders and head, on top of whatever the hands are doing. */
  laugh: {
    snap: 3,
    overlay: true,
    tracks: {
      sh: [[0, 0], [3, 1], [7, 0.1], [10, 1], [15, 0]],
      pitch: [[0, 0], [3, -0.22], [7, -0.02], [10, -0.22], [15, 0]],
      headY: [[0, 0], [3, -24], [7, -3], [10, -24], [15, 0]],
      rootY: [[0, 0], [3, -12], [7, 2], [10, -12], [15, 0]],
    },
  },
  /** Under the table edge, the phone low at the hip, thumb working. No spoon, no bite. */
  text_hip: {
    snap: 7,
    set: { pitch: 0.2, lx: -86, ly: 214, lb: 0.6, rx: 96, ry: 150, rb: 0.32 },
    handL: "grip",
    handR: "flat",
    propL: "phone",
    aimR: "edge",
    loop: 40,
    tracks: {
      lx: [[0, 0], [6, 0], [8, 7], [11, 0], [24, 0], [26, 7], [29, 0], [40, 0]],
      ly: [[0, 0], [6, 0], [8, -5], [11, 0], [24, 0], [26, -5], [29, 0], [40, 0]],
    },
  },
  /** One small jolt of hands and shoulders, on top of whatever the body is doing. */
  jolt: {
    snap: 2,
    overlay: true,
    tracks: {
      sh: [[0, 0], [2, 0.5], [6, 0.18], [12, 0]],
      ry: [[0, 0], [2, -12], [6, -4], [12, 0]],
      ly: [[0, 0], [2, -12], [6, -4], [12, 0]],
      headY: [[0, 0], [2, -5], [7, 0]],
    },
  },
  /** A thumb press on the phone. Shoulders dip with it, so it still reads out of focus. */
  tap: {
    snap: 2,
    overlay: true,
    tracks: {
      ry: [[0, 0], [2, 10], [5, 0], [8, 10], [11, 0]],
      sh: [[0, 0], [2, -0.25], [5, 0], [8, -0.25], [11, 0]],
      pitch: [[0, 0], [3, 0.07], [11, 0]],
    },
  },
  /** A ladle held over a bowl, tipped slowly. */
  pour: {
    snap: 7,
    set: { lean: 0.16, rootX: 22, rootY: 8, bow: 12, pitch: 0.3, rx: 236, ry: 60, rb: -0.3, lx: -122, ly: 204 },
    handR: "grip",
    handL: "flat",
    propR: "spoon",
    aimR: "target",
    aimL: "edge",
    tracks: { ry: [[0, 0], [10, 0], [18, -12], [34, -12], [42, 0]] },
  },
  phone: {
    snap: 6,
    // Only a small drop of the head. The pupils and lids do the looking down.
    set: { pitch: 0.3, turn: 0.1, tilt: 0.05, rx: 26, ry: 104, rb: 0.5, lx: -30, ly: 126, lb: 0.5 },
    handL: "grip",
    handR: "grip",
    propR: "phone",
    loop: 54,
    tracks: {
      rx: [[0, 0], [14, 0], [15, 3], [19, 0], [31, 0], [32, 3], [36, 0], [54, 0]],
      pitch: [[0, 0], [20, 0.03], [40, 0], [54, 0]],
    },
  },
  /**
   * The phone brought up in one hand, clear of the table, the other hand free to tap it.
   * Written with the phone on the table side, where the lens finds it between two heads.
   */
  text_up: {
    snap: 7,
    set: { pitch: 0.1, rx: 196, ry: -26, rb: -0.7, lx: 118, ly: 44, lb: -0.4 },
    handR: "grip",
    handL: "point",
    propR: "phone",
  },
  /** One tap of the free hand on the phone, and a small dip of the head with it. */
  send: {
    snap: 2,
    overlay: true,
    tracks: {
      lx: [[0, 0], [3, 34], [6, 34], [10, 0]],
      ly: [[0, 0], [3, -22], [6, -22], [10, 0]],
      pitch: [[0, 0], [3, 0.08], [8, 0.08], [12, 0]],
      headY: [[0, 0], [3, 5], [8, 5], [12, 0]],
    },
  },
  /** At the table: one hand flat on it, the other down in the lap, so nothing hangs in the air. */
  table_one: {
    snap: 6,
    set: { rx: 132, ry: 150, rb: 0.32, lx: -96, ly: 262, lb: 0.4 },
    handR: "flat",
    aimR: "edge",
  },
  /** Notes fanned in one hand, held up in front of the chest, the other peeling them off in big swings. Stays above a counter. */
  count: {
    snap: 5,
    set: { pitch: 0.22, lx: -74, ly: 36, lb: 0.7, rx: 112, ry: -10, rb: 0.7 },
    handL: "grip",
    handR: "open",
    propL: "notes",
    loop: 12,
    tracks: { rx: [[0, 0], [3, -110], [6, -110], [9, 40], [12, 0]], ry: [[0, 0], [3, -28], [6, 34], [9, -16], [12, 0]], pitch: [[0, 0], [3, 0.04], [9, -0.03], [12, 0]] },
  },
  /** The fist raised high over a table, about to come down. */
  knock_up: {
    snap: 3,
    set: { lean: -0.06, rootX: 4, sh: 0.5, pitch: -0.06, rx: 168, ry: -130, rb: 0.5, lx: -96, ly: 262, lb: 0.4 },
    handR: "fist",
  },
  /** The fist on the table: one rap. The body drops with it, so it reads in a wide. */
  knock_down: {
    snap: 3,
    set: { lean: 0.14, rootX: 12, rootY: 12, bow: 16, sh: -0.2, pitch: 0.16, rx: 132, ry: 150, rb: 0.32, lx: -96, ly: 262, lb: 0.4 },
    handR: "fist",
    aimR: "place",
    fx: [{ kind: "star" }],
  },
  /** A finger aimed down at something on a counter, the hand still above its edge. point_down ends behind it. */
  point_over: {
    snap: 5,
    set: { lean: 0.08, rootX: 10, pitch: 0.32, rx: 188, ry: 92, rb: -0.45, lx: -122, ly: 190 },
    handR: "point",
  },
  /** A finger on the table goes up and down once, for each thing counted. */
  finger_tap: {
    snap: 2,
    overlay: true,
    tracks: { ry: [[0, 0], [2, -20], [4, -20], [7, 0]], sh: [[0, 0], [2, 0.06], [7, 0]] },
  },
  /** Both hands thrown up, open, above the table line. The hit of the episode. */
  flinch_up: {
    snap: 3,
    set: { rootY: -6, sh: 0.7, lean: -0.03, bow: -12, lx: -200, ly: -128, lb: -1, rx: 200, ry: -190, rb: -1 },
    handL: "open",
    handR: "open",
  },
  /** The spoon lifted out beside the head, with a small flick. */
  spoon_up: {
    snap: 6,
    set: { tilt: 0.08, sh: 0.2, rx: 214, ry: -96, rb: 0.2, lx: -122, ly: 196 },
    handR: "grip",
    propR: "spoon",
    tracks: { ry: [[0, 0], [10, 0], [13, -18], [20, 0]], rx: [[0, 0], [10, 0], [13, 12], [20, 0]] },
  },
  /**
   * Reaching a lit match across to a wick. From the wide the flame stands about level
   * with the head, over whatever is on the table, so the arm goes out high and clears it.
   */
  light_lamp: {
    snap: 6,
    set: { lean: 0.12, rootX: 16, pitch: 0.1, rx: 296, ry: -120, rb: 0.1, lx: -112, ly: 80 },
    handR: "grip",
    handL: "flat",
    propR: "match",
    aimL: "edge",
  },
  /** The torch hand sweeps across and comes back to where it was. */
  torch_sweep: {
    snap: 2,
    overlay: true,
    tracks: { rx: [[0, 0], [8, -34], [26, 34], [40, 0]], sh: [[0, 0], [8, 0.06], [26, -0.04], [40, 0]] },
  },
  /**
   * The whole body drops and springs back up on a stressed word: feet planted, legs taking it.
   * Sizes are from one measured dip and pop, 121 rig px down in 5 frames, 3 frames held, up
   * 105 past rest in 3, held 4, back in 4. Use it once or twice in a film, on the biggest word.
   */
  dip: {
    snap: 2,
    overlay: true,
    tracks: {
      rootY: [[0, 0], [5, 110], [8, 110], [11, -92], [15, -92], [19, 0]],
      headY: [[0, 0], [5, 11], [8, 11], [11, -13], [15, -13], [19, 0]],
      sh: [[0, 0], [5, -0.5], [8, -0.5], [11, 0.5], [15, 0.5], [19, 0]],
      pitch: [[0, 0], [5, 0.18], [8, 0.18], [11, -0.14], [15, -0.14], [19, 0]],
    },
  },
  /** The shoulders let go. */
  shoulder_drop: {
    snap: 3,
    overlay: true,
    tracks: { sh: [[0, 0], [4, -0.7], [18, -0.55], [30, 0]], headY: [[0, 0], [4, 7], [18, 5], [30, 0]] },
  },
  /** A jump on the spot, with a crouch first and dust on landing. Use where a person leaps with joy or fright. */
  jump: {
    snap: 4,
    antic: 5,
    set: { sh: 0.6, pitch: -0.18, headY: -8, lx: -176, ly: -70, lb: -1, rx: 176, ry: -128, rb: -1 },
    handL: "open",
    handR: "open",
    tracks: {
      hop: [[0, 0], [3, 0], [7, 190], [12, 200], [17, 0]],
      rootY: [[0, 0], [3, -18], [7, -24], [12, -24], [17, 34], [22, 0]],
    },
    fx: [{ kind: "dust", at: 17 }],
  },
  recoil: {
    snap: 3,
    overshoot: 0.1,
    set: {
      lean: -0.32, bow: -30, rootX: -34, pitch: -0.22, headY: -6, sh: 0.7,
      lx: -168, ly: 16, lb: -1, rx: 152, ry: -64, rb: -1,
    },
    handL: "open",
    handR: "open",
    tracks: { hop: [[0, 0], [2, 112], [8, 104], [11, 0]] },
    fx: [{ kind: "dust", at: 11 }],
  },
  freeze: {
    snap: 3,
    overshoot: 0,
    idle: 0.8,
    // Pulled in and hunched, one hand up by the chest. Never hands on hips.
    set: { rootY: 18, sh: 0.7, lean: -0.05, pitch: 0.06, lx: -92, ly: 122, lb: 0.8, rx: 82, ry: 58, rb: 0.8 },
    handL: "fist",
    handR: "open",
  },
  lean_in: {
    snap: 6,
    set: { lean: 0.2, bow: 18, rootX: 30, pitch: 0.18, headY: 10, headX: 10, lx: -110, ly: 72, rx: 152, ry: 62, rb: -0.4 },
    handL: "flat",
    handR: "flat",
    aimL: "edge",
    aimR: "edge",
  },
  lean_back: {
    snap: 6,
    set: { lean: -0.2, bow: -16, rootX: -26, pitch: -0.16, tilt: -0.04, lx: -138, ly: 190, rx: 134, ry: 182 },
  },
  nod: {
    snap: 3,
    overlay: true,
    tracks: {
      pitch: [[0, 0], [3, 0.55], [8, 0.05], [11, 0.5], [16, 0]],
      headY: [[0, 0], [3, 19], [8, 3], [11, 16], [16, 0]],
    },
  },
  shake: {
    snap: 3,
    overlay: true,
    tracks: {
      turn: [[0, 0], [3, 0.5], [7, -0.5], [11, 0.46], [15, -0.34], [20, 0]],
      headX: [[0, 0], [3, 7], [7, -7], [11, 6], [15, -4], [20, 0]],
    },
  },
  wave_off: {
    snap: 6,
    set: { turn: -0.26, tilt: -0.08, lean: -0.04, rx: 176, ry: 26, rb: -1, lx: -124, ly: 200 },
    handR: "flat",
    tracks: {
      rx: [[0, 0], [8, 0], [11, 46], [15, -8], [18, 46], [22, -8], [25, 40], [31, 0]],
      ry: [[0, 0], [8, 0], [11, -18], [15, 6], [18, -18], [22, 6], [25, -14], [31, 0]],
    },
  },
  /** A hand up beside the head, forearm straight, with two rocks of the wrist: "here I am". */
  wave_hi: {
    snap: 8,
    set: { lean: 0.03, tilt: 0.04, rx: 158, ry: -96, rb: 0.1, lx: -116, ly: 140, lb: 0.4 },
    handR: "open",
    handL: "flat",
    tracks: {
      rx: [[0, 0], [10, 0], [14, 15], [18, -9], [22, 13], [26, -6], [30, 0]],
      ry: [[0, 0], [10, 0], [14, -4], [18, 3], [22, -4], [26, 2], [30, 0]],
    },
  },
  /** The torch arm brought up and out, aimed at the board. */
  torch_up: {
    snap: 8,
    set: { lean: 0.06, rootX: 10, pitch: -0.05, rx: 222, ry: -42, rb: -0.1, lx: -112, ly: 110 },
    handR: "grip",
    handL: "flat",
  },
  // Extras past the brief.
  scratch: {
    snap: 6,
    set: { tilt: 0.1, rootX: 6, rx: 118, ry: -86, ra: 1, rb: -1, lx: -120, ly: 214 },
    handR: "fist",
    // A couple of quick scratches, then the hand goes back down.
    oneShot: 1.3,
    tracks: { ry: [[0, 0], [8, 0], [11, 12], [14, 0], [17, 12], [20, 0], [23, 12], [26, 0]] },
  },
  cover_mouth: {
    snap: 5,
    set: { lean: -0.05, pitch: 0.08, sh: 0.5, rx: 10, ry: 152, ra: 1, rb: 0.6, lx: -124, ly: 196 },
    handR: "flat",
  },
  clasp: {
    snap: 5,
    set: { sh: 0.25, pitch: 0.08, lx: -12, ly: 92, lb: 0.5, rx: 14, ry: 94, rb: 0.5 },
    handL: "fist",
    handR: "fist",
  },
  hip: {
    snap: 6,
    set: { lean: -0.03, tilt: 0.05, rootX: -10, rx: 102, ry: 166, rb: 0.8, lx: -120, ly: 214 },
    handR: "fist",
  },
  /** Standing in someone's way: feet wide, knees bent, both arms flung out. */
  halang: {
    snap: 5,
    set: { lean: 0.14, bow: 16, rootY: 34, st: 36, sh: 0.55, pitch: 0.1, lx: -262, ly: 36, lb: -0.25, rx: 262, ry: 20, rb: -0.25 },
    handL: "open",
    handR: "open",
  },
  /** The same hold seen from behind what is being held: the body stays upright so the face shows past it. */
  peluk_tegak: {
    snap: 6,
    set: { sh: 0.45, rootY: 14, st: 14, pitch: 0.06, rx: 226, ry: 96, rb: -0.2, lx: 190, ly: 46, lb: 0.25 },
    handL: "fist",
    handR: "fist",
  },
  /** Both arms round something held against the chest, reaching to one side. */
  peluk: {
    snap: 6,
    set: { lean: 0.2, bow: 16, rootY: 20, st: 18, sh: 0.45, pitch: 0.1, rx: 238, ry: 92, rb: -0.2, lx: 196, ly: 34, lb: 0.25 },
    handL: "fist",
    handR: "fist",
  },
  /** Both hands on the wheel. */
  setir: { snap: 6, set: { pitch: 0.05, lean: 0.04, lx: -88, ly: 128, lb: 0.55, rx: 92, ry: 124, rb: 0.55 }, handL: "grip", handR: "grip" },
  /** Hauling the wheel over, the whole body going with it. */
  setir_banting: { snap: 4, set: { lean: 0.24, bow: 18, rootX: 12, sh: 0.5, pitch: 0.1, lx: 8, ly: 96, lb: 0.7, rx: 150, ry: 86, rb: 0.5 }, handL: "grip", handR: "grip" },
  /** One hand braced on the dashboard, the other never letting go of the phone. */
  hp_satu: { snap: 6, set: { pitch: 0.2, lx: -150, ly: 96, lb: 0.4, rx: 30, ry: 108, rb: 0.55 }, handL: "open", handR: "grip", propR: "phone" },
  /** Holding the phone out for someone to read. */
  sodor: { snap: 7, set: { lean: 0.08, pitch: 0.06, lx: -150, ly: 96, lb: 0.4, rx: 220, ry: 54, rb: -0.2 }, handL: "open", handR: "grip", propR: "phone" },
  /** Standing with the phone, thumb working. */
  hp_berdiri: { snap: 6, set: { pitch: 0.24, lx: -130, ly: 214, lb: 0.5, rx: 40, ry: 110, rb: 0.5 }, handL: "relax", handR: "grip", propR: "phone" },
  /** Pushed back, off balance. */
  terdorong: { snap: 4, set: { lean: -0.24, bow: -16, rootX: -26, sh: 0.5, lx: -176, ly: 46, lb: -0.4, rx: 90, ry: 70, rb: 0.5 }, handL: "open", handR: "grip", propR: "phone" },
  /** A hard shove with one arm straight out. */
  dorong: { snap: 5, set: { lean: 0.2, bow: 14, rootX: 18, sh: 0.3, rx: 256, ry: 62, rb: -0.25, lx: -100, ly: 180, lb: 0.6 }, handR: "open", handL: "fist" },
  /** Both arms driving someone away: one thrust out, one pulled back. */
  shove: {
    snap: 6,
    set: { lean: 0.16, bow: 18, rootX: 16, pitch: 0.12, sh: 0.3, rx: 250, ry: 40, rb: -0.25, lx: -96, ly: 150, lb: 0.85 },
    handR: "open",
    handL: "fist",
  },
  reach: {
    snap: 6,
    set: { lean: 0.16, rootX: 22, rootY: 8, bow: 12, pitch: 0.3, rx: 236, ry: 60, rb: -0.3, lx: -122, ly: 204 },
    handR: "grip",
    handL: "flat",
    aimR: "target",
    aimL: "edge",
  },
  /** A box carried low in both hands. */
  carry: {
    snap: 7,
    set: { lean: 0.02, lx: -74, ly: 138, lb: 0.5, rx: 74, ry: 138, rb: 0.5 },
    handL: "grip",
    handR: "grip",
    propR: "box",
  },
  /** The box lifted to the chest and shown. */
  carry_up: {
    snap: 6,
    overshoot: 0.08,
    set: { lean: 0.12, bow: 10, pitch: -0.06, sh: 0.15, lx: -78, ly: 44, lb: 0.5, rx: 78, ry: 44, rb: 0.5 },
    handL: "grip",
    handR: "grip",
    propR: "box",
  },
  /** Sweeping: both hands on the broom, the upper body rocking with the stroke. */
  sweep: {
    snap: 6,
    set: { lean: 0.09, pitch: 0.18, lx: 74, ly: 78, lb: 0.5, rx: 90, ry: 148, rb: 0.5 },
    handL: "grip",
    handR: "grip",
    propR: "broom",
    loop: 38,
    tracks: {
      rootX: [[0, 0], [19, 12], [38, 0]],
      rx: [[0, 0], [19, -42], [38, 0]],
      lx: [[0, 0], [19, -42], [38, 0]],
    },
  },
  /** Stopped, leaning on the broom. */
  broom_rest: {
    snap: 7,
    set: { lean: -0.02, lx: 66, ly: 40, lb: 0.5, rx: 92, ry: 118, rb: 0.5 },
    handL: "grip",
    handR: "grip",
    propR: "broom",
  },
  /** Swinging a hoe: up over the shoulder, then down into the ground. */
  dig: {
    snap: 6,
    set: { lean: 0.14, pitch: 0.2, lx: 78, ly: 60, lb: 0.5, rx: 104, ry: 96, rb: 0.5, fl: -20, fr: 28 },
    handL: "grip",
    handR: "grip",
    propR: "hoe",
    loop: 34,
    tracks: {
      ry: [[0, 0], [13, -100], [19, -112], [25, 24], [34, 0]],
      ly: [[0, 0], [13, -92], [19, -100], [25, 24], [34, 0]],
      lean: [[0, 0], [13, -0.13], [19, -0.17], [25, 0.17], [34, 0]],
      rootY: [[0, 0], [13, -10], [19, -12], [26, 30], [30, 30], [34, 0]],
      sh: [[0, 0], [19, 0.18], [26, -0.3], [30, -0.1], [34, 0]],
    },
  },
  /** A hoe, stopped, its blade resting where it hit. */
  dig_stop: {
    snap: 3,
    set: { lean: 0.18, pitch: 0.24, lx: 78, ly: 70, lb: 0.5, rx: 104, ry: 120, rb: 0.5 },
    handL: "grip",
    handR: "grip",
    propR: "hoe",
  },
  /** A pressure lamp carried at the side, by its handle. */
  petromaks_hold: {
    snap: 8,
    set: { lean: 0.02, lx: -124, ly: 208, lb: 0.55, rx: 226, ry: -24, rb: -0.3 },
    handL: "relax",
    handR: "grip",
    propR: "petromaks",
  },
  /** The lamp lifted high, to see further. */
  petromaks_up: {
    snap: 9,
    set: { lean: -0.04, lx: -124, ly: 208, lb: 0.55, rx: 196, ry: -150, rb: -0.3 },
    handL: "relax",
    handR: "grip",
    propR: "petromaks",
  },
  /** A torch held out in both hands, pointed down at what it lights. */
  senter_hold: {
    snap: 8,
    set: { lean: 0.03, pitch: 0.06, lx: 110, ly: 70, lb: 0.5, rx: 190, ry: 60, rb: -0.3 },
    handL: "fist",
    handR: "grip",
    propR: "senter",
  },
  /** One hand held out with the phone, its torch away from the person. */
  torch_phone: {
    snap: 8,
    set: { lean: 0.05, rootX: 8, pitch: -0.03, rx: 214, ry: -8, rb: -0.5, lx: -118, ly: 200 },
    handR: "grip",
    handL: "fist",
    propR: "phone",
  },
  look_around: {
    snap: 3,
    overlay: true,
    tracks: {
      turn: [[0, 0], [5, 0.7], [20, 0.66], [26, -0.7], [41, -0.66], [47, 0]],
      headY: [[0, 0], [5, -5], [20, -4], [26, -5], [41, -4], [47, 0]],
    },
  },
} as const satisfies Record<string, PoseDef>;

export type PoseName = keyof typeof POSES;
export const POSE_NAMES = Object.keys(POSES) as PoseName[];

/** A mark beside the head: a vein on the temple, three drops thrown off, a ring of strokes. */
export type FaceMark = "vein" | "drops" | "ring";

type FaceDef = {
  mark?: FaceMark;
  eye: EyeShape;
  eyeR?: EyeShape;
  /** Upper lid cover, left and right, 0 to 1. */
  lid: readonly [number, number];
  /** Lower lid cover. */
  low?: readonly [number, number];
  /** Lid slant. Positive drops the inner corner: mean. Negative drops the outer: sad. */
  slant?: number;
  /** Brow angle, left and right. Positive raises the inner end: worry. Negative: anger. */
  browA: readonly [number, number];
  /** Brow height in px, left and right. Negative is up. */
  browY: readonly [number, number];
  brows?: boolean;
  mouth: Mouth;
  /** Mouth corner offset in px, so a face can sit lopsided. */
  mouthX?: number;
  /** Where the pupils rest, -1 to 1. */
  pupil?: readonly [number, number];
  /** Pupil size, 1 is normal. */
  pupilSize?: number;
  sweat?: boolean;
  /** Tiny pupil tremble. */
  tremble?: boolean;
};

/** The expression library. */
export const MOODS = {
  calm: {
    eye: "ring", lid: [0.22, 0.22], low: [0.08, 0.08], browA: [0.03, 0.03], browY: [2, 2], mouth: "smile",
    pupilSize: 1.1, pupil: [0, 0.06],
  },
  happy: { eye: "happy", lid: [0, 0], browA: [0.1, 0.1], browY: [-10, -10], mouth: "grin" },
  worried: {
    eye: "ring", lid: [0.14, 0.14], slant: -0.5, browA: [0.42, 0.42], browY: [-6, -6], mouth: "wavy", sweat: true,
  },
  scared: {
    eye: "wide", lid: [0, 0], browA: [0.5, 0.5], browY: [-20, -20], mouth: "grit",
    pupilSize: 0.62, sweat: true, tremble: true, mark: "drops",
  },
  suspicious: {
    eye: "ring", lid: [0.5, 0.36], low: [0.24, 0.2], slant: 0.5,
    browA: [-0.3, 0.05], browY: [8, -14], mouth: "smirk", mouthX: 8, pupil: [0.45, 0],
  },
  sad: {
    eye: "ring", lid: [0.32, 0.32], slant: -0.8, browA: [0.5, 0.5], browY: [-2, -2], mouth: "frown", pupil: [0, 0.45],
  },
  blank: {
    eye: "ring", lid: [0.06, 0.06], browA: [0, 0], browY: [0, 0], brows: false, mouth: "flat", pupilSize: 0.8,
  },
  shocked: {
    eye: "wide", lid: [0, 0], browA: [0.16, 0.16], browY: [-30, -30], mouth: "gasp", pupilSize: 0.56, mark: "ring",
  },
  thinking: {
    eye: "ring", lid: [0.2, 0.2], low: [0.08, 0.08], browA: [0.14, -0.1], browY: [-16, 6],
    mouth: "pout", mouthX: 7, pupil: [0.5, -0.6],
  },
  // Extras past the brief.
  angry: {
    eye: "ring", lid: [0.28, 0.28], slant: 0.9, browA: [-0.5, -0.5], browY: [12, 12], mouth: "grit", mark: "vein",
  },
  nervous: {
    eye: "ring", lid: [0.06, 0.06], browA: [0.36, 0.3], browY: [-12, -10], mouth: "grit", pupilSize: 0.8, sweat: true,
  },
  smirk: {
    eye: "ring", lid: [0.42, 0.42], browA: [0.0, 0.12], browY: [2, -10], mouth: "smirk", mouthX: 10,
  },
  sleepy: { eye: "ring", lid: [0.62, 0.62], browA: [0.08, 0.08], browY: [6, 6], mouth: "flat" },
  pain: { eye: "squeeze", lid: [0, 0], browA: [0.5, 0.5], browY: [4, 4], mouth: "wavy" },
  confused: {
    eye: "ring", lid: [0.12, 0.24], browA: [0.3, -0.16], browY: [-18, 6], mouth: "wavy", mouthX: -6, pupil: [-0.3, -0.2],
  },
  /** One eye shut, the other a slit: the doubtful look. */
  doubt: {
    eye: "closed", eyeR: "ring", lid: [1, 0.5], low: [0, 0.14], browA: [0.08, 0.26], browY: [6, -14], mouth: "flat", mouthX: 6,
  },
  /** Flinching on one side. */
  wince: {
    eye: "squeeze", eyeR: "ring", lid: [0, 0.34], browA: [0.46, 0.2], browY: [4, -8], mouth: "grit", mouthX: -5,
  },
  /** Both eyes shut. */
  shut: { eye: "closed", lid: [1, 1], browA: [0.1, 0.1], browY: [4, 4], mouth: "flat" },
  /** The eyes slide away while the head stays. */
  side_eye: {
    eye: "ring", lid: [0.3, 0.3], low: [0.1, 0.1], browA: [-0.08, 0.16], browY: [4, -8], mouth: "flat", mouthX: -8, pupil: [0.75, 0],
  },
  /** Eyes narrowed against something. */
  squint: { eye: "ring", lid: [0.55, 0.55], low: [0.3, 0.3], slant: 0.25, browA: [-0.25, -0.25], browY: [10, 10], mouth: "flat" },
  /** One eye open wide, the other shut. Two sides. */
  one_open: { eye: "closed", eyeR: "wide", lid: [1, 0], browA: [0.1, 0.4], browY: [6, -22], mouth: "wavy", mouthX: 8 },
  one_open_r: { eye: "wide", eyeR: "closed", lid: [0, 1], browA: [0.4, 0.1], browY: [-22, 6], mouth: "wavy", mouthX: -8 },
  // Faces for particular situations, so one drawing never has to do several jobs.
  /** Greeting someone you like. */
  warm: { eye: "ring", lid: [0.04, 0.04], low: [0.16, 0.16], browA: [0.16, 0.16], browY: [-14, -14], mouth: "grin", pupilSize: 1.18 },
  /** Telling something you love telling. */
  delight: { eye: "wide", lid: [0, 0], browA: [0.12, 0.12], browY: [-24, -24], mouth: "big", pupilSize: 1.3 },
  /** Eyes shut, enjoying it. */
  content: { eye: "happy", lid: [0, 0], browA: [0.2, 0.2], browY: [-4, -4], mouth: "smile" },
  /** Trying not to laugh. */
  giggle: { eye: "happy", eyeR: "squeeze", lid: [0, 0], browA: [0.18, 0.06], browY: [-12, -6], mouth: "teeth", mouthX: 6 },
  /** Laughing with the whole face. */
  belly_laugh: { eye: "squeeze", lid: [0, 0], browA: [0.3, 0.3], browY: [-16, -16], mouth: "big" },
  /** Listening properly. */
  attentive: { eye: "ring", lid: [0.05, 0.05], browA: [0.1, 0.1], browY: [-12, -12], mouth: "flat", pupilSize: 1.12 },
  /** One brow up, wanting to know. */
  curious: { eye: "ring", lid: [0.1, 0.3], browA: [0.22, -0.06], browY: [-20, 2], mouth: "pout", mouthX: 5, pupil: [0.4, -0.2] },
  /** Pleased and looking away. */
  shy: { eye: "ring", lid: [0.42, 0.42], low: [0.14, 0.14], browA: [0.3, 0.3], browY: [-4, -4], mouth: "smile", mouthX: -6, pupil: [-0.6, 0.5] },
  /** The breath out after a fright. */
  relieved: { eye: "closed", lid: [1, 1], browA: [0.36, 0.36], browY: [-8, -8], mouth: "smile" },
  /** Something is not right yet. */
  uneasy: { eye: "ring", lid: [0.16, 0.16], browA: [0.26, 0.26], browY: [-4, -4], mouth: "flat", mouthX: -4, pupilSize: 0.9, pupil: [0.35, 0] },
  /** Waiting for the bad thing. */
  dread: { eye: "ring", lid: [0.02, 0.02], low: [0.1, 0.1], slant: -0.3, browA: [0.5, 0.5], browY: [-10, -10], mouth: "wavy", pupilSize: 0.66, pupil: [0, 0.2], sweat: true },
  /** Too afraid to move. */
  frozen: { eye: "wide", lid: [0, 0], browA: [0.3, 0.3], browY: [-24, -24], mouth: "flat", pupilSize: 0.42, tremble: true },
  /** The first instant of surprise. */
  startled: { eye: "wide", lid: [0, 0], browA: [0.1, 0.1], browY: [-34, -34], mouth: "o", pupilSize: 0.5, mark: "ring" },
  /** Screaming fear. */
  terror: { eye: "wide", lid: [0, 0], low: [0.05, 0.05], browA: [0.62, 0.62], browY: [-26, -26], mouth: "big", pupilSize: 0.36, tremble: true, sweat: true, mark: "drops" },
  /** Holding back tears. */
  hurt: { eye: "ring", lid: [0.24, 0.24], slant: -0.6, browA: [0.56, 0.56], browY: [-8, -8], mouth: "pout", pupil: [0, 0.3] },
  crying: { eye: "squeeze", lid: [0, 0], browA: [0.6, 0.6], browY: [-6, -6], mouth: "wide", mark: "drops" },
  /** Irritated, not yet angry. */
  annoyed: { eye: "ring", lid: [0.4, 0.4], low: [0.1, 0.1], slant: 0.4, browA: [-0.24, -0.24], browY: [8, 8], mouth: "wavy", mouthX: -6 },
  furious: { eye: "wide", lid: [0.1, 0.1], slant: 1, browA: [-0.62, -0.62], browY: [14, 14], mouth: "teeth", pupilSize: 0.6, mark: "vein" },
  disgust: { eye: "ring", lid: [0.5, 0.62], low: [0.3, 0.3], browA: [-0.2, 0.2], browY: [10, -6], mouth: "frown", mouthX: 8, pupil: [0.3, 0.3] },
  tired: { eye: "ring", lid: [0.7, 0.7], low: [0.1, 0.1], slant: -0.3, browA: [0.24, 0.24], browY: [6, 6], mouth: "wavy", pupil: [0, 0.4] },
} as const satisfies Record<string, FaceDef>;

export type Mood = keyof typeof MOODS;
export const MOOD_NAMES = Object.keys(MOODS) as Mood[];

/** Where a person can look. Words are relative to the screen; "in" is the table side in this shot, "out" the other way. */
export type LookWord = "front" | "left" | "right" | "up" | "down" | "in" | "out";
/** The words above, for telling them from a name. */
export const LOOK_WORDS: ReadonlySet<string> = new Set(["front", "left", "right", "up", "down", "in", "out"]);
/** A look word, a cast id, one of the set's seats or marks, a turn amount, or a world point. */
export type Look = LookWord | (string & {}) | number | V3;

/**
 * How far a seated figure sits below its standing height. Everyone sits on the benches,
 * so a billboard's feet are this far under the floor and the bench hides the legs.
 */
export const SEAT_DROP = 0.24;

/** One timed entry on a character's acting track. Times are seconds on the episode clock. */
export type Act = {
  readonly t: number;
  readonly pose?: PoseName;
  readonly mood?: Mood;
  /** null hands the eyes back to the default. */
  readonly look?: Look | null;
  /** Eyes only: the pupils go here and the head stays put. null hands them back. */
  readonly eyes?: Look | null;
  /** What the pose is aimed at: a person, a place or a world point. Defaults to `look`, then the table. */
  readonly toward?: Look;
  /** Speak from t until this time. */
  readonly talkUntil?: number;
  /** The words, for real lip shapes. Indonesian spelling is phonetic. */
  readonly text?: string;
  /** Override the snap, in frames. */
  readonly snap?: number;
  readonly overshoot?: number;
  /** Do the pose to the other side: away from `toward` or the table, in every shot. */
  readonly mirror?: boolean;
  /** Seconds to hold the pose, then go back to the one before. */
  readonly hold?: number;
  /** One head tilt accent, in degrees, signed. */
  readonly tilt?: number;
  /** Force (true) or stop (false) a blink on this entry. */
  readonly blink?: boolean;
  /** A one-sided blink on this entry, on the canvas left or right eye. */
  readonly wink?: "left" | "right";
  /** A head hit starting on t, for a stressed word. Strength: 1 is normal, 1.8 the most. */
  readonly hit?: number;
  /** A head puff starting on t, for a smug or proud word. */
  readonly puff?: boolean;
  /** One nod starting on t. Size, 0 to 1. */
  readonly nod?: number;
  /** Hold everything for this many frames, 18 at most: no residual, saccade or blink. Faces and eyes can still change. */
  readonly freeze?: number;
  /** A full-body flinch starting on t. For the biggest hits only. */
  readonly flinch?: boolean;
  /** The phone buzzes in the hand for this many frames. */
  readonly buzz?: number;
  /** Keep the hands and props of the pose before, in the same hands. */
  readonly keepProp?: boolean;
  /** Upper lid cover, 0 to 1, over the mood's own lid. Held until the next `lid`. null clears it. */
  readonly lid?: number | null;
  /** Force (true) or forbid (false) the body following the hands. Default: a hand reaching out far enough brings the body with it. */
  readonly big?: boolean;
  /** How much of the pose's head motion the head takes, 0 to 1. Default 0.25 on a calm arm gesture, 1 otherwise. */
  readonly headShare?: number;
  /** Frames the head starts after the body, -5 to 5. Negative leads. Default: varied by the engine. */
  readonly headDelay?: number;
  /** Frames of preparation before a launch, 3 to 8: the body goes the other way first, by at most 55% of the move. Off by default. */
  readonly antic?: number;
  /** Set by landOn: the absolute frame of the word. */
  readonly land?: number;
  /** The frame of the thing this act answers. A body move never starts before it. Set by react(). */
  readonly cause?: number;
  /** A contact answer on this act's arrival: a burst at the hand, or dust at the feet. Knocks and falls already have theirs. */
  readonly fx?: FxKind;
};

/** A spoken stretch: [from, to] in seconds, with optional words. */
export type Span = readonly [number, number] | readonly [number, number, string];
export type Role = "focus" | "listener" | "background";

export type ActorSpec = {
  readonly kind: Kind;
  readonly seed: number;
  readonly mood: Mood;
  readonly role: Role;
  readonly acts?: readonly Act[];
  readonly speech?: readonly Span[];
  /** Other people's lines. This person reacts to them. */
  readonly hears?: readonly Span[];
  /** Who they turn to while listening. */
  readonly hearFrom?: Look;
  readonly still: boolean | "hard";
  /** Poses this person falls into when nobody directs them. Default HABIT.steady. */
  readonly habits?: readonly PoseName[];
  /** Where their eyes wander when nobody directs them. */
  readonly glances?: readonly LookWord[];
  /** Their place on the cast's shared slot clock, so only one person changes pose at a time. */
  readonly slot?: number;
  /** Degrees the head sits off upright when nothing tilts it. Default: a few degrees each way, set by the seed. */
  readonly tilt?: number;
  /** Walking between marks, compiled by planWalk. The legs and the body's bob come from it, the arms from the acts. */
  readonly walk?: WalkPlan;
  /** On a bench at a table. */
  readonly seated?: boolean;
};

export type HairStyle = "side_part" | "spikes" | "bun" | "long_centre" | "pigtails" | "crop" | "peci" | "peci_putih";
export type Outfit = "dress_dots" | "button_wrap" | "pocket" | "plain" | "stripes";

/**
 * One line of a story's cast table: everything that makes this person look like themselves.
 * A new hair style is one new case in hairBack and hairFront in Character.tsx.
 */
export type CastEntry = {
  readonly top: string;
  readonly low: string;
  readonly skin: string;
  readonly hair: string;
  readonly hairStyle: HairStyle;
  readonly outfit: Outfit;
  /** Colour of the eye white. Default "#FFFDF6". */
  readonly eye?: string;
  /** Highest a raised brow can go, in rig pixels. Default -58, hair with a low line wants -52. */
  readonly browTop?: number;
  /** False leaves the pupils with no catch-light. Default true. */
  readonly eyeGlint?: boolean;
  /** A medical mask over the nose and mouth. */
  readonly mask?: boolean;
  readonly habits?: readonly PoseName[];
  readonly glances?: readonly LookWord[];
  /** Degrees the head sits off upright when nothing tilts it. Default: a few degrees each way, set by the seed. */
  readonly tilt?: number;
};

/** A hand's world aim. "edge" is the near table edge, "target" is the pose's `toward`, "place" is the table top in front of them, where a hit lands in plain sight. */
export type Aim = "edge" | "target" | "place";

/**
 * This person's place in this shot. Character.tsx builds one per frame from the
 * camera, so left and right always mean what the viewer sees.
 */
export type Stage = {
  /** Where a pose goes on the canvas: 1 is +x, -1 is -x. In between only while a moving camera crosses over. */
  readonly side: (toward?: Look) => number;
  /** Where a hand goes on the canvas, in px, or null when there is nothing to reach. hand is -1 canvas left, 1 right. */
  readonly reach: (aim: Aim, toward: Look | undefined, hand: -1 | 1) => readonly [number, number] | null;
  /** The body's angle from the lens, on the canvas, in radians. 0 is front, PI/2 profile, PI back. */
  readonly bodyYaw: number;
  /** For feet on the floor. The heading's sine and cosine as the lens sees them, and the lens's distance and height in rig px. */
  readonly ground: { readonly sin: number; readonly cos: number; readonly depth: number; readonly height: number };
};

/** A stage with no camera: poses play as written. */
export const FLAT_STAGE: Stage = { side: () => 1, reach: () => null, bodyYaw: 0, ground: { sin: 0, cos: 1, depth: 1e6, height: 0 } };

/** Everything Character.tsx needs to draw one frame. */
export type RigState = Chan & {
  /** The head's angle from the lens, in radians. `turn` is its sine in the front half. */
  phi: number;
  /** 0 until the head passes profile, 1 for the full back of the head. */
  back: number;
  bodyYaw: number;
  headLagX: number;
  headLagY: number;
  /** How fast each hand is moving, rig px per frame, for a wrist that trails it. */
  /** How far a hanging lamp has swung from straight down, in radians. */
  lampSwing: number;
  /** How far the hoe's shaft turned since the last frame, in radians, for its drawn smear. */
  hoeDelta: number;
  velL: readonly [number, number];
  velR: readonly [number, number];
  handL: Hand;
  handR: Hand;
  propL: Prop;
  propR: Prop;
  propPop: number;
  eyeL: EyeShape;
  eyeR: EyeShape;
  lidL: number;
  lidR: number;
  lowL: number;
  lowR: number;
  slant: number;
  browLa: number;
  browRa: number;
  browLy: number;
  browRy: number;
  brows: boolean;
  pupilX: number;
  pupilY: number;
  pupilSize: number;
  mouth: Mouth;
  mouthX: number;
  /** 0 to 1 down the sweat drop's path, or -1 for no drop. */
  sweat: number;
  /** A mark beside the head, and the frames since its mood landed. */
  mark: FaceMark | null;
  markP: number;
  /** Contact answers in progress: what, frames since contact, and the hand's side on the canvas. */
  fx: readonly { readonly kind: FxKind; readonly p: number; readonly side: -1 | 1 }[];
  /** How far hair and hems trail behind the body, in px. */
  trailX: number;
  trailY: number;
  breath: number;
  /** Head width and height, 1 is normal. Hits and puffs. */
  headW: number;
  headH: number;
  /** Torso width and height, 1 is normal. Flinches. */
  torsoW: number;
  torsoH: number;
  /** Arm swing along the path while walking, rig px. Canvas left, right. */
  swingL: number;
  swingR: number;
  /** 0 to 1 through a foot's swing, 0 on the ground. Canvas left, right. */
  stepL: number;
  stepR: number;
  /** 0 standing, 1 in full stride. */
  walking: number;
  /** Stage.ground, for placing feet on the floor. */
  groundSin: number;
  groundCos: number;
  lensDepth: number;
  lensHeight: number;
  /** How far a buzzing phone sits off the hand, in px. 0 unless it is buzzing. */
  buzz: number;
  /** The phone's screen, 0 dark to 1 lit. It wakes on the first buzz and stays on. */
  phoneLit: number;
};

// ---------------------------------------------------------------------------
// Curves
// ---------------------------------------------------------------------------
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (u: number) => u * u * (3 - 2 * u);
const between = (key: string, range: readonly [number, number]) =>
  range[0] + random(key) * (range[1] - range[0]);
const toFrame = (seconds: number) => Math.round(seconds * ACT.fps);

const sineInOut = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * u);

/** Hands: half the path by a third of the time, then a long arrival. Fits three measured sweeps to about 1%. */
const limbCurve = (u: number) => 1 - Math.pow(1 - Math.pow(u, 1.15), 2.15);

/** Progress of a hand move at p frames: the limb curve, then the settle back from just past the end. */
const limbProgress = (p: number, snap: number, settle: number, settleFrames: number) => {
  if (p <= 0) return 0;
  if (p < snap) return (1 + settle) * limbCurve(p / snap);
  if (settle <= 0 || p >= snap + settleFrames) return 1;
  return 1 + settle * (1 - smooth((p - snap) / settleFrames));
};

/** Ease in and out, peak speed at mid-move. An overshoot, kept for hits, settles back after it. */
export const snapCurve = (u: number, overshoot: number) => {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  if (overshoot <= 0) return sineInOut(u);
  const peak = ACT.overshootPeakAt;
  if (u < peak) return (1 + overshoot) * (1 - Math.pow(1 - u / peak, ACT.overshootPower));
  return 1 + overshoot * (1 - smooth((u - peak) / (1 - peak)));
};

const sample = (track: Track, p: number) => {
  if (p <= track[0][0]) return track[0][1];
  for (let i = 0; i < track.length - 1; i++) {
    const [f0, v0] = track[i];
    const [f1, v1] = track[i + 1];
    if (p < f1) return v0 + (v1 - v0) * sineInOut((p - f0) / (f1 - f0));
  }
  return track[track.length - 1][1];
};

/** What a pose's track adds on a frame of its own, for a prop in the set that has to stay in the hand. 0 outside the track. */
export const poseTrackAt = (pose: PoseName, channel: Channel, frame: number) => {
  const track = (POSES[pose] as PoseDef).tracks?.[channel];
  return track ? sample(track, frame) : 0;
};

// ---------------------------------------------------------------------------
// Idle: small eased shifts with rests, never a sine loop
// ---------------------------------------------------------------------------
type Shift = { f: number; move: number; rest: number; from: number[]; to: number[]; drift: number[] };

/** How a layer of small shifts moves. Drift is in units of one step, per frame. */
type Pace = {
  readonly name: string;
  readonly move: readonly [number, number];
  readonly rest: readonly [number, number];
  readonly drift: number;
};

const STEP_PX = ACT.idleSizeHD * ACT.hd;
const IDLE_PACE: Pace = { name: "idle", move: ACT.idleMoveFrames, rest: ACT.handRestFrames, drift: 0 };
const POSTURE_PACE: Pace = { name: "posture", move: ACT.postureMoveFrames, rest: ACT.postureRestFrames, drift: 0 };

/** Shifts shrink with role but the drift holds its speed, so nobody ever stops dead. */
const paceFor = (role: Role): Pace => ({
  name: `idle-${role}`,
  move: ACT.idleMoveFrames,
  rest: ACT.idleRestFrames,
  drift: ACT.idleDrift / (STEP_PX * ACT.roleScale[role] * ACT.residual),
});

/** Wind on cloth and hair, rig px at its strongest. A story set outdoors turns it on with setWind. */
let windPx = 0;
export const setWind = (px: number) => {
  windPx = px;
};
const windAt = (frame: number, seed: number) =>
  windPx * (Math.sin(frame * 0.06 + seed) * 0.6 + Math.sin(frame * 0.15 + seed * 1.7) * 0.3 + Math.sin(frame * 0.31 + seed * 0.6) * 0.1);

const SHAKING: ReadonlySet<string> = new Set(["terror", "frozen", "scared", "crying"]);
const FEARFUL: ReadonlySet<string> = new Set(["scared", "terror", "crying", "frozen", "dread", "shocked", "nervous", "startled", "worried", "hurt"]);

const HORIZON = 120 * ACT.fps;
/** Turns one step of drift into one px of head travel, through the body channels below. */
const DRIFT_GAIN = 1.4;
const shiftCache = new Map<string, Shift[]>();

const unitVector = (key: string, dims: number, size: number) => {
  const raw = Array.from({ length: dims }, (_, d) => random(`${key}-${d}`) * 2 - 1);
  const length = Math.max(0.001, Math.hypot(...raw));
  return raw.map((v) => (v / length) * size);
};

const shifts = (key: string, dims: number, pace: Pace): Shift[] => {
  const cacheKey = `${key}-${pace.name}`;
  const cached = shiftCache.get(cacheKey);
  if (cached) return cached;
  const out: Shift[] = [];
  let f = -Math.floor(random(`${key}-start`) * 18);
  let at = new Array<number>(dims).fill(0);
  for (let i = 0; f < HORIZON; i++) {
    const move = Math.round(between(`${key}-m${i}`, pace.move));
    const rest = Math.round(between(`${key}-r${i}`, pace.rest));
    // Every shift really moves, in a random direction. Pulled back toward centre,
    // so people never wander off.
    const step = unitVector(`${key}-d${i}`, dims, 0.62 * Math.sqrt(dims));
    const to = at.map((v, d) => v * 0.55 + step[d]);
    // The first two dimensions carry the head, so they always get the full speed.
    const drift = unitVector(`${key}-w${i}`, dims, 1);
    const across = Math.max(0.001, Math.hypot(drift[0], drift[1]));
    drift[0] *= DRIFT_GAIN / across;
    drift[1] *= DRIFT_GAIN / across;
    out.push({ f, move, rest, from: at, to, drift });
    at = to.map((v, d) => v + drift[d] * rest * pace.drift);
    f += move + rest;
  }
  shiftCache.set(cacheKey, out);
  return out;
};

/** Each result is about -1 to 1, in units of one step. */
const idleAt = (key: string, dims: number, frame: number, pace: Pace = IDLE_PACE): number[] => {
  const list = shifts(key, dims, pace);
  // The clock can start anywhere, so wrap past the horizon instead of stopping.
  const f = frame >= HORIZON ? frame % HORIZON : frame;
  let lo = 0;
  let hi = list.length - 1;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (list[mid].f <= f) lo = mid;
    else hi = mid - 1;
  }
  const s = list[lo];
  const p = f - s.f;
  if (p < s.move) {
    const e = snapCurve(p / s.move, 0);
    return s.to.map((v, d) => s.from[d] + (v - s.from[d]) * e);
  }
  const held = p - s.move;
  return s.to.map((v, d) => v + s.drift[d] * held * pace.drift);
};

// ---------------------------------------------------------------------------
// Compiling the acts into tracks
// ---------------------------------------------------------------------------
type PoseKey = {
  f: number;
  name: PoseName;
  /** The pose as written, and played to the other side. Which one applies depends on the camera. */
  target: Chan;
  flipped: Chan;
  overlay: boolean;
  snap: number;
  overshoot: number;
  /** A settle after the arrival on hand channels: how far past, as a share of the move, and for how many frames. */
  settle: number;
  settleFrames: number;
  /** Frames the head channels start after the body. */
  headDelay: number;
  /** The hand that moves one frame after the lead hand. */
  offHand?: "l" | "r";
  /** The hand that moves the most on this key. */
  leadHand?: "l" | "r";
  /** A real hand move, big enough to take a head hit when it arrives. */
  sweep?: boolean;
  tracks: Partial<Record<Channel, Track>>;
  flippedTracks: Partial<Record<Channel, Track>>;
  loop: number;
  ramp: number;
  idle: number;
  handL: Hand;
  handR: Hand;
  propL: Prop;
  propR: Prop;
  aimL?: Aim;
  aimR?: Aim;
  /** What the pose is aimed at. */
  toward?: Look;
  /** Played away from `toward` rather than at it. */
  away: boolean;
  /** Added by the compiler to a pose already in progress. Hands and props do not restart. */
  carried?: boolean;
};

type MoodKey = { f: number; mood: Mood };
type LookKey = {
  f: number;
  look: Look | null;
  snap: number;
  /** Set on automatic glances: how far the head follows the eyes. */
  soft?: number;
};
type Viseme = { f: number; to: number; shape: SpeechMouth };
type Accent = { f: number; size: number; pure?: boolean };
type Tilt = { f: number; rad: number };
type Span2 = { f: number; to: number };
type LidKey = { f: number; lid: number };
/** A contact answer: what, on which frame, and the pose whose lead hand it belongs to. */
type FxEvent = { f: number; kind: FxKind; key: PoseKey };

export type Actor = {
  spec: ActorSpec;
  keyName: string;
  poses: PoseKey[];
  moods: MoodKey[];
  looks: LookKey[];
  /** Pupils only. */
  eyeLooks: LookKey[];
  blinks: number[];
  /** Blinks that only close one eye. -1 is canvas left, 1 is right. */
  oneEye: ReadonlyMap<number, -1 | 1>;
  visemes: Viseme[];
  nods: Accent[];
  /** Frames of named nods. */
  bigNods: number[];
  tilts: Tilt[];
  hits: Accent[];
  puffs: number[];
  flinches: number[];
  buzzes: Span2[];
  lids: LidKey[];
  freezes: Span2[];
  /** Contact answers, in frame order. */
  fxs: FxEvent[];
  /** Radians the head sits off upright when nothing tilts it. */
  restTilt: number;
  /** Frames during which this person is speaking. */
  talking: readonly (readonly [number, number])[];
};

const SWAP: Partial<Record<Channel, Channel>> = {
  lx: "rx", rx: "lx", ly: "ry", ry: "ly", la: "ra", ra: "la", lb: "rb", rb: "lb",
  wl: "wr", wr: "wl",
  fl: "fr", fr: "fl", ul: "ur", ur: "ul",
};
const NEGATE: readonly Channel[] = ["rootX", "lean", "bow", "turn", "tilt", "headX", "lx", "rx", "fl", "fr", "spin"];

const mirrorChan = (c: Chan): Chan => {
  const out = { ...c };
  for (const ch of CHANNELS) {
    const from = SWAP[ch] ?? ch;
    out[ch] = NEGATE.includes(ch) ? -c[from] : c[from];
  }
  return out;
};

const mirrorTracks = (tracks: Partial<Record<Channel, Track>>) => {
  const out: Partial<Record<Channel, Track>> = {};
  for (const ch of CHANNELS) {
    const t = tracks[ch];
    if (!t) continue;
    const to = SWAP[ch] ?? ch;
    out[to] = NEGATE.includes(ch) ? t.map(([f, v]) => [f, -v] as const) : t;
  }
  return out;
};

/** Body and head channels. A quiet habit leaves these almost where they are. */
const BODY_CHANNELS: readonly Channel[] = ["rootX", "rootY", "lean", "bow", "turn", "pitch", "tilt", "headX", "headY", "sh"];
const HEAD_CHANNELS: readonly Channel[] = ["turn", "pitch", "tilt", "headX", "headY"];

type KeyOptions = {
  snap?: number;
  overshoot?: number;
  mirror?: boolean;
  toward?: Look;
  /** Share of the pose the body and head take. Hands always go the whole way. */
  quiet?: number;
};

const makeKey = (f: number, name: PoseName, options: KeyOptions): PoseKey => {
  const def: PoseDef = POSES[name];
  const body: Chan = { ...BASE, ...def.set };
  if (options.quiet !== undefined) {
    for (const ch of BODY_CHANNELS) body[ch] *= options.quiet;
  }
  const tracks = def.tracks ?? {};
  return {
    f,
    name,
    target: body,
    flipped: mirrorChan(body),
    overlay: def.overlay ?? false,
    snap: Math.max(1, options.snap ?? def.snap),
    overshoot: options.overshoot ?? def.overshoot ?? ACT.overshoot,
    settle: 0,
    settleFrames: 0,
    headDelay: ACT.headLagFrames,
    tracks,
    flippedTracks: mirrorTracks(tracks),
    loop: def.loop ?? 0,
    ramp: def.ramp ?? 0,
    idle: def.idle ?? 1,
    handL: def.handL ?? "relax",
    handR: def.handR ?? "relax",
    propL: def.propL ?? "none",
    propR: def.propR ?? "none",
    aimL: def.aimL,
    aimR: def.aimR,
    toward: options.toward,
    away: options.mirror ?? false,
  };
};

/** A key as it plays in this shot. */
type Live = {
  target: Chan;
  tracks: Partial<Record<Channel, Track>>;
  handL: Hand;
  handR: Hand;
  propL: Prop;
  propR: Prop;
};

const goLive = (key: PoseKey, stage: Stage): Live => {
  const side = stage.side(key.toward) * (key.away ? -1 : 1);
  const flipped = side < 0;
  const u = (side + 1) / 2;
  const target = { ...(flipped ? key.flipped : key.target) };
  if (u > 0 && u < 1) {
    for (const ch of CHANNELS) target[ch] = key.flipped[ch] + (key.target[ch] - key.flipped[ch]) * u;
  }
  const place = (aim: Aim | undefined, hand: -1 | 1) => {
    const at = aim ? stage.reach(aim, key.toward, hand) : null;
    if (!at) return;
    target[hand < 0 ? "lx" : "rx"] = at[0];
    target[hand < 0 ? "ly" : "ry"] = at[1] - ACT.shoulderY;
    target[hand < 0 ? "la" : "ra"] = 0;
    // On the canvas from now on: where the world put it is where it stays, however the body moves.
    target[hand < 0 ? "wl" : "wr"] = 1;
  };
  place(flipped ? key.aimR : key.aimL, -1);
  place(flipped ? key.aimL : key.aimR, 1);
  return {
    target,
    tracks: flipped ? key.flippedTracks : key.tracks,
    handL: flipped ? key.handR : key.handL,
    handR: flipped ? key.handL : key.handR,
    propL: flipped ? key.propR : key.propL,
    propR: flipped ? key.propL : key.propR,
  };
};

/** A nod or head shake keeps whatever the hands were already doing. */
const inheritOverlays = (keys: readonly PoseKey[]) => {
  const out: PoseKey[] = [];
  let body = keys[0];
  keys.forEach((key) => {
    if (!key.overlay) {
      body = key;
      out.push(key);
      return;
    }
    out.push({
      ...key,
      handL: body.handL,
      handR: body.handR,
      propL: body.propL,
      propR: body.propR,
      toward: body.toward,
      away: body.away,
      idle: body.idle,
      carried: true,
    });
  });
  return out;
};

/** Habit lists to give a cast entry when nobody directs them. No props: those belong to the story. */
export const HABIT = {
  steady: ["table_lean", "table", "lean_in", "clasp", "table_lean", "scratch"],
  guarded: ["arms_crossed", "table_lean", "lean_back", "arms_crossed", "table", "scratch"],
  tidy: ["clasp", "hip", "table", "clasp", "table_lean"],
  thoughtful: ["chin", "table", "arms_crossed", "chin", "table_lean"],
  attentive: ["clasp", "table", "chin", "lean_in", "table_lean"],
  still: ["neutral", "table_lean", "clasp", "neutral"],
} as const satisfies Record<string, readonly PoseName[]>;

const DEFAULT_GLANCES: readonly LookWord[] = ["in", "front", "down", "in", "out"];

/** A directed person's own glances stay near what they are doing, so a look never lands by accident. */
const DIRECTED_GLANCES: readonly Look[] = ["in", "down", "in", "down"];

const speechSpans = (spec: ActorSpec) => {
  const spans: { from: number; to: number; text?: string }[] = (spec.speech ?? []).map((s) => ({
    from: s[0],
    to: s[1],
    text: s[2],
  }));
  for (const act of spec.acts ?? []) {
    if (act.talkUntil !== undefined) spans.push({ from: act.t, to: act.talkUntil, text: act.text });
  }
  return spans.sort((a, b) => a.from - b.from);
};

const letterMouth = (c: string, key: string): SpeechMouth => {
  if ("a".includes(c)) return "big";
  if ("ie".includes(c)) return random(key) > 0.5 ? "teeth" : "wide";
  if ("ou".includes(c)) return "o";
  if ("mbp".includes(c)) return "line";
  if ("fvw".includes(c)) return "slot";
  if ("lrnsdtkgjcyh".includes(c)) return random(key) > 0.5 ? "mid" : "slot";
  return "line";
};

/** Vowels hold, consonants pass through, and the mouth closes for a moment between words. */
const letterWeight = (c: string) => ("aiueo".includes(c) ? 2.2 : c === " " ? 0.7 : 0.85);

const textVisemes = (from: number, to: number, text: string, key: string): Viseme[] => {
  const letters = text.toLowerCase().replace(/[^a-z ]/g, "");
  const total = Math.max(1, [...letters].reduce((sum, c) => sum + letterWeight(c), 0));
  const each = (to - from) / total;
  const out: Viseme[] = [];
  let at = 0;
  for (let i = 0; i < letters.length; i++) {
    const shape = letterMouth(letters[i], `${key}-${i}`);
    const f = Math.round(from + at * each);
    at += letterWeight(letters[i]);
    const last = out[out.length - 1];
    if (last && last.shape === shape) continue;
    if (last && f <= last.f) continue;
    if (last) last.to = f;
    out.push({ f, to, shape });
  }
  return out;
};

const FREE_MOUTHS: readonly SpeechMouth[] = ["slot", "mid", "big", "wide", "teeth", "o", "mid", "big", "line", "slot"];

const seededVisemes = (from: number, to: number, key: string): Viseme[] => {
  const holds = ACT.mouthHolds;
  const out: Viseme[] = [];
  let f = from;
  let i = Math.floor(random(`${key}-h`) * holds.length);
  let previous: SpeechMouth = "line";
  let n = 0;
  while (f < to) {
    const hold = holds[i++ % holds.length];
    let shape = FREE_MOUTHS[Math.floor(random(`${key}-s${n}`) * FREE_MOUTHS.length)];
    if (shape === previous) shape = FREE_MOUTHS[(FREE_MOUTHS.indexOf(shape) + 1) % FREE_MOUTHS.length];
    out.push({ f, to: Math.min(to, f + hold), shape });
    previous = shape;
    f += hold;
    n++;
  }
  return out;
};

const buildSpeech = (spec: ActorSpec, key: string) => {
  const visemes: Viseme[] = [];
  const nods: Accent[] = [];
  const tilts: Tilt[] = [];
  const talking: [number, number][] = [];
  speechSpans(spec).forEach((span, n) => {
    const from = toFrame(span.from);
    const to = toFrame(span.to);
    const k = `${key}-speech${n}`;
    talking.push([from, to]);
    const list = span.text ? textVisemes(from, to, span.text, k) : seededVisemes(from, to, k);
    // The mouth leads the voice.
    for (const v of list) visemes.push({ ...v, f: v.f - ACT.lipLeadFrames, to: v.to - ACT.lipLeadFrames });

    // Stressed syllables: runs of nods, then a gap.
    let f = from - ACT.nodLeadFrames + Math.round(random(`${k}-n0`) * 6);
    for (let run = 0; f < to - 4; run++) {
      const count = Math.round(between(`${k}-run${run}`, ACT.nodRun));
      for (let i = 0; i < count && f < to - 4; i++) {
        nods.push({ f, size: 0.75 + random(`${k}-ns${run}-${i}`) * 0.25 });
        f += ACT.nodEvery;
      }
      f += Math.round(between(`${k}-gap${run}`, ACT.nodGap));
    }

    // An occasional tilt accent.
    let t = from + Math.round(between(`${k}-t`, [8, 40]));
    for (let i = 0; t < to - 12; i++) {
      const sign = random(`${k}-ts${i}`) > 0.5 ? 1 : -1;
      tilts.push({ f: t, rad: (sign * between(`${k}-td${i}`, ACT.tiltDegrees) * Math.PI) / 180 });
      t += toFrame(between(`${k}-te${i}`, ACT.tiltEvery));
    }
  });
  return { visemes, nods, tilts, talking };
};

/**
 * A believable pose schedule for someone nobody is directing. It does not depend on
 * `still`, so flipping `still` can never move anyone, and it runs on the cast's slot
 * clock, so only one person changes pose at a time.
 */
const autoPoses = (spec: ActorSpec, key: string, talking: readonly (readonly [number, number])[]) => {
  const out: PoseKey[] = [];
  const habits: readonly PoseName[] = spec.habits ?? HABIT.steady;
  const quiet = ACT.autoQuiet;
  let previous: PoseName = habits[Math.floor(random(`${key}-first`) * (habits.length - 1))];
  out.push(makeKey(-100000, previous, { snap: 1, quiet }));
  if (spec.role !== "background") {
    const every = ACT.autoCycle[spec.role];
    const stagger = (spec.slot ?? 0) % every;
    for (let i = 0, at = 0; at < HORIZON; i++) {
      const slot = i * every + stagger;
      at = toFrame((slot + random(`${key}-j${i}`) * ACT.autoJitter) * ACT.autoSlot);
      let name = habits[Math.floor(random(`${key}-p${i}`) * habits.length)];
      if (name === previous) name = habits[(habits.indexOf(name) + 1) % habits.length];
      out.push(makeKey(at, name, { snap: ACT.autoPoseSnap, quiet }));
      const oneShot = (POSES[name] as PoseDef).oneShot;
      if (oneShot === undefined) previous = name;
      else out.push(makeKey(at + toFrame(oneShot), previous, { snap: ACT.autoPoseSnap, quiet }));
    }
  }
  // A person who speaks without direction gets one big gesture every few seconds.
  const merged = out.filter((p) => !talking.some(([a, b]) => p.f >= a - 6 && p.f <= b + 10));
  talking.forEach(([a, b], n) => {
    let f = a - 3;
    for (let i = 0; f < b; i++) {
      const name: PoseName = (n + i) % 2 === 0 ? "talk" : "explain";
      merged.push(makeKey(f, name, {}));
      f += toFrame(between(`${key}-g${n}-${i}`, [2, 4]));
    }
    merged.push(makeKey(b + 4, habits[0], { snap: ACT.autoPoseSnap, quiet }));
  });
  return inheritOverlays(merged.sort((p, q) => p.f - q.f));
};

/** A look that names somewhere real can also aim the pose. */
const aimOf = (act: Act): Look | undefined => {
  if (act.toward !== undefined) return act.toward;
  const l = act.look;
  if (l === undefined || l === null || typeof l === "number") return undefined;
  if (typeof l === "string" && LOOK_WORDS.has(l)) return undefined;
  return l;
};

/** Puts `from`'s hands and props on `key`, in the same hands on screen, without restarting them. */
const keepHands = (key: PoseKey, from: PoseKey): PoseKey => {
  const swap = key.away !== from.away;
  return {
    ...key,
    handL: swap ? from.handR : from.handL,
    handR: swap ? from.handL : from.handR,
    propL: swap ? from.propR : from.propL,
    propR: swap ? from.propL : from.propR,
    carried: true,
  };
};

/** About how far a hand attached to the head sits above the shoulder line, in rig px. */
const HEAD_ABOVE_SHOULDER = 156;
/** Where a pose puts a hand, as written, in shoulder-line px. */
const handOf = (key: PoseKey, hand: "l" | "r") => {
  const t = key.target;
  const y = hand === "l" ? t.ly : t.ry;
  const attached = hand === "l" ? t.la : t.ra;
  return [hand === "l" ? t.lx : t.rx, y - attached * HEAD_ABOVE_SHOULDER] as const;
};
const clampTo = (v: number, limit: number) => Math.max(-limit, Math.min(limit, v));

/** True for poses that only move an arm: the head and body barely change. */
const armOnlyPose = (name: PoseName) => {
  const set: Partial<Chan> = (POSES[name] as PoseDef).set ?? {};
  const big = (ch: Channel, limit: number) => Math.abs(set[ch] ?? 0) >= limit;
  return !(big("lean", 0.12) || big("turn", 0.12) || big("pitch", 0.12) || big("tilt", 0.12) || big("sh", 0.4)) && Math.abs(set.rootX ?? 0) + Math.abs(set.rootY ?? 0) < 16;
};

/**
 * Gives a body key the spacing and the whole-body response measured on good cartoons. Runs
 * on every directed key, so a new story gets it without hand work. What it does:
 *   - a hand sweep gets a length from its travel, and a landOn sweep lands its fastest part on the word
 *   - long sweeps settle a little after arriving
 *   - a hand reaching out far takes the body with it, and the other arm moves a little the opposite way
 *   - a calm arm gesture leaves the head where it was
 *   - the head does not always start at the same moment as the hand
 */
const shapeMove = (key: PoseKey, from: PoseKey, act: Act, n: number, seed: string): PoseKey => {
  if (key.overlay) return key;
  const moveOf = (hand: "l" | "r") => {
    const [x0, y0] = handOf(from, hand);
    const [x1, y1] = handOf(key, hand);
    const shoulder = hand === "l" ? -80 : 80;
    return { hand, dx: x1 - x0, dy: y1 - y0, travel: Math.hypot(x1 - x0, y1 - y0), out: Math.hypot(x1 - shoulder, y1) - Math.hypot(x0 - shoulder, y0) };
  };
  const l = moveOf("l");
  const r = moveOf("r");
  const lead = l.travel > r.travel ? l : r;
  const off = lead === l ? r : l;
  const travel = lead.travel / ACT.hd;
  const target = { ...key.target };
  let { f, snap, settle, settleFrames, headDelay } = key;
  let offHand: "l" | "r" | undefined;

  // Length from travel, on a fast-start curve. A pop of 3 frames or fewer is left alone.
  const asked = act.snap ?? (POSES[key.name] as PoseDef).snap;
  // An act that asks for a long, slow move keeps it: that is a body sweep, on purpose.
  if (travel >= ACT.sweepHD && asked > 3 && asked < 15) {
    const want = ACT.sweepBase + ACT.sweepPerHD * travel * 100;
    snap = Math.round(Math.min(ACT.sweepFrames[1], Math.max(ACT.sweepFrames[0], want)));
    if (act.land !== undefined) f = Math.max(f, act.land - ACT.sweepLead);
    if (snap >= ACT.settleFrom && from.f > -50000) {
      settle = between(seed + "-st", ACT.settleSize);
      settleFrames = Math.round(between(seed + "-sf", ACT.settleFrames));
    }
  }

  const follow = (act.big ?? (travel >= ACT.bodyFollowHD && lead.out > 0)) && act.big !== false;
  if (follow) {
    target.rootX += clampTo(lead.dx * 0.08, 50);
    target.lean += clampTo(lead.dx / 1300, 0.28);
    target.bow += clampTo(lead.dx * 0.09, 38);
    target.sh += clampTo(-lead.dy / 300, 0.6);
    target.headY += clampTo(lead.dy * 0.04, 14);
    target.pitch += clampTo(lead.dy / 1500, 0.15);
    // The other arm gives a little the other way, a frame late.
    target[off.hand === "l" ? "lx" : "rx"] -= lead.dx * 0.2;
    target[off.hand === "l" ? "ly" : "ry"] -= lead.dy * 0.2;
    offHand = off.hand;
  }

  // On a calm arm gesture the head does not join in, so it can do its own thing.
  const share = act.headShare ?? (travel >= ACT.gestureHD && !follow && armOnlyPose(key.name) ? ACT.headShare : 1);
  for (const ch of HEAD_CHANNELS) target[ch] = from.target[ch] + (target[ch] - from.target[ch]) * share;

  // Who leads changes from gesture to gesture: with the hand, late, or ahead of it.
  if (act.headDelay !== undefined) headDelay = Math.max(-5, Math.min(5, act.headDelay));
  else if (travel >= ACT.gestureHD) headDelay = [ACT.headLagFrames, 5, -3][n % 3];

  return { ...key, f, snap, settle, settleFrames, headDelay, offHand, leadHand: lead.hand, sweep: travel >= ACT.sweepHD, target, flipped: mirrorChan(target) };
};

/** A body key that first goes the other way, for a launch. */
const anticipate = (key: PoseKey, from: PoseKey, frames: number): PoseKey => {
  const SHARE = 0.55;
  const target = { ...from.target };
  for (const ch of ["rootX", "rootY", "lean", "bow", "sh", "pitch"] as const) target[ch] = from.target[ch] - (key.target[ch] - from.target[ch]) * SHARE;
  return { ...key, f: key.f - frames, snap: frames, overshoot: 0, settle: 0, target, flipped: mirrorChan(target), carried: true, tracks: {}, flippedTracks: {}, loop: 0, ramp: 0, aimL: from.aimL, aimR: from.aimR, handL: from.handL, handR: from.handR, propL: from.propL, propR: from.propR };
};

/** Where a key goes on the timeline. Anything at t 0 or earlier is finished before the film starts. */
const arrived = (t: number) => (t <= 0 ? toFrame(t) - 200 : toFrame(t));

const directedPoses = (acts: readonly Act[], base: PoseName, seed: string) => {
  const first = makeKey(-100000, base, { snap: 1 });
  const out: PoseKey[] = [first];
  let held: KeyOptions & { name: PoseName } = { name: base };
  /** The body pose in force, so a kept prop knows whose hands it is taking. */
  let current = first;
  const isBody = (act: Act) => act.pose !== undefined && !(POSES[act.pose] as PoseDef).overlay;
  const moves = acts.filter((act) => act.pose).sort((a, b) => a.t - b.t);
  moves.forEach((act, n) => {
    const f = toFrame(act.t);
    const name = act.pose as PoseName;
    const options = { snap: act.snap, overshoot: act.overshoot, mirror: act.mirror, toward: aimOf(act) };
    // A pose at t 0 or earlier has already happened: frame 0 shows it finished, not on its way in.
    const start = act.cause !== undefined ? Math.max(arrived(act.t), act.cause + 1) : arrived(act.t);
    const made = shapeMove(makeKey(start, name, options), current, act, n, seed + "-m" + n);
    const antic = act.antic ?? (POSES[name] as PoseDef).antic;
    if (antic && !made.overlay) out.push(anticipate(made, current, Math.max(3, Math.min(8, antic))));
    // The same prop in the same hand stays in that hand: it never shrinks away and pops back.
    const sameProp = (made.propR !== "none" && made.propR === current.propR) || (made.propL !== "none" && made.propL === current.propL);
    const key = act.keepProp && !made.overlay ? keepHands(made, current) : sameProp && !made.overlay ? { ...made, carried: true } : made;
    out.push(key);
    if (key.overlay) return;
    current = key;
    const before = held;
    held = { name, mirror: act.mirror, toward: options.toward };
    const hold = act.hold ?? (POSES[name] as PoseDef).oneShot;
    if (hold === undefined) return;
    // Go back after the hold, unless the scene has already moved on by then.
    const back = f + toFrame(hold);
    const next = moves.slice(n + 1).find(isBody);
    if (next && toFrame(next.t) <= back) return;
    current = makeKey(back, before.name, { mirror: before.mirror, toward: before.toward });
    out.push(current);
    held = before;
  });
  return inheritOverlays(out.sort((a, b) => a.f - b.f));
};

const autoGlances = (spec: ActorSpec, key: string, explicit: readonly LookKey[], talking: readonly (readonly [number, number])[]) => {
  const out: LookKey[] = [];
  const words: readonly Look[] = spec.acts !== undefined ? DIRECTED_GLANCES : (spec.glances ?? DEFAULT_GLANCES);
  let f = Math.round(between(`${key}-gl0`, [6, 50]));
  const respect = toFrame(ACT.glanceRespect);
  for (let i = 0; f < HORIZON; i++) {
    const hold = toFrame(between(`${key}-gh${i}`, ACT.autoGlanceHold));
    const clear = !explicit.some((k) => f >= k.f - 6 && f <= k.f + respect) && !talking.some(([a, b]) => f >= a && f <= b);
    if (clear) {
      const soft = ACT.autoGlanceHead;
      out.push({ f, look: words[Math.floor(random(`${key}-gw${i}`) * words.length)], snap: ACT.lookSnap, soft });
      out.push({ f: f + hold, look: null, snap: ACT.lookSnap, soft });
    }
    f += hold + toFrame(between(`${key}-ge${i}`, ACT.autoGlanceEvery));
  }
  return out;
};

const blinkSchedule = (key: string, tense: boolean, oneEye: Map<number, -1 | 1>) => {
  const out: number[] = [];
  let f = Math.round(random(`${key}-b0`) * 40);
  for (let i = 0; f < HORIZON; i++) {
    out.push(f);
    if (random(`${key}-bo${i}`) < ACT.blinkOneEyeChance) oneEye.set(f, random(`${key}-bl${i}`) > 0.5 ? 1 : -1);
    else if (random(`${key}-bd${i}`) < ACT.blinkDoubleChance) out.push(f + ACT.blinkDoubleGap);
    const stare = random(`${key}-bs${i}`) < ACT.blinkStareChance;
    const range = tense ? ACT.blinkEveryTense : stare ? ACT.blinkStare : ACT.blinkEvery;
    f += toFrame(between(`${key}-bi${i}`, range));
  }
  return out;
};

/** A gesture's arrival gets a small head hit, so accents land without hand work. Authored hits win. */
const autoHits = (poses: readonly PoseKey[], authored: readonly Accent[], key: string) => {
  const out: Accent[] = [];
  const clear = (f: number) => ![...authored, ...out].some((h) => Math.abs(h.f - f) < ACT.hitMinGap);
  for (const p of poses) {
    if (!p.sweep || p.overlay) continue;
    const f = p.f + p.snap - 2;
    if (clear(f)) out.push({ f, size: between(key + "-ah" + f, ACT.autoHit), pure: random(key + "-ap" + f) < ACT.hitPure });
  }
  return out;
};

/** The next-door drawings of a mood. A face that stays this mood can still pass through these. */
const NEAR_MOODS: Partial<Record<Mood, readonly Mood[]>> = {
  // Always the same feeling, so an automatic change can never contradict the moment.
  calm: ["attentive", "content"],
  attentive: ["calm", "curious"],
  warm: ["happy", "calm"],
  happy: ["warm", "giggle"],
  delight: ["happy", "warm"],
  content: ["calm", "warm"],
  giggle: ["happy", "belly_laugh"],
  belly_laugh: ["giggle", "happy"],
  curious: ["thinking", "attentive"],
  thinking: ["curious", "attentive"],
  confused: ["thinking", "curious"],
  shy: ["warm", "side_eye"],
  relieved: ["calm", "content"],
  uneasy: ["worried", "side_eye"],
  worried: ["uneasy", "nervous"],
  nervous: ["worried", "uneasy"],
  dread: ["worried", "nervous"],
  scared: ["dread", "nervous"],
  frozen: ["scared", "dread"],
  startled: ["shocked", "scared"],
  shocked: ["startled", "scared"],
  terror: ["scared", "frozen"],
  sad: ["hurt", "tired"],
  hurt: ["sad", "wince"],
  crying: ["hurt", "sad"],
  suspicious: ["side_eye", "squint"],
  side_eye: ["suspicious", "squint"],
  squint: ["suspicious", "side_eye"],
  doubt: ["suspicious", "squint"],
  smirk: ["suspicious", "side_eye"],
  annoyed: ["squint", "doubt"],
  angry: ["annoyed", "squint"],
  furious: ["angry", "annoyed"],
  disgust: ["squint", "annoyed"],
  pain: ["wince", "hurt"],
  wince: ["pain", "hurt"],
  sleepy: ["tired", "calm"],
  tired: ["sleepy", "sad"],
  blank: ["calm", "attentive"],
};

/**
 * Between the authored moods a face keeps changing drawing, a few times a shot, by way of
 * the moods next door. On a gesture's arrival if there is one near. No forced blink: an
 * authored mood already lands on one, and these are small.
 */
const autoFaces = (moods: readonly MoodKey[], poses: readonly PoseKey[], key: string, role: Role) => {
  if (role === "background") return [];
  const out: MoodKey[] = [];
  moods.forEach((m, i) => {
    const near = NEAR_MOODS[m.mood];
    if (!near) return;
    const to = moods[i + 1]?.f ?? HORIZON;
    let f = Math.max(0, m.f) + Math.round(between(key + "-fa" + i, ACT.faceFirst));
    for (let n = 0; f < to - ACT.faceClear; n++) {
      const arrival = poses.find((p) => !p.overlay && Math.abs(p.f + p.snap - f) <= 7);
      const at = arrival ? Math.min(to - ACT.faceClear, arrival.f + arrival.snap) : f;
      // Next door, then the one after, then home again.
      const order = n % 3;
      out.push({ f: at, mood: order === 2 ? m.mood : near[order % near.length] });
      f = at + Math.round(between(key + "-fb" + i + "-" + n, ACT.faceEvery));
    }
  });
  return out;
};

/**
 * A long hold gets a job: a small scripted accent every so often, so nobody sits dead while
 * the face does the acting. Only in holds a person is really holding.
 */
const holdJobs = (poses: readonly PoseKey[], key: string, role: Role) => {
  if (role === "background") return [];
  const jobs: PoseKey[] = [];
  const free = (p: PoseKey) => p.propL === "none" && p.propR === "none";
  for (let i = 0; i < poses.length; i++) {
    const p = poses[i];
    if (p.overlay || p.f < 0 || !free(p)) continue;
    let n = i + 1;
    while (n < poses.length && poses[n].overlay) n++;
    const end = poses[n]?.f ?? p.f + 600;
    const settled = p.f + p.snap + 14;
    if (end - settled < ACT.holdJobEvery[0] + ACT.holdJobClear) continue;
    let f = settled + Math.round(between(key + "-hj" + i, [2, 14]));
    for (let j = 0; f < end - ACT.holdJobClear; j++) {
      const name = ACT.holdJobs[Math.floor(random(key + "-hn" + i + "-" + j) * ACT.holdJobs.length)];
      jobs.push({ ...makeKey(f, name, {}), handL: p.handL, handR: p.handR, propL: p.propL, propR: p.propR, toward: p.toward, away: p.away, idle: p.idle, carried: true });
      f += Math.round(between(key + "-he" + i + "-" + j, ACT.holdJobEvery));
    }
  }
  return jobs;
};

/** The same overlay, smaller. */
const scaleTracks = (key: PoseKey, by: number): PoseKey => {
  const scale = (tracks: Partial<Record<Channel, Track>>) => {
    const out: Partial<Record<Channel, Track>> = {};
    for (const ch of CHANNELS) {
      const t = tracks[ch];
      if (t) out[ch] = t.map(([f, v]) => [f, v * by] as const);
    }
    return out;
  };
  return { ...key, tracks: scale(key.tracks), flippedTracks: scale(key.flippedTracks) };
};

/** A person who walks off lets go of the table. Hands go back to hanging free for the walk. */
const leaveTable = (poses: readonly PoseKey[], plan: WalkPlan) => {
  const out = [...poses];
  for (const leg of plan.legs) {
    const at = leg.f0 - 6;
    const held = [...out].reverse().find((k) => k.f <= at && !k.overlay);
    if (held && (held.aimL === "edge" || held.aimR === "edge")) out.push(makeKey(at, "neutral", { snap: 8 }));
  }
  return out.sort((p, q) => p.f - q.f);
};

export const compileActor = (spec: ActorSpec): Actor => {
  const keyName = `${spec.kind}-${spec.seed}`;
  const directed = spec.acts !== undefined;
  const tense = spec.still !== false;
  const { visemes, nods, tilts, talking } = buildSpeech(spec, keyName);
  const acts = [...(spec.acts ?? [])].sort((a, b) => a.t - b.t);

  // `still` changes none of the poses or glances, only how much idle rides on them.
  const compiled = directed ? directedPoses(acts, spec.walk ? "neutral" : "table", keyName) : autoPoses(spec, keyName, talking);
  const walked = spec.walk ? leaveTable(compiled, spec.walk) : compiled;
  const poses = [...walked, ...holdJobs(walked, keyName, spec.role)]
    .map((p) => (spec.seated && p.overlay && p.name === "dip" ? scaleTracks(p, ACT.seatedDip) : p))
    .sort((p, q) => p.f - q.f);

  const moods: MoodKey[] = [{ f: -100000, mood: spec.mood }];
  const looks: LookKey[] = [];
  const eyeLooks: LookKey[] = [];
  const forced: number[] = [];
  const oneEye = new Map<number, -1 | 1>();
  const hits: Accent[] = [];
  const puffs: number[] = [];
  const flinches: number[] = [];
  const buzzes: Span2[] = [];
  const lids: LidKey[] = [];
  const freezes: Span2[] = [];
  const bigNods: number[] = [];
  const fxs: FxEvent[] = [];
  let lastMood = -100000;

  for (const act of acts) {
    const f = toFrame(act.t);
    if (act.hit !== undefined) {
      const last = hits[hits.length - 1];
      if (!last || f - last.f >= ACT.hitMinGap) hits.push({ f, size: Math.min(ACT.hitMaxStrength, act.hit) });
    }
    if (act.puff) puffs.push(f);
    if (act.nod !== undefined) {
      if (act.nod >= ACT.bigNodFrom) bigNods.push(f);
      else nods.push({ f, size: act.nod });
    }
    if (act.flinch) flinches.push(f);
    if (act.buzz !== undefined) buzzes.push({ f, to: f + act.buzz });
    if (act.lid !== undefined) lids.push({ f, lid: act.lid ?? 0 });
    if (act.freeze !== undefined) freezes.push({ f, to: f + Math.min(ACT.freezeMax, act.freeze) });
    if (act.fx) {
      const key = poses.find((p) => toFrame(act.t) >= p.f - 1 && toFrame(act.t) <= p.f + p.snap) ?? poses[poses.length - 1];
      fxs.push({ f: act.pose ? key.f + key.snap : f, kind: act.fx, key });
    }
    if (act.mood) {
      moods.push({ f, mood: act.mood });
      if (f - lastMood >= ACT.burstGapFrames && act.blink !== false) forced.push(f);
      lastMood = f;
    }
    if (act.look !== undefined) looks.push({ f: arrived(act.t), look: act.look, snap: act.snap ?? ACT.lookSnap });
    if (act.eyes !== undefined) {
      eyeLooks.push({ f: arrived(act.t), look: act.eyes, snap: act.snap ?? ACT.pupilJumpFrames });
      // Eyes change target across a blink more often than not, so the jump lands behind it.
      if (act.blink === undefined && random(keyName + "-eb" + f) < ACT.eyeBlinkChance) forced.push(f);
    }
    if (act.tilt) tilts.push({ f, rad: (act.tilt * Math.PI) / 180 });
    if (act.wink) {
      forced.push(f);
      oneEye.set(f, act.wink === "left" ? -1 : 1);
    } else if (act.blink === true) forced.push(f);
    else if (act.blink === undefined && (act.pose || act.look !== undefined)) {
      if (random(`${keyName}-pb${f}`) < ACT.blinkOnPoseChance) forced.push(f);
    }
  }

  // Listening: turn to the speaker a beat late, nod now and then, ack at the end.
  (spec.hears ?? []).forEach((span, n) => {
    const from = toFrame(span[0]);
    const to = toFrame(span[1]);
    const k = `${keyName}-hear${n}`;
    if (spec.hearFrom !== undefined) {
      looks.push({ f: from + Math.round(between(k, ACT.listenerTurnDelay)), look: spec.hearFrom, snap: ACT.lookSnap });
      looks.push({ f: to + 8, look: null, snap: ACT.lookSnap });
    }
    if (tense) return;
    let f = from + toFrame(between(`${k}-a`, ACT.listenerNodEvery));
    for (let i = 0; f < to; i++) {
      nods.push({ f, size: ACT.listenerNod });
      f += toFrame(between(`${k}-n${i}`, ACT.listenerNodEvery));
    }
    nods.push({ f: to + 3, size: ACT.listenerNod });
    forced.push(to + 2);
  });

  // Poses that strike something bring their own answers, on their arrival.
  for (const key of poses) {
    if (key.f < 0) continue;
    for (const e of (POSES[key.name] as PoseDef).fx ?? []) fxs.push({ f: key.f + (e.at ?? key.snap), kind: e.kind, key });
  }
  fxs.sort((a, b) => a.f - b.f);

  // Every gesture that arrives gets a small hit of its own, kept clear of the authored ones.
  hits.push(...autoHits(poses, hits, keyName));
  hits.sort((a, b) => a.f - b.f);
  moods.push(...autoFaces(moods, poses, keyName, spec.role));

  looks.sort((a, b) => a.f - b.f);
  if (spec.role !== "focus") {
    looks.push(...autoGlances(spec, keyName, looks, talking));
    looks.sort((a, b) => a.f - b.f);
  }
  eyeLooks.sort((a, b) => a.f - b.f);
  moods.sort((a, b) => a.f - b.f);
  nods.sort((a, b) => a.f - b.f);

  let blinks: number[] = [];
  if (spec.still !== "hard") {
    const auto = blinkSchedule(keyName, tense, oneEye);
    blinks = [...forced, ...auto.filter((b) => !forced.some((c) => Math.abs(c - b) < 12))].sort((a, b) => a - b);
    // Nobody blinks through a freeze, or gets caught in one with their eyes shut.
    blinks = blinks.filter((b) => !freezes.some((z) => b >= z.f - 1 && b <= z.to));
    // Blinks never collide. A deliberate double is the only pair closer than 8 frames.
    blinks = blinks.filter((b, i) => i === 0 || b - blinks[i - 1] >= 8 || b - blinks[i - 1] === ACT.blinkDoubleGap);
  }

  return {
    spec, keyName, poses, moods, looks, eyeLooks, blinks, oneEye, visemes, nods, bigNods, tilts,
    hits, puffs, flinches, buzzes, lids, freezes, talking, fxs,
    restTilt: ((spec.tilt ?? (random(keyName + "-rest-tilt") < 0.5 ? -1 : 1) * between(keyName + "-rest-tilt-size", ACT.restTiltDegrees)) * Math.PI) / 180,
  };
};

// ---------------------------------------------------------------------------
// Evaluating one frame
// ---------------------------------------------------------------------------
const HAND_CHANNELS: readonly Channel[] = ["lx", "ly", "rx", "ry", "wl", "wr"];
const handChannelOf = (ch: Channel): "l" | "r" | null => (ch === "lx" || ch === "ly" || ch === "wl" ? "l" : ch === "rx" || ch === "ry" || ch === "wr" ? "r" : null);
/** How many frames after a key this channel starts. */
const lagOf = (key: PoseKey, ch: Channel) => {
  if (HEAD_CHANNELS.includes(ch)) return key.headDelay;
  const hand = handChannelOf(ch);
  if (!hand) return 0;
  return key.offHand === hand ? ACT.handLagFrames + 1 : ACT.handLagFrames;
};
/** Extra frames a hand's axis waits, so the hand swings round the shoulder instead of sliding in a line. */
const arcDelay = (keys: readonly PoseKey[], i: number, ch: Channel, live: (key: PoseKey) => Live) => {
  const hand = ch === "lx" || ch === "ly" ? "l" : ch === "rx" || ch === "ry" ? "r" : null;
  const key = keys[i];
  if (!hand || key.overlay || key.snap < 6) return 0;
  let p = i - 1;
  while (p >= 0 && keys[p].overlay) p--;
  const xCh: Channel = hand === "l" ? "lx" : "rx";
  const yCh: Channel = hand === "l" ? "ly" : "ry";
  const from = p >= 0 ? live(keys[p]).target : BASE;
  const to = live(key).target;
  if (Math.hypot(to[xCh] - from[xCh], to[yCh] - from[yCh]) < 0.25 * ACT.hd) return 0;
  const lag = Math.min(ACT.arcMaxFrames, Math.round(key.snap * ACT.arcShare));
  // Going out from the body the hand goes sideways first. Coming back it lifts or drops first. Either way the path bows outward.
  const outward = Math.abs(to[xCh]) > Math.abs(from[xCh]);
  return (ch === xCh) === outward ? 0 : lag;
};

/** These come only from tracks, so they must land on exactly zero when the track ends. */
const TRACK_ONLY: readonly Channel[] = ["fl", "fr", "ul", "ur", "bite", "hop", "spin"];

const channelAt = (keys: readonly PoseKey[], ch: Channel, frame: number, live: (key: PoseKey) => Live) => {
  const os = HEAD_CHANNELS.includes(ch) ? ACT.headOvershootScale : 1;
  const isHand = HAND_CHANNELS.includes(ch);
  let value = BASE[ch];
  let target = BASE[ch];
  let added = 0;
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const start = key.f + lagOf(key, ch) + arcDelay(keys, i, ch, live);
    if (key.overlay) {
      // Nods, dips and shakes lie on top: they never cut a body move short.
      const track = live(key).tracks[ch];
      if (track && frame >= start && frame - start < track[track.length - 1][0]) added += sample(track, frame - start);
      continue;
    }
    if (frame < start) break;
    let n = i + 1;
    while (n < keys.length && keys[n].overlay) n++;
    const next = keys[n];
    const nextStart = next ? next.f + lagOf(next, ch) + arcDelay(keys, n, ch, live) : Infinity;
    const end = Math.min(frame, nextStart);
    const p = end - start;
    const on = live(key);
    target = on.target[ch];
    const move = target - value;
    const exact = TRACK_ONLY.includes(ch);
    // A pose never stops dead: the last of the move creeps in across the hold.
    const snap = isHand ? Math.max(ACT.handMinSnap, key.snap) : key.snap;
    const share = !exact && key.settle <= 0 ? ACT.creep : 0;
    const hold = Math.min(ACT.creepFrames, Math.max(snap + 1, nextStart - start));
    const drift = 1 - Math.pow(1 - clamp01(p / hold), 2);
    const blend = (progress: number) => progress * (1 - share) + drift * share;
    let v: number;
    if (isHand && snap >= ACT.handMinSnap) {
      // Hands start fast and arrive slowly. A long sweep goes a little past, then falls back.
      v = value + move * blend(limbProgress(p, snap, key.settle, key.settleFrames));
    } else {
      v = value + move * blend(snapCurve(p / key.snap, exact ? 0 : key.overshoot * os));
    }
    const track = on.tracks[ch];
    if (track) {
      const q = key.loop > 0 ? p % key.loop : p;
      v += sample(track, q) * (key.ramp > 0 ? clamp01(p / key.ramp) : 1);
    }
    value = v;
  }
  return value + added;
};

const activeIndex = <T extends { f: number }>(keys: readonly T[], frame: number) => {
  let index = -1;
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].f > frame) break;
    index = i;
  }
  return index;
};

const nodAt = (nods: readonly Accent[], frame: number) => {
  let out = 0;
  const span = ACT.nodDown + ACT.nodUp;
  for (const n of nods) {
    const p = frame - n.f;
    if (p < 0) break;
    if (p >= span) continue;
    const up = p < ACT.nodDown ? p / ACT.nodDown : 1 - (p - ACT.nodDown) / ACT.nodUp;
    out = Math.max(out, n.size * up);
  }
  return out;
};

const tiltAt = (tilts: readonly Tilt[], frame: number) => {
  let out = 0;
  const total = ACT.tiltIn + ACT.tiltHold + ACT.tiltOut;
  for (const k of tilts) {
    const p = frame - k.f;
    if (p < 0 || p > total) continue;
    if (p < ACT.tiltIn) out += k.rad * snapCurve(p / ACT.tiltIn, 0);
    else if (p < ACT.tiltIn + ACT.tiltHold) out += k.rad * (1 - (0.06 * (p - ACT.tiltIn)) / ACT.tiltHold);
    else out += k.rad * 0.94 * (1 - snapCurve((p - ACT.tiltIn - ACT.tiltHold) / ACT.tiltOut, 0));
  }
  return out;
};

/** How far hits lift the head on this frame, in canvas px. Negative is up. Exactly 0 outside them. */
const hitLiftAt = (hits: readonly Accent[], frame: number) => {
  let out = 0;
  for (const hit of hits) {
    const p = frame - hit.f;
    if (p < 0) break;
    const v = ACT.hitLift[p];
    if (v !== undefined && !hit.pure) out += (v * hit.size * ACT.hd) / 100;
  }
  return out;
};

/** A named nod in progress: its depth, 0 to 1, and which way this nod rocks. Exactly 0 outside it. */
const bigNodAt = (nods: readonly number[], frame: number) => {
  for (let i = nods.length - 1; i >= 0; i--) {
    const p = frame - nods[i];
    if (p < 0) continue;
    const end = ACT.bigNodTrack[ACT.bigNodTrack.length - 1][0];
    if (p <= end) return { v: sample(ACT.bigNodTrack, p), sign: i % 2 === 0 ? 1 : -1 };
    break;
  }
  return { v: 0, sign: 1 };
};

/** Head width and height from hits and puffs. Exactly 1 outside them. */
const hitTableAt = (hits: readonly Accent[], frame: number, table: readonly number[]) => {
  let out = 0;
  for (const hit of hits) {
    const p = frame - hit.f;
    if (p < 0) break;
    const v = table[p];
    if (v !== undefined && !hit.pure) out += v * hit.size;
  }
  return out;
};
const headScaleAt = (hits: readonly Accent[], puffs: readonly number[], frame: number): [number, number] => {
  let w = 1;
  let h = 1;
  for (const hit of hits) {
    const p = frame - hit.f;
    if (p < 0) break;
    const row = ACT.headHit[p];
    if (!row) continue;
    w += (row[0] * hit.size) / 100;
    h += (row[1] * hit.size) / 100;
  }
  let grow = 0;
  for (const f of puffs) {
    const p = frame - f;
    if (p < 0 || p >= ACT.puffUp + ACT.puffDown) continue;
    grow = Math.max(grow, p < ACT.puffUp ? smooth(p / ACT.puffUp) : 1 - smooth((p - ACT.puffUp) / ACT.puffDown));
  }
  return [w * (1 + grow * ACT.puffSize), h * (1 + grow * ACT.puffSize)];
};

/** Torso width and height from a flinch. Exactly 1 outside it. */
const torsoScaleAt = (flinches: readonly number[], frame: number): readonly [number, number] => {
  for (const f of flinches) {
    const row = ACT.flinch[frame - f];
    if (row) return row;
  }
  return [1, 1];
};

/** A buzzing phone jumps side to side. Exactly 0 outside the buzz. */
const buzzAt = (buzzes: readonly Span2[], frame: number) => {
  const on = buzzes.find((b) => frame >= b.f && frame < b.to);
  if (!on) return 0;
  return (Math.floor((frame - on.f) / ACT.buzzEvery) % 2 === 0 ? 1 : -1) * ACT.buzzPx;
};

/** The screen wakes in two frames on the buzz, flares through it, then settles to a steady light. Exactly 0 before. */
const phoneLitAt = (buzzes: readonly Span2[], frame: number) => {
  const on = buzzes[0];
  if (!on || frame < on.f) return 0;
  if (frame < on.to) return clamp01((frame - on.f + 1) / 2);
  return 1 - 0.4 * clamp01((frame - on.to) / 12);
};

/** Lid held on top of the mood. */
const heldLidAt = (lids: readonly LidKey[], frame: number) => {
  const index = activeIndex(lids, frame);
  if (index < 0) return 0;
  const from = index > 0 ? lids[index - 1].lid : 0;
  const to = lids[index].lid;
  return from + (to - from) * clamp01((frame - lids[index].f + 1) / ACT.lidFrames);
};

/** The blink nearest this frame. */
const nearestBlink = (blinks: readonly number[], frame: number) => {
  let lo = 0;
  let hi = blinks.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (blinks[mid] < frame - 1) lo = mid + 1;
    else hi = mid;
  }
  return blinks[lo] as number | undefined;
};

/** 0 open, 0.5 half lid, 1 closed. Exactly three frames per blink. */
const blinkAt = (blinks: readonly number[], frame: number) => {
  const b = nearestBlink(blinks, frame);
  if (b === undefined) return 0;
  if (frame === b) return 1;
  if (Math.abs(frame - b) === 1) return 0.5;
  return 0;
};

/**
 * Head direction on the canvas. turn is the sine of the angle from the lens across
 * the front half. Past profile it carries on from 1 to 2, which is straight away.
 */
export type LookPoint = { turn: number; pitch: number };

export const turnOf = (phi: number) => {
  const a = Math.abs(phi);
  return Math.sign(phi) * (a <= Math.PI / 2 ? Math.sin(a) : 1 + Math.min(1, (a - Math.PI / 2) / (Math.PI / 2)));
};
export const phiOf = (turn: number) => {
  const t = Math.min(2, Math.abs(turn));
  return Math.sign(turn) * (t <= 1 ? Math.asin(t) : (Math.PI / 2) * t);
};

/** Eases a head angle toward the cap, so a turn slows into 3/4 instead of stopping dead or going on round. */
const capTurn = (phi: number) => {
  const a = Math.abs(phi);
  if (a <= ACT.headKnee) return phi;
  const room = ACT.headCap - ACT.headKnee;
  return Math.sign(phi) * (ACT.headKnee + room * (1 - Math.exp(-(a - ACT.headKnee) / room)));
};

export type LookResolver = (look: Look | null) => LookPoint;

const lookAt = (keys: readonly LookKey[], frame: number, resolve: LookResolver, snap: boolean) => {
  const index = activeIndex(keys, frame);
  const start = Math.max(0, index - 3);
  const rest = resolve(null);
  const aim = (key: LookKey) => {
    const full = resolve(key.look);
    if (snap || key.soft === undefined) return full;
    return {
      turn: rest.turn + (full.turn - rest.turn) * key.soft,
      pitch: rest.pitch + (full.pitch - rest.pitch) * key.soft,
    };
  };
  let value = index - 3 >= 1 ? aim(keys[start - 1]) : rest;
  for (let i = start; i <= index; i++) {
    const key = keys[i];
    const next = keys[i + 1];
    const end = next && i < index ? next.f : frame;
    const target = aim(key);
    const u = (end - key.f) / (snap ? ACT.pupilJumpFrames : Math.max(1, key.snap));
    const e = snapCurve(u, 0);
    value = {
      turn: value.turn + (target.turn - value.turn) * e,
      pitch: value.pitch + (target.pitch - value.pitch) * e,
    };
  }
  if (index < 0) return rest;
  return value;
};

/** Where the pupils point. An eyes-only key takes over from the head's look, then hands back. */
const eyesAt = (a: Actor, frame: number, resolve: LookResolver) => {
  const main = lookAt(a.looks, frame, resolve, true);
  const index = activeIndex(a.eyeLooks, frame);
  if (index < 0) return main;
  const key = a.eyeLooks[index];
  const previous = a.eyeLooks[index - 1]?.look ?? null;
  const from = previous === null ? main : resolve(previous);
  const to = key.look === null ? main : resolve(key.look);
  const e = clamp01((frame - key.f + 1) / key.snap);
  return { turn: from.turn + (to.turn - from.turn) * e, pitch: from.pitch + (to.pitch - from.pitch) * e };
};

const IDLE_BODY = 4;
const IDLE_HEAD = 3;
const IDLE_HANDS = 4;
const POSTURE = 6;

const bodyAt = (a: Actor, frame: number, live: (key: PoseKey) => Live) => {
  const chan = {} as Chan;
  for (const ch of CHANNELS) chan[ch] = channelAt(a.poses, ch, frame, live);
  const index = Math.max(0, activeIndex(a.poses, frame));
  const key = a.poses[index];
  const was = a.poses[Math.max(0, index - 1)];
  // Idle fades between poses too, so a walk or a freeze never jumps.
  const gain = was.idle + (key.idle - was.idle) * clamp01((frame - key.f) / key.snap);
  const role = ACT.roleScale[a.spec.role];
  const pace = paceFor(a.spec.role);
  // None of this reads `still`, so turning it on or off moves nobody.
  const size = STEP_PX * role * gain * ACT.residual;
  // Hands fidget more than the head and torso, tense or not.
  const handSize = STEP_PX * role * gain;

  // One timing for everything that moves the head, so its shifts have real rests between them.
  const [bx, by, bl, bs] = idleAt(`${a.keyName}-body`, IDLE_BODY, frame, pace);
  const [ht, hu, hp] = idleAt(`${a.keyName}-head`, IDLE_HEAD, frame, pace);
  const [ax, ay, cx, cy] = idleAt(`${a.keyName}-hand`, IDLE_HANDS, frame, IDLE_PACE);
  chan.rootX += bx * size * 0.42;
  chan.rootY += by * size * 0.25;
  chan.lean += bl * size * 0.0012;
  chan.sh += bs * size * 0.008;
  chan.headX += bx * size * 0.22;
  chan.headY += by * size * 0.34;
  chan.tilt += ht * size * 0.0034;
  chan.turn += hu * size * 0.009;
  chan.pitch += hp * size * 0.009;
  chan.lx += ax * handSize;
  chan.ly += ay * handSize;
  chan.rx += cx * handSize;
  chan.ry += cy * handSize;

  const [px, pl, ps, pt, pu, pp] = idleAt(`${a.keyName}-posture`, POSTURE, frame, POSTURE_PACE);
  const weight = role * gain;
  chan.rootX += px * ACT.posturePx * 0.6 * weight;
  chan.rootY += ps * 2 * weight;
  chan.lean += pl * ACT.postureLean * weight;
  chan.sh += ps * 0.12 * weight;
  chan.tilt += pt * ACT.postureTilt * weight;
  chan.turn += pu * ACT.postureTurn * weight;
  chan.pitch += pp * ACT.posturePitch * weight;
  return chan;
};

const stepped = <T,>(a: Actor, frame: number, live: (key: PoseKey) => Live, pick: (key: Live) => T): T => {
  const index = activeIndex(a.poses, frame);
  const key = a.poses[Math.max(0, index)];
  const previous = a.poses[Math.max(0, index - 1)];
  // Shapes swap part way through the move, not at the very start.
  return pick(live(frame - key.f >= key.snap * ACT.handSwapAt ? key : previous));
};

/** Tells each person's sweat drop when to run. */
const sweatAt = (key: string, frame: number) => {
  const cycle = 46;
  const n = Math.floor(frame / cycle);
  const p = frame - n * cycle;
  const delay = Math.floor(random(`${key}-sw${n}`) * 12);
  const run = 26;
  if (p < delay || p >= delay + run) return -1;
  return (p - delay) / run;
};

/** Everything about one person at one frame. */
export const perform = (a: Actor, at: number, resolve: LookResolver, stage: Stage = FLAT_STAGE): RigState => {
  const { spec } = a;
  const hard = spec.still === "hard";
  // A freeze on the track holds the body on its first frame. Faces, eyes and accents
  // stay on the real clock, so a reaction can land inside one and a hit never sticks.
  const frozen = a.freezes.find((z) => at >= z.f && at < z.to);
  const thawing = a.freezes.find((z) => at >= z.to && at < z.to + ACT.thawFrames);
  const thaw = thawing ? 1 - smooth((at - thawing.to + 1) / (ACT.thawFrames + 1)) : 0;
  const mixThaw = (live: number, held: number) => live + (held - live) * thaw;
  // A hard freeze steps the whole body on a coarse grid, so turning it on moves nobody.
  const onGrid = hard ? at - (((at % ACT.hardGrid) + ACT.hardGrid) % ACT.hardGrid) : at;
  const frame = frozen ? frozen.f : onGrid;

  const cache = new Map<PoseKey, Live>();
  const live = (key: PoseKey) => {
    let on = cache.get(key);
    if (!on) {
      on = goLive(key, stage);
      cache.set(key, on);
    }
    return on;
  };

  // The walk is laid over whatever the acts are doing with the body and arms. Bob, lean and sway come from the gait.
  const walkAt = (f: number) => (spec.walk ? walkPoseAt(spec.walk, f) : null);
  const poseAt = (f: number) => {
    const c = bodyAt(a, f, live);
    const w = walkAt(f);
    if (!w) return c;
    c.fl = w.feet[0].o;
    c.fr = w.feet[1].o;
    c.ul = w.feet[0].lift;
    c.ur = w.feet[1].lift;
    c.rootY += w.rootY;
    c.rootX += w.sway * Math.abs(stage.ground.cos);
    c.lean += w.lean * stage.ground.sin;
    return c;
  };
  const walkNow = walkAt(frame);
  const body = poseAt(frame);
  if (thawing) {
    const held = bodyAt(a, thawing.f, live);
    for (const ch of CHANNELS) body[ch] = mixThaw(body[ch], held[ch]);
  }
  const earlier = poseAt(frame - ACT.headLagFrames);
  const walking = walkNow !== null && walkNow.amt > 0;

  // The head trails the neck by a couple of frames. A walk's bob lands on the head whole.
  const neckNow = body.rootX + Math.sin(body.lean) * 340 + body.bow * 1.8;
  const neckThen = earlier.rootX + Math.sin(earlier.lean) * 340 + earlier.bow * 1.8;
  const headLagX = (neckThen - neckNow) * ACT.headDrag;
  const headLagY = walking ? 0 : (earlier.rootY - body.rootY) * ACT.headDrag;
  // Cloth and hair answer the body late, swing past and settle. A spring, run over the last frames so any frame still renders alone.
  const rise = (c: Chan) => c.rootY + c.headY - c.hop;
  const neckOf = (c: Chan) => c.rootX + Math.sin(c.lean) * 340 + c.bow * 1.8 + c.headX;
  let springX = 0;
  let springY = 0;
  let speedX = 0;
  let speedY = 0;
  for (let f = at - ACT.trailSpan; f <= at; f++) {
    const c = f === at ? body : poseAt(frozen && f >= frozen.f ? frozen.f : f);
    const nx = neckOf(c);
    const ny = rise(c);
    if (f === at - ACT.trailSpan) {
      springX = nx;
      springY = ny;
      continue;
    }
    const k = ACT.trailOmega * ACT.trailOmega;
    const d = 2 * ACT.trailDamp * ACT.trailOmega;
    speedX += k * (nx - springX) - d * speedX;
    springX += speedX;
    speedY += k * (ny - springY) - d * speedY;
    springY += speedY;
  }
  const trailX = springX - neckOf(body) + windAt(at, spec.seed * 3.1);
  const trailY = (springY - rise(body)) * 0.7;

  // Gaze: pupils jump first, the head follows.
  const lookNow = lookAt(a.looks, frame - 1, resolve, false);
  const lookHeld = thawing ? lookAt(a.looks, thawing.f - 1, resolve, false) : lookNow;
  const head = { turn: mixThaw(lookNow.turn, lookHeld.turn), pitch: mixThaw(lookNow.pitch, lookHeld.pitch) };
  const eyes = eyesAt(a, at, resolve);

  const nod = mixThaw(nodAt(a.nods, frame), thawing ? nodAt(a.nods, thawing.f) : 0);
  const nodPx = nod * ACT.nodSizeHD * ACT.hd;
  const bigNod = bigNodAt(a.bigNods, frame);
  const hitLift = hitLiftAt(a.hits, at);
  // A hit is taken by the chest as well as the head.
  const hitShrug = hitTableAt(a.hits, at, ACT.hitShoulder);
  const hitHips = hitTableAt(a.hits, at, ACT.hitHip);

  // Face: pick the current drawing, tween lids and brows for a frame or two.
  const moodIndex = Math.max(0, activeIndex(a.moods, at));
  const moodKey = a.moods[moodIndex];
  const now: FaceDef = MOODS[moodKey.mood];
  const was: FaceDef = MOODS[a.moods[Math.max(0, moodIndex - 1)].mood];
  const swap = clamp01((at - moodKey.f + 1) / ACT.faceSwapFrames);
  const mix = (x: number, y: number) => x + (y - x) * swap;

  const blink = blinkAt(a.blinks, frame);
  const only = blink === 0 ? undefined : a.oneEye.get(nearestBlink(a.blinks, frame) as number);
  const heldLid = heldLidAt(a.lids, at);
  const lidOf = (i: 0 | 1) => {
    const base = Math.max(heldLid, mix(was.lid[i], now.lid[i]));
    if (blink === 0 || (only !== undefined && only !== (i === 0 ? -1 : 1))) return base;
    return blink === 0.5 ? Math.max(base, 0.55) : 1;
  };
  const lowOf = (i: 0 | 1) => mix(was.low?.[i] ?? 0, now.low?.[i] ?? 0);

  // Small saccades keep the eyes alive while the head rests.
  let sacX = 0;
  let sacY = 0;
  if (!hard && !frozen) {
    const n = Math.floor(frame / 30);
    const at = n * 30 + Math.floor(random(`${a.keyName}-sac${n}`) * 18);
    const on = frame >= at && frame < at + Math.round(between(`${a.keyName}-sl${n}`, [6, 20]));
    if (on) {
      // Small jumps lean toward where the person is already looking.
      sacX = (random(`${a.keyName}-sx${n}`) * 2 - 1) * ACT.saccadeSize * 1.2 + Math.sign(eyes.turn) * ACT.saccadeSize * 0.6;
      sacY = (random(`${a.keyName}-sy${n}`) * 2 - 1) * ACT.saccadeSize;
    }
  }
  const tremble = now.tremble ? (random(`${a.keyName}-tr${Math.floor(frame / 2)}`) - 0.5) * 0.16 : 0;

  // Mouth: speech shapes only while actually speaking.
  let mouth: Mouth = now.mouth;
  const speaking = a.visemes.find((v) => frame >= v.f && frame < v.to);
  if (speaking) mouth = speaking.shape;
  else if (body.bite > 0.75) mouth = "mid";
  else if (body.bite > 0.25) mouth = "line";

  // The pose in charge, ignoring nods laid over it.
  let owner = Math.max(0, activeIndex(a.poses, frame));
  while (owner > 0 && a.poses[owner].carried) owner--;
  const ownerKey = a.poses[owner];
  const beat = ownerKey.name === "talk" || ownerKey.name === "explain" ? nodPx : 0;
  const propFrom = ownerKey.f + ownerKey.snap * ACT.handSwapAt;

  const sweat = now.sweat && !hard ? sweatAt(a.keyName, at) : -1;
  // Frightened people breathe faster and harder, even when they are holding still.
  const fearNow = FEARFUL.has(moodKey.mood) ? 1 : 0;
  const fearWas = FEARFUL.has(a.moods[Math.max(0, moodIndex - 1)].mood) ? 1 : 0;
  const fear = fearWas + (fearNow - fearWas) * smooth(clamp01((at - moodKey.f) / ACT.breathFearIn));
  const breath = (1 - fear) * Math.sin((at / ACT.breathFrames) * Math.PI * 2 + spec.seed) * ACT.breathPx + fear * Math.sin((at / ACT.breathFearFrames) * Math.PI * 2 + spec.seed) * ACT.breathFearPx;
  // The worst of it shows in the hands.
  const shakeNow = SHAKING.has(moodKey.mood) ? 1 : 0;
  const shakeWas = SHAKING.has(a.moods[Math.max(0, moodIndex - 1)].mood) ? 1 : 0;
  const shake = shakeWas + (shakeNow - shakeWas) * smooth(clamp01((at - moodKey.f) / 10));
  const tremX = shake * ACT.trembleHandPx * Math.sin(at * 1.05 + spec.seed * 2.3) * (0.7 + 0.3 * Math.sin(at * 0.23 + spec.seed));
  const tremY = shake * ACT.trembleHandPx * 0.7 * Math.sin(at * 1.31 + spec.seed * 1.4) * (0.7 + 0.3 * Math.sin(at * 0.19));
  const [headW, headH] = headScaleAt(a.hits, a.puffs, at);
  const [torsoW, torsoH] = torsoScaleAt(a.flinches, at);

  const handL = stepped(a, frame, live, (k) => k.handL);
  const handR = stepped(a, frame, live, (k) => k.handR);
  // Only a free hand swings. One carrying or pointing at something keeps doing that.
  const armsFree = (hand: Hand, swing: number) => (hand === "relax" || hand === "flat" || hand === "open" ? swing : swing * 0.12);

  // The head points where it was told, as far as the neck allows from the body.
  const yaw = stage.bodyYaw;
  const phi = capTurn(Math.max(yaw - ACT.neckLimit, Math.min(yaw + ACT.neckLimit, phiOf(body.turn + head.turn))));
  const facing = turnOf(phi);
  // The shoulders go a little with the head. Never far enough to change which arm is behind.
  const yawLimit = Math.asin(0.34);
  const yawShown = Math.abs(Math.sin(yaw)) <= 0.34 && Math.cos(yaw) > 0
    ? Math.max(-yawLimit, Math.min(yawLimit, yaw + Math.max(-ACT.yawFollowMax, Math.min(ACT.yawFollowMax, (phi - yaw) * ACT.yawFollow))))
    : yaw;

  // A hanging lamp follows the hand late and keeps rocking: a pendulum, run over the last frames so any frame renders alone.
  const lampHand = stepped(a, frame, live, (k) => k.propR) === "petromaks" ? ("rx" as const) : stepped(a, frame, live, (k) => k.propL) === "petromaks" ? ("lx" as const) : null;
  let lampSwing = 0;
  if (lampHand) {
    const handX = (c: Chan) => c.rootX + c[lampHand] + Math.sin(c.lean) * 200;
    let x = 0;
    let v = 0;
    for (let f = at - ACT.lampSpan; f <= at; f++) {
      const c = f === at ? body : poseAt(frozen && f >= frozen.f ? frozen.f : f);
      const nx = handX(c);
      if (f === at - ACT.lampSpan) {
        x = nx;
        continue;
      }
      v += ACT.lampOmega * ACT.lampOmega * (nx - x) - 2 * ACT.lampDamp * ACT.lampOmega * v;
      x += v;
    }
    const gait = walkNow ? walkNow.amt * Math.sin((at / 11) * Math.PI) * 0.14 : 0;
    lampSwing = Math.max(-0.42, Math.min(0.42, (handX(body) - x) * ACT.lampGain + windAt(at, spec.seed * 1.7) * ACT.lampWind + gait));
  }

  return {
    ...body,
    sh: body.sh + hitShrug,
    rootY: body.rootY + hitHips,
    lx: body.lx + tremX,
    rx: body.rx - tremX * 0.8,
    lampSwing,
    hoeDelta: body.hu > 0 ? body.ha - poseAt(frame - 1).ha : 0,
    phi,
    back: Math.max(0, Math.abs(facing) - 1),
    bodyYaw: yawShown,
    turn: Math.max(-1, Math.min(1, facing)),
    velL: [(body.lx - earlier.lx) / ACT.headLagFrames, (body.ly - earlier.ly) / ACT.headLagFrames],
    velR: [(body.rx - earlier.rx) / ACT.headLagFrames, (body.ry - earlier.ry) / ACT.headLagFrames],
    pitch: Math.max(-1, Math.min(1, body.pitch + head.pitch + nod * 0.22 + bigNod.v * ACT.bigNodPitch)),
    tilt: body.tilt + a.restTilt + tiltAt(a.tilts, frame) + head.turn * 0.05 + nod * ACT.nodTilt * ((Math.floor(frame / 16) & 1) === 0 ? 1 : -1) + bigNod.v * ACT.bigNodTilt * bigNod.sign,
    headY: body.headY + nodPx + bigNod.v * ACT.bigNodPx + hitLift,
    ry: body.ry + beat * 0.9 + tremY,
    ly: body.ly + (ownerKey.name === "explain" ? beat * 0.7 : 0) - tremY * 0.8,
    headLagX,
    headLagY,
    handL,
    handR,
    propL: stepped(a, frame, live, (k) => k.propL),
    propR: stepped(a, frame, live, (k) => k.propR),
    propPop: clamp01((frame - propFrom + 1) / 3),
    eyeL: now.eye,
    eyeR: now.eyeR ?? now.eye,
    lidL: lidOf(0),
    lidR: lidOf(1),
    lowL: lowOf(0),
    lowR: lowOf(1),
    slant: mix(was.slant ?? 0, now.slant ?? 0),
    browLa: mix(was.browA[0], now.browA[0]),
    browRa: mix(was.browA[1], now.browA[1]),
    browLy: mix(was.browY[0], now.browY[0]) - nod * 5 - bigNod.v * 4,
    browRy: mix(was.browY[1], now.browY[1]) - nod * 5 - bigNod.v * 4,
    brows: now.brows ?? true,
    pupilX: Math.max(-0.72, Math.min(0.72, Math.max(-1, Math.min(1, eyes.turn)) * 1.15 + (now.pupil?.[0] ?? 0) + sacX + tremble)),
    pupilY: Math.max(-1, Math.min(1, eyes.pitch * 1.15 + (now.pupil?.[1] ?? 0) + sacY - tremble)),
    pupilSize: mix(was.pupilSize ?? 1, now.pupilSize ?? 1),
    mouth,
    mouthX: mix(was.mouthX ?? 0, now.mouthX ?? 0),
    sweat,
    mark: now.mark ?? null,
    markP: Math.max(0, at - moodKey.f),
    fx: a.fxs
      .filter((e) => at >= e.f && at < e.f + FX_FRAMES[e.kind])
      .map((e) => {
        const flipped = stage.side(e.key.toward) * (e.key.away ? -1 : 1) < 0;
        const right = (e.key.leadHand ?? "r") === "r";
        return { kind: e.kind, p: at - e.f, side: right !== flipped ? (1 as const) : (-1 as const) };
      }),
    trailX,
    trailY,
    breath,
    headW,
    headH,
    torsoW,
    torsoH,
    swingL: walkNow ? armsFree(handL, walkNow.arms[0]) : 0,
    swingR: walkNow ? armsFree(handR, walkNow.arms[1]) : 0,
    stepL: walkNow ? walkNow.feet[0].swing : 0,
    stepR: walkNow ? walkNow.feet[1].swing : 0,
    walking: walkNow ? walkNow.amt : 0,
    groundSin: stage.ground.sin,
    groundCos: stage.ground.cos,
    lensDepth: stage.ground.depth,
    lensHeight: stage.ground.height,
    buzz: buzzAt(a.buzzes, at),
    phoneLit: phoneLitAt(a.buzzes, at),
  };
};

// ---------------------------------------------------------------------------
// Direction helpers
// ---------------------------------------------------------------------------

/** A quick string of expressions at a beat, each on its own drawing. */
export const burst = (t: number, moods: readonly Mood[], step: number | readonly number[] = 0.27): Act[] => {
  let at = t;
  return moods.map((mood, i) => {
    const act: Act = { t: at, mood, blink: i === 0 ? undefined : false };
    at += typeof step === "number" ? step : (step[i] ?? step[step.length - 1]);
    return act;
  });
};

/** Each feeling from mild to strong. Decide what the person truly feels, then choose here. */
export const FEELINGS = {
  friendly: ["calm", "warm", "happy"],
  joy: ["happy", "delight", "delight"],
  amused: ["smirk", "giggle", "belly_laugh"],
  peaceful: ["calm", "content", "content"],
  interest: ["attentive", "curious", "thinking"],
  shy: ["calm", "shy", "shy"],
  relief: ["calm", "relieved", "relieved"],
  unease: ["uneasy", "worried", "nervous"],
  fear: ["dread", "scared", "terror"],
  frozen: ["dread", "frozen", "frozen"],
  shock: ["startled", "shocked", "terror"],
  sadness: ["sad", "hurt", "crying"],
  anger: ["annoyed", "angry", "furious"],
  disgust: ["squint", "disgust", "disgust"],
  suspicion: ["side_eye", "suspicious", "doubt"],
  tired: ["tired", "tired", "sleepy"],
} as const satisfies Record<string, readonly [Mood, Mood, Mood]>;
export type Feeling = keyof typeof FEELINGS;

/**
 * A feeling that arrives: the face rises to its peak, holds about a second, then settles a
 * step lower until the next one. Strength 1 is mild, 3 is the strongest.
 */
export const feel = (t: number, feeling: Feeling, strength: 1 | 2 | 3 = 2): Act[] => {
  const faces: readonly Mood[] = FEELINGS[feeling];
  const peak = faces[strength - 1];
  if (strength === 1) return burst(t, [peak]);
  const before = faces[strength - 2];
  return burst(t, [before, peak, before], [0.2, 1.1]);
};

/** Eyes that flutter: shut, wide, shut, wide, every 3 frames for 12 frames, then the last mood holds. */
export const flutter = (t: number, shut: Mood = "shut", open: Mood = "shocked"): Act[] =>
  burst(t, [shut, open, shut, open, open], 3 / ACT.fps);

/**
 * Someone answering what just happened, `lag` frames after it landed. A startle is 1 to 3,
 * a look or a turn 4 to 9, a blink only 6 to 10. `cause` is the absolute frame of the
 * thing itself, so the answer can never start before it.
 */
export const react = (cause: number, act: Omit<Act, "t">, lag = 2): Act => ({ ...act, t: (cause + lag) / ACT.fps, cause });

/** A line spoken with a gesture. */
export const say = (t: number, until: number, text?: string, pose: PoseName = "talk"): Act => ({
  t,
  talkUntil: until,
  text,
  pose,
});

/**
 * A move that lands on a word. A long snap started on the word arrives 5 to 11 frames late,
 * so this starts it `snap` frames early. `word` is an absolute frame. A big hand sweep is
 * retimed by the engine: its length comes from how far the hand travels and its fastest
 * part falls on the word, so it can arrive a few frames after it.
 */
export const landOn = (word: number, act: Omit<Act, "t"> & { readonly snap: number }): Act => ({ ...act, t: (word - act.snap) / ACT.fps, land: word });
