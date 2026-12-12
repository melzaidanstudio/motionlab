/**
 * Cerita contoh "Payung Kuning" (18,8 detik, tanpa suara).
 * Hujan deras pas bel pulang. Teman-teman dijemput satu per satu, Nara menunggu sendirian dengan tas
 * di atas kepala, lalu memutuskan lari. Di tikungan Ayah sudah menunggu dengan payung kuning besar,
 * basah kuyup tapi tersenyum. Pelukan. Pulang berdua di bawah satu payung, hujan reda jadi senja.
 *
 * Lima shot, pindah dengan cat merembes. Hanya memakai ../kit.
 */
import React from "react";
import { interpolateColors, useCurrentFrame } from "remotion";
import { Ink, Part, Wash, type Pt } from "../kit/paint";
import { Reel, SCX, SCY, type Cam, type ShotSpec, type View } from "../kit/Reel";
import { Captions, type Cap } from "../kit/Caption";
import { Person, PersonArm, hangHands, joints, mixPose, stepCycle, type Build, type Pose } from "../kit/person";
import { Bag, Umbrella, bagGrips } from "../kit/props";
import { GroundSplash, Puddle, Rain, Reflect, SkyStreaks, Spray } from "../kit/rain";
import { Cloud, House, LampPost, Sign, SkyWash, Tree, Wall, WetRoad } from "../kit/places";
import { OUT, SINE, add, key, keyPt, lerp, ramp, stepped } from "../kit/motion";

export const PAYUNG_FRAMES = 564;

// ------------------------------------------------------------------ tokoh
const NARA: Build = {
  headY: -392, headRx: 56, headRy: 60,
  shoulderY: -318, shoulderW: 88, hipY: -180, hipW: 44,
  upper: 62, fore: 54, hand: 25, armW: 14, elbowW: 11, wristW: 8.5,
  thigh: 84, shin: 78, legW: 15, kneeW: 11.5, ankleW: 9, foot: 36,
  skin: "#EDB98F", cheek: "#E8806E", hair: "#2B2230", hairStyle: "pigtails",
  top: "#E6ECF1", sleeve: 0.42, bottom: "#C2413A", bottomStyle: "skirt",
  sock: "#F6F4EE", shoe: "#2C2A33", accent: "#C2413A",
};
const AYAH: Build = {
  headY: -604, headRx: 50, headRy: 58, neckW: 14,
  shoulderY: -520, shoulderW: 140, hipY: -318, hipW: 66,
  upper: 100, fore: 90, hand: 34, armW: 19, elbowW: 15, wristW: 11.5,
  thigh: 148, shin: 144, legW: 25, kneeW: 19, ankleW: 13, foot: 48,
  skin: "#C98E62", cheek: "#D7735E", hair: "#231C22", hairStyle: "short",
  top: "#4F7D6B", sleeve: 0.6, bottom: "#5B4A3F", bottomStyle: "trousers",
  shoe: "#3A2C26", mustache: true,
};
const DIMAS: Build = { ...NARA, hairStyle: "short", bottomStyle: "trousers", sock: undefined, hair: "#3A2A24", skin: "#D9A47A" };
const SITI: Build = { ...NARA, hair: "#4A3020", accent: "#4F86AE", skin: "#E2AC84" };
const IBU: Build = { ...AYAH, hairStyle: "hijab", hair: "#7A5A9E", top: "#E9B76A", bottom: "#6C5A8E", mustache: false, skin: "#E2AC84" };
const PAK: Build = { ...AYAH, top: "#B5654E", bottom: "#46505E", hair: "#5A5A60", mustache: false };

/** Gambar tokoh dengan skala di sekitar titik tanahnya (untuk tokoh latar). */
const Scaled: React.FC<{ at: Pt; s: number; children: React.ReactNode }> = ({ at, s, children }) => (
  <g transform={`translate(${at.x} ${at.y}) scale(${s}) translate(${-at.x} ${-at.y})`}>{children}</g>
);

const BAG_W = 180;
const BAG_H = 100;
/** Tas di atas kepala: pusat tas relatif ke pusat kepala. */
const bagOverHead = (head: Pt): Pt => ({ x: head.x, y: head.y - 80 });

// ------------------------------------------------------------------ cuaca & cahaya
/** 1 = hujan deras .. 0 reda (akhir cerita). */
const rainAmt = (f: number) => key(f, [[0, 0.45], [10, 1], [480, 1], [545, 0.04]]);
/** 0 = mendung hujan, 1 = senja hangat. */
const clear = (f: number) => ramp(f, 478, 552, SINE);

// ================================================================== SHOT 1-2: gerbang sekolah
const GATE_GY = 1420;
const NX = 560;

const naraGate = (frame: number): { p: Pose; bag: Pt; bagAng: number } => {
  const f = stepped(frame, 2);
  const shiver = f > 150 ? Math.sin(f * 2.1) * 1.6 : 0;
  const x = NX + shiver;
  const base: Pose = {
    x,
    y: GATE_GY,
    eyes: "open",
    mouth: "calm",
    hands: [{ x: 0, y: 0 }, { x: 0, y: 0 }],
    feet: [{ x: NX - 24, y: GATE_GY }, { x: NX + 24, y: GATE_GY }],
    shapes: ["fist", "fist"],
    elbow: [{ x: -1, y: 0.25 }, { x: 1, y: 0.25 }],
    f: frame,
  };
  const j0 = joints(NARA, base);
  // tas: dipegang di depan perut -> diangkat ke atas kepala
  const lift = ramp(f, 10, 28, OUT);
  const low = { x: NX, y: GATE_GY - 190 };
  const high = bagOverHead(j0.head);
  const bag = { x: lerp(low.x, high.x, lift), y: lerp(low.y, high.y, lift) - Math.sin(lift * Math.PI) * 20 };
  const lowGrip: [Pt, Pt] = [{ x: bag.x - 40, y: bag.y - BAG_H * 0.42 }, { x: bag.x + 40, y: bag.y - BAG_H * 0.42 }];
  const hiGrip = bagGrips(bag, BAG_W, BAG_H);
  const hands: [Pt, Pt] = [
    { x: lerp(lowGrip[0].x, hiGrip[0].x, lift), y: lerp(lowGrip[0].y, hiGrip[0].y, lift) },
    { x: lerp(lowGrip[1].x, hiGrip[1].x, lift), y: lerp(lowGrip[1].y, hiGrip[1].y, lift) },
  ];
  let eyes: Pose["eyes"] = "open";
  let mouth: Pose["mouth"] = "calm";
  let look: Pt = { x: 0, y: 0 };
  let brow = 0;
  if (f < 6) {
    eyes = "open";
    mouth = "smile";
  } else if (f < 34) {
    eyes = "wide";
    mouth = "o";
    look = { x: 0, y: -5 };
    brow = 4;
  } else if (f < 110) {
    eyes = "open";
    mouth = f < 70 ? "calm" : "smile";
    look = { x: -6, y: 0 };
    brow = 2;
  } else if (f < 150) {
    eyes = "open";
    mouth = "calm";
    look = { x: 6, y: 0 };
    brow = 1;
  } else {
    eyes = "sad";
    mouth = "frown";
    look = { x: 0, y: 3 };
  }
  const tilt = key(f, [[0, 0], [8, -3], [30, -2], [40, 0], [60, -4], [100, -4], [116, 4], [146, 4], [160, 0], [190, 5]]);
  return {
    p: { ...base, hands, eyes, mouth, look, brow, tilt, wet: ramp(f, 6, 200) * 0.7, swing: Math.sin(f * 0.3) * 3, lean: key(f, [[0, 0], [12, -2], [30, 0]]) },
    bag,
    bagAng: lift * -3 + (f > 150 ? 2 : 0),
  };
};

const naraClose = (frame: number): { p: Pose; bag: Pt } => {
  const f = stepped(frame, 2);
  const shiver = f < 262 ? Math.sin(f * 2.1) * 1.4 : 0;
  let eyes: Pose["eyes"] = "sad";
  let mouth: Pose["mouth"] = "frown";
  let look: Pt = { x: 0, y: 3 };
  let brow = 0;
  if (f >= 226 && f < 238) {
    eyes = "open";
    mouth = "calm";
    look = { x: -7, y: 0 };
    brow = 3;
  } else if (f >= 238 && f < 250) {
    eyes = "open";
    mouth = "calm";
    look = { x: 7, y: 0 };
    brow = 3;
  } else if (f >= 250 && f < 266) {
    eyes = "sad";
    mouth = "wobble";
    look = { x: 0, y: 2 };
  } else if (f >= 266) {
    eyes = "determined";
    mouth = "set";
    look = { x: f >= 282 ? 7 : 0, y: 0 };
    brow = -1;
  }
  const tilt = key(f, [[196, 5], [226, 5], [232, -2], [240, 2], [250, 6], [266, 6], [272, -4], [278, 2], [290, 0]]);
  const bob = key(f, [[266, 0], [272, -6], [280, 4], [292, 8]]);
  const lean = key(f, [[276, 0], [296, 7]]);
  const base: Pose = {
    x: NX + shiver,
    y: GATE_GY,
    bob,
    lean,
    tilt,
    eyes,
    mouth,
    look,
    brow,
    hands: [{ x: 0, y: 0 }, { x: 0, y: 0 }],
    feet: [{ x: NX - 24, y: GATE_GY }, { x: NX + 24, y: GATE_GY }],
    shapes: ["fist", "fist"],
    elbow: [{ x: -1, y: 0.25 }, { x: 1, y: 0.25 }],
    wet: 0.75,
    tear: key(f, [[250, 0], [266, 1], [290, 1]]),
    swing: Math.sin(f * 0.3) * 3,
    f: frame,
  };
  const j = joints(NARA, base);
  const bag = bagOverHead(j.head);
  return { p: { ...base, hands: bagGrips(bag, BAG_W, BAG_H) }, bag };
};

/** Orang tua berpayung yang menjemput, dan anaknya berjalan di sampingnya. */
const walker = (b: Build, x: number, gy: number, ph: number, dir: number, moving: number, extra: Partial<Pose>, umbrella?: boolean): Pose => {
  const big = b.headY < -500;
  const st = stepCycle(b, x, gy, ph, dir, (big ? 46 : 30) * moving, (big ? 34 : 24) * moving);
  const hands = hangHands(b, x, gy, st.bob, st.swing * moving, dir);
  if (umbrella) hands[1] = { x: x + 22 * dir, y: gy + b.shoulderY + 80 + st.bob };
  return {
    x,
    y: gy,
    bob: st.bob,
    facing: dir * 0.7,
    eyes: "open",
    mouth: "smile",
    hands,
    feet: st.feet,
    footAng: st.footAng,
    shapes: ["open", umbrella ? "fist" : "open"],
    elbow: umbrella ? [{ x: -0.6, y: 1 }, { x: 1, y: 0.6 }] : undefined,
    ...extra,
  };
};

const GateWorld: React.FC<{ f: number; v: View; withOthers: boolean }> = ({ f, v, withOthers }) => {
  const r = rainAmt(f);
  const girl = f >= 196 ? { ...naraClose(f), bagAng: 2 } : naraGate(f);
  // Ibu menjemput Dimas dari kiri
  const ibuX = key(f, [[16, -260], [74, 150], [96, 150], [176, -420]], SINE);
  const ibuMove = f < 74 ? 1 : f < 96 ? 0 : 1;
  const dimasX = key(f, [[70, 260], [90, 220], [96, 222], [176, -280]], SINE);
  const dimasMove = f >= 70 && f < 90 ? 0.8 : f >= 96 ? 1 : 0;
  // Pak (kakek) menjemput Siti dari kanan
  const pakX = key(f, [[64, 1360], [118, 940], [138, 940], [200, 1500]], SINE);
  const pakMove = f < 118 ? 1 : f < 138 ? 0 : 1;
  const sitiX = key(f, [[112, 850], [128, 880], [138, 880], [200, 1640]], SINE);
  const sitiMove = f >= 112 && f < 128 ? 0.8 : f >= 138 ? 1 : 0;
  const fs = stepped(f, 2);
  const ibuDir = f < 90 ? 1 : -1;
  const pakDir = f < 128 ? -1 : 1;
  const dimas = walker(DIMAS, dimasX, 1392, fs * 0.42, -1, dimasMove, {
    eyes: "happy",
    mouth: "grin",
    wet: 0.4,
    hands: dimasMove > 0 || f > 90 ? hangHands(DIMAS, dimasX, 1392, 0, 0, -1) : [{ x: dimasX - 66, y: 1080 }, { x: dimasX + 40, y: 1220 }],
    shapes: f < 70 ? ["spread", "open"] : ["open", "open"],
  });
  const ibu = walker(IBU, ibuX, 1384, fs * 0.3, ibuDir, ibuMove, { look: { x: ibuDir * 4, y: 2 } }, true);
  const siti = walker(SITI, sitiX, 1396, fs * 0.42, 1, sitiMove, { eyes: "happy", mouth: "grin", wet: 0.4 });
  const pak = walker(PAK, pakX, 1388, fs * 0.3, pakDir, pakMove, { look: { x: pakDir * 4, y: 2 } }, true);
  const umb = (p: Pose, b: Build, dir: number, col: string, dark: string) => {
    const j = joints(b, p);
    return <Umbrella at={j.arms[1].w} ang={-dir * 6} r={200} shaft={300} color={col} dark={dark} f={f} drip={r} />;
  };
  const people = (
    <g>
      {withOthers && pakX < 1400 ? (
        <Scaled at={{ x: pakX, y: 1388 }} s={0.82}>
          <Person b={PAK} p={pak} held={umb(pak, PAK, pakDir, "#5E9A6E", "#447A56")} />
        </Scaled>
      ) : null}
      {withOthers && sitiX < 1400 ? (
        <Scaled at={{ x: sitiX, y: 1396 }} s={0.84}>
          <Person b={SITI} p={siti} />
        </Scaled>
      ) : null}
      {withOthers && ibuX > -400 ? (
        <Scaled at={{ x: ibuX, y: 1384 }} s={0.82}>
          <Person b={IBU} p={ibu} held={umb(ibu, IBU, ibuDir, "#4F86AE", "#2F5E86")} />
        </Scaled>
      ) : null}
      {withOthers && dimasX > -320 ? (
        <Scaled at={{ x: dimasX, y: 1392 }} s={0.84}>
          <Person b={DIMAS} p={dimas} />
        </Scaled>
      ) : null}
      <Person b={NARA} p={girl.p} held={<Bag at={girl.bag} ang={girl.bagAng} w={BAG_W} h={BAG_H} wet={girl.p.wet} />} />
    </g>
  );
  return (
    <g>
      <SkyWash id="g" v={v} top="#46507A" mid="#7A84A6" low="#B8B9C8" y0={250} y1={900} />
      <SkyStreaks x0={v.x0} x1={v.x1} y0={200} y1={700} o={0.3} />
      <Cloud x={260} y={430} w={620} h={90} color="#3E4870" o={0.7} />
      <Cloud x={820} y={360} w={560} h={80} color="#4A5478" o={0.6} />
      {/* gedung sekolah di balik tembok */}
      <Tree x={70} gy={880} r={86} color="#56775E" />
      <Tree x={1010} gy={880} r={80} color="#4E6E5C" />
      <Part k="wa">
        <rect x={150} y={716} width={780} height={190} fill="#E4D8BD" />
      </Part>
      <Part k="wb">
        <path d="M 110 728 L 200 646 L 880 646 L 970 728 Z" fill="#B2614A" />
      </Part>
      <Ink w={1.4} o={0.5} dash="6 10" d={["M 140 704 L 940 704", "M 166 680 L 914 680", "M 190 660 L 890 660"]} />
      <Wash k="wb" o={0.85}>
        {[190, 290, 390, 640, 740, 840].map((x) => (
          <rect key={x} x={x} y={742} width={58} height={60} fill="#5B6A8E" />
        ))}
      </Wash>
      <Ink w={1.4} o={0.7} d={[190, 290, 390, 640, 740, 840].map((x) => `M ${x + 29} 742 l 0 60 M ${x} 772 l 58 0`)} />
      {/* halaman di balik gerbang */}
      <Wash k="wa">
        <rect x={330} y={880} width={480} height={310} fill="#C9C4B6" />
      </Wash>
      <Wall x0={-120} x1={320} y0={900} y1={1186} color="#D9CDB2" />
      <Wall x0={820} x1={1220} y0={900} y1={1186} color="#D9CDB2" />
      {/* daun gerbang besi hijau, terbuka ke dalam */}
      {[
        [340, 440],
        [700, 800],
      ].map(([a, b]) => (
        <g key={a}>
          <Part k="wb" thin>
            <path d={`M ${a} 920 L ${b} 920 L ${b} 1186 L ${a} 1186 Z M ${a + 10} 934 L ${b - 10} 934 L ${b - 10} 1172 L ${a + 10} 1172 Z`} fillRule="evenodd" fill="#3E7A62" />
          </Part>
          <Ink w={4} c="#2F5E4C" d={Array.from({ length: 6 }, (_, i) => `M ${a + 16 + i * ((b - a - 32) / 5)} 934 L ${a + 16 + i * ((b - a - 32) / 5)} 1172`)} />
        </g>
      ))}
      {/* tiang gerbang dan papan nama */}
      {[262, 818].map((x) => (
        <g key={x}>
          <Part k="wb">
            <rect x={x} y={800} width={70} height={392} fill="#EADFC8" />
          </Part>
          <Part k="wb" thin>
            <rect x={x - 10} y={782} width={90} height={24} fill="#B9A98E" />
          </Part>
        </g>
      ))}
      {withOthers ? <Sign c={{ x: 575, y: 800 }} w={500} h={70} text="SD Negeri Melati" size={48} bg="#F4EEDB" ink="#2F5E5A" /> : null}
      {/* trotoar, pinggir jalan, jalan basah */}
      <Wash k="wa">
        <rect x={-200} y={1186} width={1480} height={290} fill="#BDBAB8" />
      </Wash>
      <Ink w={1.3} o={0.35} dash="40 20" d={["M -100 1270 L 1200 1270", "M -100 1370 L 1200 1370"]} />
      <Part k="wb" thin>
        <rect x={-200} y={1466} width={1480} height={26} fill="#8E8C96" />
      </Part>
      <WetRoad x0={-200} x1={1280} y0={1492} y1={2100} color="#646E8E" />
      <Puddle c={{ x: 250, y: 1660 }} rx={180} ry={30} frame={f} rain={r} seed={1} />
      <Puddle c={{ x: 820, y: 1800 }} rx={210} ry={36} frame={f} rain={r} seed={2} />
      <Puddle c={{ x: 860, y: 1330 }} rx={90} ry={14} frame={f} rain={r} seed={3} />
      <Puddle c={{ x: 380, y: 1440 }} rx={80} ry={12} frame={f} rain={r} seed={4} />
      {/* pantulan para tokoh di trotoar basah */}
      <Reflect gy={1418} o={0.4}>
        {people}
      </Reflect>
      {/* pantulan gerbang kuning-hijau di jalan */}
      <Wash k="ws" o={0.3}>
        <rect x={262} y={1500} width={70} height={200} fill="#EADFC8" />
        <rect x={818} y={1500} width={70} height={180} fill="#EADFC8" />
      </Wash>
      {people}
      <GroundSplash x0={-60} x1={1140} y0={1200} y1={1960} frame={f} n={36} amount={r} />
      <Rain v={v} frame={f} amount={r} n={170} />
    </g>
  );
};

// ================================================================== SHOT 3: berlari
const RUN_GY = 1560;
const runX = (f: number) => 160 + (f - 296) * 19;

const naraRun = (frame: number) => {
  const f = stepped(frame, 2);
  const x = runX(f);
  const ph = (f - 296) * 0.46;
  const st = stepCycle(NARA, x, RUN_GY, ph, 1, 76, 60);
  const base: Pose = {
    x,
    y: RUN_GY,
    bob: st.bob - 6,
    lean: 9,
    facing: 0.7,
    tilt: -3,
    eyes: "determined",
    mouth: "set",
    look: { x: 5, y: 0 },
    hands: [{ x: 0, y: 0 }, { x: 0, y: 0 }],
    feet: st.feet,
    footAng: st.footAng,
    shapes: ["fist", "fist"],
    elbow: [{ x: -1, y: 0.25 }, { x: 1, y: 0.25 }],
    knee: [{ x: 1, y: -0.3 }, { x: 1, y: -0.3 }],
    wet: 0.8,
    swing: Math.sin(ph) * 14,
    flutter: Math.sin(ph * 2),
    f: frame,
  };
  const j = joints(NARA, base);
  const bag = add(bagOverHead(j.head), { x: 6, y: 0 });
  return { p: { ...base, hands: bagGrips(bag, BAG_W, BAG_H) }, bag, x };
};

const STREET_HOUSES: [number, string, string, number][] = [
  [-300, "#E8D2B0", "#B2614A", 300],
  [120, "#CFD8C4", "#A6574A", 280],
  [540, "#EBC9A6", "#9C5A48", 320],
  [960, "#D7D0E2", "#B2614A", 290],
  [1380, "#E8D9B8", "#A6574A", 310],
  [1800, "#CBDDD6", "#9C5A48", 300],
  [2220, "#EAD0B8", "#B2614A", 300],
  [2640, "#D9D4C0", "#A6574A", 300],
];

const RunWorld: React.FC<{ f: number; v: View }> = ({ f, v }) => {
  const r = rainAmt(f);
  const g = naraRun(f);
  const houses = (
    <g>
      {STREET_HOUSES.map(([x, wall, roof, h]) => (
        <House key={x} x={x} gy={1330} w={340} h={h} wall={wall} roof={roof} />
      ))}
      {STREET_HOUSES.map(([x]) => (
        <Wall key={`w${x}`} x0={x + 176} x1={x + 244} y0={1180} y1={1330} color="#D3C6AC" />
      ))}
    </g>
  );
  const j = joints(NARA, g.p);
  const inPuddle = (q: Pt) => q.y > RUN_GY - 4 && ((q.x > 760 && q.x < 1100) || (q.x > 1560 && q.x < 1840));
  return (
    <g>
      <SkyWash id="r" v={v} top="#46507A" mid="#7A84A6" low="#B8B9C8" y0={300} y1={1300} />
      <SkyStreaks x0={v.x0} x1={v.x1} y0={300} y1={900} o={0.28} seed={9} />
      <Cloud x={600} y={620} w={900} h={110} color="#3E4870" o={0.6} />
      <Cloud x={1800} y={560} w={900} h={100} color="#4A5478" o={0.6} />
      <Tree x={330} gy={1180} r={90} color="#56775E" />
      <Tree x={1590} gy={1180} r={100} color="#4E6E5C" />
      {houses}
      <Wash k="wa">
        <rect x={-500} y={1330} width={3600} height={60} fill="#B5B2B4" />
      </Wash>
      <WetRoad x0={-500} x1={3100} y0={1388} y1={2200} color="#646E8E" />
      <Reflect gy={1388} o={0.38}>
        {houses}
      </Reflect>
      <Puddle c={{ x: 930, y: RUN_GY + 6 }} rx={190} ry={30} frame={f} rain={r} seed={5} />
      <Puddle c={{ x: 1700, y: RUN_GY + 10 }} rx={160} ry={26} frame={f} rain={r} seed={6} />
      <Puddle c={{ x: 520, y: 1840 }} rx={220} ry={34} frame={f} rain={r} seed={7} />
      <Puddle c={{ x: 1300, y: 1760 }} rx={200} ry={30} frame={f} rain={r} seed={8} />
      <Puddle c={{ x: 2100, y: 1880 }} rx={230} ry={34} frame={f} rain={r} seed={9} />
      <Reflect gy={RUN_GY} o={0.4}>
        <Person b={NARA} p={g.p} held={<Bag at={g.bag} ang={-4} w={BAG_W} h={BAG_H} wet={0.8} />} />
      </Reflect>
      <Person b={NARA} p={g.p} held={<Bag at={g.bag} ang={-4} w={BAG_W} h={BAG_H} wet={0.8} />} />
      {j.legs.map((l, i) => (
        <Spray key={i} at={l.sole} dir={1} frame={f + i * 5} amount={inPuddle(l.sole) ? 1 : 0} seed={i * 4 + 1} />
      ))}
      <GroundSplash x0={v.x0} x1={v.x1} y0={1400} y1={2100} frame={f} n={40} amount={r} />
      <Rain v={v} frame={f} amount={r} n={170} seed={2} />
    </g>
  );
};

// ================================================================== SHOT 4: tikungan, Ayah, pelukan
const C_GY = 1600;
const AX = 820;

const ayahCorner = (frame: number): Pose => {
  const f = stepped(frame, 2);
  const k = ramp(f, 408, 420, SINE); // berlutut cepat
  const hug = ramp(f, 424, 432, OUT);
  const stand: Pose = {
    x: AX,
    y: C_GY,
    facing: -0.5,
    lean: -2,
    eyes: "open",
    mouth: "smile",
    look: { x: -5, y: 1 },
    brow: 2,
    hands: [
      keyPt(f, [[380, AX - 96, C_GY - 300], [388, AX - 150, C_GY - 560], [394, AX - 130, C_GY - 590], [400, AX - 150, C_GY - 560]]),
      { x: AX + 40, y: C_GY - 440 },
    ],
    shapes: [f >= 386 ? "spread" : "open", "fist"],
    elbow: [{ x: -1, y: 0.4 }, { x: 1, y: 0.6 }],
    feet: [{ x: AX - 40, y: C_GY }, { x: AX + 40, y: C_GY }],
    knee: [{ x: -1, y: -0.5 }, { x: 0.2, y: 1 }],
    wet: 0.85,
    f: frame,
  };
  const kneel: Pose = {
    ...stand,
    bob: 150,
    lean: -6,
    tilt: -6,
    look: { x: -4, y: 3 },
    eyes: f >= 420 ? "happy" : "open",
    mouth: f >= 420 ? "grin" : "smile",
    hands: [{ x: AX - 210, y: C_GY - 420 }, { x: AX + 90, y: C_GY - 260 }],
    shapes: ["spread", "fist"],
    feet: [{ x: AX - 76, y: C_GY }, { x: AX + 150, y: C_GY }],
    footAng: [0, 62],
    knee: [{ x: -1, y: -0.5 }, { x: 0.2, y: 1 }],
  };
  const hugP: Pose = {
    ...kneel,
    eyes: "happy",
    mouth: "smile",
    tilt: -10,
    hands: [{ x: 622, y: 1356 }, { x: AX + 90, y: C_GY - 260 }],
    shapes: ["open", "fist"],
    elbow: [{ x: -0.2, y: 1 }, { x: 0.4, y: 1 }],
    hideArm: [true, false],
  };
  const p = hug > 0 ? mixPose(kneel, hugP, hug) : mixPose(stand, kneel, k);
  return { ...p, hideArm: f >= 424 ? [true, false] : [false, false], f: frame };
};

const NARA_HUG_X = 664;
const naraCorner = (frame: number): { p: Pose; bag: Pt; bagAng: number; bagHeld: boolean } => {
  const f = stepped(frame, 2);
  const rx = Math.min(NARA_HUG_X - 70, -140 + (f - 380) * 18);
  const ph = (f - 380) * 0.46;
  const run = stepCycle(NARA, rx, C_GY, ph, 1, 74, 58);
  const runP: Pose = {
    x: rx,
    y: C_GY,
    bob: run.bob - 6,
    lean: 9,
    facing: 0.7,
    eyes: f < 394 ? "determined" : "wide",
    mouth: f < 394 ? "set" : "o",
    brow: f < 394 ? 0 : 5,
    look: { x: 6, y: -1 },
    hands: [{ x: 0, y: 0 }, { x: 0, y: 0 }],
    feet: run.feet,
    footAng: run.footAng,
    shapes: ["fist", "fist"],
    elbow: [{ x: -1, y: 0.25 }, { x: 1, y: 0.25 }],
    knee: [{ x: 1, y: -0.3 }, { x: 1, y: -0.3 }],
    wet: 0.85,
    swing: Math.sin(ph) * 14,
    flutter: Math.sin(ph * 2),
    f: frame,
  };
  const j = joints(NARA, runP);
  const over = add(bagOverHead(j.head), { x: 6, y: 0 });
  // tas dilepas ke tanah, lengan terbuka
  const drop = ramp(f, 404, 414, OUT);
  const ground = { x: 400, y: C_GY - 50 };
  const open: [Pt, Pt] = [
    { x: rx - 70, y: C_GY - 420 },
    { x: rx + 110, y: C_GY - 400 },
  ];
  const hands: [Pt, Pt] = drop <= 0 ? bagGrips(over, BAG_W, BAG_H) : (open.map((o, i) => {
    const g = bagGrips(over, BAG_W, BAG_H)[i];
    return { x: lerp(g.x, o.x, drop), y: lerp(g.y, o.y, drop) };
  }) as [Pt, Pt]);
  const runFinal: Pose = { ...runP, hands, shapes: drop > 0.5 ? ["spread", "spread"] : ["fist", "fist"], eyes: f >= 404 ? "happy" : runP.eyes, mouth: f >= 404 ? "grin" : runP.mouth };
  const bagPos = { x: lerp(over.x, ground.x, drop), y: lerp(over.y, ground.y, drop) - Math.sin(drop * Math.PI) * 30 };
  // pelukan
  const hugT = ramp(f, 418, 428, OUT);
  const ay = joints(AYAH, ayahCorner(430));
  const hugP: Pose = {
    x: NARA_HUG_X,
    y: C_GY,
    facing: 0.7,
    lean: 6,
    tilt: 10,
    eyes: "closed",
    mouth: "smile",
    hands: [{ x: NARA_HUG_X - 40, y: C_GY - 200 }, add(ay.head, { x: 26, y: AYAH.headRy * 0.95 })],
    hideArm: [true, false],
    shapes: ["open", "open"],
    elbow: [{ x: -0.3, y: 1 }, { x: 0.3, y: 1 }],
    feet: [{ x: NARA_HUG_X - 30, y: C_GY }, { x: NARA_HUG_X + 26, y: C_GY - 8 }],
    footAng: [0, 22],
    wet: 0.85,
    tear: 0.6,
    f: frame,
  };
  const p = hugT > 0 ? mixPose(runFinal, hugP, hugT) : runFinal;
  const squeeze = f >= 428 ? Math.sin((f - 428) * 0.35) * 1.5 : 0;
  return { p: { ...p, x: p.x + squeeze, f: frame }, bag: bagPos, bagAng: drop * 10, bagHeld: drop < 1 };
};

const CornerWorld: React.FC<{ f: number; v: View }> = ({ f, v }) => {
  const r = rainAmt(f);
  const ay = ayahCorner(f);
  const ny = naraCorner(f);
  const ja = joints(AYAH, ay);
  const hugging = stepped(f, 2) >= 424;
  const umbAng = key(stepped(f, 2), [[400, 0], [424, -12]]);
  const umbrella = <Umbrella at={ja.arms[1].w} ang={umbAng} r={260} shaft={key(stepped(f, 2), [[400, 330], [424, 400]])} f={f} drip={r} />;
  const scene = (
    <g>
      {!ny.bagHeld ? <Bag at={ny.bag} ang={ny.bagAng} w={BAG_W} h={BAG_H} wet={0.8} /> : null}
      <Person b={AYAH} p={ay} held={umbrella} />
      <Person
        b={NARA}
        p={ny.p}
        held={ny.bagHeld ? <Bag at={ny.bag} ang={ny.bagAng - 4} w={BAG_W} h={BAG_H} wet={0.8} /> : null}
        overBody={hugging ? <PersonArm b={AYAH} j={ja} i={0} p={{ ...ay, shapes: ["open", "fist"] }} /> : null}
      />
    </g>
  );
  return (
    <g>
      <SkyWash id="c" v={v} top="#4A5480" mid="#8088AA" low="#C2BFC8" y0={0} y1={1300} />
      <SkyStreaks x0={v.x0} x1={v.x1} y0={0} y1={800} o={0.26} seed={21} />
      {/* gang menjauh di kiri */}
      <House x={150} gy={1300} w={300} h={230} wall="#D9D0E0" roof="#9C5A48" lit={0.6} />
      <House x={420} gy={1330} w={240} h={200} wall="#E8D9B8" roof="#A6574A" door={false} lit={0.4} />
      <Tree x={-40} gy={1300} r={100} color="#56775E" />
      {/* toko di sudut kanan */}
      <Part k="wa">
        <rect x={860} y={760} width={500} height={700} fill="#D7B48A" />
      </Part>
      <Part k="wb">
        <path d="M 820 980 L 1300 980 L 1300 1050 L 840 1050 Z" fill="#C2564A" />
      </Part>
      <Wash k="wb" o={0.9}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M ${830 + i * 80} 980 l 40 0 l 0 70 l -40 0 Z`} fill="#F1E3C6" />
        ))}
      </Wash>
      <Part k="wb" thin>
        <rect x={900} y={1080} width={380} height={300} fill="#F3C36A" />
      </Part>
      <Wash k="ws" o={0.55} blend="screen">
        <circle cx={1080} cy={1230} r={260} fill="#FFC76E" />
      </Wash>
      <Ink w={2} o={0.7} d={["M 900 1180 L 1280 1180", "M 1000 1080 L 1000 1380", "M 1140 1080 L 1140 1380"]} />
      <Sign c={{ x: 1060, y: 900 }} w={300} h={70} text="Toko Bu Ani" size={46} bg="#F4EEDB" ink="#A2392C" />
      <LampPost x={480} gy={1420} h={640} on={0.85} />
      {/* trotoar & jalan */}
      <Wash k="wa">
        <rect x={-200} y={1330} width={1600} height={300} fill="#B7B4B6" />
      </Wash>
      <Part k="wb" thin>
        <rect x={-200} y={1626} width={1600} height={22} fill="#8E8C96" />
      </Part>
      <WetRoad x0={-200} x1={1400} y0={1648} y1={2200} color="#5F698A" />
      <Puddle c={{ x: 300, y: 1560 }} rx={150} ry={22} frame={f} rain={r} seed={11} tint="#B4BCD2" />
      <Puddle c={{ x: 700, y: 1760 }} rx={250} ry={38} frame={f} rain={r} seed={12} tint="#D8C79A" glow="#FFE9A8" />
      <Puddle c={{ x: 220, y: 1880 }} rx={200} ry={32} frame={f} rain={r} seed={13} />
      {/* pantulan payung kuning & lampu di aspal */}
      <Wash k="ws" o={0.45}>
        <path d="M 560 1660 L 920 1660 L 860 1980 L 620 1980 Z" fill="#F2C23A" />
        <rect x={520} y={1660} width={60} height={240} fill="#FCE6A2" />
      </Wash>
      <Reflect gy={C_GY} o={0.4}>
        {scene}
      </Reflect>
      {scene}
      <GroundSplash x0={v.x0} x1={v.x1} y0={1340} y1={2100} frame={f} n={36} amount={r} />
      <Rain v={v} frame={f} amount={r} n={160} seed={3} />
    </g>
  );
};

// ================================================================== SHOT 5: pulang berdua
const H_GY = 1580;
const homeX = (f: number) => 330 + (f - 474) * 2.4;

const homePoses = (frame: number) => {
  const f = stepped(frame, 2);
  const gx = homeX(f);
  const fx = gx + 168;
  const ph = (f - 474) * 0.3;
  const gs = stepCycle(NARA, gx, H_GY, ph, 1, 30, 22);
  const fs = stepCycle(AYAH, fx, H_GY, ph * 0.72 + 1, 1, 40, 26);
  const hold = { x: gx + 84, y: H_GY - 322 + gs.bob };
  const smileCycle = Math.floor(f / 40) % 2 === 0;
  const nara: Pose = {
    x: gx,
    y: H_GY,
    bob: gs.bob,
    facing: 0.35,
    tilt: -6,
    eyes: smileCycle ? "happy" : "open",
    mouth: "grin",
    look: { x: 5, y: -5 },
    hands: [{ x: gx - 60, y: H_GY - 150 + gs.bob }, hold],
    shapes: ["fist", "fist"],
    elbow: [{ x: -0.6, y: 1 }, { x: 0.3, y: 1 }],
    feet: gs.feet,
    footAng: gs.footAng,
    wet: lerp(0.85, 0.5, clear(f)),
    swing: Math.sin(ph) * 6,
    f: frame,
  };
  const ayah: Pose = {
    x: fx,
    y: H_GY,
    bob: fs.bob,
    facing: 0.22,
    tilt: 7,
    lean: -2,
    eyes: "open",
    mouth: "smile",
    look: { x: -5, y: 5 },
    brow: 2,
    hands: [{ x: hold.x + 2, y: hold.y - 6 }, { x: fx + 34, y: H_GY - 430 + fs.bob }],
    handAng: [100, null],
    shapes: ["fist", "fist"],
    elbow: [{ x: -0.3, y: 1 }, { x: 1, y: 0.6 }],
    feet: fs.feet,
    footAng: fs.footAng,
    wet: 0.85,
    f: frame,
  };
  return { nara, ayah, gx };
};

const HomeWorld: React.FC<{ f: number; v: View }> = ({ f, v }) => {
  const r = rainAmt(f);
  const c = clear(f);
  const { nara, ayah } = homePoses(f);
  const ja = joints(AYAH, ayah);
  const jn = joints(NARA, nara);
  const col = (a: string, b: string) => interpolateColors(c, [0, 1], [a, b]);
  const sunX = v.x1 - 160;
  const pair = (
    <g>
      {/* Nara dulu, lalu Ayah: genggaman tangan Ayah menutup tangan Nara */}
      <Person b={NARA} p={nara} held={<Bag at={{ x: jn.arms[0].w.x - 4, y: jn.arms[0].w.y + 48 }} ang={6} w={120} h={70} wet={0.6} />} />
      <Person b={AYAH} p={ayah} held={<Umbrella at={ja.arms[1].w} ang={-17} r={250} shaft={285} f={f} drip={r} />} />
    </g>
  );
  const houses = (
    <g>
      {[-200, 260, 720, 1180, 1640].map((x, i) => (
        <House
          key={x}
          x={x}
          gy={1330}
          w={360}
          h={280 + (i % 2) * 30}
          wall={col(["#D9D0E0", "#E8D9B8", "#CFD8C4"][i % 3], ["#E9C6B0", "#F0D2A8", "#DCC8B8"][i % 3])}
          roof={col("#9C5A48", "#B4553E")}
          lit={0.3 + c * 0.7}
        />
      ))}
    </g>
  );
  return (
    <g>
      <SkyWash id="h" v={v} top={col("#46507A", "#5E5E9E")} mid={col("#7A84A6", "#E39A7C")} low={col("#B8B9C8", "#F8CE8A")} y0={0} y1={1330} />
      <SkyStreaks x0={v.x0} x1={v.x1} y0={0} y1={700} o={0.28 * (1 - c)} seed={31} />
      {/* matahari senja mekar di kertas basah */}
      <Wash k="ws" o={c}>
        <circle cx={sunX} cy={1060} r={340} fill="#F8B870" opacity={0.7} />
      </Wash>
      <Wash k="wb" o={c * 0.9}>
        <circle cx={sunX} cy={1080} r={64} fill="#FCE3A0" />
      </Wash>
      <Cloud x={v.x0 + 300} y={420} w={700} h={100} color={col("#3E4870", "#C77F8E")} o={0.65} />
      <Cloud x={v.x0 + 800} y={640} w={600} h={80} color={col("#4A5478", "#E6A07C")} o={0.6} />
      <Tree x={490} gy={1180} r={96} color={col("#56775E", "#6E7E52")} />
      {houses}
      <LampPost x={980} gy={1340} h={560} on={0.5 + 0.5 * c} />
      <Wash k="wa">
        <rect x={-400} y={1330} width={2400} height={60} fill={col("#B5B2B4", "#D8C2A8")} />
      </Wash>
      <WetRoad x0={-400} x1={2000} y0={1388} y1={2200} color={col("#646E8E", "#7C6A80")} sheen={col("#E8EEF8", "#FFE2B0")} />
      <Reflect gy={1388} o={0.32}>
        {houses}
      </Reflect>
      {/* jalan memantulkan langit senja */}
      <Wash k="ws" o={0.5 * c}>
        <path d={`M ${sunX - 120} 1400 L ${sunX + 120} 1400 L ${sunX + 60} 2000 L ${sunX - 60} 2000 Z`} fill="#F8C47C" />
      </Wash>
      <Puddle c={{ x: 520, y: 1700 }} rx={230} ry={34} frame={f} rain={r} seed={21} tint={col("#A7B5D2", "#F2C08A")} glow={col("#FFFFFF", "#FFE7B0")} />
      <Puddle c={{ x: 1120, y: 1860 }} rx={260} ry={38} frame={f} rain={r} seed={22} tint={col("#A7B5D2", "#EFA98A")} glow={col("#FFFFFF", "#FFE7B0")} />
      <Puddle c={{ x: 860, y: 1620 }} rx={120} ry={18} frame={f} rain={r} seed={23} tint={col("#A7B5D2", "#F2C08A")} />
      <Reflect gy={H_GY} o={0.42}>
        {pair}
      </Reflect>
      {pair}
      <GroundSplash x0={v.x0} x1={v.x1} y0={1400} y1={2100} frame={f} n={30} amount={r} />
      <Rain v={v} frame={f} amount={r} n={150} seed={4} />
    </g>
  );
};

// ================================================================== kamera, shot, caption
const camGate = (f: number): Cam => {
  const t = ramp(f, 0, 210, SINE);
  return { cx: 540, cy: lerp(1100, 1112, t), z: lerp(1.15, 1.2, t) };
};
const camClose = (f: number): Cam => {
  const t = ramp(f, 196, 300, SINE);
  return { cx: lerp(560, 568, t), cy: lerp(1084, 1076, t), z: lerp(3.0, 3.3, t) };
};
const camRun = (f: number): Cam => ({ cx: runX(stepped(f, 1)) + 100, cy: 1240, z: 1.4 });
const camCorner = (f: number): Cam => {
  const t = ramp(f, 414, 470, SINE);
  return { cx: lerp(620, 680, t), cy: lerp(1090, 1110, t), z: lerp(1.22, 1.45, t) };
};
const camHome = (f: number): Cam => {
  const t = ramp(f, 474, 564, SINE);
  return { cx: homeX(f) + lerp(110, 140, t), cy: lerp(1100, 1090, t), z: lerp(1.3, 1.2, t) };
};

const SHOTS: ShotSpec[] = [
  { id: "s1", from: 0, origin: { x: 540, y: 900 }, ring: "#5C6A98", cam: camGate, render: (f, _c, v) => <GateWorld f={f} v={v} withOthers /> },
  { id: "s2", from: 196, origin: { x: 560, y: 860 }, ring: "#6C5E86", cam: camClose, render: (f, _c, v) => <GateWorld f={f} v={v} withOthers={false} /> },
  { id: "s3", from: 296, origin: { x: 260, y: 1300 }, ring: "#4E6A96", cam: camRun, render: (f, _c, v) => <RunWorld f={f} v={v} /> },
  { id: "s4", from: 380, origin: { x: 820, y: 860 }, ring: "#D9A13A", cam: camCorner, render: (f, _c, v) => <CornerWorld f={f} v={v} /> },
  { id: "s5", from: 474, origin: { x: 900, y: 760 }, ring: "#E39A6A", cam: camHome, render: (f, _c, v) => <HomeWorld f={f} v={v} /> },
];

export const PAYUNG_CAPTIONS: Cap[] = [
  { text: "Bel pulang. Hujan langsung deras.", from: 3, to: 104, top: 300 },
  { text: "Satu per satu temannya dijemput.", from: 110, to: 194, top: 300 },
  { text: "Tinggal Nara sendirian.", from: 206, to: 262, top: 300, swash: "#8FA4D0" },
  { text: "Ya sudah... lari saja!", from: 268, to: 350, top: 300 },
  { text: "Sampai di tikungan...", from: 356, to: 414, top: 300 },
  { text: "...Ayah sudah menunggu.", from: 420, to: 476, top: 300, swash: "#F2C23A" },
  { text: "Payungnya cuma satu. Cukup untuk berdua.", from: 486, to: 99999, top: 300, swash: "#F2A35E" },
];

/** Glasir seluruh halaman: nila hujan, kilat di awal, emas senja di akhir. */
const grade = (f: number) => {
  const c = clear(f);
  const flash = key(f, [[6, 0], [8, 0.4], [11, 0.08], [13, 0.25], [20, 0]], OUT);
  return (
    <g>
      <rect width={1080} height={1920} fill="#3A4470" opacity={0.18 * (1 - c)} style={{ mixBlendMode: "multiply" }} />
      <rect width={1080} height={1920} fill="#F6C987" opacity={0.14 * c} style={{ mixBlendMode: "multiply" }} />
      {flash > 0 ? <rect width={1080} height={1920} fill="#F4F6FF" opacity={flash} /> : null}
    </g>
  );
};

export const PayungKuning: React.FC<{ at?: number; showCaption?: boolean; captions?: Cap[] }> = ({ at, showCaption = true, captions }) => {
  const current = useCurrentFrame();
  const frame = at ?? current;
  return (
    <Reel frame={frame} shots={SHOTS} grade={grade}>
      {showCaption ? <Captions frame={frame} items={captions ?? PAYUNG_CAPTIONS} /> : null}
    </Reel>
  );
};

export { SCX, SCY };
