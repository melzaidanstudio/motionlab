/**
 * CERITA CONTOH: "Kasus Lukisan Penangkapan Diponegoro" (29,4 dtk, 882 f, 30 fps).
 * Fakta (dua sumber, lihat out/dokumen/cerita/naskah.md). Lukisan TIDAK ditampilkan: adegan digambar ulang sebagai
 * sketsa pensil sederhana (ilustrasi berkas), bukan tiruan komposisi lukisan.
 *  - Versi pelukis Belanda (Pieneman, sekitar 1830-1835) berjudul "Penyerahan"; Diponegoro digambarkan lesu/pasrah.
 *  - Raden Saleh melukis ulang (1857) dengan judul "Penangkapan"; Diponegoro tegas menahan amarah.
 *  - Kepala tokoh Belanda dibuat sedikit terlalu besar. Raden Saleh memasukkan wajahnya sendiri di antara pengikut.
 *  - Lukisan itu dipersembahkan kepada Raja Willem III.
 * Shot: 1 dua sketsa dibanting 0-84 | 2 versi Belanda "Penyerahan" 84-192 | 3 Raden Saleh "Penangkapan" 192-300 |
 * 4 pasrah vs tegas 300-417 | 5 kepala kebesaran 417-528 | 6 wajah Raden Saleh 528-658 | 7 twist hadiah Raja 658-772 |
 * 8 penutup 772-882.
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { Cam, Stage, camAt, shake, whip } from "../kit/camera";
import { CtaSheet } from "../kit/closing";
import { Arrow, Circle, Highlight, Pin, RedString, Stamp, Sticky, Strike, Tape } from "../kit/marks";
import { D, HAND, TYPE } from "../kit/palette";
import { Folder, IndexCard, Sheet } from "../kit/paper";
import { Lens, Mug, Pen } from "../kit/props";
import { Hatch, SketchFigure, headAt } from "../kit/sketch";
import { Cork, Desk } from "../kit/surface";
import { Brand, Caption, CaseTag, w } from "../kit/text";
import { Hand, Typed, typedBox } from "../kit/type";
import { Pt, clamp01, draw } from "../kit/util";

export const DIPO_FRAMES = 882;
const CUT = { s2: 84, s3: 192, s4: 300, s5: 417, s6: 528, s7: 658, s8: 772 };

/* ---------------- sketsa adegan (koordinat kertas 900 x 720) ---------------- */
const SW = 900;
const SH = 720;
type Ver = "A" | "B";
/** Tokoh di sketsa: posisi kaki + parameter. A = versi Belanda (Diponegoro lebih rendah, menunduk). */
const figs = (v: Ver) => {
  const big = v === "B" ? 1.32 : 1;
  const ground = v === "A" ? 560 : 540;
  return {
    dekock: { x: 300, y: v === "A" ? 470 : ground, h: 300, dir: 1 as const, hat: "bicorne" as const, mood: "calm" as const, headScale: big, coat: "#2B3A55", arm: "point" as const },
    off1: { x: 175, y: v === "A" ? 465 : ground, h: 285, dir: 1 as const, hat: "cap" as const, mood: "calm" as const, headScale: big, coat: "#2B3A55", arm: "fold" as const },
    off2: { x: 90, y: v === "A" ? 470 : ground, h: 270, dir: 1 as const, hat: "cap" as const, mood: "none" as const, headScale: big, coat: "#2B3A55" },
    dipo: { x: 480, y: ground, h: 300, dir: -1 as const, hat: "turban" as const, mood: v === "A" ? ("sad" as const) : ("angry" as const), bow: v === "A" ? 1 : 0, robe: true },
    f1: { x: 640, y: ground, h: 270, dir: -1 as const, hat: "blangkon" as const, mood: "none" as const, bow: 0.5 },
    f2: { x: 745, y: ground, h: 265, dir: -1 as const, hat: "blangkon" as const, mood: v === "B" ? ("calm" as const) : ("none" as const), bow: v === "B" ? 0 : 0.4 },
    f3: { x: 840, y: ground, h: 255, dir: -1 as const, hat: "blangkon" as const, mood: "none" as const, bow: 0.6 },
  };
};
const ArrestSketch: React.FC<{ v: Ver; p?: number; label?: boolean; labelP?: number }> = ({ v, p = 1, label = true, labelP = 1 }) => {
  const F = figs(v);
  return (
    <g>
      {/* beranda: tiang + tangga (A: tangga lebih tinggi di kiri) */}
      <g opacity={0.7 * clamp01(p * 2)}>
        <line x1={60} y1={140} x2={60} y2={v === "A" ? 470 : 540} stroke="#55555C" strokeWidth={3} />
        <line x1={380} y1={140} x2={380} y2={v === "A" ? 470 : 540} stroke="#55555C" strokeWidth={3} />
        <line x1={30} y1={140} x2={420} y2={140} stroke="#55555C" strokeWidth={4} />
        {v === "A" ? (
          <>
            <path d="M20 470 L400 470 L400 515 L440 515 L440 560 L880 560" fill="none" stroke="#55555C" strokeWidth={4} />
            <Hatch x={20} y={474} w={380} h={86} o={0.25} />
          </>
        ) : (
          <>
            <line x1={20} y1={540} x2={880} y2={540} stroke="#55555C" strokeWidth={4} />
            <Hatch x={20} y={545} w={860} h={40} o={0.2} seed={4} />
          </>
        )}
      </g>
      <SketchFigure {...F.off2} p={p} seed={1} />
      <SketchFigure {...F.off1} p={p} seed={2} />
      <SketchFigure {...F.dekock} p={p} seed={3} />
      <SketchFigure {...F.f3} p={p} seed={6} />
      <SketchFigure {...F.f2} p={p} seed={5} />
      <SketchFigure {...F.f1} p={p} seed={4} />
      <SketchFigure {...F.dipo} p={p} seed={7} />
      {label ? (
        <>
          <Hand id={`lab${v}`} x={40} y={80} text={v === "A" ? "Versi A: pelukis Belanda (c. 1830-35)" : "Versi B: Raden Saleh (1857)"} p={labelP} size={40} width={680} color={D.inkBlue} />
          <text x={SW - 30} y={SH - 30} textAnchor="end" fontFamily={TYPE} fontSize={20} fill={D.inkFade}>
            sketsa ulang · ilustrasi, bukan lukisan asli
          </text>
        </>
      ) : null}
    </g>
  );
};
type SheetPos = { x: number; y: number; rot: number; s: number };
const toW = (p: Pt, c: SheetPos, w0 = SW, h0 = SH): Pt => {
  const lx = (p.x - w0 / 2) * c.s;
  const ly = (p.y - h0 / 2) * c.s;
  const r = (c.rot * Math.PI) / 180;
  return { x: c.x + lx * Math.cos(r) - ly * Math.sin(r), y: c.y + lx * Math.sin(r) + ly * Math.cos(r) };
};
const SketchSheet: React.FC<{ v: Ver; pos: SheetPos; seed?: number; lift?: number; p?: number; labelP?: number; children?: React.ReactNode }> = ({ v, pos, seed = 3, lift = 0, p = 1, labelP = 1, children }) => (
  <Sheet x={pos.x} y={pos.y} w={SW} h={SH} rot={pos.rot} scale={pos.s} seed={seed} tone={v === "A" ? "old" : "paper"} lift={lift}>
    <ArrestSketch v={v} p={p} labelP={labelP} />
    {children}
  </Sheet>
);

/* ---------------- shot 1: dua sketsa dibanting ---------------- */
const Shot1: React.FC<{ f: number }> = ({ f }) => {
  const dropA = draw(f, -12, 0, Easing.in(Easing.quad));
  const dropB = draw(f, -2, 10, Easing.in(Easing.quad));
  const A: SheetPos = { x: 520, y: 700 - (1 - dropA) * 120, rot: -6 + (1 - dropA) * 8, s: 0.95 * (1 + (1 - dropA) * 0.15) };
  const B: SheetPos = { x: 560, y: 1230 - (1 - dropB) * 160, rot: 4 - (1 - dropB) * 10, s: 0.95 * (1 + (1 - dropB) * 0.2) };
  const sh = shake(f, 0, 8, 9);
  const sh2 = shake(f, 10, 10, 12);
  const cam = camAt(f, [
    [0, { x: 540, y: 900, z: 1.05, r: -2 }],
    [CUT.s2, { x: 540, y: 950, z: 1.15, r: 0 }],
  ]);
  return (
    <Stage
      f={f}
      cam={{ ...cam, x: cam.x + sh.x + sh2.x, y: cam.y + sh.y + sh2.y }}
      blur={whip(f, CUT.s2 - 8, 16, "z", 28)}
      hud={
        <>
          <Caption f={f} from={-6} to={44} y={1360} lines={[w("Satu *penangkapan...", [-6, -6])]} />
          <Caption f={f} from={45} to={CUT.s2} y={1360} lines={[w("dilukis *dua kali.", [47, 61, 67])]} seed={8} tone="black" />
        </>
      }
    >
      <Desk seed={11} />
      <Pen x={1120} y={420} rot={-60} />
      <Mug x={-40} y={1500} f={f} />
      <SketchSheet v="A" pos={A} seed={3} lift={1 - dropA} />
      <SketchSheet v="B" pos={B} seed={5} lift={1 - dropB} />
      <Stamp f={f} at={61} x={780} y={1000} text="2 VERSI" rot={-10} size={80} />
      <CaseTag x={250} y={1660} text="BERKAS: 28 MARET 1830" o={clamp01((f - 24) / 6)} />
    </Stage>
  );
};

/* ---------------- shot 2: versi Belanda, "Penyerahan" ---------------- */
const Shot2: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s2;
  const A: SheetPos = { x: 540, y: 830, rot: -3, s: 0.98 };
  const dipoH = headAt(figs("A").dipo);
  const dipoW = toW(dipoH, A);
  const card = { x: 560, y: 330 };
  const o = { x: 60, y: 150, size: 64, lineH: 1.4 };
  const box = typedBox(o, 0, 0, 10);
  const cam = camAt(f, [
    [S, { x: 540, y: 900, z: 1.3, r: -3 }],
    [S + 12, { x: 540, y: 760, z: 1.0, r: 0 }, Easing.out(Easing.cubic)],
    [150, { x: 550, y: 760, z: 1.03, r: 0 }],
    [CUT.s3, { x: 570, y: 790, z: 1.1, r: 1 }],
  ]);
  return (
    <Stage
      f={f}
      cam={cam}
      blur={whip(f, S - 8, 16, "z", 28)}
      hud={
        <>
          <Caption f={f} from={S} to={140} y={1350} lines={[w("Versi pelukis Belanda", [87, 97, 109]), w("menyebutnya:", [122])]} seed={4} />
          <Caption f={f} from={141} to={CUT.s3} y={1350} lines={[w("*Penyerahan", [143]), w("Diponegoro.", [164])]} seed={5} />
        </>
      }
    >
      <Desk seed={12} />
      <SketchSheet v="A" pos={A} seed={3} />
      <IndexCard x={card.x} y={card.y} w={760} h={210} rot={2} title="JUDUL LUKISAN">
        <Typed f={f} x={o.x} y={o.y} lines={["PENYERAHAN"]} size={64} bold start={137} cps={0.9} caret={false} seed={3} />
        <Highlight x={box.x} y={box.y} w={box.w} h={box.h} p={draw(f, 150, 160)} />
      </IndexCard>
      <Circle cx={dipoW.x} cy={dipoW.y} rx={60} ry={60} p={draw(f, 164, 176)} seed={6} width={9} />
      <Arrow a={{ x: dipoW.x + 150, y: dipoW.y - 170 }} b={{ x: dipoW.x + 50, y: dipoW.y - 60 }} bend={30} p={draw(f, 170, 182)} seed={4} />
      <Sticky f={f} at={176} x={dipoW.x + 230} y={dipoW.y - 170} w={240} rot={8} lines={["LESU?"]} size={56} />
    </Stage>
  );
};

/* ---------------- shot 3: Raden Saleh, "Penangkapan" ---------------- */
const Shot3: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s3;
  const B: SheetPos = { x: 540, y: 820, rot: 2, s: 0.98 };
  const card = { x: 540, y: 300 };
  const o = { x: 60, y: 130, size: 52, lineH: 1.5 };
  const o2 = { x: 60, y: 215, size: 64, lineH: 1.4 };
  const b2 = typedBox(o2, 0, 0, 11);
  const cam = camAt(f, [
    [S, { x: 560, y: 720, z: 1.35, r: 3 }],
    [S + 12, { x: 545, y: 740, z: 1.0, r: 0 }, Easing.out(Easing.cubic)],
    [CUT.s4, { x: 545, y: 750, z: 1.05, r: -1 }],
  ]);
  return (
    <Stage
      f={f}
      cam={cam}
      blur={whip(f, S - 8, 16, "x", 34)}
      hud={
        <>
          <Caption f={f} from={S} to={245} y={1360} lines={[w("Raden Saleh", [196, 205]), w("melukis ulang,", [217, 231])]} seed={9} />
          <Caption f={f} from={246} to={CUT.s4} y={1360} lines={[w("dengan judul:", [246, 255]), w("*Penangkapan.", [272])]} seed={10} tone="black" />
        </>
      }
    >
      <Desk seed={13} />
      <SketchSheet v="B" pos={B} seed={5} p={draw(f, S - 2, S + 40, Easing.linear)} labelP={draw(f, 200, 230, Easing.linear)} />
      <IndexCard x={card.x} y={card.y} w={760} h={280} rot={-2} title="JUDUL LUKISAN">
        <Typed f={f} x={o.x} y={o.y} lines={["PENYERAHAN"]} size={52} start={-999} caret={false} seed={3} color={D.inkFade} />
        <Strike x={o.x - 10} y={o.y - 16} w={10 * 52 * 0.6 + 20} p={draw(f, 250, 260)} />
        <Typed f={f} x={o2.x} y={o2.y} lines={["PENANGKAPAN"]} size={64} bold start={268} cps={0.9} caret={false} seed={8} />
        <Highlight x={b2.x} y={b2.y} w={b2.w} h={b2.h} p={draw(f, 282, 292)} />
      </IndexCard>
    </Stage>
  );
};

/* ---------------- shot 4: pasrah vs tegas ---------------- */
const Shot4: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s4;
  // dua sketsa berdampingan, diperbesar ke Diponegoro
  const A: SheetPos = { x: 540, y: 560, rot: -3, s: 0.66 };
  const B: SheetPos = { x: 540, y: 1020, rot: 2, s: 0.66 };
  const hA = toW(headAt(figs("A").dipo), A);
  const hB = toW(headAt(figs("B").dipo), B);
  const cam = camAt(f, [
    [S, { x: 540, y: 900, z: 1.25, r: 2 }],
    [S + 12, { x: 540, y: 880, z: 1.0, r: 0 }, Easing.out(Easing.cubic)],
    [CUT.s5, { x: 540, y: 860, z: 1.06, r: 0 }],
  ]);
  const scene = (
    <>
      <SketchSheet v="A" pos={A} seed={3} />
      <SketchSheet v="B" pos={B} seed={5} />
    </>
  );
  return (
    <Stage
      f={f}
      cam={cam}
      blur={whip(f, S - 8, 16, "z", 28)}
      hud={
        <>
          <Caption f={f} from={S} to={354} y={1370} lines={[w("Diponegoronya", [302]), w("tidak *pasrah...", [325, 333])]} seed={11} />
          <Caption f={f} from={355} to={CUT.s5} y={1370} lines={[w("tapi *tegas,", [355, 363]), w("menahan marah.", [384, 400])]} seed={12} />
        </>
      }
    >
      <Desk seed={14} />
      {scene}
      <Lens id="lens4a" x={hA.x + 10} y={hA.y + 20} r={120} mag={2} handle={150}>
        {scene}
      </Lens>
      <Lens id="lens4b" x={hB.x} y={hB.y + 20} r={120} mag={2} handle={40}>
        {scene}
      </Lens>
      <Sticky f={f} at={333} x={hA.x + 270} y={hA.y - 40} w={240} rot={-7} lines={["PASRAH"]} size={56} color={D.stickyBlue} />
      <Sticky f={f} at={363} x={hB.x + 270} y={hB.y - 40} w={240} rot={7} lines={["TEGAS!"]} size={60} color={D.stickyPink} />
      <Arrow a={{ x: hA.x - 150, y: hA.y + 40 }} b={{ x: hB.x - 150, y: hB.y - 20 }} bend={90} p={draw(f, 360, 376)} seed={7} width={11} head={40} />
    </Stage>
  );
};

/* ---------------- shot 5: kepala kebesaran ---------------- */
const Shot5: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s5;
  const B: SheetPos = { x: 600, y: 860, rot: 1, s: 1.5 };
  const F = figs("B");
  const heads = [F.dekock, F.off1, F.off2].map((x) => toW(headAt(x), B));
  const r0 = headAt(F.dekock).r * B.s;
  const cam = camAt(f, [
    [S, { x: 480, y: 760, z: 1.35, r: -2 }],
    [S + 12, { x: 400, y: 800, z: 1.05, r: 0 }, Easing.out(Easing.cubic)],
    [CUT.s6, { x: 380, y: 760, z: 1.18, r: 0 }],
  ]);
  // penggaris: tinggi kepala vs tinggi badan (perbandingan visual, bukan ukuran asli lukisan)
  const dk = toW({ x: F.dekock.x, y: F.dekock.y }, B);
  return (
    <Stage
      f={f}
      cam={cam}
      blur={whip(f, S - 8, 16, "x", 34)}
      hud={
        <>
          <Caption f={f} from={S} to={474} y={1370} lines={[w("Kepala para", [420, 435]), w("tokoh *Belanda...", [442, 451])]} seed={14} />
          <Caption f={f} from={475} to={CUT.s6} y={1370} lines={[w("dibuat sedikit", [477, 488]), w("*kebesaran.", [498])]} seed={15} tone="black" />
        </>
      }
    >
      <Desk seed={15} />
      <SketchSheet v="B" pos={B} seed={5} />
      {heads.map((h, i) => (
        <Circle key={i} cx={h.x} cy={h.y} rx={r0 * 1.55} ry={r0 * 1.55} p={draw(f, 448 + i * 8, 460 + i * 8)} seed={10 + i} width={9} />
      ))}
      <g opacity={clamp01((f - 480) / 8)}>
        <line x1={dk.x - 150} y1={heads[0].y - r0 * 1.2} x2={dk.x - 150} y2={dk.y} stroke={D.red} strokeWidth={5} strokeDasharray="14 10" />
        <line x1={dk.x - 170} y1={heads[0].y - r0 * 1.2} x2={dk.x - 130} y2={heads[0].y - r0 * 1.2} stroke={D.red} strokeWidth={5} />
        <line x1={dk.x - 170} y1={heads[0].y + r0} x2={dk.x - 130} y2={heads[0].y + r0} stroke={D.red} strokeWidth={5} />
        <line x1={dk.x - 170} y1={dk.y} x2={dk.x - 130} y2={dk.y} stroke={D.red} strokeWidth={5} />
      </g>
      <Sticky f={f} at={498} x={heads[0].x + 40} y={heads[0].y - 330} w={300} rot={-6} lines={["KEPALA", "KEBESARAN?"]} size={44} />
      <Pin x={heads[0].x + 40} y={heads[0].y - 458} f={f} at={502} />
    </Stage>
  );
};

/* ---------------- shot 6: wajah Raden Saleh di antara pengikut ---------------- */
const Shot6: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s6;
  const B: SheetPos = { x: 540, y: 870, rot: -3, s: 0.9 };
  const face = toW(headAt(figs("B").f2), B);
  const card = { x: 600, y: 290 };
  const pinA = { x: face.x + 10, y: face.y - 90 };
  const pinB = { x: card.x + 200, y: card.y + 110 };
  const cam = camAt(f, [
    [S, { x: 600, y: 760, z: 1.35, r: 2 }],
    [S + 12, { x: 560, y: 760, z: 1.0, r: 0 }, Easing.out(Easing.cubic)],
    [596, { x: 660, y: 800, z: 1.25, r: 0 }],
    [612, { x: 580, y: 730, z: 1.0, r: 0 }],
    [CUT.s7, { x: 580, y: 740, z: 1.04, r: 0 }],
  ]);
  return (
    <Stage
      f={f}
      cam={cam}
      blur={whip(f, S - 8, 16, "z", 28)}
      hud={
        <>
          <Caption f={f} from={S} to={592} y={1360} lines={[w("Dan di antara", [533, 539, 544]), w("pengikut Diponegoro...", [556, 567])]} seed={16} />
          <Caption f={f} from={593} to={CUT.s7} y={1360} lines={[w("ada wajah", [594, 602]), w("*Raden Saleh sendiri.", [615, 626, 637])]} seed={17} />
        </>
      }
    >
      <Desk seed={16} />
      <Cork x={-300} y={160} w={1700} h={1700} />
      <SketchSheet v="B" pos={B} seed={5} />
      <Pin x={B.x - 360} y={B.y - 280} />
      <Pin x={B.x + 360} y={B.y - 300} />
      <Circle cx={face.x} cy={face.y} rx={62} ry={66} p={draw(f, 600, 612)} seed={21} width={10} />
      <IndexCard x={card.x} y={card.y} w={640} h={250} rot={3} title="SAKSI = PELUKIS?">
        <Typed f={f} x={50} y={160} lines={["RADEN SALEH"]} size={60} bold start={615} cps={0.9} caret={false} seed={4} />
        <Typed f={f} x={50} y={220} lines={["(pelukisnya sendiri)"]} size={34} start={632} cps={1.4} caret={false} seed={6} />
      </IndexCard>
      <RedString a={pinA} b={pinB} p={draw(f, 604, 624, Easing.inOut(Easing.cubic))} sag={30} />
      <Pin x={pinA.x} y={pinA.y} f={f} at={604} />
      <Pin x={pinB.x} y={pinB.y} f={f} at={622} />
    </Stage>
  );
};

/* ---------------- shot 7: twist, hadiah untuk Raja ---------------- */
const Shot7: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s7;
  const B: SheetPos = { x: 540, y: 870, rot: -2, s: 0.9 };
  const card = { x: 540, y: 320 };
  const lines = ["DIPERSEMBAHKAN", "KEPADA:", "RAJA WILLEM III"];
  const o = { x: 50, y: 140, size: 50, lineH: 1.3 };
  const kb = typedBox(o, 2, 0, 15);
  const sh = shake(f, 753, 10, 12);
  const cam = camAt(f, [
    [S, { x: 540, y: 820, z: 1.3, r: -2 }],
    [S + 12, { x: 540, y: 740, z: 1.0, r: 0 }, Easing.out(Easing.cubic)],
    [CUT.s8, { x: 540, y: 760, z: 1.06, r: -1 }],
  ]);
  return (
    <Stage
      f={f}
      cam={{ ...cam, x: cam.x + sh.x, y: cam.y + sh.y }}
      blur={whip(f, S - 8, 16, "z", 28)}
      lamp={1.25}
      hud={
        <>
          <Caption f={f} from={S} to={716} y={1370} lines={[w("Lalu lukisan", [664, 673]), w("perlawanan itu...", [685, 702])]} seed={18} />
          <Caption f={f} from={717} to={CUT.s8} y={1370} lines={[w("ia hadiahkan ke", [721, 725, 744]), w("*Raja Belanda.", [746, 753])]} seed={19} tone="black" />
          <g opacity={clamp01((f - 700) / 8)}>
            <rect x={110} y={1470} width={860} height={40} fill="#FBF8F1" opacity={0.92} />
            <text x={540} y={1498} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={21} fill={D.ink}>
              Sumber: en.wikipedia.org · goodnewsfromindonesia.id
            </text>
          </g>
        </>
      }
    >
      <Desk seed={17} />
      <SketchSheet v="B" pos={B} seed={5} />
      <Tape x={B.x - 380} y={B.y - 300} rot={-30} />
      <Tape x={B.x + 380} y={B.y - 310} rot={28} />
      <IndexCard x={card.x} y={card.y} w={760} h={300} rot={-1} title="CATATAN: 1857">
        <Typed f={f} x={o.x} y={o.y} lines={lines} size={50} lineH={1.3} bold start={700} cps={1.1} caret={false} seed={9} />
        <Highlight x={kb.x} y={kb.y} w={kb.w} h={kb.h} p={draw(f, 746, 756)} />
      </IndexCard>
      <Stamp f={f} at={753} x={560} y={880} text="HADIAH" sub="UNTUK RAJA BELANDA" rot={-9} size={96} />
    </Stage>
  );
};

/* ---------------- shot 8: penutup ---------------- */
const Shot8: React.FC<{ f: number }> = ({ f }) => {
  const S = CUT.s8;
  const cam = camAt(f, [
    [S, { x: 540, y: 820, z: 1.2, r: 2 }],
    [S + 12, { x: 540, y: 860, z: 0.95, r: 0 }, Easing.out(Easing.cubic)],
    [DIPO_FRAMES, { x: 540, y: 880, z: 0.98, r: 0 }],
  ]);
  return (
    <Stage
      f={f}
      cam={cam}
      blur={whip(f, S - 8, 16, "z", 26)}
      dark={0.25 * clamp01((f - S - 10) / 10)}
      hud={<CtaSheet f={f} at={S + 2} ask="Mau bikin video kayak gini dari ketikan?" act="Komen MAU, link aku kirim ke DM" small="Dibuat dari 1 cerita yang diketik · TypeMotion" y={1060} />}
    >
      <Desk seed={18} />
      <Folder x={540} y={560} w={860} h={560} rot={-3} label="BERKAS 1830" sub="DUA LUKISAN" />
      <Stamp f={f} at={S + 1} x={560} y={520} text="KASUS DITUTUP" rot={-8} size={80} />
      <Mug x={1080} y={300} f={f} />
    </Stage>
  );
};

const SHOTS: [number, number, React.FC<{ f: number }>][] = [
  [0, CUT.s2, Shot1],
  [CUT.s2, CUT.s3, Shot2],
  [CUT.s3, CUT.s4, Shot3],
  [CUT.s4, CUT.s5, Shot4],
  [CUT.s5, CUT.s6, Shot5],
  [CUT.s6, CUT.s7, Shot6],
  [CUT.s7, CUT.s8, Shot7],
  [CUT.s8, DIPO_FRAMES, Shot8],
];

export const DiponegoroCerita: React.FC = () => {
  const f = useCurrentFrame();
  const cur = SHOTS.find(([a, b]) => f >= a && f < b) ?? SHOTS[SHOTS.length - 1];
  const C = cur[2];
  return (
    <AbsoluteFill style={{ background: D.desk0 }}>
      <C f={f} />
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Brand f={f} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- sampul 1080x1350 ---------------- */
export const DiponegoroSampul: React.FC = () => {
  const f = 400;
  const cam: Cam = { x: 540, y: 960, z: 0.92, r: 0 };
  const A: SheetPos = { x: 400, y: 760, rot: -6, s: 0.78 };
  const B: SheetPos = { x: 640, y: 1170, rot: 4, s: 0.82 };
  const hB = toW(headAt(figs("B").dipo), B);
  return (
    <AbsoluteFill style={{ background: D.desk0 }}>
      <div style={{ position: "absolute", left: 0, top: -285, width: 1080, height: 1920 }}>
        <Stage f={f} cam={cam} still>
          <Desk seed={11} />
          <SketchSheet v="A" pos={A} seed={3} />
          <SketchSheet v="B" pos={B} seed={5} />
          <Circle cx={hB.x} cy={hB.y} rx={58} ry={58} p={1} seed={6} width={9} />
          <Sticky f={f} at={0} x={hB.x + 210} y={hB.y - 200} w={250} rot={7} lines={["TEGAS!"]} size={60} color={D.stickyPink} />
          <Stamp f={f} at={-20} x={330} y={1040} text="2 VERSI" rot={-10} size={84} />
        </Stage>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center" }}>
        <div style={{ display: "inline-block", background: "#FBF8F1", padding: "10px 30px", transform: "rotate(-1.5deg)", fontFamily: TYPE, fontWeight: 700, fontSize: 70, color: D.ink, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
          Kasus Lukisan
        </div>
        <br />
        <div style={{ display: "inline-block", marginTop: 14, background: D.hl, padding: "10px 30px", transform: "rotate(1deg)", fontFamily: TYPE, fontWeight: 700, fontSize: 70, color: D.ink, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
          Diponegoro
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, textAlign: "center" }}>
        <span style={{ background: D.manila, padding: "10px 26px", fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: D.ink, boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }}>
          Explainer Dokumen · TypeMotion
        </span>
      </div>
      <span style={{ display: "none", fontFamily: HAND }} />
    </AbsoluteFill>
  );
};
