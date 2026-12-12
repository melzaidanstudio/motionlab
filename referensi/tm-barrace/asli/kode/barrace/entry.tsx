import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { CERITA_FRAMES, EkonomiAsean, EkonomiSampul } from "./stories/ekonomi-asean";
import { UJI_FRAMES, UjiJajanan } from "./stories/uji-jajanan";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={EkonomiAsean} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={EkonomiSampul} width={1080} height={1350} />
    <Composition id="Uji" component={UjiJajanan} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cerita" component={EkonomiAsean} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Pilot" component={EkonomiAsean} durationInFrames={120} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(Root);
