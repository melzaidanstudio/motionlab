/**
 * Lensa foto mainan: kamera + ruang tajam sempit (depth of field) berdasarkan kedalaman sungguhan.
 * Adegan dirender ke render target (warna linear + depth), lalu satu shader:
 *  - blur cakram (golden-angle) dengan radius dari jarak ke bidang fokus; latar tidak "bocor" ke benda tajam;
 *  - tone map ACES, hangatkan sedikit, vignette lembut, konversi sRGB.
 * Ini yang membuat mainan terasa kecil seperti difoto dekat. Bukan pita blur layar (itu gaya lain).
 */
import React, { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { V3 } from "./motion";

export type LensSpec = {
  pos: V3;
  target: V3;
  fov: number;
  focus: V3; // titik yang tajam
  aperture: number; // kekuatan blur (px); 0 = semua tajam
  maxBlur?: number; // batas radius blur (px pada lebar 1080)
  exposure?: number;
};

const frag = /* glsl */ `
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 texel;
uniform float near;
uniform float far;
uniform float focus;
uniform float aperture;
uniform float maxBlur;
uniform float exposure;
varying vec2 vUv;

float viewZ(vec2 uv) {
  float d = texture2D(tDepth, uv).x;
  float z = d * 2.0 - 1.0;
  return 2.0 * near * far / (far + near - z * (far - near));
}
float coc(float z) { return clamp(aperture * abs(z - focus) / z, 0.0, maxBlur); }
vec3 srgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
void main() {
  float zc = viewZ(vUv);
  float cc = coc(zc);
  vec3 acc = texture2D(tColor, vUv).rgb;
  float wsum = 1.0;
  const int N = 64;
  for (int i = 1; i < N; i++) {
    float r = sqrt(float(i) / float(N)) * maxBlur;
    float a = float(i) * 2.39996;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * r * texel;
    float zs = viewZ(uv);
    float cs = coc(zs);
    if (zs > zc) cs = min(cs, cc + 0.75);
    float w = smoothstep(r - 1.5, r + 0.5, cs);
    acc += texture2D(tColor, uv).rgb * w;
    wsum += w;
  }
  vec3 col = acc / wsum * exposure;
  col = clamp((col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);
  col *= vec3(1.03, 1.0, 0.95);
  vec2 q = vUv - 0.5;
  col *= 1.0 - 0.32 * smoothstep(0.25, 0.85, dot(q * vec2(1.25, 0.9), q * vec2(1.25, 0.9)) * 2.2);
  gl_FragColor = vec4(srgb(clamp(col, 0.0, 1.0)), 1.0);
}
`;

const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const ToyLens: React.FC<{ spec: LensSpec }> = ({ spec }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const post = useMemo(() => {
    const dpr = gl.getPixelRatio();
    const w = Math.round(size.width * dpr);
    const h = Math.round(size.height * dpr);
    const depth = new THREE.DepthTexture(w, h);
    depth.type = THREE.UnsignedIntType;
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthBuffer: true, depthTexture: depth });
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tColor: { value: rt.texture },
        tDepth: { value: depth },
        texel: { value: new THREE.Vector2(1 / w, 1 / h) },
        near: { value: 0.1 },
        far: { value: 80 },
        focus: { value: 5 },
        aperture: { value: 10 },
        maxBlur: { value: 14 },
        exposure: { value: 1 },
      },
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    quad.frustumCulled = false;
    const ps = new THREE.Scene();
    ps.add(quad);
    const pc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    return { rt, mat, ps, pc, scale: w / 1080 };
  }, [gl, size.width, size.height]);

  useFrame(() => {
    camera.position.set(...spec.pos);
    camera.fov = spec.fov;
    camera.near = 0.1;
    camera.far = 80;
    camera.updateProjectionMatrix();
    camera.lookAt(...spec.target);
    camera.updateMatrixWorld();
    const f = new THREE.Vector3(...spec.focus).applyMatrix4(camera.matrixWorldInverse);
    const u = post.mat.uniforms;
    u.focus.value = Math.max(0.2, -f.z);
    u.aperture.value = spec.aperture * post.scale;
    u.maxBlur.value = (spec.maxBlur ?? 14) * post.scale;
    u.exposure.value = spec.exposure ?? 1;
    gl.setRenderTarget(post.rt);
    gl.clear();
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(post.ps, post.pc);
  }, 1);
  return null;
};
