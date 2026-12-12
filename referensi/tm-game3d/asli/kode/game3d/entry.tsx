import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { DURATION, Kucing, KucingCover } from "./stories/kucing";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Kucing} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={KucingCover} width={1080} height={1350} />
  </>
);

registerRoot(Root);
