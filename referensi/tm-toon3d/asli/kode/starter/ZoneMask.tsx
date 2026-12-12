import { AbsoluteFill, useCurrentFrame } from "remotion";
import { poseAt } from "../world/camera";
import { Scene } from "./Scene";
import { SHOTS } from "./shots";

/**
 * A NEW STORY LEAVES THIS FILE ALONE.
 *
 * What scripts/check-beats.mjs looks at: one shot's room in flat colours by kind of surface,
 * and every person flat red, so the same pixels can be compared under two rigs.
 */
export const ZoneMask: React.FC<{ readonly debugShot: string }> = ({ debugShot }) => {
  const frame = useCurrentFrame();
  const shot = SHOTS.find((s) => s.id === debugShot);
  if (!shot) throw new Error(`No shot named ${debugShot}.`);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <Scene shot={shot} frame={frame} cam={poseAt(shot.segs, frame)} mask zones />
    </AbsoluteFill>
  );
};
