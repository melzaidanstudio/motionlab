import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { COVER_FRAME, COVER_HEIGHT, COVER_WIDTH, FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "../../core/scenario";
import { Film } from "./Film";
import { KANCIL_FRAMES, KancilFilm } from "./stories/kancil";
import { CINZEL } from "./kit";

/** Sampul 4:5 cerita contoh: kancil di udara di atas barisan buaya, dipotong dari kelir + judul di beludru. */
export const SAMPUL_FRAME = 372;
const Sampul: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0a0503", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -150, width: WIDTH, height: HEIGHT }}>
      <KancilFilm frame={SAMPUL_FRAME} />
    </div>
    {/* judul mengapit blencong: KANCIL (lampu) BUAYA */}
    {[
      { text: "KANCIL", style: { right: 1080 - 492, textAlign: "right" as const } },
      { text: "BUAYA", style: { left: 790, textAlign: "left" as const } },
    ].map((t) => (
      <div
        key={t.text}
        style={{
          position: "absolute",
          top: 14,
          height: 70,
          lineHeight: "70px",
          fontFamily: CINZEL,
          fontWeight: 700,
          fontSize: 54,
          letterSpacing: 6,
          color: "#f2cf6a",
          textShadow: "0 0 16px rgba(255,180,80,0.45), 0 2px 0 #2a0a04",
          ...t.style,
        }}
      >
        {t.text}
      </div>
    ))}
  </AbsoluteFill>
);

/** Sampul adegan uji lama (Bu Sari) */
const SampulGaya: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0a0503", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -168, width: WIDTH, height: HEIGHT }}>
      <Film frame={COVER_FRAME} />
    </div>
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={KancilFilm} durationInFrames={KANCIL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Still id="Sampul" component={Sampul} width={COVER_WIDTH} height={COVER_HEIGHT} />
    <Composition id="Gaya" component={Film} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Still id="SampulGaya" component={SampulGaya} width={COVER_WIDTH} height={COVER_HEIGHT} />
  </>
);

registerRoot(Root);
