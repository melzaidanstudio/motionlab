/**
 * Cat Air Dongeng: video uji 11 detik.
 * Halaman buku cerita: ilustrasi cat air dalam vinyet yang memudar ke kertas putih, teks di bawahnya.
 * Satu garis waktu cerita (timeline.ts), tiga kamera; pindah shot = cat baru merembes di atas yang lama.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BEATS } from "../../core/scenario";
import { ramp } from "../../core/ease";
import { PAPER, PaintCtx, PaintDefs } from "./paint";
import { flapGeom } from "./timeline";
import {
  SCREEN_CX,
  SCREEN_CY,
  bleed2,
  bleed3,
  cam1,
  cam2,
  cam3,
  catPose,
  coffeeLevel,
  dawn,
  flapDeg,
  GLASS,
  KETTLE_REST,
  kettleState,
  openness,
  pourAmount,
  sariPose,
  steamAmount,
  type Cam,
} from "./timeline";
import { Bench, Building, Counter, Dimness, Flap, HoleClip, Interior, InteriorLight, Land, Rays, Sky } from "./world";
import { FlapFingers, SariArms, SariBody } from "./sari";
import { HAND } from "./fonts";
import { INK } from "./paint";
import { Cat } from "./cat";
import { Glass, Kettle, Steam, Stream, tipWorld } from "./props";
import { Caption } from "./Caption";
import { PaperGrain, PageDefs, Splatter, VIGNETTE } from "./page";

/** Satu shot: seluruh dunia dilihat lewat satu kamera. */
const Shot: React.FC<{ cam: Cam; sfx: string; frame: number }> = ({ cam, sfx, frame }) => {
  const d = dawn(frame);
  const open = openness(frame);
  const sari = sariPose(frame);
  const kettle = kettleState(frame);
  const cat = catPose(frame);
  const level = coffeeLevel(frame);
  const pour = pourAmount(frame);
  const view = {
    x0: cam.cx - SCREEN_CX / cam.z,
    x1: cam.cx + SCREEN_CX / cam.z,
    y0: cam.cy - (SCREEN_CY - VIGNETTE.y0) / cam.z,
    y1: cam.cy + (VIGNETTE.y1 - SCREEN_CY) / cam.z + 60,
  };
  const tip = tipWorld(sari.handR, kettle.tilt);
  const mouth = { x: GLASS.x - 2, y: GLASS.y - 66 };
  return (
    <PaintCtx.Provider value={{ sfx, z: cam.z }}>
      <g transform={`translate(${SCREEN_CX - cam.cx * cam.z} ${SCREEN_CY - cam.cy * cam.z}) scale(${cam.z})`}>
        <defs>
          <HoleClip />
        </defs>
        <Sky d={d} v={view} f={frame} />
        <Land d={d} />
        <Building d={d} />
        <Interior d={d} open={open} />
        <InteriorLight d={d} open={open} />
        <SariBody p={sari} />
        <Counter d={d} />
        <Bench d={d} />
        <Glass bottom={GLASS} level={level} />
        {!kettle.held ? <Kettle at={KETTLE_REST} tilt={0} /> : null}
        <Cat p={cat} frame={frame} />
        <SariArms p={sari} kettle={kettle} />
        {kettle.held ? <Stream from={tip} to={mouth} amount={pour} frame={frame} /> : null}
        <Steam at={{ x: GLASS.x, y: GLASS.y - 68 }} amount={steamAmount(frame)} frame={frame} />
        <Dimness open={open} />
        <Flap deg={flapDeg(frame)} d={d} />
        {frame < 42 ? <FlapFingers ey={flapGeom(flapDeg(frame)).ey} o={1 - ramp(frame, 33, 40)} /> : null}
        {frame < 56 ? (
          <g filter={`url(#ik-${sfx})`} opacity={ramp(frame, 4, 10) * (1 - ramp(frame, 44, 56))}>
            <text x={760} y={flapGeom(flapDeg(frame)).ey - 26} fontFamily={HAND} fontSize={50} fill={INK} transform={`rotate(-8 760 ${flapGeom(flapDeg(frame)).ey - 26})`}>
              kriieet…
            </text>
          </g>
        ) : null}
        <Rays d={d} />
      </g>
    </PaintCtx.Provider>
  );
};

export const Film: React.FC<{ showCaption?: boolean; at?: number }> = ({ showCaption = true, at }) => {
  const current = useCurrentFrame();
  const frame = at ?? current;
  const b2 = bleed2(frame);
  const b3 = bleed3(frame);
  const show1 = b2 < 1;
  const show2 = b2 > 0 && b3 < 1;
  const show3 = b3 > 0;
  const c1 = cam1(frame);
  const c2 = cam2(frame);
  const c3 = cam3(frame);
  const d = dawn(frame);
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          {show1 ? <PaintDefs sfx="c1" z={c1.z} frame={frame} /> : null}
          {show2 ? <PaintDefs sfx="c2" z={c2.z} frame={frame} /> : null}
          {show3 ? <PaintDefs sfx="c3" z={c3.z} frame={frame} /> : null}
          <PageDefs frame={frame} b2={b2} b3={b3} />
        </defs>
        <rect width={1080} height={1920} fill={PAPER} />
        <Splatter />
        <g filter="url(#pagefx)">
          <g mask="url(#vig)">
            {show1 ? <Shot cam={c1} sfx="c1" frame={frame} /> : null}
            {show2 ? (
              <g mask={b2 < 1 ? "url(#bleed2)" : undefined}>
                <Shot cam={c2} sfx="c2" frame={frame} />
              </g>
            ) : null}
            {show3 ? (
              <g mask={b3 < 1 ? "url(#bleed3)" : undefined}>
                <Shot cam={c3} sfx="c3" frame={frame} />
              </g>
            ) : null}
            {/* fajar: lapisan nila tipis di atas semuanya, hilang saat pagi menghangat */}
            <rect width={1080} height={1920} fill="#2B2F66" opacity={0.3 * (1 - d)} style={{ mixBlendMode: "multiply" }} />
            <rect width={1080} height={1920} fill="#F6C987" opacity={0.07 * d} style={{ mixBlendMode: "multiply" }} />
          </g>
          {/* tepi basah di depan cat yang merembes */}
          {b2 > 0 && b2 < 1 ? <use href="#bleedring2" /> : null}
          {b3 > 0 && b3 < 1 ? <use href="#bleedring3" /> : null}
        </g>
      </svg>
      {showCaption ? <Caption frame={frame} beats={BEATS} /> : null}
      <PaperGrain />
    </AbsoluteFill>
  );
};
