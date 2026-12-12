/**
 * Still Sampul 1080x1350 untuk thumbnail feed: seluruh peta tergambar, rute merah, kapal, kompas, segel,
 * kartus besar "PETA KUNO / Perkamen" dan papan cerita contoh. Semua dari kit, frame tetap (F).
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  AgeLayers,
  CoastInk,
  Compass,
  Cartouche,
  Label,
  MapBase,
  MapClip,
  MovingShip,
  Neatline,
  PaperDefs,
  Pulse,
  REV_ALL,
  Rhumb,
  RouteHead,
  SealStamp,
  Serpent,
  Sheet,
  InkRoute,
  INK2,
  FONT,
  Vignette,
  VsBoard,
  Wobble,
  World,
  atLen,
} from "../kit";
import { NUSANTARA as R, SPICE_BRANCH_LL, SPICE_MAIN_LL } from "../kit/regions/nusantara";

const F = 120;
const SPICE = R.line(SPICE_MAIN_LL);
const BRANCH = R.line(SPICE_BRANCH_LL);
const L_CHINA = R.line([[114.6, 21.4], [113.0, 17.0], [110.6, 12.0], [108.3, 7.5], [106.0, 3.6]]);
const L_EUROPE = R.line([[93.5, -10.6], [98.5, -10.0], [102.6, -7.9], [105.0, -6.55]]);
const COMPASS = { x: 872, y: 1336 };
const CAM = { x: 540, y: 800, s: 1 }; // dunia = layar; viewBox memotong y 285..1635

export const Sampul: React.FC = () => {
  const shipAt = 0.47;
  const head = atLen(SPICE.pts, SPICE.c, SPICE.len * 0.82).p;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1b110a" }}>
      <svg width={1080} height={1350} viewBox="0 285 1080 1350">
        <PaperDefs />
        <World cam={CAM}>
          <Sheet after={<AgeLayers />}>
            <MapClip>
              <MapBase region={R} rev={REV_ALL} glow={{ sorot: 0.7 }} clear={[{ ...COMPASS, r: 118 }]} graticule={{ lons: [100, 110, 120, 130, 140], lats: [-20, -10, 10, 20, 30], equator: true }} />
              <Rhumb at={COMPASS} p={1} />
              <CoastInk region={R} rev={REV_ALL} />
              <Pulse at={R.proj(127.36, 0.72)} frame={F} />
              <Wobble>
                <InkRoute line={L_CHINA} len={L_CHINA.len} kind="lane" />
                <InkRoute line={L_EUROPE} len={L_EUROPE.len} kind="lane" />
              </Wobble>
              <Wobble>
                <InkRoute line={BRANCH} len={BRANCH.len} kind="branch" />
                <InkRoute line={SPICE} len={SPICE.len * 0.82} kind="main" />
              </Wobble>
              <RouteHead at={head} />
              <MovingShip frame={F} line={SPICE} t={shipAt} scale={1.0} seed={0} red />
              <MovingShip frame={F} line={L_CHINA} t={0.6} scale={0.7} seed={7} />
              <MovingShip frame={F} line={L_EUROPE} t={0.75} scale={0.7} seed={8} />
              <g transform="translate(205 1425) scale(1.2)">
                <Serpent frame={F} />
              </g>
              <g transform={`translate(${COMPASS.x} ${COMPASS.y})`}>
                <Compass p={1} />
              </g>
              <Label id="hindia" frame={F} s={1} start={0} at={{ x: 470, y: 1262 }} text="SAMUDRA HINDIA" px={46} font={FONT.fellSc} color={INK2} spacing={4} wf={0.6} />
              <Label id="mal" frame={F} s={1} start={0} at={{ x: 880, y: 905 }} text="Maluku" px={64} />
            </MapClip>
            <Neatline region={R} lons={[94, 141]} lats={[-45, 34]} />
            <Cartouche id="cv" frame={F} at={{ x: 540, y: 470 }} start={0} title="PETA KUNO" subtitle="Perkamen" hw={400} titleSize={104} subSize={72} titleW={760} subW={300} />
          </Sheet>
          <SealStamp at={R.proj(129.8, -4.56)} t={60} />
        </World>
        <VsBoard left="PULAU RUN" right="MANHATTAN" vp={1} op={1} mt={30} y={1480} />
        <Vignette />
      </svg>
    </AbsoluteFill>
  );
};
