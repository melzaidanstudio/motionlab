import { Composition, registerRoot, Still } from "remotion";
import { COVER_HEIGHT, COVER_WIDTH, FPS as PILOT_FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "../../core/scenario";
import { Film, SampulGaya } from "./pilot/Film";
import { Contoh, DURATION, FPS, Sampul } from "./stories/gua";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Contoh} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Still id="Sampul" component={Sampul} width={COVER_WIDTH} height={COVER_HEIGHT} />
    {/* film uji lama (adegan Bu Sari), tetap dipelihara */}
    <Composition id="Gaya" component={Film} durationInFrames={TOTAL_FRAMES} fps={PILOT_FPS} width={WIDTH} height={HEIGHT} />
    <Still id="SampulGaya" component={SampulGaya} width={COVER_WIDTH} height={COVER_HEIGHT} />
  </>
);

registerRoot(Root);
