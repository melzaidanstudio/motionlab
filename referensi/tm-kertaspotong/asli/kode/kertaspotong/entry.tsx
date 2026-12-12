import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { CERITA_FRAMES, KertasPotongCerita, PausSampul } from "./stories/paus";
import { KertasPotongPilot, PILOT_FRAMES } from "./stories/pilot-paus";
import { UJI_FRAMES, UjiLayangan } from "./stories/uji-layangan";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={KertasPotongCerita} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={PausSampul} width={1080} height={1350} />
    <Composition id="Uji" component={UjiLayangan} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cerita" component={KertasPotongCerita} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Pilot" component={KertasPotongPilot} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(Root);
