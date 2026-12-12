import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { Langkah, LANGKAH_FRAMES } from "./stories/langkah";
import { C } from "./kit";

/** Sampul 4:5: momen kamera mundur, seluruh kalimat terlihat sebagai satu tangga kata. */
const SAMPUL_FRAME = 440;
const Sampul: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.black, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -405, width: 1080, height: 1920 }}>
      <Langkah at={SAMPUL_FRAME} />
    </div>
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Langkah} durationInFrames={LANGKAH_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
