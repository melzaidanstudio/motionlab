import { Composition, registerRoot, Still } from "remotion";
import { Cerita, CERITA_FRAMES, CeritaSampul } from "./stories/tukang-bakso";
import { Pilot, PILOT_FRAMES } from "./stories/pilot";
import { Uji, UJI_FRAMES } from "./stories/uji-lift";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Cerita} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={CeritaSampul} width={1080} height={1350} />
    <Composition id="Uji" component={Uji} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cerita" component={Cerita} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Pilot" component={Pilot} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(Root);
