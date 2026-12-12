/**
 * Panggung: kanvas 3D, kamera meja (hampir atas, lensa sedang) yang bergerak on twos dengan getar kecil,
 * cahaya studio meja hangat (kunci kiri-belakang, bayangan lembut) + isi langit-lantai.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { H, W, jit, kf, twos, type V3 } from "./motion";

export type Cam = { target: V3; dist: number; el: number; az: number; fov: number };
export type CamKey = { f: number; cam: Cam };

/** Kamera dari daftar kunci; sudut el (rad dari datar) dan az (rad, 0 = dari depan +z). */
export const camAt = (frame: number, keys: CamKey[]): Cam => {
  const k = (sel: (c: Cam) => number) => kf(frame, keys.map((c) => [c.f, sel(c.cam)] as const));
  return {
    target: [k((c) => c.target[0]), k((c) => c.target[1]), k((c) => c.target[2])],
    dist: k((c) => c.dist),
    el: k((c) => c.el),
    az: k((c) => c.az),
    fov: k((c) => c.fov),
  };
};

/** Proyeksi titik dunia ke piksel layar (untuk menaruh label 2D tepat di samping benda 3D). */
export const toScreen = (cam: Cam, p: V3): [number, number] => {
  const { target, dist, el, az, fov } = cam;
  const c = new THREE.PerspectiveCamera(fov, W / H, 0.5, 120);
  c.position.set(target[0] + Math.sin(az) * Math.cos(el) * dist, target[1] + Math.sin(el) * dist, target[2] + Math.cos(az) * Math.cos(el) * dist);
  c.lookAt(new THREE.Vector3(...target));
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
};

const CameraRig: React.FC<{ cam: Cam; frame: number }> = ({ cam, frame }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const { target, dist, el, az, fov } = cam;
    const j = 0.012; // getar tripod stop-motion
    const t = new THREE.Vector3(target[0] + jit("cx", frame, j), target[1], target[2] + jit("cz", frame, j));
    camera.position.set(t.x + Math.sin(az) * Math.cos(el) * dist, t.y + Math.sin(el) * dist, t.z + Math.cos(az) * Math.cos(el) * dist);
    camera.fov = fov;
    camera.near = 0.5;
    camera.far = 120;
    camera.lookAt(t);
    camera.updateProjectionMatrix();
  }, [cam, frame, camera]);
  return null;
};

export type Rig = { warm: number; key: number; fill: number; bg: string };
export const DAY: Rig = { warm: 0.5, key: 2.6, fill: 1.25, bg: "#f3e6cf" };

const Lights: React.FC<{ target: V3; rig: Rig }> = ({ target, rig }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  tgt.position.set(...target);
  const keyCol = new THREE.Color("#fff3e0").lerp(new THREE.Color("#ffd9a8"), rig.warm);
  return (
    <>
      <primitive object={tgt} />
      <directionalLight
        position={[target[0] - 5, 10, target[2] - 4]}
        target={tgt}
        color={keyCol}
        intensity={rig.key}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-radius={7}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={40}
      />
      <directionalLight position={[target[0] + 6, 5, target[2] + 7]} color="#dfefff" intensity={0.55} />
      <hemisphereLight args={["#fff8ec", "#d8c2a2", rig.fill]} />
    </>
  );
};

/** Kanvas 3D gaya flanel. Anak-anaknya = isi dunia. */
export const Stage: React.FC<{ frame: number; cam: Cam; rig?: Rig; children: React.ReactNode }> = ({ frame, cam, rig = DAY, children }) => (
  <ThreeCanvas
    width={W}
    height={H}
    shadows={{ type: THREE.PCFSoftShadowMap }}
    gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
    camera={{ fov: cam.fov, position: [0, 10, 10] }}
    style={{ background: rig.bg }}
  >
    <color attach="background" args={[rig.bg]} />
    <CameraRig cam={cam} frame={twos(frame)} />
    <Lights target={cam.target} rig={rig} />
    {children}
  </ThreeCanvas>
);
