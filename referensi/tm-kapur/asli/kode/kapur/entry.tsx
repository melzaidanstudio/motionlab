import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { Board } from "./kit/Board";
import { ChalkLayer, hatchFill, Item, shade, stroke, write } from "./kit/chalk";
import { arc, circle, hatch, line, Pt, ring } from "./kit/geom";
import { kid, POSE } from "./kit/Kid";
import { CHALK, FPS, H, W } from "./kit/palette";
import { Langit, LANGIT_FRAMES } from "./stories/langit";

/** Sampul 4:5: pertanyaan di atas, Bima melihat matahari terbenam, biru terpental di kiri. */
const coverItems = (): Item[] => {
  const EC: Pt = [540, 1900];
  const items: Item[] = [
    write("Kenapa langit [blue:BIRU],", 540, 250, 100, 0, 1, { font: "head" }),
    write("senja [orange:JINGGA?]", 540, 400, 130, 0, 1, { font: "head" }),
    stroke(arc(EC[0], EC[1], 900, -Math.PI / 2 - 0.7, -Math.PI / 2 + 0.7, "ce", 0.004), CHALK.white, 0, 1, { w: 10 }),
    shade(arc(EC[0], EC[1], 875, -Math.PI / 2 - 0.62, -Math.PI / 2 + 0.62, "cg", 0.004), CHALK.green, 0, 1, 44, 0.45),
    hatchFill(hatch([[620, 760], [1050, 740], [1050, 860], [640, 880]], -12, 16, "cd"), CHALK.orange, 0, 1, 5, 0.55),
    hatchFill(hatch([[680, 880], [1050, 870], [1050, 940], [700, 950]], -12, 14, "cd2"), CHALK.pink, 0, 1, 5, 0.5),
    hatchFill(hatch([[50, 540], [500, 520], [500, 640], [50, 660]], -30, 18, "cs"), CHALK.blue, 0, 1, 5, 0.5),
    stroke(circle(910, 930, 70, "csun"), CHALK.orange, 0, 1, { w: 10 }),
    hatchFill(hatch(ring(910, 930, 60), -35, 10, "csf"), CHALK.orange, 0, 1, 5, 0.75),
    ...kid({ x: 400, feet: 1011, pose: POSE.pointR, expr: "wow", t0: 0, dur: 1, seed: "kc", s: 0.85 }),
  ];
  [-2.4, -1.6, -0.8, 0, 0.8].forEach((a, k) => {
    const c: Pt = [190, 760];
    items.push(stroke(line([c[0] + Math.cos(a) * 30, c[1] + Math.sin(a) * 30], [c[0] + Math.cos(a) * 110, c[1] + Math.sin(a) * 110], "cb" + k), CHALK.blue, 0, 1, { w: 8 }));
  });
  items.push(stroke(circle(190, 760, 14, "cm"), CHALK.white, 0, 1, { w: 6 }));
  items.push(write("(jawabannya ada di udara)", 540, 1190, 58, 0, 1));
  return items;
};

const Sampul: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#1B2925" }}>
    <svg width={1080} height={1350} viewBox="0 0 1080 1350">
      <Board w={1080} h={1350} ledge={false} warm={0.8}>
        <ChalkLayer items={coverItems()} t={40} frame={0} idp="cv" tip={false} />
      </Board>
    </svg>
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Langit} durationInFrames={LANGIT_FRAMES} fps={FPS} width={W} height={H} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
