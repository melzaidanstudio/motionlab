import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { NusaKreatif, NUSA_FRAMES } from "./stories/nusaKreatif";
import { C } from "./kit";

/** Sampul 4:5: hook selesai ("kamu." di ubin hijau), digeser naik supaya kepala merek ikut. */
const SAMPUL_FRAME = 74;
const Sampul: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.paper, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -180, width: 1080, height: 1920 }}>
      <NusaKreatif at={SAMPUL_FRAME} />
    </div>
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={NusaKreatif} durationInFrames={NUSA_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
