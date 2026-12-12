import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { UJI_FRAMES, UjiPala } from "./stories/uji-pala";
import { CERITA_FRAMES, PILOT_FRAMES, SejarahLucuCerita, SejarahLucuPilot, SejarahLucuSampul } from "./stories/proklamasi";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={SejarahLucuCerita} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={SejarahLucuSampul} width={1080} height={1350} />
    <Composition id="Uji" component={UjiPala} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cerita" component={SejarahLucuCerita} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Pilot" component={SejarahLucuPilot} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(Root);
