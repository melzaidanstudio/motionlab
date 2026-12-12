/**
 * Panggung visualisasi arsitektur: cahaya siang lembut (matahari + langit + pantulan ruang),
 * bayangan halus, alas maket, langit gradasi, dan kamera yang mengikuti `Cam`.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Cam, V3 } from "./camera";
import { PAL } from "./palette";
import { skyTex } from "./textures";

export const CameraRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.fov = cam.fov;
    camera.near = 0.05;
    camera.far = 200;
    camera.position.set(...cam.pos);
    camera.lookAt(...cam.look);
    camera.updateProjectionMatrix();
  }, [camera, cam]);
  return null;
};

/** Pantulan lembut dari "ruang putih" (RoomEnvironment three.js, dibuat dari kode). */
export const SoftEnv: React.FC<{ intensity?: number }> = ({ intensity = 0.55 }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(new RoomEnvironment(), 0.04);
    pm.dispose();
    return rt.texture;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = env;
    scene.environmentIntensity = intensity;
  }, [scene, env, intensity]);
  return null;
};

/** Pengaturan renderer gaya arch-viz: ACES, eksposur, bayangan lembut. */
export const Renderer: React.FC<{ exposure?: number }> = ({ exposure = 1.0 }) => {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
  }, [gl, exposure]);
  return null;
};

export type Daylight = {
  /** Arah datang matahari (titik posisi relatif ke `focus`). */
  sun: V3;
  sunColor: string;
  sunPower: number;
  sky: number;
  env: number;
};

export const DAY: Daylight = { sun: [-7, 12, 9], sunColor: "#FFF3E2", sunPower: 2.4, sky: 0.9, env: 0.55 };
/** Tur di dalam: matahari tetap, pantulan ruang dan langit dinaikkan supaya interior terang seperti foto arsitektur. */
export const INTERIOR: Daylight = { sun: [-7, 12, 9], sunColor: "#FFF3E2", sunPower: 2.2, sky: 1.15, env: 0.95 };
/** Sore keemasan untuk tampak depan / harga. */
export const GOLDEN: Daylight = { sun: [-10, 7, 11], sunColor: "#FFD9A8", sunPower: 2.6, sky: 0.75, env: 0.5 };

export const mixLight = (a: Daylight, b: Daylight, t: number): Daylight => ({
  sun: [0, 1, 2].map((i) => THREE.MathUtils.lerp(a.sun[i], b.sun[i], t)) as V3,
  sunColor: `#${new THREE.Color(a.sunColor).lerp(new THREE.Color(b.sunColor), t).getHexString()}`,
  sunPower: THREE.MathUtils.lerp(a.sunPower, b.sunPower, t),
  sky: THREE.MathUtils.lerp(a.sky, b.sky, t),
  env: THREE.MathUtils.lerp(a.env, b.env, t),
});

export const Lights: React.FC<{ d: Daylight; focus: V3; span?: number }> = ({ d, focus, span = 11 }) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    target.position.set(...focus);
    target.updateMatrixWorld();
  }, [target, focus]);
  return (
    <>
      <primitive object={target} />
      <directionalLight
        position={[focus[0] + d.sun[0], focus[1] + d.sun[1], focus[2] + d.sun[2]]}
        target={target}
        color={d.sunColor}
        intensity={d.sunPower}
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-radius={4}
        shadow-camera-left={-span}
        shadow-camera-right={span}
        shadow-camera-top={span}
        shadow-camera-bottom={-span}
        shadow-camera-near={1}
        shadow-camera-far={60}
      />
      <hemisphereLight args={["#EAF2FA", "#D8CFC2", d.sky]} />
      <SoftEnv intensity={d.env} />
    </>
  );
};

/** Alas maket + langit. `paper` 0..1 membuat alas berwarna kertas denah (tahap denah). */
export const Ground: React.FC<{ paper: number }> = ({ paper }) => {
  const c = useMemo(() => new THREE.Color(), []);
  c.set(PAL.ground).lerp(new THREE.Color(PAL.paper), paper);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, -0.003, 3]} receiveShadow>
        <circleGeometry args={[90, 64]} />
        <meshStandardMaterial color={c} roughness={1} />
      </mesh>
      <mesh>
        <sphereGeometry args={[120, 32, 16]} />
        <meshBasicMaterial map={skyTex()} side={THREE.BackSide} toneMapped={false} fog={false} />
      </mesh>
    </>
  );
};
