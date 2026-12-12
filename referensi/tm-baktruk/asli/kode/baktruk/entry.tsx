import { Composition, registerRoot, Still } from "remotion";
import { BakTrukCerita, CERITA_FRAMES, MacanCover } from "./stories/macan-bak-truk";
import { BakTrukPilot, PILOT_FRAMES } from "./stories/pilot";
import { UJI_FRAMES, UjiPapanWarung } from "./stories/uji-papan-warung";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={BakTrukCerita} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={MacanCover} width={1080} height={1350} />
    <Composition id="Uji" component={UjiPapanWarung} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    {/* nama lama, tetap bisa dirender */}
    <Composition id="Cerita" component={BakTrukCerita} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Pilot" component={BakTrukPilot} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
