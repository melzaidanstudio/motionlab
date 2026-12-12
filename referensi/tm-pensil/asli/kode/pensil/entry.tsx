import React from "react";
import { AbsoluteFill, Composition, Sequence, Still, registerRoot } from "remotion";
import { PAPER } from "./kit/pencil";
import { KETUKAN_FRAMES, Ketukan } from "./stories/ketukan";

/** Frame untuk sampul: gadis tersentak, lemari di belakangnya diketuk dari dalam. */
const COVER_FRAME = 422;

const Sampul: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: PAPER, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -250, width: 1080, height: 1920 }}>
      {/* Sequence dengan from negatif: frame 0 sampul = frame COVER_FRAME film */}
      <Sequence from={-COVER_FRAME} durationInFrames={COVER_FRAME + 1} layout="none">
        <Ketukan />
      </Sequence>
    </div>
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Ketukan} durationInFrames={KETUKAN_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
