/**
 * Alat dan benda yang dipegang tokoh. Semua diletakkan di ruang tangan Worker:
 * sumbu -y = arah lengan bawah keluar dari kepalan, +z = depan telapak.
 * Parameter `rot` untuk menyetel arah benda di kepalan.
 */
import React from "react";
import * as THREE from "three";
import { PAL } from "./palette";
import { backfillTex, brickTex, concreteTex, plankTex, postTex } from "./textures";

type R = [number, number, number];

/** Sekop: gagang 1.1 m menembus kepalan, mata sekop di ujung bawah. */
export const Shovel: React.FC<{ rot?: R; dirt?: number }> = ({ rot = [0, 0, 0], dirt = 0 }) => (
  <group rotation={rot}>
    <mesh position={[0, -0.35, 0]} castShadow>
      <cylinderGeometry args={[0.018, 0.018, 1.1, 8]} />
      <meshStandardMaterial color={PAL.woodLight} roughness={0.7} />
    </mesh>
    <mesh position={[0, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.02, 0.02, 0.12, 8]} />
      <meshStandardMaterial color="#2b2b2b" />
    </mesh>
    <group position={[0, -0.98, 0.02]} rotation={[0.25, 0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.22, 0.28, 0.015]} />
        <meshStandardMaterial color="#6f7579" metalness={0.6} roughness={0.4} />
      </mesh>
      {dirt > 0.05 ? (
        <mesh position={[0, -0.03, 0.04]} scale={[1, dirt, 1]}>
          <sphereGeometry args={[0.1, 8, 6]} />
          <meshStandardMaterial map={backfillTex()} roughness={1} />
        </mesh>
      ) : null}
    </group>
  </group>
);

/** Palu: gagang di kepalan mengarah ke depan (+z), kepala besi di ujung. */
export const Hammer: React.FC<{ rot?: R }> = ({ rot = [0, 0, 0] }) => (
  <group rotation={rot}>
    <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.015, 0.015, 0.34, 8]} />
      <meshStandardMaterial color={PAL.woodDark} />
    </mesh>
    <mesh position={[0, 0.0, 0.28]} castShadow>
      <boxGeometry args={[0.04, 0.13, 0.05]} />
      <meshStandardMaterial color="#3d4246" metalness={0.7} roughness={0.35} />
    </mesh>
  </group>
);

/** Ember adukan semen, tergantung di kepalan. `tilt` 0..1 memiringkan ember untuk menuang. */
export const Bucket: React.FC<{ tilt?: number; full?: number; rot?: R }> = ({ tilt = 0, full = 1, rot = [0, 0, 0] }) => (
  <group rotation={rot}>
    <group position={[0, -0.04, 0.12]} rotation={[tilt * 1.6, 0, 0]}>
      <mesh position={[0, -0.12, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.12, 0.24, 16, 1, true]} />
        <meshStandardMaterial color="#2c2c30" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.24, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.01, 16]} />
        <meshStandardMaterial color="#2c2c30" />
      </mesh>
      {full > 0.05 ? (
        <mesh position={[0, -0.24 + 0.2 * full, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.01, 16]} />
          <meshStandardMaterial map={concreteTex()} color="#8d8a84" roughness={0.4} />
        </mesh>
      ) : null}
    </group>
  </group>
);

/** Papan panjang (dipikul di bahu, memanjang ke depan-belakang). */
export const Plank: React.FC<{ len?: number; rot?: R; w?: number }> = ({ len = 2.4, rot = [0, 0, 0], w = 0.2 }) => (
  <mesh rotation={rot} castShadow>
    <boxGeometry args={[w, 0.04, len]} />
    <meshStandardMaterial map={plankTex()} color="#e8cfa8" roughness={0.8} />
  </mesh>
);

/** Tiang kayu kecil yang dipikul. */
export const Post: React.FC<{ len?: number; rot?: R }> = ({ len = 2.2, rot = [0, 0, 0] }) => (
  <mesh rotation={rot} castShadow>
    <boxGeometry args={[0.12, 0.12, len]} />
    <meshStandardMaterial map={postTex()} color="#e9cfae" roughness={0.8} />
  </mesh>
);

/** Tumpukan bata (props lokasi). */
export const BrickStack: React.FC<{ position: R; n?: number }> = ({ position, n = 4 }) => (
  <group position={position}>
    {Array.from({ length: n }).map((_, i) => (
      <mesh key={i} position={[0, 0.06 + i * 0.11, 0]} rotation={[0, (i % 2) * 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.1, 0.48]} />
        <meshStandardMaterial map={brickTex()} roughness={0.9} />
      </mesh>
    ))}
  </group>
);

/** Gerobak dorong sederhana. */
export const Barrow: React.FC<{ position: R; rot?: number; load?: string }> = ({ position, rot = 0, load = "#8f8b83" }) => (
  <group position={position} rotation={[0, rot, 0]}>
    <mesh position={[0, 0.42, 0]} rotation={[0.08, 0, 0]} castShadow>
      <boxGeometry args={[0.55, 0.26, 0.8]} />
      <meshStandardMaterial color="#3E6E8E" metalness={0.4} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.56, 0]}>
      <boxGeometry args={[0.48, 0.02, 0.72]} />
      <meshStandardMaterial color={load} roughness={1} map={concreteTex()} />
    </mesh>
    <mesh position={[0, 0.17, 0.48]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.17, 0.17, 0.08, 16]} />
      <meshStandardMaterial color="#1f1f1f" />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.22, 0.4, -0.65]} rotation={[Math.PI / 2 - 0.3, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.7, 6]} />
        <meshStandardMaterial color="#555" />
      </mesh>
    ))}
  </group>
);

/** Tangga bambu bersandar. */
export const Ladder: React.FC<{ position: R; height: number; tilt?: number; rotY?: number }> = ({ position, height, tilt = 0.25, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <group rotation={[-tilt, 0, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.2, height / 2, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, height, 8]} />
          <meshStandardMaterial color={PAL.bamboo} roughness={0.6} />
        </mesh>
      ))}
      {Array.from({ length: Math.floor(height / 0.32) }).map((_, i) => (
        <mesh key={i} position={[0, 0.25 + i * 0.32, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.42, 6]} />
          <meshStandardMaterial color={PAL.bambooDark} roughness={0.6} />
        </mesh>
      ))}
    </group>
  </group>
);
