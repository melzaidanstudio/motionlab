/**
 * Cerita uji (11 detik, tanpa suara): bukti Pythagoras dengan menyusun ulang empat segitiga.
 * Dibuat hanya dari kit/ + SKILL.md, sebagai bukti skill bisa dipakai untuk topik lain.
 *
 * Persegi besar sisi a+b. Susunan 1: empat segitiga di sudut, sisa = persegi miring c².
 * Susunan 2: segitiga digeser (translasi murni, bentuk tidak berubah), sisa = a² + b².
 */
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { Backdrop, Brand, Flash, MathStage, Scene } from "../kit/stage";
import { Eq, EqBox, EqMorph, sup, sym, Tok, v } from "../kit/eq";
import { Caption, blip, words } from "../kit/text";
import { Label, Shape, Stroke } from "../kit/draw";
import { lerpPts, P } from "../kit/geom";
import { C } from "../kit/palette";

export const UJI_FRAMES = 330;

const X0 = 240;
const Y0 = 620;
const S = 600;
const A = 230;
const B = S - A;
const p = (x: number, y: number): P => ({ x: X0 + x, y: Y0 + y });

/** Susunan 1 (persegi miring c² di tengah). Urutan titik: siku, ujung kaki datar, ujung kaki tegak. */
const ARR1: P[][] = [
  [p(0, 0), p(A, 0), p(0, B)],
  [p(S, 0), p(A, 0), p(S, A)],
  [p(S, S), p(B, S), p(S, B)],
  [p(0, S), p(B, S), p(0, B)],
];
/** Susunan 2: segitiga yang sama, hanya digeser. Sisa = a² (kiri atas) + b² (kanan bawah). */
const ARR2: P[][] = [
  [p(0, A), p(A, A), p(0, S)],
  [p(S, 0), p(A, 0), p(S, A)],
  [p(A, S), p(0, S), p(A, A)],
  [p(A, A), p(S, A), p(A, 0)],
];
/** dari mana segitiga datang di frame 0 (meluncur masuk) */
const FLY: P[] = [
  { x: -420, y: -260 },
  { x: 420, y: -260 },
  { x: 420, y: 180 },
  { x: -420, y: 180 },
];

const Q: Tok[] = [v("a", "a"), sup("a2", "2"), sym("p", "+"), v("b", "b"), sup("b2", "2"), sym("eq", "="), v("c", "c"), sup("c2", "2"), { k: "q", s: "?", c: "rose", sp: 0.1 }];
const R: Tok[] = [v("a", "a", "saffron"), sup("a2", "2", "saffron"), sym("p", "+"), v("b", "b", "rose"), sup("b2", "2", "rose"), sym("eq", "="), v("c", "c", "violet"), sup("c2", "2", "violet")];

export const UjiPythagoras: React.FC = () => {
  const f = useCurrentFrame();
  const fly = 1 - ramp(f, -6, 26, Easing.out(Easing.cubic));
  const slide = ramp(f, 118, 168, Easing.inOut(Easing.cubic));
  const tris = ARR1.map((tri, i) => {
    const moved = lerpPts(tri, ARR2[i], slide);
    return moved.map((q) => ({ x: q.x + FLY[i].x * fly, y: q.y + FLY[i].y * fly }));
  });
  const hole = [p(A, 0), p(S, A), p(B, S), p(0, B)];
  const holeIn = ramp(f, 30, 56);
  const holeOut = ramp(f, 112, 128);
  const sqIn = ramp(f, 160, 186);
  const final = ramp(f, 236, 256, Easing.inOut(Easing.cubic));
  return (
    <MathStage f={f}>
      <Scene f={f} from={0} to={UJI_FRAMES} first last push={0.04}>
        <Backdrop f={f} />
        {/* bingkai persegi besar sisi a + b */}
        <Stroke pts={[p(0, 0), p(S, 0), p(S, S), p(0, S)]} closed p={1} color="dim" width={3} />
        {/* sisa susunan 1: c² miring */}
        <Shape pts={hole} fill="violet" fillOp={0.3 * holeIn * (1 - holeOut)} />
        <Stroke pts={hole} closed p={holeIn} color="violet" width={4} pen glow opacity={1 - holeOut} />
        <Label x={X0 + S / 2} y={Y0 + S / 2 + 30} text="c²" size={96} italic color="violet" op={holeIn * (1 - holeOut)} />
        {/* sisa susunan 2: a² dan b² */}
        <Shape pts={[p(0, 0), p(A, 0), p(A, A), p(0, A)]} fill="saffron" fillOp={0.35 * sqIn} stroke="saffron" p={sqIn} />
        <Shape pts={[p(A, A), p(S, A), p(S, S), p(A, S)]} fill="rose" fillOp={0.3 * sqIn} stroke="rose" p={sqIn} />
        <Label x={X0 + A / 2} y={Y0 + A / 2 + 26} text="a²" size={76} italic color="saffron" op={sqIn} />
        <Label x={X0 + A + B / 2} y={Y0 + A + B / 2 + 30} text="b²" size={96} italic color="rose" op={sqIn} />
        {/* empat segitiga yang sama */}
        {tris.map((tri, i) => (
          <Shape key={i} pts={tri} fill="chalk" fillOp={0.16} stroke="chalk" width={3} />
        ))}
        {/* nama sisi di tepi atas dan kiri */}
        <Label x={X0 + A / 2} y={Y0 - 22} text="a" size={52} italic color="saffron" op={1 - fly} />
        <Label x={X0 + A + B / 2} y={Y0 - 22} text="b" size={52} italic color="rose" op={1 - fly} />
        <Label x={X0 - 34} y={Y0 + 18 + (S - A / 2) * (1 - slide) + (A / 2) * slide} text="a" size={52} italic color="saffron" op={1 - fly} />
        <Label x={X0 - 34} y={Y0 + 18 + (B / 2) * (1 - slide) + (A + B / 2) * slide} text="b" size={52} italic color="rose" op={1 - fly} />
        {/* persamaan atas */}
        {f < 236 ? <Eq toks={Q} y={480} size={110} glowKeys={["q"]} /> : <EqMorph a={Q} b={R} t={final} yA={480} sizeA={110} sizeB={124} />}
        <EqBox toks={R} keys={["a", "a2", "p", "b", "b2", "eq", "c", "c2"]} y={480} size={124} p={ramp(f, 262, 290)} color="violet" pad={0.2} />
        <Caption f={f} from={-6} to={116} y={1330} lines={[words("Empat segitiga sama,", [0, 10, 22]), words("sisanya *c²*", [44, 54], "violet")]} />
        <Caption f={f} from={116} to={238} y={1330} lines={[words("Geser segitiganya:", [120, 132]), words("sisanya *a²* + *b²*", [166, 176, 182, 188])]} />
        <Caption f={f} from={230} to={336} y={1330} lines={[words("Luas sisanya sama.", [236, 246, 256]), words("Jadi *a²* *+* *b²* *=* *c².*", [270, 280, 286, 292, 298, 304], "violet")]} />
      </Scene>
      <Flash op={0.1 * blip(f, 262, 8)} color={C.violet} />
      <Brand />
    </MathStage>
  );
};
