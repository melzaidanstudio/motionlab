/**
 * Cerita contoh gaya Flanel Jahit: resep pisang goreng, 19 detik, tanpa suara.
 *
 * Beat (frame @30fps, semua gerak on twos):
 *   0- 62  HOOK   piring pisang goreng keemasan, tangan mengangkat satu ("kriuk!"), "Cara bikinnya?"
 *  62-152  1      talenan: kulit dikupas (kelopak dibalik), pisau memotong 3 bagian. Pisang tengah = tokoh (wajah bordir).
 * 152-272  2      mangkuk: tepung, sedikit gula, sejumput garam, air -> diaduk (label bahan bergantung).
 * 272-334  3      celup potongan ke adonan, adonan menetes.
 * 334-442  4      wajan: diturunkan pakai sutil ke minyak panas, gelembung, warna jadi keemasan.
 * 442-500  5      diangkat, ditiriskan di tisu.
 * 500-570  6      disajikan di daun pisang, tokoh mengedip, "Selamat mencoba!"
 * Transisi antar tempat: tirai flanel bergerigi (FeltWipe), menutup penuh di frame potong.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Banana, Batter, Bubbles, Falling, FlourMound, Piece, Steam, Stream, bananaToWorld, peelTipLocal, type Expr } from "../kit/Food";
import { Arm, FINGERTIP, PALM_GRIP, wristFor, type ArmProps } from "../kit/Hand";
import {
  BOWL,
  BananaBunch,
  Board,
  Bottle,
  Bowl,
  Cup,
  FlourSack,
  Jar,
  Knife,
  PAL,
  PLATE,
  Plate,
  Spatula,
  Spoon,
  TableCloth,
  WOK,
  Whisk,
  Wok,
} from "../kit/Kitchen";
import { bump, jit3, kf, kf3, lerp, ramp, twos, type V3 } from "../kit/motion";
import { CaptionPatch, FeltWipe, SoundWord, Tag, Vignette } from "../kit/Overlay";
import { Stage, camAt, toScreen, type Cam, type CamKey } from "../kit/Stage";

export const DURATION = 570;

// ---------------- tempat (stasiun di satu meja panjang) ----------------
const SA: V3 = [-12, 0, 0]; // talenan
const SB: V3 = [-4, 0, 0]; // mangkuk
const SC: V3 = [4, 0, 0]; // wajan
const SD: V3 = [12, 0, 0]; // saji
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const BANANA_POS: V3 = add(SA, [0, 0.24, 0.15]);
const BANANA_ROT = Math.PI; // tangkai di kanan, kelopak dibuka ke arah tangan kanan
const BOWL_POS: V3 = add(SB, [0, 0, 0.2]);
const WOK_POS: V3 = add(SC, [0, 0, 0.45]);
const OIL_Y = 0.06 + WOK.oilY;
const DRAIN_POS: V3 = add(SC, [0.1, 0, -2.35]);
const SERVE_POS: V3 = SD;

const CUTS = { hook: 62, a: 152, b: 334, c: 442, d: 500 };

// ---------------- kamera ----------------
const C = (target: V3, dist: number, el = 1.1, az = 0, fov = 28): Cam => ({ target, dist, el, az, fov });
const camFor = (f: number): Cam => {
  let keys: CamKey[];
  // target ~1 satuan di belakang benda utama: benda jatuh di y ~1250, properti latar di y ~700, caption di atas
  if (f < CUTS.hook) keys = [{ f: 0, cam: C(add(SD, [0, 0.35, -0.5]), 9.8, 1.02, 0.08) }, { f: 62, cam: C(add(SD, [0, 0.35, -0.55]), 10.8, 1.05, 0) }];
  else if (f < CUTS.a) keys = [{ f: 62, cam: C(add(SA, [0, 0.3, -0.6]), 10.8, 1.1, -0.05) }, { f: 152, cam: C(add(SA, [0, 0.3, -0.55]), 10.2, 1.12, 0) }];
  else if (f < CUTS.b)
    keys = [
      { f: 152, cam: C(add(SB, [0, 0.3, -0.45]), 11.0, 1.1, 0.04) },
      { f: 268, cam: C(add(SB, [0, 0.3, -0.45]), 10.5, 1.1, 0) },
      { f: 292, cam: C(add(SB, [0.1, 0.45, -0.25]), 9.4, 1.06, -0.04) },
      { f: 334, cam: C(add(SB, [0.1, 0.45, -0.25]), 9.1, 1.06, -0.05) },
    ];
  else if (f < CUTS.c) keys = [{ f: 334, cam: C(add(SC, [0, 0.3, -0.1]), 11.6, 1.1, -0.04) }, { f: 442, cam: C(add(SC, [0, 0.3, -0.05]), 10.8, 1.12, 0.03) }];
  else if (f < CUTS.d)
    keys = [
      { f: 442, cam: C(add(SC, [0, 0.3, -0.05]), 11.4, 1.12, 0) },
      { f: 462, cam: C(add(SC, [0, 0.3, -0.25]), 11.4, 1.12, 0) },
      { f: 486, cam: C(add(SC, [0.05, 0.3, -2.8]), 10.8, 1.12, 0.03) },
      { f: 500, cam: C(add(SC, [0.05, 0.3, -2.9]), 10.6, 1.12, 0.03) },
    ];
  else keys = [{ f: 500, cam: C(add(SD, [0, 0.3, -0.5]), 10.8, 1.08, -0.05) }, { f: 570, cam: C(add(SD, [0, 0.35, -0.45]), 9.6, 1.05, 0.02) }];
  return camAt(f, keys);
};

const shoulders = (cam: Cam) => ({
  R: add(cam.target, [3.1, 5.6, 6.4]) as V3,
  L: add(cam.target, [-3.1, 5.6, 6.4]) as V3,
});

// ---------------- potongan di piring saji ----------------
type Placed = { i: number; p: V3; rot: number };
const PLATE_PIECES: Placed[] = [
  { i: 0, p: [-0.42, 0.17, -0.38], rot: 0.5 },
  { i: 2, p: [0.42, 0.17, -0.42], rot: -0.45 },
  { i: 0, p: [-0.5, 0.17, 0.25], rot: -0.35 },
  { i: 2, p: [0.48, 0.17, 0.22], rot: 0.4 },
];
const HERO_ON_PLATE: V3 = [0, 0.36, -0.02];

const ServingPlate: React.FC<{ f: number; hero: V3 | null; heroExpr: Expr; steam: number }> = ({ f, hero, heroExpr, steam }) => (
  <group>
    <Plate position={SERVE_POS} leaf />
    {PLATE_PIECES.map((q, k) => (
      <group key={k} position={add(SERVE_POS, q.p)} rotation={[0, q.rot, 0.04]}>
        <Piece index={q.i} coat={1} fry={0.92} expr={null} />
      </group>
    ))}
    {hero ? (
      <group position={hero} rotation={[0, 0, 0]}>
        <Piece index={1} coat={1} fry={0.9} expr={heroExpr} />
      </group>
    ) : null}
    <Steam at={add(SERVE_POS, [0, 0.75, -0.2])} frame={f} amount={steam} />
    {/* properti latar */}
    <Jar position={add(SD, [-1.3, 0, -2.4])} color="#f6efe0" lid={PAL.mintDeep} />
    <Bottle position={add(SD, [1.25, 0, -2.5])} />
  </group>
);

// held piece: tangan kanan dari kanan, ujung jari menjepit ujung kanan potongan
const holdPieceR = (piece: V3, yaw = Math.PI / 2): V3 => wristFor(add(piece, [0.3, 0.3, 0]), yaw, 0, FINGERTIP);

// ---------------- adegan ----------------

const World: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const sh = shoulders(cam);
  const arms: ArmProps[] = [];
  const nodes: React.ReactNode[] = [];
  const J = (s: string) => jit3(s, f, 0.008);

  // ======== HOOK + SAJI (stasiun D) ========
  if (f < CUTS.hook || f >= CUTS.d) {
    const hook = f < CUTS.hook;
    const t0 = hook ? 0 : 510;
    const lift = ramp(f, t0 + 12, t0 + 32);
    const squash = bump(f, t0 + 16, t0 + 24);
    const heroBase = add(SERVE_POS, HERO_ON_PLATE);
    const heroUp = add(SERVE_POS, hook ? [0.35, 1.55, 0.85] : [0.45, 1.35, 1.0]);
    const hero = add(kf3(f, [[t0 + 10, heroBase], [t0 + 32, heroUp]]), lift > 0 ? J("hero") : [0, 0, 0]);
    const expr: Expr = f > t0 + 18 ? "wink" : "happy";
    nodes.push(<ServingPlate key="serve" f={f} hero={null} heroExpr={expr} steam={1} />);
    nodes.push(
      <group key="hero" position={hero} scale={[1 + squash * 0.08, 1 - squash * 0.1, 1 + squash * 0.08]} rotation={[lift * -0.25, 0, lift * 0.12]}>
        <Piece index={1} coat={1} fry={0.9} expr={expr} />
      </group>,
    );
    // tangan kanan: masuk dari kanan bawah, menjepit, mengangkat
    const reach = ramp(f, t0 - (hook ? 16 : 4), t0 + 12);
    const wGrip = holdPieceR(hero);
    const wOut = add(heroBase, [2.6, 1.4, 2.6]);
    arms.push({ side: "R", wrist: lift > 0 ? wGrip : (kf3(reach, [[0, wOut], [1, wGrip]]) as V3), shoulder: sh.R, yaw: Math.PI / 2, grip: kf(f, [[t0 + 8, 0], [t0 + 12, 1]]) });
    if (!hook) {
      // tangan kiri: mempersilakan (telapak terbuka, melambai kecil)
      const wave = Math.sin(twos(f) * 0.3) * 0.18;
      arms.push({ side: "L", wrist: add(SERVE_POS, [-1.75, 0.45 + wave * 0.3, 0.95]), shoulder: sh.L, yaw: -0.9 + wave, roll: -0.35, grip: 0 });
    }
  }

  // ======== 1. TALENAN (stasiun A) ========
  if (f >= CUTS.hook && f < CUTS.a) {
    const peel = ramp(f, 72, 104);
    const cut = 0.5 * ramp(f, 119, 123) + 0.5 * ramp(f, 131, 135);
    const expr: Expr = f < 110 ? (peel > 0.3 ? "surprised" : "calm") : f < 136 ? "worried" : "happy";
    nodes.push(<Board key="board" position={SA} />);
    nodes.push(<Banana key="banana" position={BANANA_POS} rotation={BANANA_ROT} peel={peel} cut={cut} expr={expr} />);
    nodes.push(<BananaBunch key="bunch" position={add(SA, [-0.7, 0, -2.5])} rotation={0.3} />);
    nodes.push(<Jar key="jar" position={add(SA, [1.3, 0, -2.5])} color="#f6efe0" lid={PAL.coral} />);
    // tangan kanan: menjepit ujung kelopak (kiri) lalu menarik ke kanan melewati tangkai, keluar,
    // kembali dari bawah memegang pisau (bilah menunjuk menjauh)
    const tip = bananaToWorld(BANANA_POS, BANANA_ROT, peelTipLocal(peel));
    const pyaw = lerp(0.7, 1.25, peel); // jari menunjuk ke kiri-atas: lengan lewat di bawah pisang, tidak menutupinya
    const wPeel = wristFor(add(tip, [0, 0.04, 0]), pyaw, 0, FINGERTIP);
    const cutX = (u: number) => BANANA_POS[0] - (u - 0.5) * 2.4;
    const kx = kf(f, [[106, cutX(0.37)], [126, cutX(0.37)], [129, cutX(0.65)], [150, cutX(0.65)]]);
    const ky = kf(f, [[106, 1.2], [114, 1.0], [118, 0.42], [122, 0.42], [125, 1.0], [129, 1.0], [132, 0.42], [136, 0.42], [142, 1.05]]);
    const kz = BANANA_POS[2] + 0.9 + kf(f, [[106, 2.6], [114, 0], [142, 0], [152, 1.2]]);
    const knifePos: V3 = add([kx, ky, kz], J("knife"));
    if (f < 106) {
      const wIn = add(wPeel, [0.6, 0.8, 2.6]);
      const wOut = add(wPeel, [2.2, 0.6, 1.4]);
      const wrist = f < 72 ? (kf3(f, [[62, wIn], [72, wPeel]]) as V3) : f < 102 ? wPeel : (kf3(f, [[102, wPeel], [106, wOut]]) as V3);
      arms.push({ side: "R", wrist: add(wrist, J("rh")), shoulder: sh.R, yaw: pyaw, pitch: -peel * 0.35, grip: f >= 70 && f < 102 ? 1 : 0 });
    } else {
      nodes.push(<Knife key="knife" position={knifePos} rotation={[0, -Math.PI / 2, 0]} />);
      arms.push({ side: "R", wrist: wristFor(add(knifePos, [0, 0, 0.45]), 0, 0, PALM_GRIP), shoulder: sh.R, yaw: 0, grip: 1 });
    }
    // tangan kiri: menahan sudut talenan saat dikupas, lalu menahan potongan kiri saat dipotong
    const lyaw = -Math.PI / 2 + 0.55;
    const corner: V3 = add(SA, [-1.35, 0.3, 0.7]);
    const onPiece = bananaToWorld(BANANA_POS, BANANA_ROT, [0.82 + cut * 0.22, 0.5, 0]);
    const lp = kf3(f, [[102, corner], [112, onPiece]]);
    const lpp: V3 = f >= 112 ? onPiece : lp;
    arms.push({ side: "L", wrist: add(wristFor(lpp, lyaw, 0, PALM_GRIP), J("lh")), shoulder: sh.L, yaw: lyaw + Math.sin(twos(f) * 0.15) * 0.04, grip: 0.4 });
  }

  // ======== 2 + 3. MANGKUK (stasiun B) ========
  if (f >= CUTS.a && f < CUTS.b) {
    const flour = ramp(f, 166, 180);
    const level = ramp(f, 226, 246) * 0.75;
    const melt = ramp(f, 232, 266);
    const stir = twos(f) > 244 ? (twos(f) - 244) * 0.32 : 0;
    const batterY = lerp(0.12, 0.44, level) + 0.02;
    nodes.push(<Bowl key="bowl" position={BOWL_POS} />);
    nodes.push(
      <group key="fill" position={BOWL_POS}>
        <FlourMound amount={flour} melt={melt} />
        <Batter level={level} stir={stir} />
      </group>,
    );
    nodes.push(<FlourSack key="sack" position={add(SB, [-1.2, 0, -2.4])} rotation={0.4} />);
    nodes.push(<Jar key="jar2" position={add(SB, [1.2, 0, -2.4])} color="#ffffff" lid={PAL.navy} h={0.75} r={0.36} />);
    const rim = (dx: number, dz: number): V3 => add(BOWL_POS, [dx, BOWL.h + 0.1, dz]);

    // tangan kanan, urutan: sendok besar tepung -> sendok gula -> (keluar) -> gelas air -> pengocok -> keluar -> potongan pisang
    if (f < 206) {
      const isFlour = f < 186;
      const a0 = isFlour ? 152 : 186;
      const roll = kf(f, isFlour ? [[164, 0], [172, 2.3], [184, 2.3]] : [[194, 0], [199, 2.2], [204, 2.2]]);
      const spoonAt = add(BOWL_POS, [isFlour ? 0.25 : 0.15, BOWL.h + (isFlour ? 0.55 : 0.5), 0.05]);
      const spoonPos = add(kf3(f, [[a0, add(spoonAt, [2.6, 0.6, 1.2])], [a0 + 10, spoonAt], [a0 + 30, spoonAt], [a0 + 36, add(spoonAt, [2.8, 0.6, 1.0])]]), J("sp"));
      nodes.push(
        <group key="spoon" position={spoonPos} scale={isFlour ? 1.5 : 1}>
          <Spoon rotation={[roll, 0, 0]} heap={roll < 1.2 ? "#ffffff" : null} />
        </group>,
      );
      if (isFlour) {
        nodes.push(<Falling key="fl" from={add(spoonPos, [-0.2, -0.1, 0])} to={add(BOWL_POS, [0.05, 0.25, 0])} t={ramp(f, 168, 182, (x) => x)} count={12} color="#ffffff" size={0.07} seed="flour" />);
      } else {
        nodes.push(<Falling key="sg" from={add(spoonPos, [0, -0.08, 0])} to={add(BOWL_POS, [0.15, 0.35, 0])} t={ramp(f, 197, 205, (x) => x)} count={8} color="#ffffff" size={0.035} seed="sugar" shape="cube" />);
      }
      const hold = add(spoonPos, [0.62 * (isFlour ? 1.5 : 1), 0.09, 0]);
      arms.push({ side: "R", wrist: wristFor(hold, Math.PI / 2, 0, PALM_GRIP, roll * 0.8), shoulder: sh.R, yaw: Math.PI / 2, roll: roll * 0.8, grip: 1 });
    } else if (f < 248) {
      // gelas air
      const cupAt = add(BOWL_POS, [0.85, BOWL.h + 0.25, 0.1]);
      const tilt = kf(f, [[216, 0], [224, 1.75], [242, 1.75], [246, 0.4]]);
      const cupPos = add(kf3(f, [[206, add(cupAt, [2.6, 0.5, 1.2])], [216, cupAt], [242, cupAt], [248, add(cupAt, [2.6, 0.5, 1.2])]]), J("cup"));
      nodes.push(<Cup key="cup" position={cupPos} rotation={[0, 0, tilt]} fill={tilt < 1.6 ? 0.6 : 0.3} />);
      nodes.push(<Stream key="water" from={add(cupPos, [-0.5 * Math.sin(tilt) - 0.05, 0.5 * Math.cos(tilt), 0])} to={add(BOWL_POS, [0.3, 0.3, 0.1])} on={ramp(f, 222, 226) * (1 - ramp(f, 240, 243))} />);
      // pegang sisi kanan gelas (ikut miring)
      const side: V3 = [0.36 * Math.cos(tilt) - 0.28 * Math.sin(tilt), 0.36 * Math.sin(tilt) + 0.28 * Math.cos(tilt), 0];
      const pitch = -tilt * 0.55;
      arms.push({ side: "R", wrist: wristFor(add(cupPos, side), Math.PI / 2, pitch, [0, -0.05, -0.5]), shoulder: sh.R, yaw: Math.PI / 2, pitch, grip: 1 });
    } else if (f < 272) {
      // aduk dengan pengocok
      const ph = twos(f) * 0.42;
      const head = add(BOWL_POS, [0.28 * Math.cos(ph), batterY + 0.12, 0.22 * Math.sin(ph)]);
      const enter = ramp(f, 248, 252);
      const exit = ramp(f, 266, 271);
      const headPos = add(head, [(1 - enter) * 2.4 + exit * 2.4, (1 - enter) * 0.8 + exit * 0.8, (1 - enter) * 1.0 + exit * 1.0]);
      const rz = 0.85;
      nodes.push(<Whisk key="whisk" position={headPos} rotation={[0, 0, rz]} />);
      const grip: V3 = add(headPos, [0.72 * Math.cos(rz), 0.72 * Math.sin(rz), 0]);
      arms.push({ side: "R", wrist: wristFor(grip, Math.PI / 2, -rz * 0.6, PALM_GRIP), shoulder: sh.R, yaw: Math.PI / 2, pitch: -rz * 0.6, grip: 1 });
    } else {
      // 3. celup: potongan tengah (tokoh) dibawa masuk, dicelup, diangkat, menetes
      const above = add(BOWL_POS, [0.15, 1.05, 0.15]);
      const dipY = batterY - 0.22;
      const pos = kf3(f, [
        [272, add(above, [2.4, 0.5, 1.2])],
        [284, above],
        [288, above],
        [295, [above[0], dipY, above[2]]],
        [300, [above[0], dipY, above[2]]],
        [308, add(above, [0, 0.05, 0])],
        [334, add(above, [0.05, 0.12, 0.05])],
      ]);
      const p = add(pos, J("dip"));
      const coat = f >= 297 ? 1 : 0;
      const expr: Expr = f < 288 ? "calm" : f < 300 ? "surprised" : "bliss";
      nodes.push(
        <group key="hero" position={p} rotation={[0, 0, Math.sin(twos(f) * 0.2) * 0.04]}>
          <Piece index={1} coat={coat} fry={0} expr={expr} drip={f > 300 ? 0.5 + 0.5 * Math.sin(twos(f) * 0.25) : 0} />
        </group>,
      );
      if (f > 300) nodes.push(<Falling key="drip" from={add(p, [0.05, -0.1, 0.02])} to={add(BOWL_POS, [0.2, batterY, 0.17])} t={((twos(f) - 300) % 16) / 16} count={2} color={PAL.batter} size={0.05} seed={`d${Math.floor((twos(f) - 300) / 16)}`} shape="drop" />);
      arms.push({ side: "R", wrist: holdPieceR(p), shoulder: sh.R, yaw: Math.PI / 2, grip: 1 });
    }

    // tangan kiri: menahan bibir mangkuk, lalu menjumput garam
    const salt = f >= 204 && f < 228;
    const lyaw = -Math.PI / 2 + 0.2;
    const rimHold = rim(-1.05, 0.25);
    const pinchAt = add(BOWL_POS, [-0.35, 1.25, 0.1]);
    const lp = kf3(f, [[204, rimHold], [210, pinchAt], [222, pinchAt], [228, rimHold]]);
    const lwrist = wristFor(lp, lyaw, 0, salt ? FINGERTIP : PALM_GRIP);
    arms.push({ side: "L", wrist: add(lwrist, J("lh2")), shoulder: sh.L, yaw: lyaw + (salt ? Math.sin(twos(f) * 0.9) * 0.05 : 0), grip: salt ? 1 : 0.3 });
    if (salt) nodes.push(<Falling key="salt" from={add(pinchAt, [0, -0.1, 0])} to={add(BOWL_POS, [-0.3, 0.3, 0.1])} t={ramp(f, 212, 222, (x) => x)} count={7} color="#ffffff" size={0.025} seed="salt" />);
  }

  // ======== 4 + 5. WAJAN (stasiun C) ========
  if (f >= CUTS.b && f < CUTS.d) {
    const step5 = f >= CUTS.c;
    const flame = 1;
    nodes.push(<Wok key="wok" position={WOK_POS} frame={f} flame={flame} />);
    nodes.push(<Bottle key="bottle" position={add(SC, step5 ? [1.6, 0, -4.7] : [1.5, 0, -2.4])} />);
    if (!step5) nodes.push(<Jar key="jar3" position={add(SC, [-1.4, 0, -2.3])} color="#fff2c8" lid={PAL.coral} />);
    else nodes.push(<Plate key="drain" position={DRAIN_POS} paper />);
    const pieceY = OIL_Y - 0.25;
    const others: Placed[] = [
      { i: 0, p: [-0.55, pieceY, -0.35], rot: 0.5 },
      { i: 2, p: [0.5, pieceY, -0.42], rot: -0.4 },
    ];
    const othersFry = step5 ? 1 : 0.3 + 0.7 * ramp(f, 336, 430, (x) => x);
    const nudge = ramp(f, 398, 410);
    if (!step5) {
      others.forEach((q, k) =>
        nodes.push(
          <group key={`o${k}`} position={add(WOK_POS, q.p)} rotation={[0, q.rot + (k === 1 ? nudge * 0.7 : 0), 0]}>
            <Piece index={q.i} coat={1} fry={othersFry} expr={null} />
          </group>,
        ),
      );
    } else {
      [
        { i: 0, p: [-0.38, 0.17, -0.3] as V3, rot: 0.4 },
        { i: 2, p: [0.38, 0.17, -0.2] as V3, rot: -0.5 },
      ].forEach((q, k) =>
        nodes.push(
          <group key={`d${k}`} position={add(DRAIN_POS, q.p)} rotation={[0, q.rot, 0]}>
            <Piece index={q.i} coat={1} fry={1} expr={null} />
          </group>,
        ),
      );
    }
    const slot = add(WOK_POS, [0.0, pieceY, 0.38]);
    let hero: V3;
    let expr: Expr;
    let spat: V3 | null = null;
    let heroFry: number;
    if (!step5) {
      hero = kf3(f, [[334, add(slot, [0.6, 1.1, 0.4])], [340, add(slot, [0.1, 0.9, 0])], [352, slot]]);
      heroFry = ramp(f, 352, 432, (x) => x) * 0.92;
      expr = f < 352 ? "worried" : f < 396 ? "hot" : "happy";
      // sutil: membawa potongan lalu menyingkir; kembali menyenggol potongan kanan
      if (f < 368) spat = f < 354 ? add(hero, [0.38, -0.06, 0]) : kf3(f, [[354, add(slot, [0.38, -0.06, 0])], [366, add(slot, [2.6, 0.8, 0.6])]]);
      else if (f >= 390 && f < 420) spat = kf3(f, [[390, add(WOK_POS, [2.4, 1.0, 0.2])], [398, add(WOK_POS, [0.95, pieceY - 0.04, -0.4])], [410, add(WOK_POS, [0.85, pieceY, -0.35])], [420, add(WOK_POS, [2.4, 1.0, 0.2])]]);
    } else {
      const land = add(DRAIN_POS, [0.05, 0.17, 0.32]);
      const up = add(slot, [0, 1.15, 0]);
      hero = kf3(f, [[442, slot], [456, slot], [466, up], [480, add(land, [0, 0.85, 0])], [488, land]]);
      heroFry = 0.92;
      expr = f < 488 ? "happy" : "bliss";
      if (f < 498) spat = kf3(f, [[442, add(slot, [2.4, 0.7, 0.5])], [452, add(slot, [0.4, -0.06, 0])], [456, add(slot, [0.38, -0.06, 0])], [488, add(land, [0.38, -0.06, 0])], [498, add(land, [2.6, 0.6, 0.8])]]);
      if (f >= 458 && f < 486) nodes.push(<Falling key="oil" from={add(hero, [0, -0.05, 0])} to={add(hero, [0, -1.1, 0.2])} t={((twos(f) - 458) % 10) / 10} count={3} color={PAL.oil} size={0.04} seed={`o${Math.floor((twos(f) - 458) / 10)}`} shape="drop" />);
    }
    const hj = add(hero, J("hero4"));
    nodes.push(
      <group key="hero" position={hj}>
        <Piece index={1} coat={1} fry={heroFry} expr={expr} />
      </group>,
    );
    const inOil = (p: V3) => p[1] < OIL_Y;
    const bubbleAt = [others[0].p, others[1].p, [0, 0, 0.38] as V3].map((p) => add(WOK_POS, [p[0], OIL_Y + 0.01, p[2]]));
    nodes.push(<Bubbles key="bub" around={step5 ? [bubbleAt[0], bubbleAt[1]] : inOil(hero) ? bubbleAt : bubbleAt.slice(0, 2)} frame={f} intensity={step5 ? 0.6 : 1} />);
    nodes.push(<Steam key="steam" at={add(WOK_POS, [0, 0.85, -0.2])} frame={f} amount={0.55} seed="wk" />);
    if (spat) {
      const sp = add(spat, J("spat"));
      nodes.push(<Spatula key="spat" position={sp} />);
      arms.push({ side: "R", wrist: wristFor(add(sp, [0.8, 0.2, 0]), Math.PI / 2, 0, PALM_GRIP), shoulder: sh.R, yaw: Math.PI / 2, grip: 1 });
    }
    // tangan kiri: memegang gagang wajan (langkah 4) / bibir piring tiris (langkah 5)
    const lyaw = -Math.PI / 2;
    const lhold: V3 = step5 ? add(DRAIN_POS, [-1.15, PLATE.top + 0.15, 0.25]) : add(WOK_POS, [-(WOK.r + 0.12), WOK.h + 0.2, 0]);
    arms.push({ side: "L", wrist: add(wristFor(lhold, lyaw, 0, PALM_GRIP), J("lh4")), shoulder: sh.L, yaw: lyaw, grip: 0.8 });
  }

  return (
    <>
      <TableCloth cx={0} cz={-2} />
      {nodes}
      {arms.map((a, k) => (
        <Arm key={`${a.side}${k}`} {...a} />
      ))}
    </>
  );
};

// ---------------- film ----------------

export const PisangGoreng: React.FC<{ frameOverride?: number; cover?: boolean }> = ({ frameOverride, cover = false }) => {
  const real = useCurrentFrame();
  const frame = frameOverride ?? real;
  const f = twos(frame);
  const cam = camFor(f);
  const scr = (p: V3) => toScreen(cam, p);
  const bowlTag = (dx: number, dy: number, dz: number) => scr(add(BOWL_POS, [dx, dy, dz]));
  const tFlour = bowlTag(0.35, 1.0, 0);
  const tSugar = bowlTag(0.4, 1.0, 0);
  const tSalt = bowlTag(-0.6, 1.4, 0);
  const tWater = bowlTag(0.9, 1.0, 0);
  const tHot = scr(add(WOK_POS, [0.55, 0.6, 1.25]));
  return (
    <AbsoluteFill style={{ backgroundColor: "#f3e6cf" }}>
      <Stage frame={f} cam={cam}>
        <World f={f} cam={cam} />
      </Stage>
      <Vignette />
      {cover ? null : (
        <>
          {/* HOOK */}
          <SoundWord frame={frame} at={16} x={560} y={760} text="kriuk!" />
          <CaptionPatch frame={frame} at={30} out={56} title="Cara bikinnya?" sub="pisang goreng renyah, versi flanel" tilt={-2} />
          {/* 1 */}
          <CaptionPatch frame={frame} at={70} out={146} step={1} title="Kupas & potong" sub="pakai pisang yang sudah matang" />
          {/* 2 */}
          <CaptionPatch frame={frame} at={158} out={266} step={2} title="Bikin adonan" sub="lalu aduk sampai rata" />
          <Tag frame={frame} at={164} out={190} x={tFlour[0]} y={tFlour[1] - 40} text="tepung terigu" />
          <Tag frame={frame} at={192} out={210} x={tSugar[0]} y={tSugar[1] - 40} text="sedikit gula" color="#f6d77a" ink="#5a3a10" />
          <Tag frame={frame} at={208} out={228} x={tSalt[0]} y={tSalt[1] - 40} text="sejumput garam" color="#ffffff" ink="#3f5a8a" dir={-1} />
          <Tag frame={frame} at={220} out={246} x={tWater[0]} y={tWater[1] - 40} text="air" color={PAL.water} ink="#1d4a6a" />
          {/* 3 */}
          <CaptionPatch frame={frame} at={274} out={330} step={3} title="Celup ke adonan" sub="balut semua sisinya" />
          {/* 4 */}
          <CaptionPatch frame={frame} at={340} out={436} step={4} title="Goreng" sub="minyak panas, sampai kuning keemasan" />
          <Tag frame={frame} at={366} out={430} x={tHot[0]} y={tHot[1]} text="awas, panas!" color={PAL.coral} ink="#fff6e6" />
          {/* 5 */}
          <CaptionPatch frame={frame} at={448} out={494} step={5} title="Tiriskan" sub="biar minyaknya turun" />
          {/* 6 */}
          <CaptionPatch frame={frame} at={506} out={536} step={6} title="Sajikan hangat!" sub="enak buat teman ngeteh" />
          <CaptionPatch frame={frame} at={540} title="Selamat mencoba!" sub="mau resep apa lagi?" color="#ef7f6c" ink="#fff6e6" tilt={2} />
          {/* transisi tirai flanel */}
          <FeltWipe frame={frame} mid={CUTS.hook} color="#ef7f6c" label="Pisang Goreng" sub="resep kain flanel" />
          <FeltWipe frame={frame} mid={CUTS.a} color="#8fcdbb" />
          <FeltWipe frame={frame} mid={CUTS.b} color="#f2b83f" />
          <FeltWipe frame={frame} mid={CUTS.c} color="#ef7f6c" />
          <FeltWipe frame={frame} mid={CUTS.d} color="#8fcdbb" />
        </>
      )}
    </AbsoluteFill>
  );
};

/** Sampul 1080x1350: piring pisang goreng, tokoh mengedip, judul bordir. */
export const PisangGorengCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#f3e6cf", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -285, width: 1080, height: 1920 }}>
      <PisangGoreng frameOverride={40} cover />
    </div>
    <CaptionPatch frame={100} at={0} title="Pisang Goreng Kriuk" sub="resep langkah demi langkah" y={300} tilt={-2} />
  </AbsoluteFill>
);
