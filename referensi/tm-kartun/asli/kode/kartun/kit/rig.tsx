import React, { createContext, useContext, useId } from "react";
import { C, LINE_W, SHADE_DIR } from "./palette";

/**
 * Inti rig 2D.
 * - `Bone` = satu sendi: geser lalu putar. Menyimpan total putaran supaya bayangan
 *   tiap bentuk selalu jatuh ke arah dunia yang sama (kanan bawah), walau lengan berputar.
 * - `Shaded` = bentuk warna rata + satu lapis bayangan + rim tipis + garis tepi.
 *
 * Konvensi sudut (derajat): 0 = lurus ke bawah, positif = ke depan (arah hadap tokoh).
 * Di SVG, "ke depan" = rotasi negatif; konversi dilakukan di dalam rig, bukan di cerita.
 */

type Frame = { rot: number; flip: 1 | -1 };
const FrameCtx = createContext<Frame>({ rot: 0, flip: 1 });

export const useBoneFrame = () => useContext(FrameCtx);

/** Akar rig: set arah hadap (flip) untuk perhitungan bayangan. */
export const RigRoot: React.FC<{ flip: 1 | -1; children: React.ReactNode }> = ({ flip, children }) => (
  <FrameCtx.Provider value={{ rot: 0, flip }}>{children}</FrameCtx.Provider>
);

/** Sendi: translate(x,y) lalu rotate(svgRot). */
export const Bone: React.FC<{ x?: number; y?: number; rot?: number; children: React.ReactNode }> = ({ x = 0, y = 0, rot = 0, children }) => {
  const f = useContext(FrameCtx);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <FrameCtx.Provider value={{ rot: f.rot + rot, flip: f.flip }}>{children}</FrameCtx.Provider>
    </g>
  );
};

/** Vektor arah bayangan dunia, diterjemahkan ke ruang lokal bone sekarang. */
const localShadeDir = (f: Frame): [number, number] => {
  const wx = SHADE_DIR[0] * f.flip;
  const wy = SHADE_DIR[1];
  const a = (-f.rot * Math.PI) / 180;
  return [wx * Math.cos(a) - wy * Math.sin(a), wx * Math.sin(a) + wy * Math.cos(a)];
};

/**
 * Bentuk berbayangan. Lapisan di dalam klip bentuknya sendiri:
 * rim (seluruh) -> bayangan (geser ke arah cahaya `rimW`) -> warna dasar (geser `shadeW`).
 * Hasil: dasar, sabit bayangan di sisi jauh dari cahaya, garis rim tipis di tepi paling luar.
 */
export const Shaded: React.FC<{
  d: string;
  fill: string;
  shade?: string;
  rim?: string;
  shadeW?: number;
  rimW?: number;
  line?: string | null;
  lw?: number;
}> = ({ d, fill, shade, rim, shadeW = 11, rimW = 3.5, line = C.line, lw = LINE_W }) => {
  const f = useContext(FrameCtx);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [dx, dy] = localShadeDir(f);
  return (
    <g>
      <clipPath id={`c${id}`}>
        <path d={d} />
      </clipPath>
      {shade ? (
        <g clipPath={`url(#c${id})`}>
          <path d={d} fill={rim ?? shade} />
          {rim ? <path d={d} fill={shade} transform={`translate(${-dx * rimW} ${-dy * rimW})`} /> : null}
          <path d={d} fill={fill} transform={`translate(${-dx * shadeW} ${-dy * shadeW})`} />
        </g>
      ) : (
        <path d={d} fill={fill} />
      )}
      {line ? <path d={d} fill="none" stroke={line} strokeWidth={lw} strokeLinejoin="round" strokeLinecap="round" /> : null}
    </g>
  );
};

/** Garis biasa (lipatan baju, alis, detail). */
export const Stroke: React.FC<{ d: string; w?: number; color?: string; opacity?: number }> = ({ d, w = LINE_W, color = C.line, opacity = 1 }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />
);

// ---------- matematika ----------

export const rad = (deg: number) => (deg * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;

/** Titik di ujung tulang yang mulai di (x,y), panjang L, sudut "ke depan dari bawah" a (derajat). */
export const along = (x: number, y: number, L: number, a: number): [number, number] => [x + Math.sin(rad(a)) * L, y + Math.cos(rad(a)) * L];

/**
 * IK dua tulang. Dari pangkal (bx,by) ke sasaran (tx,ty) dengan panjang L1, L2.
 * bend = +1 : siku menekuk ke depan (lengan); -1 : lutut menekuk ke belakang (kaki).
 * Hasil: a1 = sudut tulang atas (absolut, konvensi rig), a2 = tekukan relatif.
 */
export const ik2 = (bx: number, by: number, tx: number, ty: number, L1: number, L2: number, bend: 1 | -1 = 1) => {
  const dx = tx - bx;
  const dy = ty - by;
  const d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, Math.hypot(dx, dy)));
  const phi = deg(Math.atan2(dx, dy));
  const alpha = deg(Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
  const inner = deg(Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)));
  const bendAmt = 180 - inner;
  if (bend === 1) return { a1: phi - alpha, a2: bendAmt };
  return { a1: phi + alpha, a2: bendAmt };
};
