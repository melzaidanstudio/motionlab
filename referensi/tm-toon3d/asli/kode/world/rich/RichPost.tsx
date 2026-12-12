import { useFrame, useThree } from "@react-three/fiber";
import { noise2D } from "@remotion/noise";
import { useCallback, useEffect, useLayoutEffect, useMemo } from "react";
import { useCurrentFrame, useRemotionEnvironment } from "remotion";
import * as THREE from "three";
import { LightState } from "./light";
import { makeIdentMaterial } from "./material";
import { goboGlsl, SetDef, skyDirOf } from "./set";

/**
 * The picture after the 3D: a chain of full-screen passes driven from the frame number.
 *
 * 1. Scene, multisampled, in linear light.
 * 2. Kit parts again with no lighting: normal + line id + weight, for ink lines.
 * 3. At half size: contact darkening from depth, the sky's real volume, the lamp's haze.
 * 4. At quarter size: bloom of what is brighter than paint.
 * 5. Composite in linear light: ink, contact, volume, bloom, haze.
 * 6. Depth of field in two passes, then the grade.
 *
 * Replaces FrameSync. Exposes effect toggles so the cost of each can be measured.
 */

export type PostToggles = {
  readonly ink?: boolean;
  readonly ao?: boolean;
  readonly volume?: boolean;
  readonly bloom?: boolean;
  readonly dof?: boolean;
};

const FULL_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
	vUv = uv;
	gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`;

const DEPTH_FN = /* glsl */ `
uniform float uNear;
uniform float uFar;
float linZ( float d ) {
	float z = d * 2.0 - 1.0;
	return ( 2.0 * uNear * uFar ) / ( uFar + uNear - z * ( uFar - uNear ) );
}
`;

/** Half size: R contact darkening, G sky light in the air, B point source haze. */
const volumeFrag = (set: SetDef) => /* glsl */ `
varying vec2 vUv;
uniform sampler2D tDepth;
uniform vec3 uCamPos;
uniform mat4 uInvViewProj;
uniform vec2 uPx;
uniform vec3 uDrift;
uniform float uProjY;
uniform vec3 uPointPos;
// A torch: xyz where it points, w cosine of the cone's edge. w over 1.5 is an all-round source.
uniform vec4 uCone;
uniform float uConeIn;
${DEPTH_FN}
${goboGlsl(set)}

float ign( vec2 c ) {
	return fract( 52.9829189 * fract( dot( c, vec2( 0.06711056, 0.00583715 ) ) ) );
}
vec3 worldAt( vec2 uv, float d ) {
	vec4 clip = vec4( uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0 );
	vec4 w = uInvViewProj * clip;
	return w.xyz / w.w;
}
float hash3( vec3 p ) {
	p = fract( p * 0.3183099 + 0.1 );
	p *= 17.0;
	return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) );
}
float noise3( vec3 x ) {
	vec3 i = floor( x );
	vec3 f = fract( x );
	f = f * f * ( 3.0 - 2.0 * f );
	return mix(
		mix( mix( hash3( i ), hash3( i + vec3( 1, 0, 0 ) ), f.x ),
			mix( hash3( i + vec3( 0, 1, 0 ) ), hash3( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
		mix( mix( hash3( i + vec3( 0, 0, 1 ) ), hash3( i + vec3( 1, 0, 1 ) ), f.x ),
			mix( hash3( i + vec3( 0, 1, 1 ) ), hash3( i + vec3( 1, 1, 1 ) ), f.x ), f.y ),
		f.z );
}

void main() {
	float d = texture2D( tDepth, vUv ).x;
	vec3 end = worldAt( vUv, d );
	vec3 ro = uCamPos;
	vec3 rd = normalize( end - ro );
	float tMax = min( length( end - ro ), 16.0 );
	const int STEPS = 22;
	float dt = tMax / float( STEPS );
	float jitter = ign( gl_FragCoord.xy );
	float skyLit = 0.0;
	float pointLit = 0.0;
	for ( int i = 0; i < STEPS; i ++ ) {
		vec3 s = ro + rd * ( float( i ) + jitter ) * dt;
		if ( outsideSet( s ) ) continue;
		float b = skyShaft( s, 0.16 );
		if ( b > 0.0 ) {
			float dust = 0.55 + 0.9 * noise3( s * 1.6 + uDrift );
			skyLit += b * dust * dt * smoothstep( 1.4, 4.2, float( i + 1 ) * dt ) * ( 1.0 - 0.72 * smoothstep( 0.0, 7.0, skyDepth( s ) ) );
		}
		vec3 toL = s - uPointPos;
		float r2 = dot( toL, toL );
		if ( uCone.w > 1.5 ) {
			pointLit += dt / ( 1.0 + r2 * 2.6 );
		} else {
			// A beam: only inside the cone, thinning with distance, with dust in it. Faded near
			// the lens so a camera standing in the beam does not look through fog.
			float along = dot( toL / max( sqrt( r2 ), 0.0001 ), uCone.xyz );
			float spot = smoothstep( uCone.w, uConeIn, along );
			if ( spot > 0.0 ) pointLit += spot * ( 0.55 + 0.9 * noise3( s * 1.9 + uDrift ) ) * dt * smoothstep( 0.4, 1.5, float( i + 1 ) * dt ) / ( 1.0 + r2 * 0.32 );
		}
	}

	// Contact darkening: a small spiral of depth taps around each pixel.
	float zc = linZ( d );
	float occ = 0.0;
	if ( d < 1.0 ) {
		float radiusPx = clamp( uProjY * 0.24 / zc, 2.0, 70.0 );
		const int TAPS = 14;
		float rot = ign( gl_FragCoord.xy + 13.0 ) * 6.2832;
		vec2 dzdx = vec2( dFdx( zc ), dFdy( zc ) );
		float maxStep = max( abs( dzdx.x ), abs( dzdx.y ) ) * radiusPx * 0.6;
		for ( int i = 0; i < TAPS; i ++ ) {
			float a = float( i ) * 2.39996 + rot;
			float rr = sqrt( ( float( i ) + 0.5 ) / float( TAPS ) );
			vec2 off = vec2( cos( a ), sin( a ) ) * rr * radiusPx * uPx;
			float zs = linZ( texture2D( tDepth, vUv + off ).x );
			float diff = zc - zs - maxStep - 0.012;
			float range = 1.0 - smoothstep( 0.2, 0.75, diff );
			occ += smoothstep( 0.0, 0.1, diff ) * range;
		}
		occ /= float( TAPS );
	}
	gl_FragColor = vec4( occ, skyLit, pointLit, 1.0 );
}
`;

const BLOOM_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tColor;
uniform vec2 uDir;
uniform float uThreshold;
void main() {
	vec3 sum = vec3( 0.0 );
	float total = 0.0;
	for ( int i = -7; i <= 7; i ++ ) {
		float t = float( i ) / 7.0;
		float w = exp( - t * t * 2.5 );
		vec3 c = texture2D( tColor, vUv + uDir * float( i ) ).rgb;
		if ( uThreshold > 0.0 ) {
			float l = max( c.r, max( c.g, c.b ) );
			c *= smoothstep( uThreshold, uThreshold + 0.6, l );
		}
		sum += c * w;
		total += w;
	}
	gl_FragColor = vec4( sum / total, 1.0 );
}
`;

const COMPOSITE_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform sampler2D tIdent;
uniform sampler2D tIdentDepth;
uniform sampler2D tVolume;
uniform sampler2D tBloom;
uniform sampler2D tBloomMid;
uniform sampler2D tBloomWide;
uniform vec2 uPx;
uniform vec3 uInkTint;
uniform vec3 uHaze;
uniform float uHazeMix;
uniform vec3 uAirSky;
uniform vec3 uAirPoint;
uniform vec3 uContact;
uniform vec4 uOn;
${DEPTH_FN}

vec3 decodeN( vec2 v ) {
	vec2 n = v * 2.0 - 1.0;
	return vec3( n, sqrt( max( 0.0, 1.0 - dot( n, n ) ) ) );
}

/**
 * One ring of taps around a pixel: how much of it crosses a drawn line. Only edges whose
 * heavier side reaches wMin count, so a ring of a given radius draws one line weight.
 */
float inkRing( vec4 c, vec3 nc, float z, float r, float wMin, float rot, float slope ) {
	float cov = 0.0;
	for ( int i = 0; i < 8; i ++ ) {
		float a = float( i ) * 0.7854 + rot;
		vec2 off = vec2( cos( a ), sin( a ) ) * uPx * r;
		vec4 s = texture2D( tIdent, vUv + off );
		if ( max( c.a, s.a ) < wMin ) continue;
		float sz = linZ( texture2D( tIdentDepth, vUv + off ).x );
		float idEdge = step( 0.018, abs( s.b - c.b ) );
		float nEdge = 1.0 - smoothstep( 0.72, 0.92, dot( decodeN( s.xy ), nc ) );
		// A plane seen at a grazing angle changes depth quickly by itself: only a real step counts.
		float dEdge = smoothstep( 0.015, 0.05, max( abs( sz - z ) - slope * r * 1.4, 0.0 ) / ( z * 0.13 + 0.04 ) );
		cov += max( idEdge, max( nEdge * 0.7, dEdge ) );
	}
	return smoothstep( 0.08, 0.5, cov / 8.0 );
}

void main() {
	vec3 col = texture2D( tColor, vUv ).rgb;
	float d = texture2D( tDepth, vUv ).x;
	float z = linZ( d );

	// Soft lookup of the half-size light buffer.
	vec2 h = uPx * 1.5;
	vec3 vol = 0.25 * ( texture2D( tVolume, vUv + vec2( h.x, h.y ) ).rgb
		+ texture2D( tVolume, vUv + vec2( - h.x, h.y ) ).rgb
		+ texture2D( tVolume, vUv + vec2( h.x, - h.y ) ).rgb
		+ texture2D( tVolume, vUv + vec2( - h.x, - h.y ) ).rgb );

	// Ink only on kit parts: figures have their own, and are nearer than the id pass here.
	float idz = texture2D( tIdentDepth, vUv ).x;
	float onKit = 1.0 - smoothstep( 0.0, 0.02, linZ( idz ) - z );

	if ( uOn.x > 0.5 && onKit > 0.0 ) {
		vec4 c = texture2D( tIdent, vUv );
		vec3 nc = decodeN( c.xy );
		float far = smoothstep( 1.5, 7.0, z );
		float iz = linZ( idz );
		float slope = max( abs( dFdx( iz ) ), abs( dFdy( iz ) ) );
		// Three line weights, read from each part's own value (LINE in kit.ts): seams in
		// the surface's own colour, ridges and hero edges in plum. Radii are half a line
		// less a little, because the ring reads as a line about 1.6 radii wide.
		float seam = inkRing( c, nc, z, mix( 2.1, 1.3, far ), 0.1, 0.3, slope );
		float ridge = inkRing( c, nc, z, mix( 3.2, 2.3, far ), 0.7, 0.7, slope );
		float heroEdge = max( inkRing( c, nc, z, mix( 7.8, 4.8, far ), 1.6, 0.1, slope ), inkRing( c, nc, z, mix( 4.2, 2.6, far ), 1.6, 0.5, slope ) );
		float plum = max( ridge, heroEdge ) * onKit;
		// Lines are never lighter than the surface, so a dim ceiling stops reading as wireframe.
		vec3 plumCol = min( mix( uInkTint, col * 0.25, 0.35 ), col * 0.75 );
		vec3 seamCol = col * 0.4;
		col = mix( col, seamCol, seam * onKit * 0.9 );
		col = mix( col, plumCol, plum * 0.96 );
	}

	// Contact darkening, tinted by the rig, never to black.
	float occ = vol.r * uOn.y;
	col *= mix( vec3( 1.0 ), uContact, clamp( occ * 1.25, 0.0, 1.0 ) );

	// Air: the far end falls into a soft haze.
	float air = ( 1.0 - exp( - max( z - 4.0, 0.0 ) * 0.045 ) ) * step( d, 0.99999 );
	col = mix( col, uHaze, air * uHazeMix );

	// The light in the air.
	col += uAirSky * vol.g * uOn.z;
	col += uAirPoint * vol.b * uOn.z * 0.55;

	col += ( texture2D( tBloom, vUv ).rgb + texture2D( tBloomMid, vUv ).rgb * 0.4 + texture2D( tBloomWide, vUv ).rgb * 0.3 ) * uOn.w;

	gl_FragColor = vec4( col, 1.0 );
}
`;

/** Two-pass blur by distance from the focus plane. A sharp pixel keeps its edge. */
const DOF_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uStep;
uniform vec2 uEdge;
uniform vec4 uFocus;
uniform float uFinal;
// x toe, y gain, z vignette, w saturation.
uniform vec4 uGrade;
// Depth-ordered dissolve progress, or below 0 for an opaque picture.
uniform float uArrive;
${DEPTH_FN}

float circle( vec2 uv ) {
	float z = linZ( texture2D( tDepth, uv ).x ) - uFocus.x;
	float side = z < 0.0 ? uFocus.w : 1.0;
	return clamp( ( abs( z ) - uFocus.y ) / uFocus.z, 0.0, 1.0 ) * side;
}

vec3 grade( vec3 c ) {
	float vig = length( ( vUv - 0.5 ) * vec2( 0.9, 1.1 ) );
	c *= 1.0 - uGrade.z * smoothstep( 0.25, 0.75, vig );
	// Filmic shoulder: bright windows glow instead of clipping, darks stay saturated.
	c = max( c, vec3( 0.0 ) );
	c = c * c / ( c + uGrade.x );
	c = c * ( 1.0 + c * 0.18 ) / ( 1.0 + c * 0.58 ) * uGrade.y;
	float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
	c = mix( vec3( l ), c, uGrade.w );
	return c;
}

void main() {
	vec2 ex = vec2( uEdge.x, 0.0 );
	vec2 ey = vec2( 0.0, uEdge.y );
	#ifdef EXTERIOR_DOF
	// A sharp person against a sky that is far away: only what is nearer may blur over a pixel.
	float zHere = linZ( texture2D( tDepth, vUv ).x );
	float own = circle( vUv );
	#else
	float own = max( circle( vUv ), max( max( circle( vUv + ex ), circle( vUv - ex ) ), max( circle( vUv + ey ), circle( vUv - ey ) ) ) );
	#endif
	vec4 sum = vec4( texture2D( tColor, vUv ).rgb, 1.0 );
	for ( int i = 1; i <= 9; i ++ ) {
		float k = float( i ) / 9.0;
		float w = exp( - k * k * 2.0 );
		for ( int s = -1; s <= 1; s += 2 ) {
			vec2 uv = vUv + uStep * float( s ) * k;
			float c = circle( uv );
			#ifdef EXTERIOR_DOF
			float spread = linZ( texture2D( tDepth, uv ).x ) < zHere - 0.02 ? c : min( c, own );
			float take = smoothstep( k - 0.2, k + 0.05, spread );
			#else
			float take = smoothstep( k - 0.2, k + 0.05, min( c, own ) + max( c - own, 0.0 ) * step( own, c ) );
			#endif
			sum += vec4( texture2D( tColor, uv ).rgb, 1.0 ) * w * take;
		}
	}
	vec3 out_ = sum.rgb / sum.a;
	if ( uFinal > 0.5 ) out_ = grade( out_ );
	gl_FragColor = vec4( out_, 1.0 );
	#include <colorspace_fragment>
	if ( uFinal > 0.5 && uArrive >= 0.0 ) {
		// Far walls arrive first and faces last, so depth carries the dissolve.
		float z01 = clamp( linZ( texture2D( tDepth, vUv ).x ) / 9.0, 0.0, 1.0 );
		float a = smoothstep( 0.0, 1.0, uArrive * 1.35 - 0.35 * ( 1.0 - z01 ) );
		gl_FragColor = vec4( gl_FragColor.rgb * a, a );
	}
}
`;

export type RichPostProps = {
  readonly set: SetDef;
  /** Distance from the camera to what stays sharp. */
  readonly focus: number;
  readonly toggles?: PostToggles;
  /** The frame's light. Grade, haze, air light, bloom threshold and ink tint all follow it. */
  readonly light: LightState;
  /** Half depth of the sharp zone around the focus plane. */
  readonly focusBand?: number;
  /** Distance past the sharp zone over which the blur reaches full. */
  readonly focusRamp?: number;
  /** 0 to 1, depth-ordered dissolve progress for this canvas. Undefined means opaque. */
  readonly arrive?: number;
  /** "cone" draws the point source's air as a beam along the rig's aim. */
  readonly keyType?: "omni" | "cone";
};

export const RichPost: React.FC<RichPostProps> = ({ set, focus, toggles, light, focusBand = 2.6, focusRamp = 3.4, arrive, keyType = "omni" }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useMemo(() => gl.getDrawingBufferSize(new THREE.Vector2()), [gl]);
  const frame = useCurrentFrame();
  const { isRendering } = useRemotionEnvironment();
  const on: Required<PostToggles> = { ink: true, ao: true, volume: true, bloom: true, dof: true, ...toggles };

  const pass = useMemo(() => {
    const full = (w: number, h: number, depth: boolean, samples: number, float = true) =>
      new THREE.WebGLRenderTarget(w, h, {
        type: float ? THREE.HalfFloatType : THREE.UnsignedByteType,
        samples,
        depthTexture: depth ? new THREE.DepthTexture(w, h) : null,
      });
    const hdr = full(size.x, size.y, true, 4);
    const ident = full(size.x, size.y, true, 4);
    const halfW = Math.ceil(size.x / 2);
    const halfH = Math.ceil(size.y / 2);
    const vol = full(halfW, halfH, false, 0);
    const quarterW = Math.ceil(size.x / 4);
    const quarterH = Math.ceil(size.y / 4);
    const bloomA = full(quarterW, quarterH, false, 0);
    const bloomB = full(quarterW, quarterH, false, 0);
    // Two wider, smaller tiers, for the long soft reach of a bright opening or a sign.
    const bloomMidA = full(Math.ceil(size.x / 8), Math.ceil(size.y / 8), false, 0);
    const bloomMidB = full(Math.ceil(size.x / 8), Math.ceil(size.y / 8), false, 0);
    const bloomWideA = full(Math.ceil(size.x / 16), Math.ceil(size.y / 16), false, 0);
    const bloomWideB = full(Math.ceil(size.x / 16), Math.ceil(size.y / 16), false, 0);
    const comp = full(size.x, size.y, false, 0);
    const dofA = full(size.x, size.y, false, 0);

    const shared = { uNear: { value: 0.05 }, uFar: { value: 80 } };
    const mat = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) =>
      new THREE.ShaderMaterial({ vertexShader: FULL_VERT, fragmentShader, depthTest: false, depthWrite: false, uniforms: { ...shared, ...uniforms } });

    const volume = mat(volumeFrag(set), {
      tDepth: { value: hdr.depthTexture },
      uPointPos: { value: new THREE.Vector3() },
      uCone: { value: new THREE.Vector4(0, -1, 0, 2) },
      uConeIn: { value: 1 },
      uSkyDir: { value: new THREE.Vector3() },
      uCamPos: { value: new THREE.Vector3() },
      uInvViewProj: { value: new THREE.Matrix4() },
      uPx: { value: new THREE.Vector2(1 / size.x, 1 / size.y) },
      uDrift: { value: new THREE.Vector3() },
      uProjY: { value: 1 },
    });
    const bloom = mat(BLOOM_FRAG, { tColor: { value: null }, uDir: { value: new THREE.Vector2() }, uThreshold: { value: 0 } });
    const composite = mat(COMPOSITE_FRAG, {
      tColor: { value: hdr.texture },
      tDepth: { value: hdr.depthTexture },
      tIdent: { value: ident.texture },
      tIdentDepth: { value: ident.depthTexture },
      tVolume: { value: vol.texture },
      tBloom: { value: bloomA.texture },
      tBloomMid: { value: bloomMidB.texture },
      tBloomWide: { value: bloomWideB.texture },
      uPx: { value: new THREE.Vector2(1 / size.x, 1 / size.y) },
      uInkTint: { value: new THREE.Color() },
      uHaze: { value: new THREE.Color() },
      uHazeMix: { value: 0 },
      uAirSky: { value: new THREE.Color() },
      uAirPoint: { value: new THREE.Color() },
      uContact: { value: new THREE.Vector3(1, 1, 1) },
      uOn: { value: new THREE.Vector4(1, 1, 1, 1) },
    });
    const dof = mat((set.room ? "" : "#define EXTERIOR_DOF" + String.fromCharCode(10)) + DOF_FRAG, {
      tColor: { value: null },
      tDepth: { value: hdr.depthTexture },
      uStep: { value: new THREE.Vector2() },
      uEdge: { value: new THREE.Vector2(2.5 / size.x, 2.5 / size.y) },
      uFocus: { value: new THREE.Vector4() },
      uFinal: { value: 0 },
      uGrade: { value: new THREE.Vector4(0, 1, 0, 1) },
      uArrive: { value: -1 },
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), volume);
    quad.frustumCulled = false;
    const stage = new THREE.Scene();
    stage.add(quad);
    const ortho = new THREE.Camera();
    const identMaterial = makeIdentMaterial();
    return { hdr, ident, vol, bloomA, bloomB, bloomMidA, bloomMidB, bloomWideA, bloomWideB, comp, dofA, volume, bloom, composite, dof, quad, stage, ortho, identMaterial };
  }, [size, set]);

  useEffect(
    () => () => {
      [pass.hdr, pass.ident, pass.vol, pass.bloomA, pass.bloomB, pass.bloomMidA, pass.bloomMidB, pass.bloomWideA, pass.bloomWideB, pass.comp, pass.dofA].forEach((t) => t.dispose());
      [pass.volume, pass.bloom, pass.composite, pass.dof, pass.identMaterial].forEach((m) => m.dispose());
    },
    [pass],
  );

  const draw = useCallback(() => {
    const { quad, stage, ortho } = pass;
    const drawTo = (target: THREE.WebGLRenderTarget | null, material: THREE.ShaderMaterial) => {
      quad.material = material;
      gl.setRenderTarget(target);
      gl.render(stage, ortho);
    };

    gl.setRenderTarget(pass.hdr);
    gl.clear();
    gl.render(scene, camera);

    // Kit parts only, with the id material.
    const layers = camera.layers.mask;
    const background = scene.background;
    const clear = new THREE.Color();
    gl.getClearColor(clear);
    const alpha = gl.getClearAlpha();
    scene.background = null;
    scene.overrideMaterial = pass.identMaterial;
    camera.layers.set(1);
    gl.setClearColor(0x000000, 0);
    gl.setRenderTarget(pass.ident);
    gl.clear();
    gl.render(scene, camera);
    scene.overrideMaterial = null;
    camera.layers.mask = layers;
    scene.background = background;
    gl.setClearColor(clear, alpha);

    const shared = pass.volume.uniforms;
    shared.uNear.value = camera.near;
    shared.uFar.value = camera.far;
    if (on.ao || on.volume) {
      camera.updateMatrixWorld();
      const m = pass.volume.uniforms;
      m.uCamPos.value.setFromMatrixPosition(camera.matrixWorld);
      m.uInvViewProj.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert();
      // Haze drifts on organic noise, slowly, from the frame number.
      m.uDrift.value.set(frame * 0.003 + noise2D("haze-x", frame * 0.008, 0) * 0.5, noise2D("haze-y", frame * 0.008, 7) * 0.5, frame * 0.0015);
      m.uProjY.value = size.y / 2 / Math.tan((camera.fov * Math.PI) / 360);
      m.uPointPos.value.set(light.pointAt[0], light.pointAt[1], light.pointAt[2]);
      const toAim = new THREE.Vector3(light.aim[0] - light.pointAt[0], light.aim[1] - light.pointAt[1], light.aim[2] - light.pointAt[2]).normalize();
      m.uCone.value.set(toAim.x, toAim.y, toAim.z, keyType === "cone" && light.cone > 0 ? Math.cos(light.cone) : 2);
      m.uConeIn.value = Math.cos(light.cone * 0.55);
      const sky = skyDirOf(set, light.skyElev);
      m.uSkyDir.value.set(sky[0], sky[1], sky[2]);
      drawTo(pass.vol, pass.volume);
    }

    if (on.bloom) {
      pass.bloom.uniforms.tColor.value = pass.hdr.texture;
      pass.bloom.uniforms.uThreshold.value = light.bloomThreshold;
      pass.bloom.uniforms.uDir.value.set(3 / size.x, 0);
      drawTo(pass.bloomB, pass.bloom);
      pass.bloom.uniforms.tColor.value = pass.bloomB.texture;
      pass.bloom.uniforms.uThreshold.value = 0;
      pass.bloom.uniforms.uDir.value.set(0, 3 / size.y);
      drawTo(pass.bloomA, pass.bloom);
      // Each wider tier blurs the one before it: about 80 px, then about 170 px.
      const widen = (from: THREE.Texture, a: THREE.WebGLRenderTarget, b: THREE.WebGLRenderTarget, px: number) => {
        pass.bloom.uniforms.tColor.value = from;
        pass.bloom.uniforms.uDir.value.set(px / size.x, 0);
        drawTo(a, pass.bloom);
        pass.bloom.uniforms.tColor.value = a.texture;
        pass.bloom.uniforms.uDir.value.set(0, px / size.y);
        drawTo(b, pass.bloom);
      };
      widen(pass.bloomA.texture, pass.bloomMidA, pass.bloomMidB, 12);
      widen(pass.bloomMidB.texture, pass.bloomWideA, pass.bloomWideB, 24);
    }

    const u = pass.composite.uniforms;
    u.uOn.value.set(on.ink ? 1 : 0, on.ao ? 1 : 0, on.volume ? 1 : 0, on.bloom ? 1 : 0);
    u.uInkTint.value.set(light.inkTint);
    u.uHaze.value.set(light.hazeColor);
    u.uHazeMix.value = light.hazeMix;
    // No sky, no shaft: a rig that turns the sky off also loses the air light it inherited.
    u.uAirSky.value.set(light.skyColor).multiplyScalar(light.airSky * Math.min(1, light.sky / 2));
    u.uAirPoint.value.set(light.pointColor).multiplyScalar(light.airPoint * light.power);
    u.uContact.value.set(light.contactTint[0], light.contactTint[1], light.contactTint[2]);
    drawTo(pass.comp, pass.composite);

    const reach = on.dof ? (set.room ? 0.0075 : 0.012) : 0;
    const d = pass.dof.uniforms;
    d.uFocus.value.set(focus, focusBand, focusRamp, 1.9);
    d.uGrade.value.set(light.toe, light.gain, light.vignette, light.sat);
    d.uArrive.value = arrive ?? -1;
    d.tColor.value = pass.comp.texture;
    d.uStep.value.set(reach, 0);
    d.uFinal.value = 0;
    drawTo(pass.dofA, pass.dof);
    d.tColor.value = pass.dofA.texture;
    d.uStep.value.set(0, (reach * size.x) / size.y);
    d.uFinal.value = 1;
    drawTo(null, pass.dof);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera, pass, set, focus, focusBand, focusRamp, light, arrive, keyType, size, frame, on.ink, on.ao, on.volume, on.bloom, on.dof]);

  // A render draws each frame once, from the layout effect, after the scene has updated.
  // The priority keeps R3F from drawing on its own; the live player keeps redrawing.
  useFrame(() => {
    if (!isRendering) draw();
  }, 1);
  useLayoutEffect(draw, [draw, frame]);
  return null;
};
