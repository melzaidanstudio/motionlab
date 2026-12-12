/**
 * Kucing oranye low-poly 3D: badan, kepala, telinga, ekor berantai, empat kaki bersendi (IK).
 * Telapak kaki ditaruh di permukaan (bangku, meja) atau dilipat saat melompat.
 */
import React from "react";
import * as THREE from "three";
import { arcGeo, Cone, Flat, Gem, GEO, ik2, mat, Seg, td, tp, type V3 } from "./geo";

export type CatPose = {
  pos: V3; // pusat badan
  yaw: number; // 0 = menghadap +z
  pitch: number; // + = hidung turun
  roll?: number;
  head: V3; // pitch, yaw, roll relatif badan
  /** target telapak: depan kiri, depan kanan, belakang kiri, belakang kanan (dunia). */
  paws: [V3, V3, V3, V3];
  tail: { up: number; swish: number; curl: number };
  eyes: { open: number; happy: number };
  ears: number; // 0 tegak, 1 rebah
  mouth: number; // 0..1 (menguap / mengeong)
  squash?: number; // + gepeng (mendarat), - memanjang (melompat)
};

export const CAT = {
  orange: "#f29a4b",
  dark: "#d9773a",
  cream: "#ffe4c4",
  pink: "#f28c9c",
  ink: "#3a2a26",
};

export const CAT_DIM = { shoulder: [0.065, -0.02, 0.14] as V3, hip: [0.07, -0.01, -0.15] as V3, l1: 0.11, l2: 0.11, head: [0, 0.1, 0.24] as V3 };

export type CatSkel = {
  pose: CatPose;
  body: THREE.Matrix4;
  head: THREE.Matrix4;
  joints: { root: V3; mid: V3; end: V3 }[];
  tail: V3[];
};

export const solveCat = (p: CatPose): CatSkel => {
  const sq = p.squash ?? 0;
  const body = mat(p.pos, [p.pitch, p.yaw, p.roll ?? 0]);
  const head = body.clone().multiply(mat([CAT_DIM.head[0], CAT_DIM.head[1] - sq * 0.03, CAT_DIM.head[2]], p.head));
  const roots: V3[] = [
    [CAT_DIM.shoulder[0], CAT_DIM.shoulder[1], CAT_DIM.shoulder[2]],
    [-CAT_DIM.shoulder[0], CAT_DIM.shoulder[1], CAT_DIM.shoulder[2]],
    [CAT_DIM.hip[0], CAT_DIM.hip[1], CAT_DIM.hip[2]],
    [-CAT_DIM.hip[0], CAT_DIM.hip[1], CAT_DIM.hip[2]],
  ];
  const joints = roots.map((r, i) => {
    const root = tp(body, r);
    const pole = td(body, i < 2 ? [0, 0.2, -1] : [0, 0.2, 1]);
    const { mid, end } = ik2(root, p.paws[i], CAT_DIM.l1, CAT_DIM.l2, pole, `kucing kaki ${i}`);
    return { root, mid, end };
  });
  // ekor: rantai 7 titik, naik lalu melengkung, bergoyang
  const tail: V3[] = [];
  let pt = new THREE.Vector3(0, 0.04, -0.23);
  let dir = new THREE.Vector3(0, 0.25 + p.tail.up * 0.6, -1).normalize();
  for (let i = 0; i < 8; i++) {
    tail.push(tp(body, [pt.x, pt.y, pt.z]));
    const bend = new THREE.Euler(-p.tail.curl * 0.22, Math.sin(p.tail.swish + i * 0.55) * 0.22 * (0.4 + i * 0.12), 0);
    dir = dir.applyEuler(bend).normalize();
    pt = pt.clone().add(dir.clone().multiplyScalar(0.055));
  }
  return { pose: p, body, head, joints, tail };
};

const Matrix: React.FC<{ m: THREE.Matrix4; children: React.ReactNode }> = ({ m, children }) => {
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  m.decompose(p, q, s);
  return (
    <group position={p} quaternion={q}>
      {children}
    </group>
  );
};

export const CatMesh: React.FC<{ sk: CatSkel }> = ({ sk }) => {
  const p = sk.pose;
  const sq = p.squash ?? 0;
  const eyeOpen = p.eyes.open * (1 - p.eyes.happy);
  return (
    <group>
      <Matrix m={sk.body}>
        <mesh geometry={GEO.gem1} scale={[0.115 * (1 + sq * 0.25), 0.11 * (1 - sq * 0.3), 0.23 * (1 - sq * 0.1)]} castShadow receiveShadow>
          <Flat color={CAT.orange} />
        </mesh>
        {/* belang tabby: busur pendek di PUNGGUNG saja (bukan cincin keliling), memendek ke ujung badan */}
        {[-0.15, -0.09, -0.03, 0.03, 0.09].map((z, i) => {
          const k = Math.sqrt(1 - (z / 0.235) ** 2);
          const arc = Math.PI * (0.62 - Math.abs(z) * 0.9);
          return (
            <mesh
              key={i}
              geometry={arcGeo(1, 0.075, arc, 5)}
              position={[0, 0, z]}
              rotation={[0, 0, (Math.PI - arc) / 2]}
              scale={[0.116 * (1 + sq * 0.25) * k, 0.111 * (1 - sq * 0.3) * k, 0.15]}
            >
              <Flat color={CAT.dark} />
            </mesh>
          );
        })}
        {/* garis punggung memanjang */}
        <mesh geometry={GEO.gem0} position={[0, 0.103 * (1 - sq * 0.3), -0.02]} scale={[0.018, 0.012, 0.17]}>
          <Flat color={CAT.dark} />
        </mesh>
        {/* dada krem */}
        <mesh geometry={GEO.gem0} position={[0, -0.03, 0.15]} scale={[0.07, 0.07, 0.07]}>
          <Flat color={CAT.cream} />
        </mesh>
      </Matrix>
      {sk.joints.map((j, i) => (
        <group key={i}>
          <Seg a={j.root} b={j.mid} r={0.042} r2={0.032} color={CAT.orange} sides={5} />
          <Seg a={j.mid} b={j.end} r={0.03} r2={0.026} color={i < 2 ? CAT.orange : CAT.dark} sides={5} />
          <Gem position={[j.end[0], j.end[1] + 0.002, j.end[2]]} scale={[0.034, 0.024, 0.04]} color={CAT.cream} />
        </group>
      ))}
      {sk.tail.slice(0, -1).map((a, i) => (
        <Seg key={i} a={a} b={sk.tail[i + 1]} r={0.03 - i * 0.002} r2={0.028 - i * 0.002} color={i > 4 ? CAT.dark : CAT.orange} sides={5} />
      ))}
      <Matrix m={sk.head}>
        <mesh geometry={GEO.gem1} scale={[0.115, 0.1, 0.1]} castShadow receiveShadow>
          <Flat color={CAT.orange} />
        </mesh>
        {/* tanda "M" di dahi: tiga garis tipis rebah di atas kepala */}
        {[-0.032, 0, 0.032].map((x, i) => (
          <mesh key={i} geometry={GEO.box} position={[x, 0.085, 0.035]} rotation={[-0.6, 0, x * 5]} scale={[0.011, 0.005, 0.055 - Math.abs(x) * 0.5]}>
            <Flat color={CAT.dark} />
          </mesh>
        ))}
        {/* moncong */}
        <mesh geometry={GEO.gem0} position={[0, -0.035, 0.075]} scale={[0.055, 0.04, 0.04]} castShadow>
          <Flat color={CAT.cream} />
        </mesh>
        <mesh geometry={GEO.gem0} position={[0, -0.018, 0.112]} scale={[0.014, 0.01, 0.01]}>
          <Flat color={CAT.pink} />
        </mesh>
        {/* telinga */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.06, 0.07, -0.005]} rotation={[-0.2 - p.ears * 0.9, 0, s * (-0.25 - p.ears * 0.7)]}>
            <Cone sides={3} position={[0, 0.04, 0]} scale={[0.04, 0.08, 0.03]} color={CAT.orange} />
            <Cone sides={3} position={[0, 0.035, 0.008]} scale={[0.022, 0.05, 0.012]} color={CAT.pink} shadow={false} />
          </group>
        ))}
        {/* mata */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.045, 0.012, 0.087]} rotation={[0, s * 0.35, 0]}>
            {eyeOpen > 0.05 ? (
              <mesh geometry={GEO.gem1} scale={[0.017, 0.022 * eyeOpen, 0.008]}>
                <Flat color={CAT.ink} rough={0.4} />
              </mesh>
            ) : null}
            {p.eyes.happy > 0.05 ? (
              <mesh geometry={arcGeo(0.016, 0.005)} position={[0, -0.006, 0.003]} scale={[1, p.eyes.happy, 1]}>
                <Flat color={CAT.ink} />
              </mesh>
            ) : null}
          </group>
        ))}
        {/* mulut */}
        {p.mouth > 0.05 ? (
          <mesh geometry={GEO.gem0} position={[0, -0.06, 0.09]} scale={[0.022, 0.025 * p.mouth, 0.01]}>
            <meshBasicMaterial color="#7a2f3a" />
          </mesh>
        ) : null}
        {/* kumis */}
        {[-1, 1].map((s) =>
          [0, 1].map((k) => (
            <mesh key={`${s}${k}`} geometry={GEO.box} position={[s * 0.085, -0.03 - k * 0.012, 0.075]} rotation={[0, 0, s * (0.12 - k * 0.2)]} scale={[0.07, 0.003, 0.003]}>
              <meshBasicMaterial color="#fff6ea" />
            </mesh>
          )),
        )}
      </Matrix>
    </group>
  );
};

const rotY = (x: number, z: number, yaw: number): [number, number] => [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)];

/**
 * Sikap dasar kucing di permukaan `base` (titik lantai/bangku): k = 0 berdiri santai, k = 1 merunduk siap lompat.
 * Hasilnya pos, pitch, dan paws; lengkapi dengan yaw, head, tail, eyes, ears, mouth.
 */
export const catStance = (base: V3, yaw: number, k: number) => {
  const pitch = -0.1 + 0.16 * k;
  const h = 0.235 - 0.12 * k;
  const back = 0.02 * k;
  const [bx, bz] = rotY(0, -back, yaw);
  const paw = (x: number, z: number): V3 => {
    const [px, pz] = rotY(x, z, yaw);
    return [base[0] + px, base[1] + 0.022, base[2] + pz];
  };
  return {
    pos: [base[0] + bx, base[1] + h, base[2] + bz] as V3,
    pitch,
    paws: [paw(0.055, 0.15 + 0.06 * k), paw(-0.055, 0.15 + 0.06 * k), paw(0.07, -0.15 - 0.02 * k), paw(-0.07, -0.15 - 0.02 * k)] as [V3, V3, V3, V3],
  };
};
