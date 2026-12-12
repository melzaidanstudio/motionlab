import { createContext, useContext, useMemo } from "react";
import * as THREE from "three";
import { FIGURE_RIG, LIGHT_TUNING, LightPool, LightRig, mixHex, V3 } from "./lighting";
import { applyShadowField, createShadowUniforms, SHADOW_FIELD_GLSL, ShadowField, ShadowUniforms } from "./shadowField";
import { blankTexture, Surface, SURFACE_SPAN, surfaceTexture } from "./surfaces";

/**
 * The painted light model. It replaces flat toon steps on every environment
 * surface: each pixel works out what a white surface looks like at its world
 * position (ambient gradient, smooth key, normal-blend lamp pools), multiplies
 * that by the surface, then lifts blacks to the scene's ink. three's own lights
 * stay in the scene only so their shadow maps can cut into the result.
 */

const MAX_POOLS = 16;

const PARS_VERTEX = /* glsl */ `
varying vec3 vPaintPos;
varying vec3 vPaintN;
varying vec3 vPaintObj;
varying vec3 vPaintObjN;
varying vec4 vPaintClip;
`;

const WORLD_VERTEX = /* glsl */ `
vPaintObj = transformed;
vPaintObjN = objectNormal;
vPaintPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
vPaintN = normalize( mat3( modelMatrix ) * objectNormal );
`;

const PARS_FRAGMENT = /* glsl */ `
#define PAINT_POOLS ${MAX_POOLS}
varying vec3 vPaintPos;
varying vec3 vPaintN;
varying vec3 vPaintObj;
varying vec3 vPaintObjN;
varying vec4 vPaintClip;

${SHADOW_FIELD_GLSL}

uniform vec3 uAmbLow;
uniform vec3 uAmbHigh;
uniform vec2 uAmbSpan;
uniform vec3 uKeyColor;
uniform vec3 uKeyDir;
uniform vec3 uShadowMul;
uniform vec4 uShadowSrc;
uniform vec3 uInk;
uniform vec3 uFlash;
uniform vec4 uPoolPos[ PAINT_POOLS ];
uniform vec4 uPoolColor[ PAINT_POOLS ];
uniform vec4 uPoolShape[ PAINT_POOLS ];
// x form, y wash, z 1 when cast shadows cut this pool, w 1 when the window pattern shapes it, 2 for walls only.
uniform vec4 uPoolWrap[ PAINT_POOLS ];
// x pattern rest, y pattern peak, z how far a slab's lamp is raised for this set.
uniform vec3 uPoolGobo;

uniform sampler2D uSurf;
uniform vec3 uSurfAxis;
uniform vec2 uSurfOffset;
// x repeats per unit, y texture strength, z soft mottling, w 1 for an outline.
uniform vec4 uSurfP;
uniform float uSelfLit;
uniform float uTake;
// rgb what a busy surface settles to out of the lamp's reach, a how far.
uniform vec4 uCalm;

float gPaintShadow = 1.0;

float paintTap( float s ) {
	gPaintShadow = min( gPaintShadow, s );
	return s;
}

float paintHash( vec3 p ) {
	p = fract( p * 0.3183099 + 0.1 );
	p *= 17.0;
	return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) );
}

float paintNoise( vec3 x ) {
	vec3 i = floor( x );
	vec3 f = fract( x );
	f = f * f * ( 3.0 - 2.0 * f );
	return mix(
		mix( mix( paintHash( i ), paintHash( i + vec3( 1, 0, 0 ) ), f.x ),
			mix( paintHash( i + vec3( 0, 1, 0 ) ), paintHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
		mix( mix( paintHash( i + vec3( 0, 0, 1 ) ), paintHash( i + vec3( 1, 0, 1 ) ), f.x ),
			mix( paintHash( i + vec3( 0, 1, 1 ) ), paintHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ),
		f.z );
}

void paintSurface( inout vec3 c ) {
	if ( uSurfP.y > 0.0 ) {
		vec3 on = normalize( vPaintObjN );
		vec3 ax = uSurfAxis;
		vec3 cr = cross( ax, on );
		if ( dot( cr, cr ) < 0.02 ) {
			ax = ax.zxy;
			cr = cross( ax, on );
		}
		cr = normalize( cr );
		vec2 uv = vec2( dot( vPaintObj, ax ), dot( vPaintObj, cr ) ) * uSurfP.x + uSurfOffset;
		c *= mix( vec3( 1.0 ), texture2D( uSurf, uv ).rgb, uSurfP.y );
	}
	if ( uSurfP.z > 0.0 ) {
		float m = paintNoise( vPaintPos * 0.62 ) * 0.62 + paintNoise( vPaintPos * 1.9 + 7.0 ) * 0.38;
		c *= 1.0 + ( m - 0.5 ) * uSurfP.z;
	}
}

vec3 paintShade( vec3 albedo ) {
	vec3 p = vPaintPos;
	vec3 n = normalize( vPaintN );
	if ( ! gl_FrontFacing ) n = - n;
	bool isLine = uSurfP.w > 0.5;
	if ( isLine ) n = vec3( 0.0, 1.0, 0.0 );

	// A face turned from the caster is already dark through its form term.
	vec3 sl = uShadowSrc.w > 0.5 ? normalize( uShadowSrc.xyz - p ) : normalize( uShadowSrc.xyz );
	float shade = mix( 1.0, gPaintShadow, smoothstep( 0.0, 0.2, dot( n, sl ) ) );

	float h = clamp( ( p.y - uAmbSpan.x ) / ( uAmbSpan.y - uAmbSpan.x ), 0.0, 1.0 );
	h = h * h * ( 3.0 - 2.0 * h );
	vec3 field = mix( uAmbLow, uAmbHigh, h );
	field *= 0.8 + 0.2 * ( n.y * 0.5 + 0.5 );
	float key = smoothstep( -0.35, 0.95, dot( n, uKeyDir ) );
	field += uKeyColor * key;

	float occ = occlusionAt( p, uPoolGobo.z, -1.0 ) * keepOutAt( vPaintClip.xy / vPaintClip.w );
	float gobo = goboAt( p );

	vec3 wash = vec3( 0.0 );
	float washAmount = 0.0;
	vec3 moon = vec3( 0.0 );
	float moonAmount = 0.0;
	float lampLit = 0.0;
	for ( int i = 0; i < PAINT_POOLS; i ++ ) {
		vec4 c = uPoolColor[ i ];
		if ( c.a <= 0.0 ) continue;
		vec4 shape = uPoolShape[ i ];
		vec3 d = p - uPoolPos[ i ].xyz;
		vec3 toSource = normalize( - d );
		d.y *= uPoolPos[ i ].w;
		float r = length( d );
		float m = 1.0 - smoothstep( shape.x, shape.y, r );
		float wrap = clamp( dot( n, toSource ) * 0.5 + 0.5, 0.0, 1.0 );
		float open = 1.0 - occ * uPoolWrap[ i ].z;
		m *= mix( 1.0, wrap, uPoolWrap[ i ].x ) * c.a * open;
		lampLit = max( lampLit, m * uPoolWrap[ i ].z );
		float upright = uPoolWrap[ i ].w > 1.5 ? 1.0 - smoothstep( 0.2, 0.6, abs( n.y ) ) : 1.0;
		m *= upright;
		if ( uPoolWrap[ i ].w > 0.5 && uPoolWrap[ i ].w < 1.5 ) {
			m *= uPoolGobo.x;
			// Moonlight has no falloff: the pattern lands at the same strength wherever it reaches.
			moon = c.rgb * 1.8 + 0.08;
			moonAmount = gobo * c.a * uPoolGobo.y;
		}
		// Normal blend: the ambient hue falls away toward the source. Under a flame blue
		// holds on until red and green have risen, so the falloff never goes grey.
		field = mix( field, c.rgb, vec3( m, m, mix( m, m * m, uPoolWrap[ i ].z ) ) );
		float q = r / shape.w;
		field += c.rgb * shape.z / ( 1.0 + q * q ) * wrap * c.a * open;
		// A painted wall holds the light's hue further out than a floor, and loses it going up.
		float spread = ( 1.0 - smoothstep( shape.x, shape.y * ${LIGHT_TUNING.wallWashReach.toFixed(2)}, length( d * vec3( 1.0, ${LIGHT_TUNING.wallWashSquash.toFixed(2)}, 1.0 ) ) ) ) * c.a * open * upright;
		float reach = mix( m, spread * mix( 1.0, wrap, uPoolWrap[ i ].x ), clamp( uTake - 1.0, 0.0, 1.0 ) );
		wash += c.rgb * reach * uPoolWrap[ i ].y * uTake;
		washAmount += reach * uPoolWrap[ i ].y * uTake;
	}
	field = mix( field, moon, clamp( moonAmount, 0.0, 1.0 ) * clamp( dot( n, - uGoboDir.xyz ) * 3.0, 0.0, 1.0 ) );
	field += uFlash;

	// Out of the lamp a loud pattern goes quiet, the way it would in the dark.
	vec3 surface = mix( albedo, uCalm.rgb, uCalm.a * ( 1.0 - smoothstep( 0.0, 0.55, lampLit ) ) );
	vec3 color = surface * field;
	float luma = dot( albedo, vec3( 0.2126, 0.7152, 0.0722 ) );
	color = mix( color, wash / max( washAmount, 0.0001 ) * luma, clamp( washAmount, 0.0, 1.0 ) );
	color = mix( color * uShadowMul, color, shade );
	color = mix( color, albedo, uSelfLit );
	return uInk + color * ( 1.0 - uInk );
}
`;

const TAPS = LIGHT_TUNING.shadowTaps;

/** three's shadow lookups, with more samples so wide penumbras stay smooth. */
const softShadowChunk = () =>
  THREE.ShaderChunk.shadowmap_pars_fragment.replace(
    /shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample\( 0, 5, phi \)[\s\S]*?\) \* 0\.2;/,
    () => `shadow = 0.0;
				for ( int i = 0; i < ${TAPS}; i ++ ) {
					shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, ${TAPS}, phi ) * radius, shadowCoord.z ) );
				}
				shadow /= ${TAPS}.0;`,
  )
    .replace("for ( int i = 0; i < 5; i ++ ) {", () => `for ( int i = 0; i < ${TAPS}; i ++ ) {`)
    .replace("vogelDiskSample( i, 5, phi )", () => `vogelDiskSample( i, ${TAPS}, phi )`)
    .replace("shadow *= 0.2;", () => `shadow /= ${TAPS}.0;`);

const trackedLightsChunk = () =>
  THREE.ShaderChunk.lights_fragment_begin.replace(
    /directLight\.color \*= (\( directLight\.visible && receiveShadow \) \?[^;]*);/g,
    (_, expr: string) => `directLight.color *= paintTap( ${expr} );`,
  );

type Uniforms = ShadowUniforms & {
  uAmbLow: { value: THREE.Color };
  uAmbHigh: { value: THREE.Color };
  uAmbSpan: { value: THREE.Vector2 };
  uKeyColor: { value: THREE.Color };
  uKeyDir: { value: THREE.Vector3 };
  uShadowMul: { value: THREE.Vector3 };
  uShadowSrc: { value: THREE.Vector4 };
  uInk: { value: THREE.Color };
  uFlash: { value: THREE.Color };
  uPoolPos: { value: THREE.Vector4[] };
  uPoolColor: { value: THREE.Vector4[] };
  uPoolShape: { value: THREE.Vector4[] };
  uPoolWrap: { value: THREE.Vector4[] };
  uPoolGobo: { value: THREE.Vector3 };
};

const createUniforms = (): Uniforms => ({
  ...createShadowUniforms(),
  uAmbLow: { value: new THREE.Color() },
  uAmbHigh: { value: new THREE.Color() },
  uAmbSpan: { value: new THREE.Vector2() },
  uKeyColor: { value: new THREE.Color() },
  uKeyDir: { value: new THREE.Vector3() },
  uShadowMul: { value: new THREE.Vector3() },
  uShadowSrc: { value: new THREE.Vector4() },
  uInk: { value: new THREE.Color() },
  uFlash: { value: new THREE.Color() },
  uPoolPos: { value: Array.from({ length: MAX_POOLS }, () => new THREE.Vector4()) },
  uPoolColor: { value: Array.from({ length: MAX_POOLS }, () => new THREE.Vector4()) },
  uPoolShape: { value: Array.from({ length: MAX_POOLS }, () => new THREE.Vector4()) },
  uPoolWrap: { value: Array.from({ length: MAX_POOLS }, () => new THREE.Vector4()) },
  uPoolGobo: { value: new THREE.Vector3() },
});

/** sRGB multiplier to the linear value the shader works in. */
const linear = (v: number) => Math.pow(v, 2.2);

const FLASH = new THREE.Color("#BFCBFF");

type Live = {
  readonly rig: LightRig;
  readonly pools: readonly LightPool[];
  readonly flash: number;
  readonly shadowSrc: [number, number, number, number];
  readonly field?: ShadowField;
};

const applyRig = (u: Uniforms, { rig, pools, flash, shadowSrc, field }: Live) => {
  applyShadowField(u, field);
  u.uPoolGobo.value.set(field?.gobo?.rest ?? 1, field?.gobo?.peak ?? 1, field?.slab?.lift ?? 0);
  u.uAmbLow.value.set(rig.ambient.low);
  u.uAmbHigh.value.set(rig.ambient.high);
  u.uAmbSpan.value.set(rig.ambient.lowY, rig.ambient.highY);
  u.uKeyColor.value.set(rig.key.color).multiplyScalar(rig.key.power);
  u.uKeyDir.value.set(rig.key.dir[0], rig.key.dir[1], rig.key.dir[2]).normalize();
  u.uShadowMul.value.set(linear(rig.shadow[0]), linear(rig.shadow[1]), linear(rig.shadow[2]));
  u.uShadowSrc.value.set(shadowSrc[0], shadowSrc[1], shadowSrc[2], shadowSrc[3]);
  u.uInk.value.set(rig.ink);
  u.uFlash.value.copy(FLASH).multiplyScalar(flash * 1.6);
  const scratch = new THREE.Color();
  for (let i = 0; i < MAX_POOLS; i++) {
    const p = pools[i];
    if (!p) {
      u.uPoolColor.value[i].set(0, 0, 0, 0);
      continue;
    }
    scratch.set(p.color).multiplyScalar(p.gain ?? 1);
    u.uPoolPos.value[i].set(p.pos[0], p.pos[1], p.pos[2], p.squash ?? 1);
    u.uPoolColor.value[i].set(scratch.r, scratch.g, scratch.b, p.strength);
    u.uPoolShape.value[i].set(p.hold, p.reach, p.core ?? 0, p.coreRadius ?? 1);
    u.uPoolWrap.value[i].set(p.form ?? 0.7, p.wash ?? 0, p.id === "lamp" ? 1 : 0, p.id === "window" ? 1 : p.id === "lamp-wall" ? 2 : 0);
  }
};

export type RigUniforms = Uniforms;

type RigState = { readonly rig: LightRig; readonly pools: readonly LightPool[]; readonly uniforms: Uniforms };

const fallbackUniforms = createUniforms();
applyRig(fallbackUniforms, {
  rig: FIGURE_RIG,
  pools: FIGURE_RIG.pools,
  flash: 0,
  shadowSrc: [...LIGHT_TUNING.lampShadowPos, 1],
});

const RigContext = createContext<RigState>({ rig: FIGURE_RIG, pools: FIGURE_RIG.pools, uniforms: fallbackUniforms });

export const useRig = () => useContext(RigContext).rig;

/** The whole light state of this scene, with the pools the scene added. */
export const useRigState = () => useContext(RigContext);

type ProviderProps = {
  readonly rig: LightRig;
  /** Pools the scene adds on top of the rig's own, such as lit doors or the torch. */
  readonly pools?: readonly LightPool[];
  /** Lightning, 0 to 1. Exactly 0 outside the strike. */
  readonly flash?: number;
  /**
   * The light whose shadow map counts. w = 1 for a point at xyz, w = 0 for a
   * direction. Set to match the shadow light in the scene.
   */
  readonly shadowSrc: [number, number, number, number];
  /** Painted cast shadows and the window pattern. Leave out for a scene that uses shadow maps only. */
  readonly field?: ShadowField;
  readonly children: React.ReactNode;
};

/** Put around everything inside a ThreeCanvas. Uniforms update while rendering, so FrameSync always sees this frame. */
export const RigProvider: React.FC<ProviderProps> = ({ rig, pools = [], flash = 0, shadowSrc, field, children }) => {
  const uniforms = useMemo(createUniforms, []);
  const all = [...rig.pools, ...pools];
  applyRig(uniforms, { rig, pools: all, flash, shadowSrc, field });
  const key = all.map((p) => `${p.id}${p.pos.join()}${p.strength}`).join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(() => ({ rig, pools: all, uniforms }), [rig, uniforms, key]);
  return <RigContext.Provider value={value}>{children}</RigContext.Provider>;
};

type PaintProps = {
  readonly color?: string;
  readonly map?: THREE.Texture | null;
  /** Painted detail multiplied over the colour. */
  readonly surface?: Surface | null;
  /** 0 to 1. How strongly the painted detail shows. */
  readonly strength?: number;
  /** Direction the picture's width runs along, in the object's own space. */
  readonly axis?: V3;
  /** Soft large-scale tone variation, 0 to about 0.5. */
  readonly mottle?: number;
  /**
   * Multiplies each pool's wash. Painted walls take the light's own hue instead of
   * multiplying it: mint times amber is grey, a mint wall by a lamp is amber.
   */
  readonly take?: number;
  /** Shifts the picture, so two boards do not match. */
  readonly seed?: number;
  /** Colour a busy surface settles toward outside the lamp's pool, and how far, 0 to 1. */
  readonly calm?: readonly [string, number];
  /** 0 to 1. Shows the surface's own colour regardless of light: signs, screens. */
  readonly selfLit?: number;
  /** Outline hull: lit by pools but with no form of its own. */
  readonly line?: boolean;
  readonly side?: THREE.Side;
  readonly transparent?: boolean;
  readonly opacity?: number;
};

const cacheKey = () => "paint-v2";

/** The one surface material for the environment. */
export const Paint: React.FC<PaintProps> = ({
  color = "#ffffff",
  map = null,
  surface = null,
  strength = 0.8,
  axis = [1, 0, 0],
  mottle = 0,
  take = 1,
  seed = 0,
  calm,
  selfLit = 0,
  line = false,
  side = THREE.FrontSide,
  transparent = false,
  opacity = 1,
}) => {
  const { uniforms } = useContext(RigContext);
  const own = useMemo(
    () => ({
      uSurf: { value: blankTexture() as THREE.Texture },
      uSurfAxis: { value: new THREE.Vector3(1, 0, 0) },
      uSurfOffset: { value: new THREE.Vector2() },
      uSurfP: { value: new THREE.Vector4() },
      uSelfLit: { value: 0 },
      uTake: { value: 1 },
      uCalm: { value: new THREE.Vector4() },
    }),
    [],
  );
  own.uSurf.value = surface ? surfaceTexture(surface) : blankTexture();
  own.uSurfAxis.value.set(axis[0], axis[1], axis[2]).normalize();
  own.uSurfOffset.value.set(seed * 0.37, seed * 0.61);
  own.uSurfP.value.set(surface ? 1 / SURFACE_SPAN[surface] : 1, surface ? strength : 0, mottle, line ? 1 : 0);
  own.uSelfLit.value = selfLit;
  own.uTake.value = take;
  if (calm) {
    const tone = new THREE.Color(calm[0]);
    own.uCalm.value.set(tone.r, tone.g, tone.b, calm[1]);
  } else {
    own.uCalm.value.set(0, 0, 0, 0);
  }

  const compile = useMemo(
    () => (shader: THREE.WebGLProgramParametersWithUniforms) => {
      Object.assign(shader.uniforms, uniforms, own);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", () => `#include <common>\n${PARS_VERTEX}`)
        .replace("#include <begin_vertex>", () => `#include <begin_vertex>\n${WORLD_VERTEX}`)
        .replace("#include <project_vertex>", () => "#include <project_vertex>\nvPaintClip = gl_Position;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", () => `#include <common>\n${PARS_FRAGMENT}`)
        .replace("#include <shadowmap_pars_fragment>", softShadowChunk)
        .replace("#include <lights_fragment_begin>", trackedLightsChunk)
        .replace("#include <color_fragment>", () => "#include <color_fragment>\npaintSurface( diffuseColor.rgb );")
        .replace(
          "vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;",
          () => "vec3 outgoingLight = paintShade( diffuseColor.rgb );",
        );
    },
    [uniforms, own],
  );

  return (
    <meshLambertMaterial
      color={color}
      map={map}
      side={side}
      transparent={transparent}
      opacity={opacity}
      onBeforeCompile={compile}
      customProgramCacheKey={cacheKey}
    />
  );
};

/** Colour for a prop's outline: lighter and warmer than ink, in the surface's own family. */
export const useLineColor = (surfaceColor: string) => {
  const rig = useRig();
  return mixHex(surfaceColor, rig.ink, rig.lineMix);
};

const SKY_VERTEX = /* glsl */ `
varying vec3 vDir;
void main() {
	vDir = normalize( position );
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`;

const SKY_FRAGMENT = /* glsl */ `
varying vec3 vDir;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uLow;
uniform float uFlashSky;
void main() {
	float y = clamp( vDir.y, -0.05, 0.7 );
	vec3 c = mix( uLow, uMid, smoothstep( -0.02, 0.2, y ) );
	c = mix( c, uTop, smoothstep( 0.14, 0.62, y ) );
	c += vec3( 0.74, 0.8, 1.0 ) * uFlashSky;
	gl_FragColor = vec4( c, 1.0 );
	#include <colorspace_fragment>
}
`;

/** A vertical gradient with at least two hues, centred on the camera. */
export const SkyDome: React.FC<{ readonly at: V3; readonly flash?: number }> = ({ at, flash = 0 }) => {
  const rig = useRig();
  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color() },
      uMid: { value: new THREE.Color() },
      uLow: { value: new THREE.Color() },
      uFlashSky: { value: 0 },
    }),
    [],
  );
  uniforms.uTop.value.set(rig.sky[0]);
  uniforms.uMid.value.set(rig.sky[1]);
  uniforms.uLow.value.set(rig.sky[2]);
  uniforms.uFlashSky.value = flash * 0.55;
  return (
    <mesh position={at} frustumCulled={false} renderOrder={-10}>
      <sphereGeometry args={[60, 24, 16]} />
      <shaderMaterial
        vertexShader={SKY_VERTEX}
        fragmentShader={SKY_FRAGMENT}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  );
};
