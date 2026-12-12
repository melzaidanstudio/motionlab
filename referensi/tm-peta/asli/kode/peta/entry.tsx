import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { KedaiTeduh, KEDAI_FRAMES } from "./stories/kedaiTeduh";
import { C } from "./kit";

/** Sampul 4:5: dua kedai, rute, dan radius antar sekaligus. */
const SAMPUL_FRAME = 336;
const Sampul: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.paper, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -285, width: 1080, height: 1920 }}>
      <KedaiTeduh at={SAMPUL_FRAME} />
    </div>
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={KedaiTeduh} durationInFrames={KEDAI_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
