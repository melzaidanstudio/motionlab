import { Composition, registerRoot, Still } from "remotion";
import { DURATION, OjolTemanSD, OjolTemanSDCover } from "./stories/ojol-teman-sd";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={OjolTemanSD} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={OjolTemanSDCover} width={1080} height={1350} />
  </>
);

registerRoot(Root);
