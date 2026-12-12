/**
 * CERITA CONTOH: "Kasus Naskah yang Nyaris Jadi Sampah" (35 dtk, 1050 f, 30 fps).
 * Fakta (dua sumber, lihat out/dokumen/cerita/naskah.md):
 *  - Teks Proklamasi ketikan bertanggal "hari 17 boelan 8 tahoen 05"; 05 = 2605, tahun kalender Jepang (= 1945).
 *  - Draf ditulis tangan Bung Karno, diketik Sayuti Melik dengan beberapa perubahan ("Wakil2 bangsa Indonesia"
 *    menjadi "Atas nama bangsa Indonesia"). Draf tulisan tangan dibuang ke tempat sampah, dipungut wartawan B.M. Diah,
 *    disimpannya sampai diserahkan ke negara tahun 1992 (hampir 47 tahun).
 * Shot (frame): 1 mesin tik "tahoen 05" 0-106 | 2 kartu catatan 05=2605, kalender Jepang 106-249 |
 * 3 peta + draf tulisan tangan 249-314 | 4 draf vs ketikan 314-383 | 5 draf diremas ke tong sampah 383-497 |
 * 6 papan gabus: siapa yang memungut 497-610 | 7 47 tahun, kliping 1992 610-818 | 8 twist: draf kusut 818-940 |
 * 9 penutup CTA 940-1050.
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { Cam, Stage, camAt, shake, whip } from "../kit/camera";
import { CtaSheet } from "../kit/closing";
import { MapArt, MapCard, MapInset, MapPin, MapLabel } from "../kit/map";
import { Arrow, Circle, Highlight, Pin, RedString, Stamp, Sticky, Strike, Tape } from "../kit/marks";
import { D, INK, TYPE } from "../kit/palette";
import { Clipping, Folder, IndexCard, Photo, Sheet } from "../kit/paper";
import { Bin, Crumple, Lens, Mug, Pen, Typewriter } from "../kit/props";
import { Cork, Desk } from "../kit/surface";
import { Brand, Caption, CaseTag, w } from "../kit/text";
import { Hand, Typed, typedBox } from "../kit/type";
import { clamp01, draw, hs } from "../kit/util";
import { PROK, ProkPaper, TW, typingState } from "./pilot-proklamasi";

export const CERITA_FRAMES = 1050;
const CUT = { s2: 106, s3: 249, s4: 314, s5: 383, s6: 497, s7: 610, s8: 818, s9: 934 };

/* ---------------- draf tulisan tangan (dipakai di beberapa shot) ---------------- */
export const DRAFT = [
  "Kami bangsa Indonesia dengan ini menjatakan",
  "kemerdekaan Indonesia.",
  "Hal2 jang mengenai pemindahan kekoeasaan",
  "d.l.l., diselenggarakan dengan tjara saksama",
  "dan dalam tempoh jang sesingkat-singkatnja.",
];
const DW = 1000;
const DH = 1240;
const dRow = (i: number) => 300 + i * 84;
/** Draf di koordinat kertas (0,0 kiri atas). write(i) = 0..1 progres tulis baris i (-1 judul, 5 tanggal, 6 penutup). */
const DraftInk: React.FC<{ write: (i: number) => number; id: string }> = ({ write, id }) => (
  <g>
    <Hand id={`${id}t`} x={DW / 2} y={190} text="Proklamasi" p={write(-1)} size={64} anchor="middle" width={330} />
    <line x1={DW / 2 - 150} y1={212} x2={DW / 2 - 150 + 300 * write(-1)} y2={210} stroke={D.inkBlue} strokeWidth={3} opacity={0.8} />
    {DRAFT.map((l, i) => (
      <Hand key={i} id={`${id}${i}`} x={70} y={dRow(i)} text={l} p={write(i)} size={40} width={860} rot={-0.6} />
    ))}
    <Hand id={`${id}d`} x={380} y={dRow(6)} text="Djakarta, 17 - 8 - '05" p={write(5)} size={42} width={420} />
    <Hand id={`${id}w`} x={380} y={dRow(7) + 10} text="Wakil2 bangsa Indonesia." p={write(6)} size={42} width={470} />
  </g>
);
const allWritten = () => 1;

/** Lipatan kertas kusut (sesudah diremas lalu dibuka lagi). */
const Creases: React.FC<{ o: number }> = ({ o }) => (
  <g opacity={o}>
    {Array.from({ length: 16 }, (_, i) => {
      const x1 = 500 + hs(i * 3.1) * 520;
      const y1 = 620 + hs(i * 5.3) * 640;
      const x2 = 500 + hs(i * 7.7) * 520;
      const y2 = 620 + hs(i * 9.1) * 640;
      return (
        <g key={i}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7A6544" strokeWidth={3} opacity={0.45} />
          <line x1={x1 + 3} y1={y1 + 3} x2={x2 + 3} y2={y2 + 3} stroke="#FFFFFF" strokeWidth={3} opacity={0.5} />
        </g>
      );
    })}
    <rect width={DW} height={DH} fill="#8A6A3A" opacity={0.12} />
  </g>
);

/* ---------------- shot 1: mesin tik "tahoen 05" ---------------- */
const Shot1: React.FC<{ f: number }> = ({ f }) => {
  const SX = 540;
  const SY = 900;
  const ts = typingState(f, 8, PROK[8], 89, 0.414);
  const cam = camAt(f, [
    [0, { x: SX - 10, y: SY - 40, z: 2.35, r: -3 }],
    [80, { x: SX - 60, y: SY - 30, z: 2.7, r: -4 }],
    [100, { x: SX - 120, y: SY - 20, z: 3.1, r: -5 }],
  ]);
  return (
    <Stage
      f={f}
      cam={cam}
      blur={whip(f, 98, 16, "z", 30)}
      hud={
        <>
          <Caption f={f} from={-6} to={52} y={1340} lines={[w("Teks Proklamasi", [-6, -6]), w("kita...", [27])]} />
          <Caption f={f} from={53} to={106} y={1340} lines={[w("bertanggal", [54]), w("tahun *05?", [72, 84])]} seed={8} />
        </>
      }
    >
      <Desk />
      <Typewriter x={SX} y={SY} col={ts.col} row={8} strike={ts.strike} size={TW.size} lineH={TW.lineH} paperW={TW.paperW} paperH={TW.paperH} margin={TW.margin} top={TW.top}>
        <ProkPaper f={f} dateEnd={89} circleAt={91} />
      </Typewriter>
    </Stage>
  );
};

/* ---------------- shot 2: kartu catatan 05 -> 2605, kalender Jepang ---------------- */
const Shot2: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s2;
  const cam = camAt(f, [
    [S, { x: 520, y: 980, z: 1.55, r: 3 }],
    [S + 14, { x: 545, y: 950, z: 1.12, r: 0 }, Easing.out(Easing.cubic)],
    [S + 96, { x: 555, y: 940, z: 1.2, r: -1 }],
    [CUT.s3, { x: 590, y: 900, z: 1.14, r: -1 }],
  ]);
  const sh = shake(f, 232, 10, 8);
  const card = { x: 545, y: 860 };
  const cw = 820;
  const ch = 600;
  // isi kartu: baris 0 "tahoen 05" (sudah ada), baris 1 "05  ->  2605" diketik saat "dua ribu enam ratus lima"
  const L1 = ["tahoen 05"];
  const L2 = ["05  =  2605"];
  const o1 = { x: 70, y: 200, size: 64, lineH: 1.5 };
  const o2 = { x: 70, y: 340, size: 96, lineH: 1.5 };
  const b05 = typedBox(o1, 0, 7, 9);
  const b2605 = typedBox(o2, 0, 7, 11);
  return (
    <Stage
      f={f}
      cam={{ ...cam, x: cam.x + sh.x, y: cam.y + sh.y }}
      blur={whip(f, S - 8, 18, "z", 30)}
      hud={
        <>
          <Caption f={f} from={S} to={152} y={1350} lines={[w("Nol lima itu", [109, 114, 123]), w("*singkatan", [137])]} seed={5} />
          <Caption f={f} from={153} to={206} y={1350} lines={[w("dua ribu", [155, 162]), w("enam ratus *lima", [174, 182, 192])]} seed={6} />
          <Caption f={f} from={207} to={CUT.s3} y={1350} lines={[w("Tahun kalender", [210, 220]), w("*Jepang.", [232])]} seed={7} />
        </>
      }
    >
      <Desk seed={2} />
      <Clipping x={-60} y={300} w={720} h={860} rot={-11} seed={6} paper="KABAR SENJA" date="RUBRIK SEJARAH" headline={["KALENDER", "LAMA"]} />
      <Mug x={1180} y={1500} f={f} />
      <Pen x={130} y={1650} rot={24} />
      <IndexCard x={card.x} y={card.y} w={cw} h={ch} rot={-2} title="CATATAN · BUKTI A">
        <Typed f={f} x={o1.x} y={o1.y} lines={L1} size={64} start={-999} caret={false} seed={3} />
        <Circle cx={b05.x + b05.w / 2} cy={b05.y + b05.h / 2} rx={b05.w * 0.9} ry={b05.h * 0.8} p={draw(f, S + 2, S + 14)} seed={7} />
        <Typed f={f} x={o2.x} y={o2.y} lines={L2} size={96} bold start={150} cps={0.26} seed={5} />
        <Highlight x={b2605.x} y={b2605.y + 10} w={b2605.w} h={b2605.h - 10} p={draw(f, 192, 202)} />
        <Arrow a={{ x: b05.x + b05.w / 2, y: b05.y + b05.h + 16 }} b={{ x: b2605.x - 30, y: b2605.y + 30 }} bend={-50} p={draw(f, 137, 152)} seed={3} />
      </IndexCard>
      <Stamp f={f} at={232} x={560} y={1050} text="KALENDER JEPANG" rot={-8} size={60} />
      <Sticky f={f} at={236} x={830} y={610} w={320} rot={8} lines={["= 1945", "Masehi"]} size={64} font="marker" />
      <Pin x={830} y={474} f={f} at={240} />
    </Stage>
  );
};

/* ---------------- shot 3: peta + draf tulisan tangan ---------------- */
const MAP_W = 840;
const MAP_H = 620;
const MAP_LABELS: MapLabel[] = [
  { x: MAP_W * 0.5, y: MAP_H * 0.09, text: "LAUT JAWA", size: 30, italic: true },
  { x: MAP_W * 0.22, y: MAP_H * 0.36, text: "JAKARTA", size: 34 },
];
const PIN = { x: MAP_W * 0.6, y: MAP_H * 0.66 };
const Shot3: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s3;
  const cam = camAt(f, [
    [S, { x: 540, y: 760, z: 1.25, r: -2 }],
    [S + 8, { x: 540, y: 780, z: 1.05, r: 0 }, Easing.out(Easing.cubic)],
    [S + 26, { x: 545, y: 800, z: 1.1, r: 0 }],
    [S + 42, { x: 560, y: 1480, z: 0.95, r: 1 }],
    [CUT.s4, { x: 560, y: 1520, z: 1.0, r: 1 }],
  ]);
  const mx = 540;
  const my = 640;
  const write = (i: number) => draw(f, S + 30 + (i + 1) * 4, S + 44 + (i + 1) * 4, Easing.linear);
  const mapLocal = { x: mx - MAP_W / 2, y: my - MAP_H / 2 };
  const pinW = { x: mapLocal.x + PIN.x, y: mapLocal.y + PIN.y };
  return (
    <Stage
      f={f}
      cam={cam}
      blur={whip(f, S - 8, 16, "y", 26)}
      hud={<Caption f={f} from={S} to={CUT.s4} y={1350} lines={[w("Drafnya ditulis", [254, 269]), w("*tangan Bung Karno", [280, 289, 296])]} seed={11} />}
    >
      <Desk seed={3} />
      <MapCard x={mx} y={my} w={MAP_W} h={MAP_H} rot={0} title="JAKARTA · 16/17 AGUSTUS 1945" labels={MAP_LABELS} seed={4}>
        <MapPin f={f} x={PIN.x} y={PIN.y} at={S + 4} label="Menteng" />
      </MapCard>
      <MapInset id="ins3" from={pinW} at={{ x: pinW.x + 120, y: pinW.y - 330 }} r={165} mag={3} p={draw(f, S + 6, S + 18, Easing.out(Easing.back(1.4)))}>
        <g transform={`translate(${mapLocal.x} ${mapLocal.y})`}>
          <MapArt w={MAP_W} h={MAP_H} seed={4} labels={[]} />
          <circle cx={PIN.x} cy={PIN.y} r={9} fill={D.red} stroke="#fff" strokeWidth={2} />
          <rect x={PIN.x + 14} y={PIN.y - 12} width={20} height={14} fill="#8A6A4A" />
          <text x={PIN.x} y={PIN.y + 30} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={11} fill={D.ink}>
            rumah Laks. Maeda
          </text>
        </g>
      </MapInset>
      <Sheet x={560} y={1500} w={DW} h={DH} rot={-2} seed={8} tone="warm">
        <DraftInk write={write} id="d3" />
      </Sheet>
      <Tape x={180} y={900} rot={-30} />
      <Tape x={940} y={900} rot={24} />
    </Stage>
  );
};

/* ---------------- shot 4: draf vs ketikan ---------------- */
const Shot4: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s4;
  const cam = camAt(f, [
    [S, { x: 560, y: 900, z: 0.9, r: 2 }],
    [S + 10, { x: 560, y: 880, z: 0.98, r: 0 }, Easing.out(Easing.cubic)],
    [CUT.s5, { x: 600, y: 860, z: 1.1, r: -1 }],
  ]);
  const slide = draw(f, S + 2, S + 16, Easing.out(Easing.back(1.2)));
  const dS = 0.62;
  const draft = { x: 330, y: 760, rot: -5 };
  const typed = { x: 1500 - 700 * slide, y: 1020, rot: 3 };
  const tS = 0.5;
  // titik baris "Wakil2" di draf (lokal) -> dunia (perkiraan, rotasi kecil diabaikan)
  const wakilL = { x: 380 + 235, y: dRow(7) - 4 };
  const toW = (p: { x: number; y: number }, c: { x: number; y: number; rot: number }, s: number, w0: number, h0: number) => {
    const lx = (p.x - w0 / 2) * s;
    const ly = (p.y - h0 / 2) * s;
    const r = (c.rot * Math.PI) / 180;
    return { x: c.x + lx * Math.cos(r) - ly * Math.sin(r), y: c.y + lx * Math.sin(r) + ly * Math.cos(r) };
  };
  const atas = typedBox({ x: TW.margin, y: TW.top, size: TW.size, lineH: TW.lineH }, 10, 12, 39);
  const wakilW = toW(wakilL, draft, dS, DW, DH);
  const atasW = toW({ x: atas.x, y: atas.y + atas.h / 2 }, typed, tS, TW.paperW, TW.paperH);
  return (
    <Stage
      f={f}
      cam={cam}
      blur={whip(f, S - 8, 16, "z", 24)}
      hud={<Caption f={f} from={S + 2} to={CUT.s5} y={1350} lines={[w("Lalu *diketik", [320, 329]), w("Sayuti Melik", [344, 363])]} seed={14} />}
    >
      <Desk seed={4} />
      <Sheet x={draft.x} y={draft.y} w={DW} h={DH} rot={draft.rot} scale={dS} seed={8} tone="warm">
        <DraftInk write={allWritten} id="d4" />
        <Strike x={370} y={dRow(7) - 2} w={490} p={draw(f, 344, 356)} />
        <Circle cx={380 + 240} cy={dRow(7) - 12} rx={300} ry={52} p={draw(f, 340, 352)} seed={12} width={12} />
      </Sheet>
      <Sheet x={typed.x} y={typed.y} w={TW.paperW} h={TW.paperH} rot={typed.rot} scale={tS} seed={12} tone="paper" lift={1 - slide}>
        <Typed f={f} x={TW.margin} y={TW.top} lines={PROK} size={TW.size} lineH={TW.lineH} start={-9999} caret={false} seed={2} />
        <Highlight x={atas.x} y={atas.y} w={atas.w} h={atas.h} p={draw(f, 366, 378)} />
      </Sheet>
      <Arrow a={{ x: wakilW.x + 40, y: wakilW.y + 30 }} b={{ x: atasW.x - 20, y: atasW.y - 10 }} bend={-90} p={draw(f, 352, 368)} seed={9} width={11} head={42} />
      <CaseTag x={draft.x - 150} y={draft.y - 430} text="DRAF · TULISAN TANGAN" o={slide} />
      <CaseTag x={typed.x + 60} y={typed.y - 340} text="KETIKAN" rot={4} o={slide} />
    </Stage>
  );
};

/* ---------------- shot 5: draf diremas, dibuang ke tong sampah ---------------- */
const Shot5: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s5;
  const crumple = draw(f, 432, 447, Easing.inOut(Easing.cubic));
  const fall = draw(f, 447, 468, Easing.in(Easing.quad));
  const bin = { x: 560, y: 1700 };
  const ball = { x: 540 + 30 * fall, y: 820 + (bin.y + 20 - 820) * fall - Math.sin(fall * Math.PI) * 140 };
  const cam = camAt(f, [
    [S, { x: 540, y: 880, z: 1.05, r: 1 }],
    [430, { x: 540, y: 840, z: 1.25, r: -1 }],
    [447, { x: 540, y: 860, z: 1.1, r: 0 }],
    [470, { x: 560, y: 1800, z: 1.2, r: 2 }],
    [CUT.s6, { x: 560, y: 1820, z: 1.3, r: 2 }],
  ]);
  const sh = shake(f, 470, 10, 10);
  const sh2 = shake(f, 477, 8, 8);
  const sheetS = 0.7;
  return (
    <Stage
      f={f}
      cam={{ ...cam, x: cam.x + sh.x + sh2.x, y: cam.y + sh.y + sh2.y }}
      blur={whip(f, S - 8, 16, "z", 24)}
      dark={0.08 + 0.06 * crumple}
      hud={
        <>
          <Caption f={f} from={S + 2} to={446} y={480} lines={[w("Dan draf tulisan", [387, 396, 408]), w("tangan itu...", [419, 429])]} seed={17} />
          <Caption f={f} from={447} to={CUT.s6} y={480} lines={[w("dibuang ke", [447, 466]), w("tempat *sampah.", [469, 477])]} seed={19} tone="black" />
        </>
      }
    >
      <Desk seed={5} />
      <Bin x={bin.x} y={bin.y} w={520} h={560} part="back" />
      <Crumple x={ball.x} y={ball.y} r={170} squash={crumple} rot={fall * 260} seed={3}>
        <Sheet x={0} y={0} w={DW} h={DH} rot={-2 + crumple * 30} scale={sheetS * (1 - crumple * 0.5)} seed={8} tone="warm">
          <DraftInk write={allWritten} id="d5" />
        </Sheet>
      </Crumple>
      <Crumple x={bin.x - 110} y={bin.y + 40} r={110} squash={1} rot={40} seed={9} tone={D.paperWarm} />
      <Crumple x={bin.x + 120} y={bin.y + 30} r={100} squash={1} rot={-20} seed={13} />
      <Bin x={bin.x} y={bin.y} w={520} h={560} part="front" />
      <Stamp f={f} at={477} x={560} y={1830} text="DIBUANG" rot={-10} size={96} />
    </Stage>
  );
};

/* ---------------- shot 6: papan gabus, siapa yang memungut ---------------- */
const BinDrawing: React.FC = () => (
  <g>
    <rect width={400} height={400} fill="#6E5A44" />
    <rect y={280} width={400} height={120} fill="#4A3B2C" />
    <path d="M110 140 L290 140 L265 330 L135 330 Z" fill="#2B231B" />
    {Array.from({ length: 8 }, (_, i) => (
      <line key={i} x1={115 + i * 25} y1={142} x2={138 + i * 18} y2={328} stroke="#8C7A62" strokeWidth={3} />
    ))}
    <ellipse cx={200} cy={140} rx={92} ry={18} fill="#1C160F" stroke="#8C7A62" strokeWidth={4} />
    <circle cx={190} cy={128} r={34} fill="#D9CFBC" />
    <circle cx={230} cy={134} r={24} fill="#C9BDA6" />
  </g>
);
const Shot6: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s6;
  const photo = { x: 300, y: 560 };
  const card = { x: 700, y: 1130 };
  const pinA = { x: photo.x + 10, y: photo.y - 230 };
  const pinB = { x: card.x - 10, y: card.y - 200 };
  const cam = camAt(f, [
    [S, { x: 380, y: 620, z: 1.3, r: -3 }],
    [S + 10, { x: 420, y: 680, z: 1.08, r: -1 }, Easing.out(Easing.cubic)],
    [526, { x: 440, y: 720, z: 1.05, r: 0 }],
    [556, { x: 600, y: 980, z: 1.0, r: 1 }],
    [CUT.s7, { x: 620, y: 1000, z: 1.12, r: 1 }],
  ]);
  return (
    <Stage
      f={f}
      cam={cam}
      blur={whip(f, S - 8, 16, "x", 34)}
      hud={
        <>
          <Caption f={f} from={S + 2} to={553} y={1350} lines={[w("Untung ada yang", [503, 517, 523]), w("*memungutnya.", [526])]} seed={21} />
          <Caption f={f} from={554} to={CUT.s7} y={1350} lines={[w("Wartawan,", [556]), w("*B.M. Diah.", [583, 595])]} seed={23} />
        </>
      }
    >
      <Desk seed={6} />
      <Cork x={-300} y={120} w={1680} h={1700} />
      <Photo x={photo.x} y={photo.y} w={440} h={520} rot={-6} caption="tong sampah" sepia>
        <BinDrawing />
      </Photo>
      <Pin x={pinA.x} y={pinA.y} />
      <Sticky f={f} at={505} x={900} y={540} w={300} rot={7} lines={["SIAPA?"]} size={70} color={D.stickyPink} />
      <Pin x={900} y={410} f={f} at={509} />
      <IndexCard x={card.x} y={card.y} w={720} h={430} rot={3} title="SAKSI DI RUANGAN">
        <Typed f={f} x={50} y={180} lines={["WARTAWAN"]} size={60} bold start={556} cps={0.6} seed={4} />
        <Typed f={f} x={50} y={300} lines={["B.M. DIAH"]} size={84} bold start={583} cps={0.55} seed={6} />
        <Underline2 f={f} />
      </IndexCard>
      <RedString a={pinA} b={pinB} p={draw(f, 524, 552, Easing.inOut(Easing.cubic))} sag={60} />
      <Pin x={pinB.x} y={pinB.y} f={f} at={550} />
    </Stage>
  );
};
const Underline2: React.FC<{ f: number }> = ({ f }) => <Circle cx={250} cy={272} rx={260} ry={70} p={draw(f, 600, 610)} seed={15} width={10} />;

/* ---------------- shot 7: 47 tahun, diserahkan 1992 ---------------- */
const Shot7: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s7;
  const yrs = Math.round(47 * draw(f, 650, 690, Easing.out(Easing.cubic)));
  const cam = camAt(f, [
    [S, { x: 540, y: 760, z: 1.25, r: 2 }],
    [S + 10, { x: 540, y: 780, z: 1.02, r: 0 }, Easing.out(Easing.cubic)],
    [700, { x: 540, y: 800, z: 1.08, r: 0 }],
    [732, { x: 560, y: 1000, z: 0.86, r: -1 }],
    [CUT.s8, { x: 560, y: 1020, z: 0.95, r: -1 }],
  ]);
  const sh = shake(f, 733, 10, 12);
  const a = { x: 210, y: 520 };
  const b = { x: 870, y: 520 };
  const clipIn = draw(f, 727, 737, Easing.out(Easing.back(1.3)));
  return (
    <Stage
      f={f}
      cam={{ ...cam, x: cam.x + sh.x, y: cam.y + sh.y }}
      blur={whip(f, S - 8, 16, "x", 34)}
      hud={
        <>
          <Caption f={f} from={S + 2} to={704} y={1350} lines={[w("Ia menyimpannya", [614, 621]), w("hampir *47 tahun...", [642, 657, 685])]} seed={25} />
          <Caption f={f} from={705} to={CUT.s8} y={1350} lines={[w("baru diserahkan ke", [707, 715, 731]), w("negara, tahun *1992.", [733, 758, 769])]} seed={27} />
          <g opacity={clamp01((f - 740) / 8)}>
            <rect x={150} y={1470} width={780} height={40} fill="#FBF8F1" opacity={0.9} />
            <text x={540} y={1498} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={22} fill={D.ink}>
              Sumber: ANRI · setkab.go.id · detik.com
            </text>
          </g>
        </>
      }
    >
      <Desk seed={7} />
      <Sticky f={f} at={612} x={a.x} y={a.y + 90} w={290} rot={-6} lines={["1945"]} size={86} />
      <Pin x={a.x} y={a.y} f={f} at={614} />
      <RedString a={a} b={b} p={draw(f, 640, 700, Easing.inOut(Easing.cubic))} sag={30} />
      <Sheet x={540} y={830} w={640} h={230} rot={-2} seed={21} tone="white" opacity={clamp01((f - 640) / 8)}>
        <text x={320} y={150} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={110} fill={D.ink}>
          {`${yrs} TAHUN`}
        </text>
        <text x={320} y={50} textAnchor="middle" fontFamily={INK} fontSize={32} fill={D.red} letterSpacing={4}>
          DISIMPAN DIAM-DIAM
        </text>
      </Sheet>
      <Sticky f={f} at={769} x={b.x} y={b.y + 90} w={290} rot={6} lines={["1992"]} size={86} color={D.stickyBlue} />
      <Pin x={b.x} y={b.y} f={f} at={772} />
      {f >= 727 ? (
        <Clipping
          x={540}
          y={1450 + (1 - clipIn) * 700}
          w={900}
          h={820}
          rot={-3 + (1 - clipIn) * 8}
          seed={11}
          lift={1 - clipIn}
          paper="WARTA ARSIP"
          date="KORAN FIKTIF · ILUSTRASI"
          headline={["NASKAH ASLI", "KEMBALI KE NEGARA"]}
          headSize={70}
          cols={3}
        />
      ) : null}
      <Circle cx={b.x} cy={b.y + 90} rx={190} ry={130} p={draw(f, 776, 790)} seed={21} width={11} />
    </Stage>
  );
};

/* ---------------- shot 8: twist, draf kusut yang selamat ---------------- */
const Shot8: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s8;
  const cam = camAt(f, [
    [S, { x: 540, y: 900, z: 1.25, r: -3 }],
    [S + 12, { x: 540, y: 900, z: 0.9, r: 0 }, Easing.out(Easing.cubic)],
    [CUT.s9, { x: 560, y: 820, z: 1.08, r: -1 }],
  ]);
  const lensX = 300 + 520 * draw(f, 830, 900, Easing.inOut(Easing.cubic));
  const lensY = 700 + 120 * draw(f, 830, 900);
  const sh = shake(f, 909, 10, 10);
  const draftScene = (
    <Sheet x={540} y={880} w={DW} h={DH} rot={-2} seed={8} tone="old" scale={0.86}>
      <DraftInk write={allWritten} id="d8" />
      <Creases o={1} />
    </Sheet>
  );
  return (
    <Stage
      f={f}
      cam={{ ...cam, x: cam.x + sh.x, y: cam.y + sh.y }}
      blur={whip(f, S - 8, 16, "z", 26)}
      lamp={1.3}
      hud={
        <>
          <Caption f={f} from={S + 2} to={888} y={1350} lines={[w("Naskah yang kita", [824, 837, 840]), w("kenal hari ini...", [847, 856, 863])]} seed={29} />
          <Caption f={f} from={889} to={CUT.s9} y={1350} lines={[w("nyaris jadi", [890, 902]), w("*sampah.", [909])]} seed={31} tone="black" />
        </>
      }
    >
      <Desk seed={8} />
      <Pen x={1040} y={1540} rot={-40} />
      {draftScene}
      <Lens id="lens8" x={lensX} y={lensY} r={190} mag={1.9}>
        {draftScene}
      </Lens>
      <Stamp f={f} at={909} x={560} y={1010} text="NYARIS HILANG" rot={-9} size={84} />
    </Stage>
  );
};

/* ---------------- shot 9: penutup ---------------- */
const Shot9: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s9;
  const cam = camAt(f, [
    [S, { x: 540, y: 820, z: 1.2, r: 2 }],
    [S + 12, { x: 540, y: 860, z: 0.95, r: 0 }, Easing.out(Easing.cubic)],
    [CERITA_FRAMES, { x: 540, y: 880, z: 0.98, r: 0 }],
  ]);
  return (
    <Stage
      f={f}
      cam={cam}
      blur={whip(f, S - 8, 16, "z", 26)}
      dark={0.25 * clamp01((f - S - 10) / 10)}
      hud={<CtaSheet f={f} at={S + 4} ask="Mau bikin video kayak gini dari ketikan?" act="Komen MAU, link aku kirim ke DM" small="Dibuat dari 1 cerita yang diketik · TypeMotion" y={1060} />}
    >
      <Desk seed={9} />
      <Folder x={540} y={560} w={860} h={560} rot={-3} label="BERKAS 17-08" sub="NASKAH PROKLAMASI" />
      <Stamp f={f} at={S + 2} x={560} y={520} text="KASUS DITUTUP" rot={-8} size={80} />
      <Mug x={1080} y={300} f={f} />
    </Stage>
  );
};

const SHOTS: [number, number, React.FC<{ f: number }>][] = [
  [0, CUT.s2, Shot1],
  [CUT.s2, CUT.s3, Shot2],
  [CUT.s3, CUT.s4, Shot3],
  [CUT.s4, CUT.s5, Shot4],
  [CUT.s5, CUT.s6, Shot5],
  [CUT.s6, CUT.s7, Shot6],
  [CUT.s7, CUT.s8, Shot7],
  [CUT.s8, CUT.s9, Shot8],
  [CUT.s9, CERITA_FRAMES, Shot9],
];

export const ProklamasiCerita: React.FC = () => {
  const f = useCurrentFrame();
  const cur = SHOTS.find(([a, b]) => f >= a && f < b) ?? SHOTS[SHOTS.length - 1];
  const C = cur[2];
  return (
    <AbsoluteFill style={{ background: D.desk0 }}>
      <C f={f} />
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Brand f={f} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- sampul 1080x1350 ---------------- */
export const ProklamasiSampul: React.FC = () => {
  const f = 120;
  const cam: Cam = { x: 540, y: 880, z: 0.86, r: -1 };
  return (
    <AbsoluteFill style={{ background: D.desk0 }}>
      <div style={{ position: "absolute", left: 0, top: -285, width: 1080, height: 1920 }}>
          <Stage f={f} cam={cam} still>
            <Desk seed={8} />
            <Sheet x={540} y={940} w={DW} h={DH} rot={-3} seed={8} tone="old" scale={0.86}>
              <DraftInk write={allWritten} id="ds" />
              <Creases o={1} />
              <Circle cx={600} cy={dRow(6) - 14} rx={250} ry={60} p={1} seed={5} width={12} />
            </Sheet>
            <Bin x={1080} y={1300} part="back" />
            <Bin x={1080} y={1300} part="front" />
            <Sticky f={f} at={0} x={960} y={520} w={300} rot={8} lines={["05 =", "2605?"]} size={62} />
            <Pin x={960} y={390} />
            <Stamp f={f} at={-20} x={600} y={1260} text="NYARIS JADI SAMPAH" rot={-7} size={74} />
          </Stage>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center" }}>
        <div style={{ display: "inline-block", background: "#FBF8F1", padding: "10px 30px", transform: "rotate(-1.5deg)", fontFamily: TYPE, fontWeight: 700, fontSize: 74, color: D.ink, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
          Kasus Naskah
        </div>
        <br />
        <div style={{ display: "inline-block", marginTop: 14, background: D.hl, padding: "10px 30px", transform: "rotate(1deg)", fontFamily: TYPE, fontWeight: 700, fontSize: 74, color: D.ink, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
          Proklamasi
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, textAlign: "center" }}>
        <span style={{ background: D.manila, padding: "10px 26px", fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: D.ink, boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }}>
          Explainer Dokumen · TypeMotion
        </span>
      </div>
    </AbsoluteFill>
  );
};
