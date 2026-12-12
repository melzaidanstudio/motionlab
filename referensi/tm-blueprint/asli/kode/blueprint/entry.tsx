import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { Line } from "./kit/draw";
import { C, COND, FPS, H, MONO, W } from "./kit/palette";
import { Sheet } from "./kit/Sheet";
import { CREASES, Gembok, GEMBOK_FRAMES, SectionView, SHEET } from "./stories/gembok";

/** Sampul 4:5: potongan A-A dengan kunci pas, judul pertanyaan di atas. */
const Sampul: React.FC = () => {
  const box = "M76 96H1004V408H54V118Z";
  return (
    <AbsoluteFill style={{ backgroundColor: C.table }}>
      <Sheet
        cam={{ x: 900, y: 2150, s: 0.98 }}
        sheet={SHEET}
        vw={1080}
        vh={1350}
        focus={[540, 900]}
        creases={CREASES}
        overlay={
          <g>
            <path d={box} fill="#0A2C50" opacity={0.92} />
            <Line d={box} w={3.4} />
            <text x={96} y={160} fontFamily={MONO} fontSize={30} fontWeight={600} letterSpacing="0.16em" fill={C.cyan}>
              CETAK BIRU · CARA KERJA
            </text>
            <text x={96} y={272} fontFamily={COND} fontSize={104} fontWeight={700} fill={C.line}>
              KENAPA CUMA
            </text>
            <text x={96} y={378} fontFamily={COND} fontSize={104} fontWeight={700} fill={C.cyan}>
              KUNCI INI YANG BISA?
            </text>
          </g>
        }
      >
        <SectionView f={420} />
      </Sheet>
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Gembok} durationInFrames={GEMBOK_FRAMES} fps={FPS} width={W} height={H} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
