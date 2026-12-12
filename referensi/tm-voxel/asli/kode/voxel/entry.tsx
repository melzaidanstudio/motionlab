import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { CERITA_FRAMES, PILOT_FRAMES, RumahCerita, RumahSampul } from "./stories/rumah";
import { UJI_FRAMES, UjiGunungApi } from "./stories/uji-gunungapi";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={RumahCerita} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={RumahSampul} width={1080} height={1350} />
    <Composition id="Uji" component={UjiGunungApi} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cerita" component={RumahCerita} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Pilot" component={RumahCerita} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(Root);
