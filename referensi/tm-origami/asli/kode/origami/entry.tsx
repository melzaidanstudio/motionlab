import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { DURATION, Pesawat, PesawatSampul } from "./stories/pesawat";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Pesawat} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={PesawatSampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
