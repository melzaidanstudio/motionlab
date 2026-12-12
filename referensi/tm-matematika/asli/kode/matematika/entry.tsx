import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { MatematikaPilot, PILOT_FRAMES } from "./stories/pilot-sembilan";
import { CERITA_FRAMES, MatematikaCerita, MatematikaSampul } from "./stories/sembilan";
import { UJI_FRAMES, UjiPythagoras } from "./stories/uji-pythagoras";
import { DemoKisi, KISI_FRAMES } from "./stories/demo-kisi";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={MatematikaCerita} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={MatematikaSampul} width={1080} height={1350} />
    <Composition id="Uji" component={UjiPythagoras} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cerita" component={MatematikaCerita} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Kisi" component={DemoKisi} durationInFrames={KISI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Pilot" component={MatematikaPilot} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(Root);
