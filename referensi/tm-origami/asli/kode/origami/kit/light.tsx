/**
 * Cahaya studio siang yang lembut: satu matahari dengan bayangan lunak yang ikut pusat aksi,
 * langit-tanah (hemisphere) hangat, cahaya isi dingin, dan cahaya belakang tipis supaya tepi kertas bersinar.
 * Plus kamera berkunci (posisi, target, fov) yang dipasang tiap frame.
 */
import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { V3 } from "./motion";

export type PaperLight = {
  sun: V3; // arah dari target ke matahari
  sunColor: string;
  sunPower: number;
  sky: string;
  ground: string;
  ambient: number;
  rim: number;
  background: string;
  exposure?: number;
};

/** Siang cerah, lembut seperti meja studio di dekat jendela besar. */
export const DAYLIGHT: PaperLight = {
  sun: [5, 9, 4],
  sunColor: "#fff1dc",
  sunPower: 2.4,
  sky: "#eef5ff",
  ground: "#e7d8bd",
  ambient: 1.25,
  rim: 0.6,
  background: "#d9e9f1",
};

/** Sore hangat (untuk akhir cerita atau suasana pulang). */
export const GOLDEN: PaperLight = {
  sun: [6, 5, 3],
  sunColor: "#ffd9a8",
  sunPower: 2.5,
  sky: "#ffe9d2",
  ground: "#d9b994",
  ambient: 1.1,
  rim: 0.9,
  background: "#f3dcc4",
};

export const PaperLightRig: React.FC<{ rig: PaperLight; target: V3; span?: number }> = ({ rig, target, span = 7 }) => {
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = rig.exposure ?? 1.0;
  if (!(scene.background instanceof THREE.Color)) scene.background = new THREE.Color(rig.background);
  (scene.background as THREE.Color).set(rig.background);
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight();
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.bias = -0.0005;
    l.shadow.normalBias = 0.015;
    l.shadow.radius = 5;
    return l;
  }, []);
  const c = light.shadow.camera;
  c.left = -span;
  c.right = span;
  c.top = span;
  c.bottom = -span;
  c.near = 0.5;
  c.far = 40;
  c.updateProjectionMatrix();
  light.color.set(rig.sunColor);
  light.intensity = rig.sunPower;
  light.position.set(target[0] + rig.sun[0], target[1] + rig.sun[1], target[2] + rig.sun[2]);
  light.target.position.set(...target);
  light.target.updateMatrixWorld();
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
      <hemisphereLight args={[rig.sky, rig.ground, rig.ambient]} />
      <directionalLight position={[target[0] - 6, target[1] + 3, target[2] - 5]} intensity={rig.rim} color="#fff6e8" />
      <directionalLight position={[target[0] - 4, target[1] + 2, target[2] + 7]} intensity={0.35} color="#dce8ff" />
    </>
  );
};

export type CamSpec = { pos: V3; target: V3; fov: number; roll?: number };

export const PaperCamera: React.FC<{ cam: CamSpec }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(...cam.pos);
  camera.up.set(Math.sin(cam.roll ?? 0), Math.cos(cam.roll ?? 0), 0);
  camera.lookAt(...cam.target);
  camera.fov = cam.fov;
  camera.near = 0.05;
  camera.far = 120;
  camera.updateProjectionMatrix();
  return null;
};
