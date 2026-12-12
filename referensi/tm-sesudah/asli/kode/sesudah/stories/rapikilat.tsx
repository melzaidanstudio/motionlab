import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import {
  Backdrop,
  Bedroom,
  C,
  CTAButton,
  Caption,
  Card,
  Hand,
  LAYOUT,
  LabelChip,
  Logo,
  PriceChip,
  Slider,
  Sneakers,
  Sofa,
  SparkleBurst,
  SplitWipe,
  TimerChip,
  TouchRipple,
  WipeReveal,
  keys,
  lerp,
  lineXAt,
  ramp,
  sceneFromMorph,
  snap,
  sofaPt,
  StepBar,
  wipeLine,
} from "../kit";

/**
 * "Rapi Kilat" (jasa bersih-bersih fiktif), 18 detik, tanpa suara.
 * A kamar: slider ditarik tangan, "Ini kamar kamu?" -> rapi, chip 2 jam.
 * B sepatu: wipe diagonal berbusa, sikat menggosok di tepinya.
 * C sofa: varian transformasi: busa di atas noda, noda larut, bantal melompat ke tempatnya.
 * D penutup: layar dibelah (sebelum/sesudah), harga mulai Rp75.000, tombol "Pesan jadwal" ditekan.
 */
export const RAPIKILAT_FRAMES = 540;

const T = {
  A: 0,
  AtoB: [150, 174] as const,
  B: 150,
  BtoC: [298, 322] as const,
  C: 298,
  CtoD: [436, 460] as const,
  D: 436,
};

const { card } = LAYOUT;
const BEDROOM = sceneFromMorph(Bedroom, card.w, card.h);
const SNEAKERS = sceneFromMorph(Sneakers, card.w, card.h);

/** Titik adegan (koordinat kartu) -> titik frame, memperhitungkan zoom kamera kartu. */
const toFrame = (sx: number, sy: number, zoom: number, fx = 0.5, fy = 0.5) => ({
  x: card.x + fx * card.w + (sx - fx * card.w) * zoom,
  y: card.y + fy * card.h + (sy - fy * card.h) * zoom,
});

/* ---------------- A: kamar, slider ---------------- */
const BeatA: React.FC<{ f: number }> = ({ f }) => {
  const zoom = lerp(1, 1.035, ramp(f, 0, 160, Easing.inOut(Easing.quad)));
  // handle: diam dekat kanan, ditarik ke kiri (membuka SESUDAH), lalu menjepret ke tengah
  const drag = keys(f, [
    [0, 0.93],
    [36, 0.93],
    [80, 0.07],
  ]);
  const pos = f < 84 ? drag : lerp(0.07, 0.5, snap(f - 84));
  const grab = f >= 34 && f < 92 ? 1 : 0;
  const knobY = 0.6;
  const knob = toFrame(pos * card.w, knobY * card.h, zoom);
  // tangan masuk dari bawah, menekan kenop, ikut menyeret, lalu turun keluar
  const enter = ramp(f, 12, 34, Easing.out(Easing.cubic));
  const leave = ramp(f, 96, 120, Easing.in(Easing.cubic));
  const hx = knob.x + (1 - enter) * 140;
  const hy = knob.y + (1 - enter) * 900 + leave * 900;
  const press = f >= 34 && f < 94 ? 1 : 0;
  const afterVis = 1 - ramp(pos, 0.5, 0.9);
  const beforeVis = ramp(pos, 0.1, 0.5);
  return (
    <AbsoluteFill>
      <Backdrop frame={f} tint={C.coral} />
      <Caption kind="hand" text="Ini kamar *kamu*?" t={f + 10} out={f - 58} />
      <Caption text="Tenang, *kami rapikan.*" t={f - 62} />
      <Card zoom={zoom}>
        <Slider scene={BEDROOM} frame={f} pos={pos} knobY={knobY} grab={grab} />
      </Card>
      <svg width={LAYOUT.W} height={LAYOUT.H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <SparkleBurst frame={f} from={74} x={card.x + card.w * 0.55} y={card.y + 120} w={card.w * 0.4} h={card.h * 0.75} n={7} seed="sa" size={34} />
        <TouchRipple x={knob.x} y={knob.y} t={(f - 34) / 16} color={C.fresh} />
      </svg>
      <LabelChip kind="before" x={card.x + 26} y={card.y + 26} t={f - 92} vis={beforeVis} />
      <LabelChip kind="after" x={LAYOUT.W - card.x - card.w + 26} anchor="right" y={card.y + 26} t={f - 98} vis={afterVis} />
      <TimerChip x={LAYOUT.W - card.x - card.w + 30} y={card.y + card.h - 120} t={f - 108} frame={f} />
      {f < 124 && (
        <svg width={LAYOUT.W} height={LAYOUT.H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
          <Hand x={hx} y={hy} rot={-12} pose="point" press={press} id="hA" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- B: sepatu, wipe diagonal ---------------- */
const B_WIPE: [number, number] = [36, 116];
const BeatB: React.FC<{ f: number }> = ({ f }) => {
  const zoom = lerp(1.0, 1.05, ramp(f, 0, 150, Easing.inOut(Easing.quad)));
  const tilt = 22;
  const p = ramp(f, B_WIPE[0], B_WIPE[1], Easing.inOut(Easing.sin));
  const L = wipeLine(SNEAKERS, p, tilt);
  const brushY = 660 + Math.sin(f * 0.5) * 50;
  const brushX = Math.min(820, Math.max(190, lineXAt(L.cx, L.cy, tilt, brushY) - 30)) + Math.sin(f * 1.1) * 16;
  const at = toFrame(brushX, brushY, zoom);
  const enter = ramp(f, 22, 42, Easing.out(Easing.cubic));
  const leave = ramp(f, 108, 128, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill>
      <Backdrop frame={f + 150} tint={C.fresh} />
      <Caption text="Sepatu *dekil?*" t={f - 4} out={f - 66} />
      <Caption text="Dicuci sampai *kinclong.*" t={f - 70} />
      <Card zoom={zoom} fy={0.7}>
        <SplitWipe scene={SNEAKERS} frame={f} mode="wipe" progress={p} tilt={tilt} />
      </Card>
      <svg width={LAYOUT.W} height={LAYOUT.H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <SparkleBurst frame={f} from={B_WIPE[1] - 6} x={card.x + 120} y={card.y + 470} w={760} h={330} n={9} seed="sb" size={40} />
        {f > 18 && f < 130 && <Hand x={at.x + (1 - enter) * 500} y={at.y + (1 - enter) * 600 + leave * 900} rot={-34} pose="brush" id="hB" />}
      </svg>
      <LabelChip kind="before" x={LAYOUT.W - card.x - card.w + 26} anchor="right" y={card.y + 26} t={f - 8} vis={1 - ramp(p, 0.55, 0.75)} />
      <LabelChip kind="after" x={card.x + 26} y={card.y + 26} t={f - 60} />
    </AbsoluteFill>
  );
};

/* ---------------- C: sofa, transformasi ---------------- */
const C_T: [number, number] = [28, 120];
const BeatC: React.FC<{ f: number }> = ({ f }) => {
  const zoom = lerp(1.04, 1.0, ramp(f, 0, 138, Easing.inOut(Easing.quad)));
  const t = ramp(f, C_T[0], C_T[1], Easing.linear);
  // sikat: noda 1 lalu noda 2 lalu keluar
  const sx = keys(f, [
    [20, 300],
    [52, 270],
    [62, 610],
    [80, 600],
  ]);
  const sy = keys(f, [
    [20, 700],
    [52, 696],
    [62, 530],
    [80, 520],
  ]);
  const sp = sofaPt(sx, sy);
  const at = toFrame(sp.x + Math.sin(f * 1.2) * 20, sp.y + Math.cos(f * 0.9) * 8, zoom);
  const enter = ramp(f, 12, 30, Easing.out(Easing.cubic));
  const leave = ramp(f, 80, 100, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill>
      <Backdrop frame={f + 300} tint="#9AA8F0" />
      <Caption text="Sofa kena *noda kopi?*" t={f - 6} out={f - 76} />
      <Caption text="Noda hilang, *wangi lagi.*" t={f - 80} />
      <Card zoom={zoom}>
        <Sofa frame={f} w={card.w} h={card.h} t={t} />
      </Card>
      <svg width={LAYOUT.W} height={LAYOUT.H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <SparkleBurst frame={f} from={C_T[0] + 50} x={card.x + 140} y={card.y + 420} w={700} h={360} n={9} seed="sc" size={40} />
        {f > 10 && f < 102 && <Hand x={at.x + (1 - enter) * 400} y={at.y + (1 - enter) * 700 + leave * 900} rot={-30} pose="brush" id="hC" />}
      </svg>
      <LabelChip kind="before" x={card.x + 26} y={card.y + 26} t={f - 10} vis={1 - ramp(f, 96, 104)} />
      <LabelChip kind="after" x={card.x + 26} y={card.y + 26} t={f - 104} />
      <TimerChip x={LAYOUT.W - card.x - card.w + 30} y={card.y + card.h - 120} t={f - 112} frame={f} text="1 jam" />
    </AbsoluteFill>
  );
};

/* ---------------- D: penutup ---------------- */
const BeatD: React.FC<{ f: number }> = ({ f }) => {
  const split = ramp(f, 16, 44, Easing.inOut(Easing.cubic));
  const shrink = ramp(f, 4, 30, Easing.inOut(Easing.cubic));
  const s = lerp(1, 0.66, shrink);
  const btn = { x: 540, y: 1300 };
  const tip = { x: 345, y: 1376 };
  const enter = ramp(f, 58, 76, Easing.out(Easing.cubic));
  const press = f >= 80 && f < 90 ? ramp(f, 80, 84) : f >= 90 ? 1 - ramp(f, 90, 96) : 0;
  return (
    <AbsoluteFill>
      <Backdrop frame={f + 436} tint={C.fresh} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: LAYOUT.W, height: LAYOUT.H, transform: `scale(${s})`, transformOrigin: `540px ${card.y}px` }}>
          <Card>
            <SplitWipe scene={BEDROOM} frame={f} mode="split" progress={split} axis="y" focus={{ fx: 480, fy: 650, zoom: 1 }} />
          </Card>
          <LabelChip kind="before" x={card.x + 26} y={card.y + 24} t={f - 30} size={1.3} />
          <LabelChip kind="after" x={card.x + 26} y={card.y + card.h / 2 + 30} t={f - 36} size={1.3} />
        </div>
      </div>
      <div style={{ opacity: ramp(f, 2, 14) }}>
        <Logo x={540} y={LAYOUT.captionY + 10} frame={f} center scale={1.15} />
      </div>
      <PriceChip x={540} y={1124} t={f - 40} frame={f} />
      <CTAButton x={540} y={btn.y} t={f - 52} frame={f} press={press} />
      <svg width={LAYOUT.W} height={LAYOUT.H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <TouchRipple x={tip.x} y={tip.y} t={(f - 82) / 14} />
        <SparkleBurst frame={f} from={86} x={160} y={1120} w={760} h={320} n={9} seed="sd" size={38} />
        {f > 52 && <Hand x={tip.x - (1 - enter) * 200} y={tip.y + (1 - enter) * 700} rot={16} pose="point" press={press} id="hD" />}
      </svg>
    </AbsoluteFill>
  );
};

export const RapiKilat: React.FC = () => {
  const frame = useCurrentFrame();
  const tAB = ramp(frame, T.AtoB[0], T.AtoB[1], Easing.inOut(Easing.sin));
  const tBC = ramp(frame, T.BtoC[0], T.BtoC[1], Easing.inOut(Easing.sin));
  const tCD = ramp(frame, T.CtoD[0], T.CtoD[1], Easing.inOut(Easing.sin));
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {frame < T.AtoB[1] && <BeatA f={frame - T.A} />}
      {frame >= T.B && frame < T.BtoC[1] && (
        <WipeReveal progress={tAB} frame={frame}>
          <BeatB f={frame - T.B} />
        </WipeReveal>
      )}
      {frame >= T.C && frame < T.CtoD[1] && (
        <WipeReveal progress={tBC} frame={frame}>
          <BeatC f={frame - T.C} />
        </WipeReveal>
      )}
      {frame >= T.D && (
        <WipeReveal progress={tCD} frame={frame}>
          <BeatD f={frame - T.D} />
        </WipeReveal>
      )}
      <StepBar steps={["kamar", "sepatu", "sofa", "pesan"]} active={tAB + tBC + tCD} frame={frame} />
    </AbsoluteFill>
  );
};
