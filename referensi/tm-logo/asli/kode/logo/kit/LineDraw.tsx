/**
 * RESEP 1 · GARIS BERCAHAYA
 * Satu pena bercahaya menelusuri garis luar tiap keping logo (urut sesuai spec.parts), memercikkan bunga api,
 * lalu warna naik dari bawah seperti kopi dituang (permukaan bergelombang), garis meredup, cahaya mekar,
 * nama merek menyala, tagline masuk. Latar gelap hangat dengan debu cahaya melayang.
 *
 * Waktu (frame lokal, 30 fps) bisa diubah lewat prop `t`. Total bawaan 150 frame (5 detik).
 */
import React, { useId } from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Wordmark } from "./Wordmark";
import { BOX, layout, lerp, OUT, ramp, sampler, type LogoSpec } from "./spec";

export const LINE_DEFAULT = { traceEnd: 70, fillFrom: 62, fillTo: 100, bloom: 98, name: 96 };

const GAP = 30; // jarak "terbang" pena antar keping (satuan desain)

/** Posisi pena dan berapa persen tiap keping sudah tergambar, untuk progres 0..1. */
const penState = (spec: LogoSpec, progress: number) => {
  const lens = spec.parts.map((p) => sampler(p.d).length);
  const total = lens.reduce((a, b) => a + b, 0) + GAP * (lens.length - 1);
  let dist = progress * total;
  const frac: number[] = [];
  let pen = sampler(spec.parts[0].d).at(0);
  let drawing = false;
  for (let i = 0; i < lens.length; i++) {
    const s = sampler(spec.parts[i].d);
    if (dist <= 0) {
      frac.push(0);
      continue;
    }
    if (dist < lens[i]) {
      frac.push(dist / lens[i]);
      pen = s.at(dist / lens[i]);
      drawing = true;
      dist = 0;
      continue;
    }
    frac.push(1);
    dist -= lens[i];
    if (i < lens.length - 1) {
      if (dist < GAP) {
        // pena melompat ke awal keping berikutnya
        const a = s.at(1);
        const b = sampler(spec.parts[i + 1].d).at(0);
        const k = Easing.inOut(Easing.cubic)(dist / GAP);
        pen = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - Math.sin(k * Math.PI) * 14 };
        dist = 0;
      } else dist -= GAP;
    } else pen = s.at(1);
  }
  return { frac, pen, drawing };
};

const traceProgress = (f: number, end: number) => lerp(0.09, 1, ramp(f, 0, end, Easing.out(Easing.sin)));

/** `at` = paksa frame tertentu (untuk sampul/still). */
export const LineDraw: React.FC<{ spec: LogoSpec; t?: Partial<typeof LINE_DEFAULT>; at?: number }> = ({ spec, t: tIn, at }) => {
  const current = useCurrentFrame();
  const frame = at ?? current;
  const { width, height } = useVideoConfig();
  const T = { ...LINE_DEFAULT, ...tIn };
  const lay = layout(width, height);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const C = spec.colors;

  const prog = traceProgress(frame, T.traceEnd);
  const st = penState(spec, prog);
  const penOn = frame < T.traceEnd + 4 ? 1 - ramp(frame, T.traceEnd - 2, T.traceEnd + 6) : 0;
  const fillT = ramp(frame, T.fillFrom, T.fillTo, Easing.inOut(Easing.quad));
  const strokeFade = 1 - 0.75 * ramp(frame, T.fillTo - 6, T.fillTo + 14);
  const bloom = ramp(frame, T.bloom, T.bloom + 26, OUT);
  const breathe = 1 + Math.sin(frame * 0.07) * 0.006;

  // permukaan "kopi" yang naik
  const level = lerp(206, -8, fillT);
  const amp = 4.5 * Math.sin(fillT * Math.PI) + 0.5;
  let wave = `M -20 260 L -20 ${level}`;
  for (let x = -20; x <= 220; x += 8) wave += ` L ${x} ${(level + Math.sin(x * 0.07 + frame * 0.35) * amp).toFixed(2)}`;
  wave += " L 220 260 Z";
  let crest = "";
  for (let x = -20; x <= 220; x += 8) crest += `${x === -20 ? "M" : "L"} ${x} ${(level + Math.sin(x * 0.07 + frame * 0.35) * amp).toFixed(2)} `;

  // bunga api dari jejak pena
  const sparks: React.ReactNode[] = [];
  for (let k = 1; k <= 18; k++) {
    const f0 = frame - k;
    if (f0 < 0 || f0 > T.traceEnd - 2) continue;
    const p = penState(spec, traceProgress(f0, T.traceEnd)).pen;
    for (let j = 0; j < 2; j++) {
      const sd = f0 * 13 + j * 7;
      const a = random(`a${sd}`) * Math.PI * 2;
      const v = 0.5 + random(`v${sd}`) * 1.3;
      const life = 1 - k / 18;
      sparks.push(
        <circle
          key={`${k}-${j}`}
          cx={p.x + Math.cos(a) * v * k}
          cy={p.y + Math.sin(a) * v * k + 0.035 * k * k}
          r={0.35 + life * 1.1}
          fill={j ? "#fff3d6" : C.accent}
          opacity={life * 0.95}
        />,
      );
    }
  }

  // debu cahaya di latar
  const dust = Array.from({ length: 34 }, (_, i) => {
    const x = random(`dx${i}`) * width;
    const sp = 0.4 + random(`ds${i}`) * 1.1;
    const y = ((random(`dy${i}`) * height - frame * sp * lay.unit * 1.4) % height + height) % height;
    const r = (1.5 + random(`dr${i}`) * 3.5) * lay.unit;
    const tw = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(frame * 0.09 + i));
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", background: C.accent, opacity: tw * 0.55, filter: `blur(${r * 0.6}px)` }} />;
  });

  const unionClip = (
    <clipPath id={`u${id}`}>
      {spec.parts.map((p) => (
        <path key={p.id} d={p.d} />
      ))}
    </clipPath>
  );

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% ${(lay.cy / height) * 100}%, #3a2216 0%, ${C.dark} 62%, #0b0605 100%)`, overflow: "hidden" }}>
      {dust}
      {/* kolam cahaya di belakang logo, mengikuti pena lalu mekar */}
      <div
        style={{
          position: "absolute",
          left: lay.logoLeft + (st.pen.x / BOX) * lay.size * penOn + (lay.size / 2) * (1 - penOn) - lay.size * 0.7,
          top: lay.logoTop + (st.pen.y / BOX) * lay.size * penOn + (lay.size / 2) * (1 - penOn) - lay.size * 0.7,
          width: lay.size * 1.4,
          height: lay.size * 1.4,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${C.accent}55 0%, ${C.accent}00 62%)`,
          opacity: 0.35 + penOn * 0.3 + bloom * 0.35 - ramp(frame, T.bloom + 26, T.bloom + 60) * 0.25,
        }}
      />
      <svg
        width={lay.size}
        height={lay.size}
        viewBox={`0 0 ${BOX} ${BOX}`}
        style={{ position: "absolute", left: lay.logoLeft, top: lay.logoTop, overflow: "visible", transform: `scale(${breathe})` }}
      >
        <defs>
          <filter id={`g${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
          <filter id={`h${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <clipPath id={`w${id}`}>
            <path d={wave} />
          </clipPath>
          {unionClip}
        </defs>
        {/* isi warna yang naik */}
        <g clipPath={`url(#w${id})`}>
          {spec.parts.map((p) => (
            <path key={p.id} d={p.d} fill={p.fillDark} />
          ))}
        </g>
        {/* garis permukaan cairan, hanya di dalam logo */}
        <g clipPath={`url(#u${id})`} opacity={Math.sin(fillT * Math.PI)}>
          <path d={crest} stroke="#fff6e4" strokeWidth={2.2} fill="none" />
        </g>
        {/* mekar cahaya sesudah penuh */}
        <g filter={`url(#h${id})`} opacity={Math.sin(bloom * Math.PI) * 0.8}>
          {spec.parts.map((p) => (
            <path key={p.id} d={p.d} fill={C.accent} />
          ))}
        </g>
        {/* garis bercahaya (kabur) + garis tajam */}
        <g filter={`url(#g${id})`} opacity={strokeFade}>
          {spec.parts.map((p, i) =>
            st.frac[i] > 0 ? (
              <path key={p.id} d={p.d} pathLength={1} strokeDasharray={`${st.frac[i]} 2`} stroke={C.accent} strokeWidth={4.5} fill="none" strokeLinecap="round" />
            ) : null,
          )}
        </g>
        <g opacity={strokeFade}>
          {spec.parts.map((p, i) =>
            st.frac[i] > 0 ? (
              <path key={p.id} d={p.d} pathLength={1} strokeDasharray={`${st.frac[i]} 2`} stroke="#ffe9c4" strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ) : null,
          )}
        </g>
        {/* ujung pena */}
        <g opacity={penOn}>
          {sparks}
          <circle cx={st.pen.x} cy={st.pen.y} r={13} fill={C.accent} opacity={0.35} filter={`url(#h${id})`} />
          <circle cx={st.pen.x} cy={st.pen.y} r={5.5} fill={C.accent} opacity={0.75} filter={`url(#g${id})`} />
          <circle cx={st.pen.x} cy={st.pen.y} r={2.4 + Math.sin(frame * 1.3) * 0.4} fill="#fffaf0" />
          <path
            d={`M ${st.pen.x - 9} ${st.pen.y} L ${st.pen.x + 9} ${st.pen.y} M ${st.pen.x} ${st.pen.y - 9} L ${st.pen.x} ${st.pen.y + 9}`}
            stroke="#fffaf0"
            strokeWidth={0.7}
            opacity={0.7}
            transform={`rotate(${frame * 6} ${st.pen.x} ${st.pen.y})`}
          />
        </g>
        {/* cincin denyut saat penuh */}
        <circle cx={100} cy={100} r={60 + bloom * 70} fill="none" stroke={C.accent} strokeWidth={2 * (1 - bloom)} opacity={(1 - bloom) * (bloom > 0 ? 0.9 : 0)} />
      </svg>
      <Wordmark name={spec.name} tagline={spec.tagline} frame={frame} from={T.name} lay={lay} mode="glow" color={C.light} tagColor={`${C.light}cc`} accent={C.accent} />
      <Grain seed="ld" opacity={0.06} />
    </AbsoluteFill>
  );
};

/** Butiran halus supaya gradasi gelap tidak "banding" dan terasa sinematik. */
export const Grain: React.FC<{ seed: string; opacity: number }> = ({ seed, opacity }) => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / 2);
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <filter id={`grain-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={(f * 7 + seed.length) % 997} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
    </svg>
  );
};

