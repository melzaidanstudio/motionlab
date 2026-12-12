import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Board, EraserBlock } from "./Board";
import { ChalkLayer, Item } from "./chalk";
import { clamp01, lengthOf, pathD, pointAt, Pt } from "./geom";
import { CHALK, H, W } from "./palette";
import { ramp } from "../../../core/ease";

/**
 * Satu adegan = satu "papan". `build(t, frame)` mengembalikan semua item kapur pada frame lokal t.
 * Adegan diakhiri hapusan penghapus selama `wipe` frame (bagian dari `dur`), kecuali adegan terakhir.
 */
export type SceneDef = {
  dur: number;
  wipe?: number;
  build: (t: number, frame: number) => Item[];
  zoom?: number; // dorongan kamera pelan, default 0.03
  focus?: Pt; // titik pusat dorongan kamera
  warm?: (t: number) => number; // cahaya senja 0..1
  cool?: (t: number) => number; // cahaya langit biru 0..1
};

const GHOST = 0.13;
const BAND = 300;

/** Jalur penghapus: zig-zag miring dari kiri atas sampai bawah. */
export const wipePath = (seed: string): Pt[] => {
  const pts: Pt[] = [[-180, 170]];
  for (let k = 0; k <= 6; k++) {
    const y = 210 + k * 245 + (random(seed + k) - 0.5) * 40;
    pts.push(k % 2 === 0 ? [1220, y + 60] : [-140, y + 60]);
  }
  return pts;
};

const eraserAt = (pts: Pt[], u: number): { p: Pt; rot: number } => {
  const p = pointAt(pts, u);
  const q = pointAt(pts, Math.min(1, u + 0.01));
  const goingRight = q[0] >= p[0];
  return { p, rot: 90 + (goingRight ? -12 : 12) };
};

/**
 * Penghapus dipegang tangan guru. Lengan selalu datang dari kanan bawah layar,
 * kepalan tangan menggenggam punggung kayu penghapus (satu tangan, tidak ada tangan dobel).
 */
const EraserInHand: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => {
  const S = 1.5;
  return (
    <g>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${S})`}>
        <EraserBlock x={-100} y={-33} rot={0} />
      </g>
      {/* lengan baju dari kanan bawah */}
      <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
        <path d="M30 20 L 700 760 L 860 600 L 80 -40 Z" fill="#3E5C7A" stroke="#22374D" strokeWidth={5} />
        <path d="M40 30 L 690 770 L 740 720 L 70 0 Z" fill="#000" opacity={0.2} />
        <path d="M30 20 L 80 -40 L 128 6 L 78 70 Z" fill="#33506C" stroke="#22374D" strokeWidth={5} />
        {/* kepalan: punggung tangan + empat ruas jari di atas kayu */}
        <path d="M-40 -46 Q -10 -80 40 -66 Q 96 -48 88 10 Q 80 56 30 60 Q -30 60 -54 20 Q -66 -16 -40 -46 Z" fill="#E7B48D" stroke="#8E5C3D" strokeWidth={5} />
        <path d="M-46 -20 Q -20 -30 0 -18 M -40 8 Q -14 -2 6 10 M -30 34 Q -6 26 14 38" fill="none" stroke="#B57A55" strokeWidth={4} />
        <path d="M-20 -60 Q 30 -74 70 -40" fill="none" stroke="#fff" strokeWidth={5} opacity={0.25} />
      </g>
    </g>
  );
};

/** Debu tebal yang rontok dari penghapus. Dihitung dengan frame global supaya bisa lewat batas adegan. */
const EraserDust: React.FC<{ pts: Pt[]; start: number; dur: number; frame: number; seed: string }> = ({ pts, start, dur, frame, seed }) => {
  const LIFE = 42;
  const N = 90;
  const dots: React.ReactNode[] = [];
  for (let k = 0; k < N; k++) {
    const te = start + (k / N) * dur;
    const age = frame - te;
    if (age < 0 || age > LIFE) continue;
    const r1 = random(`${seed}-${k}-a`);
    const r2 = random(`${seed}-${k}-b`);
    const r3 = random(`${seed}-${k}-c`);
    const [x0, y0] = pointAt(pts, (te - start) / dur);
    const x = x0 + (r1 - 0.5) * 220 + Math.sin(age * 0.1 + r2 * 9) * 8;
    const y = y0 + (r2 - 0.5) * 200 + age * (0.9 + r3 * 1.5) + 0.02 * age * age;
    dots.push(<circle key={k} cx={x} cy={y} r={1.4 + r3 * 3.2} fill={CHALK.white} opacity={(1 - age / LIFE) * (0.3 + 0.45 * r1)} />);
  }
  return <g>{dots}</g>;
};

const SweepMask: React.FC<{ id: string; pts: Pt[]; u: number; invert?: boolean }> = ({ id, pts, u, invert }) => {
  const total = lengthOf(pts);
  return (
    <mask id={id} maskUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={invert ? "black" : "white"} />
      <path
        d={pathD(pts)}
        fill="none"
        stroke={invert ? "white" : "black"}
        strokeWidth={BAND}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={`${total * u} ${total * 2}`}
        filter="url(#kp-ghost)"
      />
    </mask>
  );
};

/** Bekas gosokan penghapus: kabut kapur lebar mengikuti jalur. */
const Smear: React.FC<{ pts: Pt[]; u: number; alpha: number }> = ({ pts, u, alpha }) => {
  const total = lengthOf(pts);
  return (
    <path
      d={pathD(pts)}
      fill="none"
      stroke={CHALK.white}
      strokeWidth={BAND * 0.9}
      strokeLinecap="round"
      strokeDasharray={`${total * u} ${total * 2}`}
      filter="url(#kp-side)"
      opacity={alpha}
    />
  );
};

export const sceneStarts = (scenes: SceneDef[]) => {
  const s: number[] = [];
  let acc = 0;
  for (const sc of scenes) {
    s.push(acc);
    acc += sc.dur;
  }
  return { starts: s, total: acc };
};

/**
 * Papan pelajaran lengkap: kamera pelan, adegan aktif, bekas hapusan adegan sebelumnya,
 * hapusan penghapus di akhir tiap adegan, debu, rak kapur.
 */
export const Lesson: React.FC<{ scenes: SceneDef[]; at?: number }> = ({ scenes, at }) => {
  const live = useCurrentFrame();
  const frame = at ?? live;
  const { starts } = sceneStarts(scenes);
  let idx = 0;
  for (let i = 0; i < scenes.length; i++) if (frame >= starts[i]) idx = i;
  const sc = scenes[idx];
  const t = frame - starts[idx];
  const isLast = idx === scenes.length - 1;
  const wipe = isLast ? 0 : sc.wipe ?? 24;
  const wipeStart = sc.dur - wipe;
  const u = wipe ? clamp01((t - wipeStart) / (wipe - 4)) : 0;
  const pts = wipePath(`w${idx}`);

  // kamera: dorong pelan, kembali ke 1 selama hapusan supaya sambungan antar adegan mulus
  const zAmt = sc.zoom ?? 0.03;
  const z = 1 + zAmt * ramp(t, 0, Math.max(1, wipeStart)) * (1 - (wipe ? ramp(t, wipeStart, sc.dur) : 0));
  const [fx, fy] = sc.focus ?? [540, 900];

  const prev = idx > 0 ? scenes[idx - 1] : null;
  const prevPts = wipePath(`w${idx - 1}`);
  const prevFade = GHOST * (1 - 0.4 * ramp(t, 0, sc.dur));
  const liveFade = wipe ? 1 - ramp(t, sc.dur - 6, sc.dur) : 1;
  const erasing = wipe > 0 && t >= wipeStart;
  const ePos = erasing ? eraserAt(pts, u) : null;

  return (
    <AbsoluteFill style={{ backgroundColor: "#1B2925" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <g transform={`translate(${fx} ${fy}) scale(${z}) translate(${-fx} ${-fy})`}>
          <Board eraserOnLedge={!erasing} warm={sc.warm?.(t) ?? 0} cool={sc.cool?.(t) ?? 0}>
            {erasing ? <SweepMask id={`kp-wm-${idx}`} pts={pts} u={u} /> : null}
            {erasing ? <SweepMask id={`kp-wi-${idx}`} pts={pts} u={u} invert /> : null}
            {/* bekas adegan ini yang sudah terhapus */}
            {erasing ? (
              <g mask={`url(#kp-wi-${idx})`}>
                <g filter="url(#kp-ghost)" opacity={GHOST}>
                  <ChalkLayer items={sc.build(wipeStart, starts[idx] + wipeStart)} t={wipeStart} frame={0} idp={`g${idx}`} ghost />
                </g>
                <Smear pts={pts} u={1} alpha={0.07} />
              </g>
            ) : null}
            <g mask={erasing ? `url(#kp-wm-${idx})` : undefined}>
              {prev ? (
                <g>
                  <g filter="url(#kp-ghost)" opacity={prevFade}>
                    <ChalkLayer
                      items={prev.build(prev.dur - (prev.wipe ?? 24), starts[idx - 1] + prev.dur - (prev.wipe ?? 24))}
                      t={prev.dur - (prev.wipe ?? 24)}
                      frame={0}
                      idp={`p${idx}`}
                      ghost
                    />
                  </g>
                  <Smear pts={prevPts} u={1} alpha={0.07 * (prevFade / GHOST)} />
                </g>
              ) : null}
              <g opacity={liveFade}>
                <ChalkLayer items={sc.build(t, frame)} t={t} frame={frame} idp={`s${idx}`} tip={!erasing} />
              </g>
            </g>
            {prev ? <EraserDust pts={prevPts} start={starts[idx] - (prev.wipe ?? 24)} dur={(prev.wipe ?? 24) - 4} frame={frame} seed={`ed${idx - 1}`} /> : null}
            {erasing ? <EraserDust pts={pts} start={starts[idx] + wipeStart} dur={wipe - 4} frame={frame} seed={`ed${idx}`} /> : null}
          </Board>
          {ePos ? <EraserInHand x={ePos.p[0]} y={ePos.p[1]} rot={ePos.rot} /> : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
