import React from "react";
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from "remotion";
import { ramp, stepped } from "../../../core/ease";
import { armJoints, holdDir, ik, type ArmPose } from "../kit/body";
import { Juri, Koki, type JuriExpr, type KokiExpr } from "../kit/characters";
import { add, dir, type Pt } from "../kit/geom";
import { Balloon, CaptionBox, Sfx } from "../kit/lettering";
import { Burst, FocusLines, H, Page, PageSlide, Panel, PrintGrain, SpeedLines, W } from "../kit/page";
import { P, SFX_FONT } from "../kit/palette";
import { Briefcase, Flames, Notebook, Pen, Plate, Rosette, Shaker, Spatula, Spoon, Trophy, Wok } from "../kit/props";
import { Counter, DarkBg, KerupukTin, Lamp, Sign, Wall } from "../kit/set";

/**
 * CERITA CONTOH: "Pembeli Paling Rewel" (komedi, plot twist). 20 detik, tanpa suara.
 * Hal 1 (splash): pembeli menggebrak meja. BRAK!
 * Hal 2: komplain terus (asin, telur), koki tetap sabar.
 * Hal 3: pembeli diam-diam mencatat; suapan terakhir; dia membuka tas.
 * Hal 4 (splash): ternyata dia juri lomba masak, koki menang piala.
 */
export const DURATION = 600;

// ---- konstanta tokoh (lokal) ----
const J = { shL: [-104, 36] as Pt, shR: [104, 36] as Pt, L1: 128, L2: 118 };
const K = { shL: [-118, 46] as Pt, shR: [118, 46] as Pt, L1: 122, L2: 112 };
type Place = { x: number; y: number; s: number };

/** Titik panel -> koordinat lokal tokoh. */
const loc = (c: Place, p: Pt): Pt => [(p[0] - c.x) / c.s, (p[1] - c.y) / c.s];
const deg = (v: Pt) => (Math.atan2(v[0], v[1]) * 180) / Math.PI;

const jArm = (side: "L" | "R", target: Pt, extra: Partial<ArmPose> = {}, bend: 1 | -1 = side === "R" ? -1 : 1): ArmPose => {
  const r = ik(side === "L" ? J.shL : J.shR, target, J.L1, J.L2, bend);
  return { a1: r.a1, a2: r.a2, ...extra };
};
const kArm = (side: "L" | "R", target: Pt, extra: Partial<ArmPose> = {}, bend: 1 | -1 = side === "R" ? -1 : 1): ArmPose => {
  const r = ik(side === "L" ? K.shL : K.shR, target, K.L1, K.L2, bend);
  return { a1: r.a1, a2: r.a2, ...extra };
};
/** Pose + benda di tangan yang menunjuk arah dunia phi. */
const withHold = (pose: ArmPose, phi: number, node: React.ReactNode): ArmPose => ({ ...pose, hr: 0, hold: holdDir(pose.a1 + pose.a2, phi, node) });
/** Arah dari kepalan ke titik sasaran (lokal tokoh), untuk sendok ke mulut. */
const aim = (sh: Pt, pose: ArmPose, L1: number, L2: number, target: Pt): number => {
  const { wr, fa } = armJoints(sh, pose.a1, pose.a2, L1, L2);
  const hc = add(wr, dir(fa, 24));
  return deg([target[0] - hc[0], target[1] - hc[1]]);
};
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const blinkAt = (f: number, seed: number) => ((f + seed * 37) % 97 < 4 ? 1 : 0);
const xy = (p: Pt) => ({ x: p[0], y: p[1] });

// ---- tata letak halaman (1080 x 1920, panel bertepi 30) ----
const A = { x: 30, y: 30, w: 1020, h: 1860 };
const B = { x: 30, y: 30, w: 500, h: 880 };
const C = { x: 550, y: 30, w: 500, h: 880 };
const D = { x: 30, y: 936, w: 1020, h: 954 };
const S = { x: 30, y: 30, w: 1020, h: 1860 };

/** Panel-lokal -> halaman. */
const at = (pn: { x: number; y: number }, x: number, y: number): Pt => [pn.x + x, pn.y + y];

// ---- waktu (frame) ----
const T1 = 70; // halaman 2 masuk
const T2 = 252; // halaman 3 masuk
const T3 = 420; // halaman 4 masuk
const SLIDE = 20;

// ================= HALAMAN 1: gebrakan =================

const PanelA: React.FC<{ f: number }> = ({ f }) => {
  const jc = { x: 300, y: 870, s: 1.4 };
  const kc = { x: 800, y: 820, s: 1.2 };
  const down = ramp(f, 0, 4, Easing.in(Easing.quad));
  const toPoint = ramp(f, 30, 38);
  const fist = mix(mix(loc(jc, [420, 580]), loc(jc, [480, 1150]), down), loc(jc, [520, 1060]), toPoint);
  const armR = jArm("R", fist, { hand: toPoint > 0.5 ? "point" : "fist", hr: toPoint > 0.5 ? -15 : 0 });
  const wave = Math.sin(stepped(f, 2) * 0.35) * 18;
  const armL = jArm("L", [-196 + wave * 0.3, -30 + wave], { hand: "open", hr: 30 });
  const talk = f > 8 ? 0.55 + 0.45 * Math.abs(Math.sin(stepped(f, 2) * 0.6)) : 0.4;
  const jump = ramp(f, 4, 9, Easing.out(Easing.back(2))) * (1 - ramp(f, 34, 50));
  const kExpr: KokiExpr = f < 5 ? "senyum" : f < 44 ? "kaget" : "gugup";
  const kArmL = withHold(kArm("L", mix(loc(kc, [680, 1120]), loc(kc, [610, 800]), jump), { hand: "fist" }), -150 - jump * 30, <Spatula />);
  const kArmR = kArm("R", mix([150, 230], [190, -50], jump), { hand: jump > 0.4 ? "open" : "fist", hr: -20 * jump });
  const hop = f >= 4 && f < 16 ? -Math.sin(((f - 4) / 12) * Math.PI) * 60 : 0;
  const juri = { ...jc, expr: "marah" as JuriExpr, talk, lean: 4, armL, armR, look: 0.9 };
  const koki = { ...kc, expr: kExpr, armL: kArmL, armR: kArmR, shrug: jump, sweat: f > 30 ? 1 : 0, frame: f, look: 0.1, blink: blinkAt(f, 1) };
  return (
    <>
      <Wall w={1020} h={1860} />
      <Lamp x={560} y={420} frame={f} />
      <Sign x={560} y={180} w={460} text="WARUNG BANG UDIN" sub="NASI GORENG" />
      <Koki {...koki} part="back" />
      <Juri {...juri} part="back" />
      <Counter x={-20} y={1170} w={1060} h={720} />
      <text x={510} y={1420} textAnchor="middle" fontFamily={SFX_FONT} fontSize={96} fill={P.red} stroke={P.ink} strokeWidth={5} paintOrder="stroke" letterSpacing={6} transform="rotate(-2 510 1420)">
        NASI GORENG
      </text>
      <text x={510} y={1520} textAnchor="middle" fontFamily={SFX_FONT} fontSize={52} fill={P.ink} letterSpacing={5} transform="rotate(-2 510 1520)">
        MIE GORENG / KWETIAU / CAPCAY
      </text>
      <KerupukTin x={940} y={1172} s={1.1} />
      <g transform={`translate(0 ${hop}) rotate(${hop * 0.12} 560 1170)`}>
        <Plate x={570} y={1172} w={300} />
      </g>
      {f >= 4 && f < 18 ? <SpeedLines x={400} y={1040} w={200} h={120} n={9} angle={90} seed="slam" /> : null}
      <Juri {...juri} part="front" />
      <Koki {...koki} part="front" />
    </>
  );
};

const Page1: React.FC<{ f: number }> = ({ f }) => (
  <Page num={1} seed={3} shakes={[4]} cam={[{ f: 0, x: 540, y: 880, s: 1.32 }, { f: 62, x: 540, y: 920, s: 1.12 }]}>
    <Panel {...A} at={0} from="none">
      <PanelA f={f} />
    </Panel>
    <Sfx text="BRAK!" {...xy(at(A, 470, 1090))} size={190} at={4} until={46} rot={-10} />
    <Balloon {...xy(at(A, 330, 430))} w={540} h={210} tail={at(A, 370, 560)} lines={["INI NASI GORENG", "ATAU BUBUR?!"]} fs={54} at={8} kind="shout" seed="a1" />
  </Page>
);

// ================= HALAMAN 2: komplain demi komplain =================

const PanelB: React.FC<{ f: number }> = ({ f }) => {
  const jc = { x: 220, y: 700, s: 1.5 };
  const away = ramp(f, 90, 98, Easing.out(Easing.cubic));
  const mouth: Pt = [50, -64];
  const wr = mix([160, -4], [178, -40], away);
  const pose = jArm("R", wr, { hand: "fist" });
  const phi = aim(J.shR, pose, J.L1, J.L2, mouth) * (1 - away) + 175 * away;
  const armR = withHold(pose, phi, <Spoon full={away > 0.5} />);
  const armL = jArm("L", [-150, 160], { hand: "fist" });
  const expr: JuriExpr = f < 90 ? "kunyah" : "jijik";
  const chew = f < 90 ? Math.abs(Math.sin(stepped(f, 2) * 0.5)) : 0;
  return (
    <>
      <Wall w={500} h={880} tone={0.3} />
      <Juri {...jc} expr={expr} chew={chew} talk={f > 94 ? 0.3 + 0.3 * Math.abs(Math.sin(f * 0.7)) : 0} armL={armL} armR={armR} look={0.7} tilt={f > 90 ? -4 : 0} blink={blinkAt(f, 2)} />
    </>
  );
};

const PanelC: React.FC<{ f: number }> = ({ f }) => {
  const kc = { x: 270, y: 700, s: 1.4 };
  const shakeY = Math.sin(stepped(f, 2) * 1.4) * 12;
  const armL = withHold(kArm("L", [-140, -10 + shakeY], { hand: "fist" }), -125, <Shaker pour={1} frame={f} />);
  const armR = kArm("R", [150, 240], { hand: "fist" });
  const talk = f > 146 && f < 174 ? Math.abs(Math.sin(f * 0.6)) : 0;
  return (
    <>
      <Wall w={500} h={880} tone={0.16} />
      <Lamp x={430} y={560} frame={f} />
      <Koki {...kc} expr="sabar" talk={talk} armL={armL} armR={armR} frame={f} look={0.0} blink={blinkAt(f, 3)} sweat={0.9} />
    </>
  );
};

const PanelD: React.FC<{ f: number }> = ({ f }) => {
  const jc = { x: 230, y: 470, s: 1.1 };
  const kc = { x: 800, y: 470, s: 1.1 };
  const tossP = Math.max(0, Math.sin(stepped(f, 2) * 0.42));
  const jab = Math.sin(stepped(f, 2) * 0.5) * 12;
  const armR = jArm("R", loc(jc, [372 + jab, 640]), { hand: "point", hr: 14 });
  const armL = jArm("L", [-170, 40], { hand: "open", hr: 20 });
  const kArmL = withHold(kArm("L", loc(kc, [735, 660 - tossP * 26]), { hand: "fist" }), -86 - tossP * 10, <g transform="scale(0.5)"><Wok toss={tossP} frame={f} /></g>);
  const kArmR = withHold(kArm("R", [190, -10 + jab], { hand: "fist" }), 160, <Spatula />);
  const juri = { ...jc, expr: "marah" as JuriExpr, talk: 0.6 + 0.4 * Math.abs(Math.sin(f * 0.5)), armL, armR, look: 0.7, lean: 5 };
  const koki = { ...kc, expr: "sabar" as KokiExpr, armL: kArmL, armR: kArmR, frame: f, sweat: 1, look: 0.0, blink: blinkAt(f, 4) };
  return (
    <>
      <Wall w={1020} h={954} tone={0.24} />
      <Koki {...koki} part="back" />
      <Juri {...juri} part="back" />
      <Counter x={-20} y={700} w={1060} h={300} />
      <Flames x={620} y={695} w={150} h={120} frame={f} />
      <Plate x={410} y={702} w={240} eggShape="bad" />
      <Juri {...juri} part="front" />
      <Koki {...koki} part="front" />
    </>
  );
};

const Page2: React.FC<{ f: number }> = ({ f }) => (
  <Page
    num={2}
    seed={5}
    cam={[
      { f: T1, x: 280, y: 505, s: 1.9 },
      { f: 126, x: 280, y: 505, s: 1.9 },
      { f: 142, x: 800, y: 505, s: 1.9 },
      { f: 180, x: 800, y: 505, s: 1.9 },
      { f: 198, x: 540, y: 1063, s: 1.12 },
    ]}
  >
    <Panel {...B} at={T1} from="none">
      <PanelB f={f} />
    </Panel>
    <Panel {...C} at={128} from="right">
      <PanelC f={f} />
    </Panel>
    <Panel {...D} at={182} from="bottom">
      <PanelD f={f} />
    </Panel>
    <Balloon {...xy(at(B, 250, 225))} w={440} h={160} tail={at(B, 330, 335)} lines={["KURANG ASIN!", "KECAPNYA PELIT!"]} fs={42} at={92} seed="b1" />
    <Balloon {...xy(at(C, 250, 235))} w={420} h={150} tail={at(C, 200, 375)} lines={["SIAP, PAK.", "SAYA ULANG, YA."]} fs={42} at={146} seed="c1" />
    <CaptionBox {...xy(at(D, 70, 30))} w={330} lines={["PIRING KETIGA..."]} at={192} fs={36} />
    <Sfx text="SRENG!" {...xy(at(D, 640, 520))} size={92} at={188} rot={8} />
    <Balloon {...xy(at(D, 560, 125))} w={420} h={170} tail={at(D, 360, 250)} lines={["TELURNYA", "KURANG BULAT!"]} fs={46} at={200} kind="shout" seed="d1" />
    <Balloon {...xy(at(D, 900, 120))} w={230} h={110} tail={at(D, 850, 230)} lines={["BAIK, PAK..."]} fs={34} at={226} seed="d2" />
  </Page>
);

// ================= HALAMAN 3: catatan rahasia =================

const PanelE: React.FC<{ f: number }> = ({ f }) => {
  const jc = { x: 350, y: 600, s: 1.2 };
  const kc = { x: 770, y: 600, s: 1.1 };
  const q = stepped(f, 2);
  const scrib: Pt = [Math.sin(q * 1.3) * 10, Math.cos(q * 0.9) * 5];
  const armR = withHold(jArm("R", loc(jc, [470 + scrib[0], 770 + scrib[1]]), { hand: "fist" }), -35, <Pen />);
  const armL = jArm("L", loc(jc, [300, 800]), { hand: "flat", hr: -60 });
  const toss = Math.max(0, Math.sin(q * 0.42));
  const kArmL = withHold(kArm("L", loc(kc, [745, 760 - toss * 24]), { hand: "fist" }), -88, <g transform="scale(0.45)"><Wok toss={toss} frame={f} /></g>);
  const kArmR = withHold(kArm("R", [190, -20 + toss * 20], { hand: "fist" }), 160, <Spatula />);
  const juri = { ...jc, expr: "curiga" as JuriExpr, armL, armR, look: 1, lean: 6, blink: blinkAt(f, 6) };
  const koki = { ...kc, expr: "sabar" as KokiExpr, armL: kArmL, armR: kArmR, frame: f, sweat: 1, blink: blinkAt(f, 5) };
  return (
    <>
      <Wall w={1020} h={1000} tone={0.26} />
      <Lamp x={560} y={300} frame={f} />
      <Koki {...koki} part="back" />
      <Juri {...juri} part="back" />
      <Counter x={-20} y={800} w={1060} h={220} />
      <Flames x={655} y={795} w={130} h={100} frame={f} />
      <g transform="translate(460 800) scale(1 0.55) rotate(-8)">
        <Notebook w={160} lines={["SABAR", "RASA", "SENYUM"]} ticks={0} />
      </g>
      <Plate x={200} y={805} w={220} eaten={0.6} />
      <Juri {...juri} part="front" />
      <Koki {...koki} part="front" />
    </>
  );
};

const PanelF: React.FC<{ f: number }> = ({ f }) => {
  const stop = f >= 350;
  const chew = stop ? 0 : Math.abs(Math.sin(stepped(f, 3) * 0.45));
  return (
    <>
      <DarkBg w={500} h={834} />
      <Juri x={190} y={720} s={2.2} expr={stop ? "datar" : "kunyah"} chew={chew} look={1} armL={{ a1: 10, a2: 0 }} armR={{ a1: -10, a2: 0 }} tilt={stop ? 0 : -3} />
    </>
  );
};

const PanelG: React.FC<{ f: number }> = ({ f }) => {
  const gulp = ramp(f, 384, 390) * (1 - ramp(f, 396, 404));
  const armL = withHold(kArm("L", [-30, 120], { hand: "fist" }), 175, <Spatula />);
  const armR = kArm("R", [60, 150], { hand: "fist" });
  return (
    <>
      <FocusLines w={500} h={834} cx={250} cy={520} inner={230} n={60} />
      <Koki x={250} y={740 + gulp * 8} s={1.6} expr="gugup" armL={armL} armR={armR} frame={f} sweat={1} look={0.9} tilt={gulp * 3} />
    </>
  );
};

const E = { x: 30, y: 30, w: 1020, h: 1000 };
const F = { x: 30, y: 1056, w: 500, h: 834 };
const G = { x: 550, y: 1056, w: 500, h: 834 };

const Page3: React.FC<{ f: number }> = ({ f }) => (
  <Page
    num={3}
    seed={7}
    cam={[
      { f: T2, x: 610, y: 600, s: 1.6 },
      { f: 318, x: 610, y: 600, s: 1.6 },
      { f: 336, x: 280, y: 1415, s: 1.9 },
      { f: 370, x: 280, y: 1415, s: 1.9 },
      { f: 384, x: 800, y: 1415, s: 1.9 },
    ]}
  >
    <Panel {...E} at={T2} from="none">
      <PanelE f={f} />
    </Panel>
    <Panel {...F} at={318} from="left">
      <PanelF f={f} />
    </Panel>
    <Panel {...G} at={370} from="right">
      <PanelG f={f} />
    </Panel>
    <CaptionBox {...xy(at(E, 240, 815))} w={350} lines={["PIRING KETUJUH.", "BANG UDIN MASIH SENYUM."]} at={274} fs={27} />
    <CaptionBox {...xy(at(E, 612, 815))} w={300} lines={["DARI TADI DIA", "MENCATAT APA?"]} at={296} fs={30} rot={1.5} fill={P.white} />
    <Sfx text="KUNYAH..." {...xy(at(F, 250, 120))} size={74} at={326} until={349} rot={-6} fill={P.white} dot={P.blue} />
    <Balloon {...xy(at(F, 280, 130))} w={300} h={140} tail={at(F, 330, 290)} lines={["CUKUP."]} fs={58} at={350} seed="f1" />
    <Sfx text="GLEK!" {...xy(at(G, 170, 200))} size={130} at={386} rot={-12} />
  </Page>
);

// ================= HALAMAN 4: splash, piala =================

const Splash: React.FC<{ f: number }> = ({ f }) => {
  const jc = { x: 290, y: 1000, s: 1.3 };
  const kc = { x: 830, y: 1020, s: 1.3 };
  const lift = ramp(f, T3 + 12, T3 + 30, Easing.out(Easing.back(1.3)));
  const tx = 510, ty = 1330 - lift * 380;
  const armR = jArm("R", loc(jc, [tx - 6, ty - 128]), { hand: "fist", hr: 80 });
  const wave = Math.sin(stepped(f, 2) * 0.3) * 14;
  const armL = jArm("L", mix([-160, 200], [-210, -140 + wave], lift), { hand: "open", hr: 40 });
  const happy = ramp(f, 516, 522);
  const kExpr: KokiExpr = happy > 0.5 ? "haru" : lift > 0.5 ? "syok" : "kaget";
  const touch = loc(kc, [672, ty - 250]);
  const kArmL = kArm("L", mix([-150, -110], touch, happy), { hand: "open", hr: -20 });
  const pump = Math.sin(stepped(f, 2) * 0.5) * 16 * happy;
  const kArmR = kArm("R", mix([170, -110], [200, -190 + pump], happy), { hand: happy > 0.5 ? "fist" : "open", hr: 10 });
  const glow = ramp(f, T3 + 12, T3 + 20);
  const juri = { ...jc, expr: (lift > 0.6 ? "senyum" : "datar") as JuriExpr, armL, armR, look: 1, tilt: -4 * lift };
  return (
    <>
      <Burst w={1020} h={1860} cx={tx} cy={780} spin={f * 0.15} />
      {glow > 0 ? (
        <g opacity={glow}>
          <FocusLines w={1020} h={1860} cx={tx} cy={1300} inner={60} n={40} color={P.white} seed="glow" />
        </g>
      ) : null}
      <g transform={`translate(${tx} ${ty}) scale(1.05)`}>
        <Trophy shine={lift > 0.9 ? Math.abs(Math.sin(f * 0.2)) : 0} />
      </g>
      <Koki {...kc} expr={kExpr} armL={kArmL} armR={kArmR} frame={f} sweat={happy > 0.5 ? 0 : 1} shrug={1 - happy} look={0.2} />
      <Juri {...juri} part="back" />
      <Counter x={-20} y={1300} w={1060} h={600} />
      <Plate x={220} y={1306} w={220} eaten={1} />
      {lift < 0.35 ? <Juri {...juri} part="front" /> : null}
      <g transform={`translate(${tx} 1306)`}>
        <Briefcase open={1} />
      </g>
      {lift >= 0.35 ? <Juri {...juri} part="front" /> : null}
      {happy > 0 ? (
        <g transform={`translate(${kc.x - 50} ${kc.y + 200}) rotate(-10) scale(${0.6 + 0.4 * happy})`}>
          <Rosette r={52} />
        </g>
      ) : null}
    </>
  );
};

const Inset: React.FC<{ f: number }> = ({ f }) => {
  const ticks = f < 528 ? 0 : f < 534 ? 1 : f < 540 ? 2 : 3;
  return (
    <>
      <rect width={380} height={360} fill={P.white} />
      <g transform="translate(190 180) rotate(-4)">
        <Notebook w={220} lines={["SABAR", "RASA", "SENYUM", "LULUS!"]} ticks={ticks} />
      </g>
    </>
  );
};

const Page4: React.FC<{ f: number }> = ({ f }) => (
  <Page
    num={4}
    seed={11}
    shakes={[T3 + 14]}
    cam={[
      { f: T3, x: 540, y: 900, s: 1.2 },
      { f: 512, x: 540, y: 900, s: 1.2 },
      { f: 530, x: 540, y: 1000, s: 1.06 },
    ]}
  >
    <Panel {...S} at={T3} from="none">
      <Splash f={f} />
    </Panel>
    <Sfx text="SRAAK!" {...xy(at(S, 640, 1180))} size={120} at={T3 + 14} until={T3 + 40} rot={8} />
    <Sfx text="JUARA!" {...xy(at(S, 520, 300))} size={140} at={T3 + 30} rot={-6} />
    <Balloon {...xy(at(S, 290, 500))} w={520} h={230} tail={at(S, 330, 670)} lines={["SELAMAT! SAYA JURI", "LOMBA MASAK", "SE-KOTA."]} fs={44} at={T3 + 40} seed="s1" />
    <Balloon {...xy(at(S, 790, 470))} w={420} h={230} tail={at(S, 770, 710)} lines={["HAH?! JADI SEMUA", "KOMPLAIN TADI...", "UJIAN?!"]} fs={42} at={T3 + 68} kind="shout" seed="s2" />
    <Panel x={650} y={1410} w={380} h={360} at={520} from="right" border={8}>
      <Inset f={f} />
    </Panel>
    <CaptionBox {...xy(at(S, 30, 1350))} w={580} lines={["PEMBELI PALING REWEL,", "TERNYATA JURI PALING JUJUR."]} at={540} fs={34} rot={-2} />
  </Page>
);

// ================= FILM =================

export const JuriWarung: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: P.paper }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {f < T1 + SLIDE ? <Page1 f={f} /> : null}
        <PageSlide at={T1} dur={SLIDE}>{f < T2 + SLIDE ? <Page2 f={f} /> : null}</PageSlide>
        <PageSlide at={T2} dur={SLIDE}>{f < T3 + SLIDE ? <Page3 f={f} /> : null}</PageSlide>
        <PageSlide at={T3} dur={SLIDE}>
          <Page4 f={f} />
        </PageSlide>
        <PrintGrain />
      </svg>
    </AbsoluteFill>
  );
};

/** Sampul 4:5: momen piala diserahkan (frame 560 dibekukan). */
export const JuriWarungCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: P.paper }}>
    <Sequence from={-560} layout="none">
      <svg width={1080} height={1350} viewBox="0 225 1080 1350">
        <Page cam={[{ f: 0, x: 540, y: 880, s: 1.0 }]} seed={11}>
          <Panel {...S} at={0} from="none">
            <Splash f={560} />
          </Panel>
          <Sfx text="JUARA!" {...xy(at(S, 520, 330))} size={150} at={0} rot={-6} />
          <Balloon {...xy(at(S, 290, 520))} w={520} h={200} tail={at(S, 330, 670)} lines={["SELAMAT! SAYA", "JURI LOMBA MASAK!"]} fs={46} at={0} seed="s1" />
          <Balloon {...xy(at(S, 790, 500))} w={400} h={180} tail={at(S, 770, 710)} lines={["HAH?!", "JADI ITU UJIAN?!"]} fs={44} at={0} kind="shout" seed="s2" />
        </Page>
      </svg>
    </Sequence>
  </AbsoluteFill>
);
