/**
 * Botol produk: kaca fisik (transmission + ior + clearcoat), isi sambal bertekstur, label kanvas mengilap,
 * tutup logam bergerigi. Label menghadap +Z saat rot = 0 (bagian tengah label = nama merek).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./core";
import { BOTTLE, makeCapGeometry, makeGlassGeometry, makeSauceGeometry } from "./geometry";
import { getSauceTexture, useLabelTexture, type LabelSpec } from "./textures";

const glassGeo = makeGlassGeometry();
const capGeo = makeCapGeometry();
const sauceGeos = new Map<number, THREE.BufferGeometry>();
const sauceGeo = (level: number) => {
  const k = Math.round(level * 100) / 100;
  let g = sauceGeos.get(k);
  if (!g) {
    g = makeSauceGeometry(k);
    sauceGeos.set(k, g);
  }
  return g;
};

const LABEL_ARC = Math.PI * 1.45;
const LABEL_R = BOTTLE.r + 0.007;

export type BottleProps = {
  label: LabelSpec;
  position?: V3;
  rot?: number;
  scale?: number;
  capColor?: string;
  level?: number;
  /** 0..1 kilau tambahan di kaca (sapuan cahaya saat reveal). */
  sheen?: number;
};

export const Bottle: React.FC<BottleProps> = ({ label, position = [0, 0, 0], rot = 0, scale = 1, capColor = "#b8141a", level = BOTTLE.fill, sheen = 0 }) => {
  const labelTex = useLabelTexture(label);
  const sauceTex = getSauceTexture();
  const labelGeo = useMemo(
    () => new THREE.CylinderGeometry(LABEL_R, LABEL_R, BOTTLE.labelY[1] - BOTTLE.labelY[0], 160, 1, true, -LABEL_ARC / 2, LABEL_ARC),
    [],
  );
  return (
    <group position={position} rotation={[0, rot, 0]} scale={scale}>
      {/* isi sambal (opak, di dalam kaca) */}
      <mesh geometry={sauceGeo(level)} castShadow>
        <meshPhysicalMaterial
          color="#ffffff"
          map={sauceTex}
          roughness={0.32}
          clearcoat={0.8}
          clearcoatRoughness={0.12}
          emissive="#2a0200"
          emissiveIntensity={0.6}
        />
      </mesh>
      {/* kaca */}
      <mesh geometry={glassGeo} castShadow>
        <meshPhysicalMaterial
          color="#ffffff"
          transmission={1}
          thickness={0.35}
          ior={1.5}
          roughness={0.03}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.02}
          specularIntensity={1}
          envMapIntensity={1.4 + sheen * 1.6}
          attenuationColor="#fff1ea"
          attenuationDistance={2.5}
        />
      </mesh>
      {/* label */}
      <mesh geometry={labelGeo} position={[0, (BOTTLE.labelY[0] + BOTTLE.labelY[1]) / 2, 0]}>
        <meshPhysicalMaterial map={labelTex} roughness={0.38} clearcoat={1} clearcoatRoughness={0.06} envMapIntensity={0.9} />
      </mesh>
      {/* tutup */}
      <mesh geometry={capGeo} castShadow>
        <meshPhysicalMaterial color={capColor} metalness={0.55} roughness={0.26} clearcoat={1} clearcoatRoughness={0.04} />
      </mesh>
      {/* cincin emas di bawah tutup */}
      <mesh position={[0, BOTTLE.neckTop - 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[BOTTLE.neckR + 0.04, 0.012, 10, 120]} />
        <meshStandardMaterial color="#d8aa52" metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
};
