import { interpolate } from "remotion";
import { NIGHT_FROM } from "./shots";
import { FADE_FROM, TOTAL_FRAMES, W } from "./timing";

/**
 * NEW STORY: replace BEDS and SFX, and set HAS_SOUND to true.
 *
 * The starter is silent. The files named here come from `node scripts/make-audio.mjs`,
 * which writes them into public/audio with no key and no cost. Run it once, then set
 * HAS_SOUND to true. A named file that is missing stops the render.
 */
export const HAS_SOUND = false;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Beds that run under the whole film. Volume is a function of the frame. */
export const BEDS: readonly { readonly file: string; readonly volume: (frame: number) => number }[] = [
  {
    file: "drone",
    volume: (frame) => interpolate(frame, [NIGHT_FROM, W.malam, FADE_FROM, TOTAL_FRAMES], [0, 0.16, 0.16, 0], clamp),
  },
];

/** One-shot sounds, at absolute frames. */
export const SFX: readonly { readonly at: number; readonly file: string; readonly volume: number }[] = [
  { at: NIGHT_FROM, file: "whoosh", volume: 0.28 },
  { at: W.gelap, file: "hit", volume: 0.3 },
  { at: W.menyala, file: "hit", volume: 0.45 },
];
