import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { RAPIKILAT_FRAMES, RapiKilat } from "./stories/rapikilat";
import { Backdrop, Bedroom, C, Caption, Card, Hand, LAYOUT, LabelChip, Slider, SparkleBurst, TimerChip, sceneFromMorph } from "./kit";

const BEDROOM = sceneFromMorph(Bedroom, LAYOUT.card.w, LAYOUT.card.h);

/** Sampul 4:5: kamar terbelah slider diagonal, tangan memegang kenop, "Ini kamar kamu?". */
const Sampul: React.FC = () => {
  const { card } = LAYOUT;
  const dy = -250;
  const pos = 0.5;
  const knobY = 0.6;
  const kx = card.x + pos * card.w;
  const ky = card.y + dy + knobY * card.h;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop frame={30} tint={C.coral} />
      <Caption kind="hand" text="Ini kamar *kamu*?" t={40} y={40} size={112} />
      <Card dy={dy}>
        <Slider scene={BEDROOM} frame={30} pos={pos} tilt={8} knobY={knobY} grab={1} />
      </Card>
      <svg width={1080} height={1350} style={{ position: "absolute", left: 0, top: 0 }}>
        <SparkleBurst frame={40} from={0} x={600} y={260} w={380} h={700} n={10} seed="cov" size={40} />
      </svg>
      <LabelChip kind="before" x={card.x + 26} y={card.y + dy + 26} t={40} size={1.15} />
      <LabelChip kind="after" x={card.x + 26} anchor="right" y={card.y + dy + 26} t={40} size={1.15} />
      <TimerChip x={card.x + 30} y={card.y + dy + card.h - 130} t={40} frame={20} />
      <svg width={1080} height={1350} style={{ position: "absolute", left: 0, top: 0 }}>
        <Hand x={kx} y={ky} rot={-12} pose="point" press={1} id="cov" />
      </svg>
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={RapiKilat} durationInFrames={RAPIKILAT_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
