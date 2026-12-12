/**
 * What the drawn figures still need from the painted-light model.
 *
 * The room's real light lives in rich/light.ts. A figure only reads this rig for its ink,
 * its fallback uniforms and, through its pools, which side of the canvas its cel shade
 * falls on. So there is one rig here and one helper to add the frame's key source.
 */

export type V3 = [number, number, number];

export const LIGHT_TUNING = {
  /** Fallback for the painted shadow uniforms when nothing supplies a source. */
  lampShadowPos: [0, 1.36, 0] as V3,
  /** Painted lamp shadows. See shadowField.ts. */
  shadow: {
    /** Lamp size in world units. Bigger is softer. */
    radius: 0.2,
    /** Density holds to the first distance from the caster and is gone by the second. */
    fade: [0.5, 5.6] as readonly [number, number],
    /** Darkest a person's shadow gets, as a share of the lamp taken away. */
    person: 0.96,
    prop: 0.6,
    bowl: 0.6,
    /** Table: a soft skirt on the floor, not a blackout. */
    table: { density: 0.5, lift: 1.9, soft: 0.5 },
  },
  /** How far past a pool's reach a painted wall still holds its hue, and how fast that goes with height. */
  wallWashReach: 1.3,
  wallWashSquash: 1.45,
  /** Light on billboards. See rich/RichFigure.tsx. */
  figure: {
    /** Head centre and radius as shares of figure height. */
    headAt: 0.6875,
    headRadius: 0.144,
    /** Rim strength on the body, against the head. */
    rimBody: 0.22,
  },
  /** PCF samples per shadow lookup. three uses 5, which speckles at big radii. */
  shadowTaps: 14,
};

export type LightPool = {
  readonly id: string;
  readonly pos: V3;
  /** What a white surface turns into inside the pool. */
  readonly color: string;
  /** Multiplies color. Above 1 lets pale surfaces clip softly. */
  readonly gain?: number;
  /** World-unit radius held at full colour. */
  readonly hold: number;
  /** World-unit radius where the pool is gone. */
  readonly reach: number;
  /** 0 to 1. Normal-blend strength, so the base hue falls away toward the source. */
  readonly strength: number;
  /** Extra brightness right next to a flame, r in world units: core / (1 + (r/coreRadius)^2). */
  readonly core?: number;
  readonly coreRadius?: number;
  /** Above 1 flattens the pool vertically, so it lies along the floor. */
  readonly squash?: number;
  /** 0 ignores surface direction, 1 is half-lambert shading. */
  readonly form?: number;
  /** 0 to 1. Paints the light colour over the surface's own hue. */
  readonly wash?: number;
};

export type LightRig = {
  readonly name: string;
  /** Directional key. Added on top of ambient and shaped by a smooth ramp, never steps. */
  readonly key: {
    readonly color: string;
    readonly power: number;
    readonly dir: V3;
  };
  /** Ambient gradient from the floor to the top of the set. */
  readonly ambient: {
    readonly low: string;
    readonly high: string;
    readonly lowY: number;
    readonly highY: number;
  };
  /**
   * sRGB multiplier inside a cast shadow, chosen per scene. Warm key: blue goes
   * up. Coloured room: multiply and keep the hue.
   */
  readonly shadow: V3;
  /** Darkest colour in the scene. Blacks lift to this, and every line is built from it. */
  readonly ink: string;
  /** How far prop outlines go from the surface colour toward ink. */
  readonly lineMix: number;
  readonly character: {
    /** Multiplies the drawing. Heads take the scene's light hue. */
    readonly tint: string;
    /** Value for Character's light prop right beside the source. */
    readonly light: number;
    /** Value for Character's light prop far from every source. */
    readonly floor: number;
    /** Gradient across the head: what reference skin turns into on the lit and the far side. */
    readonly headLit: string;
    readonly headShade: string;
    /** Linear multipliers. Head and clothing are valued apart so the face stays the brightest thing. */
    readonly headValue: number;
    readonly clothValue: number;
    readonly rim: string;
    /** 0 means no rim in this scene. */
    readonly rimStrength: number;
    /** Clothing takes far less tint than heads. */
    readonly clothTint: number;
  };
  readonly glow: {
    readonly color: string;
    /** Bloom on emissive sources. Dark scenes only, 0 turns it off. */
    readonly bloom: number;
    /** Light shaft strength. 0 turns shafts off in this rig. */
    readonly shaft: number;
    /** Wall glow behind a subject. */
    readonly wall: number;
    /** The moon's window shape on the back wall, 0 to 1. */
    readonly moon?: number;
  };
  /** Vertical sky gradient: top, middle, horizon. At least two hues, never flat. */
  readonly sky: readonly [string, string, string];
  readonly fog: { readonly color: string; readonly near: number; readonly far: number };
  readonly vignette: { readonly color: string; readonly strength: number };
  /** CSS filter for the whole scene layer, replacing one fixed grade. */
  readonly grade: string;
  readonly pools: readonly LightPool[];
};

const parse = (hex: string): V3 => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

const toHex = (c: V3) =>
  `#${c
    .map((v) =>
      Math.max(0, Math.min(255, Math.round(v)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

/** A plain sRGB lerp: this is what passes through mauve between blue and amber. */
export const mixHex = (a: string, b: string, t: number) => {
  const x = parse(a);
  const y = parse(b);
  return toHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
};

/**
 * The rig Character.tsx reads. The light on a figure comes from RichFigure's shader, so
 * nothing here is painted: its own window band stays off and it has no pools of its own.
 */
export const FIGURE_RIG: LightRig = {
  name: "figure",
  key: { color: "#2A2C78", power: 0.3, dir: [-0.7, 0.55, 0.3] },
  ambient: { low: "#2C2F86", high: "#100F42", lowY: 0.1, highY: 3.4 },
  shadow: [0.55, 0.52, 0.82],
  ink: "#221833",
  lineMix: 0.86,
  character: {
    tint: "#B3AEFF",
    light: 0.8,
    floor: 0.6,
    headLit: "#DDCAFF",
    headShade: "#6E5CB0",
    headValue: 0.68,
    clothValue: 0.44,
    rim: "#FFAE6A",
    rimStrength: 0.5,
    clothTint: 0.5,
  },
  glow: { color: "#FF9F52", bloom: 0.6, shaft: 0, wall: 0 },
  sky: ["#07061C", "#0B0A2C", "#100E3C"],
  fog: { color: "#0B0A2E", near: 8, far: 22 },
  vignette: { color: "#0B0722", strength: 0.08 },
  grade: "saturate(1.1) brightness(1.1)",
  pools: [],
};

/**
 * The frame's key source as a pool, for RigProvider's `pools`. A figure only uses it to
 * decide which side of the canvas its cel shade falls on. Give it the point light's
 * position, or the subject plus six units along the sky direction.
 */
export const keyPool = (pos: V3): LightPool => ({ id: "key", pos, color: "#FFFFFF", hold: 0.3, reach: 7, strength: 0.84 });
