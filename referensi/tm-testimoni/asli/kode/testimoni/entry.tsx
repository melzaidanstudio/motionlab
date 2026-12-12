import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { WangiBersih, WANGI_FRAMES } from "./stories/wangiBersih";
import { C } from "./kit";

/** Sampul 4:5: rata-rata 4,9 sudah terkunci dan tumpukan kartu terlihat. */
const SAMPUL_FRAME = 530;
const Sampul: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bgTop, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -150, width: 1080, height: 1920 }}>
      <WangiBersih at={SAMPUL_FRAME} />
    </div>
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={WangiBersih} durationInFrames={WANGI_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
