import { CastEntry, HABIT } from "../world/acting";

/**
 * NEW STORY: replace this table. Each key is a person's id, and it is the name used in
 * shot blocking, acting tracks and `look` targets. A person's whole appearance is here.
 *
 * Costume colours stay under about 0.6 saturation, or a bright shirt clips beside a lamp.
 * hairStyle: side_part, spikes, bun, long_centre, pigtails, crop, peci, peci_putih.
 * outfit: dress_dots, button_wrap, pocket, plain, stripes.
 * Optional: eye, browTop, eyeGlint, habits, glances.
 */
export const CAST = {
  ani: { top: "#7A9E7E", low: "#3C4C6C", skin: "#B97A4B", hair: "#1E1420", hairStyle: "bun", outfit: "plain", habits: HABIT.attentive },
  budi: { top: "#C9A25C", low: "#2E3A5E", skin: "#A96C41", hair: "#1E1420", hairStyle: "side_part", outfit: "pocket", habits: HABIT.steady },
} satisfies Record<string, CastEntry>;

export type Person = keyof typeof CAST;
