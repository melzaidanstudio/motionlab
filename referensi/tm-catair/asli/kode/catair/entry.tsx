import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "../../core/scenario";
import { Film } from "./Film";
import { PAPER } from "./kit/paint";
import { PAYUNG_FRAMES, PayungKuning } from "./stories/payung-kuning";

/** Sampul 4:5: pelukan di bawah payung kuning, dengan judul di secarik kertas. */
const COVER_AT = 450;
const Sampul: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: PAPER, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -340, width: 1080, height: 1920 }}>
      <PayungKuning at={COVER_AT} captions={[{ text: "Payung Kuning", from: -100, to: 99999, top: 430, swash: "#F2C23A", tilt: -2 }]} />
    </div>
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={PayungKuning} durationInFrames={PAYUNG_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
    {/* film uji pilot (adegan bersama), tetap dipertahankan */}
    <Composition id="Gaya" component={Film} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);

registerRoot(Root);
