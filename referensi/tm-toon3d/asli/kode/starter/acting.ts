import { Act, burst, landOn, react } from "../world/acting";
import type { V3 } from "../world/rich/set";
import type { Person } from "./cast";
import { F, W } from "./timing";

/**
 * NEW STORY: replace ACTS.
 *
 * Who does what, one global track per person on the film's clock, so a dissolve shows one
 * moment. Nobody is ever idle: on every narrated word somebody's silhouette changes above
 * the table line, and every look has a named target.
 *
 * Targets for `look` and `toward`: a person's id, a seat or mark of the set, a word
 * (front, left, right, up, down, in, out) or a world point.
 *
 * landOn(word, ...) starts a big move early so it arrives on the word. Small things, such
 * as a nod, a look or a mood, go on the word itself with { t: F(word) }.
 */

export const ACTS: Readonly<Record<Person, readonly Act[]>> = {
  ani: [
    // The street. She stands in the road, looks along it, then waves.
    { t: 0, pose: "neutral", mood: "calm", look: "far" },
    { t: F(W.jalan), look: "left", mood: "attentive" },
    { t: F(W.sepi), mood: "curious", look: "far", tilt: 3 },
    { t: F(W.dia), look: "lens", tilt: 0, mood: "attentive" },
    landOn(W.melambai, { pose: "wave_hi", mood: "warm", look: "lens", snap: 6, overshoot: 0.1 }),
    { t: F(W.kejauhan), nod: 0.5, mood: "happy" },

    // Day. She tells it, he listens.
    { t: F(W.siang - 5), pose: "talk", mood: "warm", look: "budi" },
    { t: F(W.itu), nod: 0.4 },
    { t: F(W.jendela - 4), eyes: "window" },
    landOn(W.jendela, { pose: "point", toward: "window", look: "window", snap: 5, overshoot: 0.09, mood: "delight" }),
    { t: F(W.terbuka), look: "budi", eyes: null, tilt: 3, mood: "happy" },
    landOn(W.lebar, { pose: "explain", snap: 6, overshoot: 0.1, hit: 1.1, mood: "delight" }),
    // The breeze: she leans back into it with her eyes shut.
    { t: F(W.angin - 2), look: "window" },
    landOn(W.masuk, { pose: "lean_back", mood: "content", snap: 8 }),
    { t: F(W.mereka), look: "budi", pose: "table_lean", mood: "giggle" },
    { t: F(W.tertawa), pose: "laugh", mood: "belly_laugh", hit: 1 },
    landOn(W.lepas, { pose: "explain", snap: 5, overshoot: 0.1, puff: true }),
    // The biggest laugh of the film: the whole body drops and springs up, feet planted.
    { t: F(W.lepas - 3), pose: "dip" },

    // Night. It lands on both of them at once.
    { t: F(W.malam), pose: "freeze", mood: "uneasy", look: "front", freeze: 12 },
    { t: F(W.ruangan), pose: "look_around", look: "left", mood: "worried" },
    { t: F(W.ini), look: "up", tilt: -4, mood: "dread" },
    landOn(W.gelap, { pose: "clasp", mood: "scared", look: "budi", snap: 5, hit: 1.2 }),
    landOn(W.total, { pose: "cover_mouth", mood: "frozen", look: "front", snap: 5 }),

    // The torch.
    { t: F(W.hanya), look: "budi", mood: "nervous", pose: "clasp" },
    { t: F(W.senter), eyes: "budi", tilt: 4 },
    { t: F(W.yang), mood: "uneasy", nod: 0.2 },
    // She answers the torch coming on, a frame after the word, so the light gets there first.
    react(W.menyala, { pose: "recoil", mood: "startled", look: "budi", snap: 3, overshoot: 0.1, flinch: true }, 1),
    // Her body holds the pose, so her face does the acting.
    ...burst(F(W.menyala + 9), ["shocked", "scared", "uneasy"], [6 / 30, 6 / 30]),
    { t: F(W.menyala + 26), pose: "cover_mouth", mood: "relieved", look: "budi" },
  ],
  budi: [
    { t: 0, pose: "table", mood: "attentive", look: "ani" },
    { t: F(W.siang + 4), nod: 0.5 },
    { t: F(W.jendela + 2), look: "window", pose: "table_lean" },
    { t: F(W.terbuka), nod: 0.9 },
    { t: F(W.lebar), look: "ani", mood: "curious", pose: "chin" },
    // One long, slow change of position: a body sweep.
    { t: F(W.angin + 4), look: "window", pose: "lean_in", snap: 16 },
    { t: F(W.masuk), nod: 0.5, tilt: -3, mood: "content" },
    { t: F(W.mereka + 3), look: "ani", pose: "table" },
    { t: F(W.tertawa + 2), pose: "laugh", mood: "giggle", hit: 1.2 },
    // Only one big move at a time: she has the word, he answers it a beat later.
    landOn(W.lepas + 14, { pose: "hands_head", snap: 6, mood: "belly_laugh" }),

    { t: F(W.malam + 3), pose: "clasp", mood: "confused", look: "ani", freeze: 10 },
    { t: F(W.ruangan), look: "front", mood: "uneasy" },
    { t: F(W.ruangan + 8), pose: "look_around", look: "right" },
    { t: F(W.ini), eyes: "ani" },
    landOn(W.gelap, { pose: "phone", look: "down", eyes: null, snap: 6 }),
    { t: F(W.total), mood: "worried", tilt: 3 },

    { t: F(W.hanya), mood: "thinking", look: "down", nod: 0.2 },
    { t: F(W.satu), pose: "tap" },
    landOn(W.senter, { pose: "text_up", look: "ani", toward: "ani", snap: 7 }),
    { t: F(W.yang), mood: "smirk" },
    { t: F(W.menyala - 4), pose: "send" },
    { t: F(W.menyala), hit: 0.9 },
    { t: F(W.menyala + 20), pose: "laugh", mood: "giggle", keepProp: true },
  ],
};

/** Which way a seated card faces from this camera. */
export const flipFor = (seat: V3, camPos: V3): boolean => {
  const yaw = Math.atan2(camPos[0] - seat[0], camPos[2] - seat[2]);
  return -seat[0] * Math.cos(yaw) < 0;
};
