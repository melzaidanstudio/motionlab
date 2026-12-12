/**
 * PILOT 4 detik (120 f): mengunci tampilan Explainer Dokumen.
 * f0 mesin tik sedang menghantam "tahoen 05" (close-up), f10 lingkaran spidol merah, f44 kamera tarik mundur cepat
 * memperlihatkan meja penyidik (map, kliping, kopi), f74 kertas tempel "05 = ?" ditempel.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { Stage, camAt, whip } from "../kit/camera";
import { Circle } from "../kit/marks";
import { Sticky, Pin } from "../kit/marks";
import { Clipping, Folder } from "../kit/paper";
import { Mug, Pen, Typewriter } from "../kit/props";
import { Desk } from "../kit/surface";
import { Brand, Caption, w } from "../kit/text";
import { Typed, typedBox } from "../kit/type";
import { draw } from "../kit/util";

export const PILOT_FRAMES = 120;

export const PROK = [
  "              P R O K L A M A S I",
  "",
  "Kami bangsa Indonesia dengan ini menjatakan",
  "kemerdekaan Indonesia.",
  "Hal2 jang mengenai pemindahan kekoeasaan d.l.l.,",
  "diselenggarakan dengan tjara saksama dan dalam",
  "tempo jang sesingkat-singkatnja.",
  "",
  "      Djakarta, hari 17 boelan 8 tahoen 05",
  "",
  "            Atas nama bangsa Indonesia.",
  "                  Soekarno/Hatta.",
];
export const TW = { size: 40, lineH: 1.5, margin: 80, top: 150, paperW: 1340, paperH: 1100 };
/** Mesin tik mengetik baris tanggal: huruf terakhir ("5") jatuh di frame `end`. */
export const typingState = (f: number, row: number, line: string, end: number, cps = 0.28) => {
  const start = end - (line.length - 1) / cps;
  const n = Math.min(line.length, Math.max(0, Math.floor((f - start) * cps) + 1));
  const lastAt = start + (n - 1) / cps;
  const age = f - lastAt;
  const strike = n > 0 && n <= line.length && age < 3 && age >= 0 ? 1 - age / 3 : 0;
  return { start, n, col: Math.min(n, line.length) - (strike > 0 ? 1 : 0), row, strike };
};

export const ProkPaper: React.FC<{ f: number; dateEnd: number; circleAt: number; upto?: number }> = ({ f, dateEnd, circleAt, upto = 8 }) => {
  const o = { x: TW.margin, y: TW.top, size: TW.size, lineH: TW.lineH };
  const ts = typingState(f, 8, PROK[8], dateEnd);
  const box = typedBox(o, 8, PROK[8].length - 2, PROK[8].length);
  return (
    <g>
      <Typed f={f} x={TW.margin} y={TW.top} lines={PROK.slice(0, upto)} size={TW.size} lineH={TW.lineH} start={-9999} caret={false} seed={2} />
      <Typed f={f} x={TW.margin} y={TW.top + 8 * TW.size * TW.lineH} lines={[PROK[8]]} size={TW.size} lineH={TW.lineH} start={ts.start} cps={0.28} caret={false} seed={9} />
      <Circle cx={box.x + box.w / 2} cy={box.y + box.h / 2} rx={box.w * 0.95} ry={box.h * 0.85} p={draw(f, circleAt, circleAt + 10)} seed={4} />
    </g>
  );
};

export const PilotProklamasi: React.FC = () => {
  const f = useCurrentFrame();
  const SX = 540;
  const SY = 900;
  const ts = typingState(f, 8, PROK[8], 6);
  const cam = camAt(f, [
    [0, { x: SX - 30, y: SY - 10, z: 2.5, r: -3 }],
    [42, { x: SX - 40, y: SY - 20, z: 2.9, r: -4 }],
    [64, { x: 560, y: 1080, z: 0.6, r: 1 }],
    [120, { x: 560, y: 1060, z: 0.66, r: 0 }],
  ]);
  return (
    <Stage
      f={f}
      cam={cam}
      blur={whip(f, 44, 18, "z", 22)}
      hud={
        <>
          <Brand f={f} />
          <Caption f={f} from={-6} to={44} y={1300} lines={[w("Teks Proklamasi", [0]), w("tahun *05?", [16])]} />
          <Caption f={f} from={68} to={124} y={1300} lines={[w("Itu bukan", [68]), w("*salah ketik.", [80])]} seed={8} />
        </>
      }
    >
      <Desk />
      <Clipping x={-120} y={260} w={720} h={900} rot={-9} seed={4} paper="WARTA SENJA" date="EDISI KHUSUS · ARSIP" headline={["MISTERI", "TAHUN 05"]} />
      <Folder x={40} y={1900} w={900} h={700} rot={-6} label="BERKAS 17-08" sub="ARSIP NASKAH" />
      <Mug x={1300} y={420} f={f} />
      <Pen x={1230} y={1780} rot={-58} />
      <Typewriter x={SX} y={SY} col={ts.col} row={8} strike={ts.strike} size={TW.size} lineH={TW.lineH} paperW={TW.paperW} paperH={TW.paperH} margin={TW.margin} top={TW.top}>
        <ProkPaper f={f} dateEnd={6} circleAt={12} />
      </Typewriter>
      <Sticky f={f} at={76} x={1160} y={760} w={330} rot={7} lines={["05 = ?"]} size={78} />
      <Pin x={1160} y={622} f={f} at={80} />
    </Stage>
  );
};
