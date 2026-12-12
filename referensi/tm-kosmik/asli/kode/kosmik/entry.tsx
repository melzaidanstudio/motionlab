import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { CERITA_FRAMES, MatahariHilang, MatahariSampul } from "./stories/matahari-hilang";
import { PILOT_FRAMES, PilotKosmik } from "./stories/pilot-matahari";
import { UJI_FRAMES, UjiBiji } from "./stories/uji-biji";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={MatahariHilang} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={MatahariSampul} width={1080} height={1350} />
    <Composition id="Uji" component={UjiBiji} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cerita" component={MatahariHilang} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Pilot" component={PilotKosmik} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
