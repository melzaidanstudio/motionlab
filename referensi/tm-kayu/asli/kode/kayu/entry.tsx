import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { Bebek, BebekCover, DURATION } from "./stories/bebek";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Bebek} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={BebekCover} width={1080} height={1350} />
  </>
);

registerRoot(Root);
