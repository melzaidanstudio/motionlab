/**
 * Makhluk kotak: kura-kura raksasa (punggungnya bukit berumput) dan anak kura-kura bermata menyala.
 * Pola makhluk baru: badan = `dome`/`box` dari world.tsx digambar `<Voxels>`, wajah & kaki = `<Block>` lepas
 * di dalam <group> berengsel, supaya bisa digerakkan per bagian.
 */
import React, { useMemo } from "react";
import { C } from "./palette";
import { dome } from "./world";
import { Block, hash, Voxels, type V3, type Vox } from "./voxel";

export const SHELL_R = 7;

/** Kaki tebal 2x3x2 kubus (tinggi 3, puncak di y 0); diregang lewat scale-y. */
const LEG: Vox[] = [];
for (let y = 0; y < 3; y++) for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) LEG.push({ p: [x, -y - 0.5, z], c: y === 2 ? C.turtleDark : C.turtle });
/** Tinggi permukaan atas cangkang (lokal), tempat rumah/tokoh berdiri. */
export const SHELL_TOP = 4;

const shellVox = (R: number, Hgt: number, flat: number, mossy: boolean, light: string = C.shell, dark: string = C.shellDark): Vox[] =>
  dome(R, Hgt, flat, (x, y, z, isTop) => {
    if (y === 0 && Hgt > 1) return C.shellRim;
    if (isTop && mossy) {
      const k = hash(x, z, 3);
      return k > 0.85 ? C.grassLight : k < 0.2 ? C.grassDark : C.grass;
    }
    // pola sisik: petak 3x3 bergantian gelap-terang
    const cell = Math.floor((x + 30) / 3) + Math.floor((z + 30) / 3) + Math.floor(y / 2);
    return cell % 2 ? light : dark;
  });

export type TurtlePose = {
  pos: V3;
  yaw?: number;
  /** panjang kaki keluar (0 = tersembunyi, cangkang duduk di tanah seperti bukit; 2,4 = berdiri). */
  legs?: number;
  /** 0..1 kepala keluar dari cangkang. */
  head?: number;
  /** 0..1 mata terbuka. */
  eyes?: number;
  headYaw?: number;
  headPitch?: number;
  /** fase & amplitudo langkah. */
  walk?: number;
  walkAmp?: number;
  /** getar (gempa). */
  shake?: number;
  frame?: number;
  /** 0..1 menguap: mulut terbuka lebar, mata menyipit. */
  yawn?: number;
};

/**
 * Kura-kura raksasa. Asal = tanah di bawah pusat cangkang. children = benda di punggung (rumah, tokoh),
 * koordinatnya relatif ke permukaan atas cangkang (y = 0 di punggung).
 */
export const GiantTurtle: React.FC<{ pose: TurtlePose; children?: React.ReactNode; flowers?: boolean }> = ({ pose, children }) => {
  const shell = useMemo(() => shellVox(SHELL_R, SHELL_TOP, 3.6, true), []);
  const blooms = useMemo<Vox[]>(
    () =>
      [
        [-4, 1.5],
        [4.5, -1],
        [-1, -4.6],
        [3, 3.8],
        [-3.5, -2.5],
        [5, 1.8],
      ].map(([x, z], i) => ({ p: [x, 0, z], c: i % 2 ? C.flowerA : C.flowerB, s: 0.32 })),
    [],
  );
  const L = pose.legs ?? 0;
  const f = pose.frame ?? 0;
  const ph = pose.walk ?? 0;
  const amp = pose.walkAmp ?? 0;
  const bob = amp ? Math.abs(Math.sin(ph)) * 0.18 * amp : 0;
  const sh = pose.shake ?? 0;
  const shx = sh ? Math.sin(f * 2.3) * sh : 0;
  const shz = sh ? Math.cos(f * 1.9) * sh * 0.6 : 0;
  const hk = pose.head ?? 0;
  const yawn = pose.yawn ?? 0;
  const eyes = (pose.eyes ?? 0) * (1 - yawn * 0.85);
  const legAt: [number, number, number][] = [
    [-4.2, 4.2, 0],
    [4.2, 4.2, Math.PI],
    [-4.2, -4.2, Math.PI],
    [4.2, -4.2, 0],
  ];
  return (
    <group position={[pose.pos[0] + shx, pose.pos[1] + L + bob, pose.pos[2] + shz]} rotation={[sh ? Math.sin(f * 1.7) * sh * 0.03 : 0, pose.yaw ?? 0, sh ? Math.sin(f * 2.1) * sh * 0.03 : 0]}>
      <Voxels list={shell} frame={f} />
      <group position={[0, SHELL_TOP, 0]}>
        <Voxels list={blooms} frame={f} jitter={0} />
        {children}
      </group>
      {/* kaki */}
      {L > 0.05
        ? legAt.map(([x, z, p0], i) => {
            const lift = amp ? Math.max(0, Math.sin(ph + p0)) * 0.6 * amp : 0;
            const swing = amp ? Math.cos(ph + p0) * 0.5 * amp : 0;
            const len = Math.max(0.05, L - lift);
            return (
              <group key={i} position={[x, 0.2, z + swing]}>
                <group scale={[1, (len + 0.2) / 3, 1]}>
                  <Voxels list={LEG} frame={f} />
                </group>
                {[-0.6, 0, 0.6].map((tx) => (
                  <Block key={tx} p={[tx, -len + 0.02, 1.05]} s={[0.45, 0.44, 0.5]} c={C.shellRim} />
                ))}
              </group>
            );
          })
        : null}
      {/* ekor */}
      {L > 0.5 ? <Block p={[0, 0.6, -SHELL_R - 0.4]} s={[0.8, 0.7, 1.2]} c={C.turtle} rot={[0.3, 0, 0]} /> : null}
      {/* kepala */}
      {hk > 0.01 ? (
        <group position={[0, 1.5, SHELL_R - 2.6 + hk * 4.2]} rotation={[pose.headPitch ?? 0, pose.headYaw ?? 0, 0]} scale={0.4 + 0.6 * hk}>
          {/* leher, kepala, moncong terang, bintik di ubun-ubun */}
          <Block p={[0, -0.1, -1.5]} s={[2.2, 2, 2.6]} c={C.turtle} />
          <Block p={[0, 0.7, 0.2]} s={[3.6, 3, 3.3]} c={C.turtle} />
          <Block p={[0, -0.45, 1.55]} s={[2.8, 1.0, 0.9]} c={"#c9eba0"} />
          <Block p={[-0.9, 2.25, -0.2]} s={[0.8, 0.2, 0.8]} c={C.turtleDark} />
          <Block p={[0.7, 2.25, 0.6]} s={[0.6, 0.2, 0.6]} c={C.turtleDark} />
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.95, 1.25, 1.85]}>
              <Block p={[0, 0, 0]} s={[1.25, 1.4 * Math.max(0.08, eyes), 0.24]} c={"#ffffff"} />
              {eyes > 0.3 ? <Block p={[s * -0.15, -0.08, 0.14]} s={[0.72, 0.9 * eyes, 0.1]} c={C.eye} /> : null}
              {eyes > 0.3 ? <Block p={[s * -0.05, 0.22, 0.2]} s={[0.24, 0.24, 0.05]} c={"#ffffff"} /> : null}
              <Block p={[0, 0.78, -0.02]} s={[1.2, 0.22, 0.2]} c={C.turtleDark} rot={[0, 0, s * -0.12]} />
              <Block p={[s * 0.55, -1.0, -0.2]} s={[0.6, 0.32, 0.12]} c={C.cheek} />
            </group>
          ))}
          {yawn > 0.05 ? (
            /* menguap: mulut kotak terbuka + lidah */
            <>
              <Block p={[0, -0.55 - yawn * 0.25, 2.03]} s={[1.3, 0.2 + yawn * 0.9, 0.08]} c={"#5a2030"} />
              <Block p={[0, -0.75 - yawn * 0.55, 2.06]} s={[0.8, 0.22 * yawn, 0.06]} c={"#ff8fa0"} />
            </>
          ) : (
            /* senyum */
            <>
              <Block p={[0, -0.7, 2.02]} s={[1.0, 0.16, 0.08]} c={"#3a2a2a"} />
              <Block p={[-0.55, -0.58, 2.02]} s={[0.18, 0.3, 0.08]} c={"#3a2a2a"} />
              <Block p={[0.55, -0.58, 2.02]} s={[0.18, 0.3, 0.08]} c={"#3a2a2a"} />
            </>
          )}
        </group>
      ) : null}
    </group>
  );
};

/** Anak kura-kura (± 2,5 kubus), mata menyala supaya terlihat di semak saat malam. */
export const BabyTurtle: React.FC<{ pos: V3; yaw?: number; walk?: number; walkAmp?: number; frame: number; eyes?: number; glow?: number; scale?: number; headTilt?: number }> = ({
  pos,
  yaw = 0,
  walk = 0,
  walkAmp = 0,
  frame,
  eyes = 1,
  glow = 2.2,
  scale = 1,
  headTilt = 0,
}) => {
  // cangkang kuning-jingga hangat supaya kontras dengan rumput (bukan berlumut seperti induknya)
  const shell = useMemo(() => shellVox(1.6, 1, 0.5, false, C.babyShell, C.babyShellDark).map((v) => ({ ...v, p: [v.p[0] * 0.75, v.p[1] * 0.75, v.p[2] * 0.75] as V3, s: 0.75 })), []);
  const bob = Math.abs(Math.sin(walk)) * 0.08 * walkAmp;
  return (
    <group position={[pos[0], pos[1] + 0.45 * scale + bob, pos[2]]} rotation={[0, yaw, 0]} scale={scale}>
      <Voxels list={shell} frame={frame} />
      {[
        [-0.8, 0.8, 0],
        [0.8, 0.8, Math.PI],
        [-0.8, -0.8, Math.PI],
        [0.8, -0.8, 0],
      ].map(([x, z, p0], i) => (
        <Block key={i} p={[x, -0.2 + Math.max(0, Math.sin(walk + p0)) * 0.15 * walkAmp, z + Math.cos(walk + p0) * 0.15 * walkAmp]} s={[0.5, 0.5, 0.5]} c={C.turtle} />
      ))}
      <group position={[0, 0.35, 1.55]} rotation={[headTilt, 0, headTilt * 0.6]}>
        <Block p={[0, 0, 0]} s={[1.1, 0.95, 1.0]} c={C.turtle} />
        {[-1, 1].map((s) => (
          <Block key={s} p={[s * 0.27, 0.12, 0.52]} s={[0.32, 0.42 * Math.max(0.1, eyes), 0.08]} c={"#f4ff8a"} glow={glow} shadow={false} />
        ))}
      </group>
    </group>
  );
};
