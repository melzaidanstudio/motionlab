/**
 * Cerita contoh: iklan UMKM "Sambal Mbok Rah" (merek fiktif), 18 detik, tanpa suara.
 *
 * Beat (frame @30fps):
 *  0- 92  HOOK     pita sambal meliuk + cabai melayang slow-motion, lalu lampu kunci menyala: reveal botol.
 *  92-196 MANFAAT 1 latar oranye, cabai jatuh slow-motion, kamera dorong makro -> "Cabai rawit segar".
 * 196-292 MANFAAT 2 latar mustard, bawang jatuh -> "Bawang asli, tanpa pengawet".
 * 292-384 MANFAAT 3 latar hijau, pita sambal melintas, makro kaca -> "Level pedas 1-5" + meter.
 * 384-462 PENAWARAN latar biru tua, dua botol meluncur masuk, kartu harga.
 * 462-540 AJAKAN   latar merah, percikan lagi, tombol "Pesan sekarang".
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Bottle } from "../kit/Bottle";
import { colorAt, kf, LINEAR, ramp, simTime, toScreen, type Cam, type CamKey, camAt, type Key, type V3, W, H } from "../kit/core";
import { FallingIngredients, SauceRibbon, type Drop, type RibbonSpec } from "../kit/Ingredients";
import { BrandLockup, Callout, CtaButton, Flash, Headline, LevelMeter, PriceCard, Vignette } from "../kit/Overlay";
import { Backdrop, CameraRig, ContactShadow, Pedestal, StudioEnv, StudioLights, type LightRig } from "../kit/Studio";
import type { LabelSpec } from "../kit/textures";

export const DURATION = 540;

export const LABEL: LabelSpec = {
  kind: "SAMBAL BAWANG",
  brand: "Mbok Rah",
  tagline: "Ulek tangan · Pedas nampol",
  netto: "200 g",
  ingredients: ["Cabai rawit, bawang merah,", "bawang putih, minyak kelapa,", "garam, gula aren."],
  level: 4,
  paper: "#f7ecd6",
  ink: "#4a0a08",
  band: "#b3161b",
  gold: "#d6a23a",
};

// ---------------- warna latar per beat ----------------
const BACKDROP: (readonly [number, string])[] = [
  [0, "#33030a"],
  [50, "#8a0b12"],
  [92, "#d9561e"],
  [196, "#d99a1f"],
  [292, "#1f5a37"],
  [384, "#1c2846"],
  [462, "#a10f16"],
];

const rigAt = (frame: number): LightRig => ({
  key: kf(frame, [[0, 0.12], [44, 0.18], [64, 1]]),
  rim: kf(frame, [[0, 1.3], [64, 1]]),
  wall: kf(frame, [[0, 0.25], [64, 1]]),
  rimColor: frame < 384 ? "#ffe2c8" : "#e8f0ff",
  wallColor: "#fff1e2",
});

// ---------------- kamera ----------------
const C = (target: V3, dist: number, az: number, el: number, fov = 30): Cam => ({ target, dist, az, el, fov });
const CAM: CamKey[] = [
  { f: 0, cam: C([0, 1.95, 0], 6.4, 0.42, 0.05) },
  { f: 44, cam: C([0, 1.85, 0], 7.0, 0.26, 0.07) },
  { f: 84, cam: C([0, 1.36, 0], 10.6, 0.04, 0.12) },
  { f: 104, cam: C([0, 1.32, 0], 10.2, 0.0, 0.13) },
  { f: 182, cam: C([0.75, 0.6, 0.6], 5.4, 0.5, 0.22) },
  { f: 206, cam: C([0, 1.0, 0.1], 9.0, -0.12, 0.16) },
  { f: 282, cam: C([-0.9, 0.55, 0.7], 5.0, -0.45, 0.26) },
  { f: 304, cam: C([0, 1.15, 0.1], 6.6, 0.05, 0.08) },
  { f: 376, cam: C([0.05, 1.05, 0.3], 3.6, 0.14, 0.03) },
  { f: 404, cam: C([0, 0.78, 0], 14.2, 0.0, 0.14) },
  { f: 456, cam: C([0, 0.82, 0], 13.6, 0.0, 0.13) },
  { f: 484, cam: C([0, 1.08, 0], 13.6, 0.03, 0.12) },
  { f: 539, cam: C([0, 1.1, 0], 12.8, 0.0, 0.12) },
];

const TURN: Key[] = [
  [0, -1.2],
  [78, 0],
  [190, 1.6],
  [292, 3.3],
  [384, 5.95],
  [430, Math.PI * 2],
  [540, Math.PI * 2 + 0.3],
];
const turnAt = (frame: number) => kf(frame, TURN, LINEAR);

// ---------------- slow-motion ----------------
const HOOK_SPEED: Key[] = [
  [0, 0.32],
  [34, 0.32],
  [50, 1.15],
  [92, 1.15],
];
const B1_SPEED: Key[] = [
  [96, 1],
  [110, 0.42],
  [150, 0.42],
  [166, 1],
];
const B2_SPEED: Key[] = [
  [200, 1],
  [214, 0.42],
  [252, 0.42],
  [268, 1],
];
const B3_SPEED: Key[] = [
  [296, 0.5],
  [340, 0.5],
  [356, 1.2],
];
const CTA_SPEED: Key[] = [
  [462, 0.38],
  [500, 0.38],
  [516, 1.2],
];

const d = (kind: Drop["kind"], x: number, y: number, z: number, vy: number, spin: V3, rot0: V3, scale: number, variant = 0): Drop => ({
  kind,
  p0: [x, y, z],
  v0: [0, vy, 0],
  spin,
  rot0,
  scale,
  variant,
});

const HOOK_DROPS: Drop[] = [
  // dilempar dari bawah frame ke atas, melayang slow-motion di depan botol, lalu jatuh di lantai (r > 1.7)
  { ...d("cabai", -0.6, 1.9, 1.15, 1.0, [2.4, 0.8, 1.6], [0.4, 0, 1.1], 0.8), v0: [-0.45, 1.0, 0.35] },
  { ...d("cabai", 0.65, 2.4, 1.05, 0.7, [-1.8, 1, 2.2], [1.2, 0.5, 0.3], 0.8, 1), v0: [0.5, 0.7, 0.35] },
  { ...d("bawangPutih", 0.15, 1.7, 1.75, 1.1, [2, 1.5, -1.4], [0.3, 0.2, 0.9], 0.85), v0: [0.1, 1.1, 0.35] },
  { ...d("cabai", -0.25, 2.8, 1.55, 0.4, [-2.2, -0.6, 1.8], [2.0, 1.0, 0.4], 0.7), v0: [-0.15, 0.4, 0.3] },
  { ...d("bawangMerah", 0.55, 2.2, -1.25, 0.8, [1.6, -1.2, 2.0], [0.5, 0.4, 0.2], 0.7), v0: [0.4, 0.8, -0.4] },
];
const B1_DROPS: Drop[] = [
  d("cabai", 1.5, 5.1, 0.95, -2.0, [2.6, 0.4, 1.4], [0.6, 0.2, 0.8], 0.85),
  d("cabai", 1.95, 5.6, 0.5, -1.9, [-2.0, 1.2, 2.0], [1.4, 0.5, 0.2], 0.8, 1),
  d("cabai", 1.2, 6.0, 1.6, -2.1, [1.6, -0.8, -2.4], [0.2, 1.6, 1.2], 0.75),
];
const B2_DROPS: Drop[] = [
  d("bawangMerah", -1.55, 5.1, 0.8, -2.0, [2.2, 0.5, 1.2], [0.3, 0.3, 0.6], 0.72),
  d("bawangPutih", -1.95, 5.5, 1.25, -1.9, [-2.6, 1.3, 1.8], [1.1, 0.5, 0.2], 1.0),
  d("bawangMerah", -1.2, 5.9, 1.5, -2.1, [1.4, -0.9, -2.2], [0.2, 1.3, 1.0], 0.65),
  d("bawangPutih", -2.15, 6.2, 0.35, -2.0, [2.4, 0.2, -1.6], [0.8, 0.1, 0.5], 0.95),
];

const RIBBON_HOOK: RibbonSpec = {
  radius: 0.13,
  length: 0.5,
  points: [
    [-2.6, -0.4, 1.6],
    [-1.15, 0.45, 1.0],
    [0, 0.75, 1.2],
    [1.1, 1.05, 0.45],
    [0.75, 1.4, -0.95],
    [-0.65, 1.75, -1.0],
    [-1.15, 2.2, 0.2],
    [-0.15, 2.65, 1.05],
    [1.35, 3.4, 0.85],
    [2.7, 4.6, 0.2],
  ],
};
const RIBBON_B3: RibbonSpec = {
  radius: 0.1,
  length: 0.45,
  points: [
    [3.2, 0.5, 1.4],
    [1.3, 0.65, 1.05],
    [0, 0.85, 1.05],
    [-1.1, 1.15, 0.75],
    [-1.0, 1.55, -0.65],
    [0.25, 1.95, -1.0],
    [1.3, 2.5, -0.1],
    [2.6, 3.4, 0.7],
  ],
};
const RIBBON_CTA: RibbonSpec = {
  radius: 0.14,
  length: 0.55,
  points: [
    [2.8, -0.3, 1.5],
    [1.2, 0.5, 1.05],
    [0, 0.8, 1.2],
    [-1.15, 1.15, 0.4],
    [-0.75, 1.5, -0.95],
    [0.7, 1.85, -1.0],
    [1.2, 2.3, 0.2],
    [0.15, 2.75, 1.1],
    [-1.4, 3.5, 0.8],
    [-2.8, 4.7, 0.2],
  ],
};

// ---------------- adegan 3D ----------------
type SceneProps = { frame: number; cam: Cam; width: number; height: number; cover?: boolean };

export const SambalScene: React.FC<SceneProps> = ({ frame, cam, width, height, cover }) => {
  const bg = colorAt(frame, BACKDROP, 20);
  const rot = turnAt(frame);
  const tHook = simTime(frame, HOOK_SPEED);
  const tB1 = simTime(frame, B1_SPEED, 96);
  const tB2 = simTime(frame, B2_SPEED, 200);
  const tB3 = simTime(frame, B3_SPEED, 296);
  const tCta = simTime(frame, CTA_SPEED, 462);
  const hookHead = cover ? 0.62 : 0.2 + tHook * 0.72;
  const b3Head = frame < 296 ? 0 : tB3 * 0.75;
  const ctaHead = frame < 462 ? 0 : 0.1 + tCta * 0.7;
  // dua botol pendamping meluncur masuk saat penawaran
  const side = ramp(frame, 386, 412);
  const sideX = 4.6 - 2.8 * side;
  const showSide = frame >= 384;
  return (
    <ThreeCanvas width={width} height={height} shadows="percentage" gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, near: 0.05, far: 120, position: [0, 2, 10] }}>
      <CameraRig cam={cam} />
      <StudioEnv intensity={1} />
      <StudioLights rig={rigAt(cover ? 90 : frame)} />
      <Backdrop color={bg} />
      <Pedestal color={bg} rot={rot} />
      <ContactShadow at={[0, 0.12, 0]} size={1.9} opacity={0.7} />
      <Bottle label={LABEL} position={[0, 0.12, 0]} rot={rot} sheen={ramp(frame, 50, 70) * (1 - ramp(frame, 70, 96))} />
      {showSide ? (
        <>
          <Bottle label={LABEL} position={[-sideX, 0, -0.7]} rot={0.35} scale={0.8} />
          <ContactShadow at={[-sideX, 0, -0.7]} size={1.4} opacity={0.6} />
          <Bottle label={LABEL} position={[sideX, 0, -0.7]} rot={-0.35} scale={0.8} />
          <ContactShadow at={[sideX, 0, -0.7]} size={1.4} opacity={0.6} />
        </>
      ) : null}
      <FallingIngredients drops={HOOK_DROPS} t={cover ? 0.95 : tHook} />
      {frame >= 96 ? <FallingIngredients drops={B1_DROPS} t={tB1} /> : null}
      {frame >= 200 ? <FallingIngredients drops={B2_DROPS} t={tB2} /> : null}
      {hookHead - RIBBON_HOOK.length < 1 ? <SauceRibbon spec={RIBBON_HOOK} head={hookHead} t={cover ? 0.6 : tHook} seed="hook" /> : null}
      {b3Head > 0 && b3Head - RIBBON_B3.length < 1 ? <SauceRibbon spec={RIBBON_B3} head={b3Head} t={tB3} seed="b3" drops={22} /> : null}
      {ctaHead > 0 && ctaHead - RIBBON_CTA.length < 1 ? <SauceRibbon spec={RIBBON_CTA} head={ctaHead} t={tCta} seed="cta" /> : null}
    </ThreeCanvas>
  );
};

// ---------------- film ----------------
export const Sambal: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camAt(frame, CAM);
  const chiliB1 = toScreen(cam, [1.5, 0.2, 0.95]);
  const onionB2 = toScreen(cam, [-1.55, 0.25, 0.8]);
  return (
    <AbsoluteFill style={{ background: "#120203" }}>
      <SambalScene frame={frame} cam={cam} width={W} height={H} />
      <Vignette strength={0.5} />
      <Flash frame={frame} at={58} dur={8} max={0.18} />

      {/* HOOK */}
      <Headline frame={frame} words={["Awas,", "bikin", "nagih!"]} from={3} to={58} y={330} size={160} accent={2} />
      <BrandLockup frame={frame} from={58} to={122} y={330} kind="SAMBAL BAWANG" brand="Mbok Rah" />

      {/* MANFAAT */}
      <Callout frame={frame} from={134} to={194} anchor={chiliB1} box={{ x: 70, y: 1240, w: 640 }} num="1" title="Cabai rawit segar" sub="Diulek tangan tiap pagi" />
      <Callout frame={frame} from={244} to={290} anchor={onionB2} box={{ x: 380, y: 420, w: 630 }} num="2" title="Bawang asli" sub="Tanpa pengawet, tanpa pewarna" align="right" />
      <Callout frame={frame} from={318} to={382} anchor={toScreen(cam, [0.32, 0.98, 0.56])} box={{ x: 70, y: 380, w: 680 }} num="3" title="Level pedas 1–5" sub="Tinggal pilih sesuai selera">
        <LevelMeter frame={frame} from={326} level={4} />
      </Callout>

      {/* PENAWARAN */}
      <BrandLockup frame={frame} from={392} to={462} y={300} kind="HARGA KENALAN" brand="Mbok Rah" size={120} />
      <PriceCard frame={frame} from={404} to={462} y={1130} tag="MINGGU INI SAJA" was="Rp32.000" now="Rp25.000" unit="per botol 200 g" deal={"Beli 3\nRp65rb"} />

      {/* AJAKAN */}
      <Headline frame={frame} words={["Nasi", "panas", "+", "Mbok Rah"]} from={466} to={541} y={320} size={130} accent={3} />
      <CtaButton frame={frame} from={478} y={1250} label="Pesan sekarang" sub="Link di bio · bisa COD" tapAt={506} />
    </AbsoluteFill>
  );
};

// ---------------- sampul 4:5 ----------------
export const SambalCover: React.FC = () => {
  const cam = C([0, 1.05, 0], 8.4, 0.12, 0.1);
  return (
    <AbsoluteFill style={{ background: "#120203" }}>
      <SambalScene frame={140} cam={cam} width={1080} height={1350} cover />
      <Vignette strength={0.45} />
      <BrandLockup frame={200} from={0} to={9999} y={70} kind="SAMBAL BAWANG" brand="Mbok Rah" size={140} />
    </AbsoluteFill>
  );
};

