import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { lerp, ramp, stepped } from "../../../core/ease";
import { K } from "../kit/palette";
import { ANKLE, armIK, basePose, Cfg, GROUND, headPoint, legIK, Person, plant, Pose, runLegs, SKIN, standHip, talkAt } from "../kit/rig";
import { blouseTorso, longHead, suitTorso, VENDOR } from "../kit/people";
import { BigText, Cam, camMove, Chunk, Iris, Paint, PaperOverlay, RetroCanvas, shakeAt, StyleLabel, World } from "../kit/canvas";
import { CallButtons, Floor, FloorDial, LiftDoors, ROOM_BASE, RoomDoor, RoomWall, WallClock, WallSign } from "../kit/interior";
import { Briefcase, CoffeeCup } from "../kit/props";
import { PottedPlant } from "../kit/street";
import { Dust, Impact, MotionLines, Shadow, ShockLines, Sweat } from "../kit/fx";

/**
 * CERITA UJI "Lift Mogok" (11 detik, 330 frame), dibuat hanya dari kit + SKILL.md.
 * Pola terpendek untuk disalin saat membuat cerita baru.
 *
 * Beat:
 *  0-60    Pak Bima menekan tombol lift bertubi-tubi (hook frame 0), jarum lantai macet di 1.
 *  60-120  Menendang pintu lift: DUAK, kakinya sakit, melompat-lompat.
 *  120-180 Lari ke pintu tangga; iris menutup.
 *  180-258 Lantai 9: keluar dari tangga, ngos-ngosan, tas jatuh, lalu bangga "sampai juga".
 *  258-330 TING: lift terbuka, Bu Ratna (atasan) santai minum kopi, melambai. Bima melongo.
 */
export const UJI_FRAMES = 330;

// ---------------- tokoh ----------------
const BIMA: Cfg = {
  ...VENDOR,
  look: {
    skin: SKIN,
    sleeve: { kind: "long", near: K.rust, far: K.rustDk, cuffNear: K.creamLt, cuffFar: K.creamDk },
    pants: { kind: "long", near: K.navy2, far: K.navy },
    shoe: { kind: "shoe", near: K.leatherDk, far: K.navy },
    Torso: suitTorso(K.rust, K.rustDk, K.navy),
    Head: longHead({ hair: "klimis", hat: "fedora" }),
  },
};
const RATNA: Cfg = {
  ...VENDOR,
  torso: 400,
  sw: 56,
  ww: 40,
  look: {
    skin: SKIN,
    sleeve: { kind: "long", near: K.teal, far: K.tealDk, cuffNear: K.creamLt, cuffFar: K.creamDk },
    pants: { kind: "skirt", near: K.navy2, far: K.navy },
    shoe: { kind: "shoe", near: K.rust, far: K.rustDk },
    Torso: blouseTorso(K.teal, K.tealDk, K.navy2),
    Head: longHead({ hair: "sanggul", hat: "none", lips: true, glasses: true }),
  },
};
const HIP_B = standHip(BIMA);
const HIP_R = standHip(RATNA) - (GROUND - ROOM_BASE); // berdiri di lantai kabin (lebih ke belakang)

// ---------------- tata letak dunia ----------------
const LIFT_X = 640;
const BTN: [number, number] = [930, 1080];
const STAIRS_X = 1750;

const bimaX = (t: number) => {
  if (t < 120) return 1140;
  if (t < 180) return 1140 + 640 * Math.pow(Math.min(1, (t - 120) / 52), 1.3);
  if (t < 200) return lerp(1720, 1300, ramp(t, 180, 200, Easing.out(Easing.quad)));
  return 1300;
};

const BIMA_TALK: [number, number][] = [
  [0, 58],
  [96, 118],
  [130, 168],
  [226, 256],
];

const kfHat = (t: number) => (t < 272 ? lerp(0, 150, ramp(t, 264, 270, Easing.out(Easing.cubic))) : lerp(150, 0, ramp(t, 272, 286, Easing.in(Easing.quad))));

const bimaAt = (t: number): Pose => {
  const c = BIMA;
  const x = bimaX(t);
  const bag = <Briefcase />;
  const talk = talkAt(t, BIMA_TALK);
  // 0-60: menekan tombol bertubi-tubi (tiap 4 frame), tas di tangan jauh
  if (t < 60) {
    const jab = Math.floor(t / 4) % 2 === 0;
    const p = basePose(x, HIP_B + (jab ? 8 : 0), -1, { face: "angry", talk, nH: "point", fH: "grip", fItem: bag, lean: 10, head: -4 });
    p.nA = armIK(c, p, jab ? BTN[0] + 34 : BTN[0] + 110, jab ? BTN[1] - 74 : BTN[1] - 110);
    p.fA = armIK(c, p, x + 70, 1290);
    p.hat = jab ? 0 : 10;
    return plant(c, p, 60, -80);
  }
  // 60-120: menendang pintu lift
  if (t < 120) {
    const p = basePose(x, HIP_B, -1, { face: "angry", talk, nH: "wave", fH: "grip", fItem: bag });
    if (t < 72) {
      // ancang-ancang: lutut naik, badan mundur
      p.lean = -8;
      p.nL = legIK(c, x, p.y, -1, x - 60, 1440, true);
      p.fL = legIK(c, x, p.y, -1, x + 50, ANKLE, false);
      p.nA = armIK(c, p, x + 160, 900);
      p.fA = armIK(c, p, x + 140, 1180);
      return p;
    }
    if (t < 80) {
      // tendangan
      p.lean = -16;
      p.nL = legIK(c, x, p.y, -1, 850, 1480, true);
      p.fL = legIK(c, x, p.y, -1, x + 60, ANKLE, false);
      p.nA = armIK(c, p, x + 260, 760);
      p.fA = armIK(c, p, x + 200, 1160);
      p.hat = 30;
      return p;
    }
    // 80-120: kaki sakit, melompat satu kaki
    const hop = Math.floor(t / 4) % 2 ? 34 : 0;
    p.y = HIP_B - hop;
    p.face = t < 96 ? "take" : "angry";
    p.hat = t < 96 ? lerp(70, 0, ramp(t, 80, 96)) : 0;
    p.hatRot = t < 96 ? -22 : 0;
    p.lean = 14;
    p.nL = legIK(c, x, p.y, -1, x + 110, 1400, true);
    p.fL = legIK(c, x, p.y, -1, x + 10, ANKLE - hop, false);
    p.nA = armIK(c, p, x - 160, 640 - hop);
    p.fA = armIK(c, p, x + 120, 1240 - hop);
    return p;
  }
  // 120-180: lari ke pintu tangga
  if (t < 180) {
    const ph = (t - 120) * 0.5;
    const p = basePose(x, HIP_B + 24 - Math.abs(Math.sin(ph)) * 26, 1, { face: "angry", talk, nH: "fist", fH: "grip", fItem: bag, lean: 18, head: -8, hat: 8 });
    p.nA = [Math.sin(ph) * 55 - 20, -70];
    p.fA = [-Math.sin(ph) * 45 - 10, -30];
    return runLegs(c, p, ph, 170, 100);
  }
  // 180-200: keluar dari tangga lantai 9, terhuyung ke kiri
  if (t < 200) {
    const ph = (t - 180) * 0.4;
    const p = basePose(x, HIP_B + 30 - Math.abs(Math.sin(ph)) * 16, -1, { face: "pant", talk: (Math.sin(t * 0.9) + 1) / 2, nH: "open", fH: "grip", fItem: bag, lean: 26, head: -10 });
    p.nA = [Math.sin(ph) * 30 + 10, -20];
    p.fA = [-Math.sin(ph) * 30, -20];
    return runLegs(c, p, ph, 120, 60);
  }
  // 200-232: membungkuk, tangan di lutut, ngos-ngosan; tas sudah jatuh
  if (t < 232) {
    const breath = Math.floor(t / 4) % 2 ? 8 : 0;
    const p = basePose(x, HIP_B + 70 + breath, -1, { face: "pant", talk: breath ? 1 : 0.3, nH: "flat", fH: "flat", lean: 40 + breath * 0.5, head: -26 });
    p.nA = armIK(c, p, x - 150, 1330);
    p.fA = armIK(c, p, x - 110, 1350);
    return plant(c, p, 110, -40);
  }
  // 232-258: tegak, bangga: "sampai juga!"
  if (t < 258) {
    const k = ramp(t, 232, 240, Easing.out(Easing.back(2)));
    const p = basePose(x, lerp(HIP_B + 70, HIP_B, k), -1, { face: "proud", talk, nH: "flat", fH: "fist", lean: lerp(40, -6, k), head: -6 });
    p.nA = armIK(c, p, x - 30, p.y - 310);
    p.fA = armIK(c, p, x + 80, p.y - 20);
    return plant(c, p, 70, -60);
  }
  // 258-330: TING. melongo (take, topi melompat), lalu lemas
  const take = t >= 264 && t < 292;
  const p = basePose(x, HIP_B, -1, { face: t < 264 ? "look" : take ? "take" : "dazed", nH: take ? "wave" : "open", fH: take ? "wave" : "open" });
  if (take) {
    const snap = ramp(t, 264, 268, Easing.out(Easing.back(2)));
    p.sy = lerp(1, 1.08, snap);
    p.sx = lerp(1, 0.95, snap);
    p.lean = -8;
    p.hat = kfHat(t);
    p.hatRot = -18;
    p.nA = [-140, -25];
    p.fA = [140, 20];
  } else if (t >= 292) {
    p.sy = 0.95;
    p.lean = 14;
    p.head = 10;
    p.nA = [6, -4];
    p.fA = [-6, -6];
  }
  return plant(c, p, 70, -60);
};

const ratnaAt = (t: number): Pose => {
  const c = RATNA;
  const wave = Math.floor(t / 6) % 2 ? 26 : -10;
  const p = basePose(LIFT_X - 20, HIP_R, 1, { face: "happy", talk: talkAt(t, [[284, 326]]), nH: "wave", fH: "grip", fItem: <CoffeeCup t={t} />, head: -4, sx: 0.86, sy: 0.86 });
  p.nA = armIK(c, p, LIFT_X + 90 + wave, 700, 1);
  p.fA = armIK(c, p, LIFT_X + 70, 830, 1);
  p.farOver = true; // cangkir di depan dada, lengan jauh digambar di depan badan
  return plant(c, p, 50, -40, ANKLE - (GROUND - ROOM_BASE));
};

// ---------------- kamera ----------------
const CAM_A: Cam = { cx: 1060, cy: 900, s: 0.85 };
const CAM_B: Cam = { cx: 1100, cy: 900, s: 0.8 };
const camAt = (f: number): Cam => {
  if (f < 120) return { ...CAM_A, cx: CAM_A.cx + shakeAt(f - 76, 12, 14) };
  if (f < 180) return camMove(f, 120, 168, CAM_A, { cx: 1500, cy: 900, s: 0.85 });
  if (f < 258) return CAM_B;
  return camMove(f, 258, 300, CAM_B, { cx: 1000, cy: 880, s: 0.84 });
};

// ---------------- teks layar (ganti sesuai VO) ----------------
const TY = 400;
const TEXT: Chunk[] = [
  [0, 32, "TING! TING! TING!", TY],
  [32, 62, "Liftnya mogok!", TY],
  [62, 92, "DUAK!", TY],
  [92, 124, "Jam 7.59...", TY],
  [124, 168, "Lewat tangga saja!", TY],
  [184, 226, "Lantai sembilan...", TY],
  [226, 258, "...sampai juga!", TY],
  [258, 286, "TING!", TY],
  [286, 312, "Pagi, Pak Bima.", TY],
  [312, 330, "Telat, ya?", TY],
];

// ---------------- komposisi ----------------
export const Uji: React.FC = () => {
  const frame = useCurrentFrame();
  const t = stepped(frame, 2);
  const cam = camAt(frame);
  const top = t >= 180; // lantai 9
  const bima = bimaAt(t);
  const ratna = ratnaAt(t);
  const open = top ? ramp(t, 258, 272) : 0;
  const doorKick = t >= 76 && t < 92 ? Math.sin((t - 76) * 2.5) * 10 * (1 - (t - 76) / 16) : 0;
  const floor = top ? lerp(6, 9, ramp(t, 196, 258, Easing.inOut(Easing.sin))) : 1 + (Math.floor(t / 4) % 2) * 0.12;
  const stairsOpen = !top ? ramp(t, 146, 156) : t < 196 ? 1 - ramp(t, 190, 200) : 0;
  const bagFall = top && t >= 200 ? Math.min(1, (t - 200) / 6) : 0;
  const head = headPoint(BIMA, bima, 20, -130);
  const irisR = frame >= 166 && frame < 180 ? lerp(1200, 0, ramp(frame, 166, 179)) : frame >= 180 && frame < 194 ? lerp(0, 1200, ramp(frame, 180, 193)) : -1;

  return (
    <RetroCanvas>
      <Paint>
        <World cam={cam}>
          <RoomWall x0={-400} x1={2600} />
          <Floor x0={-400} x1={2600} />
          <WallSign x={1420} y={950} w={320} size={54} text={top ? "LANTAI 9" : "LANTAI 1"} />
          <WallClock x={1420} y={740} h={top ? 8 : 7} m={top ? 1 : 59} />
          <PottedPlant x={2150} y={ROOM_BASE} />
          <RoomDoor x={STAIRS_X} open={stairsOpen} sign="TANGGA" />
          <FloorDial x={LIFT_X} y={430} floor={floor} />
          <LiftDoors
            x={LIFT_X}
            open={open}
            shake={doorKick}
            car={
              open > 0 ? (
                <g>
                  <Shadow x={ratna.x} w={110} y={ROOM_BASE} o={0.3} />
                  <Person c={RATNA} p={ratna} />
                </g>
              ) : null
            }
          />
          <CallButtons x={BTN[0]} y={BTN[1]} lit={!top || t >= 250} pressed={!top && t < 60 && Math.floor(t / 4) % 2 === 0} />
          {top && t >= 200 && (
            <g transform={`translate(${1370 + bagFall * 20} ${lerp(1330, 1572, bagFall)}) rotate(${bagFall * -8})`}>
              <Briefcase />
            </g>
          )}
          <Shadow x={bima.x} w={150} />
          <Person c={BIMA} p={bima} />
          <Impact x={BTN[0]} y={BTN[1] - 34} age={t < 60 ? t % 8 : -1} r={0.3} />
          <Impact x={850} y={1460} age={t - 76} r={0.9} />
          <Impact x={1380} y={1690} age={t - 206} r={0.45} />
          <ShockLines x={head[0]} y={head[1]} on={(t >= 80 && t < 94) || (t >= 264 && t < 290)} t={t} />
          <MotionLines x={bima.x - 160} y={1250} dir={-1} on={t >= 128 && t < 172} />
          <Dust x={bima.x - 40} y={GROUND} age={t - 122} />
          <Dust x={1360} y={GROUND} age={t - 204} />
          <Sweat x={head[0]} y={head[1]} t={t} on={t >= 184 && t < 236} />
        </World>
      </Paint>
      <PaperOverlay />
      {irisR >= 0 && <Iris r={irisR} cx={540} cy={1000} />}
      <StyleLabel text="TypeMotion · kartun retro 50an" />
      <BigText f={frame} chunks={TEXT} />
    </RetroCanvas>
  );
};
