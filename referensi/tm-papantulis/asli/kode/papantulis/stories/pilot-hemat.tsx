/** Pilot 4 detik: mengunci tampilan Papan Tulis Tangan (tangan + spidol, garis hitam, aksen merah). */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BoardMotion, BoardStage, camAt, camTransform, PenHand } from "../kit/board";
import { Ink, Item, sequence, stroke } from "../kit/ink";
import { person, toItems } from "../kit/people";
import { cross, cup, drawingItems, ticket } from "../kit/props";
import { Brand, Caption, say } from "../kit/text";

export const PILOT_FRAMES = 120;

const dina = person({ x: 300, y: 860, s: 0.92, hair: "hijab", hairColor: "blue", face: "smug", arms: "hips", skirt: true, seed: "dina" });
const pre: Item[] = sequence([...toItems(dina), ...drawingItems(cup(770, 830, 1.05, "cup"))], -400, 60, 1);
const X1 = cross(770, 790, 120, "x1");
const live: Item[] = [
  stroke(X1[0], -5, 9, "red", { w: 15 }),
  stroke(X1[1], 7, 9, "red", { w: 15 }),
  ...sequence(drawingItems(ticket(770, 1180, 1.05, "tk")), 30, 34, 2),
];
const X2 = cross(770, 1180, 105, "x2");
const live2: Item[] = [stroke(X2[0], 80, 8, "red", { w: 15 }), stroke(X2[1], 91, 8, "red", { w: 15 })];
const all = [...pre, ...live, ...live2];

export const PilotHemat: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt([{ f: 0, x: 540, y: 960, z: 1.04 }, { f: 0, dur: 120, x: 540, y: 980, z: 1.0 }], f);
  return (
    <AbsoluteFill>
      <BoardStage cam={cam}>
        <BoardMotion cam={cam}>
          <g transform={camTransform(cam)}>
            <Ink items={all} t={f} idp="pl" />
          </g>
        </BoardMotion>
        <Caption f={f} from={0} to={120} words={say("Kopi? [red:Coret.] Nonton? [red:Coret.]", [0, 10, 58, 82])} y={420} />
        <Brand />
        <PenHand items={all} f={f} cam={cam} />
      </BoardStage>
    </AbsoluteFill>
  );
};
