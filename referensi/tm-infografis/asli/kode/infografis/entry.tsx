import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { Tabungan, TABUNGAN_FRAMES } from "./stories/tabungan";
import { C } from "./kit";

/** Sampul 4:5: momen batang setahun sudah berdiri dan angka Rp3.650.000 terkunci. */
const SAMPUL_FRAME = 370;
const Sampul: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.paper, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -150, width: 1080, height: 1920 }}>
      <Tabungan at={SAMPUL_FRAME} />
    </div>
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Tabungan} durationInFrames={TABUNGAN_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
