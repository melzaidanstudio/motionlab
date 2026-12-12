/**
 * RESEP 2 · KEPINGAN MENYATU
 * Tiap keping logo terbang masuk dari luar layar di lintasan melengkung, berputar, turun dari "atas kamera"
 * (besar + bayangan jauh) lalu mendarat dengan bunyi "klik" visual: pantulan kecil, cincin, garis kejut, logo
 * bergetar sedikit. Sesudah lengkap, sapuan cahaya lewat di permukaan logo, kilau bintang, nama naik dari masker.
 * Latar kertas terang dengan bentuk geometri yang ikut melayang.
 *
 * `order` = urutan mendarat (id keping). Bawaan: dari bawah ke atas (kebalikan spec.parts).
 */
import React, { useId } from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Grain } from "./LineDraw";
import { Wordmark } from "./Wordmark";
import { BOX, layout, lerp, OUT, ramp, sampler, type LogoSpec } from "./spec";

export const ASSEMBLE_DEFAULT = { firstLand: 16, every: 8, flight: 28, shine: 62, name: 66 };

export const Assemble: React.FC<{ spec: LogoSpec; order?: string[]; t?: Partial<typeof ASSEMBLE_DEFAULT> }> = ({ spec, order, t: tIn }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const T = { ...ASSEMBLE_DEFAULT, ...tIn };
  const lay = layout(width, height);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const C = spec.colors;
  const ids = order ?? [...spec.parts].reverse().map((p) => p.id);
  const n = ids.length;

  let shakeX = 0;
  let shakeY = 0;
  const pieces: React.ReactNode[] = [];
  const shadows: React.ReactNode[] = [];
  const bursts: React.ReactNode[] = [];

  ids.forEach((pid, i) => {
    const part = spec.parts.find((p) => p.id === pid);
    if (!part) return;
    const bb = sampler(part.d).bbox;
    const land = T.firstLand + i * T.every;
    const start = land - T.flight;
    const t = ramp(frame, start, land, Easing.bezier(0.45, 0, 0.15, 1));
    // arah datang tersebar di sekeliling logo
    const ang = -Math.PI / 2 + (i - (n - 1) / 2) * (Math.PI * 2 / n) * 0.95 + (random(`a${pid}`) - 0.5) * 0.4;
    const dist = 175 + random(`d${pid}`) * 40;
    const p0 = { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist };
    const side = i % 2 ? 1 : -1;
    const ctrl = { x: p0.x * 0.45 - p0.y * 0.45 * side, y: p0.y * 0.45 + p0.x * 0.45 * side };
    const u = 1 - t;
    const x = u * u * p0.x + 2 * u * t * ctrl.x;
    const y = u * u * p0.y + 2 * u * t * ctrl.y;
    const rot = u * (150 + random(`r${pid}`) * 120) * side;
    const k = frame - land;
    const squash = k >= 0 ? Math.exp(-k / 4) * Math.cos(k * 0.95) : 0;
    const lift = u; // 1 = tinggi (dekat kamera), 0 = menempel
    const sc = 1 + lift * 0.9 - squash * 0.07;
    if (k >= 0 && k < 14) {
      const e = Math.exp(-k / 3.2) * Math.sin(k * 2.3);
      shakeX += e * 2.2 * Math.cos(ang);
      shakeY += e * 2.2 * Math.sin(ang);
    }
    const tr = `translate(${x} ${y}) translate(${bb.cx} ${bb.cy}) rotate(${rot}) scale(${sc}) translate(${-bb.cx} ${-bb.cy})`;
    const vis = frame >= start ? 1 : 0;
    shadows.push(
      <path
        key={pid}
        d={part.d}
        fill={C.ink}
        opacity={vis * (0.16 - lift * 0.08)}
        transform={`translate(${lift * 26 + 2} ${lift * 40 + 3}) ${tr}`}
        filter={`url(#b${id})`}
      />,
    );
    pieces.push(<path key={pid} d={part.d} fill={part.fill} opacity={vis} transform={tr} />);
    if (k >= 0 && k < 18) {
      const b = ramp(frame, land, land + 16, OUT);
      const r = Math.max(bb.w, bb.h) * 0.45 + b * 30;
      bursts.push(
        <g key={pid} opacity={1 - b}>
          <circle cx={bb.cx} cy={bb.cy} r={r} fill="none" stroke={C.accent} strokeWidth={3 * (1 - b) + 0.4} />
          {Array.from({ length: 6 }, (_, j) => {
            const a = (j / 6) * Math.PI * 2 + i;
            const r0 = r + 4;
            const r1 = r + 4 + 12 * (1 - b * 0.6);
            return (
              <line
                key={j}
                x1={bb.cx + Math.cos(a) * r0}
                y1={bb.cy + Math.sin(a) * r0}
                x2={bb.cx + Math.cos(a) * r1}
                y2={bb.cy + Math.sin(a) * r1}
                stroke={C.ink}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            );
          })}
        </g>,
      );
    }
  });

  const allIn = T.firstLand + (n - 1) * T.every;
  const sweep = ramp(frame, T.shine, T.shine + 26, Easing.inOut(Easing.quad));
  const star = ramp(frame, T.shine + 18, T.shine + 40, (x) => x);
  const settle = ramp(frame, allIn, allIn + 40, OUT);
  const tlt = Math.sin(frame * 0.05) * 1.2 * settle;

  // geometri dekor yang melayang (ikut "membangun" suasana)
  const deco = Array.from({ length: 10 }, (_, i) => {
    const kind = i % 3;
    const ang = random(`ga${i}`) * Math.PI * 2;
    const rad = (0.55 + random(`gr${i}`) * 0.35) * Math.max(width, height) * 0.55;
    const drift = frame * (0.004 + random(`gs${i}`) * 0.006) * (i % 2 ? 1 : -1);
    const x = width / 2 + Math.cos(ang + drift) * rad * (width / Math.max(width, height) + 0.25);
    const y = lay.cy + Math.sin(ang + drift) * rad * 0.9;
    const s = (26 + random(`gz${i}`) * 50) * lay.unit;
    const intro = ramp(frame, i * 2, i * 2 + 20, OUT);
    const col = [C.accent, spec.parts[0].fill, C.ink][kind];
    return (
      <svg key={i} width={s * 2} height={s * 2} viewBox="-1 -1 2 2" style={{ position: "absolute", left: x - s, top: y - s, opacity: 0.22 * intro, transform: `rotate(${frame * (i % 2 ? 0.8 : -0.6) + i * 40}deg) scale(${intro})` }}>
        {kind === 0 ? <circle r={0.8} fill="none" stroke={col} strokeWidth={0.14} /> : null}
        {kind === 1 ? <path d="M0 -0.85 L0.8 0.6 L-0.8 0.6 Z" fill={col} /> : null}
        {kind === 2 ? <rect x={-0.6} y={-0.6} width={1.2} height={1.2} rx={0.15} fill="none" stroke={col} strokeWidth={0.14} /> : null}
      </svg>
    );
  });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% ${(lay.cy / height) * 100}%, #fbf4e8 0%, ${C.paper} 55%, #e6d6bc 100%)`, overflow: "hidden" }}>
      {/* lingkaran panggung di belakang logo */}
      <div
        style={{
          position: "absolute",
          left: lay.cx - lay.size * 0.62,
          top: lay.cy - lay.size * 0.62,
          width: lay.size * 1.24,
          height: lay.size * 1.24,
          borderRadius: "50%",
          background: `${C.accent}26`,
          transform: `scale(${0.6 + 0.4 * ramp(frame, 0, 30, OUT)})`,
        }}
      />
      {deco}
      <svg
        width={lay.size}
        height={lay.size}
        viewBox={`0 0 ${BOX} ${BOX}`}
        style={{ position: "absolute", left: lay.logoLeft + shakeX * lay.unit * 2, top: lay.logoTop + shakeY * lay.unit * 2, overflow: "visible", transform: `rotate(${tlt}deg)` }}
      >
        <defs>
          <filter id={`b${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <clipPath id={`u${id}`}>
            {spec.parts.map((p) => (
              <path key={p.id} d={p.d} />
            ))}
          </clipPath>
          <linearGradient id={`s${id}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0.15" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
            <stop offset="0.56" stopColor="#fff" stopOpacity="0.15" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {shadows}
        {pieces}
        {/* sapuan cahaya, hanya di dalam bentuk logo */}
        <g clipPath={`url(#u${id})`} opacity={frame >= allIn ? 1 : 0}>
          <rect x={lerp(-160, 220, sweep)} y={-40} width={110} height={300} fill={`url(#s${id})`} transform={`rotate(22 100 100)`} />
        </g>
        {bursts}
        {/* kilau bintang di ujung tunas */}
        <g transform={`translate(${sampler(spec.parts[1]?.d ?? spec.parts[0].d).bbox.x + sampler(spec.parts[1]?.d ?? spec.parts[0].d).bbox.w * 0.9} ${sampler(spec.parts[1]?.d ?? spec.parts[0].d).bbox.y + 2}) rotate(${star * 90}) scale(${Math.sin(star * Math.PI) * 1.2})`}>
          <path d="M0 -14 Q1.6 -1.6 14 0 Q1.6 1.6 0 14 Q-1.6 1.6 -14 0 Q-1.6 -1.6 0 -14 Z" fill="#fffdf6" />
          <circle r={4} fill={C.accent} opacity={0.6} />
        </g>
      </svg>
      <Wordmark name={spec.name} tagline={spec.tagline} frame={frame} from={T.name} lay={lay} mode="slide" color={C.ink} tagColor={`${C.ink}cc`} accent={C.accent} />
      <Grain seed="as" opacity={0.08} />
    </AbsoluteFill>
  );
};
