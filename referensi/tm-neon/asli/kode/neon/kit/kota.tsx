import React from "react";
import { random } from "remotion";
import { GridFloor, NeonFacade, NeonSign, Reflect, Ripples, Sky, Skyline, WetGround } from "./city";
import { C } from "./palette";

const W = 1080;

export type Fasad = {
  x: number;
  w: number;
  h: number;
  color: string;
  sign?: { text: string; color: string; size: number; box?: string | null; dy?: number; flick?: boolean };
  antenna?: boolean;
};

/** Deretan toko malam bawaan (fiktif). Ganti isinya untuk kota lain; satu baris berulang tiap REPEAT px. */
export const FASAD_BAWAAN: Fasad[] = [
  { x: 0, w: 300, h: 620, color: C.cyan, sign: { text: "KOPI 24 JAM", color: C.amber, size: 44, box: C.amber } },
  { x: 312, w: 260, h: 430, color: C.violet, sign: { text: "APOTEK", color: C.mint, size: 58 }, antenna: true },
  { x: 584, w: 360, h: 760, color: C.pink, sign: { text: "HOTEL MELATI", color: C.pink, size: 48, box: C.pink } },
  { x: 956, w: 240, h: 500, color: C.cyan, sign: { text: "MIE", color: C.yellow, size: 84 } },
  { x: 1208, w: 292, h: 660, color: C.magenta, sign: { text: "SERVIS HP", color: C.cyan, size: 48, box: C.cyan }, antenna: true },
];
const REPEAT = 1512;

const Deret: React.FC<{ frame: number; base: number; slide: number; fasad: Fasad[]; noSign?: boolean }> = ({ frame, base, slide, fasad, noSign }) => (
  <g>
    {[-1, 0, 1, 2].map((rep) =>
      fasad.map((b, i) => {
        const x = b.x + rep * REPEAT - slide;
        if (x > W + 600 || x + b.w < -600) return null;
        const seed = `fa-${i}`;
        return (
          <g key={`${rep}-${i}`}>
            <NeonFacade x={x} base={base} w={b.w} h={b.h} color={b.color} frame={frame} seed={seed} antenna={b.antenna} />
            {b.sign && !noSign ? (
              <NeonSign
                x={x + b.w / 2}
                y={base - b.h + (b.sign.dy ?? 120)}
                text={b.sign.text}
                size={b.sign.size}
                color={b.sign.color}
                box={b.sign.box ?? null}
                frame={frame}
                seed={`${seed}-s-${rep}`}
                flick={b.sign.flick ?? true}
              />
            ) : null}
          </g>
        );
      }),
    )}
  </g>
);

/**
 * Set kota malam lengkap: langit, siluet jauh, deret toko neon, aspal basah dengan pantulan,
 * lantai grid, percikan hujan. Hujan TIDAK termasuk (taruh di depan tokoh di shot).
 *
 * - horizon: titik hilang grid dan batas langit.
 * - base: kaki gedung (sama dengan horizon untuk kamera setinggi mata di tengah jalan; lebih rendah
 *   untuk gedung di seberang jalan).
 * - slide: geser deret toko (kamera mengikuti kendaraan), ground ikut bergeser.
 * - zoom: perbesar deret toko di sekitar kaki gedung (shot sedang/dekat).
 */
export const Kota: React.FC<{
  frame: number;
  id: string;
  horizon: number;
  base?: number;
  slide?: number;
  zoom?: number;
  fasad?: Fasad[];
  dim?: number;
  gridColor?: string;
}> = ({ frame, id, horizon, base, slide = 0, zoom = 1, fasad = FASAD_BAWAAN, dim = 0, gridColor = C.magenta }) => {
  const b = base ?? horizon;
  const z = `translate(${W / 2} ${b}) scale(${zoom}) translate(${-W / 2} ${-b})`;
  return (
    <g>
      <Sky horizon={b} frame={frame} id={id} />
      <Skyline horizon={b} seed={`sk-${id}`} frame={frame} shift={slide * 0.25} maxH={zoom > 1.2 ? 900 : 560} />
      <WetGround horizon={b} id={id} />
      <Reflect axis={b} id={id} opacity={0.68}>
        <g transform={z}>
          <Deret frame={frame} base={b} slide={slide * 0.6} fasad={fasad} />
        </g>
      </Reflect>
      <GridFloor horizon={horizon} id={id} slide={slide} color={gridColor} opacity={b > horizon ? 0.6 : 0.75} />
      <g transform={z}>
        <Deret frame={frame} base={b} slide={slide * 0.6} fasad={fasad} />
      </g>
      <Ripples frame={frame} seed={`rp-${id}`} y0={b + 30} y1={1900} />
      {dim > 0 ? <rect x={-400} y={-400} width={W + 800} height={2800} fill={C.ink} opacity={dim} /> : null}
    </g>
  );
};

/** Bokeh: lingkaran cahaya buram untuk latar shot dekat (kota di luar fokus). */
export const Bokeh: React.FC<{ frame: number; seed?: string; count?: number; y0?: number; y1?: number; drift?: number }> = ({
  frame,
  seed = "bk",
  count = 26,
  y0 = 200,
  y1 = 1500,
  drift = 0.3,
}) => {
  const cols = [C.magenta, C.cyan, C.amber, C.pink, C.violet, C.yellow];
  return (
    <g filter="url(#nb-soft)">
      {Array.from({ length: count }, (_, i) => {
        const r = 30 + random(`${seed}-r-${i}`) * 80;
        const x = ((random(`${seed}-x-${i}`) * 1400 - frame * drift * (0.5 + random(`${seed}-d-${i}`))) % 1400 + 1400) % 1400 - 160;
        const y = y0 + random(`${seed}-y-${i}`) * (y1 - y0);
        const op = 0.25 + 0.35 * random(`${seed}-o-${i}`) * (0.85 + 0.15 * Math.sin(frame * 0.05 + i));
        return <circle key={i} cx={x} cy={y} r={r} fill={cols[i % cols.length]} opacity={op} />;
      })}
    </g>
  );
};
