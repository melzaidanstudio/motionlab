import type { Kit, RichMat } from "./kit";
import type { RichOpts } from "./material";

/**
 * A set is data: its room, its holes in the walls, its seats and marks, its practical
 * lamps and one `build` function that places parts. The same set serves any rig, so a
 * room can be sunny in one beat and pitch dark in the next.
 *
 * Three things need the shape of the openings: the shadow map (walls, bars and curtains),
 * the light in the air, and the bands painted across the figures. The last two use the
 * GLSL written here from the same numbers as the geometry, so all three always line up.
 */

export type V3 = readonly [number, number, number];

export type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export type Wall = "left" | "right" | "back" | "front";

export type Opening = {
  readonly wall: Wall;
  readonly y0: number;
  readonly y1: number;
  /** From and to along the wall: z on left and right, x on back and front. */
  readonly a0: number;
  readonly a1: number;
  /** Iron bars on the room side, fractions of the width. */
  readonly bars: readonly number[];
  readonly barWidth: number;
  /** Horizontal rails, fractions of the height. */
  readonly rails: readonly number[];
  readonly railWidth: number;
  /** Share of the width each curtain covers: top, bottom. 0 for no curtain. */
  readonly curtainNear: number;
  readonly curtainFar: number;
  /** Share of the height from the sill covered by a half curtain. 0 for none. */
  readonly curtainLow: number;
  /** The hole and its frame exist, but it is planked from outside and no sky passes. */
  readonly boarded?: boolean;
};

/**
 * A lamp the camera can see. Its glow is `light.lit[id] * light.power`: missing from `lit` means off.
 * It is only what shows. The light it throws is the rig's point source.
 *   flame   a flame sprite and halo.
 *   bulb    glass with a glint and a halo. hangingBulb only draws the cord: the glass is this.
 *   tube    a fixed horizontal cylinder, 1.2 long, along x.
 *   screen  only a halo, with no body. Put the body in the set.
 *   torch   a small hot core at the rig's pointAt, so it stays in the hand.
 *   sign    a panel with glowing letters, a halo, and dead glass when it is off. Works outside the room.
 */
export type Practical = {
  readonly id: string;
  readonly kind: "flame" | "bulb" | "tube" | "screen" | "torch" | "sign";
  /** Flame: where the glow sits, about 0.42 above the base. Bulb: the middle of the glass. Sign: the middle of the panel. Torch: ignored, it uses the rig's pointAt. */
  readonly at: V3;
  /** Unlit glass. Default "#302C36", so a dead bulb never reads as a lit one. */
  readonly offColor?: string;
  readonly onColor?: string;
  /** Halo radius on screen, in pixels. */
  readonly glowPx?: number;
  /** A glass chimney around a flame. Default false: it reads as a pale card. */
  readonly chimney?: boolean;
  /** Sign: the word on it. */
  readonly text?: string;
  /** Sign: width and height of the panel in world units. Default 2.1 by 0.86. */
  readonly size?: readonly [number, number];
  /** Sign: radians about y. 0 faces +z, so a sign past a back wall looks into the room. */
  readonly yaw?: number;
  /** Sign: colour of the panel. It takes the room's light like any surface. */
  readonly body?: string;
};

export type RoomDef = {
  /** The right wall. */
  readonly x: number;
  /** The left wall. */
  readonly left: number;
  readonly back: number;
  readonly front: number;
  readonly ceiling: number;
  /** Wall thickness. */
  readonly wall: number;
};

export type TableDef = {
  readonly halfX: number;
  readonly halfZ: number;
  readonly top: number;
  /** How far from its edge a seated person can rest a hand on it. */
  readonly reach: number;
  readonly handSpread: number;
  /** Where the "in" look lands, between the middle and the edge, as a share. Default 0.56. */
  readonly bowlShare?: number;
};

export type SetDef = {
  readonly id: string;
  /** null is an exterior: no walls and the sky reaches everything. */
  readonly room: RoomDef | null;
  readonly openings: readonly Opening[];
  /** Horizontal direction toward the main opening or the sun's side. Its height comes from the rig's skyElev. */
  readonly skyFrom: V3;
  /** How far the tips of leaves move in the wind, in world units. Default none. */
  readonly leafWind?: number;
  readonly practicals: readonly Practical[];
  /** Head centres of people sitting or standing here. */
  readonly seats: Readonly<Record<string, V3>>;
  /** Things to look at and point at. */
  readonly marks: Readonly<Record<string, V3>>;
  /** Centred on the world origin. */
  readonly table: TableDef | null;
  readonly palette: Readonly<Record<string, string>>;
  readonly build: (k: Kit, palette: Readonly<Record<string, string>>) => void;
  /** Where the room's bounced light comes from. */
  readonly bounceAt: V3;
  readonly paint?: Partial<Record<RichMat, Painter>>;
  /** Replaces the painted day sky, for a set whose openings look out on something particular, such as a sunset. Same canvas as `paint.sky`: 512 x 1024. */
  readonly paintDaySky?: Painter;
  /** Canvas size in px of a decal, width then height. Defaults 290 x 416, 200 x 280, 288 x 400, all portrait. */
  readonly decalSize?: Partial<Record<"decal1" | "decal2" | "decal3", readonly [number, number]>>;
  readonly matOpts?: Partial<Record<RichMat, Partial<RichOpts>>>;
  /** Baked contact darkening where things meet the floor: floor position and size. */
  readonly contacts?: readonly { readonly p: V3; readonly s: readonly [number, number] }[];
  /** Where seated figures meet the table and the bench. Absent means no smudges. */
  readonly seatContact?: { readonly clothEdge: number; readonly clothTop: number; readonly benchInner: number; readonly benchTop: number };
  /** Where steam rises from, only seen where a practical catches it. */
  readonly steam?: readonly V3[];
  /** Boxes only the sky's shadow pass sees, to stop a beam before it lands somewhere wrong. */
  readonly skyStops?: readonly { readonly p: V3; readonly s: V3 }[];
  /** Half width and height of the sky's shadow frustum, and its far plane. Default 9, 8 and 32 indoors, and OUTDOOR_SHADOW outdoors. ahead, outdoors only: how far in front of the shot's first pose its middle sits. */
  readonly skyShadow?: { readonly half: readonly [number, number]; readonly far: number; readonly ahead?: number };
  /** Outdoors: replaces the painted clouds. A clear canvas 2048 x 512, u repeating twice round the sky and v rising from the horizon. */
  readonly paintClouds?: Painter;
};

const f = (n: number) => (Number.isInteger(n) ? `${n}.0` : `${n}`);
export const glslNum = f;

/** Which world axis runs along a wall, and which one crosses it. */
export const alongAxis = (wall: Wall) => (wall === "left" || wall === "right" ? "z" : "x");
export const normalAxis = (wall: Wall) => (wall === "left" || wall === "right" ? "x" : "z");

/** Where a wall stands on its normal axis. */
export const wallPlane = (room: RoomDef, wall: Wall) => (wall === "left" ? room.left : wall === "right" ? room.x : wall === "back" ? room.back : room.front);

/** +1 where the room lies on the positive side of the wall. */
export const intoRoom = (wall: Wall) => (wall === "left" || wall === "back" ? 1 : -1);

const openingHit = (o: Opening, name: string) => {
  const a = alongAxis(o.wall);
  return /* glsl */ `
float ${name}( vec3 h, float e ) {
	float y0 = ${f(o.y0)}, y1 = ${f(o.y1)}, z0 = ${f(o.a0)}, z1 = ${f(o.a1)};
	float inside = smoothstep( y0, y0 + e, h.y ) * ( 1.0 - smoothstep( y1 - e, y1, h.y ) )
		* smoothstep( z0, z0 + e, h.${a} ) * ( 1.0 - smoothstep( z1 - e, z1, h.${a} ) );
	if ( inside <= 0.0 ) return 0.0;
	float v = ( h.y - y0 ) / ( y1 - y0 );
	float u = ( h.${a} - z0 ) / ( z1 - z0 );
	float w = ${f(o.barWidth)} / ( z1 - z0 );
	float bars = 1.0;
	${o.bars.map((b) => `bars *= smoothstep( w * 0.5, w * 0.5 + 0.012, abs( u - ${f(b)} ) );`).join("\n\t")}
	float rw = ${f(o.railWidth)} / ( y1 - y0 );
	${o.rails.map((r) => `bars *= smoothstep( rw * 0.5, rw * 0.5 + 0.012, abs( v - ${f(r)} ) );`).join("\n\t")}
	float curtains = 1.0;
	// Curtain edges widen with the softness, so a shaft in the air never has a ruled edge.
	if ( ${f(o.curtainFar)} > 0.0 ) {
		float c = mix( ${f(o.curtainFar)}, ${f(o.curtainNear)}, v );
		float side = 0.03 + e / ( z1 - z0 );
		curtains = smoothstep( c, c + side, u ) * ( 1.0 - smoothstep( 1.0 - c - side, 1.0 - c, u ) );
	}
	if ( ${f(o.curtainLow)} > 0.0 ) curtains *= smoothstep( ${f(o.curtainLow)}, ${f(o.curtainLow)} + 0.012 + e / ( y1 - y0 ), v );
	return inside * bars * curtains;
}
`;
};

/**
 * The openings as GLSL, for one set. `skyBeam(p, soft)` is how much sky reaches a world
 * point: 1 in the beam, 0 behind the wall, the bars or the curtains. `skyDepth(p)` is how
 * far p is into the room from the main opening. `outsideSet(p)` stops a ray leaving the
 * room. The direction is a uniform, so one compiled shader serves any time of day.
 */
export const goboGlsl = (set: SetDef) => {
  const room = set.room;
  if (!room) {
    return /* glsl */ `
uniform vec3 uSkyDir;
float skyBeam( vec3 p, float soft ) { return 1.0; }
float skyShaft( vec3 p, float soft ) { return 0.0; }
float skyDepth( vec3 p ) { return 0.0; }
bool outsideSet( vec3 p ) { return false; }
`;
  }
  const open = set.openings.filter((o) => !o.boarded);
  const main = open[0];
  const depth = main
    ? `return ${intoRoom(main.wall) > 0 ? `p.${normalAxis(main.wall)} - ${f(wallPlane(room, main.wall))}` : `${f(wallPlane(room, main.wall))} - p.${normalAxis(main.wall)}`};`
    : "return 0.0;";
  return /* glsl */ `
uniform vec3 uSkyDir;
${open.map((o, i) => openingHit(o, `skyHole${i}`)).join("\n")}
float skyBeam( vec3 p, float soft ) {
	float best = 0.0;
	${open
    .map((o, i) => {
      const n = normalAxis(o.wall);
      return `if ( abs( uSkyDir.${n} ) > 0.0001 ) {
		float t${i} = ( ${f(wallPlane(room, o.wall))} - p.${n} ) / uSkyDir.${n};
		if ( t${i} > 0.0 ) best = max( best, skyHole${i}( p + uSkyDir * t${i}, soft ) );
	}`;
    })
    .join("\n\t")}
	return best;
}
#define skyShaft skyBeam
float skyDepth( vec3 p ) { ${depth} }
bool outsideSet( vec3 p ) {
	return p.x > ${f(room.x)} || p.x < ${f(room.left)} || p.z > ${f(room.front)} || p.z < ${f(room.back)};
}
`;
};

/** Outdoors the sun's shadow map covers what the lens looks at, so it stays sharp however big the place is. */
export const OUTDOOR_SHADOW = { half: [15, 15] as const, far: 48, ahead: 10 };

/** The ground point the sun's shadow map is centred on, for a shot's first pose. */
export const shadowAimOf = (first: { readonly pos: V3; readonly look: V3 } | undefined, ahead: number): V3 => {
  if (!first) return [0, 0, 0];
  const dx = first.look[0] - first.pos[0];
  const dz = first.look[2] - first.pos[2];
  const l = Math.hypot(dx, dz) || 1;
  return [first.pos[0] + (dx / l) * ahead, 0, first.pos[2] + (dz / l) * ahead];
};

/** Toward the sky, from anywhere, for this set at this height of the sun or moon. */
export const skyDirOf = (set: SetDef, skyElev: number): V3 => {
  const h = Math.hypot(set.skyFrom[0], set.skyFrom[2]) || 1;
  const c = Math.cos(skyElev);
  return [(set.skyFrom[0] / h) * c, Math.sin(skyElev), (set.skyFrom[2] / h) * c];
};

/**
 * Where a shot's fill goes: behind what the lens is focused on, so it lights the far wall
 * and surfaces turned away from the lens, not the lens-facing sides of near objects.
 */
export const farSideFill = (pose: { readonly pos: V3; readonly look: V3 }, focus: number, room: RoomDef | null): V3 => {
  const d = [pose.look[0] - pose.pos[0], 0, pose.look[2] - pose.pos[2]];
  const l = Math.hypot(d[0], d[2]) || 1;
  const reach = focus + 3;
  const x = pose.pos[0] + (d[0] / l) * reach;
  const z = pose.pos[2] + (d[2] / l) * reach;
  if (!room) return [x, 1.6, z];
  // Kept well off the walls: closer than this it prints a hot spot on the plaster.
  const clamp = (v: number, a: number, b: number) => Math.min(b - 1.2, Math.max(a + 1.2, v));
  return [clamp(x, room.left, room.x), 1.6, clamp(z, room.back, room.front)];
};
