/** Demo 4 detik bidang koordinat: kisi tergeser oleh matriks geser, grafik sinus ikut, lingkaran berubah jadi persegi. */
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { Backdrop, Brand, MathStage, Scene } from "../kit/stage";
import { Plane, planeMap, lerpM } from "../kit/plane";
import { Stroke, Shape } from "../kit/draw";
import { circlePts, fnPts, lerpPts, polygonPts, resample } from "../kit/geom";
import { Eq, sym, t, v } from "../kit/eq";

export const KISI_FRAMES = 120;

export const DemoKisi: React.FC = () => {
  const f = useCurrentFrame();
  const m = ramp(f, 30, 90, Easing.inOut(Easing.cubic));
  const map = planeMap({ x: 540, y: 980 }, 80, lerpM([1, 0, 0, 1], [1, 0.8, 0, 1], m));
  const morph = ramp(f, 40, 100, Easing.inOut(Easing.cubic));
  const shape = lerpPts(resample(circlePts(0, 0, 2.2, 120), 120, true), resample(polygonPts(0, 0, 3, 4, 120, 45), 120, true), morph).map((q) => map(q.x, q.y));
  return (
    <MathStage f={f}>
      <Scene f={f} from={0} to={KISI_FRAMES} first last>
        <Backdrop f={f} />
        <Plane map={map} n={6} p={ramp(f, -20, 20)} />
        <Stroke pts={fnPts((x) => 1.5 * Math.sin(x), -6, 6, 200, map)} p={ramp(f, 0, 50)} color="saffron" width={5} pen glow />
        <Shape pts={shape} fill="violet" fillOp={0.2} stroke="violet" width={4} />
        <Eq toks={[v("y", "y"), sym("eq", "="), t("k", "1,5", undefined, { sp: 0.12 }), t("s", "sin", undefined, { sp: 0.08 }), v("x", "x")]} y={560} size={110} />
      </Scene>
      <Brand />
    </MathStage>
  );
};
