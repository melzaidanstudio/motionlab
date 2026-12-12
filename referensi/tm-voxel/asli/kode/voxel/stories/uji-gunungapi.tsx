/**
 * Cerita uji "Kenapa Gunung Api Meletus?" (11 dtk, 330 frame) - explainer pendek, dibuat hanya dari SKILL.md + kit.
 *
 * Beat: (1) gunung api berasap, Pak Ilmu menunjuk - pertanyaan; (2) potongan melintang: kantong magma di bawah tanah;
 * (3) gelembung gas naik, magma naik di saluran; (4) tutup kawah pecah, lava menyembur dan mengalir.
 * Fakta (dicek ke dua sumber, NPS dan Cosmos Magazine): magma = batuan cair di bawah permukaan; gas di dalam magma
 * menambah tekanan; letusan terjadi saat tekanan mengalahkan batuan di atasnya; di permukaan namanya lava.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ramp } from "../../../core/ease";
import { blinkAt, Hero, PAK_ILMU } from "../kit/hero";
import { C, ROUND } from "../kit/palette";
import { camPath, K, MOODS, moodAt, shakeCam, Vignette, VoxStage } from "../kit/stage";
import { Badge, BlockWipe, type Cue, Flash, Say, words } from "../kit/text";
import { box, hash, orderBottomUp, Voxels, type Vox } from "../kit/voxel";
import { cone, terrain, tree } from "../kit/world";

export const UJI_FRAMES = 330;

const R = 12;
const HGT = 9;
const CRATER = 1.6;
const inConduit = (x: number, z: number) => Math.abs(x) <= 1 && Math.abs(z) <= 1;
const rockColor = (x: number, y: number, z: number, isTop: boolean) => {
  if (isTop && y < 2) return hash(x, z) > 0.5 ? C.grassDark : C.grass;
  if (isTop && y > 6) return hash(x, y, z) > 0.6 ? C.ash : C.rockDark;
  return hash(x, y, z) > 0.5 ? C.rock : C.stoneDark;
};

const useVolcano = () =>
  useMemo(() => {
    const full = cone(R, HGT, CRATER, rockColor);
    // potongan: hanya separuh belakang (z <= 0) + isi penuh di bidang potong z = 0
    const half = full.filter((v) => v.p[2] <= 0);
    const face: Vox[] = [];
    const conduit: Vox[] = [];
    for (let x = -R; x <= R; x++) {
      const r = Math.abs(x);
      if (r > R) continue;
      const h = r < CRATER ? HGT - 1 : Math.max(1, Math.round(HGT * (1 - (r - CRATER) / (R - CRATER + 0.5))));
      for (let y = 0; y < h; y++) {
        if (inConduit(x, 0)) conduit.push({ p: [x, y + 0.5, 0], c: y % 2 ? C.lava : C.magma, glow: true });
        else face.push({ p: [x, y + 0.5, 0], c: y > 6 ? C.rockDark : hash(x, y) > 0.5 ? C.rock : C.stoneDark });
      }
    }
    // bawah tanah: lapisan batuan + kantong magma (elips) + saluran ke atas
    const under = box([-16, -10, -1], [16, -1, 0], (x, y, z) => {
      const chamber = (x / 6) ** 2 + ((y + 6.5) / 2.6) ** 2 < 1;
      if (chamber) return null;
      if (inConduit(x, z) && y > -5) return null;
      return y > -3 ? C.dirt : y > -6 ? C.dirtDark : C.rockDark;
    });
    const chamber = box([-6, -9, -1], [6, -4, 0], (x, y) => ((x / 6) ** 2 + ((y + 6.5) / 2.6) ** 2 < 1 ? (hash(x, y) > 0.5 ? C.lava : C.magma) : null)).map((v) => ({ ...v, glow: true }));
    const pipe = orderBottomUp([...box([-1, -4, 0], [1, -1, 0], C.magma).map((v) => ({ ...v, glow: true })), ...conduit]);
    const groundFull = terrain({ half: 26 });
    const groundCut = terrain({ half: 26, top: (x, z) => (z > 0 ? null : hash(x, z) > 0.8 ? C.grassLight : C.grass) });
    const trees = [tree([-16, 0, -6], 3, 1), tree([17, 0, -9], 4, 2), tree([-13, 0, 9], 3, 3)].flat();
    // tutup kawah (pecah saat meletus) dan lava yang mengalir di lereng depan
    const plug = box([-1, HGT - 1, -1], [1, HGT - 1, 1], C.rockDark).map((v) => ({ ...v, p: [v.p[0], HGT - 0.5, v.p[2]] as Vox["p"] }));
    const flow = full
      .filter((v) => Math.abs(v.p[0]) <= 1 && v.p[2] > 1 && v.p[1] > 1)
      .sort((a, b) => b.p[1] - a.p[1])
      .map((v, i) => ({ p: [v.p[0], v.p[1] + 0.12, v.p[2] + 0.1] as Vox["p"], c: i % 3 ? C.lava : C.lavaHot, glow: true, s: 1.04, o: i }));
    const spray = (seed: number): Vox[] =>
      Array.from({ length: 40 }, (_, i) => ({ p: [(hash(i, seed) - 0.5) * 2, HGT + hash(i, seed + 1) * 1.5, (hash(i, seed + 2) - 0.5) * 2], c: i % 3 ? C.lava : C.lavaHot, s: 0.5 + hash(i, seed + 3) * 0.4, glow: true }));
    return { full, half, face, under, chamber, pipe, groundFull, groundCut, trees, plug, flow, sprays: [spray(1), spray(5), spray(9)] };
  }, []);

const CAM = [
  [0, K([2, 5, 3], 56, 0.42, 0.16, 30)],
  [79, K([2, 5.5, 3], 50, 0.32, 0.16, 30)],
  [80, K([0, -1, 0], 80, 0.0, 0.04, 34)],
  [159, K([0, -1, 0], 72, 0.06, 0.04, 34)],
  [160, K([0, -3, 0], 46, 0.08, 0.04, 34)],
  [238, K([0, 3, 0], 40, 0.04, 0.04, 34)],
  [239, K([0, 6, 0], 58, 0.42, 0.14, 30)],
  [330, K([0, 7, 0], 50, 0.55, 0.12, 30)],
] as const;

const CUES: Cue[] = [
  { from: -2, to: 78, words: words("Kenapa gunung api bisa meletus*?", [-2, 10, 18, 26, 36]) },
  { from: 82, to: 158, words: words("Di bawahnya ada magma*: batuan cair yang sangat panas.", [84, 92, 98, 106, 120, 128, 134, 140, 146]), size: 92 },
  { from: 162, to: 238, words: words("Gas di dalam magma mendorong ke atas*.", [164, 174, 180, 188, 198, 214, 222]) },
  { from: 242, to: 288, words: words("Tekanan terlalu besar... DUAR*!", [244, 254, 262, 272]) },
  { from: 290, to: 330, words: words("Di permukaan, namanya lava*.", [292, 298, 310, 318]), size: 112 },
];

export const UjiGunungApi: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const V = useVolcano();
  const cut = f >= 80 && f < 239;
  const erupt = f >= 250;
  const mood = moodAt(f, [
    [0, MOODS.sore],
    [79, MOODS.sore],
    [80, MOODS.gua],
    [238, MOODS.gua],
    [239, MOODS.senja],
  ]);
  const cam = shakeCam(camPath(f, CAM), f, f >= 236 && f < 300 ? 0.25 * (1 - ramp(f, 270, 300)) + (f < 250 ? 0.1 : 0) : f > 160 && f < 239 ? 0.04 : 0);
  // gelembung gas naik di saluran (dihitung tiap frame dari nomor frame)
  const bubbles: Vox[] = cut && f >= 160
    ? Array.from({ length: 14 }, (_, i) => {
        const y = -8 + ((f - 160) * 0.14 + i * 1.1) % 15;
        return { p: [(hash(i, 3) - 0.5) * 1.6, y, 0.75] as Vox["p"], c: "#fff3c0", s: 0.28 + hash(i, 4) * 0.2, glow: true };
      }).filter((b) => b.p[1] < HGT - 1)
    : [];
  // asap ringan di atas kawah (beat 1)
  const smoke: Vox[] = Array.from({ length: 10 }, (_, i) => {
    const t = ((f * 0.02 + i * 0.1) % 1);
    return { p: [Math.sin(i * 2.1) * 1.2 + t * 3, HGT + t * 9, Math.cos(i * 1.7) * 1.2], c: erupt ? "#5a5560" : "#d8d2d8", s: 0.8 + t * 2.2 };
  });
  const pak = {
    pos: [7, 0, 14] as [number, number, number],
    yaw: -0.9 + (erupt ? 0.25 : 0),
    armR: { raise: erupt ? 2.6 : 1.7 + Math.sin(f * 0.15) * 0.1, out: erupt ? 0.6 : 0.2 },
    armL: { raise: erupt ? 2.6 : 0.2, out: erupt ? 0.6 : 0.1 },
    head: { pitch: -0.25, yaw: 0.2 },
    jump: erupt && f < 270 ? Math.max(0, Math.sin((f - 250) * 0.3)) * 0.5 : 0,
    face: erupt ? ("kaget" as const) : ("senang" as const),
    talk: !erupt && f < 70 ? 0.5 + 0.5 * Math.sin(f * 0.7) : 0,
    blink: blinkAt(f),
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <VoxStage width={width} height={height} cam={cam} mood={mood} frame={f} shadowCenter={[0, 2, 0]} shadowExtent={22} fog={[50, 140]}>
        <Voxels list={cut ? V.groundCut : V.groundFull} frame={f} />
        <Voxels list={V.trees} frame={f} />
        {cut ? (
          <>
            <Voxels list={V.half} frame={f} />
            <Voxels list={V.face} frame={f} />
            <Voxels list={V.under} frame={f} />
            <Voxels list={V.chamber} frame={f} glow={2.2} build={{ from: 84, every: 0.25, dur: 8, drop: 0 }} />
            <Voxels list={V.pipe} frame={f} glow={2.4} build={{ from: 168, every: 1.6, dur: 8, drop: 0 }} />
            <Voxels list={bubbles} frame={f} glow={3} shadow={false} jitter={0} />
            <pointLight position={[0, -6, 4]} color={C.lava} intensity={60} distance={18} decay={1.5} />
          </>
        ) : (
          <>
            <Voxels list={V.full} frame={f} />
            <Voxels list={V.plug} frame={f} crumble={{ from: 250, origin: [0, HGT - 2, 0], power: 4, up: 12, gravity: 20 }} />
            {/* hook: semburan kecil sejak frame 0 (gunung api "batuk") */}
            {f < 80 ? <Voxels list={V.sprays[2]} frame={f} glow={2} shadow={false} crumble={{ from: f < 40 ? -14 : 40, origin: [0, HGT - 1, 0], power: 1.6, up: 9, gravity: 20 }} /> : null}
            {erupt ? V.sprays.map((s, i) => <Voxels key={i} list={s} frame={f} glow={2.6} shadow={false} crumble={{ from: 250 + i * 14, origin: [0, HGT - 1, 0], power: 3.5, up: 16, gravity: 22 }} />) : null}
            {erupt ? <Voxels list={V.flow} frame={f} glow={2.4} build={{ from: 262, every: 1.4, dur: 6, drop: 0 }} /> : null}
            {erupt ? <pointLight position={[0, HGT + 3, 2]} color={C.lava} intensity={90 * ramp(f, 250, 258)} distance={30} decay={1.4} /> : null}
            <Voxels list={smoke} frame={f} shadow={false} jitter={0} opacity={0.8} />
            <Hero pose={pak} look={PAK_ILMU} />
          </>
        )}
      </VoxStage>
      <Vignette k={cut ? 0.5 : 0.3} />
      <Flash f={f} at={250} len={8} color="#ffd9a0" />
      <BlockWipe f={f} at={80} width={width} height={height} />
      <BlockWipe f={f} at={160} width={width} height={height} />
      <BlockWipe f={f} at={239} width={width} height={height} />
      <Say f={f} cues={CUES} />
      {cut ? (
        <div style={{ position: "absolute", top: 1480, left: 0, right: 0, textAlign: "center", fontFamily: ROUND, fontWeight: 600, fontSize: 28, color: "rgba(255,255,255,0.7)" }}>
          Penampang disederhanakan · sumber: NPS, Cosmos Magazine
        </div>
      ) : null}
      <Badge />
    </AbsoluteFill>
  );
};
