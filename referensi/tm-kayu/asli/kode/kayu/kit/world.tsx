/**
 * Dunia meja main: meja papan oak, papan main bercat (serat kayu tetap terasa di bawah cat),
 * jalan bercat untuk kereta, dinding krem jauh di belakang, cahaya siang hangat dari jendela.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { yawOf, type V3 } from "./motion";
import { woodCanvas, BEECH, type WoodKit } from "./wood";
import { roundedBox } from "./toys";

/** Pantulan lembut untuk cat mengilap (ruang dibuat kode, bukan foto). */
export const SoftRoom: React.FC<{ intensity?: number }> = ({ intensity = 0.45 }) => {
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
    scene.background = new THREE.Color("#efe2cc");
  }, [scene, env, intensity]);
  return null;
};

export type Daylight = {
  sun: V3; // arah datang matahari (dari titik target ke matahari)
  sunColor: string;
  sunPower: number;
  sky: string;
  ground: string;
  ambient: number;
};
export const MORNING: Daylight = { sun: [-4, 7, 2.5], sunColor: "#ffe6c2", sunPower: 2.6, sky: "#fff3df", ground: "#caa078", ambient: 1.05 };

/** Matahari jendela dengan bayangan lembut + langit hangat. `target` = pusat aksi. */
export const DaylightRig: React.FC<{ rig: Daylight; target: V3 }> = ({ rig, target }) => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight(rig.sunColor, rig.sunPower);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const c = l.shadow.camera;
    c.left = -7;
    c.right = 7;
    c.top = 7;
    c.bottom = -7;
    c.near = 0.5;
    c.far = 30;
    l.shadow.radius = 6;
    l.shadow.blurSamples = 16;
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.02;
    return l;
  }, []);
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
      <directionalLight position={[target[0] + 5, target[1] + 3, target[2] + 6]} intensity={0.35} color="#dfe8ff" />
    </>
  );
};

const mk = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

const roadTexture = () => {
  const c = mk(256, 1024);
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 256, 1024);
  g.fillStyle = "#f6e7c6";
  g.beginPath();
  g.roundRect(18, -20, 220, 1064, 30);
  g.fill();
  g.fillStyle = "rgba(150,95,50,0.55)";
  for (let y = 30; y < 1024; y += 128) {
    g.beginPath();
    g.roundRect(120, y, 16, 64, 8);
    g.fill();
  }
  // tepi cat yang tidak rata
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 40; i++) {
    g.beginPath();
    g.arc(i % 2 ? 20 : 236, (i * 53) % 1024, 4 + ((i * 7) % 6), 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
};

const wallTexture = () => {
  const c = mk(512, 512);
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(150, 160, 20, 200, 200, 420);
  gr.addColorStop(0, "#fff6e4");
  gr.addColorStop(0.5, "#f1e0c3");
  gr.addColorStop(1, "#dcc4a0");
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/**
 * Meja + papan main + jalan. `pathStart` = titik awal jalan, `dir` = arah jalan, `length` = panjang jalan.
 */
export const Tabletop: React.FC<{ kit: WoodKit; pathStart: V3; dir: V3; length: number; board: string }> = ({
  kit,
  pathStart,
  dir,
  length,
  board,
}) => {
  const road = useMemo(() => {
    const t = roadTexture();
    t.repeat.set(1, length / 1.4);
    return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
  }, [length]);
  const boardMat = useMemo(() => {
    const grain = new THREE.CanvasTexture(woodCanvas(BEECH, "board", 512, 512, 0.7));
    grain.wrapS = THREE.RepeatWrapping;
    grain.wrapT = THREE.RepeatWrapping;
    grain.repeat.set(2, 2);
    return new THREE.MeshPhysicalMaterial({ color: board, bumpMap: grain, bumpScale: 2.5, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  }, [board]);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: wallTexture(), roughness: 1 }), []);
  const yaw = yawOf(dir);
  const mid: V3 = [pathStart[0] + (dir[0] * length) / 2, 0, pathStart[2] + (dir[2] * length) / 2];
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, -4]} material={kit.table} receiveShadow>
        <planeGeometry args={[40, 40]} />
      </mesh>
      {/* papan main bercat */}
      <group position={[mid[0], 0, mid[2]]} rotation={[0, yaw, 0]}>
        <mesh geometry={roundedBox(4.6, 0.08, length + 1.6, 0.04)} material={boardMat} position={[0, 0.0, 0]} receiveShadow castShadow />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.042, 0]} material={road} receiveShadow>
          <planeGeometry args={[1.25, length]} />
        </mesh>
      </group>
      <mesh position={[0, 6, -16]} material={wall}>
        <planeGeometry args={[60, 16]} />
      </mesh>
    </>
  );
};

/** Tinggi permukaan papan main (mainan berdiri di sini). */
export const BOARD_Y = 0.04;
