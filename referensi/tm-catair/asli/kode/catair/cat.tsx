/**
 * Kucing oranye berbulu, dilukis dengan sedikit sapuan: badan elips, kepala bulat dengan pipi
 * berbulu, empat kaki sebagai goresan tebal, ekor kurva. Loreng = sapuan kuas basah lebih gelap.
 */
import React from "react";
import { Brush, INK, Ink, Part, Wash, type Pt } from "./paint";
import type { CatPose } from "./timeline";

const ORANGE = "#EC8B3C";
const STRIPE = "#C25A22";
const CREAM = "#FAE6C6";

const legPath = (l: [Pt, Pt]) => `M ${l[0].x} ${l[0].y} L ${l[1].x} ${l[1].y}`;

export const Cat: React.FC<{ p: CatPose; frame: number }> = ({ p, frame }) => {
  if (!p.visible) return null;
  const tail = `M ${p.tail[0].x} ${p.tail[0].y} C ${p.tail[1].x} ${p.tail[1].y} ${p.tail[2].x} ${p.tail[2].y} ${p.tail[3].x} ${p.tail[3].y}`;
  const hr = p.hr;
  // duduk tegak: kaki belakang terlipat di bawah paha, jadi tidak digambar sebagai goresan
  const lying = p.rx > p.ry * 1.25;
  const earUp = 1 - p.ears;
  // telinga: segitiga, rebah ke samping saat dielus
  const ear = (side: number) => {
    const bx = side * 15;
    const tipX = side * (17 + 14 * p.ears);
    const tipY = -hr - 14 * earUp + 10 * p.ears;
    return `M ${bx - 9} ${-hr + 8} L ${tipX} ${tipY} L ${bx + 9} ${-hr + 4} Z`;
  };
  const eyes = (() => {
    const E = [
      { x: -12, y: -3 },
      { x: 9, y: -3 },
    ];
    if (p.eyes === "closed")
      return <Ink w={2.6} d={E.map((e) => `M ${e.x - 6} ${e.y} Q ${e.x} ${e.y + 5} ${e.x + 6} ${e.y}`)} />;
    const ry = p.eyes === "wide" ? 6.5 : p.eyes === "half" ? 3 : 5;
    return (
      <g>
        {E.map((e, i) => (
          <g key={i}>
            <ellipse cx={e.x} cy={e.y} rx={p.eyes === "wide" ? 6 : 5} ry={ry} fill="#9BBF5A" stroke={INK} strokeWidth={1.4} />
            <ellipse cx={e.x - 1} cy={e.y} rx={p.eyes === "wide" ? 3.4 : 1.8} ry={ry - 1} fill={INK} />
            <circle cx={e.x + 1.5} cy={e.y - 2} r={1.2} fill="#FFFFFF" />
          </g>
        ))}
      </g>
    );
  })();
  return (
    <g>
      {/* ekor di belakang badan */}
      <Part k="wb">
        <path d={tail} fill="none" stroke={ORANGE} strokeWidth={15} strokeLinecap="round" />
      </Part>
      <Brush w={5} c={STRIPE} o={0.8} d={tail} />
      {/* kaki jauh */}
      <Part k="wb">
        <path d={`${legPath(p.legs[0])} ${lying ? legPath(p.legs[2]) : ""}`} fill="none" stroke="#D97A33" strokeWidth={12} strokeLinecap="round" />
      </Part>
      {/* badan */}
      <g transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
        <Part k="wb">
          <path
            d={`M ${-p.rx} 0 C ${-p.rx} ${-p.ry * 1.1} ${p.rx} ${-p.ry * 1.1} ${p.rx} 0 C ${p.rx} ${p.ry * 1.05} ${-p.rx} ${p.ry * 1.05} ${-p.rx} 0 Z`}
            fill={ORANGE}
          />
        </Part>
        <Brush
          w={5}
          c={STRIPE}
          o={0.75}
          d={[-0.3, 0.05, 0.4].map((t) => `M ${t * p.rx * 2 - 6} ${-p.ry * 0.95} q 5 ${p.ry * 0.5} 2 ${p.ry * 0.85}`)}
        />
        <Wash k="wb" o={0.9}>
          <ellipse cx={-p.rx * 0.55} cy={p.ry * 0.25} rx={p.rx * 0.35} ry={p.ry * 0.6} fill={CREAM} />
        </Wash>
      </g>
      {/* paha belakang */}
      <g transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
        <Part k="wb" thin>
          <ellipse cx={p.rx * 0.5} cy={p.ry * 0.45} rx={p.rx * 0.48} ry={p.ry * 0.5} fill={ORANGE} />
        </Part>
        <Brush w={4} c={STRIPE} o={0.6} d={`M ${p.rx * 0.3} ${p.ry * 0.2} q 8 4 10 14`} />
      </g>
      {/* kaki dekat */}
      <Part k="wb">
        <path d={`${legPath(p.legs[1])} ${lying ? legPath(p.legs[3]) : ""}`} fill="none" stroke={ORANGE} strokeWidth={13} strokeLinecap="round" />
      </Part>
      <Wash k="wb">
        {[p.legs[1][1], p.legs[0][1]].map((f, i) => (
          <ellipse key={i} cx={f.x} cy={f.y - 3} rx={7} ry={4} fill={CREAM} />
        ))}
      </Wash>
      {/* kepala */}
      <g transform={`translate(${p.hx} ${p.hy}) rotate(${p.hrot})`}>
        <Part k="wb">
          <path d={`${ear(-1)} ${ear(1)}`} fill={ORANGE} />
        </Part>
        <Wash k="wb" o={0.8}>
          <path d={`${ear(-1)} ${ear(1)}`} fill="#F2A9A0" transform="translate(0 4) scale(0.6)" />
        </Wash>
        <Part k="wb">
          {/* kepala dengan pipi berbulu (zigzag) */}
          <path
            d={`M ${-hr} ${-hr * 0.2} C ${-hr} ${-hr * 1.15} ${hr} ${-hr * 1.15} ${hr} ${-hr * 0.2} L ${hr + 6} ${hr * 0.2} L ${hr} ${hr * 0.35} L ${hr + 4} ${hr * 0.55} C ${hr * 0.6} ${hr} ${-hr * 0.6} ${hr} ${-hr - 4} ${hr * 0.55} L ${-hr} ${hr * 0.35} L ${-hr - 6} ${hr * 0.2} Z`}
            fill={ORANGE}
          />
        </Part>
        <Brush w={4} c={STRIPE} o={0.8} d={["M -6 -22 l 1 9", "M 2 -23 l 0 10", "M 10 -21 l -1 8"]} />
        <Wash k="wb" o={0.95}>
          <ellipse cx={-2} cy={hr * 0.42} rx={hr * 0.55} ry={hr * 0.38} fill={CREAM} />
        </Wash>
        {eyes}
        <path d="M -5 5 L 1 5 L -2 9 Z" fill="#D9707A" />
        <Ink
          w={1.6}
          d={
            p.mew > 0.5
              ? ["M -2 9 L -2 12", "M -8 13 Q -2 22 4 13 Q -2 15 -8 13 Z"]
              : ["M -2 9 L -2 12 Q -6 16 -9 13", "M -2 12 Q 2 16 5 13"]
          }
        />
        <Ink w={1.1} o={0.7} d={["M -14 9 L -34 6", "M -14 12 L -33 15", "M 10 9 L 30 6", "M 10 12 L 29 15"]} />
      </g>
      {/* dengkur: garis getar kecil di dekat kepala */}
      {p.purr > 0.5 ? (
        <Ink
          w={2}
          o={0.8}
          d={[0, 1, 2].map((i) => {
            const ph = (frame * 0.25 + i) % 3;
            const x = p.hx + 34 + i * 8;
            const y = p.hy - 6 - ph * 6;
            return `M ${x} ${y} q 4 -4 8 0 q 4 4 8 0`;
          })}
        />
      ) : null}
    </g>
  );
};
