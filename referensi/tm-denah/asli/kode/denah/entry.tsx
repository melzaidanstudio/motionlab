import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { DURATION, RumahAsri, RumahAsriSampul } from "./stories/rumah-asri";

const Root: React.FC = () => (
  <>
    {/* cerita contoh: Rumah Tipe 36/72, Perumahan Asri (fiktif) */}
    <Composition id="Contoh" component={RumahAsri} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={RumahAsriSampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
