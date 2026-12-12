import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { LIGHT_TUNING } from "../lighting";
import { ceilForGrade, glslNum, inkForGrade, LightState, SHADOW_CARD_LAYER } from "./light";
import { goboGlsl, SetDef, skyDirOf } from "./set";

/**
 * Puts a drawn figure inside the set's light. The drawing stays flat cel art in its own
 * colours; this shader paints over it: mottled skin and hatched cloth, point light and
 * ambient that fall on it the way they fall on the set, and the same window bars as the
 * room across the costume. The head takes one soft sample of the sun, so it is in the sun
 * or out of it, and bars never land across a face.
 *
 * Skin is flat in value and the light moves its hue instead: two tints of matched value
 * along the light direction, one pair for the point source and one for the sky.
 *
 * Two things tie a figure to the room, both optional. A card facing the key light with the
 * drawing's own silhouette throws a shape-true shadow, and soft multiply planes darken the
 * cloth and the bench where the body meets them. A standing figure gets a dark patch
 * under each shoe instead.
 */

const T = LIGHT_TUNING.figure;

/** Rim taps, in uv of the canvas height. The drawing's outline ends about 0.012 in from the edge. */
const RIM_NEAR = 0.0125;
const RIM_FAR = 0.0175;

/** The falloff in RichPost's point source haze: 1 / (1 + r * r * this). */
const HAZE_FALLOFF = 2.6;
const HAZE_GAIN = 0.55;
/** A little under the grade's ink, for the sky's air light and bloom that are not taken off. */
const INK_MARGIN = 0.8;

/** How much of a torch's light reaches someone behind it, and how soft the cone's edge is. It matches RichSet's spot. */
const CONE_SPILL = 0.1;
export const CONE_PENUMBRA = 0.45;

const vec3 = (v: readonly [number, number, number]) => `vec3( ${v.map(glslNum).join(", ")} )`;

/** The drawing's skin, as a colour of luma 1, averaged over the mottling. */
const SKIN_REF = vec3([2.087, 0.752, 0.2556]);

/** Skin's value is held down from about here, at the grade's gain of 2.2: display brightness stays the same at any gain. */
const SKIN_KNEE = 0.16;
const SKIN_KNEE_GAIN = 2.2;

const vertOf = (set: SetDef) => /* glsl */ `
varying vec3 vPaintPos;
varying float vHeadSun;
uniform vec3 uFigPos;
uniform vec3 uFigRight;
uniform vec4 uFigHead;
uniform float uFigHeadX;
${goboGlsl(set)}
`;

/** How much sun reaches the head as a whole: five soft samples, eased so it is in or out. */
const HEAD_SUN_GLSL = /* glsl */ `
{
	vec3 hc = uFigPos + uFigRight * uFigHeadX + vec3( 0.0, uFigHead.x, 0.0 );
	float hr = uFigHead.y * 0.7;
	float sum = skyBeam( hc, 0.16 ) + skyBeam( hc + vec3( 0.0, hr, 0.0 ), 0.16 ) + skyBeam( hc - vec3( 0.0, hr, 0.0 ), 0.16 )
		+ skyBeam( hc + uFigRight * hr, 0.16 ) + skyBeam( hc - uFigRight * hr, 0.16 );
	vHeadSun = smoothstep( 0.22, 0.62, sum / 5.0 );
}
`;

const fragOf = (set: SetDef) => /* glsl */ `
varying vec3 vPaintPos;
varying float vHeadSun;
${goboGlsl(set)}

uniform vec3 uFigPos;
uniform vec3 uFigRight;
uniform vec3 uFigFront;
// x head centre above the feet, y head radius, z 1 for skin, w mirror.
uniform vec4 uFigHead;
// The head centre along the drawing, across the figure. Set each frame, so a head that leans or drops is still skin.
uniform float uFigHeadX;
uniform vec3 uPointPos;
uniform vec3 uPointCol;
// A torch: xyz where it points, w cosine of the cone's edge. w over 1.5 is an all-round source.
uniform vec4 uFigCone;
// x cosine of the cone's bright core, y the light's reach.
uniform vec2 uFigConeB;
uniform vec3 uSkyCol;
uniform vec3 uFigAmb;
uniform vec3 uFigInk;
// The rig's ambient hue, luma 1.
uniform vec3 uFigHue;
// The point source's haze that RichPost will add over this figure, per unit of the line integral.
uniform vec3 uFigAir;
// x ghost, y rim strength, z rim tap near, w rim tap far.
uniform vec4 uFigP;
// x point source on this figure, y how far cloth goes toward the rig's hue.
uniform vec2 uFigL;
uniform float uFigPaint;
uniform float uFigRatio;
uniform float uFigFade;
uniform float uFigCeil;
uniform float uFigKnee;
uniform float uFigMask;
uniform vec3 uFigShade;
uniform vec3 uSkinPointNear;
uniform vec3 uSkinPointFar;
uniform vec3 uSkinSkyNear;
uniform vec3 uSkinSkyFar;
uniform vec3 uRimPoint;

float figLuma( vec3 c ) {
	return dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
}

/** 1 on the drawing's skin colours, by hue and saturation. */
float figSkin( vec3 lin ) {
	vec3 s = pow( max( lin, vec3( 0.0 ) ), vec3( 0.4545 ) );
	float mx = max( s.r, max( s.g, s.b ) );
	float mn = min( s.r, min( s.g, s.b ) );
	float d = mx - mn;
	float sat = d / max( mx, 0.001 );
	float hue = ( s.g - s.b ) / max( d, 0.001 );
	float isRed = step( s.g, s.r ) * step( s.b, s.g );
	return isRed
		* smoothstep( 0.14, 0.3, hue ) * ( 1.0 - smoothstep( 0.54, 0.62, hue ) )
		* smoothstep( 0.15, 0.22, sat ) * ( 1.0 - smoothstep( 0.68, 0.74, sat ) )
		* smoothstep( 0.12, 0.25, mx );
}

float paintHash( vec2 p ) {
	return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
}
float paintNoise( vec2 p ) {
	vec2 i = floor( p ), f = fract( p );
	f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( paintHash( i ), paintHash( i + vec2( 1, 0 ) ), f.x ), mix( paintHash( i + vec2( 0, 1 ) ), paintHash( i + vec2( 1, 1 ) ), f.x ), f.y );
}

/** The line integral RichPost marches for the point source's haze, from the lens to this point. */
float pointHaze( vec3 p ) {
	vec3 ray = p - cameraPosition;
	float len = length( ray );
	vec3 rd = ray / len;
	vec3 o = cameraPosition - uPointPos;
	float b = dot( rd, o );
	float k = sqrt( max( dot( o, o ) - b * b, 0.0 ) + 1.0 / ${glslNum(HAZE_FALLOFF)} );
	return ( atan( ( len + b ) / k ) - atan( b / k ) ) / ( ${glslNum(HAZE_FALLOFF)} * k );
}

/** A thin band just inside the silhouette, on the side the light comes from. */
float rimBand( vec2 uv, vec2 dir ) {
	vec2 d = vec2( dir.x * uFigHead.w, dir.y );
	vec2 a = d * vec2( uFigP.z * uFigRatio, uFigP.z );
	vec2 b = d * vec2( uFigP.w * uFigRatio, uFigP.w );
	return texture2D( map, uv + a ).a * ( 1.0 - texture2D( map, uv + b ).a );
}

vec3 figureShade( vec3 albedo, vec2 uv ) {
	if ( uFigMask > 0.5 ) return vec3( 1.0, 0.0, 0.0 );
	vec3 p = vPaintPos;
	float lx = dot( p - uFigPos, uFigRight );
	float ly = p.y - uFigPos.y;

	vec2 hq = vec2( lx - uFigHeadX, ly - uFigHead.x ) / uFigHead.y;
	float inHead = 1.0 - smoothstep( 0.95, 1.25, length( hq ) );
	vec3 nHead = vec3( hq, sqrt( max( 0.0, 1.0 - min( dot( hq, hq ), 1.0 ) ) ) );
	vec3 nBody = normalize( vec3( lx / ( uFigHead.y * 1.4 ), 0.1, 0.75 ) );
	vec3 n = normalize( mix( nBody, nHead, inHead ) );

	// The point source and the sky, in the figure's own axes. The drawing always faces the
	// lens, so only the across and up parts of a direction are trusted.
	vec3 toPoint = uPointPos - p;
	float d2 = dot( toPoint, toPoint );
	vec3 l = normalize( toPoint );
	vec3 llPoint = normalize( vec3( dot( l, uFigRight ), l.y, abs( dot( l, uFigFront ) ) * 0.5 + 0.35 ) );
	vec3 m = uSkyDir;
	vec3 llSky = normalize( vec3( dot( m, uFigRight ), m.y, abs( dot( m, uFigFront ) ) * 0.5 + 0.35 ) );

	// A torch lights a figure only inside its cone and only as far as it reaches, like the
	// set. Whoever stands behind it gets the small spill that leaks round a hand.
	float spot = 1.0;
	if ( uFigCone.w < 1.5 ) {
		float along = dot( - l, uFigCone.xyz );
		spot = mix( ${glslNum(CONE_SPILL)}, 1.0, smoothstep( uFigCone.w, uFigConeB.x, along ) );
		float fade = clamp( 1.0 - pow( d2 / ( uFigConeB.y * uFigConeB.y ), 2.0 ), 0.0, 1.0 );
		spot *= fade * fade;
	}
	// Whichever light is winning sets the direction, so a dead lamp shades nothing.
	vec3 lampAt = uPointCol * spot / ( 1.0 + d2 * 0.42 );
	float lampLum = figLuma( lampAt );
	float ambLum = figLuma( uFigAmb );
	float share = smoothstep( 0.05, 0.6, lampLum / ( lampLum + ambLum + 0.0001 ) );
	vec3 ll = normalize( mix( llSky, llPoint, share ) );
	float wrap = clamp( dot( n, ll ) * 0.55 + 0.45, 0.0, 1.0 );
	// Skin takes the whole head's share of the light, so the two sides of a face match.
	float wrapFlat = clamp( ll.z * 0.55 + 0.45, 0.0, 1.0 );
	vec3 lampCloth = lampAt * mix( 0.35, 1.0, wrap );
	vec3 lampSkin = lampAt * mix( 0.35, 1.0, wrapFlat );

	float luma = figLuma( albedo );
	float core = 1.0 - smoothstep( 0.72, 0.92, length( hq ) );
	float skin = max( figSkin( albedo ), core * smoothstep( 0.05, 0.12, luma ) * ( 1.0 - smoothstep( 0.72, 0.9, luma ) ) ) * uFigHead.z;
	float line = 1.0 - smoothstep( 0.012, 0.05, luma );
	float eye = smoothstep( 0.88, 0.96, luma );

	// Painted surface: mottled skin and hatched cloth, in world units so a near face and a
	// far face get the same brush.
	float big = paintNoise( vec2( lx, ly ) * 11.0 ) * 0.6 + paintNoise( vec2( lx, ly ) * 29.0 + 3.0 ) * 0.4;
	float fine = paintNoise( vec2( lx, ly ) * 92.0 + 9.0 );
	// Skin.
	vec3 skinTint = mix( vec3( 1.04, 0.96, 0.9 ), vec3( 0.88, 0.76, 0.72 ), big );
	vec3 skinPaint = albedo * skinTint;
	float freck = smoothstep( 0.78, 0.92, fine ) * ( 1.0 - smoothstep( 0.55, 0.8, big ) );
	skinPaint *= 1.0 - freck * 0.22;
	// Cloth.
	vec3 clothPaint = albedo * ( 1.0 + 0.1 * ( big - 0.5 ) );
	// Hatching where the light does not reach.
	float hatch = smoothstep( 0.58, 0.05, wrap ) * ( 0.38 + 0.62 * step( 0.5, fract( ( lx * 0.7 + ly ) * 62.0 ) ) );
	float crossHatch = smoothstep( 0.4, 0.05, wrap ) * step( 0.5, fract( ( lx * 0.7 - ly ) * 58.0 ) );
	clothPaint *= 1.0 - ( hatch * 0.32 + crossHatch * 0.22 ) * uFigPaint;

	vec3 cloth = mix( clothPaint, albedo, max( line, eye ) ) * ( uFigAmb + lampCloth );
	// A bright shirt beside a flame rolls off below clipping, keeping its hue and some value change.
	float clothTop = max( cloth.r, max( cloth.g, cloth.b ) );
	float clothKnee = uFigCeil * 0.72;
	if ( clothTop > clothKnee ) {
		float clothOver = 1.0 - exp( - ( clothTop - clothKnee ) / ( uFigCeil - clothKnee ) );
		cloth *= ( clothKnee + ( uFigCeil - clothKnee ) * clothOver ) / clothTop;
		cloth = mix( cloth, vec3( figLuma( cloth ) ), 0.25 * clothOver );
	}

	// Skin: the value of the lit paint, the hue from the light. A living head has about the
	// same value on both sides; a ghost keeps the plain lit paint.
	vec3 skinPainted = mix( skinPaint, albedo, max( line, eye ) );
	vec3 skinLit = skinPainted * ( uFigAmb + lampSkin );
	// The sun or the moon on a head goes through the same shoulder as the lamp, so it cannot bleach the skin.
	float beam = mix( skyBeam( p, 0.04 ), vHeadSun, max( inHead, skin ) );
	vec2 across = ll.xy / max( length( ll.xy ), 0.001 );
	float t = mix( 0.5, smoothstep( -0.45, 0.45, dot( hq, across ) ), smoothstep( 0.02, 0.3, length( ll.xy ) ) );
	vec3 skinHue = mix( mix( uSkinSkyFar, uSkinPointFar, share ), mix( uSkinSkyNear, uSkinPointNear, share ), t );
	vec3 ownHue = ( skinPainted / max( figLuma( skinPainted ), 0.02 ) ) / ${SKIN_REF};
	// A soft shoulder on the value, so brown skin stays brown right beside the flame.
	float skinValue = figLuma( skinLit ) + figLuma( uSkyCol ) * beam * ( 0.8 + 0.5 * luma ) * ( 1.0 - line * 0.75 );
	skinValue = mix( skinValue, uFigKnee + ( skinValue - uFigKnee ) * 0.35, smoothstep( uFigKnee * 0.75, uFigKnee * 1.875, skinValue ) );
	vec3 skinColor = mix( skinValue * skinHue * mix( vec3( 1.0 ), ownHue, 0.3 ), skinLit, step( 0.001, uFigP.x ) );

	vec3 color = mix( cloth, skinColor, skin );

	// Window bars across the costume, in the same place the room has them. A face never
	// wears them: the head and any skin take the head's one soft sample of the sun.
	color += uSkyCol * beam * 0.55 * ( 1.0 - skin ) * ( 1.0 - line * 0.75 ) * ( 0.8 + 0.5 * luma );

	// Lines and hair stay ink. In near black the ink goes with the skin, so a dark face
	// never wears a glowing outline.
	float inkScale = clamp( figLuma( uFigAmb + lampAt ) / 0.1, 0.12, 1.0 );
	// RichPost adds the point source's haze on top of everything; ink takes it off first, so the
	// line lands where the grade puts it even in the middle of the haze.
	color = mix( color, uFigInk * inkScale + uSkyCol * beam * 0.07 - uFigAir * pointHaze( p ), line );
	color = mix( color, albedo * ( 0.4 + 0.35 * ( uFigAmb + lampSkin ) ) * 1.4, eye * ( 1.0 - line ) * ( 1.0 - skin ) );

	// Cloth loses its colour to the rig.
	float clothOnly = ( 1.0 - skin ) * ( 1.0 - line ) * ( 1.0 - eye );
	color = mix( color, figLuma( color ) * uFigHue, uFigL.y * clothOnly );
	// Toward the rig's shade on the side away from the light.
	color = mix( color, color * uFigShade, ( 1.0 - wrap ) * 0.55 * clothOnly );

	// Thin coloured lines inset on skin and cloth, never on hair: one from the point source,
	// one from the sky. They stay at or below the value of what they sit on.
	float rimOn = ( 1.0 - line ) * ( 1.0 - eye ) * smoothstep( 0.03, 0.07, luma ) * mix( 1.0, skin, inHead );
	float rimScale = rimOn * uFigP.y * mix( ${T.rimBody.toFixed(3)}, 1.0, inHead );
	vec2 facing = hq / max( length( hq ), 0.001 );
	float below = 1.0 - inHead;
	float value = figLuma( color );
	// 0.31 is the cosine of 72 degrees: the arc covers at most 40% of the perimeter.
	vec2 lampDir = normalize( llPoint.xy + vec2( 0.0001, 0.0 ) );
	float warmArc = mix( smoothstep( 0.31, 0.55, dot( facing, lampDir ) ), 1.0, below );
	float warm = rimBand( uv, lampDir ) * warmArc * smoothstep( 0.05, 0.5, length( llPoint.xy ) )
		* ( 0.25 + 0.75 * clamp( dot( n, llPoint ), 0.0, 1.0 ) ) * clamp( uFigL.x, 0.0, 1.0 );
	color = mix( color, value * 0.8 * uRimPoint, warm * rimScale );
	vec2 skyWard = normalize( llSky.xy + vec2( 0.0001, 0.0 ) );
	float coldArc = mix( smoothstep( 0.31, 0.55, dot( facing, skyWard ) ), 1.0, below );
	// A figure whose sky and point source sit on the same side shows the warm line there, not both.
	float cold = rimBand( uv, skyWard ) * coldArc * 0.32 * ( 1.0 - share * max( dot( lampDir, skyWard ), 0.0 ) );
	color = mix( color, value * 0.8 * uFigHue, cold * rimScale );

	// A ghost: a little less there than everyone else.
	if ( uFigP.x > 0.0 ) {
		vec3 thin = vec3( figLuma( color ) ) * vec3( 0.78, 0.84, 1.0 );
		color = mix( color, thin, uFigP.x );
	}
	return color;
}
`;

const VERT_INJECT = "#include <begin_vertex>\nvPaintPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;";
const OUT = "vec3 outgoingLight = reflectedLight.indirectDiffuse;";

export type RichFigureProps = {
  readonly set: SetDef;
  /** The frame's light on this figure. */
  readonly light: LightState;
  readonly at: readonly [number, number, number];
  readonly camPos: readonly [number, number, number];
  readonly height?: number;
  /** Default light.figAmbientColor. */
  readonly ambient?: string;
  readonly ghost?: number;
  readonly rim?: number;
  /**
   * 0 is solid, the default. Up to 0.15 lets the room through this figure. It only ever
   * blends with the room: anyone behind it fails the depth test, so two faces never mix.
   */
  readonly seeThrough?: number;
  /** Multiplies light.figPoint * light.power on this figure. */
  readonly pointScale?: number;
  readonly skin?: boolean;
  /** Scales the sky on this figure. */
  readonly skyScale?: number;
  /** 0 removes the hatching and check pattern, for animals. */
  readonly paint?: number;
  /** Throw a shape-true shadow through a silhouette card. */
  readonly castCard?: boolean;
  /** Smudges where the body meets the cloth and the bench. */
  readonly contact?: boolean;
  /** Which light the card faces. It must match the RichSet's keyLight. */
  readonly keyLight?: "point" | "sky";
  /** "cone" limits the point source on this figure to the torch's beam and reach. */
  readonly keyType?: "omni" | "cone";
  /** On their feet on the floor: a dark patch under each shoe instead of the bench smudges. */
  readonly standing?: boolean;
  /** A walker's two feet in the world, [x, z, how much on the ground]. The dark patches follow them instead of the body. */
  readonly feet?: readonly (readonly [number, number, number])[];
  /** Flat red, for checking text never covers a figure. */
  readonly mask?: boolean;
  readonly children: React.ReactNode;
};

type ShadowCard = {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.MeshBasicMaterial;
  readonly distance: THREE.MeshDistanceMaterial;
};

/** The card sits on its own layer, so only the key light's shadow pass ever sees it. */
const makeCard = (plane: THREE.Mesh, map: THREE.Texture): ShadowCard => {
  // The shadow pass copies map, alphaTest and side from this material onto the distance material.
  const material = new THREE.MeshBasicMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, colorWrite: false, depthWrite: false });
  const distance = new THREE.MeshDistanceMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(plane.geometry, material);
  mesh.customDistanceMaterial = distance;
  mesh.castShadow = true;
  mesh.layers.set(SHADOW_CARD_LAYER);
  return { mesh, material, distance };
};

// The smudges are coverage maps, multiplied into the surface toward the rig's contact colour.
// Linear light, so the darkest point reads about 0.55 to 0.65 of the lit surface after the grade.
const SMUDGE_LIFT = 0.08;

const bell = (x: number, edge: number) => {
  const u = Math.min(1, Math.max(0, x / edge));
  return u * u * (3 - 2 * u);
};

const paintSmudge = (w: number, h: number, shape: (u: number, v: number) => number) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  const image = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const k = shape((x + 0.5) / w, (y + 0.5) / h);
      const i = (x + y * w) * 4;
      for (let c = 0; c < 3; c++) image.data[i + c] = Math.round(255 * k);
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  return texture;
};

const smudgeMaterial = (map: THREE.Texture) =>
  new THREE.MeshBasicMaterial({
    map,
    toneMapped: false,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.ZeroFactor,
    blendDst: THREE.OneMinusSrcColorFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });

const ContactSmudges: React.FC<{
  readonly at: readonly [number, number, number];
  readonly seat: NonNullable<SetDef["seatContact"]>;
  readonly tint: readonly [number, number, number];
}> = ({ at, seat, tint }) => {
  const parts = useMemo(() => {
    const clothMap = paintSmudge(64, 128, (u, v) => bell(u, 1) ** 1.4 * bell(Math.min(v, 1 - v), 0.42));
    const benchMap = paintSmudge(64, 128, (u, v) => bell(1 - u, 1) ** 1.4 * bell(Math.min(v, 1 - v), 0.42));
    return { clothMap, benchMap, cloth: smudgeMaterial(clothMap), bench: smudgeMaterial(benchMap), plane: new THREE.PlaneGeometry(1, 1) };
  }, []);
  useEffect(
    () => () => {
      parts.clothMap.dispose();
      parts.benchMap.dispose();
      parts.cloth.dispose();
      parts.bench.dispose();
      parts.plane.dispose();
    },
    [parts],
  );
  for (const m of [parts.cloth, parts.bench]) m.color.setRGB(1 - Math.min(1, tint[0] + SMUDGE_LIFT), 1 - Math.min(1, tint[1] + SMUDGE_LIFT), 1 - Math.min(1, tint[2] + SMUDGE_LIFT));
  const side = at[0] < 0 ? -1 : 1;
  const depth = 0.36;
  const benchDepth = 0.2;
  return (
    <>
      <mesh
        geometry={parts.plane}
        material={parts.cloth}
        position={[side * (seat.clothEdge - depth / 2), seat.clothTop + 0.004, at[2]]}
        // Local +x, the dark end of the map, points at the table edge on either side.
        rotation={[-Math.PI / 2, 0, side > 0 ? 0 : Math.PI]}
        scale={[depth, 0.82, 1]}
      />
      {/* RichSet already darkens the seat under each person; this is the edge that faces the table. */}
      <mesh geometry={parts.plane} material={parts.bench} position={[side * (seat.benchInner + benchDepth / 2), seat.benchTop + 0.006, at[2]]} rotation={[-Math.PI / 2, 0, side > 0 ? 0 : Math.PI]} scale={[benchDepth, 0.86, 1]} />
    </>
  );
};

/** Where the shoes are from the middle of the figure, along the drawing, in world units. */
const FOOT_OFFSET = 0.13;
/** Each patch is this big on the floor, across the drawing and toward the lens. */
const FOOT_SIZE: readonly [number, number] = [0.42, 0.3];
/** What is left of the floor at the core of a patch, in linear light. Lands at 0.4 to 0.55 of lit on screen, in any rig. */
const FOOT_LEFT = 0.13;

/** A firm dark core and a short soft edge, so it reads as shadow and not as a stain. */
const footShape = (u: number, v: number) => 1 - bell(Math.max(0, Math.hypot(u * 2 - 1, v * 2 - 1) - 0.5), 0.5);

const FootContact: React.FC<{
  readonly at: readonly [number, number, number];
  readonly yaw: number;
  readonly tint: readonly [number, number, number];
  readonly feet?: readonly (readonly [number, number, number])[];
}> = ({ at, yaw, tint, feet }) => {
  const parts = useMemo(() => {
    const map = paintSmudge(64, 44, footShape);
    return { map, material: smudgeMaterial(map), plane: new THREE.PlaneGeometry(1, 1) };
  }, []);
  useEffect(
    () => () => {
      parts.map.dispose();
      parts.material.dispose();
      parts.plane.dispose();
    },
    [parts],
  );
  // The rig's contact colour sets the hue only, so the strength is the same in any light.
  const top = Math.max(tint[0], tint[1], tint[2], 0.001);
  const left = (c: number) => FOOT_LEFT * (0.5 + (0.5 * c) / top);
  parts.material.color.setRGB(1 - left(tint[0]), 1 - left(tint[1]), 1 - left(tint[2]));
  if (feet) {
    return (
      <>
        {feet.map(([x, z, down], i) => (
          // A lifted foot's patch shrinks and thins with it, so the shadow leaves the floor with the foot.
          <mesh key={i} geometry={parts.plane} material={parts.material} position={[x + Math.cos(yaw) * (i === 0 ? -FOOT_OFFSET : FOOT_OFFSET), 0.014, z - Math.sin(yaw) * (i === 0 ? -FOOT_OFFSET : FOOT_OFFSET)]} rotation={[-Math.PI / 2, 0, yaw]} scale={[FOOT_SIZE[0] * (0.55 + 0.45 * down), FOOT_SIZE[1] * (0.55 + 0.45 * down), 1]} />
        ))}
      </>
    );
  }
  return (
    <group position={[at[0], 0.014, at[2]]} rotation={[0, yaw, 0]}>
      {[-1, 1].map((side) => (
        // A little toward the lens: the patch has to show below the shoe.
        <mesh key={side} geometry={parts.plane} material={parts.material} position={[side * FOOT_OFFSET, 0, 0.08]} rotation={[-Math.PI / 2, 0, 0]} scale={[FOOT_SIZE[0], FOOT_SIZE[1], 1]} />
      ))}
    </group>
  );
};

export const RichFigure: React.FC<RichFigureProps> = ({
  set,
  light,
  at,
  camPos,
  height = 2.25,
  ambient,
  ghost = 0,
  rim = 1,
  seeThrough = 0,
  pointScale = 1,
  skin = true,
  skyScale = 1,
  paint = 1,
  castCard = false,
  contact = false,
  keyLight = "point",
  keyType = "omni",
  standing = false,
  feet,
  mask = false,
  children,
}) => {
  const group = useRef<THREE.Group>(null);
  const cardArm = useRef<THREE.Group>(null);
  const card = useRef<ShadowCard | null>(null);
  const own = useMemo(
    () => ({
      uFigPos: { value: new THREE.Vector3() },
      uFigRight: { value: new THREE.Vector3() },
      uFigFront: { value: new THREE.Vector3() },
      uFigHead: { value: new THREE.Vector4() },
      uFigHeadX: { value: 0 },
      uSkyDir: { value: new THREE.Vector3() },
      uPointPos: { value: new THREE.Vector3() },
      uPointCol: { value: new THREE.Color() },
      uFigCone: { value: new THREE.Vector4(0, -1, 0, 2) },
      uFigConeB: { value: new THREE.Vector2(1, 6) },
      uSkyCol: { value: new THREE.Color() },
      uFigAmb: { value: new THREE.Color() },
      uFigInk: { value: new THREE.Color() },
      uFigHue: { value: new THREE.Color() },
      uFigAir: { value: new THREE.Color() },
      uFigP: { value: new THREE.Vector4() },
      uFigL: { value: new THREE.Vector2() },
      uFigRatio: { value: 1 },
      uFigFade: { value: 1 },
      uFigPaint: { value: 1 },
      uFigCeil: { value: 1 },
      uFigKnee: { value: SKIN_KNEE },
      uFigMask: { value: 0 },
      uFigShade: { value: new THREE.Vector3() },
      uSkinPointNear: { value: new THREE.Vector3() },
      uSkinPointFar: { value: new THREE.Vector3() },
      uSkinSkyNear: { value: new THREE.Vector3() },
      uSkinSkyFar: { value: new THREE.Vector3() },
      uRimPoint: { value: new THREE.Vector3() },
    }),
    [],
  );
  const frag = useMemo(() => fragOf(set), [set]);
  const vert = useMemo(() => vertOf(set), [set]);

  const yaw = Math.atan2(camPos[0] - at[0], camPos[2] - at[2]);
  own.uFigPos.value.set(at[0], at[1], at[2]);
  own.uFigRight.value.set(Math.cos(yaw), 0, -Math.sin(yaw));
  own.uFigFront.value.set(Math.sin(yaw), 0, Math.cos(yaw));
  own.uFigHead.value.set(height * T.headAt, height * T.headRadius, skin ? 1 : 0, own.uFigHead.value.w || 1);
  const skyDir = skyDirOf(set, light.skyElev);
  own.uSkyDir.value.set(skyDir[0], skyDir[1], skyDir[2]);
  own.uPointPos.value.set(light.pointAt[0], light.pointAt[1], light.pointAt[2]);
  own.uPointCol.value.set(light.pointColor).multiplyScalar(light.figPoint * light.power * pointScale);
  const coned = keyType === "cone" && light.cone > 0;
  const toAim = own.uFigCone.value.set(light.aim[0] - light.pointAt[0], light.aim[1] - light.pointAt[1], light.aim[2] - light.pointAt[2], 0);
  const aimLength = Math.hypot(toAim.x, toAim.y, toAim.z) || 1;
  toAim.set(toAim.x / aimLength, toAim.y / aimLength, toAim.z / aimLength, coned ? Math.cos(light.cone) : 2);
  own.uFigConeB.value.set(Math.cos(light.cone * (1 - CONE_PENUMBRA)), light.pointReach);
  own.uSkyCol.value.set(light.skyColor).multiplyScalar(light.figSky * skyScale);
  own.uFigAmb.value.set(ambient ?? light.figAmbientColor).multiplyScalar(light.figAmbient);
  const ink = inkForGrade(light.toe, light.gain, light.sat, light.figInk);
  own.uFigInk.value.setRGB(ink[0] * INK_MARGIN, ink[1] * INK_MARGIN, ink[2] * INK_MARGIN);
  const hue = own.uFigHue.value.set(light.figAmbientColor);
  hue.multiplyScalar(1 / (0.2126 * hue.r + 0.7152 * hue.g + 0.0722 * hue.b));
  // A beam's air is not the round haze this cancels, so a line behind a beam takes the beam.
  own.uFigAir.value.set(light.pointColor).multiplyScalar(coned ? 0 : light.airPoint * light.power * HAZE_GAIN);
  own.uFigP.value.set(ghost, 0.7 * rim, RIM_NEAR, RIM_FAR);
  own.uFigL.value.set(light.power * pointScale, light.figCostume);
  own.uFigFade.value = 1 - seeThrough;
  own.uFigPaint.value = paint;
  own.uFigCeil.value = ceilForGrade(light.toe, light.gain, light.sat);
  own.uFigKnee.value = (SKIN_KNEE * SKIN_KNEE_GAIN) / light.gain;
  own.uFigMask.value = mask ? 1 : 0;
  own.uFigShade.value.set(light.figShadeTint[0], light.figShadeTint[1], light.figShadeTint[2]);
  own.uSkinPointNear.value.set(light.skinPointNear[0], light.skinPointNear[1], light.skinPointNear[2]);
  own.uSkinPointFar.value.set(light.skinPointFar[0], light.skinPointFar[1], light.skinPointFar[2]);
  own.uSkinSkyNear.value.set(light.skinSkyNear[0], light.skinSkyNear[1], light.skinSkyNear[2]);
  own.uSkinSkyFar.value.set(light.skinSkyFar[0], light.skinSkyFar[1], light.skinSkyFar[2]);
  own.uRimPoint.value.set(light.rimPoint[0], light.rimPoint[1], light.rimPoint[2]);

  useLayoutEffect(() => {
    group.current?.traverse((node) => {
      const mesh = node as THREE.Mesh;
      const material = mesh.material as THREE.MeshBasicMaterial | undefined;
      if (!mesh.isMesh || !material?.map) return;
      const map = material.map;
      own.uFigHead.value.w = mesh.scale.x < 0 ? -1 : 1;
      // Character posts where the head really is this frame, so a dip, a pop or a lean keeps the skin on the skin.
      const head = mesh.userData.head as readonly [number, number] | undefined;
      if (head) {
        own.uFigHeadX.value = head[0];
        own.uFigHead.value.x = head[1];
      }
      const image = map.image as { width: number; height: number };
      own.uFigRatio.value = image.height / image.width;

      const arm = cardArm.current;
      if (arm) {
        // The card takes the drawing's shape and size, lift and spin; only its yaw is its own.
        card.current ??= makeCard(mesh, map);
        const c = card.current;
        if (c.mesh.parent !== arm) arm.add(c.mesh);
        c.mesh.geometry = mesh.geometry;
        c.material.map = map;
        c.distance.map = map;
        c.mesh.position.copy(mesh.position);
        c.mesh.scale.copy(mesh.scale);
        if (mesh.parent) {
          arm.position.copy(mesh.parent.position);
          arm.rotation.copy(mesh.parent.rotation);
        }
      }

      if (material.userData.figure === own) return;
      material.userData.figure = own;
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, own);
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", () => `#include <common>\n${vert}`)
          .replace("#include <begin_vertex>", () => VERT_INJECT + HEAD_SUN_GLSL);
        shader.fragmentShader = shader.fragmentShader
          .replace("#include <map_pars_fragment>", () => `#include <map_pars_fragment>\n${frag}`)
          .replace(OUT, () => `vec3 outgoingLight = figureShade( diffuseColor.rgb, vMapUv );\ndiffuseColor.a *= uFigFade;`);
      };
      material.customProgramCacheKey = () => `rich-figure-${set.id}`;
      material.transparent = true;
      material.needsUpdate = true;
    });
  });

  useEffect(
    () => () => {
      card.current?.material.dispose();
      card.current?.distance.dispose();
      card.current?.mesh.removeFromParent();
      card.current = null;
    },
    [],
  );

  const towardKey = keyLight === "sky" ? Math.atan2(skyDir[0], skyDir[2]) : Math.atan2(light.pointAt[0] - at[0], light.pointAt[2] - at[2]);

  return (
    <>
      <group ref={group}>{children}</group>
      {castCard ? (
        <group position={[at[0], at[1], at[2]]} rotation={[0, towardKey, 0]}>
          <group ref={cardArm} />
        </group>
      ) : null}
      {contact && standing ? <FootContact at={at} yaw={yaw} tint={light.contactTint} feet={feet} /> : null}
      {contact && !standing && set.seatContact ? <ContactSmudges at={at} seat={set.seatContact} tint={light.contactTint} /> : null}
    </>
  );
};
