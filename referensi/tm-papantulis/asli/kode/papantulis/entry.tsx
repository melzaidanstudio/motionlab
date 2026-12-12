import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { CERITA_FRAMES, CeritaHemat, SampulHemat } from "./stories/hemat";
import { PilotHemat, PILOT_FRAMES } from "./stories/pilot-hemat";
import { UJI_FRAMES, UjiKatrol } from "./stories/uji-katrol";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={CeritaHemat} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={SampulHemat} width={1080} height={1350} />
    <Composition id="Uji" component={UjiKatrol} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cerita" component={CeritaHemat} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Pilot" component={PilotHemat} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(Root);
