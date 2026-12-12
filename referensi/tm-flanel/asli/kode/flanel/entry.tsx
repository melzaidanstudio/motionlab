import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { DURATION, PisangGoreng, PisangGorengCover } from "./stories/pisangGoreng";

const Contoh: React.FC = () => <PisangGoreng />;

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Contoh} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={PisangGorengCover} width={1080} height={1350} />
  </>
);

registerRoot(Root);
