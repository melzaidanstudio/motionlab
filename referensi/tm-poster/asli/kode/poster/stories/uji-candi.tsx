/**
 * UJI SKILL: "Candi ini dibangun tanpa semen" (11 detik, 330 frame, tanpa suara).
 * Fakta (dua sumber, kualitatif saja): candi batu andesit disusun tanpa semen/mortar; balok dikunci dengan
 * tonjolan, lekukan dan sambungan ekor burung; sudah berdiri berabad-abad. Jumlah balok TIDAK disebut (sumber beda).
 * Beat 1 (0-100): hook, teras candi jatuh dan menghentak di depan matahari terbit, debu, getar. "TANPA SEMEN?"
 * Beat 2 (100-205): close-up, balok bertonjolan jatuh ke lekukan balok bawah, sambungan menyala emas. "DIKUNCI SEPERTI PUZZLE"
 * Beat 3 (205-330): candi utuh, matahari naik, kabut, siluet orang di bukit menunjuk lalu takjub. "TETAP BERDIRI BERABAD-ABAD"
 */
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { Stars, Streaks } from "../kit/atmosphere";
import { Sun } from "../kit/celestial";
import { Frame, SkyFill, ZoomStage, camT, shakeT } from "../kit/frame";
import { POSE, Siluet, mixPose } from "../kit/figure";
import { Mist, Ridge } from "../kit/landscape";
import { Candi, DustPuff, StoneBlock, candiImpact } from "../kit/landmark";
import { SKY } from "../kit/palette";
import { Billing, Label, Titles, type TitleBlock } from "../kit/text";

export const UJI_FRAMES = 330;
const CUTS = [100, 205];

/* ---------------- poster 1: candi tersusun di depan matahari terbit ---------------- */

const BuildPoster: React.FC<{ f: number }> = ({ f }) => {
  // teras sudah jatuh di frame 0 (teras pertama mendarat di f=0..7), selesai f~84
  const built = ramp(f, -6, 84, Easing.linear);
  const hit = candiImpact(built);
  const push = ramp(f, 0, CUTS[0], Easing.out(Easing.quad));
  const cam = (k: number, dy: number) => `${shakeT(f, 10 * hit, k)} ${camT(push, k, dy, 1300)}`;
  const baseY = 1420;
  return (
    <Frame f={f} sky={SKY.dawn} wash={0.4}>
      <g transform={cam(0.3, 10)}>
        <SkyFill />
        <Stars f={f} o={0.35} />
      </g>
      <g transform={cam(0.5, 14)}>
        <Streaks f={f} o={0.5} />
      </g>
      <g transform={cam(0.7, 8)}>
        <Sun f={f} cx={540} cy={lerp(1180, 1120, push)} r={300} bright={0.5 + 0.5 * hit} />
      </g>
      <g transform={cam(0.85, 4)}>
        <Ridge y={1330} amp={70} seed={2} fill="#4A2A52" rim="#FFC9A0" />
        <Mist f={f} y={1320} o={0.6} />
      </g>
      <g transform={cam(1.1, 0)}>
        <Candi f={f} cx={540} baseY={baseY} width={900} height={760} built={built} drop={900} />
        <DustPuff f={f} cx={540} y={baseY - 760 * built * 0.9} w={900 * (1 - built * 0.7)} power={hit} seed={Math.floor(built * 8)} />
      </g>
      <g transform={cam(1.4, -6)}>
        <Ridge y={1560} amp={50} seed={7} fill="#140A1A" rim="#FFB890" />
        <DustPuff f={f} cx={540} y={1460} w={1000} power={hit * 0.7} seed={3} />
      </g>
    </Frame>
  );
};

/* ---------------- poster 2: close-up balok dikunci ---------------- */

const LockPoster: React.FC<{ f: number }> = ({ f }) => {
  const S = CUTS[0];
  // balok atas sudah jatuh saat poster dibuka, mengunci di S+18
  const fall = ramp(f, S - 4, S + 18, Easing.in(Easing.cubic));
  const lock = ramp(f, S + 18, S + 24);
  const thud = Math.max(0, 1 - Math.abs(f - (S + 19)) / 8);
  // balok kedua jatuh di S+46..S+66 ke lekukan balok kanan
  const slide = ramp(f, S + 46, S + 66, Easing.in(Easing.cubic));
  const thud2 = Math.max(0, 1 - Math.abs(f - (S + 67)) / 8);
  const hot = ramp(f, S + 20, S + 30) * (0.6 + 0.4 * Math.sin(f * 0.3));
  const push = ramp(f, S, CUTS[1], Easing.linear);
  const cam = (k: number, dy: number) => `${shakeT(f, 12 * Math.max(thud, thud2), k)} ${camT(push, k, dy, 1100)}`;
  const bw = 460;
  const bh = 300;
  const x = 150;
  const yLow = 1230;
  const yUp = lerp(150, yLow - bh, fall); // dasar balok atas = puncak balok bawah: tonjolan masuk penuh ke lekukan
  return (
    <Frame f={f} sky={SKY.dawn} wash={0.6}>
      <g transform={cam(0.3, 10)}>
        <SkyFill />
      </g>
      <g transform={cam(0.6, 6)}>
        <Sun f={f} cx={900} cy={800} r={170} bright={0.6 + 0.4 * thud} />
      </g>
      <g transform={cam(1.0, 0)}>
        {/* balok kanan bawah yang ditumpangi balok kedua */}
        <StoneBlock x={x + bw + 40} y={yLow} w={300} h={bh} notch seed={5} hot={slide > 0.99 ? hot : 0} />
        <StoneBlock x={x} y={yLow} w={bw} h={bh} notch seed={2} hot={lock * hot} />
        <StoneBlock x={x} y={yUp} w={bw} h={bh} knob seed={8} hot={lock * hot} />
        <StoneBlock x={x + bw + 40} y={lerp(-450, yLow - bh, slide)} w={300} h={bh} knob seed={11} hot={slide > 0.99 ? hot : 0} />
        <DustPuff f={f} cx={x + bw / 2} y={yLow} w={bw + 200} power={thud} seed={1} />
        <DustPuff f={f} cx={x + bw + 190} y={yLow} w={400} power={thud2} seed={2} />
        {/* dasar tanah */}
        <rect x={-100} y={yLow + bh} width={1300} height={700} fill="#140A1A" />
        <rect x={-100} y={yLow + bh} width={1300} height={4} fill="#FFC9A0" opacity={0.5} />
      </g>
    </Frame>
  );
};

/* ---------------- poster 3: candi utuh, siluet orang menunjuk ---------------- */

const StandPoster: React.FC<{ f: number }> = ({ f }) => {
  const S = CUTS[1];
  const push = ramp(f, S, UJI_FRAMES, Easing.linear);
  const rise = ramp(f, S, UJI_FRAMES, Easing.out(Easing.quad));
  const flare = Math.max(0, 1 - Math.abs(f - 262) / 14) * 0.25;
  const cam = (k: number, dy: number) => camT(push, k, dy, 1200);
  // tokoh: melangkah -> menunjuk (S+15) -> takjub dua tangan (S+60)
  const t1 = ramp(f, S + 8, S + 20);
  const t2 = ramp(f, S + 58, S + 72);
  const pose = mixPose(mixPose(POSE.melangkah, POSE.menunjuk, t1), POSE.takjub, t2);
  const walk = lerp(-40, 0, ramp(f, S - 6, S + 18, Easing.out(Easing.quad)));
  return (
    <Frame f={f} sky={SKY.dawn} wash={0.5 + 0.5 * rise}>
      <g transform={cam(0.3, 10)}>
        <SkyFill />
      </g>
      <g transform={cam(0.5, 14)}>
        <Streaks f={f + 400} o={0.55} />
      </g>
      <g transform={cam(0.7, 8)}>
        <Sun f={f} cx={540} cy={lerp(1000, 860, rise)} r={lerp(230, 260, rise)} bright={0.6 + 0.4 * rise} />
      </g>
      <g transform={cam(0.85, 4)}>
        <Ridge y={1260} amp={80} seed={4} fill="#5A3460" rim="#FFC9A0" />
        <Mist f={f} y={1250} o={0.7} />
      </g>
      <g transform={cam(1.05, 0)}>
        <Candi f={f} cx={540} baseY={1340} width={760} height={640} />
        <Mist f={f + 200} y={1350} h={160} o={0.55} speed={0.7} />
      </g>
      <g transform={cam(1.4, -6)}>
        <Ridge y={1600} amp={60} seed={9} fill="#120818" rim="#FFB890" bumps={4} />
        <Siluet x={250 + walk} y={1592} h={250} pose={pose} rimSide={1} />
      </g>
      <rect width={1080} height={1920} fill="#FFF0D8" opacity={flare} style={{ mixBlendMode: "screen" }} />
    </Frame>
  );
};

/* ---------------- judul (VO pembeli boleh menimpa; geser `at` ke onset kata) ---------------- */

const TITLES: TitleBlock[] = [
  {
    from: 0,
    to: CUTS[0],
    lines: [
      { text: "CANDI INI DIBANGUN", at: -30, size: 62, grad: "cream" },
      { text: "TANPA", at: -30, size: 170, grad: "gold" },
      { text: "SEMEN?", at: 40, size: 170, grad: "gold" },
    ],
  },
  {
    from: CUTS[0],
    to: CUTS[1],
    lines: [
      { text: "BATUNYA DIKUNCI", at: 104, size: 66, grad: "cream" },
      { text: "SEPERTI", at: 119, size: 130, grad: "gold" },
      { text: "PUZZLE", at: 166, size: 170, grad: "gold" },
    ],
  },
  {
    from: CUTS[1],
    to: 262,
    lines: [
      { text: "TANPA PEREKAT,", at: 209, size: 70, grad: "cream" },
      { text: "TETAP BERDIRI", at: 230, size: 116, grad: "gold" },
    ],
  },
  {
    from: 262,
    to: UJI_FRAMES + 10,
    lines: [
      { text: "SELAMA", at: 264, size: 80, grad: "cream" },
      { text: "BERABAD-ABAD", at: 276, size: 140, grad: "gold", spacing: 0.02 },
    ],
  },
];

const sceneAt = (f: number) => (f < CUTS[0] ? <BuildPoster f={f} /> : f < CUTS[1] ? <LockPoster f={f} /> : <StandPoster f={f} />);

export const UjiCandi: React.FC = () => {
  const f = useCurrentFrame();
  const lbl = ramp(f, 170, 180) * (1 - ramp(f, CUTS[1] - 6, CUTS[1]));
  return (
    <ZoomStage
      f={f}
      cuts={CUTS}
      scene={sceneAt(f)}
      titles={<Titles f={f} blocks={TITLES} />}
      over={
        <>
          <Label text="TONJOLAN + LEKUKAN" x={20} y={1640} w={720} o={lbl} size={34} color="#F8D98E" />
        </>
      }
      top={<Billing f={f} text="TYPEMOTION" />}
    />
  );
};
