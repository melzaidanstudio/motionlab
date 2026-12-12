import React from "react";
import { blob, ell, rect, rr } from "./geom";
import { Ink, Line, T } from "./halftone";
import { P, SFX_FONT } from "./palette";

/**
 * Tempat: warung makan kaki lima. Dinding = kertas + titik biru jarang (nada terang),
 * meja = kuning + serat tinta, semua digambar sebagai panel komik (tanpa perspektif rumit).
 * Koordinat lokal panel.
 */

/** Dinding warung: papan kayu bertitik biru + garis papan. */
export const Wall: React.FC<{ w: number; h: number; tone?: number }> = ({ w, h, tone = 0.2 }) => (
  <g>
    <Ink d={rect(-20, -20, w + 40, h + 40)} fill={P.paper} tones={[{ c: P.blue, s: 13, r0: tone * 0.6, r1: tone * 1.4, p0: [0, 0], p1: [w * 0.3, h] }]} sw={0} noStroke />
    {Array.from({ length: Math.ceil(w / 120) + 1 }, (_, i) => (
      <Line key={i} d={`M ${i * 120 + 20} 0 L ${i * 120 + 24} ${h}`} sw={3} opacity={0.55} />
    ))}
  </g>
);

/** Papan nama warung. */
export const Sign: React.FC<{ x: number; y: number; w: number; text: string; sub?: string }> = ({ x, y, w, text, sub }) => {
  const h = w * 0.28;
  return (
    <g transform={`translate(${x} ${y}) rotate(-2)`}>
      <Ink d={rr(-w / 2, -h / 2, w, h, 10)} fill={P.yellow} tones={[T.shade(0.25, 10)]} sw={7} />
      <text x={0} y={sub ? -h * 0.02 : h * 0.14} textAnchor="middle" fontFamily={SFX_FONT} fontSize={h * 0.42} fill={P.red} stroke={P.ink} strokeWidth={3} paintOrder="stroke" letterSpacing={2}>
        {text}
      </text>
      {sub ? (
        <text x={0} y={h * 0.32} textAnchor="middle" fontFamily={SFX_FONT} fontSize={h * 0.24} fill={P.ink} letterSpacing={3}>
          {sub}
        </text>
      ) : null}
    </g>
  );
};

/** Kaleng kerupuk: kotak kaleng dengan jendela kaca dan tutup merah, isi kerupuk. */
export const KerupukTin: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Ink d={rr(-60, -150, 120, 150, 6)} fill={P.white} tones={[T.flat(P.blue, 0.2, 9), T.shade(0.35, 9)]} sw={6} />
    <Ink d={rect(-42, -118, 84, 92)} fill={P.white} tones={[T.flat(P.blue, 0.12, 8)]} sw={4} />
    {[[-20, -92], [12, -100], [-6, -60], [22, -56], [-26, -44]].map(([cx, cy], i) => (
      <Ink key={i} d={ell(cx, cy, 20, 15)} fill={P.yellow} tones={[T.flat(P.red, 0.18, 7)]} sw={3} />
    ))}
    <Ink d={ell(0, -152, 64, 16)} fill={P.red} tones={[T.shade(0.3, 9)]} sw={6} />
  </g>
);

/** Meja/etalase depan warung: bidang kuning bersserat, tepi atas tebal. Atas meja di y. */
export const Counter: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <Ink d={rect(x, y, w, h)} fill={P.yellow} tones={[{ c: P.red, s: 12, r0: 0.12, r1: 0.4, p0: [x, y], p1: [x, y + h] }]} sw={8} />
    <Ink d={rect(x - 10, y - 18, w + 20, 26)} fill={P.yellow} tones={[T.flat(P.red, 0.3, 10)]} sw={7} />
    {[0.22, 0.48, 0.71].map((u, i) => (
      <Line key={i} d={`M ${x + 20} ${y + h * u} Q ${x + w * 0.3} ${y + h * u - 8} ${x + w * 0.55} ${y + h * u + 4} T ${x + w - 20} ${y + h * u}`} sw={3} opacity={0.7} />
    ))}
  </g>
);

/** Lampu bohlam gantung dengan cahaya titik kuning memancar. */
export const Lamp: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => (
  <g transform={`rotate(${Math.sin(frame * 0.06) * 3} ${x} ${y - 200})`}>
    <Line d={`M ${x} ${y - 200} L ${x} ${y - 30}`} sw={4} />
    <Ink d={ell(x, y, 26, 32)} fill={P.yellow} sw={5} />
    <Ink d={rr(x - 16, y - 46, 32, 20, 4)} fill={P.ink} sw={4} />
  </g>
);

/** Kompor: badan kotak gelap, api di atasnya digambar terpisah (Flames). Atas kompor di y. */
export const Stove: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g>
    <Ink d={rr(x - w / 2, y, w, 120, 8)} fill={P.ink} tones={[{ c: P.blue, s: 9, r0: 0.35, r1: 0.05 }]} sw={6} />
    <Ink d={ell(x, y + 2, w * 0.32, 10)} fill={P.ink} sw={4} />
  </g>
);

/** Uap/asap: tiga lengkung naik. */
export const Steam: React.FC<{ x: number; y: number; frame: number; s?: number }> = ({ x, y, frame, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((i) => {
      const ph = ((frame + i * 12) % 36) / 36;
      return (
        <Line
          key={i}
          d={`M ${-30 + i * 30} ${-ph * 90} q 14 -20 0 -40 q -14 -20 0 -40`}
          sw={5}
          c={P.ink}
          opacity={Math.sin(ph * Math.PI) * 0.8}
        />
      );
    })}
  </g>
);

/** Bayangan ruang dalam panel (sudut gelap) dari titik tinta besar di tepi. */
export const Vignette: React.FC<{ w: number; h: number; amt?: number }> = ({ w, h, amt = 0.3 }) => (
  <Ink
    d={rect(0, 0, w, h)}
    fill="none"
    tones={[{ kind: "rad", c: P.ink, s: 14, r0: 0, r1: amt, at: [w / 2, h / 2], R: Math.hypot(w, h) / 2 }]}
    sw={0}
    noStroke
  />
);

/** Penanda mata tertuju (kejutan): garis-garis pendek di sekitar kepala. */
export const Twitch: React.FC<{ x: number; y: number; r: number; frame: number }> = ({ x, y, r, frame }) => {
  const q = Math.floor(frame / 3) % 2;
  return (
    <g>
      {[-60, -30, 0, 30, 60].map((a, i) => {
        const rad = ((a - 90) * Math.PI) / 180;
        const r0 = r + q * 6, r1 = r + 40 + q * 6;
        return <Line key={i} d={`M ${x + Math.cos(rad) * r0} ${y + Math.sin(rad) * r0} L ${x + Math.cos(rad) * r1} ${y + Math.sin(rad) * r1}`} sw={6} />;
      })}
    </g>
  );
};

/** Kotak gelap untuk panel diam/tegang (latar hitam dengan titik biru). */
export const DarkBg: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <Ink d={rect(-10, -10, w + 20, h + 20)} fill={P.ink} tones={[{ kind: "rad", c: P.blue, s: 12, r0: 0.4, r1: 0.0, at: [w / 2, h / 2], R: Math.max(w, h) * 0.7 }]} noStroke sw={0} />
);

export { blob };
