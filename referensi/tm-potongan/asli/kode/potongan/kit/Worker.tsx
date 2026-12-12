/**
 * Worker: tokoh 3D sederhana yang dirig (panggul, tulang belakang, kepala, bahu-siku, pinggul-lutut).
 * Bentuk kapsul halus, baju dan celana berwarna, wajah kecil (mata, alis, mulut) yang bisa berekspresi.
 *
 * Kaki selalu menapak: tinggi panggul dihitung dari sudut pinggul dan lutut, jadi jongkok atau
 * melangkah tidak pernah menembus tanah. Benda dipegang lewat slot tangan (`holdR`, `holdL`)
 * dan slot bahu (`shoulder`), jadi tangan benar-benar memegang gagang.
 *
 * Konvensi sudut (radian): angkat lengan ke depan +, buka ke samping +, tekuk siku +;
 * pinggul maju +, tekuk lutut +; badan membungkuk +; kepala menunduk +.
 */
import React from "react";
import * as THREE from "three";
import { PAL } from "./palette";

export type Arm = [raise: number, out: number, elbow: number];
export type Leg = [hip: number, knee: number];
export type Face = "tenang" | "senang" | "cemas" | "tegang" | "kaget";

export type Pose = {
  lean: number;
  twist?: number;
  side?: number;
  head?: number;
  headTurn?: number;
  lArm: Arm;
  rArm: Arm;
  lLeg: Leg;
  rLeg: Leg;
  /** tambahan naik-turun badan (melangkah), meter */
  bob?: number;
};

export type Look = {
  skin: string;
  shirt: string;
  pants: string;
  hat?: "caping" | "helm" | "peci" | "none";
  hijab?: string;
  skirt?: string;
  hair?: string;
  /** skala tubuh (anak 0.62) */
  scale?: number;
  sleeveLong?: boolean;
};

const THIGH = 0.42;
const SHIN = 0.42;
const FOOT = 0.07;
const UPPER = 0.27;
const FORE = 0.25;

const legExtent = ([h, k]: Leg) => THIGH * Math.cos(h) + SHIN * Math.cos(h - k);

const M: React.FC<{ color: string; rough?: number }> = ({ color, rough = 0.75 }) => <meshStandardMaterial color={color} roughness={rough} />;

const Limb: React.FC<{ len: number; r: number; color: string }> = ({ len, r, color }) => (
  <mesh position={[0, -len / 2, 0]} castShadow>
    <capsuleGeometry args={[r, Math.max(0.01, len - r * 2), 6, 12]} />
    <M color={color} />
  </mesh>
);

const FaceFeatures: React.FC<{ face: Face; skin: string }> = ({ face, skin }) => {
  const brow = face === "cemas" ? 0.35 : face === "tegang" ? -0.3 : face === "kaget" ? 0 : 0.05;
  const browY = face === "kaget" ? 0.07 : 0.055;
  const mouthW = face === "senang" ? 0.06 : face === "kaget" ? 0.025 : face === "cemas" ? 0.035 : 0.04;
  const mouthH = face === "kaget" ? 0.03 : face === "senang" ? 0.018 : 0.008;
  return (
    <group position={[0, 0, 0]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          {/* mata */}
          <mesh position={[s * 0.042, 0.018, 0.112]}>
            <sphereGeometry args={[0.016, 10, 8]} />
            <meshStandardMaterial color="#120c08" roughness={0.3} />
          </mesh>
          <mesh position={[s * 0.042 + 0.004, 0.024, 0.126]}>
            <sphereGeometry args={[0.005, 6, 6]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {/* alis */}
          <mesh position={[s * 0.045, browY, 0.112]} rotation={[0, 0, -s * brow]}>
            <boxGeometry args={[0.04, 0.009, 0.01]} />
            <M color="#1a120c" />
          </mesh>
          {/* pipi */}
          <mesh position={[s * 0.07, -0.022, 0.098]}>
            <sphereGeometry args={[0.018, 8, 6]} />
            <meshStandardMaterial color="#d97a62" transparent opacity={0.35} roughness={1} />
          </mesh>
        </group>
      ))}
      {/* hidung */}
      <mesh position={[0, -0.005, 0.122]}>
        <sphereGeometry args={[0.014, 8, 6]} />
        <M color={skin} />
      </mesh>
      {/* mulut */}
      <mesh position={[0, -0.045, 0.11]} rotation={[0, 0, 0]}>
        <boxGeometry args={[mouthW, mouthH, 0.012]} />
        <meshStandardMaterial color={face === "senang" || face === "kaget" ? "#5a1c14" : "#3a1a10"} roughness={0.6} />
      </mesh>
      {face === "senang" ? (
        <mesh position={[0, -0.04, 0.113]}>
          <boxGeometry args={[mouthW * 0.8, 0.006, 0.01]} />
          <meshBasicMaterial color="#f4ece4" />
        </mesh>
      ) : null}
    </group>
  );
};

const Hat: React.FC<{ kind: Look["hat"]; hair: string }> = ({ kind, hair }) => {
  if (kind === "caping")
    return (
      <mesh position={[0, 0.1, 0]} castShadow>
        <coneGeometry args={[0.28, 0.13, 18]} />
        <meshStandardMaterial color="#D9B871" roughness={0.9} />
      </mesh>
    );
  if (kind === "helm")
    return (
      <group position={[0, 0.03, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.135, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={PAL.helmet} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.0, 0.06]} rotation={[-0.15, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.012, 18, 1, false, -Math.PI / 2.2, Math.PI / 1.1]} />
          <meshStandardMaterial color={PAL.helmet} roughness={0.35} />
        </mesh>
      </group>
    );
  if (kind === "peci")
    return (
      <mesh position={[0, 0.085, -0.005]} castShadow>
        <cylinderGeometry args={[0.105, 0.115, 0.07, 18]} />
        <meshStandardMaterial color="#1b1b1f" roughness={0.6} />
      </mesh>
    );
  return (
    <mesh position={[0, 0.03, -0.012]} castShadow>
      <sphereGeometry args={[0.125, 16, 10, 0, Math.PI * 2, 0, Math.PI / 1.9]} />
      <M color={hair} rough={0.9} />
    </mesh>
  );
};

export const Worker: React.FC<{
  pose: Pose;
  look: Look;
  face?: Face;
  position: [number, number, number];
  /** arah hadap (radian, 0 = menghadap +z / kamera) */
  facing?: number;
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  /** benda dipikul di bahu kanan */
  shoulder?: React.ReactNode;
  /** benda di depan dada (anak digendong, kotak) */
  chest?: React.ReactNode;
}> = ({ pose, look, face = "tenang", position, facing = 0, holdR, holdL, shoulder, chest }) => {
  const s = look.scale ?? 1;
  const hip = Math.max(legExtent(pose.lLeg), legExtent(pose.rLeg)) + FOOT;
  const leanLegs = 0;
  const shirt = look.shirt;
  const skin = look.skin;
  const arm = (side: 1 | -1, a: Arm, hold?: React.ReactNode) => (
    <group position={[side * 0.215, 0.5, 0]} rotation={[-a[0], 0, side * a[1]]}>
      <mesh castShadow>
        <sphereGeometry args={[0.072, 12, 10]} />
        <M color={shirt} />
      </mesh>
      <Limb len={UPPER} r={0.064} color={shirt} />
      <group position={[0, -UPPER, 0]} rotation={[-a[2], 0, 0]}>
        <mesh>
          <sphereGeometry args={[0.054, 10, 8]} />
          <M color={look.sleeveLong ? shirt : skin} />
        </mesh>
        <Limb len={FORE} r={0.05} color={look.sleeveLong ? shirt : skin} />
        <group position={[0, -FORE - 0.02, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.055, 12, 10]} />
            <M color={skin} />
          </mesh>
          {hold}
        </group>
      </group>
    </group>
  );
  const leg = (side: 1 | -1, l: Leg) => (
    <group position={[side * 0.095, 0, 0]} rotation={[-l[0], 0, 0]}>
      <mesh castShadow>
        <sphereGeometry args={[0.088, 12, 10]} />
        <M color={look.pants} />
      </mesh>
      <Limb len={THIGH} r={0.084} color={look.pants} />
      <group position={[0, -THIGH, 0]} rotation={[l[1], 0, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.07, 12, 10]} />
          <M color={look.skirt ? skin : look.pants} />
        </mesh>
        <Limb len={SHIN} r={0.068} color={look.skirt ? skin : look.pants} />
        {/* kaki: tetap mendatar di tanah */}
        <group position={[0, -SHIN, 0]} rotation={[l[0] - l[1], 0, 0]}>
          <mesh position={[0, -FOOT / 2 + 0.015, 0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.13, 6, 10]} />
            <M color="#3a2c22" />
          </mesh>
        </group>
      </group>
    </group>
  );
  return (
    <group position={position} rotation={[0, facing, 0]} scale={s}>
      <group position={[0, hip + (pose.bob ?? 0), 0]} rotation={[leanLegs, 0, 0]}>
        {leg(-1, pose.lLeg)}
        {leg(1, pose.rLeg)}
        {/* panggul */}
        <mesh position={[0, 0.02, 0]} castShadow>
          <capsuleGeometry args={[0.12, 0.08, 6, 12]} />
          <M color={look.pants} />
        </mesh>
        {look.skirt ? (
          <mesh position={[0, -0.32, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.26, 0.7, 16, 1, true]} />
            <meshStandardMaterial color={look.skirt} roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
        ) : null}
        {/* tulang belakang */}
        <group rotation={[pose.lean, pose.twist ?? 0, pose.side ?? 0]}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <capsuleGeometry args={[0.17, 0.3, 8, 16]} />
            <M color={shirt} />
          </mesh>
          {/* ujung baju menutup pinggang */}
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.185, 0.2, 0.16, 16]} />
            <M color={shirt} />
          </mesh>
          {/* kerah */}
          <mesh position={[0, 0.53, 0.0]}>
            <cylinderGeometry args={[0.07, 0.1, 0.06, 12]} />
            <M color={shirt} />
          </mesh>
          {arm(-1, pose.lArm, holdL)}
          {arm(1, pose.rArm, holdR)}
          {shoulder ? <group position={[0.17, 0.62, 0]}>{shoulder}</group> : null}
          {chest ? <group position={[0, 0.32, 0.2]}>{chest}</group> : null}
          {/* leher + kepala */}
          <group position={[0, 0.6, 0]} rotation={[pose.head ?? 0, pose.headTurn ?? 0, 0]}>
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.045, 0.05, 0.08, 10]} />
              <M color={skin} />
            </mesh>
            <group position={[0, 0.17, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.125, 24, 18]} />
                <M color={skin} rough={0.6} />
              </mesh>
              {/* telinga */}
              {[-1, 1].map((e) => (
                <mesh key={e} position={[e * 0.122, 0, 0]}>
                  <sphereGeometry args={[0.025, 8, 6]} />
                  <M color={skin} />
                </mesh>
              ))}
              <FaceFeatures face={face} skin={skin} />
              {look.hijab ? (
                <group>
                  <mesh castShadow rotation={[0, -Math.PI / 2, 0]}>
                    <sphereGeometry args={[0.14, 24, 16, -Math.PI * 0.68, Math.PI * 1.36, 0, Math.PI * 0.82]} />
                    <meshStandardMaterial color={look.hijab} roughness={0.85} side={THREE.DoubleSide} />
                  </mesh>
                  <mesh position={[0, -0.16, -0.01]} castShadow>
                    <coneGeometry args={[0.22, 0.24, 18, 1, true]} />
                    <meshStandardMaterial color={look.hijab} roughness={0.85} side={THREE.DoubleSide} />
                  </mesh>
                </group>
              ) : (
                <Hat kind={look.hat ?? "none"} hair={look.hair ?? PAL.hair} />
              )}
              {look.hat && look.hat !== "none" && !look.hijab ? (
                <mesh position={[0, 0.02, -0.02]}>
                  <sphereGeometry args={[0.127, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.1]} />
                  <M color={look.hair ?? PAL.hair} rough={0.9} />
                </mesh>
              ) : null}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------
// Aksi: fungsi frame -> Pose. Semua memakai sinus/kurva dari frame saja.
// ------------------------------------------------------------------

const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const m = (x = 0, y = 0) => lerpN(x, y, t);
  const arr = <T extends number[]>(x: T, y: T) => x.map((v, i) => m(v, y[i])) as T;
  return {
    lean: m(a.lean, b.lean),
    twist: m(a.twist, b.twist),
    side: m(a.side, b.side),
    head: m(a.head, b.head),
    headTurn: m(a.headTurn, b.headTurn),
    lArm: arr(a.lArm, b.lArm),
    rArm: arr(a.rArm, b.rArm),
    lLeg: arr(a.lLeg, b.lLeg),
    rLeg: arr(a.rLeg, b.rLeg),
    bob: m(a.bob, b.bob),
  };
};

/** Berdiri bernapas, berat badan bergeser pelan. */
export const idle = (f: number, seed = 0): Pose => {
  const b = Math.sin(f * 0.07 + seed);
  return {
    lean: 0.03 + b * 0.015,
    side: b * 0.02,
    head: Math.sin(f * 0.05 + seed * 2) * 0.05,
    headTurn: Math.sin(f * 0.03 + seed) * 0.15,
    lArm: [0.08, 0.12, 0.25 + b * 0.05],
    rArm: [0.08, 0.12, 0.25 - b * 0.05],
    lLeg: [0.02, 0.04],
    rLeg: [-0.02 + b * 0.02, 0.04],
  };
};

/** Berjalan; `speed` siklus per frame. */
export const walk = (f: number, speed = 0.16, carry = false): Pose => {
  const p = f * speed;
  const s = Math.sin(p);
  return {
    lean: 0.08,
    twist: s * 0.08,
    head: 0.02,
    lArm: carry ? [0.5, 0.15, 1.2] : [-s * 0.45, 0.1, 0.35],
    rArm: carry ? [0.5, 0.15, 1.2] : [s * 0.45, 0.1, 0.35],
    lLeg: [s * 0.45, Math.max(0, -Math.cos(p)) * 0.7 + 0.08],
    rLeg: [-s * 0.45, Math.max(0, Math.cos(p)) * 0.7 + 0.08],
    bob: Math.abs(Math.cos(p)) * 0.025 - 0.01,
  };
};

/**
 * Menggali dengan sekop: tusuk - angkat - lempar ke samping. Siklus `period` frame.
 * Kembalikan juga `toss` (0..1 saat tanah terlempar) untuk gumpalan tanah.
 */
export const dig = (f: number, period = 34): { pose: Pose; toss: number; phase: number } => {
  const ph = (f % period) / period;
  let pose: Pose;
  const push: Pose = {
    lean: 0.7,
    head: 0.4,
    lArm: [0.75, 0.05, 0.2],
    rArm: [0.45, -0.05, 0.1],
    lLeg: [0.55, 0.6],
    rLeg: [0.1, 0.35],
  };
  const lift: Pose = {
    lean: 0.35,
    twist: 0.1,
    head: 0.2,
    lArm: [1.1, 0.05, 0.55],
    rArm: [0.95, -0.05, 0.9],
    lLeg: [0.35, 0.4],
    rLeg: [0.05, 0.15],
  };
  const toss: Pose = {
    lean: 0.25,
    twist: -0.55,
    head: 0.1,
    headTurn: -0.4,
    lArm: [1.3, 0.25, 0.3],
    rArm: [1.05, 0.2, 0.7],
    lLeg: [0.25, 0.25],
    rLeg: [0.0, 0.1],
  };
  if (ph < 0.4) pose = mixPose(toss, push, smooth(ph / 0.4));
  else if (ph < 0.7) pose = mixPose(push, lift, smooth((ph - 0.4) / 0.3));
  else pose = mixPose(lift, toss, smooth((ph - 0.7) / 0.3));
  return { pose, toss: ph > 0.78 ? (ph - 0.78) / 0.22 : -1, phase: ph };
};

/** Memalu sambil berdiri: tangan kiri menahan, tangan kanan naik lalu memukul. */
export const hammer = (f: number, period = 16, crouch = false): { pose: Pose; hit: number } => {
  const ph = (f % period) / period;
  const up = ph < 0.65 ? smooth(ph / 0.65) : 1 - smooth((ph - 0.65) / 0.35);
  const legs: Pick<Pose, "lLeg" | "rLeg"> = crouch ? { lLeg: [1.35, 2.3], rLeg: [0.7, 2.1] } : { lLeg: [0.12, 0.12], rLeg: [-0.1, 0.06] };
  return {
    pose: {
      lean: crouch ? 0.55 : 0.18,
      head: 0.35,
      lArm: [0.95, 0.05, 0.6],
      rArm: [lerpN(0.6, 2.3, up), 0.12, lerpN(0.5, 1.4, up)],
      ...legs,
    },
    hit: ph > 0.92 || ph < 0.05 ? 1 : 0,
  };
};

/** Menuang ember: dua tangan memegang, ember dimiringkan `tilt` 0..1. */
export const pour = (f: number, tilt: number): Pose => ({
  lean: 0.35 + tilt * 0.15,
  head: 0.4,
  lArm: [0.9 + tilt * 0.3, 0.12, 0.5],
  rArm: [0.9 + tilt * 0.3, 0.05, 0.4],
  lLeg: [0.3, 0.4],
  rLeg: [-0.05, 0.12],
  side: Math.sin(f * 0.1) * 0.02,
});

/** Melambai dengan tangan kanan. */
export const wave = (f: number, base: Pose): Pose => ({
  ...base,
  rArm: [2.6, 0.45, 0.5 + Math.sin(f * 0.45) * 0.45],
});

/** Menunjuk ke depan-bawah (ke air). */
export const point = (f: number, base: Pose): Pose => ({
  ...base,
  rArm: [1.25, 0.15 + Math.sin(f * 0.2) * 0.04, 0.05],
  head: 0.35,
});

/** Memeluk / menggendong di depan dada. */
export const hold = (base: Pose): Pose => ({
  ...base,
  lArm: [0.9, -0.15, 1.6],
  rArm: [0.9, -0.15, 1.6],
});
