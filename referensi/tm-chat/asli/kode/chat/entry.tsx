import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { SalahGrup, SalahGrupSampul, SALAH_GRUP_FRAMES } from "./stories/salahGrup";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={SalahGrup} durationInFrames={SALAH_GRUP_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={SalahGrupSampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
