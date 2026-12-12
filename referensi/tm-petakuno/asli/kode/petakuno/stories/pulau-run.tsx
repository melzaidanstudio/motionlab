/**
 * Cerita contoh (21,9 detik + kartu penutup): "Kenapa Pulau Run pernah lebih berharga dari Manhattan?"
 * Wilayah: regions/nusantara.ts. Semua ketukan diambil dari waktu kata VO (pulau-run.vo.ts).
 *
 * Fakta yang dipakai (masing-masing dicek di dua sumber): pala dulu hanya tumbuh di Kepulauan Banda, Maluku;
 * Perjanjian Breda 1667: Belanda mempertahankan Pulau Run, Inggris mendapat New Amsterdam (sekarang Manhattan).
 *
 * Susunan: svg dunia (kamera) -> svg layar (medali, pita, sisipan, papan vs, kotak ketik) -> caption -> merek -> penutup.
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import {
  AgeLayers,
  Caption,
  capsFromWords,
  CoastInk,
  Compass,
  camAt,
  Cartouche,
  BrandTag,
  FONT,
  FRAME,
  H,
  IconMedal,
  InkRing,
  InkRoute,
  INK,
  INK2,
  Inset,
  InsetLand,
  Key,
  Label,
  MapBase,
  MapClip,
  MovingShip,
  Neatline,
  Nutmeg,
  P,
  PAPER_LT,
  PaperDefs,
  pin,
  Pulse,
  RED,
  Rhumb,
  Ribbon,
  RibbonTag,
  RouteHead,
  SealStamp,
  Serpent,
  Sheet,
  Ship,
  Vignette,
  VsBoard,
  W,
  Wobble,
  World,
  Write,
  atLen,
  toScreen,
} from "../kit";
import { NUSANTARA as R, SPICE_BRANCH_LL, SPICE_MAIN_LL } from "../kit/regions/nusantara";
import { VO, VO_END } from "./pulau-run.vo";

const wf0 = (k: string, i: number) => VO.find((c) => c.k === k)!.words[i].f0;
const vfr = (k: string) => VO.find((c) => c.k === k)!.fr;
/** Ketukan cerita (frame), semua dari waktu kata VO. */
const B = {
  pala: wf0("kenapa3", 1),
  sini: wf0("kenapa3", 4),
  kep: wf0("kenapa3", 8),
  banda: wf0("kenapa3", 9),
  maluku: wf0("kenapa3", 10),
  e: vfr("eropa3"),
  eropa: wf0("eropa3", 4),
  br: vfr("breda3"),
  breda: wf0("breda3", 2),
  year: wf0("breda3", 4),
  pulauRun: wf0("breda3", 7),
  inggris: wf0("breda3", 10),
  nam: wf0("breda3", 12),
  manh: wf0("breda3", 17),
  d: vfr("dapur3"),
  pala2: wf0("dapur3", 1),
  sekarang: wf0("dapur3", 3),
  dapurmu: wf0("dapur3", 6),
};
const PROOF = VO_END + 4; // bukti ketikan 1,5 s
const OUTRO = PROOF + 45;
export const PULAU_RUN_FRAMES = OUTRO + 105; // kartu penutup 3,5 s

const proj = R.proj;
const MALUKU = R.focus;

// ---------------------------------------------------------------------------
// Jalur & kapal
const SPICE = R.line(SPICE_MAIN_LL);
const BRANCH = R.line(SPICE_BRANCH_LL);
const shipL = (f: number) => 22 + (SPICE.len + 40 - 22) * ramp(f, B.e - 4, B.eropa + 12, Easing.inOut(Easing.sin));

// jalur pedagang
const L_WEST = R.line([[93.5, 7.0], [96.6, 6.9], [98.4, 5.9], [99.9, 4.0]]);
const L_CHINA = R.line([[114.6, 21.4], [113.0, 17.0], [110.6, 12.0], [108.3, 7.5], [106.0, 3.6]]);
const L_EUROPE = R.line([[93.5, -10.6], [98.5, -10.0], [102.6, -7.9], [105.0, -6.55]]);
// jalur keluar peta (rempah terus berlayar)
const OUT_WEST = R.line([[97.6, 6.1], [96.6, 6.6], [95.6, 7.0]]);
const OUT_NORTH = R.line([[104.6, 1.6], [106.4, 5.0], [109.0, 10.0], [111.0, 15.5], [113.4, 20.8]]);

// Kepulauan Banda (stilisasi, jarak antarpulau dibesarkan supaya terbaca saat zoom 4-5x)
const BANDA_C = proj(129.8, -4.56);
const RUN: P = { x: BANDA_C.x - 26, y: BANDA_C.y - 2 };
const ISL = 2.2;
const BANDA_ISLES: { id: string; x: number; y: number; d: string }[] = [
  { id: "run", x: RUN.x, y: RUN.y, d: "M-3.4 -0.6 C-2.8 -2.2 0.6 -2.4 2.8 -1.4 C4 -0.6 3.4 1.2 1.6 1.6 C-0.6 2.1 -3.8 1.0 -3.4 -0.6 Z" },
  { id: "ai", x: BANDA_C.x - 13, y: BANDA_C.y - 4.5, d: "M-2.4 -0.4 C-2 -2 1.6 -2.2 2.4 -0.6 C2.8 1 0.4 2.2 -1.2 1.8 C-2.4 1.4 -2.6 0.4 -2.4 -0.4 Z" },
  { id: "api", x: BANDA_C.x - 1, y: BANDA_C.y - 8, d: "M-2.6 0 C-2.6 -2.4 2.6 -2.6 2.8 0 C2.8 2.4 -2.4 2.6 -2.6 0 Z" },
  { id: "neira", x: BANDA_C.x + 5, y: BANDA_C.y - 2, d: "M-2.2 -1 C-1 -2.6 2.6 -1.6 2.4 0.4 C2.2 2 -0.6 2.4 -1.8 1.2 C-2.6 0.4 -2.6 -0.4 -2.2 -1 Z" },
  { id: "besar", x: BANDA_C.x + 13, y: BANDA_C.y + 8, d: "M-6 -2.6 C-2 0.6 4 0.4 7.4 -3.4 C8.4 -1.6 7 2.4 3 4 C-1.6 5.4 -6.4 3 -7.6 -0.6 Z" },
];

// ---------------------------------------------------------------------------
// Kamera
const KEYS: Key[] = [
  pin(-40, RUN, 540, 700, 5.0),
  pin(0, RUN, 540, 700, 5.1),
  pin(B.sini - 4, RUN, 540, 705, 5.5),
  { f: B.sini + 18, x: 790, y: 1030, s: 2.25 },
  { f: B.e - 4, x: 784, y: 1020, s: 2.35 },
  { f: B.e + 18, x: 560, y: 965, s: 0.95 },
  { f: B.br - 6, x: 548, y: 965, s: 0.92 },
  pin(B.br + 22, RUN, 540, 740, 4.0),
  pin(B.inggris - 4, RUN, 540, 745, 4.3),
  pin(B.inggris + 20, RUN, 290, 740, 4.35),
  pin(B.d - 2, RUN, 285, 738, 4.45),
  pin(B.d + 4, RUN, 285, 738, 4.4),
  { f: B.d + 30, x: 545, y: 962, s: 0.92 },
  { f: OUTRO - 20, x: 540, y: 960, s: 0.895 },
  { f: OUTRO + 90, x: 540, y: 958, s: 0.885 },
  { f: OUTRO + 200, x: 540, y: 958, s: 0.88 },
];

const CARTO = { x: 540, y: 420 };
const COMPASS = { x: 872, y: 1336 };
const SERPENT = { x: 205, y: 1425 };
const TERNATE = proj(127.36, 0.72);
const BANDA = proj(129.8, -4.56);
const MED_N = { x: 905, y: 1125 }; // titik peta tujuan medali pala
const MED_R = 66;

// ---------------------------------------------------------------------------
// Teks VO per frasa, * = kata merah. Jumlah kata tiap klip = jumlah kata di VO.
const PHRASES: Record<string, string[][]> = {
  hook3: [["Pulau", "sekecil", "ini..."], ["pernah", "lebih", "*berharga"], ["dari", "*Manhattan."]],
  kenapa3: [["Karena", "*pala,"], ["dulu", "cuma", "tumbuh", "di", "sini,"], ["di", "Kepulauan", "*Banda,", "*Maluku."]],
  eropa3: [["*Diburu", "kapal-kapal"], ["sampai", "ke", "*Eropa."]],
  breda3: [["Lewat", "*Perjanjian", "*Breda"], ["tahun", "*1667,"], ["Belanda", "mempertahankan"], ["*Pulau", "*Run,"], ["dan", "Inggris", "mendapat"], ["*New", "*Amsterdam..."], ["yang", "sekarang", "jadi", "*Manhattan."]],
  dapur3: [["Dan", "*pala", "itu..."], ["sekarang", "ada", "di", "*dapurmu."]],
};
const CAPS = capsFromWords(VO, PHRASES, PROOF);

const MANHATTAN = "M-50 192 C-66 176 -58 140 -46 104 C-34 66 -22 30 -8 -12 C4 -50 22 -100 40 -146 C50 -172 62 -196 80 -206 C94 -212 100 -196 96 -180 C90 -160 92 -140 84 -118 C74 -90 64 -60 50 -24 C38 8 30 40 18 76 C8 108 0 140 -14 168 C-24 188 -36 200 -50 192 Z";

export const PulauRun: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camAt(KEYS, frame);
  const s = cam.s;

  // tinta pantai menyebar dari Maluku (sudah berjalan di frame 0)
  const rev = 330 + 1500 * ramp(frame, -55, 80, Easing.in(Easing.quad));

  // rute rempah melesat sampai tepi barat
  const headL = SPICE.len * (0.02 + 0.98 * ramp(frame, B.e - 6, B.eropa, Easing.out(Easing.cubic)));
  const brL = BRANCH.len * ramp(frame, B.e - 6, B.e + 20, Easing.out(Easing.quad));
  const head = atLen(SPICE.pts, SPICE.c, headL).p;

  // kapal rempah
  const sL = shipL(frame);
  const sp = atLen(SPICE.pts, SPICE.c, sL).p;
  const sp2 = atLen(SPICE.pts, SPICE.c, sL + 14).p;
  const goingRight = sp2.x - sp.x > 4;
  const wakeOn = frame >= B.e;

  const ringP = ramp(frame, B.maluku - 8, B.maluku + 14, Easing.out(Easing.cubic));
  const ringOut = 1 - ramp(frame, B.e - 2, B.e + 12);
  const malukuGlow = ramp(frame, B.maluku - 6, B.maluku + 6) * (1 - ramp(frame, B.e, B.e + 30)) + ramp(frame, B.d, B.d + 25) * (1 - ramp(frame, OUTRO - 6, OUTRO + 14)) * 0.6;
  const compP = ramp(frame, B.e + 4, B.e + 34, Easing.out(Easing.cubic));
  const compSpin = ramp(frame, B.sekarang - 6, B.dapurmu + 4, Easing.inOut(Easing.cubic)) * 360;
  const rhumbP = ramp(frame, B.e + 4, B.e + 50);
  const serpP = ramp(frame, B.e + 10, B.e + 40);
  const outWest = ramp(frame, B.eropa - 10, B.eropa + 6, Easing.out(Easing.quad));
  const outNorth = ramp(frame, B.e + 14, B.e + 50, Easing.out(Easing.quad));
  const flowOn = frame >= B.eropa;

  // kapal pedagang
  const tIndia = ramp(frame, B.e + 6, B.e + 70, Easing.out(Easing.sin));
  const tArab = ramp(frame, B.e + 12, B.e + 70, Easing.out(Easing.sin));
  const tChina = ramp(frame, B.e + 18, B.e + 70, Easing.out(Easing.sin));
  const tEuro = ramp(frame, B.eropa - 14, B.eropa + 40, Easing.out(Easing.sin));
  const laneW = ramp(frame, B.e + 6, B.e + 30);
  const laneC = ramp(frame, B.e + 18, B.e + 40);
  const laneE = ramp(frame, B.eropa - 14, B.eropa + 10);

  // pelintir: Pulau Run
  const twistOn = 1 - ramp(frame, B.sini, B.sini + 14) + ramp(frame, B.br, B.br + 16) * (1 - ramp(frame, B.d + 4, B.d + 20));
  const islesP = ramp(frame, -40, -6);
  const runRing = ramp(frame, -16, 6, Easing.out(Easing.cubic));
  const runPulse = frame - B.pulauRun;

  const outroP = ramp(frame, OUTRO, OUTRO + 9, Easing.out(Easing.cubic));
  const tagU = (a: number) => ramp(frame, a, a + 10, Easing.out(Easing.cubic));
  const flow = (on: boolean, v: number) => (on ? v : 0);

  // ---- lapisan layar
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const k = ramp(frame, B.sini, B.sini + 16, Easing.inOut(Easing.cubic));
  const opA = 1 - ramp(frame, B.e - 4, B.e + 8);
  const mN = toScreen(cam, MED_N);
  const nx = lerp(540, mN.x, k);
  const ny = lerp(360, mN.y, k);
  const nr = lerp(160, MED_R * s, k);
  const bS = toScreen(cam, BANDA);
  const bd = Math.hypot(bS.x - nx, bS.y - ny) || 1;
  const bu = ramp(frame, B.breda - 2, B.breda + 10, Easing.out(Easing.cubic));
  const bo = 1 - ramp(frame, B.d + 2, B.d + 14);
  const ip = ramp(frame, B.inggris - 2, B.inggris + 16, Easing.out(Easing.cubic));
  const io = 1 - ramp(frame, B.d + 2, B.d + 14);
  const mp = ramp(frame, B.inggris + 4, B.inggris + 30);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1b110a", overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <PaperDefs />
        <World cam={cam}>
          <Sheet after={<AgeLayers />}>
            <MapClip>
              <MapBase
                region={R}
                rev={rev}
                glow={{ sorot: malukuGlow }}
                clear={[{ ...COMPASS, r: 118 }]}
                graticule={{ lons: [100, 110, 120, 130, 140], lats: [-20, -10, 10, 20, 30], equator: true }}
              />
              <Rhumb at={COMPASS} p={rhumbP} opacity={1 - twistOn} />
              <CoastInk region={R} rev={rev} dotOpacity={(d) => (d.id.startsWith("banda") ? 1 - twistOn : 1)} />

              {/* pulau rempah: lingkaran merah berdenyut */}
              {[TERNATE, BANDA].map((p, i) => (
                <Pulse key={i} at={p} frame={frame} seed={i} opacity={1 - twistOn} />
              ))}

              {/* Kepulauan Banda (muncul saat zoom pelintir) */}
              {twistOn > 0 ? (
                <g opacity={twistOn}>
                  {BANDA_ISLES.map((isl) => (
                    <g key={isl.id} transform={`translate(${isl.x} ${isl.y}) scale(${ISL})`}>
                      <path d={isl.d} fill="none" stroke={INK} strokeWidth={4.2} opacity={0.18 * islesP} strokeLinejoin="round" />
                      <path d={isl.d} fill="none" stroke={INK} strokeWidth={2.2} opacity={0.3 * islesP} strokeLinejoin="round" />
                      <path d={isl.d} fill={isl.id === "run" ? "#e2b58a" : PAPER_LT} stroke={INK} strokeWidth={0.42} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - islesP} />
                      <path d={isl.d} fill={isl.id === "run" ? RED : "#b5502f"} opacity={(isl.id === "run" ? 0.3 : 0.14) * islesP} />
                    </g>
                  ))}
                  <path
                    d={`M${BANDA_ISLES[2].x - 3.5} ${BANDA_ISLES[2].y + 1.3} L${BANDA_ISLES[2].x} ${BANDA_ISLES[2].y - 4} L${BANDA_ISLES[2].x + 3.5} ${BANDA_ISLES[2].y + 1.3}`}
                    fill="none"
                    stroke={INK}
                    strokeWidth={0.6}
                    opacity={islesP}
                  />
                  {[-3.4, 0, 3.4].map((dx, i) => (
                    <circle key={i} cx={RUN.x + dx} cy={RUN.y - 0.8} r={1.5} fill="#5f6b2e" stroke={INK} strokeWidth={0.3} opacity={islesP} />
                  ))}
                  {runPulse >= 0 && runPulse < 24 ? (
                    <ellipse cx={RUN.x} cy={RUN.y} rx={22 + runPulse * 1.6} ry={16 + runPulse * 1.2} fill="none" stroke={RED} strokeWidth={1.4} opacity={(1 - runPulse / 24) * 0.9} />
                  ) : null}
                  <InkRing at={RUN} rx={22} ry={16} rot={-8} width={1.4} p={runRing} />
                </g>
              ) : null}

              {/* lingkaran tinta di sekitar Maluku */}
              <InkRing at={{ x: MALUKU.x + 8, y: MALUKU.y + 2 }} rx={78} ry={118} rot={-14} p={ringP} opacity={ringOut} />

              {/* jalur keluar peta, jalur pedagang, rute rempah */}
              <Wobble>
                <InkRoute line={OUT_WEST} len={OUT_WEST.len * outWest} kind="main" />
                <InkRoute line={OUT_NORTH} len={OUT_NORTH.len * outNorth} kind="branch" />
              </Wobble>
              {outNorth > 0.98 ? (() => {
                const e = OUT_NORTH.pts[OUT_NORTH.pts.length - 1];
                return <path d={`M${e.x - 9} ${e.y + 6} L${e.x + 3} ${e.y - 9} L${e.x + 8} ${e.y + 8}`} fill="none" stroke={RED} strokeWidth={3} />;
              })() : null}
              <Wobble>
                <InkRoute line={L_WEST} len={L_WEST.len * laneW} kind="lane" frame={frame} flow={flow(flowOn, 0.6)} />
                <InkRoute line={L_CHINA} len={L_CHINA.len * laneC} kind="lane" frame={frame} flow={flow(flowOn, 0.6)} />
                <InkRoute line={L_EUROPE} len={L_EUROPE.len * laneE} kind="lane" frame={frame} flow={flow(flowOn, 0.6)} />
              </Wobble>
              <Wobble>
                <InkRoute line={BRANCH} len={brL} kind="branch" opacity={0.95 * (1 - twistOn)} frame={frame} flow={flow(flowOn, 0.7)} />
                <InkRoute line={SPICE} len={headL} kind="main" frame={frame} flow={flow(flowOn, 0.7)} />
                {wakeOn ? <InkRoute line={SPICE} len={Math.min(sL, SPICE.len)} dash="none" width={4.2} opacity={0.55 * (1 - ramp(frame, B.br - 10, B.br))} /> : null}
              </Wobble>
              {headL < SPICE.len - 1 ? <RouteHead at={head} /> : null}

              <MovingShip frame={frame} line={L_WEST} t={0.02 + 0.98 * tIndia} scale={0.66} seed={5} op={tIndia > 0 ? 1 : 0} />
              <MovingShip frame={frame} line={L_WEST} t={0.02 + 0.78 * tArab} scale={0.62} seed={6} op={tArab > 0 ? 1 : 0} />
              <MovingShip frame={frame} line={L_CHINA} t={0.04 + 0.96 * tChina} scale={0.66} seed={7} op={tChina > 0 ? 1 : 0} />
              <MovingShip frame={frame} line={L_EUROPE} t={0.02 + 0.98 * tEuro} scale={0.66} seed={8} op={tEuro > 0 ? 1 : 0} />

              <g transform={`translate(${SERPENT.x} ${SERPENT.y + (1 - serpP) * 30}) scale(1.2)`} opacity={serpP * (1 - twistOn)}>
                <Serpent frame={frame} />
              </g>

              {/* kapal rempah */}
              <g
                opacity={ramp(frame, B.e - 8, B.e)}
                transform={`translate(${sp.x} ${sp.y - 4 + Math.sin(frame * 0.17) * 1.4}) rotate(${Math.sin(frame * 0.14) * 3}) scale(${goingRight ? -0.78 : 0.78} 0.78)`}
              >
                <Ship frame={frame} />
              </g>

              <g transform={`translate(${COMPASS.x} ${COMPASS.y}) rotate(${compSpin})`} opacity={1 - twistOn}>
                <Compass p={compP} />
              </g>

              {/* label: ukuran tetap terbaca di layar */}
              <Label id="kep" frame={frame} s={s} start={B.kep - 4} dur={18} at={{ x: 845, y: proj(133.7, 3.4).y - 22 / s }} text="Kepulauan" px={60} />
              <Label id="mal" frame={frame} s={s} start={B.maluku - 4} dur={18} at={{ x: 845, y: proj(133.7, 3.4).y + 46 / s }} text="Maluku" px={80} />
              <Label id="hindia" frame={frame} s={s} start={B.e + 12} dur={24} at={{ x: 470, y: 1262 }} text="SAMUDRA HINDIA" px={58} font={FONT.fellSc} color={INK2} spacing={4} wf={0.6} />
              <Label id="run0" frame={frame} s={s} start={-30} dur={16} at={{ x: RUN.x, y: RUN.y - 19 - 46 / s }} text="Pulau Run" px={80} color={RED} until={B.pala - 8} />
              <Label id="run" frame={frame} s={s} start={B.pulauRun - 4} dur={14} at={{ x: RUN.x, y: RUN.y - 19 - 46 / s }} text="Pulau Run" px={76} color={RED} until={B.nam} />
              <Label id="banda" frame={frame} s={s} start={B.banda - 4} dur={14} at={{ x: BANDA_C.x + 10, y: BANDA_C.y + 16 + 34 / s }} text="Banda" px={60} until={B.d + 4} />
            </MapClip>

            <Neatline region={R} lons={[94, 141]} lats={[-45, 34]} />
            {outWest > 0.95 ? (
              <path d={`M${FRAME.x0 + 30} ${proj(95.6, 7).y - 10} L${FRAME.x0 + 14} ${proj(95.6, 7).y} L${FRAME.x0 + 30} ${proj(95.6, 7).y + 10}`} fill="none" stroke={RED} strokeWidth={3.4} />
            ) : null}

            {/* pita asal pedagang */}
            <RibbonTag at={{ x: 178, y: 700 }} text="INDIA" u={tagU(B.e + 8)} px={66} s={s} />
            <RibbonTag at={{ x: 178, y: 815 }} text="ARAB" u={tagU(B.e + 14)} px={66} s={s} />
            <RibbonTag at={{ x: 178, y: 1150 }} text="EROPA" u={ramp(frame, B.eropa - 6, B.eropa + 6, Easing.out(Easing.cubic))} px={66} s={s} />
            <RibbonTag at={{ x: 560, y: 590 }} text="TIONGKOK" tail="up" u={tagU(B.e + 20)} px={66} s={s} />

            <Cartouche id="carto" frame={frame} at={CARTO} start={B.sekarang} title="JALUR REMPAH" subtitle="Nusantara" titleW={620} subW={210} />
          </Sheet>

          <SealStamp at={BANDA_C} t={frame - B.dapurmu} />
        </World>
        <Vignette />
      </svg>

      {/* ===== lapisan layar ===== */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        {/* "Karena pala": medali besar lalu menempel ke Banda */}
        {frame < B.e + 10 ? (
          <>
            {k > 0 ? (
              <path
                d={`M${nx + ((bS.x - nx) / bd) * nr} ${ny + ((bS.y - ny) / bd) * nr} L${bS.x - ((bS.x - nx) / bd) * 14} ${bS.y - ((bS.y - ny) / bd) * 14}`}
                fill="none"
                stroke={INK}
                strokeWidth={2.4}
                strokeDasharray="6 7"
                opacity={k * opA}
              />
            ) : null}
            <IconMedal x={nx} y={ny} r={nr} p={ramp(frame, B.pala - 8, B.pala + 12)} op={opA} label="pala">
              <Nutmeg p={ramp(ramp(frame, B.pala - 8, B.pala + 12), 0.15, 1)} />
            </IconMedal>
          </>
        ) : null}
        <IconMedal x={540} y={520} r={165} p={ramp(frame, B.pala2 - 8, B.pala2 + 10)} op={1 - ramp(frame, B.sekarang - 8, B.sekarang + 2)} label="pala">
          <Nutmeg p={ramp(ramp(frame, B.pala2 - 8, B.pala2 + 10), 0.15, 1)} />
        </IconMedal>

        {/* pita Perjanjian Breda 1667 */}
        {bu > 0 && bo > 0 ? (
          <g transform="translate(540 300)" opacity={bo}>
            <Ribbon w={780} h={132} u={bu} tail="left" />
            <text x={-130} y={4} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT.fell} fontSize={64} fill={INK} opacity={ramp(bu, 0.5, 1)}>
              Perjanjian Breda
            </text>
            <text x={250} y={6} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT.cinzel} fontSize={74} fill={RED} opacity={ramp(frame, B.year - 3, B.year + 5)}>
              1667
            </text>
          </g>
        ) : null}

        {/* sisipan Manhattan */}
        <Inset
          id="man"
          x={790}
          y={705}
          enter={ip}
          opacity={io}
          over={
            <>
              <Write id="nam" frame={frame} start={B.nam - 2} dur={14} at={{ x: 0, y: 222 }} text="New Amsterdam" size={40} font={FONT.fell} w={250} />
              <Write id="manh" frame={frame} start={B.manh - 3} dur={14} at={{ x: 6, y: -220 }} text="Manhattan" size={60} font={FONT.fell} color={RED} w={260} />
            </>
          }
        >
          <InsetLand d="M-200 -270 L-120 -270 C-112 -180 -128 -90 -110 0 C-96 80 -124 170 -110 270 L-200 270 Z" p={mp} />
          <InsetLand d="M200 -40 C150 -20 120 40 110 110 C100 170 60 220 40 270 L200 270 Z" p={mp} />
          <InsetLand d={MANHATTAN} p={mp} hi />
          <g transform="translate(-44 178)" opacity={ramp(mp, 0.6, 1)}>
            <polygon points="0,-11 4,-4 11,-4 6,2 8,10 0,5 -8,10 -6,2 -11,-4 -4,-4" fill={RED} stroke={INK} strokeWidth={1.2} />
          </g>
        </Inset>

        {/* papan PULAU RUN vs MANHATTAN (hook dan Breda) */}
        <VsBoard left="PULAU RUN" right="MANHATTAN" vp={ramp(frame, -8, 2, Easing.out(Easing.cubic))} op={1 - ramp(frame, B.pala - 4, B.pala + 6)} mt={frame - 12} />
        <VsBoard left="PULAU RUN" right="MANHATTAN" vp={ramp(frame, B.nam, B.nam + 10, Easing.out(Easing.cubic))} op={1 - ramp(frame, B.d + 2, B.d + 12)} mt={frame - B.manh} />

        <ProofBox frame={frame} at={PROOF} outro={OUTRO} prompt="Bikin video peta kuno: kenapa Pulau Run pernah lebih berharga dari Manhattan?" />
      </svg>

      <Caption frame={frame} caps={CAPS} hideAt={PROOF} />
      <BrandTag frame={frame} text="TypeMotion" grow={50} hideAt={PROOF} />
      <OutroCard frame={frame} at={OUTRO} p={outroP} />
    </AbsoluteFill>
  );
};

/** Kotak ketik "bukti ketikan" (pemasaran TypeMotion). Boleh dibuang di cerita pembeli. */
const ProofBox: React.FC<{ frame: number; at: number; outro: number; prompt: string }> = ({ frame, at, outro, prompt }) => {
  const pi = ramp(frame, at - 6, at + 4, Easing.out(Easing.cubic));
  if (pi <= 0 || frame >= outro + 10) return null;
  const n = Math.round(prompt.length * ramp(frame, at, at + 28));
  const sent = frame >= at + 34;
  const po = 1 - ramp(frame, outro - 2, outro + 8);
  return (
    <g opacity={po}>
      <rect x={0} y={0} width={W} height={H} fill="#140b04" opacity={0.42 * pi} />
      <g transform={`translate(540 ${900 + (1 - pi) * 60})`} opacity={pi}>
        <rect x={-450} y={-170} width={900} height={340} rx={26} fill="#000" opacity={0.35} transform="translate(6 10)" filter="url(#pk-blur14)" />
        <rect x={-450} y={-170} width={900} height={340} rx={26} fill="#f7eed8" stroke={INK} strokeWidth={2.5} />
        <text x={-410} y={-126} fontFamily={FONT.fellUp} fontSize={32} fill={INK2} opacity={0.8}>
          Ketik ceritamu
        </text>
        <foreignObject x={-410} y={-100} width={740} height={250}>
          <div style={{ fontFamily: FONT.fellUp, fontSize: 52, lineHeight: 1.16, color: INK }}>
            {prompt.slice(0, n)}
            <span style={{ display: "inline-block", width: 3, height: 50, marginLeft: 2, verticalAlign: "-6px", background: INK, opacity: sent ? 0 : Math.floor(frame / 8) % 2 ? 0.2 : 1 }} />
          </div>
        </foreignObject>
        <g transform={`translate(384 110) scale(${sent ? 1 - 0.12 * Math.max(0, 1 - (frame - at - 34) / 5) : 1})`}>
          <circle r={34} fill={sent ? RED : "#b98a6a"} />
          <path d="M-12 12 L12 -12 M-4 -12 L12 -12 L12 4" fill="none" stroke="#f7eed8" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </g>
  );
};

/** Kartu penutup ajakan (pemasaran TypeMotion). Ganti teksnya untuk cerita pembeli. */
const OutroCard: React.FC<{ frame: number; at: number; p: number }> = ({ frame, at, p }) =>
  frame >= at ? (
    <AbsoluteFill style={{ backgroundColor: `rgba(20,11,4,${0.62 * p})` }}>
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          top: 560,
          padding: "56px 46px 60px",
          background: "linear-gradient(180deg, #f2e4c0 0%, #e6d0a0 100%)",
          border: `4px solid ${INK}`,
          outline: `1.5px solid ${RED}`,
          outlineOffset: -14,
          boxShadow: "0 18px 50px rgba(0,0,0,0.6), inset 0 0 60px rgba(120,70,20,0.3)",
          transform: `translateY(${(1 - p) * 120}px) rotate(${-1.2 + p * 0.4}deg)`,
          opacity: Math.min(1, p * 1.6),
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: FONT.fell, fontSize: 76, color: INK, lineHeight: 1.12 }}>Mau bikin video kayak gini dari ketikan?</div>
        <div style={{ height: 2, background: INK, opacity: 0.5, margin: "30px 60px 26px" }} />
        <div style={{ fontFamily: FONT.fellUp, fontSize: 64, color: RED, lineHeight: 1.15, opacity: ramp(frame, at + 4, at + 10) }}>
          Komen MAU,
          <br />
          link aku kirim ke DM
        </div>
        <div style={{ fontFamily: FONT.fell, fontSize: 36, color: INK2, marginTop: 30, opacity: ramp(frame, at + 6, at + 12) }}>
          Dibuat dari <span style={{ fontFamily: FONT.cinzel, fontSize: 32 }}>1</span> cerita yang diketik ·{" "}
          <span style={{ fontFamily: FONT.cinzel, fontWeight: 700, fontSize: 38, color: INK, letterSpacing: 2 }}>TypeMotion</span>
        </div>
      </div>
    </AbsoluteFill>
  ) : null;
