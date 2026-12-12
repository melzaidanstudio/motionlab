/**
 * Cerita uji (11 detik, tanpa suara): "Kenapa Selat Sunda jadi jalur penting" (kualitatif, tanpa angka).
 * Wilayah: kit/regions/selat-sunda.ts. Contoh paling ringkas untuk disalin.
 *
 * Fakta (geografi dasar, sama di Britannica dan Wikipedia "Sunda Strait"): Selat Sunda terletak di antara Sumatra
 * dan Jawa, menghubungkan Laut Jawa dengan Samudra Hindia. Jalan lain dari Samudra Hindia ke Laut Jawa lewat Selat
 * Malaka (mengitari ujung utara Sumatra). Tidak ada angka/tanggal, jadi tidak ada yang perlu dibuang.
 *
 * Beat: 0 kapal menerobos celah sempit (hook) | 2,8 s mundur: jalur memutar lewat Selat Malaka |
 *       6 s masuk lagi: Samudra Hindia - Laut Jawa, kompas | 8,7 s kartus + segel jangkar.
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import {
  AgeLayers,
  AnchorEmblem,
  BrandTag,
  camAt,
  Caption,
  capsFromLines,
  Cartouche,
  CoastInk,
  Compass,
  H,
  InkRing,
  InkRoute,
  Key,
  Label,
  MapBase,
  MapClip,
  MovingShip,
  Neatline,
  PaperDefs,
  pin,
  Pulse,
  RED,
  Rhumb,
  RibbonTag,
  RouteHead,
  SealStamp,
  Serpent,
  Sheet,
  Vignette,
  W,
  Wobble,
  World,
  atLen,
} from "../kit";
import { SELAT_SUNDA as R } from "../kit/regions/selat-sunda";

export const UJI_FRAMES = 330;

// Ketukan (frame). Kalau ada VO nanti: ganti angka ini dengan waktu kata VO.
const B = { malaka: 82, hindia: 178, laut: 222, judul: 262, segel: 292 };

const STRAIT = R.proj(105.85, -5.95);
const MAIN = R.line([[101.0, -10.2], [103.6, -8.2], [105.2, -6.9], [105.62, -6.35], [105.85, -5.95], [106.3, -5.55], [107.6, -5.2], [109.4, -5.0], [111.4, -5.4]]);
const LONG = R.line([
  [101.0, -10.2], [99.3, -7.0], [97.4, -4.0], [95.6, -0.8], [94.6, 2.8], [94.9, 6.4], [96.6, 6.7], [98.3, 5.1], [99.8, 3.7], [101.6, 2.15],
  [103.2, 0.95], [104.6, 0.3], [105.8, -0.9], [106.8, -1.6], [107.2, -2.8], [107.2, -4.2], [108.2, -5.0], [111.4, -5.4],
]);
const COMPASS = { x: 870, y: 1405 };

const KEYS: Key[] = [
  pin(-40, STRAIT, 540, 690, 2.8),
  pin(0, STRAIT, 540, 700, 2.5),
  pin(55, STRAIT, 540, 720, 2.1),
  { f: 110, x: 545, y: 900, s: 0.98 },
  { f: 160, x: 540, y: 905, s: 0.95 },
  pin(200, STRAIT, 540, 760, 1.85),
  pin(232, STRAIT, 540, 775, 1.75),
  { f: 262, x: 540, y: 770, s: 1.12 },
  { f: 330, x: 540, y: 768, s: 1.09 },
  { f: 400, x: 540, y: 766, s: 1.07 },
];

const CAPS = capsFromLines(
  [
    { at: 0, text: "Celah *sempit ini..." },
    { at: 40, text: "...jadi *jalan pintas kapal." },
    { at: B.malaka, text: "Tanpa dia, kapal *memutar jauh" },
    { at: 130, text: "lewat *Selat Malaka." },
    { at: B.hindia, text: "Ia menyambung *Samudra Hindia" },
    { at: B.laut, text: "dengan *Laut Jawa." },
    { at: B.judul, text: "Sempit, tapi *penting." },
  ],
  UJI_FRAMES,
);

export const UjiSelatSunda: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camAt(KEYS, frame);
  const s = cam.s;

  const rev = 260 + 1700 * ramp(frame, -50, 120, Easing.in(Easing.quad));
  const mainL = MAIN.len * (0.38 + 0.62 * ramp(frame, -20, 70, Easing.out(Easing.cubic)));
  const longL = LONG.len * ramp(frame, B.malaka - 4, B.malaka + 70, Easing.inOut(Easing.sin));
  const shipT = 0.3 + 0.36 * ramp(frame, -30, 80, Easing.out(Easing.sin)) + 0.3 * ramp(frame, 80, 330);
  const longShipT = 0.02 + 0.5 * ramp(frame, B.malaka + 6, 330, Easing.out(Easing.sin));
  const ringP = ramp(frame, 6, 30, Easing.out(Easing.cubic));
  const ringO = 1 - ramp(frame, B.malaka - 6, B.malaka + 8) + ramp(frame, B.hindia - 10, B.hindia + 6) * (1 - ramp(frame, B.judul - 6, B.judul + 6));
  const compP = ramp(frame, B.hindia - 6, B.hindia + 26, Easing.out(Easing.cubic));
  const serpP = ramp(frame, B.malaka + 20, B.malaka + 50);
  const flowOn = frame >= 70;
  const head = atLen(MAIN.pts, MAIN.c, mainL).p;

  return (
    <AbsoluteFill style={{ backgroundColor: "#1b110a", overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <PaperDefs />
        <World cam={cam}>
          <Sheet after={<AgeLayers />}>
            <MapClip>
              <MapBase region={R} rev={rev} clear={[{ ...COMPASS, r: 118 }]} rings={[22, 12]} />
              <Rhumb at={COMPASS} p={compP} />
              <CoastInk region={R} rev={rev} />
              <Pulse at={STRAIT} frame={frame} />
              <InkRing at={STRAIT} rx={34} ry={24} rot={-35} p={ringP} opacity={Math.min(1, ringO)} />

              <Wobble>
                <InkRoute line={LONG} len={longL} kind="lane" frame={frame} flow={longL > 0 ? 0.6 : 0} />
                <InkRoute line={MAIN} len={mainL} kind="main" frame={frame} flow={flowOn ? 0.7 : 0} />
              </Wobble>
              {mainL < MAIN.len - 1 ? <RouteHead at={head} /> : null}

              <MovingShip frame={frame} line={LONG} t={longShipT} scale={1.0} seed={4} op={ramp(frame, B.malaka, B.malaka + 8)} />
              <MovingShip frame={frame} line={MAIN} t={shipT} scale={0.8} seed={1} red />

              <g transform={`translate(230 ${1470 + (1 - serpP) * 30}) scale(1.3)`} opacity={serpP}>
                <Serpent frame={frame} />
              </g>
              <g transform={`translate(${COMPASS.x} ${COMPASS.y}) rotate(${ramp(frame, B.judul, 330) * 90})`}>
                <Compass p={compP} />
              </g>

              <Label id="sunda" frame={frame} s={s} start={-12} dur={18} at={{ x: STRAIT.x + 110 / s, y: STRAIT.y - 90 / s }} text="Selat Sunda" px={78} color={RED} until={B.malaka + 4} />
              <Label id="sunda2" frame={frame} s={s} start={B.hindia - 8} dur={16} at={{ x: STRAIT.x + 110 / s, y: STRAIT.y - 90 / s }} text="Selat Sunda" px={66} color={RED} until={B.judul - 4} />
              <Label id="malaka" frame={frame} s={s} start={130} dur={18} at={R.proj(100.2, 3.4)} text="Selat Malaka" px={52} rot={-38} />
              <Label id="sumatra" frame={frame} s={s} start={B.malaka + 10} dur={18} at={R.proj(101.6, -1.6)} text="Sumatra" px={56} rot={-42} until={B.hindia - 10} />
              <Label id="jawa" frame={frame} s={s} start={B.malaka + 16} dur={18} at={R.proj(109.2, -7.25)} text="Jawa" px={56} until={B.hindia - 10} />
            </MapClip>
            <Neatline region={R} />
            <RibbonTag at={{ x: 596, y: 1100 }} text="SAMUDRA HINDIA" tail="left" u={ramp(frame, B.hindia, B.hindia + 10, Easing.out(Easing.cubic))} px={50} s={s} />
            <RibbonTag at={{ x: 823, y: 857 }} text="LAUT JAWA" tail="up" u={ramp(frame, B.laut, B.laut + 10, Easing.out(Easing.cubic))} px={50} s={s} />
            <Cartouche id="judul" frame={frame} at={{ x: 540, y: 395 }} start={B.judul + 6} title="SELAT SUNDA" subtitle="Jalan Pintas" titleW={600} subW={300} />
          </Sheet>
          <SealStamp at={R.proj(106.7, -6.75)} t={frame - B.segel} size={1.2} emblem={<AnchorEmblem />} />
        </World>
        <Vignette />
      </svg>
      <Caption frame={frame} caps={CAPS} hideAt={UJI_FRAMES + 10} />
      <BrandTag frame={frame} text="TypeMotion" grow={50} />
    </AbsoluteFill>
  );
};

