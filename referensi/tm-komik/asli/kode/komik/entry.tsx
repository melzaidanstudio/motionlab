import { Composition, registerRoot, Still } from "remotion";
import { DURATION, JuriWarung, JuriWarungCover } from "./stories/juri-warung";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={JuriWarung} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={JuriWarungCover} width={1080} height={1350} />
  </>
);

registerRoot(Root);
