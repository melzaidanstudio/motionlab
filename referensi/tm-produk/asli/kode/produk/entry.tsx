import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { DURATION, Sambal, SambalCover } from "./stories/sambal";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Sambal} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={SambalCover} width={1080} height={1350} />
  </>
);

registerRoot(Root);
