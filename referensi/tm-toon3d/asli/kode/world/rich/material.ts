import * as THREE from "three";
import { RichMat } from "./kit";
import { glslNum } from "./set";

/**
 * Lambert, lit by real three.js lights with real shadow maps, plus two painted layers:
 * corners and edges wear pale where hands and brooms have rubbed them (from the part's
 * own measured edge distance), and grime gathers near the floor and high on the walls.
 * Two optional calming layers: `quiet` flattens a pattern, `nearLamp` takes the albedo
 * down beside the point source so nothing under it burns out.
 */

/** Wind in the leaves: strength in world units, and the clock. Shared by every surface. */
export const LEAF_WIND = { value: new THREE.Vector2(0, 0) };

const VERT_PARS = /* glsl */ `
attribute float aSway;
uniform vec2 uLeaf;
attribute vec4 aFace;
varying vec4 vFace;
varying vec3 vRichPos;
`;

const FRAG_PARS = /* glsl */ `
varying vec4 vFace;
varying vec3 vRichPos;
uniform vec3 uRichP;
uniform vec3 uRichPointPos;

float richHash( vec3 p ) {
	p = fract( p * 0.3183099 + 0.1 );
	p *= 17.0;
	return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) );
}
float richNoise( vec3 x ) {
	vec3 i = floor( x );
	vec3 f = fract( x );
	f = f * f * ( 3.0 - 2.0 * f );
	return mix(
		mix( mix( richHash( i ), richHash( i + vec3( 1, 0, 0 ) ), f.x ),
			mix( richHash( i + vec3( 0, 1, 0 ) ), richHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
		mix( mix( richHash( i + vec3( 0, 0, 1 ) ), richHash( i + vec3( 1, 0, 1 ) ), f.x ),
			mix( richHash( i + vec3( 0, 1, 1 ) ), richHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ),
		f.z );
}
`;

/**
 * Albedo toward a flat mean. Three reasons, the largest wins: near the lens, by distance
 * from the point source, and a floor everywhere. The pattern dies, the value stays.
 */
const FRAG_QUIET = /* glsl */ `
uniform vec3 uRichQuiet;
uniform vec2 uRichQuietB;
uniform vec3 uRichQuietMean;
`;
const QUIET_BODY = /* glsl */ `
{
	float quietDist = length( vRichPos - cameraPosition );
	float quietNear = uRichQuiet.z * ( 1.0 - smoothstep( uRichQuiet.x, uRichQuiet.y, quietDist ) );
	float quietFar = uRichQuietB.y * smoothstep( 1.5, 4.5, length( vRichPos - uRichPointPos ) );
	float quiet = max( uRichQuietB.x, max( quietNear, quietFar ) );
	diffuseColor.rgb = mix( diffuseColor.rgb, uRichQuietMean * diffuse, quiet );
}
`;

/** How far around the point source the near-lamp clamp reaches, world units. */
const NEAR_LAMP_REACH = "1.15";
const NEAR_LAMP_PARS = /* glsl */ `
uniform float uRichNearLamp;
`;
const NEAR_LAMP_BODY = /* glsl */ `
{
	vec3 toLamp = vRichPos - uRichPointPos;
	float nearK = smoothstep( 0.0, 1.0, clamp( dot( toLamp, toLamp ) / ( ${NEAR_LAMP_REACH} * ${NEAR_LAMP_REACH} ), 0.0, 1.0 ) );
	diffuseColor.rgb *= mix( 1.0 - uRichNearLamp, 1.0, nearK );
}
`;

/**
 * Form: the top plane of a thing is its light, its sides are the middle value, its
 * underside the dark. Sides and undersides take a share of whatever light is there, in
 * any rig, and the point source lifts the sides that face away from it by a little of
 * what reaches that spot, so a side beside a lamp never falls to plain black while a
 * far corner still goes dark. Only for things standing in the room: anything lying on a
 * wall or up in the ceiling is left alone.
 */
/** Under a moon, a torch or a sign, what a thing is made of reads by its value more than its colour. */
const MONO_PARS = /* glsl */ `
uniform float uRichMono;
`;
const MONO_BODY = /* glsl */ `
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), uRichMono );
`;

const FORM_PARS = /* glsl */ `
uniform vec4 uRichForm;
uniform vec3 uRichKey;
uniform vec2 uRichKeyFall;
uniform vec4 uRichRoom;
uniform float uRichCeil;
uniform vec3 uRichAmb;
uniform float uRichGlint;
`;
const FORM_BODY = /* glsl */ `
{
	vec3 formN = inverseTransformDirection( normal, viewMatrix );
	float wallGap = min( min( vRichPos.x - uRichRoom.x, uRichRoom.y - vRichPos.x ), min( vRichPos.z - uRichRoom.z, uRichRoom.w - vRichPos.z ) );
	float shell = max( 1.0 - smoothstep( 0.05, 0.12, wallGap ), smoothstep( uRichCeil - 0.32, uRichCeil - 0.22, vRichPos.y ) );
	float formAmount = uRichForm.x * ( 1.0 - shell );
	float formTop = smoothstep( 0.1, 0.8, formN.y );
	float formUnder = smoothstep( 0.1, 0.8, - formN.y );
	float formTone = mix( mix( mix( 1.0, uRichForm.y, formAmount ), 1.0, formTop ), mix( 1.0, uRichForm.z, formAmount ), formUnder );
	reflectedLight.directDiffuse *= formTone;
	reflectedLight.indirectDiffuse *= formTone;
	vec3 toKey = uRichPointPos - vRichPos;
	float keyDist = length( toKey );
	float keyFall = 1.0 / max( pow( keyDist, uRichKeyFall.x ), 0.01 );
	if ( uRichKeyFall.y > 0.0 ) keyFall *= pow2( saturate( 1.0 - pow4( keyDist / uRichKeyFall.y ) ) );
	// What a top plane at this spot takes from the point source, before any shadow.
	vec3 topLight = uRichKey * keyFall * max( toKey.y / keyDist, 0.0 );
	// A side gets a share of it back, as if bounced off whatever is lit around it.
	reflectedLight.indirectDiffuse += topLight * uRichForm.w * formAmount * ( 1.0 - formTop ) * BRDF_Lambert( material.diffuseColor );
	// A lip of light just under the top edge of a side, past the ink line: what a small chamfer catches.
	float lipGap = vFace.w - vFace.y;
	float lipPx = max( fwidth( vFace.y ), 0.00008 );
	float lip = smoothstep( 2.6 * lipPx, 3.6 * lipPx, lipGap ) * ( 1.0 - smoothstep( 4.6 * lipPx, 6.4 * lipPx, lipGap ) );
	lip *= ( 1.0 - formTop ) * ( 1.0 - formUnder ) * ( 0.5 + richNoise( vRichPos * 9.0 ) );
	reflectedLight.directDiffuse += ( topLight + uRichAmb ) * lip * uRichGlint * formAmount * BRDF_Lambert( material.diffuseColor );
}
`;

const FRAG_MAP = /* glsl */ `
{
	float wearWidth = uRichP.x;
	float grimeAmount = uRichP.y;
	float mottle = uRichP.z;
	vec3 wp = vRichPos;
	if ( wearWidth > 0.0 ) {
		float edge = min( min( vFace.x, vFace.z - vFace.x ), min( vFace.y, vFace.w - vFace.y ) );
		float n = richNoise( wp * 11.0 );
		float worn = 1.0 - smoothstep( 0.0, wearWidth * ( 0.4 + 1.4 * n ), edge );
		diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * 1.45 + vec3( 0.05, 0.04, 0.03 ), worn * 0.62 );
	}
	if ( mottle > 0.0 ) {
		float m = richNoise( wp * 1.7 ) * 0.6 + richNoise( wp * 5.3 + 3.0 ) * 0.4;
		diffuseColor.rgb *= 1.0 + ( m - 0.5 ) * mottle;
	}
	if ( grimeAmount > 0.0 ) {
		float low = 1.0 - smoothstep( 0.0, 0.85, wp.y );
		float high = smoothstep( 2.6, 3.7, wp.y );
		float n = richNoise( wp * 3.1 + 11.0 );
		diffuseColor.rgb *= 1.0 - grimeAmount * ( 0.55 * low + 0.7 * high ) * ( 0.55 + 0.9 * n );
	}
}
`;

export type RichQuiet = {
  /** Full `amount` inside `near`, none beyond `far`, by distance from the lens. */
  readonly near: number;
  readonly far: number;
  readonly amount: number;
  /** The flat colour a pattern settles toward. */
  readonly mean: string;
  /** Calm at any distance. */
  readonly base?: number;
  /** Calm by distance from the point source. */
  readonly away?: number;
};

/** Set once per canvas and updated every frame: what the form term needs to know about this frame's light. */
export type RichFormShared = {
  /** x, y and z are the point source's colour times its power. */
  readonly key: THREE.IUniform;
  /** x decay, y reach. */
  readonly keyFall: THREE.IUniform;
  /** x side tone, y under tone, z lift. */
  readonly tones: THREE.IUniform;
  /** left, right, back, front walls. */
  readonly room: THREE.IUniform;
  readonly ceiling: THREE.IUniform;
  /** What a top plane takes from the sky side of the hemisphere, for the lip of light on an edge. */
  readonly ambient: THREE.IUniform;
  /** How much of the top's light the lip on a side's upper edge shows. */
  readonly glint: THREE.IUniform;
  /** 0 to 1, how far every surface goes toward its own value. */
  readonly mono: THREE.IUniform;
};

export type RichOpts = {
  readonly map: THREE.Texture | null;
  /** How far worn edges reach, in world units. */
  readonly wear?: number;
  readonly grime?: number;
  readonly mottle?: number;
  readonly basic?: boolean;
  readonly side?: THREE.Side;
  /** Moves the part by this much, most at the bottom. For the curtains. */
  readonly sway?: THREE.IUniform;
  /** Where the point source is this frame. Shared by every material of a set. */
  readonly pointPos: THREE.IUniform;
  readonly quiet?: RichQuiet;
  /** 0 to 1, how much albedo drops inside about 0.9 units of the point source. */
  readonly nearLamp?: number;
  /** A second map the rig can fade to, for the day sky. */
  readonly dayMap?: THREE.Texture;
  /** 0 the map, 1 the day map. */
  readonly dayMix?: THREE.IUniform;
  /** 0 to 1, how much the form term shapes this surface. */
  readonly form?: number;
  readonly formShared?: RichFormShared;
  /** World units per repeat of the map, read from world x and z, for a big plane with no uvs. Two samples blended by noise hide the repeat. */
  readonly worldTile?: number;
  /** Scales the grime high on the walls. 0 outdoors, where a tall wall is not a dirty one. Default 1. */
  readonly grimeHigh?: number;
};

/** The surfaces' material settings. A set adds to these through its matOpts. */
export const DEFAULT_OPTS: Readonly<Partial<Record<RichMat, Partial<RichOpts>>>> = {
  wood: { wear: 0.016, grime: 0.55, mottle: 0.4, form: 1 },
  plaster: { wear: 0, grime: 0.7, mottle: 0.5 },
  floor: { wear: 0.006, grime: 0.38, mottle: 0.34 },
  glaze: { wear: 0.005, grime: 0.42, mottle: 0.2, nearLamp: 0.7, form: 0.6 },
  metal: { wear: 0.01, grime: 0.2, mottle: 0.2, nearLamp: 0.8, form: 0.8 },
  plastic: { wear: 0.006, grime: 0.25, mottle: 0.2, nearLamp: 0.7, form: 0.8 },
  cloth: { wear: 0, grime: 0.2, mottle: 0.2, nearLamp: 0.82, form: 1 },
  curtain: { wear: 0, grime: 0.15, mottle: 0.25, side: THREE.DoubleSide },
  paper: { wear: 0, grime: 0, mottle: 0.2 },
  decal1: { wear: 0, grime: 0, mottle: 0.1 },
  decal2: { wear: 0, grime: 0, mottle: 0.1 },
  decal3: { wear: 0, grime: 0, mottle: 0.2 },
  ware: { wear: 0, grime: 0.1, mottle: 0.12, nearLamp: 0.85, form: 0.6 },
  sky: { basic: true, wear: 0, grime: 0, mottle: 0 },
  glass: { wear: 0, grime: 0, mottle: 0 },
  ground: { wear: 0, grime: 0, mottle: 0.4, worldTile: 7 },
  road: { wear: 0, grime: 0, mottle: 0.3, worldTile: 9 },
  roof: { wear: 0, grime: 0.18, mottle: 0.4, grimeHigh: 0, form: 0.4 },
};

/** A tiled plane from world position, sampled twice at different scales so the repeat never reads. */
const WORLD_TILE_BODY = (tile: number) => /* glsl */ `
{
	vec2 tileQ = vRichPos.xz / ${glslNum(tile)};
	vec3 tileA = texture2D( map, tileQ ).rgb;
	vec3 tileB = texture2D( map, mat2( 0.8, -0.6, 0.6, 0.8 ) * tileQ * 0.63 + 0.37 ).rgb;
	float tileMix = smoothstep( 0.3, 0.7, richNoise( vec3( tileQ.x * 3.1, 1.7, tileQ.y * 3.1 ) ) );
	diffuseColor.rgb = diffuse * mix( tileA, tileB, tileMix );
}
`;

const formVector = new THREE.Vector4();

export const richMaterial = ({ map, wear = 0.02, grime = 0.5, mottle = 0.3, basic = false, side = THREE.FrontSide, sway, pointPos, quiet, nearLamp = 0, dayMap, dayMix, form = 0, formShared, worldTile = 0, grimeHigh = 1 }: RichOpts) => {
  const formOn = form > 0 && !basic && Boolean(formShared);
  const params = {
    map: map ?? undefined,
    vertexColors: true,
    side,
  };
  const material = basic ? new THREE.MeshBasicMaterial({ ...params, toneMapped: false }) : new THREE.MeshLambertMaterial(params);
  const key = `rich-${basic}-${wear}-${grime}-${mottle}-${sway ? "s" : ""}-${quiet ? `${quiet.near},${quiet.far},${quiet.amount},${quiet.base ?? 0},${quiet.away ?? 0}` : ""}-${nearLamp}-${dayMap ? "d" : ""}-${formOn ? form : 0}-${formShared && !basic ? "m" : ""}-${worldTile}-${grimeHigh}`;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRichP = { value: new THREE.Vector3(wear, grime, mottle) };
    shader.uniforms.uRichPointPos = pointPos;
    shader.uniforms.uLeaf = LEAF_WIND;
    if (formShared && !basic) shader.uniforms.uRichMono = formShared.mono;
    if (formOn && formShared) {
      // x is this surface's amount; the rest follows the rig.
      const tones = formShared.tones;
      shader.uniforms.uRichForm = {
        get value() {
          return formVector.set(form, tones.value.x, tones.value.y, tones.value.z);
        },
      };
      shader.uniforms.uRichKey = formShared.key;
      shader.uniforms.uRichKeyFall = formShared.keyFall;
      shader.uniforms.uRichRoom = formShared.room;
      shader.uniforms.uRichCeil = formShared.ceiling;
      shader.uniforms.uRichAmb = formShared.ambient;
      shader.uniforms.uRichGlint = formShared.glint;
    }
    if (sway) shader.uniforms.uSway = sway;
    if (quiet) {
      shader.uniforms.uRichQuiet = { value: new THREE.Vector3(quiet.near, quiet.far, quiet.amount) };
      shader.uniforms.uRichQuietB = { value: new THREE.Vector2(quiet.base ?? 0, quiet.away ?? 0) };
      shader.uniforms.uRichQuietMean = { value: new THREE.Color(quiet.mean) };
    }
    if (nearLamp > 0) shader.uniforms.uRichNearLamp = { value: nearLamp };
    if (dayMap && dayMix) {
      shader.uniforms.uRichDay = { value: dayMap };
      shader.uniforms.uRichDayMix = dayMix;
    }
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", () => `#include <common>\n${VERT_PARS}${sway ? "\nuniform vec2 uSway;" : ""}`)
      .replace(
        "#include <begin_vertex>",
        () =>
          `#include <begin_vertex>
${sway ? "transformed.xz += uSway * ( 2.8 - position.y ) * 0.32;" : ""}
if ( aSway > 0.0 ) {
	float leafAt = position.x * 0.5 + position.z * 0.37;
	// The tip answers after the stem, and the leaflets flutter.
	float leafLag = aSway * 1.5;
	transformed.x += aSway * uLeaf.x * sin( uLeaf.y + leafAt - leafLag );
	transformed.z += aSway * uLeaf.x * 0.7 * cos( uLeaf.y * 0.83 + leafAt * 1.6 - leafLag );
	transformed.y += aSway * uLeaf.x * ( 0.4 * sin( uLeaf.y * 1.31 + leafAt * 0.7 - leafLag ) + 0.1 * sin( uLeaf.y * 3.7 + position.x * 7.0 + position.z * 9.0 ) );
}
vFace = aFace;
vRichPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", () => `#include <common>\n${FRAG_PARS}${quiet ? FRAG_QUIET : ""}${nearLamp > 0 ? NEAR_LAMP_PARS : ""}${formShared && !basic ? MONO_PARS : ""}${formOn ? FORM_PARS : ""}${dayMap ? "uniform sampler2D uRichDay;\nuniform float uRichDayMix;" : ""}`)
      .replace("#include <map_fragment>", () => `#include <map_fragment>\n${worldTile > 0 ? WORLD_TILE_BODY(worldTile) : ""}${dayMap ? "diffuseColor.rgb = mix( diffuseColor.rgb, diffuse * texture2D( uRichDay, vMapUv ).rgb, uRichDayMix );" : ""}${quiet ? QUIET_BODY : ""}${FRAG_MAP.replace("0.7 * high", `${glslNum(0.7 * grimeHigh)} * high`)}${nearLamp > 0 ? NEAR_LAMP_BODY : ""}${formShared && !basic ? MONO_BODY : ""}`)
      .replace("#include <aomap_fragment>", () => `${formOn ? FORM_BODY : ""}\n#include <aomap_fragment>`);
  };
  material.customProgramCacheKey = () => key;
  return material;
};

/**
 * The pass that feeds the ink lines: normal, line id and line weight of every kit part,
 * rendered once more with no lighting.
 */
export const makeIdentMaterial = () =>
  new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
attribute vec2 aIdent;
varying vec3 vN;
varying vec2 vI;
void main() {
	vN = normalize( mat3( viewMatrix ) * normalize( mat3( modelMatrix ) * normal ) );
	vI = aIdent;
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`,
    fragmentShader: /* glsl */ `
varying vec3 vN;
varying vec2 vI;
void main() {
	vec3 n = normalize( vN );
	if ( ! gl_FrontFacing ) n = - n;
	gl_FragColor = vec4( n.xy * 0.5 + 0.5, vI.x, vI.y );
}
`,
  });
