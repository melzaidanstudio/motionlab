/**
 * Cerita uji "Pulau Pala vs Manhattan" (11 dtk, 330 frame) — dibuat hanya dari SKILL.md + kit.
 * Fakta (dua sumber: Wikipedia "Run (island)" & "Treaty of Breda (1667)", HowStuffWorks "Did the Dutch really trade
 * Manhattan for nutmeg?", Scholastic Upfront "A tale of two islands"): Pulau Run di Kepulauan Banda penghasil pala;
 * Perjanjian Breda 1667: Inggris tetap memegang Manhattan (direbut 1664), Belanda memegang Pulau Run.
 * Beat:
 *   A   0-89   HOOK: pria Inggris & Belanda tarik tambang memperebutkan buah pala raksasa.
 *   B  90-179  Peta Kepulauan Banda: pin "Pulau Run" jatuh, dua kapal berputar.
 *   C 180-264  1667, Perjanjian Breda: Manhattan -> bendera Inggris, Run -> bendera Belanda.
 *   D 265-329  Punchline: gedung tinggi tumbuh di Manhattan; Run tetap mungil, pria Belanda bengong.
 */
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C, W } from "../kit/palette";
import { Boil, Stage } from "../kit/ink";
import { Look, Person, toLocal } from "../kit/person";
import { Flag, Nutmeg, Ship, Star } from "../kit/props";
import { Compass, Island, MapLabel, MapSheet, Pin } from "../kit/map";
import { Spot } from "../kit/set";
import { Badge, cap, Caption, NameTag, Sfx, Stamp } from "../kit/text";
import { Burst, popIn, shake, Swipe } from "../kit/camera";
import { pop } from "../kit/util";

export const UJI_FRAMES = 330;

const INGGRIS: Look = { skin: C.skinLight, shirt: C.red, pants: C.dark, hat: "plume", hatColor: C.dark, mustache: C.brown };
const BELANDA: Look = { skin: C.skinLight, shirt: C.dark, pants: C.dark, hat: "brim", ruff: true };
const FLAG_EN = { cross: C.red };
const FLAG_NL = { stripes: [C.red, C.white, C.blue] };
const r = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

// A: tarik tambang
const A: React.FC<{ f: number }> = ({ f }) => {
  const tug = Math.sin(f * 0.28) * 40;
  const nut = { x: 540 + tug, y: 1180 };
  const en = { x: 220 + tug * 0.6, y: 1440 };
  const nl = { x: 860 + tug * 0.6, y: 1440 };
  const s = 1.45;
  const leanEn = -12 - tug * 0.1;
  const leanNl = 12 - tug * 0.1;
  const hEn = { x: nut.x - 230, y: 1190 };
  const hNl = { x: nut.x + 230, y: 1190 };
  return (
    <g transform={shake(f, 0, 10, 8)}>
      <Boil f={f}>
        <Spot color={C.teal} x={540} y={1180} r={360} ring={C.yellow} />
        <path d={`M${hEn.x},${hEn.y} Q${(hEn.x + nut.x) / 2},${1215} ${nut.x - 90},${nut.y}`} fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
        <path d={`M${hEn.x},${hEn.y} Q${(hEn.x + nut.x) / 2},${1215} ${nut.x - 90},${nut.y}`} fill="none" stroke={C.khaki} strokeWidth={8} strokeLinecap="round" />
        <path d={`M${nut.x + 90},${nut.y} Q${(hNl.x + nut.x) / 2},${1215} ${hNl.x},${hNl.y}`} fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
        <path d={`M${nut.x + 90},${nut.y} Q${(hNl.x + nut.x) / 2},${1215} ${hNl.x},${hNl.y}`} fill="none" stroke={C.khaki} strokeWidth={8} strokeLinecap="round" />
        <Nutmeg x={nut.x} y={nut.y} s={2.3} r={tug * 0.2} />
        <Person look={INGGRIS} x={en.x} y={en.y} s={s} pose={{ lean: leanEn, expr: "focus", look: 0.9, hL: toLocal({ x: hEn.x - 30, y: hEn.y + 6 }, en, s, false, leanEn), hR: toLocal(hEn, en, s, false, leanEn), fL: { x: -40, y: 0 }, fR: { x: 30, y: 0 } }} />
        <Person look={BELANDA} x={nl.x} y={nl.y} s={s} pose={{ lean: leanNl, expr: "worry", look: -0.9, hL: toLocal(hNl, nl, s, false, leanNl), hR: toLocal({ x: hNl.x + 30, y: hNl.y + 6 }, nl, s, false, leanNl), fL: { x: -30, y: 0 }, fR: { x: 40, y: 0 } }} />
      </Boil>
      <Sfx f={f} from={0} to={40} x={300} y={820} text="TARIK!" size={96} />
      <Sfx f={f} from={40} to={86} x={800} y={820} text="TARIK!!" size={96} r={8} color={C.white} />
      <NameTag f={f} from={6} x={230} y={1500} text="Inggris" />
      <NameTag f={f} from={10} x={860} y={1500} text="Belanda" />
      <Caption f={f} from={-6} to={89} y={470} lines={cap("Buah sekecil ini bikin|dua negara *rebutan*", [0, 8, 14, 20, 30, 40, 48])} />
    </g>
  );
};

// B: peta Banda
const B: React.FC<{ f: number }> = ({ f }) => {
  const a = (f - 90) * 0.04;
  return (
    <g transform={popIn(f, 90)}>
      <Boil f={f}>
        <MapSheet f={f} x={40} y={640} w={1000} h={780}>
          <Island x={330} y={1000} rx={60} ry={34} seed={3} trees={1} />
          <Island x={640} y={960} rx={90} ry={60} seed={5} trees={2} />
          <Island x={720} y={1150} rx={210} ry={60} seed={8} trees={3} />
          <MapLabel x={540} y={760} text="Laut Banda" size={42} />
          <Compass x={940} y={740} s={0.8} f={f} />
          <Ship x={560 + Math.cos(a) * 330} y={1060 + Math.sin(a) * 230} s={0.45} rock={Math.sin(f * 0.2) * 5} flag={FLAG_EN} wave={f * 0.3} />
          <g transform={`translate(${560 - Math.cos(a) * 330} ${1060 - Math.sin(a) * 230}) scale(-1 1)`}>
            <Ship s={0.45} rock={Math.sin(f * 0.2 + 1) * 5} flag={FLAG_NL} wave={f * 0.3} />
          </g>
        </MapSheet>
        <Pin f={f} from={100} x={330} y={990} label="Pulau Run" side="b" />
      </Boil>
      <Burst f={f} from={108} x={330} y={960} r={130} color={C.red} />
      <Caption f={f} from={90} to={179} y={470} lines={cap("*Pulau Run*, Banda:|penghasil pala", [92, 100, 112, 122, 130])} />
    </g>
  );
};

// C: Perjanjian Breda 1667
const Cc: React.FC<{ f: number }> = ({ f }) => {
  const fl = pop(f, 222, 10);
  const fl2 = pop(f, 236, 10);
  return (
    <g transform={popIn(f, 180)}>
      <Boil f={f}>
        <MapSheet f={f} x={40} y={640} w={1000} h={780}>
          <Island x={280} y={1080} rx={70} ry={260} seed={11} />
          <Island x={800} y={1150} rx={70} ry={42} seed={3} trees={1} />
          <path d="M380,1000 Q540,880 720,1080" fill="none" stroke={C.inkSoft} strokeWidth={5} strokeDasharray="14 10" />
        </MapSheet>
        {fl > 0.01 ? <Flag x={280} y={1080} s={fl} pole={260} wave={f * 0.25} cross={FLAG_EN.cross} /> : null}
        {fl2 > 0.01 ? <Flag x={800} y={1140} s={fl2} pole={220} wave={f * 0.25} stripes={FLAG_NL.stripes} /> : null}
      </Boil>
      <NameTag f={f} from={196} x={280} y={1380} text="Manhattan" />
      <NameTag f={f} from={200} x={800} y={1250} text="Pulau Run" />
      <Stamp f={f} from={184} x={540} y={760} text="1667" size={84} r={-8} />
      <Caption f={f} from={180} to={264} y={470} size={66} lines={cap("1667: Inggris pegang *Manhattan*,|Belanda pegang *Pulau Run*", [182, 190, 198, 222, 236, 244, 250])} />
      <Swipe f={f} a={174} len={12} color={C.yellow} />
    </g>
  );
};

// D: punchline
const D: React.FC<{ f: number }> = ({ f }) => {
  const grow = r(f, 272, 300);
  const nl = { x: 830, y: 1322 };
  return (
    <g transform={popIn(f, 265)}>
      <Boil f={f}>
        <rect x={0} y={0} width={W} height={1920} fill="#BFE3EF" />
        <rect x={0} y={1300} width={W} height={620} fill={C.sea} stroke={C.ink} strokeWidth={6} />
        <Island x={300} y={1310} rx={250} ry={40} seed={11} fill={C.land} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const h = (180 + ((i * 97) % 220)) * Math.min(1, Math.max(0, grow * 1.4 - i * 0.08));
          return (
            <g key={i}>
              <rect x={110 + i * 64} y={1300 - h} width={56} height={h} fill={i % 2 ? C.blue : C.grey} stroke={C.ink} strokeWidth={5} />
              {h > 60 ? Array.from({ length: Math.floor(h / 50) }, (_, k) => <rect key={k} x={122 + i * 64} y={1300 - h + 16 + k * 50} width={32} height={18} fill={C.lamp} stroke={C.ink} strokeWidth={2} />) : null}
            </g>
          );
        })}
        <Island x={820} y={1322} rx={110} ry={30} seed={3} />
        <Person look={BELANDA} x={nl.x} y={nl.y} s={0.8} pose={{ expr: f > 300 ? "shock" : "neutral", look: -1, hR: { x: 70, y: -230 }, tilt: f > 300 ? -8 : 0 }} />
        <Star x={300} y={940} tw={0.5 + 0.5 * Math.sin(f * 0.4)} />
      </Boil>
      <Sfx f={f} from={276} to={300} x={330} y={860} text="WUSS!" size={86} />
      <Burst f={f} from={300} x={820} y={1180} r={110} />
      <Sfx f={f} from={302} to={330} x={830} y={1040} text="?!" size={96} color={C.red} r={8} />
      <Caption f={f} from={265} to={330} y={470} lines={cap("Manhattan kini bagian|dari *New York*.|Run? *Tetap mungil.*", [266, 275, 284, 290, 296, 304, 312, 318])} />
    </g>
  );
};

export const UjiScene: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {f < 90 ? <A f={f} /> : f < 180 ? <B f={f} /> : f < 265 ? <Cc f={f} /> : <D f={f} />}
    <Badge />
  </g>
);

export const UjiPala: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage bg={C.paper}>
      <UjiScene f={f} />
    </Stage>
  );
};
