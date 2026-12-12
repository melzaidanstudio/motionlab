import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { COVER_FRAME, COVER_HEIGHT, COVER_WIDTH, FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "../../core/scenario";
import { Film } from "./pilot/Film";
import { Kopi, KOPI_FRAMES, KopiSampul } from "./stories/kopi";

const SampulGaya: React.FC = () => <Film frameOverride={COVER_FRAME} showCaption={false} cover />;

const Root: React.FC = () => (
  <>
    {/* cerita contoh: perjalanan biji kopi */}
    <Composition id="Contoh" component={Kopi} durationInFrames={KOPI_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Still id="Sampul" component={KopiSampul} width={COVER_WIDTH} height={COVER_HEIGHT} />
    {/* video uji gaya lama (adegan warung) */}
    <Composition id="Gaya" component={Film} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Still id="SampulGaya" component={SampulGaya} width={COVER_WIDTH} height={COVER_HEIGHT} />
  </>
);

registerRoot(Root);
