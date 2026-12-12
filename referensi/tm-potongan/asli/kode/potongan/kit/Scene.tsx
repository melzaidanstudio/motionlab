/**
 * Panggung: kamera dari kunci-kunci ber-easing (dorong pelan dan bingkai ulang, tanpa orbit),
 * cahaya siang hangat yang bisa bergeser ke mendung, kabut cakrawala, langit gradasi (HTML),
 * hujan 2D, kilat, dan kampung latar sederhana.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, Easing, interpolate, random } from "remotion";
import * as THREE from "three";
import { PAL } from "./palette";
import { plankTex, zincTex } from "./textures";

export type V3 = [number, number, number];
export type CamKey = { f: number; pos: V3; look: V3; fov: number };

const ease = Easing.inOut(Easing.cubic);

/** Kamera di frame: interpolasi ber-easing antar kunci (tiap pasangan kunci = satu gerak pelan). */
export const camAt = (frame: number, keys: CamKey[]) => {
  let i = 0;
  while (i < keys.length - 1 && frame >= keys[i + 1].f) i++;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  const t = a === b ? 0 : interpolate(frame, [a.f, b.f], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const l = (p: number, q: number) => p + (q - p) * t;
  return {
    pos: [l(a.pos[0], b.pos[0]), l(a.pos[1], b.pos[1]), l(a.pos[2], b.pos[2])] as V3,
    look: [l(a.look[0], b.look[0]), l(a.look[1], b.look[1]), l(a.look[2], b.look[2])] as V3,
    fov: l(a.fov, b.fov),
  };
};

export const CameraRig: React.FC<{ pos: V3; look: V3; fov: number; shake?: number; frame: number }> = ({ pos, look, fov, shake = 0, frame }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.fov = fov;
    camera.near = 0.1;
    camera.far = 120;
    const sx = shake * (random(`cs${frame}`) - 0.5) * 0.06;
    const sy = shake * (random(`ct${frame}`) - 0.5) * 0.06;
    camera.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
    camera.lookAt(look[0] + sx, look[1] + sy, look[2]);
    camera.updateProjectionMatrix();
  }, [camera, pos, look, fov, shake, frame]);
  return null;
};

export const Renderer: React.FC<{ exposure?: number; fog: string; fogNear: number; fogFar: number }> = ({ exposure = 1, fog, fogNear, fogFar }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.setClearColor(0x000000, 0);
    scene.fog = new THREE.Fog(fog, fogNear, fogFar);
  }, [gl, scene, exposure, fog, fogNear, fogFar]);
  return null;
};

export type Weather = {
  /** 0 = siang cerah, 1 = hujan deras */
  storm: number;
  /** pergeseran matahari antar hari (-1..1) */
  sunShift: number;
  /** kilat 0..1 */
  flash: number;
};

export const Lights: React.FC<{ w: Weather; focus: V3 }> = ({ w, focus }) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    target.position.set(...focus);
    target.updateMatrixWorld();
  }, [target, focus]);
  const sunCol = new THREE.Color("#FFE2B8").lerp(new THREE.Color("#9FB2C4"), w.storm);
  const sun = 2.7 * (1 - w.storm * 0.3) + w.flash * 3;
  return (
    <>
      <primitive object={target} />
      <directionalLight
        position={[focus[0] + 7 + w.sunShift * 3, focus[1] + 11, focus[2] + 9 - w.sunShift * 2]}
        target={target}
        color={sunCol}
        intensity={sun}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={45}
      />
      {/* isian dari kiri-depan supaya muka potongan tidak mati */}
      <directionalLight position={[focus[0] - 8, focus[1] + 3, focus[2] + 10]} color="#CFE0F0" intensity={0.55 * (1 - w.storm * 0.4)} />
      <hemisphereLight args={[new THREE.Color("#DDEBF5").lerp(new THREE.Color("#8C98A3"), w.storm), new THREE.Color("#8A6B4A"), 1.2 + w.flash]} />
    </>
  );
};

/** Langit gradasi di belakang kanvas (HTML). */
export const Sky: React.FC<{ storm: number; flash: number }> = ({ storm, flash }) => {
  const mix = (a: string, b: string) => `#${new THREE.Color(a).lerp(new THREE.Color(b), storm).getHexString()}`;
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${mix(PAL.skyTop, PAL.stormTop)} 0%, ${mix(PAL.skyMid, PAL.stormMid)} 48%, ${mix(PAL.skyLow, PAL.stormLow)} 52%, ${mix("#7A6450", "#4A443E")} 78%, ${mix("#3A2A20", "#26221F")} 100%)`,
      }}
    >
      {/* awan lembut */}
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${-10 + i * 24 + random(`cl${i}`) * 8}%`,
            top: 140 + random(`ct${i}`) * 380,
            width: 380 + random(`cw${i}`) * 260,
            height: 90 + random(`ch${i}`) * 50,
            borderRadius: 999,
            background: storm > 0.5 ? "rgba(70,78,88,0.55)" : "rgba(255,255,255,0.55)",
            filter: "blur(18px)",
          }}
        />
      ))}
      <AbsoluteFill style={{ background: "#ffffff", opacity: flash * 0.5 }} />
    </AbsoluteFill>
  );
};

/** Hujan 2D di atas kanvas: garis miring, kerapatan `amount`. */
export const Rain: React.FC<{ frame: number; amount: number }> = ({ frame, amount }) => {
  if (amount < 0.02) return null;
  const n = Math.round(260 * amount);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920}>
        {Array.from({ length: n }).map((_, i) => {
          const speed = 70 + random(`rs${i}`) * 40;
          const len = 40 + random(`rl${i}`) * 50;
          const x0 = random(`rx${i}`) * 1300 - 100;
          const y = ((random(`ry${i}`) * 2100 + frame * speed) % 2100) - 120;
          const x = x0 - (y / 1920) * 160;
          return <line key={i} x1={x} y1={y} x2={x - len * 0.18} y2={y + len} stroke="rgba(225,235,245,0.55)" strokeWidth={2 + random(`rw${i}`) * 1.5} strokeLinecap="round" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Rumah kampung latar sederhana (panggung kecil, dinding papan berwarna, atap pelana seng). */
const BgHouse: React.FC<{ p: V3; w: number; color: string; stilt: number; rot?: number }> = ({ p, w, color, stilt, rot = 0 }) => {
  const h = 1.9;
  const d = 2.4;
  const rise = 0.9;
  const run = d / 2 + 0.25;
  const L = Math.hypot(run, rise);
  const a = Math.atan2(rise, run);
  return (
    <group position={p} rotation={[0, rot, 0]}>
      {stilt > 0
        ? [-1, 1].flatMap((sx) =>
            [-1, 1].map((sz) => (
              <mesh key={`${sx}${sz}`} position={[sx * (w / 2 - 0.15), stilt / 2, sz * (d / 2 - 0.15)]} castShadow>
                <boxGeometry args={[0.14, stilt, 0.14]} />
                <meshStandardMaterial color="#7a5a3a" />
              </mesh>
            )),
          )
        : null}
      <mesh position={[0, stilt + h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial map={plankTex(color, `bg${color}`)} color="#ffffff" roughness={0.9} />
      </mesh>
      {/* jendela gelap */}
      <mesh position={[-w * 0.2, stilt + h * 0.55, d / 2 + 0.01]}>
        <planeGeometry args={[0.6, 0.6]} />
        <meshStandardMaterial color="#2e2a26" />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, stilt + h + rise / 2, (s * run) / 2]} rotation={[s * a, 0, 0]} castShadow>
          <boxGeometry args={[w + 0.4, 0.04, L]} />
          <meshStandardMaterial map={zincTex()} color="#c49a7e" roughness={0.55} metalness={0.3} />
        </mesh>
      ))}
      {[1, -1].map((s) => {
        const g = new THREE.Shape();
        g.moveTo(-d / 2, 0);
        g.lineTo(d / 2, 0);
        g.lineTo(0, rise);
        g.closePath();
        return (
          <mesh key={`g${s}`} position={[(s * w) / 2, stilt + h, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <shapeGeometry args={[g]} />
            <meshStandardMaterial map={plankTex(color, `bg${color}`)} side={THREE.DoubleSide} roughness={0.9} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Pohon rindang (mangga/jambu): batang + gumpalan daun. */
const Tree: React.FC<{ p: V3; h: number; r: number; seed: number }> = ({ p, h, r, seed }) => (
  <group position={p}>
    <mesh position={[0, h / 2, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.17, h, 8]} />
      <meshStandardMaterial color="#6e5a44" roughness={1} />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh
        key={i}
        position={[Math.cos(i * 1.9 + seed) * r * 0.55, h + Math.sin(i * 2.3 + seed) * r * 0.3 + (i === 0 ? r * 0.35 : 0), Math.sin(i * 1.9 + seed) * r * 0.55]}
        castShadow
      >
        <icosahedronGeometry args={[r * (i === 0 ? 0.8 : 0.62), 1]} />
        <meshStandardMaterial color={i % 2 ? "#4c7a33" : "#5d8c3c"} roughness={1} flatShading />
      </mesh>
    ))}
  </group>
);

/** Pisang: batang pendek + daun lebar melengkung. */
const Banana: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => (
  <group position={p} rotation={[0, rot, 0]}>
    <mesh position={[0, 0.9, 0]} castShadow>
      <cylinderGeometry args={[0.09, 0.13, 1.8, 8]} />
      <meshStandardMaterial color="#7d8f4a" roughness={1} />
    </mesh>
    {Array.from({ length: 6 }).map((_, i) => (
      <group key={i} position={[0, 1.75, 0]} rotation={[0, (i / 6) * Math.PI * 2, 0]}>
        <mesh position={[0, 0.25, 0.55]} rotation={[-0.6 + (i % 2) * 0.3, 0, 0]} castShadow>
          <boxGeometry args={[0.36, 0.02, 1.2]} />
          <meshStandardMaterial color={i % 2 ? "#5c8f3a" : "#6ea044"} roughness={0.9} />
        </mesh>
      </group>
    ))}
  </group>
);

const Bush: React.FC<{ p: V3; r: number }> = ({ p, r }) => (
  <mesh position={p} castShadow>
    <icosahedronGeometry args={[r, 1]} />
    <meshStandardMaterial color="#557a34" roughness={1} flatShading />
  </mesh>
);

/** Kampung latar di belakang irisan (masuk kabut). Semua di x < tepi kanan irisan. */
export const Kampung: React.FC = () => (
  <group>
    <BgHouse p={[1.2, 0, -8.5]} w={3.2} color="#C9D6C0" stilt={1.1} />
    <BgHouse p={[-2.6, 0, -12.5]} w={3} color="#B9C9D8" stilt={1.3} rot={0.15} />
    <BgHouse p={[2.4, 0, -13.5]} w={2.6} color="#E2C48E" stilt={0} rot={-0.1} />
    <BgHouse p={[-10, 0, -6]} w={3} color="#D9B9A0" stilt={1.3} rot={0.3} />
    <BgHouse p={[-12, 0, -12]} w={3.2} color="#C7D3B4" stilt={1.3} />
    <Tree p={[3.2, 0, -7.0]} h={2.2} r={1.5} seed={1} />
    <Tree p={[-1.0, 0, -8.0]} h={1.8} r={1.2} seed={2} />
    <Tree p={[-9.0, 0, -3.0]} h={2.2} r={1.5} seed={3} />
            <Bush p={[2.6, 0.25, -3.0]} r={0.45} />
    <Bush p={[-8.6, 0.3, -5]} r={0.6} />
  </group>
);
