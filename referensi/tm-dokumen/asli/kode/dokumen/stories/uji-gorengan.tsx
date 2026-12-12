/**
 * UJI SKILL: "Kasus Gorengan Hilang di Pantry" (11 dtk, 330 f, tanpa suara). Fiktif, nama karangan.
 * Beat 1 (0-90): hook, stempel HILANG! dibanting di foto piring kosong (frame 0 sudah bergerak), papan gabus.
 * Beat 2 (90-180): tiga kartu tersangka, benang merah terulur dari foto ke tiap kartu. "Tiga tersangka."
 * Beat 3 (180-260): kaca pembesar menyapu foto keyboard: remah tepung. "Remahnya ada di keyboard..."
 * Beat 4 (260-330): twist, lingkaran merah di kartu BOS + stempel PELAKU. "Pelakunya: si bos."
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { Stage, camAt, shake, whip } from "../kit/camera";
import { Circle, Pin, RedString, Stamp, Sticky } from "../kit/marks";
import { D } from "../kit/palette";
import { IndexCard, Photo } from "../kit/paper";
import { Lens, Mug } from "../kit/props";
import { Cork, Desk } from "../kit/surface";
import { Brand, Caption, w } from "../kit/text";
import { Typed } from "../kit/type";
import { draw, hash } from "../kit/util";

export const UJI_FRAMES = 330;

/* ilustrasi kode untuk foto (bukan foto asli) */
const EmptyPlate: React.FC = () => (
  <g>
    <rect width={500} height={420} fill="#7D6A55" />
    <ellipse cx={250} cy={230} rx={190} ry={120} fill="#EDE6D8" />
    <ellipse cx={250} cy={230} rx={130} ry={78} fill="#DCD2BF" />
    {Array.from({ length: 22 }, (_, i) => (
      <circle key={i} cx={170 + hash(i) * 160} cy={190 + hash(i * 3) * 80} r={2 + hash(i * 7) * 5} fill="#C08A3E" />
    ))}
    <path d="M60 380 L120 300 L140 310 L80 395 Z" fill="#9C9C9C" />
  </g>
);
const Keyboard: React.FC = () => (
  <g>
    <rect width={620} height={400} fill="#5E646C" />
    <rect x={40} y={90} width={540} height={230} rx={14} fill="#2B2E33" />
    {Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 11 }, (_, c) => <rect key={`${r}-${c}`} x={58 + c * 47} y={108 + r * 52} width={40} height={42} rx={6} fill="#43474E" />),
    )}
    {Array.from({ length: 30 }, (_, i) => (
      <circle key={i} cx={300 + hash(i * 2) * 150} cy={150 + hash(i * 5) * 110} r={2 + hash(i * 9) * 5} fill="#D7A250" />
    ))}
  </g>
);

const SUSPECTS = [
  { x: 220, y: 1160, name: "PAK BIMO", role: "(BOS)", rot: -4 },
  { x: 560, y: 1290, name: "MBAK SINTA", role: "(HRD)", rot: 3 },
  { x: 890, y: 1150, name: "DODI", role: "(MAGANG)", rot: -2 },
];

export const UjiGorengan: React.FC = () => {
  const f = useCurrentFrame();
  const shot = f < 180 ? 1 : f < 260 ? 2 : 3;
  const photo = { x: 540, y: 560 };
  const pinP = { x: photo.x, y: photo.y - 250 };
  const cam = camAt(f, [
    [0, { x: 540, y: 700, z: 1.45, r: -3 }],
    [60, { x: 540, y: 720, z: 1.3, r: -2 }],
    [96, { x: 560, y: 920, z: 1.0, r: 0 }],
    [178, { x: 560, y: 930, z: 1.04, r: 0 }],
  ]);
  const sh = shake(f, 0, 10, 12);

  const board = (
    <>
      <Desk />
      <Cork x={-200} y={140} w={1480} h={1560} />
      <Photo x={photo.x} y={photo.y} w={540} h={540} rot={-3} caption="piring pantry, 10.05">
        <EmptyPlate />
      </Photo>
      <Pin x={pinP.x} y={pinP.y} />
      {SUSPECTS.map((s, i) => (
        <IndexCard key={s.name} x={s.x} y={s.y} w={330} h={240} rot={s.rot} title="TERSANGKA" opacity={draw(f, 100 + i * 12, 106 + i * 12)}>
          <Typed f={f} x={20} y={140} lines={[s.name]} size={38} bold start={104 + i * 12} cps={1.2} caret={false} seed={i + 3} />
          <Typed f={f} x={20} y={190} lines={[s.role]} size={28} start={110 + i * 12} cps={1.2} caret={false} seed={i + 7} />
        </IndexCard>
      ))}
      {SUSPECTS.map((s, i) => (
        <RedString key={`s${i}`} a={pinP} b={{ x: s.x, y: s.y - 120 }} p={draw(f, 120 + i * 10, 146 + i * 10, Easing.inOut(Easing.cubic))} sag={40} />
      ))}
      {SUSPECTS.map((s, i) => (
        <Pin key={`p${i}`} x={s.x} y={s.y - 120} f={f} at={146 + i * 10} />
      ))}
      <Sticky f={f} at={158} x={960} y={420} w={260} rot={8} lines={["ALIBI?"]} size={58} color={D.stickyPink} />
      <Stamp f={f} at={0} x={560} y={560} text="HILANG!" rot={-12} size={110} />
    </>
  );

  // shot 2: foto keyboard di meja, lensa menyapu
  const lx = 300 + 420 * draw(f, 190, 236);
  const ly = 880 + 60 * Math.sin(f * 0.05);
  const kb = (
    <Photo x={540} y={900} w={820} h={620} rot={2} caption="meja siapa?" sepia={false}>
      <Keyboard />
    </Photo>
  );

  // shot 3: twist di kartu BOS
  const boss = SUSPECTS[0];
  const cam3 = camAt(f, [
    [260, { x: 420, y: 1060, z: 1.1, r: 2 }],
    [272, { x: 300, y: 1170, z: 1.5, r: 0 }, Easing.out(Easing.cubic)],
    [330, { x: 300, y: 1170, z: 1.6, r: -1 }],
  ]);
  const sh3 = shake(f, 290, 10, 10);

  return (
    <AbsoluteFill style={{ background: D.desk0 }}>
      {shot === 1 ? (
        <Stage
          f={f}
          cam={{ ...cam, x: cam.x + sh.x, y: cam.y + sh.y }}
          blur={whip(f, 172, 16, "z", 30)}
          hud={
            <>
              <Caption f={f} from={-6} to={92} y={1340} lines={[w("Kasus: *gorengan", [-6, -6]), w("hilang di pantry", [24, 36, 44])]} />
              <Caption f={f} from={100} to={180} y={300 + 80} lines={[w("Tiga *tersangka.", [104, 112])]} seed={9} />
            </>
          }
        >
          {board}
        </Stage>
      ) : null}
      {shot === 2 ? (
        <Stage
          f={f}
          cam={{ x: 540, y: 920, z: 1.05 + 0.1 * draw(f, 180, 260), r: -1 }}
          blur={whip(f, 172, 16, "z", 30)}
          hud={<Caption f={f} from={182} to={260} y={1340} lines={[w("Remahnya ada di", [184, 196, 204]), w("*keyboard...", [214])]} seed={12} />}
        >
          <Desk seed={4} />
          <Mug x={980} y={1500} f={f} />
          {kb}
          <Lens id="ujiLens" x={lx} y={ly} r={170} mag={2.1}>
            {kb}
          </Lens>
        </Stage>
      ) : null}
      {shot === 3 ? (
        <Stage
          f={f}
          cam={{ ...cam3, x: cam3.x + sh3.x, y: cam3.y + sh3.y }}
          blur={whip(f, 252, 16, "z", 30)}
          hud={<Caption f={f} from={262} to={334} y={1340} lines={[w("Pelakunya:", [264]), w("*si bos.", [282, 290])]} seed={15} tone="black" />}
        >
          {board}
          <Circle cx={boss.x} cy={boss.y + 20} rx={210} ry={150} p={draw(f, 266, 280)} seed={4} width={12} />
          <Stamp f={f} at={290} x={boss.x + 10} y={boss.y + 40} text="PELAKU" rot={-10} size={84} />
        </Stage>
      ) : null}
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Brand f={f} sub="BERKAS #02" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
