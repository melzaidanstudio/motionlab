import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption } from "../template/Caption";
import { poseAt } from "../world/camera";
import { Scene } from "./Scene";
import { layersAt } from "./shots";
import { CAPTION_WORDS } from "./timing";

/**
 * A NEW STORY LEAVES THIS FILE ALONE.
 *
 * What scripts/check-text-clear.mjs looks at: every person flat red on black, every
 * caption word flat green with its 16 px margin. Both shots of a dissolve are drawn, since
 * both are on screen. The caption is in screen blend, so an overlap turns yellow.
 */
export const CaptionMask: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {layersAt(frame).map((shot) => (
        <AbsoluteFill key={shot.id}>
          <Scene shot={shot} frame={frame} cam={poseAt(shot.segs, frame)} mask />
        </AbsoluteFill>
      ))}
      <AbsoluteFill style={{ mixBlendMode: "screen" }}>
        <Caption words={CAPTION_WORDS} mask />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
