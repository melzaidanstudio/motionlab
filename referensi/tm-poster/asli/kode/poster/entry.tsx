import { Composition, registerRoot, Still } from "remotion";
import { BulanDekat, BulanSampul, CERITA_FRAMES } from "./stories/bulan-dekat";
import { PILOT_FRAMES, PilotBulan } from "./stories/pilot-bulan";
import { UJI_FRAMES, UjiCandi } from "./stories/uji-candi";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={BulanDekat} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={BulanSampul} width={1080} height={1350} />
    <Composition id="Uji" component={UjiCandi} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    {/* nama lama tetap bisa dirender */}
    <Composition id="Cerita" component={BulanDekat} durationInFrames={CERITA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Pilot" component={PilotBulan} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
