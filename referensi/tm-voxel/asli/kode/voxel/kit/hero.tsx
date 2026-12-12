/**
 * Tokoh kotak (chibi): kepala besar, badan pendek, lengan & kaki balok berengsel di bahu/pinggul,
 * tangan bulat sewarna kulit, wajah dari kubus kecil (mata berkilau, alis, pipi, mulut).
 *
 * Asal tokoh = titik di antara kedua kaki, di TANAH. Menghadap +z (yaw 0). Tinggi ~1,85 kubus.
 * Tokoh baru: salin ULI lalu ganti warna / gaya rambut (`HeroLook`).
 */
import React from "react";
import { C } from "./palette";
import { CUBE, type V3 } from "./voxel";

export type HairStyle = "jambul" | "kuncir" | "botak" | "topi";
export type HeroLook = {
  skin: string;
  top: string;
  topDark: string;
  bottom: string;
  shoe: string;
  hair: string;
  hairStyle: HairStyle;
  /** warna topi bila hairStyle "topi". */
  hat?: string;
};

export const ULI: HeroLook = { skin: C.skin, top: C.hoodie, topDark: C.hoodieDark, bottom: C.shorts, shoe: C.shoe, hair: C.hair, hairStyle: "jambul" };
export const SITI: HeroLook = { skin: "#e7b18a", top: "#4cc3a4", topDark: "#38a389", bottom: "#6b4fb3", shoe: "#3a3340", hair: "#2b1e1a", hairStyle: "kuncir" };
export const PAK_ILMU: HeroLook = { skin: "#d9a07a", top: "#f4f1e8", topDark: "#d8d3c4", bottom: "#4a5a6a", shoe: "#2e2a2a", hair: "#7a6a60", hairStyle: "topi", hat: "#e8b33c" };

export type Face = "senang" | "kaget" | "takut" | "tenang" | "lega" | "fokus";

/** Pose. Sudut dalam radian. raise = lengan maju (0 tergantung, 1,57 lurus ke depan, 3 ke atas). */
export type HeroPose = {
  pos: V3;
  yaw?: number;
  /** fase jalan/lari (naikkan ~0,35/frame untuk lari, 0,2 untuk jalan); amp 0 = berdiri. */
  walk?: number;
  walkAmp?: number;
  armL?: { raise?: number; out?: number };
  armR?: { raise?: number; out?: number };
  head?: { yaw?: number; pitch?: number; roll?: number };
  /** condong badan ke depan (rad). */
  lean?: number;
  /** tinggi lompat (kubus). */
  jump?: number;
  face?: Face;
  /** 0 = mata terbuka, 1 = terpejam. */
  blink?: number;
  /** 0..1 mulut terbuka (bicara/teriak). */
  talk?: number;
  /** warna kubus yang dipegang dua tangan di depan dada (otomatis lengan maju). */
  hold?: string;
  scale?: number;
};

const LEG_H = 0.42;
const HIP_Y = 0.42;
const SHOULDER_Y = 0.92;
const NECK_Y = 0.98;
const ARM_L = 0.48;
const HEAD = 0.84;

/** Titik tangan (lokal tokoh) untuk raise/out tertentu. side = -1 kiri, +1 kanan. */
export const handLocal = (side: -1 | 1, raise: number, out = 0): V3 => {
  const x = side * 0.39 + side * Math.sin(out) * ARM_L;
  const y = SHOULDER_Y - Math.cos(raise) * Math.cos(out) * ARM_L;
  const z = Math.sin(raise) * Math.cos(out) * ARM_L;
  return [x, y, z];
};

/** Kedipan alami dari nomor frame: berkedip singkat tiap ~3 detik. */
export const blinkAt = (frame: number, offset = 0): number => {
  const t = (frame + offset) % 95;
  return t < 3 ? 1 - Math.abs(t - 1.5) / 1.5 : 0;
};

const Part: React.FC<{ p: V3; s: V3; c: string; rot?: V3; glow?: number }> = ({ p, s, c, rot, glow }) => (
  <mesh geometry={CUBE} position={p} scale={s} rotation={rot} castShadow receiveShadow>
    <meshStandardMaterial color={c} roughness={0.75} emissive={glow ? c : "#000000"} emissiveIntensity={glow ?? 0} />
  </mesh>
);

const FaceParts: React.FC<{ face: Face; blink: number; talk: number; look: HeroLook }> = ({ face, blink, talk, look }) => {
  const z = HEAD / 2 + 0.01;
  const big = face === "kaget" ? 1.3 : 1;
  const closed = face === "tenang" || face === "lega" ? 1 : blink;
  const eyeH = 0.2 * big * (1 - closed * 0.85);
  const brow = face === "takut" ? 0.35 : face === "fokus" ? -0.3 : face === "kaget" ? 0 : 0.08;
  const browY = face === "kaget" ? 0.24 : 0.19;
  const mouthOpen = face === "kaget" ? 0.14 : face === "takut" ? 0.05 + talk * 0.06 : talk * 0.12;
  const smile = face === "senang" || face === "lega" || face === "tenang";
  return (
    <group position={[0, 0, z]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part p={[s * 0.17, 0.02, 0]} s={[0.13 * big, eyeH, 0.04]} c={C.eye} />
          {closed < 0.5 ? <Part p={[s * 0.17 + 0.03, 0.06 * big, 0.025]} s={[0.05, 0.05, 0.02]} c={"#ffffff"} /> : null}
          <Part p={[s * 0.17, browY, 0.005]} s={[0.17, 0.04, 0.03]} c={look.hair} rot={[0, 0, -s * brow]} />
          <Part p={[s * 0.29, -0.12, -0.005]} s={[0.12, 0.07, 0.03]} c={C.cheek} />
        </group>
      ))}
      {mouthOpen > 0.02 ? (
        <Part p={[0, -0.16, 0]} s={[face === "kaget" ? 0.12 : 0.16, mouthOpen, 0.04]} c={"#7a2a3a"} />
      ) : smile ? (
        <>
          <Part p={[0, -0.17, 0]} s={[0.14, 0.045, 0.04]} c={"#7a2a3a"} />
          <Part p={[-0.085, -0.145, 0]} s={[0.045, 0.06, 0.04]} c={"#7a2a3a"} />
          <Part p={[0.085, -0.145, 0]} s={[0.045, 0.06, 0.04]} c={"#7a2a3a"} />
        </>
      ) : (
        <Part p={[0, -0.16, 0]} s={[0.12, 0.04, 0.04]} c={"#7a2a3a"} rot={[0, 0, face === "takut" ? 0.15 : 0]} />
      )}
    </group>
  );
};

const Hair: React.FC<{ look: HeroLook }> = ({ look }) => {
  const h = HEAD / 2;
  if (look.hairStyle === "botak") return null;
  if (look.hairStyle === "topi")
    return (
      <>
        <Part p={[0, h + 0.1, 0]} s={[0.9, 0.2, 0.9]} c={look.hat ?? C.badge} />
        <Part p={[0, h + 0.02, 0.5]} s={[0.9, 0.06, 0.3]} c={look.hat ?? C.badge} />
        <Part p={[0, 0.05, -0.43]} s={[0.86, 0.5, 0.06]} c={look.hair} />
      </>
    );
  return (
    <>
      <Part p={[0, h + 0.06, -0.02]} s={[0.9, 0.16, 0.9]} c={look.hair} />
      <Part p={[0, 0.12, -0.44]} s={[0.9, 0.62, 0.08]} c={look.hair} />
      {[-1, 1].map((s) => (
        <Part key={s} p={[s * 0.44, 0.18, -0.08]} s={[0.06, 0.42, 0.72]} c={look.hair} />
      ))}
      {/* poni: tiga balok tidak sama panjang */}
      <Part p={[-0.24, h - 0.06, 0.43]} s={[0.36, 0.16, 0.06]} c={look.hair} />
      <Part p={[0.08, h - 0.1, 0.43]} s={[0.28, 0.24, 0.06]} c={look.hair} />
      <Part p={[0.32, h - 0.05, 0.43]} s={[0.22, 0.14, 0.06]} c={look.hair} />
      {look.hairStyle === "jambul" ? <Part p={[0.05, h + 0.24, 0.12]} s={[0.2, 0.22, 0.26]} c={look.hair} rot={[0.5, 0, 0.3]} /> : null}
      {look.hairStyle === "kuncir"
        ? [-1, 1].map((s) => <Part key={`k${s}`} p={[s * 0.52, 0.12, -0.2]} s={[0.2, 0.32, 0.22]} c={look.hair} rot={[0, 0, s * 0.3]} />)
        : null}
    </>
  );
};

/** Tokoh kotak lengkap. Semua gerak dari pose (hitung pose dari nomor frame di cerita). */
export const Hero: React.FC<{ pose: HeroPose; look?: HeroLook }> = ({ pose, look = ULI }) => {
  const walk = pose.walk ?? 0;
  const amp = pose.walkAmp ?? 0;
  const sw = Math.sin(walk) * amp;
  const bob = Math.abs(Math.cos(walk)) * 0.06 * Math.min(1, amp * 1.5);
  const holding = !!pose.hold;
  const aL = { raise: holding ? 1.25 : (pose.armL?.raise ?? 0) - sw * 0.9, out: holding ? -0.18 : pose.armL?.out ?? 0.06 };
  const aR = { raise: holding ? 1.25 : (pose.armR?.raise ?? 0) + sw * 0.9, out: holding ? -0.18 : pose.armR?.out ?? 0.06 };
  const [px, py, pz] = pose.pos;
  const head = pose.head ?? {};
  return (
    <group position={[px, py + (pose.jump ?? 0) + bob, pz]} rotation={[0, pose.yaw ?? 0, 0]} scale={pose.scale ?? 1}>
      {/* kaki */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, HIP_Y, 0]} rotation={[s * sw, 0, 0]}>
          <Part p={[0, -LEG_H / 2 + 0.05, 0]} s={[0.24, LEG_H - 0.1, 0.28]} c={look.bottom} />
          <Part p={[0, -LEG_H + 0.07, 0.03]} s={[0.26, 0.14, 0.34]} c={look.shoe} />
        </group>
      ))}
      <group rotation={[pose.lean ?? 0, 0, 0]} position={[0, HIP_Y, 0]}>
        <group position={[0, -HIP_Y, 0]}>
          {/* badan + kantong + tudung */}
          <Part p={[0, 0.7, 0]} s={[0.62, 0.58, 0.42]} c={look.top} />
          <Part p={[0, 0.58, 0.215]} s={[0.36, 0.14, 0.02]} c={look.topDark} />
          <Part p={[0, 0.95, -0.22]} s={[0.5, 0.18, 0.14]} c={look.topDark} />
          {/* lengan */}
          {(
            [
              [-1, aL],
              [1, aR],
            ] as const
          ).map(([s, a]) => (
            <group key={s} position={[s * 0.39, SHOULDER_Y, 0]} rotation={[-(a.raise ?? 0), 0, s * (a.out ?? 0)]}>
              <Part p={[0, -ARM_L / 2 + 0.06, 0]} s={[0.18, ARM_L - 0.1, 0.2]} c={look.top} />
              <Part p={[0, -ARM_L + 0.04, 0]} s={[0.19, 0.17, 0.2]} c={look.skin} />
            </group>
          ))}
          {pose.hold ? (
            <mesh geometry={CUBE} position={[0, SHOULDER_Y - Math.cos(1.25) * ARM_L + 0.02, Math.sin(1.25) * ARM_L - 0.02]} scale={0.46} castShadow>
              <meshStandardMaterial color={pose.hold} roughness={0.8} />
            </mesh>
          ) : null}
          {/* kepala */}
          <group position={[0, NECK_Y, 0]} rotation={[head.pitch ?? 0, head.yaw ?? 0, head.roll ?? 0]}>
            <group position={[0, HEAD / 2, 0]}>
              <Part p={[0, 0, 0]} s={[HEAD, HEAD, HEAD]} c={look.skin} />
              <Hair look={look} />
              <FaceParts face={pose.face ?? "senang"} blink={pose.blink ?? 0} talk={pose.talk ?? 0} look={look} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
