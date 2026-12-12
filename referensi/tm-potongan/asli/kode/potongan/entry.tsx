import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { DURATION, RumahPanggung, RumahPanggungSampul } from "./stories/rumah-panggung";

const Root: React.FC = () => (
  <>
    {/* cerita contoh: rumah panggung tahan banjir di kampung tepi sungai (fiktif) */}
    <Composition id="Contoh" component={RumahPanggung} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={RumahPanggungSampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
