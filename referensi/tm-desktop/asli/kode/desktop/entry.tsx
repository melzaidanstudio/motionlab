import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { UjiKirim, UJI_FRAMES } from "./stories/uji-kirim";
import { Bilik7, Bilik7Pilot, Bilik7Sampul, CERITA_FRAMES, PILOT_FRAMES } from "./stories/bilik7";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Bilik7} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Bilik7Sampul} width={1080} height={1350} />
    <Composition id="Uji" component={UjiKirim} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cerita" component={Bilik7} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Pilot" component={Bilik7Pilot} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(Root);
