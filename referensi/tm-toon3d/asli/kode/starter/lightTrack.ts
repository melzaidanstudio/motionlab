import { LightState, RigKey, rigAt } from "../world/rich/light";
import { PRESET } from "../world/rich/rigs";
import type { V3 } from "../world/rich/set";
import { handWorld } from "./people";
import { NIGHT_FROM, StoryShot } from "./shots";
import { W } from "./timing";

/**
 * NEW STORY: replace RIGS, RIG_KEYS and torchAt.
 *
 * One named rig per story beat, chosen by what is really lighting that place. A dark
 * place is dark and a bright place is bright: there is no brightness to aim for. Start
 * from a PRESET in world/rich/rigs.ts and change only what this place needs.
 *
 * Everything here is a pure function of the frame number.
 */

/** Who holds the torch, and what it points at. The light itself rides that hand, through handWorld below. */
const TORCH_HOLDER = "budi";
const TORCH_AIM: V3 = [-1.14, 1.2, -1.5];

export const RIGS = {
  /** Outdoors in the sun: real ground, a real sky, the sun's own shadows. */
  STREET_DAY: PRESET.EXTERIOR_DAY,
  /** Full day, the sun through the open window. Nothing burning. */
  DAY_WINDOW: PRESET.DAY_WINDOWS,
  /** The same room at night: a little moon at the window, and one torch once it comes on. */
  DARK_TORCH: {
    ...PRESET.PHONE_TORCH,
    aim: TORCH_AIM,
    sky: 1.4,
    skyCard: 0.22,
    figSky: 0.16,
    figAmbient: 0.34,
    hemi: 1.1,
  },
} as const satisfies Record<string, LightState>;

type RigName = keyof typeof RIGS;

/** Which rig is on from which frame. Put a key on the first frame of the shot that changes beat. */
const RIG_KEYS: readonly RigKey<RigName>[] = [
  { f: 0, rig: "STREET_DAY", blend: 0 },
  { f: W.siang - 13, rig: "DAY_WINDOW", blend: 0 },
  { f: NIGHT_FROM, rig: "DARK_TORCH", blend: 0 },
];

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const sineEase = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));

/** The torch comes on with the word, on a 0.4 s S-curve so it never pops. 0 off, 1 full. */
const torchAt = (frame: number) => sineEase((frame - (W.menyala - 4)) / 12);

/**
 * The light of one shot on a frame. Under a dissolve each layer keeps the light of its own
 * frames, so a rig change on a dissolve is one picture fading into another. A rig change
 * inside a shot works too: give the key a `blend` of 12 to 15 frames.
 */
export const lightAt = (frame: number, shot: StoryShot): LightState => {
  const own = Math.min(Math.max(frame, shot.s + shot.D), shot.lastOwn);
  const rig = rigAt(own, RIG_KEYS, RIGS);
  const on = torchAt(frame);
  // Only while it is lit: a point source that moves makes the set re-bake its shadows.
  const hand = on > 0 && rig.lit.phone ? handWorld(TORCH_HOLDER, shot, frame) : null;
  return { ...rig, pointAt: hand ?? rig.pointAt, power: rig.power * on };
};
