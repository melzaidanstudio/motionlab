import React from "react";
import { Easing, interpolate } from "remotion";
import { joints, mixPose, Orang, Pose, Potret } from "../kit/figure";
import { Plank, Seal } from "../kit/lettering";
import { INK, PAPER } from "../kit/palette";
import { onThrees } from "../kit/print";
import { Cam, PrintReel, sequence } from "../kit/reel";
import {
  Basket,
  Beach,
  BoatSpec,
  boatHook,
  boatPt,
  Cloud,
  DawnSky,
  Fish,
  Gull,
  Hut,
  Island,
  Jukung,
  Lantern,
  lanternCenter,
  LanternGlow,
  Moon,
  Net,
  NightCloud,
  NightSky,
  Palm,
  Sea,
  Splash,
  Swell,
} from "../kit/scene";
import { Ink } from "../kit/print";
import { taper } from "../kit/gouge";

/*
 * Puisi "Subuh" (tulisan sendiri):
 *   Subuh belum bangun,
 *   Bapak sudah mendorong perahu.
 *   Satu lentera melawan laut hitam.
 *   Jala terbang, laut menimbang.
 *   Fajar merah naik dari air,
 *   Bapak pulang membawa pagi.
 */

const ramp = (f: number, a: number, b: number, e = Easing.inOut(Easing.sin)) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/** Fase siklus 0..1 dan nomor siklus. */
const cycle = (t: number, period: number, offset = 0) => {
  const x = t + offset;
  return { u: (x % period) / period, n: Math.floor(x / period) };
};

const P = PAPER.light;

/* ---------------------------------------------------------------- 1. mendorong perahu */

// ancang-ancang: lutut menekuk dalam, punggung membungkuk, siku menekuk, kepala mendongak ke depan
const PUSH_LOAD: Pose = { lean: 0.98, hunch: 0.32, tilt: -0.9, turn: 0.35, armN: [0.95, 1.95], armF: [0.85, 1.85], legN: [1.05, -0.15], legF: [-0.15, -0.95] };
// dorongan: kaki belakang lurus, lengan lurus, badan melesat
const PUSH_DRIVE: Pose = { lean: 0.92, hunch: 0.1, tilt: -0.72, turn: 0.35, armN: [1.42, 1.62], armF: [1.32, 1.55], legN: [0.75, 0.15], legF: [-0.72, -0.64] };

const ShotDorong: React.FC<{ f: number }> = ({ f }) => {
  const t = onThrees(f);
  // siklus 42 frame: menarik napas dan merendah (lambat) -> dorong (cepat) -> tahan
  const { u, n } = cycle(t, 42, 14);
  const load = ramp(u, 0, 0.5);
  const drive = ramp(u, 0.5, 0.66, Easing.out(Easing.cubic));
  const pose = u < 0.5 ? mixPose(PUSH_DRIVE, PUSH_LOAD, load) : mixPose(PUSH_LOAD, PUSH_DRIVE, drive);
  const surge = ramp(u, 0.5, 0.85, Easing.out(Easing.cubic));
  const s = 1.45;
  const handX = 600 - 30 * (n + (u >= 0.5 ? surge : 0));
  const probe = joints("bapak", pose, 0, 0, s, -1);
  const hx = handX - probe.handN[0];
  const hy = 1655 - probe.footDrop;
  const J = joints("bapak", pose, hx, hy, s, -1);
  const L = 440;
  const h = L * 0.085;
  const b: BoatSpec = { x: J.handN[0] - 0.47 * L, y: J.handN[1] + 1.35 * h, L, rot: 2 + Math.sin(t * 0.12) * 1.5 - (u >= 0.5 ? (1 - surge) * 2 : 0), facing: -1 };
  const hook = boatHook(b);
  const swing = Math.sin(t * 0.13) * 0.4 + (u >= 0.5 ? (1 - surge) * 0.35 : 0);
  const lc = lanternCenter(hook[0], hook[1], 0.9, swing);
  const bow = boatPt(b, 0.5, 0);
  const sp = u >= 0.5 ? (u - 0.5) / 0.4 : -1;
  const expr = u < 0.5 ? (load > 0.3 ? "tegang" : "tekad") : u < 0.8 ? "teriak" : "tekad";
  const cloudX = 520 - t * 0.6;
  return (
    <Cam f={f} dur={128} z0={1.0} z1={1.06} dy={-20}>
      <NightSky y1={990} glow={0.4} id="d" f={f} center={[800, 690]} stars={30} />
      <Moon x={800} y={690} r={74} id="d" />
      <NightCloud x={cloudX} y={748} w={440} h={64} id="dc1" />
      <NightCloud x={50 + t * 0.3} y={850} w={330} h={50} id="dc2" />
      <Island x0={60} x1={430} y={992} h={70} id="di" light={0.62} />
      <LanternGlow x={lc[0]} y={lc[1]} r={300} id="d" f={f} />
      <Sea top={985} bottom={1720} bands={7} to={5} phase={t * 0.06} tone="night" id="d" />
      <Jukung b={b} id="d" part="back" />
      <Orang kind="bapak" pose={pose} x={hx} y={hy} s={s} facing={-1} expr={expr} id="dB" gaze={[0.06, 0.02]} />
      <Jukung b={b} id="d" part="front" />
      <Lantern x={hook[0]} y={hook[1]} s={0.9} swing={swing} lit id="d" />
      <Sea top={985} bottom={1720} bands={7} from={6} phase={t * 0.06} tone="night" id="d" />
      <Splash x={bow[0]} y={bow[1] - 10} size={130} t={sp} id={`dsp${n}`} dir={-0.4} />
      <Beach edge={(x) => 1770 - (x - 540) * 0.26} id="d" phase={t * 0.1} />
      <Plank lines={["Subuh belum bangun,"]} x={540} y={250} size={80} t={f - 2} id="p1" speed={1.6} />
      <Plank lines={["Bapak sudah", "mendorong perahu."]} x={540} y={410} size={74} t={f - 34} id="p2" speed={1.6} c="red" tilt={-1} />
    </Cam>
  );
};

/* ---------------------------------------------------------------- 2. lentera di laut gelap */

// tarik: badan condong ke depan meraih, lalu menarik ke belakang dengan siku menekuk
const ROW_CATCH: Pose = { lean: 0.55, hunch: 0.3, tilt: -0.5, turn: 0.4, armN: [1.25, 0.95], armF: [1.6, 1.25], legN: [1.5, 0.3], legF: [1.4, 0.3] };
const ROW_FINISH: Pose = { lean: -0.12, hunch: 0.02, tilt: -0.15, turn: 0.4, armN: [0.35, 0.8], armF: [0.6, 1.0], legN: [1.5, 0.3], legF: [1.4, 0.3] };

const ShotLentera: React.FC<{ f: number }> = ({ f }) => {
  const t = onThrees(f);
  const rock = Math.sin(t * 0.1);
  // kayuh 36 frame: tarik kuat (dipercepat) -> tahan -> kembali pelan
  const { u, n } = cycle(t, 36, 4);
  const pull = ramp(u, 0, 0.36, Easing.in(Easing.quad));
  const back = ramp(u, 0.46, 1);
  const row = u < 0.46 ? pull : 1 - back;
  const pose = mixPose(ROW_CATCH, ROW_FINISH, row);
  const surge = u < 0.46 ? pull : 1 - back * 0.6;
  const L = 740;
  const h = L * 0.085;
  const b: BoatSpec = { x: 480 + 22 * surge + n * 4, y: 1320 + rock * 26, L, rot: rock * 8 - surge * 2, facing: 1 };
  const s = 1.32;
  const seat = boatPt(b, -0.2, -h * 0.4);
  const J = joints("bapak", pose, seat[0], seat[1], s, 1);
  const hook = boatHook(b);
  const swing = -rock * 0.55 + Math.sin(t * 0.21) * 0.12 - surge * 0.2;
  const lc = lanternCenter(hook[0], hook[1], 1.05, swing);
  // dayung: lewat kedua tangan, bilah masuk air
  let dx = J.handN[0] - J.handF[0];
  let dy = J.handN[1] - J.handF[1] + 50;
  const dl = Math.hypot(dx, dy) || 1;
  dx /= dl;
  dy /= dl;
  const top: [number, number] = [J.handF[0] - dx * 50, J.handF[1] - dy * 50];
  const end: [number, number] = [J.handN[0] + dx * 270, J.handN[1] + dy * 270];
  const blade = taper([[end[0] - dx * 110, end[1] - dy * 110], [end[0] - dx * 40, end[1] - dy * 40], [end[0], end[1]]], 44, 0.4);
  const paddle = (
    <Ink c="black">
      <path d={`M${top[0]} ${top[1]}L${end[0]} ${end[1]}`} stroke={P} strokeWidth={22} strokeLinecap="round" />
      <path d={`M${top[0]} ${top[1]}L${end[0]} ${end[1]}`} stroke={INK.black} strokeWidth={13} strokeLinecap="round" />
      <path d={blade} fill={INK.black} stroke={P} strokeWidth={5} paintOrder="stroke" />
    </Ink>
  );
  const sp = u < 0.4 ? u / 0.4 : -1;
  return (
    <Cam f={f} dur={73} z0={1.06} z1={1.0} dx={10}>
      <NightSky y1={1000} glow={0.3} id="l" f={f} stars={22} dome={260} />
      <Island x0={640} x1={1050} y={1002} h={60} id="li" />
      <LanternGlow x={lc[0]} y={lc[1]} r={430} id="l" f={f} />
      <Sea top={1000} bottom={1700} bands={6} to={3} phase={t * 0.09} tone="night" id="l" amp={1.6} />
      <Jukung b={b} id="l" part="back" />
      <Orang
        kind="bapak"
        pose={pose}
        x={J.hip[0]}
        y={J.hip[1]}
        s={s}
        facing={1}
        expr={u < 0.42 ? "tegang" : "tekad"}
        id="lB"
        held={paddle}
        noLegs
        between={<Jukung b={b} id="l" part="front" />}
      />
      <Lantern x={hook[0]} y={hook[1]} s={1.05} swing={swing} lit id="l" />
      <Splash x={end[0]} y={Math.min(end[1], 1500)} size={120} t={sp} id={`lsp${n}`} dir={-0.6} />
      <Swell y={1530} h={180} phase={t * 0.05} lift={rock * 30} id="l" />
      <Plank lines={["Satu lentera"]} x={540} y={270} size={84} t={f - 4} id="p3" speed={1.4} />
    </Cam>
  );
};

/* ---------------------------------------------------------------- 3. wajah diterangi lentera */

const ShotWajah: React.FC<{ f: number }> = ({ f }) => {
  const t = onThrees(f);
  const rock = Math.sin(t * 0.09);
  const swing = Math.sin(t * 0.14) * 0.22;
  const hook: [number, number] = [915, 1000 + rock * 10];
  const lc = lanternCenter(hook[0], hook[1], 2.3, swing);
  // ciprat ombak menghantam di frame 27-48: mata memicing, gigi terkatup, lalu kembali menatap
  const hit = t >= 27 && t < 45;
  const blink = (t >= 12 && t < 15) || (t >= 60 && t < 63) ? 1 : 0;
  const glow = 0.85 + 0.15 * ((Math.floor(t / 3) * 7) % 5) / 4;
  const flinch = ramp(t, 24, 30, Easing.out(Easing.quad)) * (1 - ramp(t, 42, 54));
  return (
    <Cam f={f} dur={73} z0={1.0} z1={1.07} dy={30} cy={1100}>
      <NightSky y1={1190} glow={0.3} id="w" f={f} stars={18} dome={180} />
      <LanternGlow x={lc[0]} y={lc[1]} r={560} id="w" f={f} />
      <Sea top={1188} bottom={1800} bands={4} phase={t * 0.07} tone="night" id="w" />
      <Potret
        c={[455 - flinch * 20, 1105 + rock * 12 + flinch * 12]}
        r={250}
        facing={1}
        turn={0.62}
        tilt={0.05 + rock * 0.035 - flinch * 0.08}
        expr={hit ? "tegang" : "tekad"}
        id="wP"
        gaze={t > 50 ? [0.06, -0.02] : [0.07, 0.01]}
        blink={blink}
        glow={glow}
      />
      <Lantern x={hook[0]} y={hook[1]} s={2.3} swing={swing} lit id="w" />
      <Splash x={860} y={1500} size={420} t={(t - 21) / 30} id="wsp" dir={-0.6} drop={2.2} paper />
      <Splash x={760} y={1560} size={300} t={(t - 24) / 26} id="wsp2" dir={-1.0} drop={1.8} paper />
      <Plank lines={["melawan laut hitam."]} x={540} y={270} size={74} t={f - 4} id="p3b" speed={1.5} />
    </Cam>
  );
};

/* ---------------------------------------------------------------- 4. menebar jala */

const READY: Pose = { lean: 0.35, hunch: 0.15, tilt: -0.3, turn: 0.5, armN: [0.6, 1.2], armF: [0.3, 0.9], legN: [0.35, -0.05], legF: [-0.3, -0.15] };
const CROUCH: Pose = { lean: 0.6, hunch: 0.3, tilt: -0.6, turn: 0.5, armN: [0.25, 0.75], armF: [0.05, 0.55], legN: [0.95, -0.25], legF: [-0.1, -0.85] };
const WIND: Pose = { lean: -0.3, hunch: -0.1, tilt: 0.0, turn: 0.3, armN: [-0.9, -0.35], armF: [-0.5, 0.0], legN: [0.55, -0.15], legF: [-0.35, -0.35] };
const THROW: Pose = { lean: 0.55, hunch: 0.15, tilt: -0.35, turn: 0.55, armN: [2.4, 2.2], armF: [2.1, 1.9], legN: [0.6, 0.0], legF: [-0.5, -0.25] };
const FOLLOW: Pose = { lean: 0.75, hunch: 0.3, tilt: -0.45, turn: 0.55, armN: [1.85, 1.65], armF: [1.55, 1.35], legN: [0.7, -0.15], legF: [-0.55, -0.4] };
const WATCH: Pose = { lean: 0.25, hunch: 0.12, tilt: -0.3, turn: 0.6, armN: [1.0, 1.9], armF: [0.25, 1.1], legN: [0.3, 0.0], legF: [-0.25, -0.1] };

const ShotJala: React.FC<{ f: number }> = ({ f }) => {
  const t = onThrees(f);
  const L = 720;
  const h = L * 0.085;
  const rock = Math.sin(t * 0.08);
  // perahu ikut oleng saat lemparan
  const kick = ramp(t, 24, 33, Easing.out(Easing.cubic)) * (1 - ramp(t, 33, 60));
  const b: BoatSpec = { x: 470, y: 1560 + rock * 10 + kick * 10, L, rot: rock * 3 - kick * 4, facing: 1 };
  let pose = mixPose(READY, CROUCH, ramp(t, 0, 9));
  pose = mixPose(pose, WIND, ramp(t, 9, 22));
  pose = mixPose(pose, THROW, ramp(t, 22, 30, Easing.out(Easing.cubic)));
  pose = mixPose(pose, FOLLOW, ramp(t, 30, 42, Easing.out(Easing.quad)));
  pose = mixPose(pose, WATCH, ramp(t, 46, 84));
  const s = 1.25;
  const deck = boatPt(b, -0.1, h * 0.1);
  const probe = joints("bapak", pose, deck[0], 0, s, 1);
  const J = joints("bapak", pose, deck[0], deck[1] - probe.footDrop, s, 1);
  // jala: tergulung di tangan, lalu terbang mengembang, lalu jatuh ke laut
  const fl = ramp(t, 28, 70, Easing.out(Easing.quad));
  const drop = ramp(t, 70, 102, Easing.in(Easing.quad));
  const open = fl;
  const ncx = J.handN[0] + (800 - J.handN[0]) * fl;
  const ncy = J.handN[1] + 30 + (840 - J.handN[1] - 30) * fl + 300 * drop;
  const rx = 30 + 270 * open - 40 * drop;
  const ry = 10 + 70 * open - 50 * drop;
  const apex: [number, number] = t < 28 ? J.handN : [ncx - 20, ncy - 120 * open + 60 * drop - 30];
  const netShown = t < 104;
  const rope = `M${J.handN[0]} ${J.handN[1]}Q${(J.handN[0] + apex[0]) / 2} ${Math.max(J.handN[1], apex[1]) + 60} ${apex[0]} ${apex[1]}`;
  const sp = (t - 102) / 24;
  const expr = t < 9 ? "tekad" : t < 22 ? "tegang" : t < 46 ? "teriak" : t < 100 ? "tekad" : "senyum";
  return (
    <Cam f={f} dur={128} z0={1.0} z1={1.05} dy={10}>
      <NightSky y1={1080} glow={0.55} id="j" f={f} stars={14} center={[800, 1150]} />
      <Island x0={40} x1={330} y={1082} h={56} id="ji" light={0.4} />
      <Sea top={1078} bottom={1760} bands={6} to={4} phase={t * 0.05} tone="night" id="j" />
      {netShown && t >= 28 ? (
        <g>
          <Net hand={apex} cx={ncx} cy={ncy} rx={rx} ry={ry} id="jn" sw={4.5} />
          <path d={rope} stroke={P} strokeWidth={4} fill="none" />
        </g>
      ) : null}
      {t >= 104 ? (
        <Ink c="black">
          <path d={rope.replace(/Q.*/, `Q${(J.handN[0] + 800) / 2} 1280 800 1190`)} stroke={P} strokeWidth={4} fill="none" />
        </Ink>
      ) : null}
      <Splash x={800} y={1180} size={150} t={sp} id="jsp" />
      <Jukung b={b} id="j" part="back" />
      <Orang
        kind="bapak"
        pose={pose}
        x={J.hip[0]}
        y={J.hip[1]}
        s={s}
        facing={1}
        expr={expr}
        id="jB"
        gaze={t > 40 ? [0.07, 0.03] : [0.05, 0]}
        held={t < 28 ? <Net hand={J.handN} cx={J.handN[0] - 6} cy={J.handN[1] + 60} rx={34} ry={14} id="jn0" sw={4} /> : null}
        between={<Jukung b={b} id="j" part="front" />}
      />
      <Sea top={1078} bottom={1760} bands={6} from={5} phase={t * 0.05} tone="night" id="j" />
      <Plank lines={["Jala terbang,", "laut menimbang."]} x={540} y={270} size={80} t={f - 4} id="p4" speed={1.6} c="red" tilt={1} />
    </Cam>
  );
};

/* ---------------------------------------------------------------- 5. fajar dan tangkapan */

// tarik jala berat: meraih jauh ke depan dengan lutut menekuk, lalu menarik sambil bersandar ke belakang
const HAUL_REACH: Pose = { lean: 0.65, hunch: 0.3, tilt: -0.4, turn: 0.45, armN: [1.45, 1.2], armF: [1.2, 0.95], legN: [0.75, -0.2], legF: [-0.15, -0.6] };
const HAUL_PULL: Pose = { lean: -0.14, hunch: 0.0, tilt: -0.3, turn: 0.45, armN: [0.45, 1.75], armF: [1.25, 1.0], legN: [0.55, 0.1], legF: [-0.45, -0.5] };

const ShotFajar: React.FC<{ f: number }> = ({ f }) => {
  const t = onThrees(f);
  const rise = ramp(t, 0, 110, Easing.out(Easing.sin));
  const sun = { x: 600, y: 1150 - 170 * rise, r: 200 };
  const L = 700;
  const h = L * 0.085;
  // siklus 40: meraih (pelan) -> tarik (berat, cepat) -> tahan
  const { u, n } = cycle(t, 40, 6);
  const reach = ramp(u, 0, 0.45);
  const pull = ramp(u, 0.45, 0.72, Easing.inOut(Easing.cubic));
  const pose = u < 0.45 ? mixPose(HAUL_PULL, HAUL_REACH, reach) : mixPose(HAUL_REACH, HAUL_PULL, pull);
  const tug = u >= 0.45 ? pull : 0;
  const b: BoatSpec = { x: 400, y: 1470 + Math.sin(t * 0.08) * 8, L, rot: Math.sin(t * 0.08) * 2 + tug * 2.5 - reach * 1.5 * (u < 0.45 ? 1 : 0), facing: 1 };
  const s = 1.22;
  const deck = boatPt(b, 0.05, h * 0.1);
  const probe = joints("bapak", pose, deck[0], 0, s, 1);
  const J = joints("bapak", pose, deck[0], deck[1] - probe.footDrop, s, 1);
  // jala naik hanya saat ditarik (bertahap, terasa berat)
  const up = Math.min(1, (n + tug) / 3.2);
  const bag = { x: 840, y: 1480 - 200 * up };
  const fishes = [
    [-70, -20, 160, 20],
    [60, -50, 150, -25],
    [0, 40, 170, 8],
    [-60, 90, 140, -15],
    [80, 60, 145, 30],
    [10, -90, 130, 50],
  ];
  const flap = Math.floor(t / 3) % 2 ? 1 : -1;
  const expr = up > 0.75 ? "senyum" : u >= 0.45 && u < 0.8 ? "tegang" : "tekad";
  return (
    <Cam f={f} dur={128} z0={1.06} z1={1.0} dy={-14}>
      <DawnSky y1={1060} sun={sun} id="fj" dark={0.9} />
      <Cloud x={120} y={760} w={300} id="fc1" />
      <Cloud x={700} y={660} w={260} id="fc2" />
      <Gull x={250 + t * 1.2} y={900 - t * 0.6} s={1.1} flap={flap} />
      <Gull x={380 + t * 1.0} y={960 - t * 0.4} s={0.8} flap={-flap} />
      <Sea top={1058} bottom={1760} bands={6} to={4} phase={t * 0.04} tone="dawn" id="fj" sunX={sun.x} />
      <Jukung b={b} id="fj" part="back" />
      <Orang
        kind="bapak"
        pose={pose}
        x={J.hip[0]}
        y={J.hip[1]}
        s={s}
        facing={1}
        expr={expr}
        id="fB"
        gaze={[0.07, 0.03]}
        held={
          <g>
            {fishes.map(([dx, dy, len, rot], i) => (
              <Fish key={i} x={bag.x + dx} y={bag.y + dy} len={len} rot={rot + flap * (i % 2 ? 9 : -9)} id={`ff${i}`} />
            ))}
            <Net hand={J.handN} cx={bag.x} cy={bag.y + 150} rx={150} ry={36} id="fn" sw={4} />
            <Ink c="black">
              <path d={`M${J.handF[0]} ${J.handF[1]}L${J.handN[0]} ${J.handN[1]}`} stroke={P} strokeWidth={4} />
            </Ink>
          </g>
        }
        between={<Jukung b={b} id="fj" part="front" />}
      />
      <Sea top={1058} bottom={1760} bands={6} from={5} phase={t * 0.04} tone="dawn" id="fj" sunX={sun.x} />
      <Splash x={bag.x} y={1440} size={120} t={u >= 0.45 ? (u - 0.45) / 0.45 : -1} id={`fsp${n}`} />
      <Plank lines={["Fajar merah", "naik dari air,"]} x={540} y={270} size={82} t={f - 6} id="p5" speed={1.6} />
    </Cam>
  );
};

/* ---------------------------------------------------------------- 6. pulang, keluarga menunggu */

const WAVE_I: Pose = { lean: -0.05, hunch: 0.05, tilt: -0.15, turn: 0.55, armN: [2.75, 3.05], armF: [0.25, 1.35], legN: [0.08, 0.02], legF: [-0.08, -0.04] };
const KID_STAND: Pose = { lean: 0.1, tilt: -0.3, turn: 0.55, armN: [2.05, 2.6], armF: [2.6, 3.0], legN: [0.15, 0.0], legF: [-0.1, -0.05] };
const KID_CROUCH: Pose = { lean: 0.5, hunch: 0.25, tilt: -0.55, turn: 0.55, armN: [-0.5, 0.1], armF: [-0.7, -0.1], legN: [1.15, -0.3], legF: [0.8, -0.55] };
const KID_UP: Pose = { lean: -0.05, tilt: -0.45, turn: 0.55, armN: [2.25, 2.75], armF: [2.9, 3.25], legN: [0.3, -0.35], legF: [-0.2, -0.7] };
const PROUD: Pose = { lean: 0.0, hunch: -0.05, tilt: -0.2, turn: 0.6, armN: [2.15, 2.6], armF: [0.5, 1.4], legN: [0.1, 0.0], legF: [-0.1, -0.05] };

const ShotPulang: React.FC<{ f: number }> = ({ f }) => {
  const t = onThrees(f);
  const come = ramp(t, 0, 100, Easing.out(Easing.quad));
  const L = 580;
  const h = L * 0.085;
  const b: BoatSpec = { x: 170 + 140 * come, y: 1270 + Math.sin(t * 0.1) * 6, L, rot: Math.sin(t * 0.1) * 1.5, facing: 1 };
  const sB = 0.96;
  const raise = Math.sin(t * 0.25) * 0.08;
  const proud = { ...PROUD, armN: [PROUD.armN[0] + raise, PROUD.armN[1] + raise] as [number, number] };
  const deck = boatPt(b, -0.08, h * 0.1);
  const pB = joints("bapak", proud, deck[0], 0, sB, 1);
  const JB = joints("bapak", proud, deck[0], deck[1] - pB.footDrop, sB, 1);
  const wave = Math.sin(t * 0.3) * 0.28;
  const ibu = { ...WAVE_I, armN: [WAVE_I.armN[0] + wave, WAVE_I.armN[1] + wave * 1.3] as [number, number] };
  const sI = 1.15;
  const pI = joints("ibu", ibu, 0, 0, sI, -1);
  const JI = joints("ibu", ibu, 680, 1680 - pI.footDrop, sI, -1);
  // anak melompat: merendah (ancang-ancang) -> melesat -> di udara -> mendarat menekuk -> berdiri
  const { u } = cycle(t, 30, 0);
  let kid: Pose;
  let air = 0;
  if (u < 0.3) kid = mixPose(KID_STAND, KID_CROUCH, ramp(u, 0, 0.3));
  else if (u < 0.4) kid = mixPose(KID_CROUCH, KID_UP, ramp(u, 0.3, 0.4, Easing.out(Easing.quad)));
  else if (u < 0.75) kid = KID_UP;
  else if (u < 0.88) kid = mixPose(KID_UP, KID_CROUCH, ramp(u, 0.75, 0.88));
  else kid = mixPose(KID_CROUCH, KID_STAND, ramp(u, 0.88, 1));
  if (u >= 0.35 && u < 0.8) {
    const q = (u - 0.35) / 0.45;
    air = 4 * q * (1 - q);
  }
  const sK = 1.25;
  const pK = joints("anak", kid, 0, 0, sK, -1);
  const kx = 470 - 40 * come;
  const JK = joints("anak", kid, kx, 1700 - pK.footDrop - air * 70, sK, -1);
  const hook = boatHook(b);
  return (
    <Cam f={f} dur={150} z0={1.0} z1={1.05} dy={-10} cy={1300}>
      <DawnSky y1={1000} sun={{ x: 850, y: 760, r: 110 }} id="pl" dark={0.55} />
      <Cloud x={90} y={700} w={280} id="pc1" />
      <Gull x={560 - t * 0.8} y={820} s={0.9} flap={Math.floor(t / 3) % 2 ? 1 : -1} />
      <Sea top={998} bottom={1500} bands={5} to={2} phase={t * 0.04} tone="day" id="pl" sunX={850} />
      <Hut x={900} y={1360} s={0.9} id="ph" />
      <Jukung b={b} id="pl" part="back" />
      <Orang
        kind="bapak"
        pose={proud}
        x={JB.hip[0]}
        y={JB.hip[1]}
        s={sB}
        facing={1}
        expr="senyum"
        id="pB"
        held={<Fish x={JB.handN[0] + 8} y={JB.handN[1] - 30} len={150} rot={-70 + raise * 60} id="pf" />}
        between={<Jukung b={b} id="pl" part="front" />}
      />
      <Lantern x={hook[0]} y={hook[1]} s={0.75} swing={Math.sin(t * 0.1) * 0.15} lit={false} id="pl" />
      <Sea top={998} bottom={1500} bands={5} from={3} phase={t * 0.04} tone="day" id="pl" sunX={850} />
      <Beach edge={(x) => 1420 + Math.sin(x * 0.006) * 14 - (x - 540) * 0.04} id="pl" phase={t * 0.1} />
      <Palm x={1070} y={1560} h={540} lean={-0.1} id="pp" sway={Math.sin(t * 0.1)} />
      <Orang
        kind="ibu"
        pose={ibu}
        x={JI.hip[0]}
        y={JI.hip[1]}
        s={sI}
        facing={-1}
        expr={come > 0.3 ? "senyum" : "rindu"}
        id="pI"
        heldBack={<Basket x={JI.handF[0] + 10} y={JI.handF[1] - 20} s={1.0} id="pbk" fish={0} />}
      />
      <Orang kind="anak" pose={kid} x={JK.hip[0]} y={JK.hip[1]} s={sK} facing={-1} expr={air > 0.2 ? "teriak" : "senyum"} id="pK" />
      <Plank lines={["Bapak pulang", "membawa pagi."]} x={540} y={270} size={84} t={f - 6} id="p6" speed={1.4} c="red" />
      <Seal x={900} y={1640} size={130} t={f - 112} text="PAGI" id="seal" />
    </Cam>
  );
};

/* ---------------------------------------------------------------- susunan */

export const { shots: SHOTS, total: NELAYAN_FRAMES } = sequence([
  { id: "dorong", dur: 128, enter: "cut", render: (f) => <ShotDorong f={f} /> },
  { id: "lentera", dur: 73, enter: "roller", render: (f) => <ShotLentera f={f} /> },
  { id: "wajah", dur: 73, enter: "press", render: (f) => <ShotWajah f={f} /> },
  { id: "jala", dur: 128, enter: "roller", render: (f) => <ShotJala f={f} /> },
  { id: "fajar", dur: 128, enter: "press", render: (f) => <ShotFajar f={f} /> },
  { id: "pulang", dur: 150, enter: "roller", render: (f) => <ShotPulang f={f} /> },
]);

export const Nelayan: React.FC = () => <PrintReel shots={SHOTS} id="nl" title="Subuh" edition="4/20" />;

export type ShotName = "dorong" | "lentera" | "wajah" | "jala" | "fajar" | "pulang";

/** Untuk sampul: gambar satu shot pada frame tertentu. */
export const ShotAt: React.FC<{ shot: ShotName; f: number }> = ({ shot, f }) => {
  if (shot === "dorong") return <ShotDorong f={f} />;
  if (shot === "lentera") return <ShotLentera f={f} />;
  if (shot === "wajah") return <ShotWajah f={f} />;
  if (shot === "jala") return <ShotJala f={f} />;
  if (shot === "fajar") return <ShotFajar f={f} />;
  return <ShotPulang f={f} />;
};
