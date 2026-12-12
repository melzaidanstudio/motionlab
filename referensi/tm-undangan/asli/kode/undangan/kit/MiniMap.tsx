import React from "react";
import { clamp01, easeOut, prog, rnd } from "./motion";
import { GoldDefs } from "./Gold";
import { useTheme } from "./theme";

/**
 * Peta ilustrasi kecil (bukan peta aplikasi): jalan bergaris tinta, sungai cat air, taman berpohon,
 * rute putus-putus emas dari "kamu" ke lokasi, pin emas yang jatuh memantul dengan riak.
 * Semua teks label dan posisi bisa diganti lewat props.
 */
export const MiniMap: React.FC<{
  frame: number;
  at: number;
  glint: number;
  width?: number;
  venueLabel: string;
  roadLabels?: [string, string];
  startLabel?: string;
}> = ({ frame, at, glint, width = 800, venueLabel, roadLabels = ["Jl. Kenanga", "Jl. Cempaka"], startLabel = "Kamu" }) => {
  const { c, f } = useTheme();
  const W = 800;
  const H = 660;
  const s = width / W;
  const t = frame - at;
  const P = (a: number, b: number) => prog(t, a, b);
  const draw = (d: string, pr: number, stroke: string, w: number, extra?: React.SVGProps<SVGPathElement>) =>
    pr > 0 ? <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pr} stroke={stroke} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" {...extra} /> : null;

  const roads = [
    { d: "M-30 372 C200 352 420 384 830 360", a: 0 },
    { d: "M300 -30 C292 200 312 460 296 690", a: 6 },
    { d: "M120 690 L122 372", a: 12 },
    { d: "M560 -30 C600 120 700 210 830 230", a: 14 },
  ];
  const river = "M-30 170 C120 120 220 90 330 140 C440 190 560 200 830 110";
  const trees = Array.from({ length: 9 }, (_, i) => ({ x: 345 + (i % 3) * 52 + rnd(`tx${i}`) * 14, y: 230 + Math.floor(i / 3) * 42 + rnd(`ty${i}`) * 10, r: 15 + rnd(`tr${i}`) * 6 }));
  const route = "M122 600 L122 372 L560 372 L560 430";

  // pin: jatuh 0-14 frame lalu memantul dua kali
  const pinT = t - 46;
  const drop = pinT < 0 ? -1 : pinT < 12 ? Math.pow(pinT / 12, 2) : 1;
  const bounce = pinT >= 12 ? Math.abs(Math.sin(((pinT - 12) / 16) * Math.PI)) * Math.exp(-(pinT - 12) / 10) * 0.35 : 0;
  const pinY = pinT < 0 ? -400 : -330 * (1 - drop) - bounce * 70;
  const squash = pinT >= 12 && pinT < 18 ? 1 - Math.sin(((pinT - 12) / 6) * Math.PI) * 0.15 : 1;
  const ripple = clamp01((pinT - 12) / 26);
  const routeP = P(36, 66);
  const venueP = P(30, 46);

  return (
    <div style={{ position: "relative", width: W * s, height: H * s }}>
      <svg width={W * s} height={H * s} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible" }}>
        <GoldDefs id="mapgold" glint={glint} />
        <defs>
          <clipPath id="mapclip">
            <rect x={0} y={0} width={W} height={H} rx={28} />
          </clipPath>
          <filter id="mapwc" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="9" />
            <feDisplacementMap in="SourceGraphic" scale="10" xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation="1.2" />
          </filter>
          <filter id="pinsh" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#000" floodOpacity="0.3" />
          </filter>
        </defs>
        <g clipPath="url(#mapclip)" opacity={P(0, 14)}>
          <rect width={W} height={H} fill={c.paperShade} opacity={0.55} />
          {/* blok kota (cat air tipis) */}
          <g filter="url(#mapwc)" opacity={P(4, 24)}>
            {[
              [20, 20, 250, 110],
              [20, 400, 80, 260],
              [150, 400, 125, 260],
              [330, 410, 165, 130],
              [550, 410, 230, 230],
              [330, 560, 165, 120],
              [640, 260, 160, 80],
            ].map(([x, y, w, h], i) => (
              <rect key={i} x={x} y={y} width={w} height={h} rx={10} fill={i % 3 === 1 ? c.flower : c.paper} opacity={i % 3 === 1 ? 0.55 : 0.9} stroke={c.line} strokeOpacity={0.25} strokeWidth={2} />
            ))}
            <rect x={325} y={205} width={170} height={140} rx={16} fill={c.leaf} opacity={0.55} />
            {draw(river, P(4, 30), c.water, 46, { opacity: 0.75 })}
          </g>
          {draw(river, P(6, 32), c.line, 1.6, { opacity: 0.35, transform: "translate(0 -24)" })}
          {draw(river, P(6, 32), c.line, 1.6, { opacity: 0.35, transform: "translate(0 24)" })}
          {/* jalan: tinta tepi lalu isi kertas */}
          {roads.map((r, i) => (
            <g key={i}>
              {draw(r.d, P(10 + r.a, 40 + r.a), c.line, 34, { opacity: 0.8 })}
              {draw(r.d, P(10 + r.a, 40 + r.a), c.paper, 28)}
              {draw(r.d, P(18 + r.a, 46 + r.a), c.gold[1], 1.5, { strokeDasharray: "0.012 0.012", opacity: 0.6 })}
            </g>
          ))}
          {/* pohon taman */}
          {trees.map((tr, i) => {
            const p = prog(t, 30 + i * 2, 42 + i * 2, easeOut);
            return (
              <g key={i} transform={`translate(${tr.x} ${tr.y}) scale(${p})`}>
                <circle r={tr.r} fill={i % 2 ? c.leaf : c.leafDeep} opacity={0.75} />
                <circle r={tr.r} fill="none" stroke={c.line} strokeWidth={1.6} />
              </g>
            );
          })}
          {/* gedung tujuan: atap segitiga, tiang */}
          <g transform={`translate(560 490) scale(${0.8 + venueP * 0.2})`} opacity={venueP}>
            <path d="M-70 0 L0 -44 L70 0 Z" fill={c.paper} stroke={c.line} strokeWidth={2.4} strokeLinejoin="round" />
            <rect x={-60} y={0} width={120} height={56} fill={c.paper} stroke={c.line} strokeWidth={2.4} />
            {[-40, -14, 14, 40].map((x) => (
              <line key={x} x1={x} y1={6} x2={x} y2={50} stroke={c.line} strokeWidth={2} />
            ))}
            <circle cx={0} cy={-18} r={7} fill="url(#mapgold)" />
          </g>
          {/* rute emas putus-putus: topeng yang tumbuh */}
          <mask id="routemask">
            {routeP > 0 ? <path d={route} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - routeP} stroke="#fff" strokeWidth={16} fill="none" /> : null}
          </mask>
          <path d={route} stroke={c.gold[3]} strokeWidth={7} strokeDasharray="16 14" fill="none" strokeLinecap="round" mask="url(#routemask)" />
          <g opacity={P(28, 36)}>
            <circle cx={122} cy={600} r={14 + Math.sin(frame * 0.2) * 2} fill={c.ink} opacity={0.2} />
            <circle cx={122} cy={600} r={9} fill={c.ink} />
          </g>
        </g>
        <rect x={0} y={0} width={W} height={H} rx={28} fill="none" stroke="url(#mapgold)" strokeWidth={6} opacity={P(0, 14)} />
        <rect x={0} y={0} width={W} height={H} rx={28} fill="none" stroke="url(#mapgold-glint)" strokeWidth={6} opacity={P(0, 14)} />
        <rect x={12} y={12} width={W - 24} height={H - 24} rx={20} fill="none" stroke={c.gold[1]} strokeWidth={1.4} opacity={P(0, 14) * 0.6} />
        {/* mata angin kecil */}
        <g transform="translate(730 72)" opacity={P(20, 34)}>
          <path d="M0 -30 L9 0 L0 30 L-9 0 Z" fill="url(#mapgold)" />
          <path d="M0 -30 L9 0 L-9 0 Z" fill={c.gold[0]} opacity={0.5} />
        </g>
        {/* riak + pin */}
        {ripple > 0 && ripple < 1 ? <ellipse cx={560} cy={446} rx={18 + ripple * 70} ry={(18 + ripple * 70) * 0.4} fill="none" stroke={c.gold[3]} strokeWidth={4} opacity={1 - ripple} /> : null}
        {pinT >= 0 ? (
          <>
            <ellipse cx={560} cy={448} rx={22 * (0.4 + drop * 0.6)} ry={7 * (0.4 + drop * 0.6)} fill="#000" opacity={0.25 * drop} />
            <g transform={`translate(560 ${446 + pinY}) scale(${1 / squash} ${squash})`} filter="url(#pinsh)">
              <path d="M0 0 C-10 -22 -34 -40 -34 -66 A34 34 0 1 1 34 -66 C34 -40 10 -22 0 0 Z" fill="url(#mapgold)" />
              <path d="M0 0 C-10 -22 -34 -40 -34 -66 A34 34 0 1 1 34 -66 C34 -40 10 -22 0 0 Z" fill="url(#mapgold-glint)" />
              <circle cx={0} cy={-66} r={14} fill={c.paper} />
              <path d="M0 -59 C-9 -66 -6 -74 0 -70 C6 -74 9 -66 0 -59 Z" fill={c.wax} />
            </g>
          </>
        ) : null}
      </svg>
      {/* label jalan & tujuan: HTML supaya fontnya konsisten */}
      <div style={{ position: "absolute", left: 40 * s, top: 300 * s, fontFamily: f.caps, fontSize: 24 * s, letterSpacing: "0.12em", color: c.inkSoft, opacity: P(30, 44), textTransform: "uppercase" }}>
        {roadLabels[0]}
      </div>
      <div style={{ position: "absolute", left: 318 * s, top: 70 * s, fontFamily: f.caps, fontSize: 24 * s, letterSpacing: "0.12em", color: c.inkSoft, opacity: P(34, 48), textTransform: "uppercase", transform: "rotate(90deg)", transformOrigin: "0 0" }}>
        {roadLabels[1]}
      </div>
      <div style={{ position: "absolute", left: 140 * s, top: 586 * s, fontFamily: f.caps, fontSize: 26 * s, letterSpacing: "0.12em", color: c.ink, opacity: P(30, 40), textTransform: "uppercase" }}>
        {startLabel}
      </div>
      <div
        style={{
          position: "absolute",
          left: 450 * s,
          top: 556 * s,
          width: 220 * s, textAlign: "center",
          fontFamily: f.serif,
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 30 * s,
          lineHeight: 1.1,
          color: c.ink,
          opacity: venueP,
          transform: `translateY(${(1 - venueP) * 10}px)`,
        }}
      >
        {venueLabel}
      </div>
    </div>
  );
};
