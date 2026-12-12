/**
 * Tokoh orang low-poly 3D sungguhan: badan bersegi, lengan dan kaki bersendi (bahu-siku, pinggul-lutut),
 * diselesaikan dengan IK dua tulang supaya tangan TEPAT di benda yang dipegang dan telapak kaki
 * TEPAT di lantai. Dua lengan, dua kaki, satu kepala: tidak pernah lebih.
 */
import React from "react";
import * as THREE from "three";
import { arcGeo, Box, Cone, Cyl, Flat, Gem, GEO, ik2, mat, Seg, Taper, td, tp, type V3 } from "./geo";

export type Face = {
  /** 0 = mata terbuka, 1 = terpejam (kedip). */
  blink: number;
  /** 0..1 mata membesar (kaget). */
  wide: number;
  /** 0..1 mata senyum melengkung (tertawa / bahagia). */
  happy: number;
  /** -1 alis turun .. 1 alis naik. */
  brow: number;
  /** 0..1 senyum. */
  smile: number;
  /** 0..1 mulut terbuka. */
  open: number;
  /** arah bola mata, -1..1. */
  lookX?: number;
  lookY?: number;
};

export type PersonPose = {
  x: number;
  z: number;
  yaw: number;
  /** tinggi panggul dari lantai tokoh (lantai = floor). */
  pelvis: number;
  lean: number;
  side: number;
  twist: number;
  /** 0..1 bahu naik (kaget). */
  shrug: number;
  head: V3; // pitch, yaw, roll relatif badan
  footL: [number, number];
  footR: [number, number];
  /** target tangan di dunia, null = tangan menggantung santai. */
  handL: V3 | null;
  handR: V3 | null;
  face: Face;
  /** angkat telapak kaki saat melangkah (meter). */
  liftL?: number;
  liftR?: number;
};

export type PersonLook = {
  skin: string;
  shirt: string;
  legs: string;
  shoe: string;
  ink: string;
  blush: string;
  /** kerudung: cangkang kepala + lingkar dagu + jubah bahu. Kosong = rambut. */
  hijab?: string;
  /** warna rambut bila tanpa kerudung. */
  hair?: string;
  /** celemek di depan badan. */
  apron?: string;
  /** rok panjang; kosong = celana (paha terlihat, warna `legs`). */
  skirt?: string;
  /** topi: caping petani (kerucut lebar) atau peci. */
  hat?: { kind: "caping" | "peci"; color: string; color2?: string };
};

export const SARI: PersonLook = {
  skin: "#e2a67f",
  hijab: "#b9a0e6",
  shirt: "#f4c463",
  apron: "#fff3df",
  skirt: "#7f93d1",
  legs: "#6c5c86",
  shoe: "#8a5a44",
  ink: "#3b2a3a",
  blush: "#f08f98",
};

// Ukuran tubuh (meter dunia). Proporsi mainan: kepala besar, lengan agak panjang.
export const BODY = {
  ankle: 0.07,
  thigh: 0.44,
  shin: 0.42,
  hipW: 0.1,
  torso: 0.55,
  shoulderW: 0.21,
  upper: 0.3,
  fore: 0.32,
  headR: 0.17,
  neck: 0.6,
};

export type Skeleton = {
  pose: PersonPose;
  floor: number;
  torso: THREE.Matrix4;
  pelvisM: THREE.Matrix4;
  head: THREE.Matrix4;
  sh: { L: V3; R: V3 };
  el: { L: V3; R: V3 };
  hand: { L: V3; R: V3 };
  hip: { L: V3; R: V3 };
  knee: { L: V3; R: V3 };
  ankle: { L: V3; R: V3 };
};

/** Matriks badan (untuk menghitung target tangan relatif badan). */
export const torsoOf = (pose: PersonPose, floor: number): THREE.Matrix4 =>
  mat([pose.x, floor + pose.pelvis, pose.z], [pose.lean, pose.yaw + pose.twist, pose.side]);
/** Posisi tangan santai di samping pinggul. */
export const restHand = (pose: PersonPose, floor: number, k: "L" | "R"): V3 => tp(torsoOf(pose, floor), [k === "L" ? 0.25 : -0.25, 0.02, 0.06]);

/** Hitung semua sendi dari pose. Murni (tanpa React), jadi bisa dipakai untuk memeriksa jangkauan. */
export const solvePerson = (pose: PersonPose, floor: number, tag = "orang"): Skeleton => {
  const P: V3 = [pose.x, floor + pose.pelvis, pose.z];
  const pelvisM = mat(P, [0, pose.yaw, 0]);
  const torso = mat(P, [pose.lean, pose.yaw + pose.twist, pose.side]);
  const shY = BODY.torso - 0.02 + pose.shrug * 0.07;
  const sh = { L: tp(torso, [BODY.shoulderW, shY, 0]), R: tp(torso, [-BODY.shoulderW, shY, 0]) };
  const neckM = mat([0, BODY.neck + pose.shrug * 0.02, 0], [pose.head[0], pose.head[1], pose.head[2]]);
  const head = torso.clone().multiply(neckM);

  const arm = (s: 1 | -1, target: V3 | null, k: "L" | "R") => {
    const T = target ?? tp(torso, [s * 0.25, 0.02, 0.06]);
    const pole = td(torso, [s * 0.55, -0.35, -0.75]);
    return ik2(sh[k], T, BODY.upper, BODY.fore, pole, `${tag} tangan ${k}`);
  };
  const aL = arm(1, pose.handL, "L");
  const aR = arm(-1, pose.handR, "R");

  const hip = { L: tp(pelvisM, [BODY.hipW, 0, 0]), R: tp(pelvisM, [-BODY.hipW, 0, 0]) };
  const kneePole = td(pelvisM, [0, 0, 1]);
  const ankle = {
    L: [pose.footL[0], floor + BODY.ankle + (pose.liftL ?? 0), pose.footL[1]] as V3,
    R: [pose.footR[0], floor + BODY.ankle + (pose.liftR ?? 0), pose.footR[1]] as V3,
  };
  const lL = ik2(hip.L, ankle.L, BODY.thigh, BODY.shin, kneePole, `${tag} kaki L`);
  const lR = ik2(hip.R, ankle.R, BODY.thigh, BODY.shin, kneePole, `${tag} kaki R`);
  return {
    pose,
    floor,
    torso,
    pelvisM,
    head,
    sh,
    el: { L: aL.mid, R: aR.mid },
    hand: { L: aL.end, R: aR.end },
    hip,
    knee: { L: lL.mid, R: lR.mid },
    ankle: { L: lL.end, R: lR.end },
  };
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

/** Wajah: dipasang di permukaan depan kepala (lokal kepala, +z = depan). */
const FaceMesh: React.FC<{ f: Face; look: PersonLook; r: number }> = ({ f, look, r }) => {
  const eyeY = 0.0;
  const eyeX = 0.062;
  const zOn = (x: number, y: number) => Math.sqrt(Math.max(0, r * r - x * x - y * y)) - 0.004;
  const lx = (f.lookX ?? 0) * 0.008;
  const ly = (f.lookY ?? 0) * 0.008;
  const openEye = Math.max(0.08, 1 - f.blink) * (1 - f.happy);
  const eyeS = 1 + f.wide * 0.35;
  const browY = 0.058 + f.brow * 0.022 + f.wide * 0.012;
  const mouthY = -0.078;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * eyeX, eyeY, zOn(s * eyeX, eyeY)]} rotation={[0, s * 0.36, 0]}>
          {openEye > 0.02 ? (
            <>
              <mesh geometry={GEO.gem1} position={[lx, ly, 0]} scale={[0.022 * eyeS, 0.03 * eyeS * openEye, 0.012]}>
                <Flat color={look.ink} rough={0.5} />
              </mesh>
              <mesh geometry={GEO.gem0} position={[lx + 0.007, ly + 0.01 * openEye, 0.01]} scale={0.006 * eyeS}>
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </>
          ) : null}
          {f.happy > 0.02 ? (
            <mesh geometry={arcGeo(0.02, 0.0065)} position={[0, -0.006, 0.004]} scale={[1, f.happy, 1]}>
              <Flat color={look.ink} />
            </mesh>
          ) : null}
          {/* alis */}
          <mesh geometry={GEO.box} position={[0, browY, 0.002]} rotation={[0, 0, s * (-0.25 * f.brow + 0.1 * f.wide) ]} scale={[0.046, 0.011, 0.01]}>
            <Flat color={look.ink} />
          </mesh>
          {/* pipi merona */}
          <mesh geometry={GEO.gem0} position={[s * 0.035, -0.05, -0.012]} scale={[0.03, 0.017, 0.008]}>
            <Flat color={look.blush} opacity={0.55 + 0.35 * f.happy} />
          </mesh>
        </group>
      ))}
      {/* hidung */}
      <mesh geometry={GEO.gem0} position={[0, -0.03, zOn(0, -0.03) + 0.012]} scale={[0.018, 0.02, 0.018]} castShadow>
        <Flat color={look.skin} />
      </mesh>
      {/* mulut */}
      <group position={[0, mouthY, zOn(0, mouthY) + 0.002]} rotation={[-0.35, 0, 0]}>
        {f.open < 0.15 ? (
          <mesh geometry={arcGeo(0.03, 0.007)} rotation={[0, 0, Math.PI]} scale={[1, 0.25 + 0.75 * f.smile, 1]}>
            <Flat color={look.ink} />
          </mesh>
        ) : (
          <>
            {/* mulut terbuka: tawa (D) atau kaget (O) */}
            <mesh
              geometry={f.smile > 0.5 ? halfDisc : GEO.gem1}
              position={[0, f.smile > 0.5 ? 0.008 : 0, 0.002]}
              scale={f.smile > 0.5 ? [0.042, 0.042 * (0.4 + 0.6 * f.open), 1] : [0.022, 0.03 * f.open, 0.008]}
            >
              <meshBasicMaterial color="#6e2b3a" side={THREE.DoubleSide} />
            </mesh>
            {f.smile > 0.5 ? (
              <mesh geometry={GEO.gem0} position={[0, -0.013 * f.open, 0.004]} scale={[0.018, 0.009 * f.open, 0.004]}>
                <meshBasicMaterial color="#f27d8f" />
              </mesh>
            ) : null}
          </>
        )}
      </group>
    </group>
  );
};

const halfDisc = new THREE.CircleGeometry(1, 7, Math.PI, Math.PI);

/** Mesh tokoh. Kaki dan lengan digambar sebagai batang di antara sendi hasil IK. */
export const PersonMesh: React.FC<{ sk: Skeleton; look: PersonLook }> = ({ sk, look }) => {
  const { pose } = sk;
  const r = BODY.headR;
  const skirtTop = pose.pelvis + 0.06;
  const skirtBottom = 0.2;
  const skirtH = skirtTop - skirtBottom;
  const footDir = (yaw: number): V3 => [Math.sin(yaw) * 0.05, 0, Math.cos(yaw) * 0.05];
  return (
    <group>
      {/* kaki: paha (di dalam rok), betis, sandal */}
      {(["L", "R"] as const).map((k) => {
        const fd = footDir(pose.yaw);
        return (
          <group key={k}>
            <Seg a={sk.hip[k]} b={sk.knee[k]} r={0.07} r2={0.06} color={look.legs} />
            <Seg a={sk.knee[k]} b={sk.ankle[k]} r={0.058} r2={0.048} color={look.legs} />
            <Gem position={sk.knee[k]} scale={0.062} color={look.legs} />
            <Box
              position={[sk.ankle[k][0] + fd[0], sk.ankle[k][1] - BODY.ankle + 0.032, sk.ankle[k][2] + fd[2]]}
              rotation={[0, pose.yaw, 0]}
              scale={[0.1, 0.064, 0.21]}
              color={look.shoe}
            />
          </group>
        );
      })}
      {/* rok panjang (ikut panggul) atau pinggul celana */}
      <Matrix m={sk.pelvisM}>
        {look.skirt ? (
          <Taper top={0.18} bottom={0.27} sides={7} position={[0, skirtTop - skirtH / 2 - pose.pelvis, 0]} scale={[1, skirtH, 1]} rotation={[0, 0.2, 0]} color={look.skirt} />
        ) : (
          <Taper top={0.19} bottom={0.17} sides={7} position={[0, 0.02, 0]} scale={[1, 0.16, 0.85]} rotation={[0, 0.2, 0]} color={look.legs} />
        )}
      </Matrix>
      {/* badan + celemek + jubah kerudung di bahu */}
      <Matrix m={sk.torso}>
        <Taper top={0.215} bottom={0.18} sides={6} position={[0, BODY.torso / 2, 0]} scale={[1, BODY.torso + 0.02, 1]} rotation={[0, Math.PI / 6, 0]} color={look.shirt} />
        {look.apron ? (
          <>
            <Box position={[0, 0.2, 0.168]} rotation={[-0.06, 0, 0]} scale={[0.25, 0.4, 0.025]} color={look.apron} />
            <Box position={[0, 0.06, 0.172]} scale={[0.33, 0.035, 0.03]} color={look.apron} />
          </>
        ) : null}
        {look.hijab ? (
          <>
            {/* jubah: kerucut terpancung lebar yang menutup bahu depan DAN belakang (bukan celemek dada) */}
            <Taper top={0.42} bottom={1} sides={8} position={[0, BODY.torso - 0.04, -0.01]} scale={[0.3, 0.24, 0.27]} rotation={[0, Math.PI / 8, 0]} color={look.hijab} />
            {/* ujung depan sedikit meruncing ke bawah, menutup leher */}
            <Cone sides={4} position={[0, BODY.torso - 0.2, 0.13]} rotation={[Math.PI - 0.22, Math.PI / 4, 0]} scale={[0.13, 0.12, 0.05]} color={look.hijab} />
          </>
        ) : null}
      </Matrix>
      {/* lengan: bahu, lengan atas, siku, lengan bawah, tangan */}
      {(["L", "R"] as const).map((k) => {
        const h = sk.hand[k];
        const e = sk.el[k];
        const wrist: V3 = [e[0] + (h[0] - e[0]) * 0.84, e[1] + (h[1] - e[1]) * 0.84, e[2] + (h[2] - e[2]) * 0.84];
        const fq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(h[0] - e[0], h[1] - e[1], h[2] - e[2]).normalize());
        return (
          <group key={k}>
            <Gem position={sk.sh[k]} scale={0.085} color={look.shirt} />
            <Seg a={sk.sh[k]} b={e} r={0.07} r2={0.06} color={look.shirt} />
            <Gem position={e} scale={0.062} color={look.shirt} />
            <Seg a={e} b={wrist} r={0.058} r2={0.05} color={look.shirt} />
            <mesh geometry={GEO.dodec} position={h} quaternion={fq} scale={[0.058, 0.07, 0.045]} castShadow receiveShadow>
              <Flat color={look.skin} />
            </mesh>
          </group>
        );
      })}
      {/* kepala dengan kerudung */}
      <Matrix m={sk.head}>
        <group position={[0, r + 0.01, 0]}>
          <mesh geometry={GEO.gem1} scale={[r, r * 1.04, r]} castShadow receiveShadow>
            <Flat color={look.skin} />
          </mesh>
          {look.hijab ? (
            <>
              {/* cangkang kerudung digeser ke belakang: wajah terbuka berbentuk oval */}
              <mesh geometry={GEO.gem1} position={[0, 0.03, -0.045]} scale={[r * 1.17, r * 1.16, r * 1.12]} castShadow receiveShadow>
                <Flat color={look.hijab} />
              </mesh>
              {/* lingkar dagu: menyambung pipi ke leher, tidak menonjol ke depan */}
              <mesh geometry={GEO.gem1} position={[0, -0.115, -0.035]} scale={[r * 0.98, r * 0.62, r * 0.95]} castShadow>
                <Flat color={look.hijab} />
              </mesh>
            </>
          ) : (
            <mesh geometry={GEO.gem1} position={[0, 0.045, -0.04]} scale={[r * 1.07, r * 1.0, r * 1.05]} castShadow receiveShadow>
              <Flat color={look.hair ?? look.ink} />
            </mesh>
          )}
          {look.hat?.kind === "caping" ? (
            <group position={[0, r * 0.95, -0.01]} rotation={[-0.08, 0, 0]}>
              <Taper top={0.02} bottom={1} sides={8} position={[0, 0.065, 0]} scale={[0.33, 0.14, 0.33]} color={look.hat.color} />
              <Cyl sides={8} position={[0, -0.006, 0]} scale={[0.335, 0.012, 0.335]} color={look.hat.color2 ?? look.hat.color} />
            </group>
          ) : null}
          {look.hat?.kind === "peci" ? (
            <Taper top={1} bottom={0.95} sides={8} position={[0, r * 0.8, -0.02]} rotation={[-0.12, 0, 0]} scale={[r * 0.98, 0.09, r * 0.9]} color={look.hat.color} />
          ) : null}
          <FaceMesh f={pose.face} look={look} r={r} />
        </group>
      </Matrix>
    </group>
  );
};
