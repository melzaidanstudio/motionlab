import { Composition, registerRoot, Still } from "remotion";
import { DURATION, PagiRingan, PagiRinganCover } from "./stories/pagi-ringan";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={PagiRingan} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={PagiRinganCover} width={1080} height={1350} />
  </>
);

registerRoot(Root);
