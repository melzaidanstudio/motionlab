import React from "react";
import { random } from "remotion";
import { blob, capsule, ell, poly, rect, rr } from "./geom";
import { Ink, Line, T } from "./halftone";
import { LETTER_FONT, P, SFX_FONT } from "./palette";

/**
 * Benda-benda. Benda yang dipegang punya titik genggam di (0,0) dan memanjang ke +x,
 * jadi bisa ditaruh di tangan dengan <g transform="translate(0 24) rotate(..)">.
 */

const metal = [T.flat(P.blue, 0.22, 9), T.shade(0.42, 9)];
const wood = [T.flat(P.red, 0.3, 10), T.shade(0.3, 10)];
const rice = [{ c: P.red, s: 10, r0: 0.15, r1: 0.38 }];

/** Sendok: genggam di 0,0, mangkuk sendok di +x. */
export const Spoon: React.FC<{ full?: boolean }> = ({ full }) => (
  <g>
    <Ink d={capsule([-34, 0], [70, 0], 14, 10)} fill={P.white} tones={metal} sw={4} />
    <Ink d={ell(96, 0, 30, 19)} fill={P.white} tones={metal} sw={4} />
    {full ? <Ink d={blob([[76, -4], [90, -16], [108, -15], [120, -4], [104, 6], [84, 6]])} fill={P.yellow} tones={rice} sw={3} /> : null}
  </g>
);

/** Sutil (spatula wajan): genggam di 0,0, bilah di +x. */
export const Spatula: React.FC = () => (
  <g>
    <Ink d={capsule([-40, 0], [70, 0], 18, 16)} fill={P.red} tones={wood} sw={4} />
    <Ink d={capsule([70, 0], [110, 0], 8)} fill={P.white} tones={metal} sw={4} />
    <Ink d={poly([[104, -30], [168, -38], [172, 36], [104, 28]])} fill={P.white} tones={metal} sw={5} />
  </g>
);

/** Nasi goreng di atas wajan / piring: gundukan + telur. */
export const NasiGoreng: React.FC<{ x: number; y: number; w: number; egg?: number; eggShape?: "round" | "bad" }> = ({ x, y, w, egg = 1, eggShape = "round" }) => {
  const h = w * 0.42;
  const mound = blob([
    [x - w / 2, y], [x - w * 0.36, y - h * 0.62], [x - w * 0.1, y - h * 0.95], [x + w * 0.18, y - h], [x + w * 0.4, y - h * 0.62], [x + w / 2, y],
  ]);
  const ex = x + w * 0.04, ey = y - h * 0.82;
  const eggD =
    eggShape === "round"
      ? blob([[ex - 52, ey], [ex - 34, ey - 26], [ex + 8, ey - 32], [ex + 50, ey - 18], [ex + 56, ey + 8], [ex + 18, ey + 22], [ex - 30, ey + 18]])
      : blob([[ex - 64, ey + 6], [ex - 40, ey - 30], [ex - 6, ey - 12], [ex + 30, ey - 34], [ex + 60, ey + 2], [ex + 24, ey + 24], [ex - 22, ey + 10], [ex - 50, ey + 26]]);
  return (
    <g>
      <Ink d={mound} fill={P.yellow} tones={rice} sw={5} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Line key={i} d={`M ${x - w * 0.36 + i * w * 0.11} ${y - h * (0.25 + random(`ng${i}`) * 0.4)} l 8 -4`} sw={3} />
      ))}
      {egg > 0 ? (
        <g opacity={egg}>
          <Ink d={eggD} fill={P.white} tones={[T.shade(0.2, 9)]} sw={5} />
          <Ink d={ell(ex + 2, ey - 4, 19, 15)} fill={P.yellow} tones={[{ c: P.red, s: 8, r0: 0.1, r1: 0.4 }]} sw={4} />
        </g>
      ) : null}
    </g>
  );
};

/** Piring berisi nasi goreng (dilihat dari samping atas). Alas piring di y. */
export const Plate: React.FC<{ x: number; y: number; w?: number; eaten?: number; eggShape?: "round" | "bad" }> = ({ x, y, w = 260, eaten = 0, eggShape }) => (
  <g>
    <Ink d={ell(x, y, w / 2, w * 0.15)} fill={P.white} tones={[T.flat(P.blue, 0.18, 10), T.shade(0.28, 10)]} sw={6} />
    <Line d={`M ${x - w * 0.36} ${y + 2} Q ${x} ${y + w * 0.11} ${x + w * 0.36} ${y + 2}`} sw={3} />
    {eaten < 1 ? <NasiGoreng x={x} y={y + 6} w={w * 0.66 * (1 - eaten * 0.55)} egg={eaten > 0.5 ? 0 : 1} eggShape={eggShape} /> : null}
  </g>
);

/** Wajan: genggam gagang di 0,0, wajan di +x. `toss` 0..1 = nasi melambung. */
export const Wok: React.FC<{ toss?: number; frame?: number }> = ({ toss = 0, frame = 0 }) => {
  const bowl = `M 80 -10 Q 210 150 340 -10 Z`;
  const q = Math.floor(frame / 2);
  return (
    <g>
      <Ink d={capsule([-46, 0], [92, -6], 20, 16)} fill={P.red} tones={wood} sw={5} />
      {/* nasi yang melambung */}
      {toss > 0.02
        ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
            const px = 150 + random(`tx${i}`) * 140;
            const py = -20 - toss * (60 + random(`ty${i}`) * 120) + (random(`tj${i}-${q}`) - 0.5) * 8;
            const r = 7 + random(`tr${i}`) * 7;
            return <Ink key={i} d={ell(px, py, r, r * 0.8)} fill={P.yellow} tones={rice} sw={3} />;
          })
        : null}
      <Ink d={blob([[100, -8], [150, -46 + toss * 30], [210, -58 + toss * 40], [270, -48 + toss * 30], [320, -8]], false) + " Z"} fill={P.yellow} tones={rice} sw={5} />
      <Ink d={bowl} fill={P.ink} tones={[{ c: P.blue, s: 9, r0: 0.45, r1: 0.05, p0: [150, -10], p1: [300, 120] }]} sw={6} />
      <Line d="M 120 22 Q 210 60 300 22" sw={3} c={P.white} opacity={0.5} />
    </g>
  );
};

/** Api kompor berkedip (setiap 2 frame). Pusat bawah di (x,y). */
export const Flames: React.FC<{ x: number; y: number; w: number; frame: number; h?: number }> = ({ x, y, w, frame, h = 120 }) => {
  const q = Math.floor(frame / 2);
  const tongues = 7;
  const outer: [number, number][] = [[x - w / 2, y]];
  const inner: [number, number][] = [[x - w * 0.32, y]];
  for (let i = 0; i < tongues; i++) {
    const u = (i + 0.5) / tongues;
    const hh = h * (0.55 + random(`fh${i}-${q}`) * 0.5) * Math.sin(Math.PI * (0.15 + u * 0.7));
    outer.push([x - w / 2 + u * w + (random(`fx${i}-${q}`) - 0.5) * 12, y - hh]);
    outer.push([x - w / 2 + (u + 0.5 / tongues) * w, y - hh * 0.35]);
    inner.push([x - w * 0.32 + u * w * 0.64, y - hh * 0.55]);
    inner.push([x - w * 0.32 + (u + 0.5 / tongues) * w * 0.64, y - hh * 0.2]);
  }
  outer.push([x + w / 2, y]);
  inner.push([x + w * 0.32, y]);
  return (
    <g>
      <Ink d={poly(outer)} fill={P.red} tones={[{ c: P.yellow, s: 10, r0: 0.45, r1: 0.1, p0: [x, y], p1: [x, y - h] }]} sw={5} />
      <Ink d={poly(inner)} fill={P.yellow} tones={[]} sw={4} />
    </g>
  );
};

/** Pengocok garam: genggam di 0,0, lubang di +x. `pour` 0..1 = butir garam jatuh. */
export const Shaker: React.FC<{ pour?: number; frame?: number }> = ({ pour = 0, frame = 0 }) => (
  <g>
    <Ink d={rr(-30, -22, 74, 44, 14)} fill={P.white} tones={[T.flat(P.blue, 0.15, 9), T.shade(0.3, 9)]} sw={5} />
    <Ink d={rr(42, -20, 26, 40, 8)} fill={P.white} tones={metal} sw={5} />
    {pour > 0
      ? [0, 1, 2, 3, 4, 5].map((i) => {
          const q = (frame + i * 4) % 18;
          return <circle key={i} cx={78 + q * 6 + random(`sg${i}`) * 10} cy={(random(`sy${i}`) - 0.5) * 30 + q * 0.5} r={3.5} fill={P.white} stroke={P.ink} strokeWidth={1.5} opacity={pour} />;
        })
      : null}
  </g>
);

/** Buku catatan kecil merah, terbuka. `ticks` = jumlah centang yang terlihat (0..3). */
export const Notebook: React.FC<{ w?: number; open?: boolean; ticks?: number; lines?: readonly string[] }> = ({ w = 120, open = true, ticks = 0, lines = [] }) => {
  const h = w * 1.3;
  if (!open) return <Ink d={rr(-w / 2, -h / 2, w, h, 8)} fill={P.red} tones={[T.shade(0.3, 9)]} sw={5} />;
  return (
    <g>
      <Ink d={rr(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 8)} fill={P.red} tones={[T.shade(0.3, 9)]} sw={5} />
      <Ink d={rect(-w / 2, -h / 2, w, h)} fill={P.white} tones={[]} sw={4} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Line key={i} d={`M ${-w / 2 + 10} ${-h / 2 + 26 + i * (h / 5.4)} L ${w / 2 - 10} ${-h / 2 + 26 + i * (h / 5.4)}`} sw={1.6} c={P.blue} opacity={0.6} />
      ))}
      {lines.map((l, i) => (
        <text key={l} x={-w / 2 + 12} y={-h / 2 + 20 + i * (h / 5.4)} fontFamily={LETTER_FONT} fontWeight={700} fontSize={w * 0.15} fill={P.ink}>
          {l}
          {i < ticks ? <tspan fill={P.red}>{" ✓"}</tspan> : null}
        </text>
      ))}
    </g>
  );
};

/** Pena: genggam di 0,0, ujung di +x. */
export const Pen: React.FC = () => (
  <g>
    <Ink d={capsule([-30, 0], [70, 0], 12, 10)} fill={P.blue} tones={[T.shade(0.3, 8)]} sw={4} />
    <Ink d={poly([[70, -5], [92, 0], [70, 5]])} fill={P.ink} sw={3} />
  </g>
);

/** Piala emas dengan pita. Alas tengah di (0,0), tinggi ±330. */
export const Trophy: React.FC<{ shine?: number }> = ({ shine = 0 }) => {
  const gold = [{ c: P.red, s: 10, r0: 0.12, r1: 0.42, p0: [-90, -300] as const, p1: [110, -120] as const }];
  return (
    <g>
      <Ink d={rr(-90, -46, 180, 46, 6)} fill={P.ink} tones={[T.flat(P.blue, 0.2, 9)]} sw={6} />
      <Ink d={rr(-62, -80, 124, 36, 4)} fill={P.yellow} tones={gold} sw={6} />
      <Ink d={poly([[-20, -80], [-14, -150], [14, -150], [20, -80]])} fill={P.yellow} tones={gold} sw={6} />
      {/* gagang */}
      <Ink d={`M -96 -300 C -170 -300 -160 -200 -60 -190 L -64 -210 C -130 -215 -132 -280 -96 -280 Z`} fill={P.yellow} tones={gold} sw={5} />
      <Ink d={`M 96 -300 C 170 -300 160 -200 60 -190 L 64 -210 C 130 -215 132 -280 96 -280 Z`} fill={P.yellow} tones={gold} sw={5} />
      <Ink d={`M -108 -320 L 108 -320 C 108 -220 70 -160 0 -150 C -70 -160 -108 -220 -108 -320 Z`} fill={P.yellow} tones={gold} sw={7} />
      <Line d="M -74 -300 C -74 -240 -50 -196 -20 -180" sw={7} c={P.white} opacity={0.85} />
      {/* bintang di piala */}
      <Ink
        d={poly(Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
          const r = i % 2 ? 15 : 34;
          return [Math.cos(a) * r, -246 + Math.sin(a) * r] as [number, number];
        }))}
        fill={P.red}
        sw={4}
      />
      {shine > 0 ? (
        <g opacity={shine}>
          <Line d="M -150 -360 L -128 -338 M 150 -360 L 128 -338 M 0 -400 L 0 -366" sw={7} />
        </g>
      ) : null}
    </g>
  );
};

/** Pita juara (rosette) dengan tulisan. Pusat di (0,0). */
export const Rosette: React.FC<{ text?: string; r?: number }> = ({ text = "JUARA 1", r = 70 }) => (
  <g>
    <Ink d={poly([[-30, 20], [-60, 170], [-30, 150], [-10, 180], [0, 30]])} fill={P.red} tones={[T.shade(0.3, 9)]} sw={5} />
    <Ink d={poly([[30, 20], [60, 170], [30, 150], [10, 180], [0, 30]])} fill={P.blue} tones={[T.shade(0.3, 9)]} sw={5} />
    <Ink
      d={poly(Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2;
        const rr2 = i % 2 ? r * 0.86 : r;
        return [Math.cos(a) * rr2, Math.sin(a) * rr2] as [number, number];
      }))}
      fill={P.red}
      tones={[T.shade(0.25, 9)]}
      sw={5}
    />
    <Ink d={ell(0, 0, r * 0.62, r * 0.62)} fill={P.yellow} tones={[]} sw={4} />
    <text x={0} y={r * 0.16} textAnchor="middle" fontFamily={SFX_FONT} fontSize={r * 0.42} fill={P.ink}>
      {text}
    </text>
  </g>
);

/** Tas kerja (koper kecil). Gagang tengah atas di (0,0). */
export const Briefcase: React.FC<{ open?: number }> = ({ open = 0 }) => (
  <g>
    <Ink d={`M -40 0 L -40 -36 Q -40 -50 -26 -50 L 26 -50 Q 40 -50 40 -36 L 40 0`} fill="none" sw={10} />
    <Ink d={rr(-150, 0, 300, 190, 16)} fill={P.red} tones={[T.shade(0.4, 10)]} sw={7} />
    <Line d="M -150 60 L 150 60" sw={5} />
    <Ink d={rr(-22, 48, 44, 26, 4)} fill={P.yellow} sw={4} />
    {open > 0 ? <Ink d={poly([[-140, 0], [140, 0], [130 - open * 20, -open * 40], [-130 + open * 20, -open * 40]])} fill={P.yellow} tones={[{ kind: "flat", c: P.red, s: 10, r: 0.3 }]} sw={5} opacity={open} /> : null}
  </g>
);
