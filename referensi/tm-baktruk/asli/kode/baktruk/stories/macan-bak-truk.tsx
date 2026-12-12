/**
 * CERITA CONTOH: "Macan di Bak Truk" (komedi jalanan, 30,7 detik, 920 frame). Cerita final yang sudah disetujui.
 * Macet. Macan lukisan di bak truk hidup dan memarahi mobil di belakangnya (= kamera, mobil kita).
 * Hook f0: tamparan ke bingkai + "WOY! Jangan nempel-nempel!". Rehook: bemper "ciuman", motor nyelip,
 * huruf slogan berganti sendiri, klakson, macan mengambil TOA dari lukisan, "MACEEET, BOOOS!".
 * Twist: macet terurai, truk pergi, macan yang sudah keluar dari lukisan ketinggalan di jalan,
 * lalu numpang jadi lukisan di kap mobil kita.
 *
 * POLA YANG BISA DITIRU:
 * - CAPS = daftar papan caption per potongan VO (frame a..b). TALK = jendela mulut bicara (sama dengan VO).
 * - tigerPose(f) = satu fungsi pose per frame, dibagi per beat dengan if (f < ...).
 * - Kamera = satu <g transform> (translate + scale + getar) di atas seluruh adegan; kap mobil di ruang layar.
 * - Tokoh "keluar dari lukisan": di dalam bingkai di-clip (frameClip), lalu digambar ulang tanpa clip di adegan lebar.
 * - Ganti adegan tanpa potong keras: PaintSplat (cipratan cat) menutup layar, isi berganti di baliknya.
 * Suara (VO + musik) dibuat terpisah dan digabung sesudah render; komponen ini hanya gambar.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { boardStyle, CornerTag, SignCaption, StripeRule, type Cap } from "../kit/caption";
import { basePose, Tiger, type Pose } from "../kit/characters";
import { Border } from "../kit/frame";
import { Letter, ScriptLine, ScriptWipe, SwapLetter } from "../kit/lettering";
import { between, persp, talk } from "../kit/motion";
import { Defs, Heart, PaintSplat, Sparkle } from "../kit/paint";
import { C } from "../kit/palette";
import { ToaSide } from "../kit/props";
import { FishPanel, Landscape, Road } from "../kit/scenes";
import { Bonnet, BonnetBig, Motor, MotorBox, Truck } from "../kit/vehicles";

export const CERITA_FRAMES = 920;

/* ------------------------------------------------------------------ caption (papan tulisan) */

const CAPS: Cap[] = [
  { a: 0, b: 17, t: "WOY!" },
  { a: 17, b: 63, t: "JANGAN NEMPEL-NEMPEL!" },
  { a: 64, b: 92, t: "BEMPER LU UDAH NYIUM" },
  { a: 92, b: 137, t: "BEMPER GUE, BOS!" },
  { a: 148, b: 188, t: "PERMISI, BOS!", k: "alt", who: "PEMOTOR" },
  { a: 188, b: 224, t: "EH, EH, EH!" },
  { a: 224, b: 247, t: "ITU CELAH," },
  { a: 247, b: 291, t: "BUKAN JALAN TIKUS!" },
  { a: 292, b: 312, t: "HEHEHE." },
  { a: 312, b: 328, t: "UDAH." },
  { a: 328, b: 374, t: "GUE GANTI AJA TULISANNYA." },
  { a: 400, b: 427, t: "TIIIN!", k: "sfx" },
  { a: 428, b: 453, t: "KLAKSON?" },
  { a: 453, b: 507, t: "OH... MAU ADU KLAKSON?" },
  { a: 515, b: 582, t: "MACEEET, BOOOS!", k: "shout" },
  { a: 650, b: 667, t: "LAH?" },
  { a: 667, b: 720, t: "BOS! TUNGGUIN!" },
  { a: 737, b: 762, t: "BOS..." },
  { a: 762, b: 810, t: "BOLEH NEBENG, YA?" },
];

/* ------------------------------------------------------------------ pose macan per frame */

const TALK: [number, number][] = [[4, 52], [66, 121], [190, 281], [313, 367], [431, 497], [519, 574], [653, 698], [739, 795]];

const motorX = (f: number) => interpolate(f, [138, 168, 230, 262, 284], [-480, 180, 640, 1000, 1700], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });

function tigerPose(f: number): Pose {
  const open = talk(f, TALK);
  const blink = f % 97 > 92 && f < 720;
  const base: Pose = { ...basePose(f), blink, open, brow: 0.6 };
  // HOOK: tamparan ke bingkai kanan
  if (f < 18) {
    const hit = ramp(f, 0, 3);
    return { ...base, brow: 1, open: Math.max(open, 0.7), R: { x: 330 + 95 * hit, y: -10, k: "flat", r: 90 }, look: [6, 0] };
  }
  if (f < 64) {
    // telunjuk goyang ke kamera
    return { ...base, brow: 1, R: { x: 250, y: 20 + 10 * Math.sin(f * 0.6), k: "point", r: -90 + 18 * Math.sin(f * 0.9) }, L: { x: -190, y: 300, k: "fist" } };
  }
  if (f < 140) {
    // tunjuk ke bemper, lalu jijik saat "ciuman"
    const disgust = between(f, 90, 128);
    return { ...base, brow: disgust ? -0.6 : 1, eye: disgust ? 0.85 : 1, tongue: disgust && open < 0.05, open: disgust ? 0 : open, look: [0, 12], R: { x: 230, y: 250, k: "point", r: 70 }, L: { x: -200, y: disgust ? 120 : 300, k: disgust ? "open" : "fist" } };
  }
  if (f < 290) {
    // motor nyelip: mata mengikuti motor
    const mx = motorX(f);
    const lx = Math.max(-14, Math.min(14, (mx - 540) / 30));
    const shock = between(f, 186, 222);
    return { ...base, eye: shock ? 1.22 : 1, brow: f > 222 ? 1 : 0.2, look: [lx, 10], R: { x: 260, y: 200, k: "point", r: Math.max(-20, Math.min(70, (mx - 700) / 8)) }, L: { x: -200, y: shock ? 40 : 310, k: shock ? "open" : "fist" } };
  }
  if (f < 312) {
    // ketawa licik
    return { ...base, blink: true, smile: 1, open: 0.3 + 0.3 * Math.abs(Math.sin(f * 0.8)), brow: -0.2, L: { x: -150, y: 300, k: "fist" }, R: { x: 160, y: 300, k: "fist" } };
  }
  if (f < 400) {
    // jentik jari -> huruf terbang; lalu melipat tangan bangga
    const up = ramp(f, 326, 336, Easing.out(Easing.back(1.6)));
    if (f < 372) return { ...base, smile: 0.7, brow: 0.3, look: [4, -10], R: { x: 175 + 70 * up, y: 330 - 400 * up, k: f >= 340 && f < 346 ? "fist" : "open" }, L: { x: -190, y: 310, k: "fist" } };
    return { ...base, smile: 1, brow: -0.2, wink: between(f, 380, 394), L: { x: 95, y: 270, k: "fist" }, R: { x: -95, y: 255, k: "fist" } };
  }
  if (f < 496) {
    // klakson -> kacamata turun -> ambil TOA dari lukisan
    const shock = between(f, 400, 420);
    const lift = 1 - ramp(f, 452, 462, Easing.out(Easing.back(1.4)));
    const reach = ramp(f, 458, 478);
    const back = ramp(f, 482, 494);
    const hx = interpolate(reach - back, [0, 1], [-175, -250]);
    const hy = interpolate(reach - back, [0, 1], [330, 150]);
    return {
      ...base, eye: shock ? 1.25 : 1, brow: shock ? -0.3 : 1, lift, look: shock ? [0, 14] : [0, 4],
      L: { x: back > 0 ? interpolate(back, [0, 1], [-250, -60]) : hx, y: back > 0 ? interpolate(back, [0, 1], [150, 220]) : hy, k: "fist" },
      R: { x: 180, y: 320, k: "fist" }, toa: f >= 478 ? "side" : null,
    };
  }
  if (f < 578) {
    // keluar dari lukisan, teriak lewat TOA
    return { ...base, lift: 0, brow: 1, L: { x: 0, y: 252, k: "fist" }, R: { x: 250, y: -40 + 10 * Math.sin(f * 0.7), k: "fist" }, toa: f >= 500 ? "front" : "side", open: f >= 500 ? 0 : open };
  }
  if (f < 620) {
    // puas, lalu kaget truknya jalan
    const eh = f >= 606;
    return { ...base, lift: 0, smile: eh ? 0 : 0.9, brow: eh ? -0.8 : 0.2, eye: eh ? 1.25 : 1, look: eh ? [0, -10] : [0, 0], L: { x: -175, y: 320, k: "fist" }, R: { x: 220, y: 60, k: "thumb" }, toa: "side" };
  }
  if (f < 668) {
    // jatuh terduduk di aspal
    const dizzy = f < 650;
    return { ...base, lift: 0, legs: "sit", brow: -0.8, eye: dizzy ? 0.9 : 1.2, look: dizzy ? [Math.sin(f * 0.6) * 10, Math.cos(f * 0.6) * 8] : [0, -14], open: Math.max(open, dizzy ? 0 : 0), L: { x: -230, y: 420, k: "open" }, R: { x: 230, y: 420, k: "open" } };
  }
  if (f < 725) {
    // bangun, mengejar
    const running = f >= 680 && f < 716;
    return { ...base, lift: 0, legs: running ? "run" : "stand", run: f * 0.75, brow: -0.8, eye: 1.15, look: [0, -12], L: { x: -200, y: running ? 260 + 60 * Math.sin(f * 0.75) : 330, k: "fist" }, R: { x: 210, y: -120 + 30 * Math.sin(f * 0.5), k: "open" } };
  }
  // di kap mobil kita: malu-malu minta nebeng
  if (f < 760) return { ...base, lift: 0, brow: -0.9, eye: 1.12, smile: 0.4, open, look: [0, 4], L: { x: -200, y: -170, k: "open" }, R: { x: 200, y: 300, k: "fist" } };
  return { ...base, lift: 0, brow: -1, eye: 1.28, smile: 0.5, open, look: [0, 6], L: { x: -40, y: 300, k: "fist" }, R: { x: 40, y: 300, k: "fist" } };
}

/* ------------------------------------------------------------------ main */

export const BakTrukCerita: React.FC = () => {
  const f = useCurrentFrame();
  const pose = tigerPose(f);

  /* ---- slogan & tulisan truk kita */
  const ourSlogan =
    f < 600 ? (
      <SwapLetter from="SABAR, BOS!" to="MUNDUR, BOS!" t0={341} f={f} x={540} y={655} size={118} fill={C.yellow} outline={C.red2} wob={Math.sin(f / 7) * 2} />
    ) : (
      <SwapLetter from="MUNDUR, BOS!" to="DADAH, BOS!" t0={628} f={f} x={540} y={655} size={118} fill={C.yellow} outline={C.red2} wob={Math.sin(f / 7) * 2} />
    );
  const ourScript = <ScriptWipe from="jalan bareng, rejeki bareng" to="jalan bareng, bensin sendiri-sendiri" t0={372} t1={398} f={f} id="o" y={1490} size={58} sizeTo={48} />;

  /* ---- macan di dalam lukisan (f < 496) */
  const tigerInFrame = f < 496;
  const tilt = Math.sin(f / 23) * 2.5;
  const bob = Math.sin(f / 9) * 4;
  const slapJolt = f < 14 ? Math.sin(f * 2.4) * 10 * (1 - ramp(f, 3, 14)) : 0;
  const toaPainted = f < 478;
  const inner = (
    <g>
      {toaPainted ? (
        <g transform="translate(300 1215) rotate(-12)" filter="url(#brush)">
          <ToaSide />
          {f > 440 ? <Sparkle x={70} y={-90} s={0.6 + 0.2 * Math.sin(f * 0.8)} /> : null}
        </g>
      ) : null}
      {tigerInFrame ? (
        <g>
          <clipPath id="frameClip"><rect x={-600} y={0} width={2400} height={1400} /></clipPath>
          <g clipPath="url(#frameClip)">
            <g transform={`translate(540 1040) rotate(${tilt}) translate(0 ${bob})`}>
              <Tiger f={f} p={pose} id="in" />
            </g>
          </g>
        </g>
      ) : null}
      {/* percikan saat ditampar */}
      {f < 12 ? <Sparkle x={980} y={1030} s={0.8 + ramp(f, 2, 10) * 0.8} /> : null}
      {/* percikan jentik jari */}
      {between(f, 338, 352) ? <Sparkle x={760} y={690} s={0.5 + ramp(f, 338, 346)} /> : null}
    </g>
  );

  /* ---- truk & kendaraan */
  const zOur = interpolate(f, [618, 628, 650, 690, 760, 920], [0, 0.07, 0.45, 2.2, 8, 14], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const zLeft = interpolate(f, [612, 640, 700], [0.6, 1.0, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const zMotor = interpolate(f, [610, 660], [0.45, 7], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const lurch = between(f, 618, 626) ? Math.sin((f - 618) * 1.5) * 8 : 0;

  const leftTruck = (
    <g transform={persp(zLeft, -1050)}>
      <Truck
        f={f + 40}
        cab={C.green}
        plate="TM 77 KJ"
        panel={<FishPanel f={f} squint={ramp(f, 584, 592)} />}
        slogan={<SwapLetter from="SANTAI, BOS!" to="BERISIK!" t0={582} f={f} x={540} y={655} size={118} fill={C.cream} outline={C.blue} />}
        script={<ScriptLine t="rejeki ikan, rejeki kita" y={1490} fill={C.yellow} shadow={C.blue} />}
      />
    </g>
  );
  const ourTruck = (
    <g transform={`${persp(zOur, 0)} translate(0 ${lurch + slapJolt})`}>
      <Truck f={f} panel={<Landscape f={f} id="our" x={120} y={700} w={840} h={700} />} inner={inner} slogan={ourSlogan} script={ourScript} />
    </g>
  );

  /* motor nyelip (close) */
  const mx = motorX(f);
  const motorTalk = talk(f, [[152, 182]]);
  const motorClose =
    f >= 138 && f < 286 ? (
      <g transform={`translate(${mx} ${1800 + Math.sin(f * 1.3) * 4}) rotate(${between(f, 168, 230) ? Math.sin(f * 0.9) * 2.5 : 0}) scale(1.08)`}>
        <Motor f={f} talkOpen={motorTalk} lookBack={between(f, 150, 240) ? 1 : 0} box={<MotorBox from={["PERMISI,", "BOS!"]} to={["MAAF,", "BOS!"]} t0={250} f={f} />} />
      </g>
    ) : null;
  const motorFar =
    f >= 560 && f < 680 ? (
      <g transform={persp(zMotor, 760)}>
        <g transform="translate(540 1830) scale(1.1)">
          <Motor f={f} talkOpen={0} lookBack={1} box={<MotorBox from={["MAAF,", "BOS!"]} to={["MAAF,", "BOS!"]} t0={9999} f={f} />} />
        </g>
      </g>
    ) : null;

  /* ---- macan di luar lukisan (f >= 496, adegan lebar) */
  let tigerOut: React.ReactNode = null;
  if (f >= 496 && f < 725) {
    const sc = 0.9;
    let x = 540;
    let headY = 1545 - 715 * sc;
    let rot = 0;
    let zt = 0;
    let s = sc;
    if (f < 512) {
      const h = ramp(f, 496, 512, Easing.out(Easing.quad));
      headY = interpolate(h, [0, 0.5, 1], [1040, 880, 1545 - 715 * sc]);
      s = interpolate(h, [0, 1], [1, sc]);
    } else if (f >= 618 && f < 668) {
      const fall = ramp(f, 620, 642, Easing.in(Easing.quad));
      headY = interpolate(fall, [0, 1], [1545 - 715 * sc, 1835 - 500 * sc]);
      rot = f < 642 ? -25 * Math.sin(fall * Math.PI) : 0;
      if (f >= 642) headY = 1835 - 500 * sc;
    } else if (f >= 668) {
      const up = ramp(f, 668, 680, Easing.out(Easing.back(1.5)));
      headY = interpolate(up, [0, 1], [1835 - 500 * sc, 1835 - 715 * sc]);
      zt = interpolate(f, [680, 716], [0, 0.38], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      headY += f >= 680 && f < 716 ? -Math.abs(Math.sin(f * 0.75)) * 26 : 0;
    }
    if (f >= 512 && f < 618 && between(f, 519, 575)) x += Math.sin(f * 2.7) * 6;
    tigerOut = (
      <g transform={persp(zt, 0)}>
        <ellipse cx={540} cy={f >= 618 ? 1840 : 1548} rx={170} ry={26} fill="#000" opacity={0.28} />
        <g transform={`translate(${x} ${headY}) rotate(${rot}) scale(${s})`}>
          <Tiger f={f} p={pose} id="out" />
        </g>
      </g>
    );
  }
  /* TOA yang jatuh di aspal */
  const toaRoad =
    f >= 620 && f < 725 ? (
      <g transform={`translate(${interpolate(ramp(f, 620, 645), [0, 1], [400, 860])} ${f < 645 ? interpolate(ramp(f, 620, 645), [0, 0.5, 1], [1300, 1150, 1810]) : 1810}) rotate(${f < 645 ? f * 25 : 160}) scale(0.9)`} filter="url(#brush)">
        <ToaSide />
      </g>
    ) : null;
  /* gelombang suara TOA */
  const rings =
    between(f, 519, 580) ? (
      <g>
        {[0, 1, 2].map((k) => {
          const t = ((f - 519 + k * 7) % 21) / 21;
          return <circle key={k} cx={540} cy={1545 - 715 * 0.9 + 112 * 0.9} r={120 + t * 520} fill="none" stroke={k % 2 ? C.yellow : C.cream} strokeWidth={22 * (1 - t)} opacity={1 - t} />;
        })}
      </g>
    ) : null;
  /* debu saat truk pergi */
  const dust =
    between(f, 618, 670) ? (
      <g>
        {[-1, 1].map((s) =>
          [0, 1, 2].map((k) => {
            const t = ramp(f, 618 + k * 4, 650 + k * 4);
            return <circle key={`${s}${k}`} cx={540 + s * (380 + t * 160 + k * 40)} cy={1820 - t * 60 - k * 20} r={40 + t * 70} fill="#E8D9B8" stroke={C.ink} strokeWidth={6} opacity={(1 - t) * 0.9} />;
          }),
        )}
      </g>
    ) : null;

  /* hati saat bemper "ciuman" */
  const hearts =
    between(f, 88, 132) ? (
      <g>
        {[0, 1, 2].map((k) => {
          const t = ramp(f, 88 + k * 5, 120 + k * 5);
          return <Heart key={k} x={440 + k * 100} y={1560 - t * 160} s={0.7 + t * 0.7} />;
        })}
      </g>
    ) : null;

  /* ---- kamera */
  const pull = ramp(f, 580, 612, Easing.inOut(Easing.cubic));
  let s = interpolate(pull, [0, 1], [1, 0.6]);
  const cy = interpolate(pull, [0, 1], [1020, 1300]);
  s *= f < 10 ? 1.07 - 0.07 * ramp(f, 0, 10) : 1;
  s *= between(f, 400, 412) ? 1 + 0.02 * Math.sin((f - 400) * 1.6) : 1;
  const shakeAmt = (f < 14 ? 12 * (1 - ramp(f, 2, 14)) : 0) + (between(f, 519, 576) ? 9 : 0) + (between(f, 618, 630) ? 8 : 0);
  const shx = Math.sin(f * 3.3) * shakeAmt;
  const shy = Math.cos(f * 2.7) * shakeAmt * 0.6;
  const bonY = (f >= 88 ? -16 * ramp(f, 88, 94, Easing.out(Easing.back(3))) : 0) + pull * 520;
  const honk = between(f, 400, 424) ? Math.sin(f * 4) * 5 : between(f, 845, 862) ? Math.sin(f * 4) * 4 : 0;

  /* ---- adegan F: di kap mobil kita */
  const sceneF = f >= 725;

  return (
    <AbsoluteFill style={{ background: "#2B2A63" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Defs />
        {!sceneF ? (
          <>
            <g transform={`translate(${540 + shx} ${960 + shy}) scale(${s}) translate(-540 ${-cy})`}>
              <Road />
              {leftTruck}
              {motorFar}
              {ourTruck}
              {dust}
              {toaRoad}
              {tigerOut}
              {rings}
              {hearts}
              {motorClose}
            </g>
            <Bonnet y={bonY} shake={honk} />
          </>
        ) : (
          <SceneF f={f} pose={pose} honk={honk} />
        )}
      </svg>
      <SignCaption f={f} caps={CAPS} />
      <CornerTag text="TypeMotion" />
      {f >= 860 ? <Outro f={f} /> : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ adegan F + penutup */

const SceneF: React.FC<{ f: number; pose: Pose; honk: number }> = ({ f, pose, honk }) => {
  const splat = ramp(f, 798, 812, Easing.out(Easing.cubic));
  const unsplat = ramp(f, 814, 826, Easing.in(Easing.cubic));
  const blob = splat * (1 - unsplat);
  const portrait = f >= 813;
  const zFar = interpolate(f, [725, 920], [9, 16]);
  const enter = ramp(f, 725, 734, Easing.out(Easing.back(1.8)));
  const thumb = ramp(f, 826, 840, Easing.out(Easing.back(1.8)));
  const portraitPose: Pose = {
    ...pose, lift: 1, brow: 0.2, eye: 1, smile: 1, open: 0, wink: between(f, 836, 852), blink: false, look: [0, 0],
    L: { x: -175, y: 330, k: "fist" }, R: { x: 205, y: interpolate(thumb, [0, 1], [380, 130]), k: "thumb" },
  };
  return (
    <g>
      <g transform="translate(0 250)">
        <Road />
        <g transform={persp(zFar, 0)}>
          <Truck f={f} panel={<Landscape f={f} id="far" x={120} y={700} w={840} h={700} />} slogan={<Letter t="DADAH, BOS!" x={540} y={655} size={118} fill={C.yellow} outline={C.red2} />} script={null} />
        </g>
      </g>
      <BonnetBig shake={honk} />
      {!portrait ? (
        <g>
          <ellipse cx={540} cy={1402} rx={190} ry={30} fill="#000" opacity={0.3} />
          <g transform={`translate(540 ${1400 - 715 * 0.8 + (1 - enter) * 60 + Math.sin(f / 6) * 4}) scale(${0.8})`}>
            <Tiger f={f} p={pose} id="f" />
          </g>
        </g>
      ) : (
        <g>
          <Landscape f={f} id="hood" x={170} y={1120} w={740} h={330} />
          <Border x={170} y={1120} w={740} h={330} />
          <clipPath id="hoodTiger"><rect x={-2000} y={0} width={5000} height={1450} /></clipPath>
          <g clipPath="url(#hoodTiger)">
            <g transform={`translate(540 ${1300 + Math.sin(f / 9) * 3}) rotate(${Math.sin(f / 23) * 2}) scale(0.58)`}>
              <Tiger f={f} p={portraitPose} id="p" />
            </g>
          </g>
          <SwapLetter from="" to="NEBENG, BOS!" t0={818} f={f} x={540} y={1075} size={92} fill={C.yellow} outline={C.red2} />
          {between(f, 836, 852) ? <Sparkle x={660} y={1230} s={0.8} /> : null}
        </g>
      )}
      <PaintSplat x={540} y={1150} amount={blob} />
    </g>
  );
};

const Outro: React.FC<{ f: number }> = ({ f }) => {
  const a = ramp(f, 860, 868);
  const pop = interpolate(f - 860, [0, 8], [0.8, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  return (
    <AbsoluteFill style={{ background: `rgba(20,16,20,${0.55 * a})`, alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          transform: `scale(${pop}) rotate(-1.5deg)`,
          opacity: a,
          marginTop: -200,
          width: 920,
          ...boardStyle(),
        }}
      >
        <div style={{ display: "inline-block", background: C.yellow, border: `5px solid ${C.ink}`, borderRadius: 14, padding: "2px 26px 8px", fontSize: 58, color: C.ink, marginBottom: 18, boxShadow: `6px 7px 0 ${C.red2}` }}>TypeMotion</div>
        <div style={{ fontSize: 80, lineHeight: 1.08, color: C.yellow, WebkitTextStroke: `9px ${C.red2}`, paintOrder: "stroke fill", textShadow: `5px 6px 0 #000` }}>Mau bikin video kayak gini dari ketikan?</div>
        <StripeRule />
        <div style={{ fontSize: 64, lineHeight: 1.1, color: C.cream, WebkitTextStroke: `7px ${C.ink}`, paintOrder: "stroke fill", textShadow: `4px 5px 0 ${C.red2}` }}>Komen MAU,<br />link aku kirim ke DM</div>
        <div style={{ fontSize: 36, lineHeight: 1.2, marginTop: 18, color: C.cream, opacity: 0.85 }}>Dibuat dari 1 cerita yang diketik · TypeMotion</div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ sampul 1080x1350 */

/** Still Sampul (feed 4:5): macan teriak lewat TOA dari bak truk, judul papan besar, nama gaya. */
export const MacanCover: React.FC = () => {
  const f = 540;
  const p: Pose = { ...basePose(f), lift: 1, brow: 1, open: 0.85, eye: 1.1, look: [0, 4], L: { x: -200, y: 300, k: "fist" }, R: { x: 250, y: 20, k: "point", r: -90 } };
  return (
    <AbsoluteFill style={{ background: "#2B2A63" }}>
      <svg viewBox="0 0 1080 1350" width={1080} height={1350}>
        <Defs />
        <g transform="translate(540 760) scale(0.78) translate(-540 -1040)">
          <Road />
          <Truck
            f={f}
            idle={0}
            panel={<Landscape f={f} id="cv" x={120} y={700} w={840} h={700} />}
            inner={
              <g>
                <clipPath id="cvClip"><rect x={-600} y={0} width={2400} height={1400} /></clipPath>
                <g clipPath="url(#cvClip)">
                  <g transform="translate(540 1040)"><Tiger f={f} p={p} id="cv" /></g>
                </g>
              </g>
            }
            slogan={<Letter t="MUNDUR, BOS!" x={540} y={655} size={118} fill={C.yellow} outline={C.red2} />}
            script={<ScriptLine t="jalan bareng, bensin sendiri-sendiri" y={1490} size={48} />}
          />
          <Sparkle x={850} y={860} s={1.3} />
          <Sparkle x={250} y={930} s={0.8} />
        </g>
        <Letter t="MACAN DI" x={540} y={190} size={150} fill={C.yellow} outline={C.red2} rot={-3} />
        <Letter t="BAK TRUK" x={540} y={340} size={170} fill={C.cream} outline={C.ink} shadow={C.red2} rot={2} />
      </svg>
      <div style={{ position: "absolute", bottom: 46, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ ...boardStyle("6px 34px 12px"), fontSize: 58, color: C.yellow, WebkitTextStroke: `6px ${C.red2}`, paintOrder: "stroke fill", transform: "rotate(-1.5deg)" }}>
          Lukisan Bak Truk
        </div>
      </div>
      <CornerTag text="TypeMotion" top={36} />
    </AbsoluteFill>
  );
};
