import { KITCHEN } from "../sets/kitchen";
import { SHOP } from "../sets/shop";
import { STREET } from "../sets/street";
import { ACTS } from "./acting";
import { CAST } from "./cast";
import { SHOTS } from "./shots";
import { BEATS, TOTAL_FRAMES } from "./timing";

/**
 * NEW STORY: list the story's sets here, under the names its shots use. A set is reused
 * by adding to it, as here: a torch that shows only while the rig says it is lit. It rides
 * the rig's pointAt, so `at` is not used.
 *
 * This is the data bundle read by scripts/check-shots.mjs. It runs in Node, so nothing
 * imported from here may touch React components or template/theme.ts.
 */
export const SETS = {
  kitchen: { ...KITCHEN, practicals: [...KITCHEN.practicals, { id: "phone", kind: "torch", at: [0, 0, 0], onColor: "#E8F0FF" } as const] },
  /** No shot uses this one. It is here so RigTest can try rigs on it. */
  shop: SHOP,
  street: STREET,
  /** The same street with the sun at the far end of the road, for a low sun in RigTest. */
  streetLowSun: { ...STREET, skyFrom: [-0.2, 0, -0.98] as const },
};

export const STORY = {
  id: "starter",
  cast: CAST,
  sets: SETS,
  shots: SHOTS,
  acts: ACTS,
  timing: { TOTAL_FRAMES, BEATS },
};
