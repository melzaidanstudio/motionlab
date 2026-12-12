/**
 * Studio foto produk buatan kode:
 * - StudioEnv: ruang gelap dengan softbox (panel bercahaya) dirender ke PMREM, jadi kaca, tutup logam,
 *   dan label mengilap memantulkan strip softbox seperti foto produk sungguhan.
 * - Backdrop: latar seamless yang warnanya bisa berganti per beat.
 * - StudioLights: lampu kunci (bayangan tajam), dua lampu rim, lampu dinding (halo di belakang produk).
 * - Pedestal: alas putar mengilap dengan cincin emas. ContactShadow: bayangan lembut di bawah benda.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Cam, V3 } from "./core";
import { camPosition } from "./core";
import { makeCycloramaGeometry } from "./geometry";
import { getContactShadow } from "./textures";

const panel = (w: number, h: number, power: number, color = "#ffffff") => {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
  m.toneMapped = false;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
};

/** Ruang softbox. `warm` memberi panel belakang warna latar, supaya pantulan ikut suasana. */
const buildSoftboxRoom = (): THREE.Scene => {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(24, 24, 24), new THREE.MeshBasicMaterial({ color: "#0a0a0c", side: THREE.BackSide }));
  s.add(room);
  const top = panel(7, 5, 3.2);
  top.position.set(0, 10, 1);
  top.rotation.x = Math.PI / 2;
  s.add(top);
  const left = panel(1.6, 9, 9);
  left.position.set(-9, 3, 2);
  left.rotation.y = Math.PI / 2;
  s.add(left);
  const right = panel(1.1, 9, 6.5);
  right.position.set(9, 3, -1);
  right.rotation.y = -Math.PI / 2;
  s.add(right);
  const key = panel(4, 4, 4.5);
  key.position.set(-6, 5, 8);
  key.lookAt(0, 1, 0);
  s.add(key);
  const back = panel(10, 3, 0.9, "#ffd9c4");
  back.position.set(0, 1, -11);
  s.add(back);
  const floor = panel(24, 24, 0.12, "#ffffff");
  floor.position.set(0, -6, 0);
  floor.rotation.x = Math.PI / 2;
  s.add(floor);
  return s;
};

export const StudioEnv: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(buildSoftboxRoom(), 0.015);
    pm.dispose();
    return rt.texture;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = env;
    scene.environmentIntensity = intensity;
  }, [scene, env, intensity]);
  return null;
};

const cyclo = makeCycloramaGeometry();

export const Backdrop: React.FC<{ color: THREE.Color }> = ({ color }) => (
  <mesh geometry={cyclo} receiveShadow>
    <meshStandardMaterial color={color} roughness={0.92} metalness={0} side={THREE.DoubleSide} />
  </mesh>
);

/** Kamera R3F mengikuti Cam. */
export const CameraRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const p = camPosition(cam);
    camera.fov = cam.fov;
    camera.near = 0.05;
    camera.far = 120;
    camera.position.set(p[0], p[1], p[2]);
    camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
    camera.updateProjectionMatrix();
  }, [camera, cam]);
  return null;
};

type SpotProps = { pos: V3; target: V3; color: string; intensity: number; angle: number; penumbra: number; shadow?: boolean };

const Spot: React.FC<SpotProps> = ({ pos, target, color, intensity, angle, penumbra, shadow }) => {
  const t = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    t.position.set(target[0], target[1], target[2]);
    t.updateMatrixWorld();
  }, [t, target]);
  return (
    <>
      <primitive object={t} />
      <spotLight
        position={pos}
        target={t}
        color={color}
        intensity={intensity}
        angle={angle}
        penumbra={penumbra}
        decay={2}
        castShadow={shadow}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.015}
        shadow-radius={2}
        shadow-camera-near={2}
        shadow-camera-far={30}
      />
    </>
  );
};

export type LightRig = {
  key: number; // 0..1, lampu kunci (untuk reveal dari gelap)
  rim: number;
  wall: number;
  rimColor: string;
  wallColor: string;
  keyFrom?: V3;
};

/** Lampu studio tiga titik + halo dinding. Intensitas dalam candela (decay 2). */
export const StudioLights: React.FC<{ rig: LightRig; focus?: V3 }> = ({ rig, focus = [0, 1.1, 0] }) => (
  <>
    <Spot pos={rig.keyFrom ?? [-4.2, 6.5, 5.2]} target={focus} color="#fff6ec" intensity={340 * rig.key} angle={0.42} penumbra={0.55} shadow />
    <Spot pos={[-4, 3.2, -3.4]} target={[0, 1.2, 0]} color={rig.rimColor} intensity={160 * rig.rim} angle={0.5} penumbra={0.4} />
    <Spot pos={[4.2, 3.8, -2.6]} target={[0, 1.3, 0]} color={rig.rimColor} intensity={150 * rig.rim} angle={0.5} penumbra={0.4} />
    <Spot pos={[0, 3, 7]} target={[0, 3.2, -5]} color={rig.wallColor} intensity={260 * rig.wall} angle={0.42} penumbra={1} />
    <hemisphereLight args={["#ffffff", "#3a2a24", 0.35 + 0.35 * rig.key]} />
  </>
);

/** Alas putar mengilap, warnanya sedikit lebih gelap dari latar. */
export const Pedestal: React.FC<{ color: THREE.Color; rot: number; radius?: number; height?: number }> = ({ color, rot, radius = 1.25, height = 0.12 }) => {
  const top = useMemo(() => color.clone().multiplyScalar(0.62), [color]);
  return (
    <group rotation={[0, rot, 0]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius + 0.04, height, 128]} />
        <meshPhysicalMaterial color={top} roughness={0.22} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
      <mesh position={[0, height, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius - 0.005, 0.012, 12, 160]} />
        <meshStandardMaterial color="#d8aa52" metalness={1} roughness={0.18} />
      </mesh>
    </group>
  );
};

export const ContactShadow: React.FC<{ at: V3; size: number; opacity?: number }> = ({ at, size, opacity = 0.6 }) => (
  <mesh position={[at[0], at[1] + 0.002, at[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
    <planeGeometry args={[size, size]} />
    <meshBasicMaterial map={getContactShadow()} transparent opacity={opacity} depthWrite={false} />
  </mesh>
);
