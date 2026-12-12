import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { lerp, ramp, stepped } from "../../../core/ease";
import { K, SMALL, TITLE } from "../kit/palette";
import { ANKLE, arc, armIK, GROUND, headPoint, kf, legIK, Person, plant, Pose, Pt, runLegs, talkAt } from "../kit/rig";
import { KID, MelonHelmet, SheetGhost, VENDOR } from "../kit/people";
import { Cat, CatPose, catGallop, catLeap, catSit, catWalk, Kitten, KitMode } from "../kit/cat";
import { BigText, Cam, Chunk, CoverTitle, Iris, Paint, PaperOverlay, RetroCanvas, StyleLabel, TEXT_Y, World } from "../kit/canvas";
import { AlleySet, Buildings, ScreenSky, StreetRow, WideGround } from "../kit/street";
import { Becak, BecakFront, BoxBack, BoxFront, Cart, Laundry, Parasol, SmallBowl, STALL_MELONS, StallBack, StallFront } from "../kit/stalls";
import { FishBone, Melon } from "../kit/props";
import { Dust, Impact, MotionLines, Shadow, ShockLines, Stars } from "../kit/fx";

/**
 * CERITA CONTOH "Tukang Bakso vs Si Kucing" (34 detik, 1015 frame), hasil akhir yang sudah disetujui.
 *
 * Struktur (pola untuk cerita baru):
 *   1. Posisi x tiap tokoh sebagai FUNGSI WAKTU (vendX, catX, becakX): dipakai pose DAN kamera.
 *   2. Pose per rentang frame (vendorAt, kidAt, catAt): if (t < ...) { ... return p; } berurutan.
 *   3. camAt(frame): kamera per rentang, perpindahan dengan ramp() 20-40 frame.
 *   4. TEXT: frasa teks layar per rentang frame (= potongan VO).
 *   5. Komponen Cerita: t = stepped(frame, 2) untuk SEMUA gerak tokoh (animasi on twos), kamera pakai frame halus.
 *      Urutan gambar: latar, properti belakang, bayangan, tokoh, properti depan, efek.
 *
 * Hook frame 0: si kucing sudah menggigit bakso, Mas Darto kaget besar ("take") dengan peci melompat.
 */
export const CERITA_FRAMES = 1015;
/** Tengah lapak buah (x dunia). */
const STALL = -4250;

/** Kain yang terlepas dan terbang (sesudah Mas Darto salto). */
const FlyingSheet: React.FC<{ t: number }> = ({ t }) => {
  if (t < 314 || t > 352) return null;
  const u = (t - 314) / 38;
  const x = lerp(-2050, -1700, u);
  const y = lerp(700, 120, u);
  const r = lerp(0, 40, u) + Math.sin(t * 0.5) * 10;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d={`M -120 -60 Q 0 ${-100 + Math.sin(t) * 20} 120 -60 L 100 ${80 + Math.sin(t * 0.7) * 20} Q 0 60 -110 90 Z`} fill={K.creamLt} />
      <path d="M -60 -70 L -50 80 M 0 -76 L 0 70 M 60 -70 L 50 80" stroke={K.rust} strokeWidth={12} opacity={0.75} />
    </g>
  );
};

// ---------- becak (menghadap kanan; jok penumpang di depan) ----------
const BECAK0 = -2450;
const becakX = (t: number) => {
  if (t < 326) return BECAK0;
  const u = Math.min(1, (t - 326) / 76);
  return BECAK0 - 1220 * Math.pow(u, 1.55);
};
// =====================================================================
// =========================  KOREOGRAFI  ==============================
// =====================================================================
const VHIP = 1014;
const KHIP = ANKLE - (KID.thigh + KID.shin - 8);

const vb = (x: number, flip: 1 | -1, o: Partial<Pose> = {}): Pose => ({
  x,
  y: VHIP,
  flip,
  sx: 1,
  sy: 1,
  lean: 0,
  head: 0,
  nA: [0, 0],
  fA: [0, 0],
  nL: [0, 0],
  fL: [0, 0],
  nH: "open",
  fH: "fist",
  face: "angry",
  talk: 0,
  hat: 0,
  hatRot: 0,
  ...o,
});

const DARTO_TALK: [number, number][] = [
  [2, 46],
  [218, 262],
  [354, 398],
  [546, 596],
  [704, 772],
];

// posisi x (fungsi waktu kontinu, dipakai juga oleh kamera)
const vendX = (t: number) => {
  if (t < 40) return 500;
  if (t < 200) return 500 - (t - 40) * 10.3;
  if (t < 208) return -1148 + ramp(t, 200, 206) * 24;
  if (t < 312) return lerp(-1124, -2000, (t - 208) / 104);
  if (t < 326) return lerp(-2000, BECAK0 + 150, ramp(t, 312, 326, Easing.inOut(Easing.sin)));
  if (t < 402) return becakX(t) + 150;
  if (t < 432) return lerp(becakX(402) + 150, STALL + 60, ramp(t, 402, 432, Easing.out(Easing.quad)));
  return STALL + 60;
};
const catX = (t: number) => {
  if (t < 24) return 1062;
  if (t < 32) return lerp(1062, 820, (t - 24) / 8);
  if (t < 56) return lerp(820, 150, (t - 32) / 24);
  if (t < 262) return 150 - (t - 56) * 10.85;
  if (t < 272) return lerp(-2085, BECAK0 + 10, (t - 262) / 10);
  if (t < 300) return BECAK0 + 10;
  if (t < 312) return lerp(BECAK0 + 10, -2760, (t - 300) / 12);
  if (t < 388) return lerp(-2760, -4250, (t - 312) / 76);
  if (t < 398) return lerp(-4250, STALL - 250, (t - 388) / 10);
  if (t < 520) return STALL - 250;
  if (t < 536) return lerp(STALL - 250, -4900, (t - 520) / 16);
  return lerp(-4900, -5300, (t - 536) / 10);
};

const vendorAt = (t: number): Pose => {
  const c = VENDOR;
  const talk = talkAt(t, DARTO_TALK);
  // 0-24: TAKE besar sejak frame 0 — mata melotot, peci terlempar, tutup dandang terangkat
  if (t < 24) {
    const p = vb(500, 1, { nH: "lid", fH: "open", face: "take" });
    const snap = ramp(t, 0, 4, Easing.out(Easing.back(2)));
    p.sy = lerp(1.0, 1.1, snap);
    p.sx = lerp(1.04, 0.94, snap);
    p.lean = -6;
    p.head = -8;
    p.x = 500 + (t < 20 ? Math.sin(t * 2.1) * 3 : 0);
    p.nA = [-140, -25];
    p.fA = [140, 20];
    p.hat = kf(t, [
      [0, 130],
      [10, 175],
      [18, 150],
      [24, 0],
    ]);
    p.hatRot = kf(t, [
      [0, -24],
      [12, -32],
      [24, 0],
    ]);
    return plant(c, p, 70, -70);
  }
  // 24-40: berbalik ke kiri, kaki mengangkang, kucing lewat di bawah
  if (t < 40) {
    const p = vb(500, -1, { nH: "lid", face: "angry", talk });
    const k = ramp(t, 24, 32);
    p.y = VHIP + k * 50;
    p.lean = lerp(0, 18, k);
    p.head = -6;
    p.nA = [lerp(-30, 170, k), 20];
    p.fA = [lerp(10, 50, k), -60];
    return plant(c, p, 150, -150);
  }
  // 40-200: mengejar ke kiri; 112-134 menerkam dan meleset
  if (t < 200) {
    const x = vendX(t);
    if (t >= 112 && t < 134) {
      const p = vb(x, -1, { nH: "claw", fH: "claw", face: t < 120 ? "angry" : "take" });
      const k = ramp(t, 112, 118, Easing.out(Easing.cubic));
      const back = ramp(t, 126, 134);
      p.lean = lerp(16, 46, k) - back * 30;
      p.y = VHIP + 60 + k * 60 - back * 80;
      p.head = -10;
      p.nA = [lerp(150, -96, k), lerp(20, -6, k)];
      p.fA = [lerp(-20, -88, k), lerp(-60, -10, k)];
      if (t >= 120) {
        p.nH = "fist";
        p.fH = "fist";
      }
      return plant(c, p, lerp(150, 260, k), lerp(-150, -300, k));
    }
    const ph = (t - 40) * 0.45;
    const p = vb(x, -1, { nH: "lid", fH: "fist", face: "angry", talk });
    p.y = 1034 - Math.abs(Math.sin(ph)) * 24;
    p.lean = 16;
    p.head = -6;
    p.nA = [165 + Math.sin(ph) * 14, 20];
    p.fA = [-Math.sin(ph) * 50 + 10, -70];
    return runLegs(c, p, ph);
  }
  // 200-208: menabrak kain jemuran
  if (t < 208) {
    const p = vb(vendX(t), -1, { nH: "open", fH: "open", face: "take" });
    p.lean = -10;
    p.sx = 0.92;
    p.sy = 1.04;
    p.nA = [-150, -20];
    p.fA = [150, 10];
    if (t >= 202) p.cover = <SheetGhost c={c} lean={p.lean} ph={1 + t * 0.4} />;
    return plant(c, p, 60, -120);
  }
  // 208-312: lari membabi buta berselubung kain
  if (t < 312) {
    const x = vendX(t);
    const ph = (t - 208) * 0.55;
    const p = vb(x, -1, { nH: "open", fH: "open", face: "take", talk });
    p.y = 1034 - Math.abs(Math.sin(ph)) * 30;
    p.lean = 8 + Math.sin(t * 0.18) * 10;
    p.head = Math.sin(t * 0.2) * 8;
    p.nA = [-100 + Math.sin(ph) * 10, -6];
    p.fA = [-84 - Math.sin(ph) * 10, -12];
    p.cover = <SheetGhost c={c} lean={p.lean} ph={1 + t * 0.45} />;
    return runLegs(c, p, ph, 150, 120);
  }
  // 312-326: tersandung pijakan becak, salto, mendarat duduk di jok menghadap kanan
  if (t < 326) {
    const u = ramp(t, 312, 326, Easing.inOut(Easing.sin));
    const p = vb(vendX(t), u < 0.5 ? -1 : 1, { nH: "open", fH: "open", face: "take" });
    p.y = lerp(1034, 1395, u) - Math.sin(u * Math.PI) * 360;
    p.rot = u < 0.5 ? u * 360 : -(1 - u) * 360;
    p.nA = [-150, -30];
    p.fA = [150, 30];
    p.nL = [-120, 140];
    p.fL = [-100, 120];
    return p;
  }
  // 326-402: duduk di becak yang meluncur mundur
  if (t < 402) {
    const bx = becakX(t);
    const bump = Math.floor(t / 4) % 2 ? -8 : 0;
    const p = vb(bx + 150, 1, { nH: "fist", fH: "open", face: "take", talk });
    p.y = 1390 + bump;
    p.lean = -12;
    p.head = -6 + bump;
    p.hat = t > 340 ? 14 + bump * 2 : 0;
    p.nA = armIK(c, p, bx + 300, 1404, 1);
    p.fA = [150 + Math.sin(t * 0.9) * 22, 30 + Math.sin(t * 0.7) * 30];
    p.nL = legIK(c, p.x, p.y, 1, bx + 340, 1552, true);
    p.fL = legIK(c, p.x, p.y, 1, bx + 320, 1552, false);
    return p;
  }
  // 402-432: terlempar melewati lapak, salto mundur, nyungsep kepala dulu ke tumpukan semangka
  if (t < 432) {
    const u = ramp(t, 402, 432, Easing.linear);
    const p = vb(vendX(t), 1, { nH: "open", fH: "open", face: "take" });
    p.y = lerp(1390, 1000, u) - Math.sin(u * Math.PI) * 620;
    p.rot = lerp(0, -540, Easing.out(Easing.quad)(u));
    p.nA = [-160 + Math.sin(t) * 20, -20];
    p.fA = [160, 20];
    p.nL = [-60 + Math.sin(t * 0.8) * 30, 40];
    p.fL = [-20, 60];
    return p;
  }
  // 432-446: kaki mencuat dari tumpukan buah, menendang-nendang
  if (t < 446) {
    const p = vb(STALL + 60, 1, { face: "take" });
    p.y = 1000;
    p.rot = 180;
    const k = Math.sin(t * 0.9);
    p.nL = [k * 22, 14 + k * 20];
    p.fL = [-k * 22, 14 - k * 20];
    p.nA = [0, 0];
    p.fA = [0, 0];
    return p;
  }
  // 446-540: berdiri di balik lapak memakai helm semangka, pusing
  if (t < 540) {
    const pop = ramp(t, 446, 452, Easing.out(Easing.back(2.5)));
    const p = vb(STALL + 60, t < 518 ? 1 : -1, { hatNode: <MelonHelmet />, face: t < 518 ? "dazed" : "angry", nH: "open", fH: "open" });
    p.y = VHIP + (1 - pop) * 300;
    p.sy = lerp(0.85, 1, pop);
    p.lean = Math.sin(t * 0.25) * 7;
    p.head = Math.sin(t * 0.3) * 8;
    p.nA = [-20 + Math.sin(t * 0.2) * 6, -20];
    p.fA = [26, -30];
    if (t >= 518) {
      p.nA = [-100, -10];
      p.nH = "point";
      p.fA = [30, -60];
      p.fH = "fist";
      p.talk = 0.5;
    }
    return plant(c, p, 60, -60);
  }
  // ---- GANG ----
  // 540-600: mengendap-endap, tangan siap menerkam
  if (t < 600) {
    const u = (t - 540) / 60;
    const x = lerp(1500, 820, u);
    const ph = (t - 540) * 0.22;
    const p = vb(x, -1, { nH: "claw", fH: "claw", face: "sly", talk });
    p.lean = 26;
    p.head = -14;
    p.y = 1010 - Math.abs(Math.sin(ph)) * 30;
    p.nA = [-118 + Math.sin(ph) * 8, -50];
    p.fA = [-104 - Math.sin(ph) * 8, -40];
    return runLegs(c, p, ph, 130, 170);
  }
  // 600-700: melihat anak-anak kucing; tangan perlahan turun, wajah melunak
  if (t < 700) {
    const k = ramp(t, 640, 690);
    const p = vb(820, -1, { nH: k > 0.5 ? "open" : "claw", fH: k > 0.5 ? "open" : "claw", face: t < 606 ? "sly" : t < 650 ? "take" : t < 668 ? "look" : "soft" });
    p.lean = lerp(26, 6, ramp(t, 606, 616));
    p.head = lerp(-14, 6, ramp(t, 606, 616)) + k * 8;
    p.y = 1010 - (t >= 606 && t < 614 ? 30 : 0);
    p.nA = [lerp(-118, -14, k), lerp(-50, -20, k)];
    p.fA = [lerp(-104, 20, k), lerp(-40, -30, k)];
    return plant(c, p, 90, -110);
  }
  // 700-783: berjongkok, tangan di dada: "Oalah... anakmu, toh."
  if (t < 783) {
    const k = ramp(t, 700, 714);
    const p = vb(lerp(820, 760, k), -1, { nH: "flat", fH: "open", face: "soft", talk });
    p.y = VHIP + k * 260;
    p.lean = lerp(6, 22, k);
    p.head = 12;
    p.nA = armIK(c, p, p.x - 30, p.y - 300, 1);
    p.fA = [lerp(20, -40, k), lerp(-30, -50, k)];
    return plant(c, p, lerp(90, 170, k), lerp(-110, -60, k));
  }
  // ---- KEMBALI DI GEROBAK ----
  // 783-888: berdiri bangga di depan gerobak, pelanggan kecil makan
  if (t < 888) {
    const p = vb(470, 1, { nH: "flat", fH: "fist", face: t < 850 ? "happy" : "soft", talk: 0 });
    p.lean = -4;
    p.head = -6 + Math.sin(t * 0.15) * 2;
    p.y = VHIP - Math.abs(Math.sin(t * 0.12)) * 4;
    p.nA = armIK(c, p, p.x + 40, p.y - 300, 1);
    p.fA = armIK(c, p, p.x - 60, p.y - 20, 1);
    return plant(c, p, 70, -60);
  }
  // 888-955: menagih bayaran — telapak menengadah; si kucing menjatuhkan tulang ikan
  const p = vb(470, 1, { nH: t < 918 ? "flat" : "bone", fH: "fist", face: t < 918 ? "look" : t < 930 ? "take" : "look" });
  p.lean = -4;
  p.head = t < 918 ? -16 : -4;
  p.nA = armIK(c, p, PALM[0], PALM[1], 1);
  p.fA = armIK(c, p, p.x - 60, p.y - 20, 1);
  if (t >= 918 && t < 930) {
    p.sy = 1.04;
    p.hat = 40;
  }
  return plant(c, p, 70, -60);
};
const PALM: Pt = [700, 880];

const kidAt = (t: number): Pose => {
  const c = KID;
  const p: Pose = { x: 170, y: KHIP, flip: 1, sx: 1, sy: 1, lean: 8, head: -4, nA: [-112, -8], fA: [-50, -60], nL: [0, 0], fL: [0, 0], nH: "point", fH: "bowl", face: "gasp", talk: 0, hat: 0, hatRot: 0 };
  let fn: Pt = [p.x + 30, ANKLE];
  let ff: Pt = [p.x - 30, ANKLE];
  if (t < 783) {
    // adegan awal: kaget menunjuk, lalu melompat saat kucing lewat
    if (t >= 40 && t < 58) {
      const k = Math.sin(((t - 40) / 18) * Math.PI);
      const up = Math.max(0, k) * 80;
      p.y = KHIP - up;
      p.nH = "open";
      p.nA = [-170, -20];
      p.fA = [-150, -30];
      fn = [p.x + 30, ANKLE - up * 1.1];
      ff = [p.x - 30, ANKLE - up * 1.1];
    }
  } else {
    // akhir: tertawa
    p.face = "laugh";
    p.talk = (Math.sin(t * 0.9) + 1) / 2;
    p.y = KHIP - Math.abs(Math.sin(t * 0.35)) * 12;
    p.lean = -6;
    p.head = -14;
    p.nA = t >= 918 ? [-112, -8] : [-30, -100];
    p.nH = t >= 918 ? "point" : "fist";
    p.fA = [-30, -100];
    p.fH = "fist";
  }
  p.nL = legIK(c, p.x, p.y, p.flip, fn[0], fn[1], true);
  p.fL = legIK(c, p.x, p.y, p.flip, ff[0], ff[1], false);
  return p;
};

// ---------- kucing ----------
const CL = 190;

const catAt = (t: number): CatPose | null => {
  if (t < 24) {
    // menjulur, gigit bakso, lalu membeku tertangkap basah
    const p = catWalk(1062, 1140, -1, 0, 0.4);
    const reach = kf(t, [
      [0, 1],
      [8, 1],
      [12, 0],
    ]);
    p.tilt = lerp(0, 22, reach);
    p.rise = t >= 12 ? 104 : lerp(80, 70, reach);
    p.feet = [
      [-CL / 2 + 28, 0],
      [CL / 2 - 34, 0],
      [-CL / 2 + 36, 0],
      [CL / 2 - 26, 0],
    ];
    p.head = t >= 12 ? [4, -8, -8] : [lerp(0, 40, reach), lerp(0, 50, reach), lerp(0, 34, reach)];
    p.meat = t >= 4;
    p.eye = t >= 12 ? "wide" : "n";
    p.tail = t >= 12 ? [178, 0, 0] : [140, -20, -30 + Math.sin(t) * 10];
    return p;
  }
  if (t < 32) {
    const u = (t - 24) / 8;
    const [x, y] = arc([1062, 1140], [820, GROUND], u, 60);
    return catLeap(x, y, -1, u, true);
  }
  if (t < 112 || (t >= 128 && t < 262)) return catGallop(catX(t), GROUND, t, -1);
  if (t < 128) {
    const u = (t - 112) / 16;
    const p = catLeap(catX(t), GROUND - Math.sin(u * Math.PI) * 240, -1, u, false);
    p.eye = "smug";
    return p;
  }
  if (t < 272) {
    const u = (t - 262) / 10;
    const [x, y] = arc([-2085, GROUND], [BECAK0 + 10, 1118], u, 160);
    return catLeap(x, y, -1, u, false);
  }
  if (t < 300) {
    // duduk santai di atas kap becak, mengejek
    const p = catSit(BECAK0 + 10, 1118, 1, t, t < 286 ? "smug" : "n", true);
    return p;
  }
  if (t < 312) {
    const u = (t - 300) / 12;
    const [x, y] = arc([BECAK0 + 10, 1118], [-2760, GROUND], u, 140);
    return catLeap(x, y, -1, u, true);
  }
  if (t < 388) return catGallop(catX(t), GROUND, t, -1);
  if (t < 398) {
    const u = (t - 388) / 10;
    const [x, y] = arc([-4250, GROUND], [STALL - 250, 560], u, 200);
    return catLeap(x, y, -1, u, false);
  }
  if (t < 520) return catSit(STALL - 250, 562, 1, t, t < 446 ? "wide" : "smug", true);
  if (t < 536) {
    const u = (t - 520) / 16;
    const [x, y] = arc([STALL - 250, 562], [-4900, GROUND], u, 80);
    return catLeap(x, y, -1, u, true);
  }
  if (t < 540) return catGallop(catX(t), GROUND, t, -1);
  // ---- GANG ----
  if (t < 600) return null;
  if (t < 640) {
    // menaruh bakso di depan kardus
    const p = catWalk(480, GROUND, -1, 0, 0.6);
    const k = kf(t, [
      [600, 0.4],
      [606, 1],
      [620, 1],
      [632, 0],
    ]);
    p.head = [lerp(0, 40, k), lerp(0, 60, k), lerp(0, 40, k)];
    p.tilt = lerp(0, 16, k);
    p.meat = t < 608;
    p.tail = [130, -20, -20 + Math.sin(t * 0.4) * 20];
    return p;
  }
  if (t < 783) {
    // duduk menghadap Mas Darto, mata memelas lalu terpejam lega
    const p = catSit(480, GROUND, 1, t, t < 700 ? "wide" : "shut", false);
    p.head = [-6, -10, t < 700 ? 20 : 34];
    return p;
  }
  // ---- GEROBAK ----
  if (t < 840) {
    // makan dari mangkuk di meja gerobak (sah, dikasih)
    const p = catWalk(1062, 1140, -1, 0, 0.4);
    const k = 0.75 + (Math.floor(t / 6) % 2) * 0.25;
    p.tilt = lerp(0, 22, k);
    p.rise = lerp(80, 70, k);
    p.feet = [
      [-CL / 2 + 28, 0],
      [CL / 2 - 34, 0],
      [-CL / 2 + 36, 0],
      [CL / 2 - 26, 0],
    ];
    p.head = [lerp(0, 40, k), lerp(0, 50, k), lerp(0, 34, k)];
    p.eye = "shut";
    p.tail = [140, -20, -30 + Math.sin(t * 0.3) * 20];
    return p;
  }
  return null; // sesudah 840: lompat ke peci (digambar oleh rider)
};

/** Kucing di atas peci (bingkai peci). Saat 900-918 menunduk menjatuhkan tulang ikan. */
const riderAt = (t: number): CatPose => {
  const p = catSit(0, 4, -1, t, Math.floor(t / 4) % 2 ? "smug" : "shut", false);
  p.tilt = -40;
  p.head = [-6, -10, 34];
  if (t >= 896 && t < 918) {
    // condong ke depan (arah wajah Mas Darto), tulang di mulut lalu dilepas
    p.tilt = -20;
    p.head = [20, 30, 50];
    p.eye = "smug";
  }
  if (t >= 930) p.eye = "smug";
  return p;
};
const catJumpToHat = (t: number, hat: Pt): CatPose | null => {
  if (t < 840 || t >= 856) return null;
  const u = ramp(t, 840, 856, Easing.inOut(Easing.sin));
  const [x, y] = arc([1062, 1140], hat, u, 260);
  const p = catLeap(x, y, -1, u, false);
  p.meat = false;
  return p;
};

/** Anak kucing: posisi & mode per waktu (dunia gang). */
const kittensAlley = (t: number): { x: number; y: number; face: 1 | -1; mode: KitMode; body: boolean }[] => {
  const pops = [602, 606, 610];
  const homes: [number, number][] = [
    [190, 1536],
    [260, 1530],
    [330, 1538],
  ];
  const eat: [number, number, 1 | -1][] = [
    [220, GROUND, 1],
    [400, GROUND, -1],
    [300, GROUND - 4, 1],
  ];
  return [0, 1, 2].map((i) => {
    if (t < pops[i]) return { x: homes[i][0], y: homes[i][1] + 80, face: 1 as const, mode: "peek" as KitMode, body: false };
    if (t < 616 + i * 4) {
      const k = ramp(t, pops[i], pops[i] + 4, Easing.out(Easing.back(2)));
      return { x: homes[i][0], y: homes[i][1] + 80 - k * 80, face: 1 as const, mode: "mew" as KitMode, body: false };
    }
    if (t < 630 + i * 4) {
      const u = ramp(t, 616 + i * 4, 630 + i * 4);
      const [x, y] = arc([homes[i][0], homes[i][1] + 40], [eat[i][0], eat[i][1]], u, 90);
      return { x, y, face: eat[i][2], mode: "mew" as KitMode, body: true };
    }
    return { x: eat[i][0], y: eat[i][1], face: eat[i][2], mode: (t >= 700 && t < 730 ? "look" : "eat") as KitMode, body: true };
  });
};

// ---------- kamera ----------
const CY = 860; // kepala tokoh di bawah plate teks
const camAt = (f: number): Cam => {
  // ---- jalan ----
  if (f < 40) {
    const s = lerp(1.08, 1.0, ramp(f, 0, 8, Easing.out(Easing.cubic)));
    const shake = f < 20 ? Math.sin(f * 2.6) * 6 : 0;
    return { cx: 640 + shake, cy: 780, s };
  }
  if (f < 70) {
    const k = ramp(f, 40, 70);
    return { cx: lerp(640, (vendX(f) + catX(f)) / 2, k), cy: lerp(780, CY, k), s: lerp(1, 0.82, k) };
  }
  if (f < 200) return { cx: (vendX(f) + catX(f)) / 2, cy: CY, s: 0.82 };
  if (f < 312) {
    const k = ramp(f, 200, 230);
    const base = (vendX(200) + catX(200)) / 2;
    const fol = vendX(f) - 220;
    const shake = f >= 200 && f < 210 ? Math.sin(f * 3) * 10 : 0;
    return { cx: lerp(base, fol, k) + shake, cy: CY, s: 0.82 };
  }
  if (f < 402) {
    const k = ramp(f, 312, 330);
    const shake = f >= 312 && f < 318 ? Math.sin(f * 3) * 10 : 0;
    return { cx: lerp(vendX(312) - 220, becakX(f) - 120, k) + shake, cy: lerp(CY, 960, k), s: 0.82 };
  }
  if (f < 446) {
    const k = ramp(f, 402, 420);
    const shake = f >= 402 && f < 412 ? Math.sin(f * 3.2) * 14 : 0;
    return { cx: lerp(becakX(402) - 120, STALL - 20, k) + shake, cy: lerp(960, CY, k), s: lerp(0.82, 0.86, k) };
  }
  if (f < 540) {
    const k = ramp(f, 446, 500, Easing.out(Easing.cubic));
    return { cx: lerp(STALL - 20, STALL - 90, k), cy: lerp(CY, 820, k), s: lerp(0.86, 0.95, k) };
  }
  // ---- gang ----
  if (f < 600) {
    const x = lerp(1500, 820, (f - 540) / 60);
    return { cx: x - 160, cy: 860, s: 0.9 };
  }
  if (f < 640) {
    // close-up kardus: anak-anak kucing muncul
    const k = ramp(f, 600, 640);
    return { cx: lerp(330, 360, k), cy: 1540, s: lerp(1.75, 1.68, k) };
  }
  if (f < 700) {
    const k = ramp(f, 640, 700);
    return { cx: lerp(540, 560, k), cy: 860, s: lerp(0.9, 0.92, k) };
  }
  if (f < 783) {
    const k = ramp(f, 700, 730);
    return { cx: lerp(560, 520, k), cy: lerp(860, 1040, k), s: lerp(0.92, 1.1, k) };
  }
  // ---- gerobak ----
  if (f < 888) return { cx: 640, cy: 815, s: lerp(0.9, 0.93, ramp(f, 783, 888)) };
  const k = ramp(f, 888, 920);
  return { cx: lerp(640, 620, k), cy: lerp(815, 740, k), s: lerp(0.93, 1.0, k) };
};

// ---------- teks besar per frasa VO ----------

const TEXT: Chunk[] = [
  [0, 25, "WOY!", TEXT_Y],
  [25, 56, "BAKSOKU!", TEXT_Y],
  [56, 85, "Kabar siang ini:", TEXT_Y],
  [85, 118, "bakso Mas Darto", TEXT_Y],
  [118, 156, "DIBAWA KABUR!", TEXT_Y],
  [156, 192, "Rintangan pertama:", TEXT_Y],
  [192, 218, "JEMURAN!", TEXT_Y],
  [218, 236, "Lho, lho!", TEXT_Y],
  [236, 268, "Kok gelap?!", TEXT_Y],
  [268, 300, "Rintangan kedua:", TEXT_Y],
  [300, 352, "becak tanpa sopir!", TEXT_Y],
  [352, 404, "Remnya manaaa?!", TEXT_Y],
  [404, 440, "BRAAAK!", TEXT_Y],
  [440, 471, "Tiga tabrakan", TEXT_Y],
  [471, 510, "dalam sepuluh detik.", TEXT_Y],
  [510, 542, "REKOR!", TEXT_Y],
  [545, 569, "Kena kau...", TEXT_Y],
  [569, 612, "sekarang...", TEXT_Y],
  [615, 640, "Ternyata...", TEXT_Y],
  [640, 664, "baksonya buat", TEXT_Y],
  [664, 700, "tiga anaknya.", TEXT_Y],
  [702, 736, "Oalah...", TEXT_Y],
  [736, 781, "anakmu, toh.", TEXT_Y],
  [783, 813, "Sejak hari itu,", TEXT_Y],
  [813, 842, "Mas Darto punya", TEXT_Y],
  [842, 888, "empat pelanggan tetap...", TEXT_Y],
  [888, 915, "...yang tidak", TEXT_Y],
  [915, 953, "pernah bayar.", TEXT_Y],
];

// ---------- penutup ----------
const Closing: React.FC<{ f: number }> = ({ f }) => {
  const a = f - 955;
  const s = stepped(a, 2);
  const pop = (d: number) => interpolate(s, [d, d + 6], [0.5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  const tail = Math.sin(s * 0.3) * 20;
  return (
    <g>
      <rect width={1080} height={1920} fill={K.cream} />
      {Array.from({ length: 16 }).map((_, i) => (
        <path key={i} d={`M 540 900 L ${540 + Math.cos(((i * 22.5 + s * 0.6) * Math.PI) / 180) * 1600} ${900 + Math.sin(((i * 22.5 + s * 0.6) * Math.PI) / 180) * 1600} L ${540 + Math.cos(((i * 22.5 + 11 + s * 0.6) * Math.PI) / 180) * 1600} ${900 + Math.sin(((i * 22.5 + 11 + s * 0.6) * Math.PI) / 180) * 1600} Z`} fill={i % 2 ? K.ochreLt : K.creamLt} opacity={0.7} />
      ))}
      <g transform={`translate(540 560) scale(${pop(0)})`}>
        <rect x={-480} y={-190} width={960} height={380} rx={26} fill={K.navy} />
        <rect x={-462} y={-172} width={924} height={344} rx={18} fill="none" stroke={K.ochreLt} strokeWidth={5} />
        <text x={0} y={-62} textAnchor="middle" fontFamily={TITLE} fontSize={78} fill={K.creamLt}>
          Mau bikin video
        </text>
        <text x={0} y={30} textAnchor="middle" fontFamily={TITLE} fontSize={78} fill={K.creamLt}>
          kayak gini
        </text>
        <text x={0} y={122} textAnchor="middle" fontFamily={TITLE} fontSize={78} fill={K.ochreLt}>
          dari ketikan?
        </text>
      </g>
      <g transform={`translate(540 940) scale(${pop(6)}) rotate(-2)`}>
        <rect x={-480} y={-100} width={960} height={200} rx={26} fill={K.rust} />
        <text x={0} y={-10} textAnchor="middle" fontFamily={TITLE} fontSize={76} fill={K.creamLt}>
          Komen MAU,
        </text>
        <text x={0} y={66} textAnchor="middle" fontFamily={SMALL} fontWeight={700} fontSize={58} fill={K.creamLt}>
          link aku kirim ke DM
        </text>
      </g>
      <g transform={`translate(540 1150) scale(${pop(12)})`}>
        <rect x={-470} y={-44} width={940} height={84} rx={42} fill={K.creamLt} stroke={K.navy} strokeWidth={4} />
        <text x={0} y={14} textAnchor="middle" fontFamily={SMALL} fontWeight={700} fontSize={40} fill={K.navy}>
          Dibuat dari 1 cerita yang diketik ·{" "}
          <tspan fontWeight={700} fontSize={46} fill={K.rust}>
            TypeMotion
          </tspan>
        </text>
      </g>
      {/* si kucing, mengunyah */}
      <g transform="translate(540 1420) scale(1.3)">
        <Cat p={{ ...catSit(0, 0, -1, s, Math.floor(s / 4) % 2 ? "smug" : "shut", true), tail: [40 + tail, 30, 20] }} />
      </g>
    </g>
  );
};

// =====================================================================
// =========================  KOMPOSISI  ===============================
// =====================================================================
export const Cerita: React.FC = () => {
  const frame = useCurrentFrame();
  const t = stepped(frame, 2);
  const cam = camAt(frame);
  const world: "street" | "alley" | "cart" | "end" = frame < 540 ? "street" : frame < 783 ? "alley" : frame < 955 ? "cart" : "end";

  const vend = vendorAt(t);
  const kid = kidAt(t);
  const cat = catAt(t);
  const hatPt = headPoint(VENDOR, vend, 6, -216);
  if (world === "cart" && t >= 856) vend.rider = <Cat p={riderAt(t)} />;
  const jumper = world === "cart" ? catJumpToHat(t, hatPt) : null;
  const shock = headPoint(VENDOR, vend, 20, -130);
  const roll = (becakX(t) - BECAK0) * -0.6;

  // tulang ikan jatuh dari mulut kucing ke telapak
  const bone =
    world === "cart" && t >= 904 && t < 918
      ? (() => {
          const from = headPoint(VENDOR, vend, 70, -300);
          const u = ramp(t, 904, 918, Easing.in(Easing.quad));
          return { x: lerp(from[0], PALM[0], u), y: lerp(from[1], PALM[1] + 20, u), r: u * 200 };
        })()
      : null;

  const irisR = frame >= 770 && frame < 783 ? lerp(1200, 0, ramp(frame, 770, 782)) : frame >= 783 && frame < 796 ? lerp(0, 1200, ramp(frame, 783, 795)) : frame >= 940 && frame < 955 ? lerp(1200, 0, ramp(frame, 940, 954)) : -1;

  return (
    <RetroCanvas>
      <Paint>
        {world === "street" && (
          <>
            <ScreenSky cx={cam.cx} />
            <World cam={cam}>
              <StreetRow />
              <Buildings />
              <WideGround />
              <Cart balls={t >= 4 ? 2 : 3} lidOff t={t} />
              <Laundry t={t} sheetOn={t < 202} hit={200} />
              <Becak bx={becakX(t)} roll={roll} />
              <Parasol x={STALL - 250} t={t} hit={402} />
              <StallBack x={STALL} t={t} hit={402} />
              <Shadow x={kid.x} w={90} />
              <Person c={KID} p={kid} />
              {cat && <Shadow x={cat.x} w={110} o={cat.y >= GROUND - 1 ? 0.4 : 0.15} />}
              {(t < 326 || t >= 446) && <Shadow x={vend.x} w={150} />}
              <Person c={VENDOR} p={vend} />
              <BecakFront bx={becakX(t)} roll={roll} />
              <StallFront x={STALL} t={t} hit={402} />
              {t >= 430 && t < 446 && (
                <g>
                  {(
                    [
                      [-4250, 1252],
                      [-4130, 1252],
                      [-4190, 1172],
                      [-4250, 1096],
                      [-4140, 1100],
                      [-4196, 1030],
                    ] as Pt[]
                  ).map(([x, y], i) => (
                    <Melon key={i} x={x} y={y} r={50} />
                  ))}
                </g>
              )}
              {t >= 446 && (
                <g>
                  {STALL_MELONS.slice(0, 2).map(([x, y], i) => (
                    <Melon key={i} x={STALL + x} y={y} />
                  ))}
                </g>
              )}
              {cat && <Cat p={cat} />}
              <FlyingSheet t={t} />
              <MotionLines x={cat?.x ?? 0} y={GROUND - 20} dir={1} on={!!cat && ((t >= 32 && t < 112) || (t >= 128 && t < 262) || (t >= 312 && t < 388))} />
              <MotionLines x={vend.x + 120} y={1300} dir={1} on={t >= 330 && t < 402} len={1.6} />
              <ShockLines x={shock[0]} y={shock[1]} on={t < 22 || (t >= 122 && t < 130) || (t >= 352 && t < 400)} t={t} />
              <Impact x={vendX(200) - 140} y={520} age={t - 200} />
              <Impact x={-2080} y={1450} age={t - 312} r={0.8} />
              <Impact x={STALL + 180} y={1350} age={t - 402} r={1.3} />
              <Impact x={STALL + 40} y={1150} age={t - 432} r={0.9} />
              <Dust x={vend.x + 60} y={GROUND} age={t - 40} />
              <Dust x={vend.x + 60} y={GROUND} age={t - 134} />
              <Dust x={vend.x + 40} y={GROUND} age={t - 230} />
              {t >= 446 && t < 518 && <Stars x={headPoint(VENDOR, vend, 8, -240)[0]} y={headPoint(VENDOR, vend, 8, -240)[1]} t={t} />}
            </World>
          </>
        )}
        {world === "alley" && (
          <World cam={cam}>
            <AlleySet />
            <BoxBack />
            {kittensAlley(t).map((k, i) => (!k.body ? <Kitten key={i} x={k.x} y={k.y} face={k.face} i={i} mode={k.mode} t={t} body={false} /> : null))}
            <BoxFront />
            {t >= 606 && t < 640 && <circle cx={lerp(560, 310, ramp(t, 606, 612))} cy={GROUND - 18} r={18} fill={K.meat} />}
            {t >= 640 && (
              <g>
                <circle cx={310} cy={GROUND - 16} r={Math.max(6, 18 - (t - 640) * 0.12)} fill={K.meat} />
              </g>
            )}
            {kittensAlley(t).map((k, i) => (k.body ? <Kitten key={i} x={k.x} y={k.y} face={k.face} i={i} mode={k.mode} t={t} /> : null))}
            {cat && <Shadow x={cat.x} w={100} />}
            {cat && <Cat p={cat} />}
            <Shadow x={vend.x} w={150} />
            <Person c={VENDOR} p={vend} />
            <ShockLines x={shock[0]} y={shock[1]} on={t >= 606 && t < 622} t={t} />
          </World>
        )}
        {world === "cart" && (
          <>
            <ScreenSky cx={cam.cx} />
            <World cam={cam}>
              <Buildings />
              <WideGround />
              <Cart balls={t < 840 ? 3 - Math.min(2, Math.floor((t - 783) / 24)) : 1} lidOff t={t} />
              <Shadow x={kid.x} w={90} />
              <Person c={KID} p={kid} />
              <Shadow x={vend.x} w={150} />
              {cat && <Cat p={cat} />}
              <Person c={VENDOR} p={vend} />
              {jumper && <Cat p={jumper} />}
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  <SmallBowl x={700 + i * 130} balls={1} />
                  <g transform={`translate(${630 + i * 130} ${GROUND}) scale(1.25)`}>
                    <Kitten x={0} y={0} face={1} i={i} mode={t >= 918 && t < 940 ? "look" : "eat"} t={t + i * 3} />
                  </g>
                </g>
              ))}
              {bone && (
                <g transform={`translate(${bone.x} ${bone.y}) rotate(${bone.r})`}>
                  <FishBone />
                </g>
              )}
              <Impact x={PALM[0] + 10} y={PALM[1] - 10} age={t - 918} r={0.5} />
            </World>
          </>
        )}
      </Paint>

      {world !== "end" && <PaperOverlay />}
      {irisR >= 0 && <Iris r={irisR} />}
      {world === "end" && (
        <Paint>
          <Closing f={frame} />
        </Paint>
      )}
      {world === "end" && <PaperOverlay light />}

      {world !== "end" && <StyleLabel text="TypeMotion · kartun retro 50an" w={430} />}
      {world !== "end" && <BigText f={frame} chunks={TEXT} />}
    </RetroCanvas>
  );
};

// =====================================================================
// =========================  SAMPUL 1080x1350  ========================
// =====================================================================
/** Still Sampul: momen hook (kucing menggigit bakso, Mas Darto kaget) + judul besar + nama gaya. */
export const CeritaSampul: React.FC = () => {
  const t = 10;
  const vend = vendorAt(t);
  const kid = kidAt(t);
  const cat = catAt(t);
  const shock = headPoint(VENDOR, vend, 20, -130);
  const cam: Cam = { cx: 660, cy: 642, s: 0.6 };
  return (
    <RetroCanvas height={1350}>
      <Paint>
        <rect width={1080} height={1350} fill="url(#sky)" />
        <World cam={cam} midY={675}>
          <Buildings />
          <WideGround />
          <Cart balls={2} lidOff t={t} />
          <Shadow x={kid.x} w={90} />
          <Person c={KID} p={kid} />
          <Shadow x={vend.x} w={150} />
          <Person c={VENDOR} p={vend} />
          {cat && <Cat p={cat} />}
          <ShockLines x={shock[0]} y={shock[1]} on t={t} />
        </World>
      </Paint>
      <PaperOverlay height={1350} />
      <CoverTitle lines={["Tukang Bakso", "vs Si Kucing"]} ribbon="KARTUN RETRO 50AN" y={30} size={92} />
    </RetroCanvas>
  );
};
