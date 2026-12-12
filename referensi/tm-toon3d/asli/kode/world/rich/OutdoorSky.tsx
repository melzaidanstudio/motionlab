import { useMemo } from "react";
import * as THREE from "three";
import { usePainted } from "../Toon";
import type { LightState } from "./light";
import { paintClouds } from "./outdoorPaint";
import type { Painter, V3 } from "./set";

/**
 * The sky of an exterior: a gradient that ends at the rig's haze colour on the horizon, so
 * far things melt into it, a glow and a disc at the real sun direction, painted clouds that
 * drift slowly from the frame number, and stars when the rig asks for them. Everything is a
 * function of the rig and the frame.
 */

const VERT = /* glsl */ `
varying vec3 vDir;
void main() {
	vDir = position;
	vec4 clip = projectionMatrix * vec4( mat3( viewMatrix ) * position, 1.0 );
	gl_Position = clip.xyww;
}
`;

const FRAG = /* glsl */ `
varying vec3 vDir;
uniform sampler2D tClouds;
uniform vec3 uSun;
uniform vec3 uZenith;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform vec3 uSunCol;
uniform vec3 uCloud;
uniform vec3 uCloudShade;
// x sun glow, y cloud amount, z stars, w cloud drift.
uniform vec4 uP;

const float PI = 3.14159265;

float starHash( vec3 p ) {
	return fract( sin( dot( p, vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 );
}

void main() {
	vec3 d = normalize( vDir );
	float up = max( d.y, 0.0 );
	float elev = asin( clamp( up, 0.0, 1.0 ) );
	// Horizon to the middle of the sky in the first 13 degrees, then up to the zenith.
	vec3 col = mix( uHorizon, uMid, smoothstep( 0.0, 0.23, elev ) );
	col = mix( col, uZenith, smoothstep( 0.14, 0.85, elev ) );

	float toSun = max( dot( d, uSun ), 0.0 );
	col += uSunCol * uP.x * ( pow( toSun, 5.0 ) * 0.1 + pow( toSun, 40.0 ) * 0.35 );
	// The disc, a little soft. Over the bloom threshold, so it glows by itself.
	col += uSunCol * ( 2.0 + 10.0 * uP.x ) * smoothstep( 0.99925, 0.9997, toSun );

	if ( uP.z > 0.001 && d.y > 0.0 ) {
		vec3 cell = floor( d * 150.0 );
		vec3 inCell = fract( d * 150.0 ) - 0.5;
		float h = starHash( cell );
		float star = smoothstep( 0.994, 1.0, h ) * ( 1.0 - smoothstep( 0.05, 0.42, length( inCell ) ) );
		col += vec3( 1.0, 0.96, 0.9 ) * star * uP.z * smoothstep( 0.05, 0.35, d.y ) * ( 0.5 + 0.5 * fract( h * 71.0 ) );
	}

	if ( uP.y > 0.001 && d.y > 0.0 ) {
		vec2 uv = vec2( atan( d.x, d.z ) / PI + uP.w, elev / 1.0 );
		vec4 c = texture2D( tClouds, uv );
		// The cloud's own white and grey picks between the two colours of the rig.
		vec3 cloud = mix( uCloudShade, uCloud, c.r );
		// A glow at the sun's side, so a low sun rims the clouds near it.
		cloud += uSunCol * uP.x * pow( toSun, 6.0 ) * 0.6 * ( 1.0 - c.r * 0.4 );
		col = mix( col, cloud, c.a * uP.y * ( 1.0 - smoothstep( 0.82, 1.05, uv.y ) ) );
	}
	gl_FragColor = vec4( col, 1.0 );
}
`;

export type OutdoorSkyProps = {
  readonly light: LightState;
  /** Toward the sun or the moon. */
  readonly sun: V3;
  readonly frame: number;
  readonly painter?: Painter;
};

export const OutdoorSky: React.FC<OutdoorSkyProps> = ({ light, sun, frame, painter }) => {
  const clouds = usePainted(2048, 512, painter ?? paintClouds);
  const parts = useMemo(() => {
    clouds.wrapS = THREE.RepeatWrapping;
    clouds.minFilter = THREE.LinearFilter;
    clouds.generateMipmaps = false;
    clouds.needsUpdate = true;
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tClouds: { value: clouds },
        uSun: { value: new THREE.Vector3() },
        uZenith: { value: new THREE.Color() },
        uMid: { value: new THREE.Color() },
        uHorizon: { value: new THREE.Color() },
        uSunCol: { value: new THREE.Color() },
        uCloud: { value: new THREE.Color() },
        uCloudShade: { value: new THREE.Color() },
        uP: { value: new THREE.Vector4() },
      },
    });
    return { material, geometry: new THREE.SphereGeometry(1, 32, 24) };
  }, [clouds]);

  const u = parts.material.uniforms;
  u.uSun.value.set(sun[0], sun[1], sun[2]);
  u.uZenith.value.set(light.skyZenith);
  u.uMid.value.set(light.skyMid);
  u.uHorizon.value.set(light.hazeColor);
  u.uSunCol.value.set(light.skyColor);
  u.uCloud.value.set(light.cloudColor);
  u.uCloudShade.value.set(light.cloudShade);
  // About 16 px of drift across a five second shot.
  u.uP.value.set(light.sunGlow, light.cloud, light.stars, frame * 0.000018);

  return <mesh geometry={parts.geometry} material={parts.material} renderOrder={-1000} frustumCulled={false} />;
};
