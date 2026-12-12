/**
 * Lengan juru masak flanel: sarung tangan (mitten) menggembung dengan jahitan tepi dan bordir jari,
 * manset krem, lalu lengan baju kerucut yang selalu keluar frame di bawah (dipotong frame dengan jelas).
 *
 * Ruang lokal mitten: pergelangan di (0,0,0), jari menunjuk ke -z, punggung tangan ke +y.
 * Tangan kanan: jempol di -x. Tangan kiri: jempol di +x.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { felt, lumpify } from "./felt";
import { Embroider, Fuzz, RunningStitch } from "./Stitch";
import { PAL } from "./Kitchen";
import type { V3 } from "./motion";

export type Side = "L" | "R";

const PALM = { rx: 0.3, ry: 0.13, rz: 0.42, cz: -0.4 };

/** Titik di ruang dunia untuk offset lokal mitten (untuk menaruh benda yang dipegang). */
export const handPoint = (wrist: V3, yaw: number, pitch: number, local: V3, roll = 0): V3 => {
  const e = new THREE.Euler(pitch, yaw, roll, "YXZ");
  const v = new THREE.Vector3(...local).applyEuler(e);
  return [wrist[0] + v.x, wrist[1] + v.y, wrist[2] + v.z];
};

/** Kebalikan handPoint: di mana pergelangan supaya titik lokal `local` mitten tepat di `point`. */
export const wristFor = (point: V3, yaw: number, pitch: number, local: V3, roll = 0): V3 => {
  const e = new THREE.Euler(pitch, yaw, roll, "YXZ");
  const v = new THREE.Vector3(...local).applyEuler(e);
  return [point[0] - v.x, point[1] - v.y, point[2] - v.z];
};

/** Titik ujung jari (untuk menjepit ujung benda). */
export const FINGERTIP: V3 = [0, -0.02, -0.74];
/** Tengah telapak bawah (untuk menggenggam gagang). */
export const PALM_GRIP: V3 = [0, -0.1, -0.42];

/** Titik genggam di bawah telapak (tengah mitten, sedikit di bawah). */
export const GRIP: V3 = [0, -0.16, -0.42];

export type ArmProps = {
  side: Side;
  /** Pergelangan (dunia). */
  wrist: V3;
  /** Bahu (dunia), taruh jauh di luar frame bawah. */
  shoulder: V3;
  yaw?: number;
  pitch?: number;
  roll?: number;
  /** 0 = jempol terbuka, 1 = jempol menjepit (memegang). */
  grip?: number;
  sleeve?: string;
};

export const Arm: React.FC<ArmProps> = ({ side, wrist, shoulder, yaw = 0, pitch = 0, roll = 0, grip = 0, sleeve = PAL.sleeve }) => {
  const s = side === "R" ? -1 : 1; // arah jempol
  const palmGeo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 40, 24);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      // ujung jari sedikit lebih lebar dan bulat, pangkal menyempit ke pergelangan
      const w = z < 0 ? 1.05 : 0.88 + 0.12 * (1 - z);
      p.setXYZ(i, p.getX(i) * PALM.rx * w, p.getY(i) * PALM.ry, z * PALM.rz);
    }
    return lumpify(g, 0.012, 3, side === "R" ? 81 : 82);
  }, [side]);
  const seam = useMemo<V3[]>(() => Array.from({ length: 56 }, (_, i) => {
    const a = (i / 56) * Math.PI * 2;
    const z = Math.sin(a);
    const w = z < 0 ? 1.05 : 0.88 + 0.12 * (1 - z);
    return [Math.cos(a) * PALM.rx * w * 1.01, 0, PALM.cz + z * PALM.rz * 1.01] as V3;
  }), []);
  const fingers = useMemo(
    () =>
      [-0.1, 0, 0.1].map((x) =>
        Array.from({ length: 5 }, (_, i) => {
          const z = -0.62 - i * 0.04;
          const dz = (z - PALM.cz) / PALM.rz;
          const y = PALM.ry * Math.sqrt(Math.max(0, 1 - (x / PALM.rx) ** 2 - dz * dz)) + 0.006;
          return [x, y, z] as V3;
        }),
      ),
    [],
  );
  // lengan baju dari pergelangan ke bahu (dunia)
  const a = new THREE.Vector3(...wrist);
  const b = new THREE.Vector3(...shoulder);
  const len = a.distanceTo(b);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  const cuffQ = q.clone();
  const handMat = felt(PAL.skin, { repeat: 2 });
  const thumbYaw = s * (0.75 - grip * 0.65);
  return (
    <group>
      {/* lengan baju (kerucut, ujung bahu jauh di luar frame) */}
      <mesh position={mid} quaternion={q} castShadow>
        <cylinderGeometry args={[0.42, 0.25, len, 28, 1, true]} />
        <primitive object={felt(sleeve, { repeat: 3 })} attach="material" />
      </mesh>
      {/* manset krem di ujung lengan */}
      <group position={a.clone().add(b.clone().sub(a).normalize().multiplyScalar(0.12))} quaternion={cuffQ}>
        <mesh castShadow>
          <torusGeometry args={[0.25, 0.08, 12, 32]} />
          <primitive object={felt(PAL.cream)} attach="material" />
        </mesh>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <RunningStitch path={Array.from({ length: 32 }, (_, i) => [Math.cos((i / 32) * 6.283) * 0.335, 0, Math.sin((i / 32) * 6.283) * 0.335] as V3)} color={PAL.sleeve} len={0.06} gap={0.04} r={0.012} lift={[0, 0, 0]} />
        </group>
      </group>
      {/* mitten */}
      <group position={wrist} rotation={new THREE.Euler(pitch, yaw, roll, "YXZ")}>
        <mesh geometry={palmGeo} material={handMat} position={[0, 0, PALM.cz]} castShadow receiveShadow />
        <RunningStitch path={seam} color={PAL.cream} len={0.07} gap={0.045} r={0.013} lift={[0, 0, 0]} />
        <Fuzz path={seam} count={45} color="#ffe2cc" len={0.05} seed={`hand${side}`} out="radial" />
        {fingers.map((f, i) => (
          <Embroider key={i} path={f} color="#b97a55" r={0.011} len={0.035} />
        ))}
        {/* jempol */}
        <group position={[s * 0.2, -0.02, -0.22]} rotation={[0, thumbYaw, 0]}>
          <mesh position={[s * 0.13, -grip * 0.05, -0.06]} rotation={[Math.PI / 2 - 0.3, 0, s * 0.9]} castShadow>
            <capsuleGeometry args={[0.085, 0.16, 6, 14]} />
            <primitive object={handMat} attach="material" />
          </mesh>
        </group>
      </group>
    </group>
  );
};
