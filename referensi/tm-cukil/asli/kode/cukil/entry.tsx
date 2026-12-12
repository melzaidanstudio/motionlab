import React from "react";
import { AbsoluteFill, Composition, registerRoot, Still } from "remotion";
import { FPS, H, PAPER, W } from "./kit/palette";
import { Paper, PaperTop, PrintDefs, PrintShot } from "./kit/print";
import { Nelayan, NELAYAN_FRAMES, ShotAt } from "./stories/nelayan";

const SAMPUL_SHOT = "wajah" as const;
const SAMPUL_F = 58;

/** Sampul 4:5: potret nelayan diterangi lentera (shot wajah), di atas kertas cetak. */
const Sampul: React.FC = () => {
  const y0 = 220;
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER.base }}>
      <svg width={1080} height={1350} viewBox={`0 ${y0} ${W} 1350`}>
        <PrintDefs id="sp" f={0} />
        <Paper id="sp" h={H} />
        <g clipPath="url(#spplate)">
          <PrintShot f={SAMPUL_F} shot={SAMPUL_SHOT}>
            <g filter="url(#sprough)">
              <ShotAt shot={SAMPUL_SHOT} f={SAMPUL_F} />
            </g>
          </PrintShot>
        </g>
        <PaperTop id="sp" h={H} />
      </svg>
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Nelayan} durationInFrames={NELAYAN_FRAMES} fps={FPS} width={W} height={H} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
