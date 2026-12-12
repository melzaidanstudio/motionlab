import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { Pose, V3 } from "../world/camera";
import type { Act } from "../world/acting";
import type { LightState } from "../world/rich/light";
import type { Person } from "./cast";
import { SETS } from "./index";
import { namedRig, Scene } from "./Scene";
import type { Placing, StoryShot } from "./shots";

/**
 * A NEW STORY LEAVES THIS FILE ALONE.
 *
 * One set under one rig from one camera, with no story around it, for trying a new room or
 * a new rig before any shot exists. All input props:
 *
 *   npx remotion still src/index.ts RigTest out/t.png --scale=0.4 --gl=angle --log=error \
 *     --props='{"set":"shop","rig":"DUSK","light":{"skyDay":1},"people":{"ani":{"seat":"keeper","standing":true}}}'
 *
 * rig is a name from PRESET or from this story's RIGS. light overrides single fields of it.
 * cam is { pos, look, fov }. Without it the lens stands by the near wall and looks down the room.
 */

type Props = {
  readonly set: string;
  readonly rig: string;
  readonly cam?: Pose;
  readonly people?: Readonly<Partial<Record<Person, Placing>>>;
  readonly light?: Partial<LightState>;
  /** Replaces a person's acting track: { "ani": [ { "t": 0, "pose": "point" } ] }. For trying poses and moods. */
  readonly acts?: Readonly<Record<string, readonly Act[]>>;
};

export const RigTest: React.FC<Props> = ({ set, rig, cam, people = {}, light, acts }) => {
  const frame = useCurrentFrame();
  const def = SETS[set as keyof typeof SETS];
  if (!def) throw new Error(`No set named ${set} in this story's SETS.`);
  const front = def.room ? def.room.front - 0.6 : 9;
  const back = def.room ? def.room.back : -5;
  const pose: Pose = cam ?? { pos: [0.2, 1.5, front] as V3, look: [0, def.room ? 1.25 : 0.8, back] as V3, fov: def.room ? 80 : 58 };
  const shot: StoryShot = {
    id: "rig-test",
    set,
    s: 0,
    D: 0,
    end: 900,
    lastOwn: 900,
    segs: [{ f0: 0, f1: 900, from: pose, to: pose, ease: "freeze" }],
    focus: () => 4.4,
    focusBand: 3.2,
    focusRamp: 3.6,
    blocking: people,
  };
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <Scene shot={shot} frame={frame} cam={pose} lightOverride={{ ...namedRig(rig), ...light }} actsOverride={acts} />
    </AbsoluteFill>
  );
};
