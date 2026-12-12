/**
 * Wayang Kelir: video uji (adegan Bu Sari). Satu kelir (layar kain) diterangi blencong. Boneka berwarna
 * di sisi dalang, bayangan berlubang jatuh di kain. Transisi: gunungan menyapu sambil kelir meredup.
 * Semua panggung, cahaya, bingkai, gunungan, dan caption diambil dari kit/.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { BEATS } from "../../core/scenario";
import { ramp } from "../../core/ease";
import {
  Cam,
  CaptionBar,
  Frame,
  GununganLayer,
  KelirCloth,
  KelirLight,
  StageDefs,
  World,
  camStr,
  flicker,
  gunPull,
  gunSweep,
} from "./kit";
import { BuSari } from "./BuSari";
import { Kucing, catCrown } from "./Kucing";
import { AliranKopi, DaunPintu, DOOR, Gelas, KETTLE, LatarDesa, Meja, Teko, Uap, WarungAtap, WarungDinding, kettlePoint } from "./Props";
import { GLASS, GROUND, TABLE, catB, doorOpen, glassLevel, kettleAt, pourAmount, sariA, sariB } from "./poses";

export { STAGE } from "./kit";

const camA = (f: number): Cam => {
  const t = ramp(f, 0, 118, Easing.inOut(Easing.sin));
  return { cx: 590 + t * 30, cy: 900 + t * 6, s: 1.1 + t * 0.06 };
};
const camB = (f: number): Cam => {
  const t = ramp(f, 212, 242);
  const drift = ramp(f, 106, 212, Easing.inOut(Easing.sin));
  const pan = ramp(f, 262, 304, Easing.inOut(Easing.sin));
  const drift3 = ramp(f, 242, 330, Easing.inOut(Easing.sin));
  return {
    cx: 428 + drift * 8 + t * 9 + pan * 55,
    cy: 836 + drift * 6 + t * 30,
    s: 1.32 + drift * 0.04 + t * 0.04 + drift3 * 0.08,
  };
};

/** fajar: 0 biru tua -> 1 emas */
const dawnAt = (f: number) => interpolate(f, [0, 40, 100, 140, 230, 330], [0, 0.08, 0.42, 0.6, 0.86, 1], { extrapolateRight: "clamp" });

// ------------------------------------------------------------------ adegan 1: warung dibuka
const SceneA: React.FC<{ f: number }> = ({ f }) => {
  const p = sariA(f);
  const o = doorOpen(f);
  return (
    <g>
      <WarungDinding />
      <DaunPintu open={o} />
      <WarungAtap />
      <BuSari p={p} layer="back" />
      <BuSari p={p} layer="body" />
      <BuSari p={p} layer="front" />
    </g>
  );
};

/** cahaya adegan 1 (dicampur "screen" di atas lampu): matahari terbit & sinar masuk pintu */
const LightA: React.FC<{ f: number }> = ({ f }) => {
  const o = doorOpen(f);
  const sunY = interpolate(f, [0, 118], [820, 470], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const beam = ramp(f, 56, 100);
  return (
    <g>
      <circle cx={230} cy={sunY} r={300} fill="url(#wy-sun)" opacity={0.25 + 0.55 * ramp(f, 0, 110)} />
      <circle cx={230} cy={sunY} r={58} fill="#ffe2a0" opacity={0.18 + 0.4 * ramp(f, 10, 110)} filter="url(#wy-blur8)" />
      <g opacity={beam * 0.85}>
        <path
          d={`M200,${sunY - 40} L${DOOR.left + 20},${DOOR.top} L${DOOR.right - 40},${DOOR.bottom} L240,${sunY + 60} Z`}
          fill="url(#wy-beam)"
          filter="url(#wy-blur8)"
        />
      </g>
      <rect x={DOOR.left} y={DOOR.top} width={DOOR.right - DOOR.left} height={DOOR.bottom - DOOR.top} fill="url(#wy-inner)" opacity={o * 1.1} />
    </g>
  );
};

// ------------------------------------------------------------------ adegan 2+3: menuang, kucing datang
const SceneB: React.FC<{ f: number; shadow: boolean }> = ({ f, shadow }) => {
  const p = sariB(f);
  const k = kettleAt(f);
  const cat = catB(f);
  const tip = kettlePoint(k.pos, k.tilt, KETTLE.spout);
  const lvl = glassLevel(f);
  const surface = { x: GLASS.x + 4, y: GLASS.y - 6 - lvl * 98 };
  const dirRad = ((k.tilt - 40) * Math.PI) / 180;
  const showCat = f >= 238;
  // tuding tangan depan menghindari kepala kucing
  const crown = catCrown(cat);
  // tuding menghindari kepala kucing, badan teko, dan gelas (aksi utama)
  const avoid = [
    ...(showCat ? [{ x: crown.x - 30, y: crown.y + 40, r: 50 }] : []),
    { x: k.pos.x + 10, y: k.pos.y - 40, r: 60 },
    { x: GLASS.x, y: GLASS.y - 60, r: 60 },
  ];
  return (
    <g>
      <BuSari p={p} layer="body" />
      <Meja x={TABLE.x} top={TABLE.top} ground={GROUND} half={TABLE.half} />
      <Gelas x={GLASS.x} y={GLASS.y} level={lvl} ripple={pourAmount(f) * Math.sin(f * 1.3) * 2} />
      <AliranKopi from={tip} to={surface} dir={{ x: Math.cos(dirRad), y: Math.sin(dirRad) }} f={f} amount={pourAmount(f)} />
      <Teko pos={k.pos} tilt={k.tilt} />
      <BuSari p={p} layer="back" avoid={avoid} />
      {showCat ? <Kucing p={cat} /> : null}
      <BuSari p={p} layer="front" avoid={avoid} />
      {shadow ? null : <Uap x={GLASS.x} y={GLASS.y - 120} f={f} strength={ramp(f, 160, 190) * 0.9} />}
    </g>
  );
};

// ------------------------------------------------------------------ film
export const Film: React.FC<{ frame?: number }> = ({ frame }) => {
  const cf = useCurrentFrame();
  const f = frame ?? cf;
  const fl = flicker(f);
  const dawn = dawnAt(f);

  const opA = 1 - ramp(f, 106, 118);
  const opB = ramp(f, 106, 118);
  const dim = 0.6 * Math.sin(Math.PI * clamp01((f - 94) / 34)) + 0.3 * Math.sin(Math.PI * clamp01((f - 206) / 30));

  const light = {
    center: interpolateColors(dawn, [0, 0.5, 1], ["#9fb0d4", "#e8d6c0", "#fff0d2"]),
    mid: interpolateColors(dawn, [0, 0.5, 1], ["#4b5a86", "#a0805e", "#d99a52"]),
    edge: interpolateColors(dawn, [0, 0.5, 1], ["#141a33", "#3a2420", "#4a200a"]),
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0503" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <StageDefs light={light} fl={fl} />
        </defs>

        <g clipPath="url(#wy-stage)">
          <KelirCloth />
          {opA > 0.001 ? (
            <g opacity={opA}>
              <g transform={camStr(camA(f))} opacity={0.22} filter="url(#wy-blur8)">
                <LatarDesa />
              </g>
              <World cam={camA(f)} id="a" f={f} render={() => <SceneA f={f} />} />
            </g>
          ) : null}
          {opB > 0.001 ? (
            <g opacity={opB}>
              <World cam={camB(f)} id="b" f={f} render={(sh) => <SceneB f={f} shadow={sh} />} />
            </g>
          ) : null}

          <rect x={0} y={0} width={1080} height={1920} fill="#0a0402" opacity={dim} />
          <GununganLayer id="g0" g={gunPull(f, 0, 16)} opacity={1 - ramp(f, 0, 16, Easing.in(Easing.cubic))} />
          <GununganLayer id="g1" g={gunSweep(f, 92, 132)} />

          <KelirLight f={f} fl={fl} warm={dawn} />
          {opA > 0.001 ? (
            <g transform={camStr(camA(f))} opacity={opA * Math.max(0, 1 - dim * 1.2)} style={{ mixBlendMode: "screen" }}>
              <LightA f={f} />
            </g>
          ) : null}
        </g>

        <Frame f={f} flame={fl * 0.12} hits={[58, 257, 300]} />
      </svg>
      <CaptionBar f={f} lines={BEATS.map((b) => ({ from: b.from, to: b.to, text: b.caption }))} />
    </AbsoluteFill>
  );
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
