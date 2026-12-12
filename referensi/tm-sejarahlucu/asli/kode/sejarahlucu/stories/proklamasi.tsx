/**
 * Cerita contoh "Naskah di Tong Sampah" (35 dtk, 1051 frame, 30 fps). Fakta dicek dua sumber (lihat naskah.md).
 *
 * Beat (frame):
 *   S1    0-96   HOOK: gumpalan kertas terbang masuk tong sampah (PLUK!), kertasnya bangkit: "Proklamasi". Putar mundur.
 *   S2   97-220  Peta Jawa bagian barat: 16 Agustus 1945, mobil ke Rengasdengklok; malamnya kembali ke Jakarta.
 *   S3  221-347  Rumah Laksamana Maeda malam hari -> di dalam: Soekarno menulis konsep, Hatta & Achmad Soebardjo ikut.
 *   S4  348-476  Sayuti Melik mengetik; label "PINJAMAN"; perwira Angkatan Laut Jerman melongok.
 *   S5  477-615  Close-up ketikan "tahoen 05" dilingkari; kalender: 2605 = 1945.
 *   S6  616-733  Ketikan ditandatangani; tulisan tangan diremas -> dilempar ke tong (callback hook).
 *   S7  734-865  B.M. Diah mengendap, memungut, menyimpan; kalender berputar 1945 -> 1992, rambutnya memutih.
 *   S8  866-945  PUNCHLINE: naskah di lemari arsip, tong sampah dapat medali.
 *   CTA 946-1050 kartu penutup (3,5 dtk).
 * Waktu kata = waktu VO (out/sejarahlucu/cerita/suara/timing.json).
 */
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { BIG, C, W } from "../kit/palette";
import { Boil, Stage } from "../kit/ink";
import { Person, toLocal, walk } from "../kit/person";
import { Basket, Calendar, Car, Flag, House, Medal, PaperBall, Pen, Sheet, SpeedLines, Star, Table, Typewriter, Vitrine } from "../kit/props";
import { Compass, Hill, Land, JAWA_BARAT, MapLabel, MapSheet, Pin, proj, Route, along, Curve } from "../kit/map";
import { NightSky, Room } from "../kit/set";
import { Badge, Bubble, cap, Caption, Cta, NameTag, Sfx, Stamp } from "../kit/text";
import { Burst, camKeys, Iris, popIn, Rewind, roomCam, shake, Swipe } from "../kit/camera";
import { hash, P, pulse, qPoint } from "../kit/util";
import { DIAH, HATTA, PEMUDA, PERWIRA_JERMAN, SAYUTI, SOEBARDJO, SOEKARNO } from "./cast-1945";

export const CERITA_FRAMES = 1051;

const r = (f: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

// ---------------------------------------------------------------- S1 HOOK
const BASKET1 = { x: 600, y: 1390, s: 1.35 };
const ballFlight = (f: number): { p: P; rot: number; inAir: boolean } => {
  const t = (f + 4) / 16;
  if (t < 1) return { p: qPoint({ x: 150, y: 1050 }, { x: 380, y: 760 }, { x: 600, y: 1110 }, Math.max(0, t)), rot: f * 28, inAir: true };
  return { p: { x: 600 + Math.sin(f * 0.4) * 3 * Math.max(0, 1 - (f - 12) / 20), y: 1112 }, rot: 330, inAir: false };
};
const S1: React.FC<{ f: number }> = ({ f }) => {
  const b = ballFlight(f);
  const rise = r(f, 54, 74, Easing.out(Easing.back(1.4)));
  const camT = camKeys(f, [
    [0, 560, 1150, 1.25],
    [18, 560, 1150, 1.25],
    [48, 600, 1110, 1.45],
    [80, 600, 1100, 1.5],
  ], 540, 1150);
  const arm = r(f, 0, 12);
  return (
    <g transform={shake(f, 12, 12, 10)}>
      <g transform={camT}>
        <Boil f={f}>
          <Room f={f} floorY={1330} />
          <Basket {...BASKET1} squash={pulse(f, 13, 6)} />
          {/* naskah bangkit dari tong */}
          {rise > 0.01 ? (
            <g transform={`translate(600 ${1110 - rise * 190}) rotate(${(1 - rise) * 30 + Math.sin(f * 0.15) * 3}) scale(${0.25 + rise * 0.75})`}>
              <Sheet kind="hand" title="Proklamasi" lines={6} />
            </g>
          ) : null}
          {rise < 0.6 ? (
            <g opacity={1 - rise * 1.6}>
              {b.inAir ? <SpeedLines x={b.p.x} y={b.p.y} ang={-50 + f * 3} len={110} o={0.8} /> : null}
              <PaperBall x={b.p.x} y={b.p.y} r={b.rot} s={1.2} open={r(f, 40, 54)} />
            </g>
          ) : null}
          {/* lengan pelempar dari kiri layar (tanpa wajah) */}
          {arm < 1 ? (
            <g transform={`translate(${-arm * 260} ${arm * 80})`}>
              <path d="M-80,1180 Q40,1120 130,1050" fill="none" stroke={C.ink} strokeWidth={46} strokeLinecap="round" />
              <path d="M-80,1180 Q40,1120 130,1050" fill="none" stroke={C.cream} strokeWidth={34} strokeLinecap="round" />
              <circle cx={136} cy={1042} r={24} fill={C.skinWarm} stroke={C.ink} strokeWidth={6} />
            </g>
          ) : null}
        </Boil>
        <Burst f={f} from={70} x={600} y={930} r={170} />
        <Sfx f={f} from={12} to={44} x={850} y={1010} text="PLUK!" size={110} />
        <Sfx f={f} from={72} to={96} x={330} y={900} text="!?" size={120} color={C.red} r={8} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- S2 PETA
const PR = proj({ lon0: 105.95, lon1: 107.95, lat0: -5.55, lat1: -7.5, x: 40, y: 600, w: 1000 });
const JKT = PR.p(106.83, -6.18);
const RDK = PR.p(107.3, -6.16);
const GO: Curve = { a: JKT, c: { x: 600, y: 1060 }, b: RDK };
const BACK: Curve = { a: { x: RDK.x, y: RDK.y - 20 }, c: { x: 600, y: 770 }, b: { x: JKT.x, y: JKT.y - 20 } };
const S2: React.FC<{ f: number }> = ({ f }) => {
  const tGo = r(f, 150, 202, Easing.inOut(Easing.quad));
  const tBack = r(f, 203, 219, Easing.inOut(Easing.quad));
  const night = r(f, 200, 210);
  const carX = interpolate(f, [146, 204], [-260, 1320], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tip = along(GO, Math.max(0.01, tGo));
  return (
    <g transform={popIn(f, 97)}>
      <Boil f={f}>
        <rect x={0} y={1160} width={W} height={800} fill={C.paperDark} />
        <MapSheet f={f} x={40} y={600} w={1000} h={560}>
          <Land pr={PR} pts={JAWA_BARAT} />
          <Hill x={560} y={1110} s={0.7} />
          <Hill x={640} y={1135} s={0.9} />
          <Hill x={860} y={1100} s={0.7} />
          <MapLabel x={250} y={700} text="Laut Jawa" size={40} />
          <MapLabel x={330} y={1080} text="Jawa" size={46} r={0} color={C.woodDark} />
          <Compass x={950} y={690} s={0.8} f={f} />
          <Route r={GO} t={tGo} />
          {tBack > 0 ? <Route r={BACK} t={tBack} color={C.white} /> : null}
          {f >= 150 && f < 204 ? (
            <g transform={`translate(${tip.p.x} ${tip.p.y - 26}) scale(0.2)`}>
              <Car color={C.blue} />
            </g>
          ) : null}
          {Array.from({ length: 5 }, (_, i) => (
            <g key={i} opacity={f >= 178 ? 1 : 0}>
              {/* rombongan pemuda kecil di Jakarta */}
              <g transform={`translate(${JKT.x - 120 + i * 26} ${JKT.y + 60 + (i % 2) * 14}) scale(${r(f, 178 + i * 2, 186 + i * 2, Easing.out(Easing.back(2)))})`}>
                <circle cx={0} cy={-30 - Math.abs(Math.sin(f * 0.4 + i)) * 6} r={9} fill={C.skinTan} stroke={C.ink} strokeWidth={3} />
                <rect x={-9} y={-20 - Math.abs(Math.sin(f * 0.4 + i)) * 6} width={18} height={18} rx={7} fill={C.khaki} stroke={C.ink} strokeWidth={3} />
                <rect x={-10} y={-40 - Math.abs(Math.sin(f * 0.4 + i)) * 6} width={20} height={5} fill={C.red} />
              </g>
            </g>
          ))}
          <rect x={0} y={0} width={W} height={1920} fill={C.nightDeep} opacity={night * 0.45} />
        </MapSheet>
        <Pin f={f} from={100} x={JKT.x} y={JKT.y} label="Jakarta" side="l" />
        <Pin f={f} from={190} x={RDK.x} y={RDK.y} label="Rengasdengklok" side="b" size={36} />
        {night > 0 ? (
          <g transform={`translate(880 700) scale(${night}) rotate(${Math.sin(f * 0.2) * 6})`}>
            <path d="M0,-50 A50,50 0 1 0 42,26 A40,40 0 1 1 0,-50 Z" fill={C.lamp} stroke={C.ink} strokeWidth={5} />
          </g>
        ) : null}
        {/* jalan bawah: mobil besar melintas */}
        <rect x={0} y={1420} width={W} height={40} fill={C.grey} stroke={C.ink} strokeWidth={5} />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={((i * 160 - f * 14) % 1280) + 1280 * (i * 160 - f * 14 < 0 ? 1 : 0) - 100} y={1436} width={70} height={8} fill={C.white} />
        ))}
        <g transform={`translate(${carX} ${1440 + Math.abs(Math.sin(f * 0.6)) * -4}) scale(1.25)`}>
          <SpeedLines x={-190} y={-80} ang={0} len={120} o={f > 146 && f < 204 ? 0.7 : 0} />
          <Car
            color={C.blue}
            wheel={f * 30}
            riders={
              <g>
                <Person look={SOEKARNO} s={0.4} x={-70} y={-29} pose={{ expr: "worry", look: 0.5 }} />
                <Person look={HATTA} s={0.4} x={-28} y={-29} pose={{ expr: "worry", look: 0.6 }} />
                <Person look={PEMUDA} s={0.4} x={52} y={-29} pose={{ expr: "focus", look: 1 }} />
              </g>
            }
          />
        </g>
      </Boil>
      <Bubble f={f} from={176} to={204} x={760} y={1230} tail={{ x: 640, y: 1330 }} text="?!" size={60} />
      <Caption f={f} from={97} to={145} y={460} size={96} lines={cap("*16 Agustus 1945*", [98, 109, 121])} />
      <Caption f={f} from={146} to={220} y={470} lines={cap("Soekarno-Hatta dibawa|pemuda ke *Rengasdengklok*", [147, 169, 178, 191, 195])} />
      <Swipe f={f} a={214} len={12} color={C.night} />
    </g>
  );
};

// ---------------------------------------------------------------- S3 RUMAH MAEDA
const TABLE_Y = 1240;
const SEAT_Y = 1400;
const { t: ROOM, rx, ry } = roomCam(1.22);
const S3: React.FC<{ f: number }> = ({ f }) => {
  if (f < 268) {
    const carX = interpolate(f, [216, 242], [1350, 840], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
    const camT = camKeys(f, [
      [221, 540, 1060, 1],
      [246, 540, 1060, 1],
      [267, 350, 1110, 3.2],
    ]);
    return (
      <g transform={camT}>
        <Boil f={f}>
          <NightSky f={f} groundY={1450} moon={{ x: 860, y: 720 }} />
          <House x={540} y={1450} s={0.95} lit={1} />
          <g transform={`translate(540 ${1450 - 520 * 0.95})`}>
            <rect x={-215} y={-30} width={430} height={60} rx={10} fill={C.white} stroke={C.ink} strokeWidth={5} />
            <text x={0} y={14} textAnchor="middle" fontFamily={BIG} fontWeight={800} fontSize={38} fill={C.ink}>
              Rumah Laksamana Maeda
            </text>
          </g>
          <g transform={`translate(${carX} 1500) scale(-0.7 0.7)`}>
            <Car color={C.blue} wheel={-carX * 0.6} />
          </g>
        </Boil>
        <Caption f={f} from={221} to={279} y={480} lines={cap("Malamnya, di rumah|*Laksamana Maeda*", [222, 238, 241, 248, 260])} />
      </g>
    );
  }
  // interior: menulis konsep
  const wr = (f - 290) * 0.25;
  const penHand = { x: 500 + Math.sin(f * 0.9) * 26 + ((f % 30) / 30) * 70, y: TABLE_Y - 34 + Math.cos(f * 0.7) * 6 + Math.floor((f % 90) / 30) * 10 };
  const turn = (ph: number) => Math.sin(f * 0.07 + ph);
  const sk = toLocal(penHand, { x: 540, y: SEAT_Y }, 1.5);
  const hattaHand = toLocal({ x: 430, y: TABLE_Y - 30 }, { x: 250, y: SEAT_Y }, 1.45);
  return (
    <g transform={popIn(f, 268)}>
      <g transform={ROOM}>
      <Boil f={f}>
        <Room f={f} floorY={1330} />
        <Person look={HATTA} x={250} y={SEAT_Y} s={1.45} pose={{ hide: "legs", lean: 6, look: turn(0) > 0.3 ? -0.2 : 0.8, lookY: turn(0) > 0.3 ? 0 : 0.5, tilt: turn(0) * 5, blink: pulse(f, 296, 3), expr: "focus", talk: f > 300 && f < 330 ? Math.abs(Math.sin(f * 0.5)) : 0, hR: hattaHand }} />
        <Person
          look={SOEBARDJO}
          x={830}
          y={SEAT_Y}
          s={1.45}
          pose={{ hide: "legs", lean: -4, look: turn(2) > 0.4 ? 0.3 : -0.7, lookY: 0.4, expr: "focus", blink: pulse(f, 312, 3), hL: { x: -20, y: -205 + Math.sin(f * 0.2) * 6 }, tilt: -6 + turn(2) * 6 }}
        />
        <Person look={SOEKARNO} x={540} y={SEAT_Y} s={1.5} pose={{ hide: "legs", lookY: f % 60 < 48 ? 0.9 : 0.1, look: f % 60 < 48 ? 0 : -0.5, expr: "neutral", hR: sk, hL: { x: -50, y: -110 }, bob: Math.sin(f * 0.1) * 2, tilt: Math.sin(f * 0.12) * 4 }} />
        <Table x={540} y={TABLE_Y} w={900} />
        <g transform={`translate(540 ${TABLE_Y - 30}) scale(1 0.55)`}>
          <Sheet kind="hand" lines={Math.max(1, Math.min(7, Math.floor(wr / 3)))} s={1.05} />
        </g>
        <circle cx={penHand.x} cy={penHand.y} r={13 * 1.5} fill={C.skinWarm} stroke={C.ink} strokeWidth={7} />
        <Pen x={penHand.x - 6} y={penHand.y + 14} s={0.9} />
      </Boil>
      </g>
      <Bubble f={f} from={292} to={347} x={rx(900)} y={ry(760)} tail={{ x: rx(860), y: ry(860) }} text="..." think size={60} />
      <NameTag f={f} from={270} x={rx(250)} y={ry(1300)} text="Hatta" />
      <NameTag f={f} from={274} x={540} y={ry(1310)} text="Soekarno" />
      <NameTag f={f} from={278} x={rx(835)} y={ry(1300)} text="Achmad Soebardjo" size={32} />
      <Caption f={f} from={280} to={347} y={480} lines={cap("Soekarno *menulis*|konsepnya pakai tangan", [281, 294, 303, 320, 331])} />
    </g>
  );
};

// ---------------------------------------------------------------- S4 MESIN TIK
const S4: React.FC<{ f: number }> = ({ f }) => {
  const tw = { x: 540, y: 1262, s: 1.15 };
  const SS = 1.7;
  const cyc = (f - 348) % 48;
  const carriage = 1 - (cyc / 44) * 2;
  const typing = f < 436 || f > 452;
  const kL = typing ? Math.floor(f / 3) % 2 : -1;
  const keyId = typing ? (Math.floor(f / 3) * 5) % 18 : -1;
  const keyX = (i: number) => tw.x + (-96 + (i % 7) * 32) * tw.s;
  const hLs = { x: keyX(1) + (kL === 0 ? 0 : 10), y: tw.y - 62 * tw.s + (kL === 0 ? 8 : -6) };
  const hRs = { x: keyX(5) - (kL === 1 ? 0 : 10), y: tw.y - 62 * tw.s + (kL === 1 ? 8 : -6) };
  const at = { x: 540, y: SEAT_Y };
  const officerIn = r(f, 436, 450, Easing.out(Easing.back(1.6)));
  const camT = camKeys(f, [
    [348, 540, 1100, 1.22],
    [400, 540, 1100, 1.22],
    [410, 580, 1190, 1.7],
    [432, 580, 1190, 1.7],
    [442, 640, 1100, 1.12],
  ], 540, 1150);
  const look = officerIn > 0.5 ? 1 : 0;
  return (
    <g transform={popIn(f, 348)}>
      <g transform={camT}>
        <Boil f={f}>
          <Room f={f} floorY={1330} />
          <Person look={PERWIRA_JERMAN} x={1300 - officerIn * 390} y={1330} s={1.4} pose={{ expr: "happy", look: -0.8, hR: { x: 80, y: -250 + Math.sin(f * 0.6) * 14 }, lean: -6 }} />
          <Person look={SAYUTI} x={at.x} y={at.y} s={SS} pose={{ hide: "legs", lookY: look ? 0 : f % 70 < 50 ? 0.8 : 0.3, look: look || (f % 70 < 50 ? 0 : -0.6), tilt: Math.sin(f * 0.15) * 4, expr: officerIn > 0.5 ? (f < 452 ? "shock" : "grin") : "focus", hL: toLocal(hLs, at, SS), hR: toLocal(hRs, at, SS), bob: Math.sin(f * 0.9) * 2 }} />
          <Table x={540} y={TABLE_Y} w={900} />
          <g transform={`translate(230 ${TABLE_Y - 80}) rotate(-10) scale(0.55)`}>
            <Sheet kind="hand" title="Proklamasi" lines={6} />
          </g>
          <Typewriter {...tw} carriage={carriage} paper={0.1 + r(f, 348, 470) * 0.22} keyDown={keyId} tag={f >= 422 ? "PINJAMAN" : undefined} tagLeft />
          <circle cx={hLs.x} cy={hLs.y} r={13 * SS} fill={SAYUTI.skin} stroke={C.ink} strokeWidth={7} />
          <circle cx={hRs.x} cy={hRs.y} r={13 * SS} fill={SAYUTI.skin} stroke={C.ink} strokeWidth={7} />
        </Boil>
        {[352, 364, 376, 388].map((a, i) => (
          <Sfx key={a} f={f} from={a} to={a + 10} x={i % 2 ? 820 : 260} y={1010 - (i % 2) * 40} text={i % 2 ? "TIK!" : "TAK!"} size={70} r={i % 2 ? 8 : -8} />
        ))}
        <Sfx f={f} from={392} to={404} x={820} y={1010} text="TING!" size={76} color={C.white} />
        <Sfx f={f} from={414} to={430} x={600} y={1000} text="TAK TAK TAK" size={60} />
      </g>
      {officerIn > 0.3 ? <NameTag f={f} from={442} x={850} y={790} text="Angkatan Laut Jerman" size={32} color={C.white} /> : null}
      <NameTag f={f} from={352} x={540} y={ry(1310)} text="Sayuti Melik" />
      <Caption f={f} from={348} to={401} y={480} size={80} lines={cap("*Sayuti Melik*|mengetiknya...", [349, 363, 373])} />
      <Caption f={f} from={402} to={476} y={480} size={70} lines={cap("pakai mesin tik *pinjaman*|dari Angkatan Laut Jerman!", [403, 410, 418, 422, 435, 439, 448, 455])} />
    </g>
  );
};

// ---------------------------------------------------------------- S5 TAHUN 05
const S5: React.FC<{ f: number }> = ({ f }) => {
  const circ = r(f, 506, 520);
  const calIn = r(f, 545, 558, Easing.out(Easing.back(1.5)));
  const flip = r(f, 566, 578, Easing.in(Easing.quad));
  const fs = 28;
  const lx = 220;
  const ly = 1180;
  const lineEnd = 860;
  const cx = lineEnd - fs * 0.6;
  return (
    <g transform={popIn(f, 477)}>
      <Boil f={f}>
        <rect x={0} y={0} width={W} height={1920} fill={C.wood} />
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M0,${640 + i * 120 + hash(i) * 30} Q540,${610 + i * 120} 1080,${650 + i * 120}`} fill="none" stroke={C.woodDark} strokeWidth={5} opacity={0.6} />
        ))}
        <g transform={`rotate(-2 540 1000)`}>
          <rect x={190} y={640} width={700} height={780} fill={C.ink} transform="translate(12 14)" />
          <rect x={190} y={640} width={700} height={780} fill={C.white} stroke={C.ink} strokeWidth={6} />
          <text x={540} y={730} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={700} fontSize={44} fill={C.ink} letterSpacing={8}>
            PROKLAMASI
          </text>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${lx},${800 + i * 48} l${(i === 5 ? 280 : 620) - hash(i + 2) * 60},0`} stroke={C.inkSoft} strokeWidth={6} strokeDasharray="10 6" />
          ))}
          <text x={lineEnd} y={ly} textAnchor="end" fontFamily="Courier New, monospace" fontWeight={700} fontSize={fs} fill={C.ink}>
            Djakarta, hari 17 boelan 8 tahoen 05
          </text>
          <text x={lx + 320} y={ly + 70} fontFamily="Courier New, monospace" fontWeight={700} fontSize={fs} fill={C.ink}>
            Atas nama bangsa Indonesia.
          </text>
          <text x={lx + 400} y={ly + 120} fontFamily="Courier New, monospace" fontWeight={700} fontSize={fs} fill={C.ink}>
            Soekarno/Hatta.
          </text>
          {circ > 0 ? (
            <ellipse cx={cx} cy={ly - 10} rx={48} ry={34} fill="none" stroke={C.red} strokeWidth={9} pathLength={1} strokeDasharray={`${circ} 1`} transform={`rotate(-8 ${cx} ${ly - 10})`} />
          ) : null}
          {circ > 0.9 ? <path d={`M${cx - 30},${ly - 50} Q${cx - 120},${ly - 200} ${cx - 210},${ly - 230}`} fill="none" stroke={C.red} strokeWidth={8} strokeLinecap="round" /> : null}
        </g>
        <Person look={PEMUDA} x={170} y={1600} s={1.35} pose={{ expr: f > 506 ? "shock" : "focus", look: 0.7, lookY: -0.4, hR: { x: 50, y: -300 + Math.sin(f * 0.8) * 10 }, tilt: 6 }} />
        {calIn > 0 ? (
          <g transform={`translate(${780 + (1 - calIn) * 500} 1250) rotate(${4 + (1 - calIn) * 30}) scale(0.95)`}>
            <Calendar top="Jepang" big="05" next="2605" flip={flip} />
          </g>
        ) : null}
      </Boil>
      <Bubble f={f} from={508} to={560} x={130} y={1100} tail={{ x: 150, y: 1230 }} text="05?" size={60} />
      <Burst f={f} from={572} x={780} y={1260} r={200} />
      {f >= 588 ? <Stamp f={f} from={588} x={760} y={1500} text="= 1945" size={64} /> : null}
      <Caption f={f} from={477} to={534} y={480} size={84} lines={cap("Tahunnya ditulis *05*", [478, 492, 506])} />
      <Caption f={f} from={535} to={615} y={480} size={84} lines={cap("Itu tahun Jepang:|*2605*", [535, 540, 547, 572])} />
      <Swipe f={f} a={470} len={12} color={C.yellow} />
    </g>
  );
};

// ---------------------------------------------------------------- S6 TANDA TANGAN & DIBUANG
const BASKET6 = { x: 850, y: 1560, s: 0.9 };
const S6: React.FC<{ f: number }> = ({ f }) => {
  const sign = interpolate(f, [640, 668], [0, 2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const penP = sign < 1 ? { x: 230 + sign * 90, y: 1190 } : { x: 360 + (sign - 1) * 90, y: 1190 };
  const crum = r(f, 696, 712, Easing.in(Easing.quad));
  const toss = r(f, 714, 728, Easing.in(Easing.quad));
  const ball = toss > 0 ? qPoint({ x: 760, y: 1040 }, { x: 900, y: 760 }, { x: 850, y: 1340 }, toss) : { x: 760, y: 1040 };
  const handIn = r(f, 676, 694, Easing.out(Easing.back(1.4))) * (1 - r(f, 714, 724));
  const hand = { x: 1180 - handIn * 360 + crum * 40, y: 1050 };
  return (
    <g transform={popIn(f, 616)}>
      <g transform={shake(f, 728, 10, 8)}>
        <Boil f={f}>
          <rect x={0} y={0} width={W} height={1920} fill={C.wood} />
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d={`M0,${640 + i * 120 + hash(i + 5) * 30} Q540,${610 + i * 120} 1080,${650 + i * 120}`} fill="none" stroke={C.woodDark} strokeWidth={5} opacity={0.6} />
          ))}
          <Sheet x={320} y={1060} s={1.45} r={-4} kind="typed" title="PROKLAMASI" sign={sign} />
          {f >= 640 && f <= 672 ? <Pen x={penP.x} y={penP.y} r={8} s={1.1} /> : null}
          {crum < 0.6 ? (
            <g transform={`translate(760 1040) scale(${1 - crum * 0.9} ${1 - crum * 1.1}) rotate(${crum * 40})`}>
              <Sheet x={0} y={0} s={1.45} r={5} kind="hand" title="Proklamasi" />
            </g>
          ) : (
            <PaperBall x={ball.x} y={ball.y} s={1.1} r={f * 20} />
          )}
          {handIn > 0 ? (
            <g>
              <path d={`M1200,${hand.y + 40} L${hand.x + 20},${hand.y}`} stroke={C.ink} strokeWidth={60} strokeLinecap="round" />
              <path d={`M1200,${hand.y + 40} L${hand.x + 20},${hand.y}`} stroke={C.cream} strokeWidth={46} strokeLinecap="round" />
              <circle cx={hand.x} cy={hand.y} r={34 - crum * 4} fill={C.skinWarm} stroke={C.ink} strokeWidth={7} />
            </g>
          ) : null}
          <Basket {...BASKET6} squash={pulse(f, 729, 6)} />
          {toss > 0 && toss < 1 ? <SpeedLines x={ball.x} y={ball.y} ang={-70} len={90} /> : null}
        </Boil>
        {[0, 1, 2, 3].map((i) =>
          f > 668 && f < 712 ? <Star key={i} x={180 + i * 100} y={700 + (i % 2) * 40} s={0.9 + 0.5 * pulse(f, 672 + i * 4, 6)} tw={0.5 + 0.5 * Math.sin(f * 0.4 + i)} /> : null,
        )}
        <Sfx f={f} from={698} to={716} x={760} y={900} text="KRESEK!" size={84} color={C.white} r={6} />
        <Sfx f={f} from={729} to={733} x={760} y={1260} text="PLUK!" size={100} />
      </g>
      <Iris f={f} a={724} b={733} x={850} y={1320} minR={120} />
      <Caption f={f} from={616} to={674} y={480} size={82} lines={cap("Yang ketikan|*ditandatangani*", [618, 623, 638])} />
      <Caption f={f} from={675} to={733} y={480} size={82} lines={cap("Yang tulisan tangan...|*dibuang!*", [675, 680, 690, 716])} />
    </g>
  );
};

// ---------------------------------------------------------------- S7 B.M. DIAH
const YEARS = [1945, 1950, 1955, 1960, 1965, 1970, 1975, 1980, 1985, 1990, 1992];
const S7: React.FC<{ f: number }> = ({ f }) => {
  const bk = { x: 760, y: 1330, s: 1.1 };
  const x = interpolate(f, [734, 770], [-160, 560], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const wk = walk((f - 734) / 14, 30);
  const walking = f < 770;
  const bend = r(f, 770, 778) * (1 - r(f, 786, 794));
  const at = { x, y: 1330 };
  const s = 1.45;
  const ballP = { x: 760, y: 1112 - r(f, 778, 786) * 140 };
  const holding = f >= 778;
  const unfold = r(f, 786, 798, Easing.out(Easing.back(1.3)));
  const tuck = r(f, 806, 820);
  const sheetP = { x: x + 230 - tuck * 190, y: 1010 + tuck * 120 };
  const handsTarget = holding ? (unfold > 0.01 ? sheetP : ballP) : null;
  const hR = handsTarget ? toLocal({ x: handsTarget.x + 40 * (1 - tuck), y: handsTarget.y + 20 }, at, s) : walking ? { x: 60, y: -150 } : undefined;
  const hL = handsTarget && unfold > 0.01 ? toLocal({ x: handsTarget.x - 60 * (1 - tuck), y: handsTarget.y + 20 }, at, s) : walking ? { x: -66, y: -150 } : undefined;
  const yi = Math.min(YEARS.length - 1, Math.max(0, Math.floor((f - 818) / 2)));
  const old = f >= 834;
  return (
    <g>
      <g transform={ROOM}>
      <Boil f={f}>
        <Room f={f} floorY={1330} window={-2000} />
        <Basket {...bk} />
        {!holding ? <PaperBall x={760} y={1112} s={1.1} r={20} /> : null}
        <Person
          look={{ ...DIAH, greyHair: old }}
          x={x}
          y={at.y + (walking ? wk.bob * 2 : 0)}
          s={s}
          pose={{
            ...(walking ? { fL: { x: wk.fL.x, y: wk.fL.y * 2 }, fR: { x: wk.fR.x, y: wk.fR.y * 2 } } : {}),
            lean: walking ? 10 : bend * 22,
            look: 0.8,
            lookY: holding && unfold <= 0.01 ? 0.5 : 0,
            expr: f < 786 ? "smug" : f < 800 ? "shock" : "happy",
            hL,
            hR,
          }}
        />
        {holding && unfold <= 0.01 ? <PaperBall x={ballP.x} y={ballP.y} s={1.1} r={20} /> : null}
        {unfold > 0.01 && tuck < 0.95 ? (
          <g transform={`translate(${sheetP.x} ${sheetP.y}) scale(${(0.3 + unfold * 0.6) * (1 - tuck * 0.7)}) rotate(${(1 - unfold) * 40})`}>
            <Sheet kind="hand" title="Proklamasi" />
          </g>
        ) : null}
        {f >= 812 ? (
          <g transform={`translate(790 870) scale(${r(f, 812, 822, Easing.out(Easing.back(1.6))) * 0.82}) rotate(5)`}>
            <Calendar top="TAHUN" big={String(YEARS[yi])} />
          </g>
        ) : null}
      </Boil>
      {walking ? <Sfx f={f} from={738} to={770} x={300 + (f % 12 < 6 ? 0 : 20)} y={1340} text="jinjit... jinjit..." size={46} color={C.white} r={-4} /> : null}
      <Burst f={f} from={788} x={sheetP.x} y={sheetP.y} r={170} color={C.red} />
      <Burst f={f} from={836} x={790} y={870} r={180} />
      </g>
      <NameTag f={f} from={752} x={Math.min(560, x)} y={790} text="B.M. Diah, wartawan" size={36} />
      <Caption f={f} from={734} to={799} y={480} size={72} lines={cap("Untung wartawan *B.M. Diah*|memungutnya,", [736, 749, 760, 766, 772])} />
      <Caption f={f} from={800} to={865} y={480} size={80} lines={cap("dan menyimpannya|sampai *1992*", [800, 804, 822, 829])} />
      <Iris f={f} a={734} b={734} x={rx(760)} y={ry(1112)} open={10} minR={120} />
    </g>
  );
};

// ---------------------------------------------------------------- S8 PUNCHLINE
const S8: React.FC<{ f: number }> = ({ f }) => {
  const medal = r(f, 931, 940, Easing.out(Easing.back(2)));
  return (
    <g transform={popIn(f, 866)}>
      <Boil f={f}>
        <rect x={0} y={0} width={W} height={1920} fill={C.night} />
        <rect x={0} y={1420} width={W} height={500} fill={C.floor} stroke={C.ink} strokeWidth={6} />
        <Flag x={170} y={1420} wave={f * 0.2} pole={420} />
        <Vitrine x={540} y={1420} s={1.0} glow={0.8 + 0.2 * Math.sin(f * 0.2)} label="Arsip Negara">
          <Sheet kind="hand" title="Proklamasi" s={1.15} />
        </Vitrine>
        <Basket x={880} y={1420} s={0.95} face={f > 905 ? "proud" : "none"} />
        {medal > 0 ? <Medal x={880} y={1320} s={medal * 1.3} /> : null}
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} x={120 + i * 210} y={720 + (i % 2) * 70} s={0.7} tw={0.5 + 0.5 * Math.sin(f * 0.3 + i)} color={C.lamp} />
        ))}
      </Boil>
      <Burst f={f} from={931} x={890} y={1340} r={130} color={C.yellow} />
      <Bubble f={f} from={936} to={946} x={850} y={1110} tail={{ x: 880, y: 1200 }} text="Hehe." size={48} />
      <Caption f={f} from={866} to={946} y={480} size={80} lines={cap("Dari tong sampah...|jadi *arsip negara*", [868, 874, 879, 910, 923, 931])} />
      <Swipe f={f} a={860} len={12} color={C.yellow} />
    </g>
  );
};

// ---------------------------------------------------------------- SUSUNAN
export const ProklamasiScene: React.FC<{ f: number; badge?: boolean }> = ({ f, badge = true }) => {
  let shot: React.ReactNode;
  if (f < 97) shot = <S1 f={f} />;
  else if (f < 221) shot = <S2 f={f} />;
  else if (f < 348) shot = <S3 f={f} />;
  else if (f < 477) shot = <S4 f={f} />;
  else if (f < 616) shot = <S5 f={f} />;
  else if (f < 734) shot = <S6 f={f} />;
  else if (f < 866) shot = <S7 f={f} />;
  else shot = <S8 f={f} />;
  return (
    <g>
      {shot}
      {f < 97 ? <Caption f={f} from={-6} to={86} y={470} lines={cap("Naskah asli *Proklamasi*|pernah dibuang|ke *tong sampah!*", [1, 13, 21, 53, 59, 68, 71, 76])} /> : null}
      <Rewind f={f} a={84} b={97} from="SEKARANG" to="1945" />
      {f >= 946 ? (
        <Cta f={f} from={946}>
          <g transform="translate(540 1830)">
            <Boil f={f}>
              <Basket x={0} y={0} s={0.9} face="proud" medal={1} />
            </Boil>
          </g>
        </Cta>
      ) : null}
      {badge ? <Badge /> : null}
    </g>
  );
};

export const SejarahLucuCerita: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage bg={C.paper}>
      <ProklamasiScene f={f} />
    </Stage>
  );
};

/** Pilot 4 dtk (mengunci tampilan): potongan peta + mobil (S2). */
export const PILOT_FRAMES = 120;
export const SejarahLucuPilot: React.FC = () => {
  const f = useCurrentFrame() + 100;
  return (
    <Stage bg={C.paper}>
      <ProklamasiScene f={f} />
    </Stage>
  );
};

/** Still Sampul 1080x1350: judul besar + nama gaya + adegan terbaik. */
export const SejarahLucuSampul: React.FC = () => {
  const f = 186;
  return (
    <Stage bg={C.paper} h={1350}>
      <g transform="translate(0 -300)">
        <S2 f={f} />
      </g>
      <rect x={0} y={0} width={W} height={300} fill={C.paper} />
      <g transform="translate(540 170) rotate(-2)">
        <rect x={-470 + 12} y={-120 + 14} width={940} height={240} rx={30} fill={C.ink} />
        <rect x={-470} y={-120} width={940} height={240} rx={30} fill={C.white} stroke={C.ink} strokeWidth={8} />
        <text x={0} y={-12} textAnchor="middle" fontFamily={BIG} fontWeight={800} fontSize={92} fill={C.ink}>
          Naskah Proklamasi
        </text>
        <text x={0} y={84} textAnchor="middle" fontFamily={BIG} fontWeight={800} fontSize={80} fill={C.red}>
          di Tong Sampah?!
        </text>
      </g>
      <g transform="translate(540 1250) rotate(1.5)">
        <rect x={-400} y={-50} width={800} height={100} rx={50} fill={C.ink} />
        <text x={0} y={20} textAnchor="middle" fontFamily={BIG} fontWeight={800} fontSize={54} fill={C.yellow}>
          Gaya Kartun Sejarah Sederhana
        </text>
      </g>
      <g transform="translate(190 1110)">
        <Boil f={0}>
          <Basket x={0} y={0} s={0.7} face="proud" medal={1} />
          <PaperBall x={0} y={-140} s={0.9} />
        </Boil>
      </g>
    </Stage>
  );
};
