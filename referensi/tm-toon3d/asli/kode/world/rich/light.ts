import { noise2D } from "@remotion/noise";
import type { V3 } from "./set";

export { glslNum } from "./set";

/**
 * Everything about the light that can change from one frame to the next. Numbers, hex
 * colours and number triples only, so any two states can always be mixed.
 *
 * A rig is one of these. A dark place is dark and a bright place is bright: there is no
 * target brightness for a video, and nothing in the render chain assumes night.
 */
export type LightState = {
  /** 0 out, 1 full. Multiplies the point light, its share of the fill, its air light and every practical. */
  readonly power: number;
  /** Extra scale on a flame sprite. */
  readonly emitterSize: number;
  /** How far the point source wanders, in world units, so the shadows are never quite still. */
  readonly wander: number;
  /** Where the point source is. */
  readonly pointAt: V3;
  readonly pointColor: string;
  /** Point light intensity at power 1. */
  readonly point: number;
  readonly pointDecay: number;
  readonly pointReach: number;
  /** 0 for an all-round source, else the half angle in radians of a cone. Use with keyType "cone". */
  readonly cone: number;
  /** What a cone points at. */
  readonly aim: V3;
  /** How much each practical glows, by id. Multiplied by power. Missing means dark. */
  readonly lit: Readonly<Record<string, number>>;
  /** The fill behind what the lens looks at. */
  readonly fill: number;
  readonly fillColor: string;
  /** 1 the fill dies with power, 0 it stays. */
  readonly fillKeyed: number;
  readonly hemi: number;
  readonly hemiSky: string;
  readonly hemiGround: string;
  /** Sun or moon intensity. It passes only through the openings. Also scales airSky when it is under 2, so no sky means no shaft in the air. */
  readonly sky: number;
  /** Radians above the horizon. Its heading is the set's skyFrom. */
  readonly skyElev: number;
  readonly skyColor: string;
  /** How bright the world outside the window is. 1.2 to 2 keeps a painted day sky in colour, 2.6 and up burns it to white. */
  readonly skyCard: number;
  readonly skyCardTint: string;
  /** 0 the grey card (paint.sky), which the rig tints. 1 the painted sky (the set's paintDaySky, else a blue day with trees). */
  readonly skyDay: number;
  /** Daylight filling the room from above and from the sky's side, with no shadow. Tops and window-facing sides take it, so a box shows three different faces. */
  readonly skyFill: number;
  /** Outdoors: the sky overhead and halfway down. The horizon is hazeColor, so far things melt into it. */
  readonly skyZenith: string;
  readonly skyMid: string;
  /** Outdoors: the glow around the sun or the moon. 0 for none. */
  readonly sunGlow: number;
  /** Outdoors: 0 a clear sky, 1 the painted clouds at full strength. */
  readonly cloud: number;
  readonly cloudColor: string;
  readonly cloudShade: string;
  /** Outdoors: 0 no stars. */
  readonly stars: number;
  /** Multiplies the table cloth, which sits right under a lamp. */
  readonly clothTone: number;
  /** Form: what share of the light the side of a box keeps, so its top reads as the light plane. */
  readonly formSide: number;
  /** Form: the same for undersides. */
  readonly formUnder: number;
  /** Form: how much of what a top plane takes from the point source a side still gets, so a side by a lamp is never plain black. */
  readonly formLift: number;
  /** Form: how much of the top plane's light shows on the lip just under a side's upper edge. 0 for none. */
  readonly formGlint: number;
  /** 0 to 1, how far surfaces go toward their own value under a coloured light. Brown wood stays black under a blue moon at 0. */
  readonly setMono: number;
  readonly figPoint: number;
  readonly figSky: number;
  readonly figAmbient: number;
  readonly figAmbientColor: string;
  /** 0 costumes keep their colours, 1 toward luma times the ambient hue. */
  readonly figCostume: number;
  /** Cloth on the side away from the light is multiplied toward this. */
  readonly figShadeTint: V3;
  readonly skinPointNear: V3;
  readonly skinPointFar: V3;
  readonly skinSkyNear: V3;
  readonly skinSkyFar: V3;
  readonly rimPoint: V3;
  readonly airSky: number;
  readonly airPoint: number;
  readonly hazeColor: string;
  readonly hazeMix: number;
  readonly toe: number;
  readonly gain: number;
  readonly sat: number;
  readonly vignette: number;
  readonly bloomThreshold: number;
  readonly inkTint: string;
  /** Contact darkening multiplies toward this. */
  readonly contactTint: V3;
  /** 0 to 1, smoke thread from a wick. */
  readonly smoke: number;
  /** 0 to 1, red wick after a flame. */
  readonly ember: number;
  /** Scale on steam opacity, 1 normal. */
  readonly steam: number;
  /** Figure lines land on this colour on screen, after the grade. A dark plum; a blue night wants a dark navy. */
  readonly figInk: string;
};

/** Three.js layer for the figures' silhouette cards, seen only by the key light's shadow pass. */
export const SHADOW_CARD_LAYER = 2 as const;

const mixNum = (a: number, b: number, t: number) => a + (b - a) * t;

const hexBytes = (hex: string): readonly [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const mixHex = (a: string, b: string, t: number): string => {
  if (a === b) return a;
  const ca = hexBytes(a);
  const cb = hexBytes(b);
  const n = (Math.round(mixNum(ca[0], cb[0], t)) << 16) | (Math.round(mixNum(ca[1], cb[1], t)) << 8) | Math.round(mixNum(ca[2], cb[2], t));
  return `#${n.toString(16).padStart(6, "0").toUpperCase()}`;
};

const mixV3 = (a: V3, b: V3, t: number): V3 => [mixNum(a[0], b[0], t), mixNum(a[1], b[1], t), mixNum(a[2], b[2], t)];

const mixLit = (a: LightState["lit"], b: LightState["lit"], t: number) => {
  const out: Record<string, number> = {};
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) out[id] = mixNum(a[id] ?? 0, b[id] ?? 0, t);
  return out;
};

/** Numbers lerp, hex colours lerp, triples lerp, practicals lerp by id. */
export const mixLight = (a: LightState, b: LightState, t: number): LightState => ({
  power: mixNum(a.power, b.power, t),
  emitterSize: mixNum(a.emitterSize, b.emitterSize, t),
  wander: mixNum(a.wander, b.wander, t),
  pointAt: mixV3(a.pointAt, b.pointAt, t),
  pointColor: mixHex(a.pointColor, b.pointColor, t),
  point: mixNum(a.point, b.point, t),
  pointDecay: mixNum(a.pointDecay, b.pointDecay, t),
  pointReach: mixNum(a.pointReach, b.pointReach, t),
  cone: mixNum(a.cone, b.cone, t),
  aim: mixV3(a.aim, b.aim, t),
  lit: mixLit(a.lit, b.lit, t),
  fill: mixNum(a.fill, b.fill, t),
  fillColor: mixHex(a.fillColor, b.fillColor, t),
  fillKeyed: mixNum(a.fillKeyed, b.fillKeyed, t),
  hemi: mixNum(a.hemi, b.hemi, t),
  hemiSky: mixHex(a.hemiSky, b.hemiSky, t),
  hemiGround: mixHex(a.hemiGround, b.hemiGround, t),
  sky: mixNum(a.sky, b.sky, t),
  skyElev: mixNum(a.skyElev, b.skyElev, t),
  skyColor: mixHex(a.skyColor, b.skyColor, t),
  skyCard: mixNum(a.skyCard, b.skyCard, t),
  skyCardTint: mixHex(a.skyCardTint, b.skyCardTint, t),
  skyDay: mixNum(a.skyDay, b.skyDay, t),
  skyFill: mixNum(a.skyFill, b.skyFill, t),
  skyZenith: mixHex(a.skyZenith, b.skyZenith, t),
  skyMid: mixHex(a.skyMid, b.skyMid, t),
  sunGlow: mixNum(a.sunGlow, b.sunGlow, t),
  cloud: mixNum(a.cloud, b.cloud, t),
  cloudColor: mixHex(a.cloudColor, b.cloudColor, t),
  cloudShade: mixHex(a.cloudShade, b.cloudShade, t),
  stars: mixNum(a.stars, b.stars, t),
  clothTone: mixNum(a.clothTone, b.clothTone, t),
  formSide: mixNum(a.formSide, b.formSide, t),
  formUnder: mixNum(a.formUnder, b.formUnder, t),
  formLift: mixNum(a.formLift, b.formLift, t),
  formGlint: mixNum(a.formGlint, b.formGlint, t),
  setMono: mixNum(a.setMono, b.setMono, t),
  figPoint: mixNum(a.figPoint, b.figPoint, t),
  figSky: mixNum(a.figSky, b.figSky, t),
  figAmbient: mixNum(a.figAmbient, b.figAmbient, t),
  figAmbientColor: mixHex(a.figAmbientColor, b.figAmbientColor, t),
  figCostume: mixNum(a.figCostume, b.figCostume, t),
  figShadeTint: mixV3(a.figShadeTint, b.figShadeTint, t),
  skinPointNear: mixV3(a.skinPointNear, b.skinPointNear, t),
  skinPointFar: mixV3(a.skinPointFar, b.skinPointFar, t),
  skinSkyNear: mixV3(a.skinSkyNear, b.skinSkyNear, t),
  skinSkyFar: mixV3(a.skinSkyFar, b.skinSkyFar, t),
  rimPoint: mixV3(a.rimPoint, b.rimPoint, t),
  airSky: mixNum(a.airSky, b.airSky, t),
  airPoint: mixNum(a.airPoint, b.airPoint, t),
  hazeColor: mixHex(a.hazeColor, b.hazeColor, t),
  hazeMix: mixNum(a.hazeMix, b.hazeMix, t),
  toe: mixNum(a.toe, b.toe, t),
  gain: mixNum(a.gain, b.gain, t),
  sat: mixNum(a.sat, b.sat, t),
  vignette: mixNum(a.vignette, b.vignette, t),
  bloomThreshold: mixNum(a.bloomThreshold, b.bloomThreshold, t),
  inkTint: mixHex(a.inkTint, b.inkTint, t),
  contactTint: mixV3(a.contactTint, b.contactTint, t),
  smoke: mixNum(a.smoke, b.smoke, t),
  ember: mixNum(a.ember, b.ember, t),
  steam: mixNum(a.steam, b.steam, t),
  figInk: mixHex(a.figInk, b.figInk, t),
});

export type RigKey<K extends string = string> = { readonly f: number; readonly rig: K; readonly blend: number };

const sineInOut = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(Math.max(t, 0), 1));

/**
 * The light at a frame, from keys sorted by f. Each key blends from the state before it,
 * sine in-out over `blend` frames. Before the first key the first rig holds. Pure: the
 * same frame gives the same light, in any order.
 */
export const rigAt = <K extends string>(frame: number, keys: readonly RigKey<K>[], rigs: Readonly<Record<K, LightState>>): LightState => {
  if (keys.length === 0) throw new Error("rigAt needs at least one key");
  let state = rigs[keys[0].rig];
  for (let i = 1; i < keys.length; i++) {
    const key = keys[i];
    if (frame < key.f) break;
    const t = key.blend <= 0 ? 1 : (frame - key.f) / key.blend;
    state = mixLight(state, rigs[key.rig], sineInOut(t));
  }
  return state;
};

/** One stutter of a failing light: first frame, length in frames (5 to 7), and how much of the light it takes at its middle, 0 to 1. */
export type FlickerDip = readonly [at: number, length: number, depth: number];

/**
 * How much of a flickering source is lit on a frame, 0 to 1: a faint hum, and eased dips on
 * the words that want them. A pure function of the frame. Multiply the rig's power by it.
 * This is the one light change allowed to be faster than a dissolve or an S-curve, so keep
 * it inside the limits in references/light-rigs.md and run scripts/check-flicker.mjs.
 */
export const flickerAt = (frame: number, dips: readonly FlickerDip[], hum = 0.05, seed = "flicker") => {
  const steady = 1 - hum + hum * noise2D(seed, frame * 0.18, 0);
  const lost = dips.reduce((sum, [at, length, depth]) => {
    const u = (frame - at) / length;
    return u <= 0 || u >= 1 ? sum : sum + depth * Math.sin(Math.PI * u) ** 2;
  }, 0);
  return steady * Math.max(0, 1 - lost);
};

/** Per-shot multipliers for a shot the rig cannot quite reach. Anything bigger is a new rig. */
export type LightTrim = Partial<Record<"point" | "fill" | "figPoint" | "hemi" | "airPoint" | "clothTone" | "bloomThreshold" | "gain" | "sky", number>>;

export const trimLight = (s: LightState, t: LightTrim = {}): LightState => ({
  ...s,
  point: s.point * (t.point ?? 1),
  fill: s.fill * (t.fill ?? 1),
  figPoint: s.figPoint * (t.figPoint ?? 1),
  hemi: s.hemi * (t.hemi ?? 1),
  airPoint: s.airPoint * (t.airPoint ?? 1),
  clothTone: s.clothTone * (t.clothTone ?? 1),
  bloomThreshold: s.bloomThreshold * (t.bloomThreshold ?? 1),
  gain: s.gain * (t.gain ?? 1),
  sky: s.sky * (t.sky ?? 1),
});

/** Which light should carry the figures' shadow cards at the start of a shot. */
export const strongerKey = (s: LightState): "point" | "sky" => (s.point * s.power >= s.sky ? "point" : "sky");

/** sRGB to linear, for one channel in 0 to 1. */
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));


/** Undoes the grade's shoulder times gain and then its toe, for one channel. */
const beforeGrade = (y0: number, toe: number, gain: number) => {
  const y = Math.max(y0, 0) / gain;
  const shoulder = 1 - 0.58 * y;
  const x = (-shoulder + Math.sqrt(shoulder * shoulder + 0.72 * y)) / 0.36;
  return (x + Math.sqrt(x * x + 4 * x * toe)) / 2;
};

/**
 * The scene-linear ink that lands near the given output colour (the rig's figInk) after
 * this grade. The grade runs toe, then shoulder times gain, then saturation, then sRGB: this
 * walks it backwards. The vignette, haze and bloom are not undone, so read the result as a start.
 */
export const inkForGrade = (toe: number, gain: number, sat = 1.14, hex = "#261020"): readonly [number, number, number] => {
  const [r, g, b] = hexBytes(hex).map((v) => toLinear(v / 255));
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const channel = (out: number) => beforeGrade(luma + (out - luma) / sat, toe, gain);
  return [channel(r), channel(g), channel(b)];
};

/**
 * The scene-linear value a saturated channel can reach and still land at `out` in linear
 * output after this grade, so a bright shirt keeps a visible value change instead of clipping.
 */
export const ceilForGrade = (toe: number, gain: number, sat: number, out = 0.8) => beforeGrade(out / sat, toe, gain);
