/** Pilot 4 detik (penguncian tampilan): garis bilangan menyelam ke 1, titik 0,9 / 0,99 / 0,999 melompat, "≈" menjadi "=". */
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { MathStage, Brand, Scene, Backdrop } from "../kit/stage";
import { Approach } from "../kit/plane";
import { Eq, EqMorph, Tok, t, sym } from "../kit/eq";
import { Caption, words } from "../kit/text";
import { fmtID } from "../kit/geom";

export const PILOT_FRAMES = 120;

/** 0,9 / 0,99 / ... / 0,999999999 */
export const NINES = Array.from({ length: 9 }, (_, i) => 1 - Math.pow(10, -(i + 1)));
export const nineLabel = (v: number, i: number) => fmtID(v, i + 1);
export const gapText = (_g: number, i: number) => `celah ${fmtID(Math.pow(10, -(i + 1)), i + 1)}`;

const EQ_A: Tok[] = [t("a", "0,999…", "saffron"), sym("eq", "≈"), t("one", "1", "violet")];
const EQ_B: Tok[] = [t("a", "0,999…", "saffron"), sym("eq", "="), t("one", "1", "violet")];

export const MatematikaPilot: React.FC = () => {
  const f = useCurrentFrame();
  const z = 0.35 + 2.6 * ramp(f, 0, 110, Easing.inOut(Easing.quad));
  const m = ramp(f, 62, 86, Easing.inOut(Easing.cubic));
  return (
    <MathStage f={f}>
      <Scene f={f} from={0} to={PILOT_FRAMES} first last push={0.04}>
        <Backdrop f={f} />
        <Approach f={f} z={z} target={1} seq={NINES} label={nineLabel} gapLabel={gapText} y={1010} />
        {f < 62 ? <Eq toks={EQ_A} y={680} size={170} glowKeys={["a"]} /> : <EqMorph a={EQ_A} b={EQ_B} t={m} yA={680} sizeA={170} glowKeys={["eq"]} />}
        <Caption f={f} from={-6} to={64} lines={[words("Nol koma sembilan", [0, 10, 18]), words("*tanpa* *ujung…*", [30, 40])]} />
        <Caption f={f} from={64} to={130} lines={[words("…sama *persis* dengan 1.", [66, 74, 84, 92, 100], "violet")]} />
      </Scene>
      <Brand />
    </MathStage>
  );
};
