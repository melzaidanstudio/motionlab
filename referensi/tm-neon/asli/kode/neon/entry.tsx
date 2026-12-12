import { Composition, registerRoot, Still } from "remotion";
import { DURASI, FPS, KurirMalam, SampulKurir } from "./stories/kurir-malam";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={KurirMalam} durationInFrames={DURASI} fps={FPS} width={1080} height={1920} />
    <Still id="Sampul" component={SampulKurir} width={1080} height={1350} />
  </>
);

registerRoot(Root);
