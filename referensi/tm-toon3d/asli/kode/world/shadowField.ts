import * as THREE from "three";
import { V3 } from "./lighting";

/**
 * Painted cast shadows for one lamp, worked out per pixel instead of read from a
 * shadow map.
 *
 * A shadow map gives one hard mass with dither in the penumbra, and it keeps
 * stamping after the lamp dies. This field instead takes light out of the lamp's
 * pool: what is left is the room's ambient, so a shadow is always the ambient hue,
 * its edge widens with distance, its density falls with distance, and with the
 * lamp out there is simply nothing to take away.
 *
 * Casters are upright capsules that belong to the set, so a shadow keeps its shape
 * however the camera moves. Only people listed here cast.
 */

export const MAX_CASTERS = 30;

export type Caster = {
  readonly x: number;
  readonly z: number;
  /** Bottom and top of the capsule's core. */
  readonly y0: number;
  readonly y1: number;
  readonly r: number;
  /** 0 to 1. How much of the lamp this takes out at its darkest. */
  readonly density: number;
  /** A figure never shadows itself. -1 for props. */
  readonly owner: number;
};

/** A flat, wide thing such as a table top. */
export type Slab = {
  readonly centre: readonly [number, number];
  readonly half: readonly [number, number];
  readonly y: number;
  readonly density: number;
  /**
   * Raises the lamp for the slab only, in world units. A table with a lamp on it
   * would otherwise black out the whole floor around it.
   */
  readonly lift: number;
  readonly soft: number;
};

/** A window pattern laid over one pool. Bars and frame come from this. */
export type Gobo = {
  /** Centre of the opening. The opening lies in the plane x = pos[0]. */
  readonly pos: V3;
  /** Direction the light travels. */
  readonly dir: V3;
  /** Half height, half width, half bar width. */
  readonly half: readonly [number, number, number];
  readonly soft: number;
  /** Pool strength multiplier outside the pattern, and on it. */
  readonly rest: number;
  readonly peak: number;
};

/** Screen ellipse where cast shadows fade out, in clip space. */
export type KeepOut = { readonly x: number; readonly y: number; readonly rx: number; readonly ry: number };

export type ShadowField = {
  /** Where shadows radiate from: at the visible flame. */
  readonly source: V3;
  /** Size of the source in world units. Sets how fast edges soften. */
  readonly radius: number;
  /** Density is whole up to fade[0] from the caster and gone by fade[1]. */
  readonly fade: readonly [number, number];
  readonly casters: readonly Caster[];
  readonly slab?: Slab;
  readonly gobo?: Gobo;
  readonly keepOut?: KeepOut | null;
};

export const SHADOW_FIELD_GLSL = /* glsl */ `
#define PAINT_CASTERS ${MAX_CASTERS}
uniform vec4 uOccSrc;
uniform vec4 uOccFade;
uniform vec4 uCapA[ PAINT_CASTERS ];
uniform vec4 uCapB[ PAINT_CASTERS ];
uniform vec4 uSlabA;
uniform vec4 uSlabB;
uniform vec4 uKeep;
uniform vec4 uGoboPos;
uniform vec4 uGoboDir;
uniform vec4 uGoboHalf;

float occCapsule( vec3 p, vec3 L, vec4 a, vec4 b ) {
	vec2 d = L.xz - p.xz;
	vec2 c = a.xz - p.xz;
	float t = clamp( dot( c, d ) / max( dot( d, d ), 0.0001 ), 0.0, 1.0 );
	float y = mix( p.y, L.y, t );
	float yc = clamp( y, a.y, b.x );
	float dist = length( vec3( p.x + d.x * t - a.x, y - yc, p.z + d.y * t - a.z ) );
	vec3 q = vec3( a.x, yc, a.z );
	float far = length( p - q );
	float w = uOccSrc.w * far / max( length( L - q ), 0.25 ) + 0.03;
	float r = a.w;
	float o = 1.0 - smoothstep( r - w, r + w, dist );
	o *= min( 1.0, r / w );
	o *= 1.0 - smoothstep( uOccFade.x, uOccFade.y, far );
	return o * b.y;
}

float occSlab( vec3 p, vec3 L, float lift ) {
	float y = uSlabB.x;
	if ( uSlabB.y <= 0.0 || p.y >= y - 0.004 ) return 0.0;
	float top = max( L.y + lift, y + 0.02 );
	float t = ( y - p.y ) / ( top - p.y );
	vec2 q = p.xz + ( L.xz - p.xz ) * t;
	vec2 e = abs( q - uSlabA.xy ) - uSlabA.zw;
	float sd = length( max( e, 0.0 ) ) + min( max( e.x, e.y ), 0.0 );
	float w = uSlabB.w * ( 0.2 + y - p.y );
	return ( 1.0 - smoothstep( - w, w, sd ) ) * uSlabB.y;
}

/** How much of the lamp is blocked here, 0 to 1. self skips one owner; below -1.5 skips every person and prop. */
float occlusionAt( vec3 p, float lift, float self ) {
	if ( uOccSrc.w <= 0.0 ) return 0.0;
	vec3 L = uOccSrc.xyz;
	float open = 1.0 - occSlab( p, L, lift );
	if ( self > -1.5 ) {
		for ( int i = 0; i < PAINT_CASTERS; i ++ ) {
			vec4 b = uCapB[ i ];
			if ( b.y <= 0.0 || abs( b.z - self ) < 0.5 ) continue;
			open *= 1.0 - occCapsule( p, L, uCapA[ i ], b );
		}
	}
	return 1.0 - open;
}

float keepOutAt( vec2 ndc ) {
	if ( uKeep.z <= 0.0 ) return 1.0;
	return smoothstep( 0.8, 1.3, length( ( ndc - uKeep.xy ) / uKeep.zw ) );
}

/** 1 where light through the window lands. */
float goboAt( vec3 p ) {
	if ( uGoboPos.w <= 0.0 ) return 0.0;
	float t = ( uGoboPos.x - p.x ) / uGoboDir.x;
	vec3 q = p + uGoboDir.xyz * t;
	float e1 = abs( q.y - uGoboPos.y );
	float e2 = abs( q.z - uGoboPos.z );
	float s = uGoboPos.w * ( 1.0 + abs( t ) * 0.2 );
	float open = ( 1.0 - smoothstep( uGoboHalf.x - s, uGoboHalf.x + s, e1 ) )
		* ( 1.0 - smoothstep( uGoboHalf.y - s, uGoboHalf.y + s, e2 ) );
	float bars = smoothstep( uGoboHalf.z - s * 0.5, uGoboHalf.z + s * 0.5, e2 )
		* smoothstep( uGoboHalf.z - s * 0.5, uGoboHalf.z + s * 0.5, e1 );
	return open * bars;
}
`;

export type ShadowUniforms = {
  uOccSrc: { value: THREE.Vector4 };
  uOccFade: { value: THREE.Vector4 };
  uCapA: { value: THREE.Vector4[] };
  uCapB: { value: THREE.Vector4[] };
  uSlabA: { value: THREE.Vector4 };
  uSlabB: { value: THREE.Vector4 };
  uKeep: { value: THREE.Vector4 };
  uGoboPos: { value: THREE.Vector4 };
  uGoboDir: { value: THREE.Vector4 };
  uGoboHalf: { value: THREE.Vector4 };
};

export const createShadowUniforms = (): ShadowUniforms => ({
  uOccSrc: { value: new THREE.Vector4() },
  uOccFade: { value: new THREE.Vector4() },
  uCapA: { value: Array.from({ length: MAX_CASTERS }, () => new THREE.Vector4()) },
  uCapB: { value: Array.from({ length: MAX_CASTERS }, () => new THREE.Vector4()) },
  uSlabA: { value: new THREE.Vector4() },
  uSlabB: { value: new THREE.Vector4() },
  uKeep: { value: new THREE.Vector4() },
  uGoboPos: { value: new THREE.Vector4() },
  uGoboDir: { value: new THREE.Vector4() },
  uGoboHalf: { value: new THREE.Vector4() },
});

/** Pushes a field into the uniforms. Without one, every shadow term is exactly zero. */
export const applyShadowField = (u: ShadowUniforms, field: ShadowField | undefined) => {
  if (!field) {
    u.uOccSrc.value.set(0, 0, 0, 0);
    u.uSlabB.value.set(0, 0, 0, 0);
    u.uKeep.value.set(0, 0, 0, 0);
    u.uGoboPos.value.set(0, 0, 0, 0);
    u.uCapB.value.forEach((v) => v.set(0, 0, 0, 0));
    return;
  }
  const { source, radius, fade, casters, slab, gobo, keepOut } = field;
  u.uOccSrc.value.set(source[0], source[1], source[2], radius);
  u.uOccFade.value.set(fade[0], fade[1], 0, 0);
  for (let i = 0; i < MAX_CASTERS; i++) {
    const c = casters[i];
    if (!c) {
      u.uCapB.value[i].set(0, 0, 0, 0);
      continue;
    }
    u.uCapA.value[i].set(c.x, c.y0, c.z, c.r);
    u.uCapB.value[i].set(c.y1, c.density, c.owner, 0);
  }
  if (slab) {
    u.uSlabA.value.set(slab.centre[0], slab.centre[1], slab.half[0], slab.half[1]);
    u.uSlabB.value.set(slab.y, slab.density, slab.lift, slab.soft);
  } else {
    u.uSlabB.value.set(0, 0, 0, 0);
  }
  if (keepOut) u.uKeep.value.set(keepOut.x, keepOut.y, keepOut.rx, keepOut.ry);
  else u.uKeep.value.set(0, 0, 0, 0);
  if (gobo) {
    const d = new THREE.Vector3(gobo.dir[0], gobo.dir[1], gobo.dir[2]).normalize();
    u.uGoboPos.value.set(gobo.pos[0], gobo.pos[1], gobo.pos[2], gobo.soft);
    u.uGoboDir.value.set(d.x, d.y, d.z, 0);
    u.uGoboHalf.value.set(gobo.half[0], gobo.half[1], gobo.half[2], 0);
  } else {
    u.uGoboPos.value.set(0, 0, 0, 0);
  }
};
