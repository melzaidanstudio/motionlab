import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { DURATION, RajutNina, RajutNinaCover } from "./stories/rajut-nina";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={RajutNina} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={RajutNinaCover} width={1080} height={1350} />
  </>
);

registerRoot(Root);
