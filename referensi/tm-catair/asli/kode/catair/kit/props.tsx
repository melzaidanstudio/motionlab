/**
 * Benda yang dipegang. Tiap benda digambar di ruang lokal dengan (0,0) = titik genggam,
 * jadi telapak tangan tokoh cukup diarahkan ke titik itu.
 */
import React from "react";
import { Ink, Part, Wash, type Pt } from "./paint";
import { hash } from "./motion";

/**
 * Payung besar. (0,0) = genggaman di batang, batang ke atas sepanjang `shaft`, kubah jari-jari `r`.
 * `ang` = miring dari tegak (derajat). Tetes air jatuh dari ujung-ujung rangka bila `drip` > 0.
 */
export const Umbrella: React.FC<{
  at: Pt;
  ang?: number;
  r?: number;
  shaft?: number;
  color?: string;
  dark?: string;
  f?: number;
  drip?: number;
}> = ({ at, ang = 0, r = 230, shaft = 300, color = "#F2C23A", dark = "#D9962A", f = 0, drip = 0 }) => {
  const top = -shaft;
  const n = 6;
  const tips = Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI + (i / n) * Math.PI;
    return { x: Math.cos(a) * r, y: top + 18 + Math.sin(a) * r * 0.08 + r * 0.06 };
  });
  const apex = { x: 0, y: top - r * 0.58 };
  // tepi bawah bergerigi (scallop) di antara ujung rangka
  let edge = `M ${tips[0].x} ${tips[0].y}`;
  for (let i = 1; i <= n; i++) {
    const a = tips[i - 1];
    const b = tips[i];
    edge += ` Q ${(a.x + b.x) / 2} ${(a.y + b.y) / 2 - r * 0.07} ${b.x} ${b.y}`;
  }
  const dome = `${edge} C ${r * 0.98} ${top - r * 0.38} ${r * 0.5} ${top - r * 0.6} ${apex.x} ${apex.y} C ${-r * 0.5} ${top - r * 0.6} ${-r * 0.98} ${top - r * 0.38} ${tips[0].x} ${tips[0].y} Z`;
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${ang})`}>
      {/* batang + gagang J */}
      <Part k="wb" thin>
        <rect x={-3.5} y={top + 10} width={7} height={-top + 6} fill="#5A4232" />
      </Part>
      <Ink w={7} c="#7A4A2A" d="M 0 4 L 0 30 Q 0 52 -18 52 Q -32 52 -32 38" />
      <Part k="wb">
        <path d={dome} fill={color} />
      </Part>
      {/* panel berselang sedikit lebih gelap, membentuk kubah */}
      <Wash k="wb" o={0.55}>
        {tips.slice(0, n).map((a, i) =>
          i % 2 === 1 ? <path key={i} d={`M ${apex.x} ${apex.y} L ${a.x} ${a.y} Q ${(a.x + tips[i + 1].x) / 2} ${(a.y + tips[i + 1].y) / 2 - r * 0.07} ${tips[i + 1].x} ${tips[i + 1].y} Z`} fill={dark} /> : null,
        )}
      </Wash>
      {/* kilau basah */}
      <Wash k="ws" o={0.7}>
        <path d={`M ${-r * 0.55} ${top - r * 0.2} Q ${-r * 0.3} ${top - r * 0.5} ${r * 0.05} ${top - r * 0.52} Q ${-r * 0.25} ${top - r * 0.38} ${-r * 0.5} ${top - r * 0.12} Z`} fill="#FFF8D8" />
      </Wash>
      <Ink w={1.6} o={0.7} d={tips.slice(1, n).map((t) => `M ${apex.x} ${apex.y} Q ${t.x * 0.62} ${(apex.y + t.y) / 2 - r * 0.12} ${t.x} ${t.y}`)} />
      <Ink w={3.4} c="#5A4232" d={`M 0 ${apex.y} l 0 -16`} />
      {drip > 0 ? (
        <Wash k="wb" o={drip}>
          {tips.map((t, i) => {
            const u = ((f * 0.07 + hash(i + 9)) % 1 + 1) % 1;
            return <ellipse key={i} cx={t.x} cy={t.y + 6 + u * u * 120} rx={3} ry={5} fill="#9DB8DA" opacity={1 - u} />;
          })}
        </Wash>
      ) : null}
    </g>
  );
};

/**
 * Tas sekolah (ransel). (0,0) = tengah tas. Pegangan tangan yang wajar: sudut bawah kiri/kanan
 * (`bagGrips`) saat tas dipakai memayungi kepala, atau tali atas saat dijinjing.
 */
export const Bag: React.FC<{ at: Pt; ang?: number; w?: number; h?: number; color?: string; flap?: string; wet?: number }> = ({
  at,
  ang = 0,
  w = 170,
  h = 104,
  color = "#3F79A8",
  flap = "#2F5E86",
  wet = 0,
}) => (
  <g transform={`translate(${at.x} ${at.y}) rotate(${ang})`}>
    <Ink w={4} c="#26445E" d={`M ${-w * 0.18} ${-h / 2} Q 0 ${-h * 0.95} ${w * 0.18} ${-h / 2}`} />
    <Part k="wb">
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.22} fill={color} />
    </Part>
    <Part k="wb" thin>
      <path d={`M ${-w / 2 + 6} ${-h / 2 + 4} L ${w / 2 - 6} ${-h / 2 + 4} L ${w / 2 - 10} ${h * 0.08} Q 0 ${h * 0.2} ${-w / 2 + 10} ${h * 0.08} Z`} fill={flap} />
    </Part>
    <Part k="wb" thin>
      <rect x={-9} y={h * 0.04} width={18} height={14} rx={3} fill="#E8C35A" />
    </Part>
    <Ink w={1.4} o={0.6} d={`M ${-w / 2 + 14} ${h * 0.32} L ${w / 2 - 14} ${h * 0.32}`} dash="3 7" />
    {wet > 0 ? (
      <Wash k="wa" o={0.5 * wet} blend="multiply">
        <ellipse cx={-w * 0.15} cy={-h * 0.2} rx={w * 0.3} ry={h * 0.22} fill="#4A5878" />
      </Wash>
    ) : null}
  </g>
);

/** Titik genggam tas yang dipakai sebagai payung: sudut bawah, di dunia. */
export const bagGrips = (at: Pt, w = 170, h = 104): [Pt, Pt] => [
  { x: at.x - w * 0.47, y: at.y + h * 0.42 },
  { x: at.x + w * 0.47, y: at.y + h * 0.42 },
];
