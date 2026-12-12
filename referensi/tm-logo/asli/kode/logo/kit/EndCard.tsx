/**
 * KARTU PENUTUP (outro): logo + nama + tagline + akun sosial + situs. Dipakai di akhir video apa pun.
 * Logo turun pelan dan "mendarat", uap tipis naik dari cangkir (atau dari keping `steamFrom`), sapuan cahaya,
 * baris kontak masuk satu per satu sebagai kapsul. Latar kertas terang dengan pita aksen di bawah.
 */
import React, { useId } from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, SANS } from "./fonts";
import { Grain } from "./LineDraw";
import { BOX, lerp, OUT, ramp, sampler, type LogoSpec } from "./spec";

const IconAt: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
    <circle cx="12" cy="12" r="3.6" />
    <path d="M15.6 9.5 V13.4 C15.6 15.6 18.8 15.8 19.6 13.6 C21 9.2 18 3.8 12 3.8 C7.4 3.8 3.8 7.4 3.8 12 C3.8 16.6 7.4 20.2 12 20.2 C13.8 20.2 15.3 19.7 16.6 18.8" />
  </svg>
);

const IconGlobe: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12 H21 M12 3 C8 7 8 17 12 21 M12 3 C16 7 16 17 12 21" />
  </svg>
);

export const EndCard: React.FC<{ spec: LogoSpec; steamFrom?: string }> = ({ spec, steamFrom = "cangkir" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const C = spec.colors;
  const u = Math.min(width, height) / 1080;
  const portrait = height > width;
  const logo = (portrait ? 560 : 380) * u;
  const nameSize = Math.max(132 * u, 60);
  const tagSize = Math.max(44 * u, 30);
  const rowSize = Math.max(50 * u, 30);
  const blockH = logo + nameSize * 1.3 + tagSize * 1.6 + 110 * u + rowSize * 2 * 2.4;
  const top = (height - blockH) / 2 + (portrait ? 30 * u : 0);

  const land = ramp(frame, 0, 22, OUT);
  const logoY = top + lerp(-60 * u, 0, land);
  const sweep = ramp(frame, 26, 52, Easing.inOut(Easing.quad));
  const nameT = ramp(frame, 8, 26, OUT);
  const tagT = ramp(frame, 16, 32, OUT);
  const lineT = ramp(frame, 20, 40, OUT);
  const rows = [
    { icon: <IconAt size={rowSize * 1.05} color={C.paper} />, text: spec.social, at: 28 },
    { icon: <IconGlobe size={rowSize * 1.05} color={C.paper} />, text: spec.website, at: 36 },
  ];

  const cup = spec.parts.find((p) => p.id === steamFrom) ?? spec.parts[spec.parts.length - 1];
  const cb = sampler(cup.d).bbox;
  const wisps = [-0.3, 0.3].map((k, i) => {
    const x = cb.cx + k * cb.w;
    const y0 = cb.y - 4;
    const d = `M ${x} ${y0} C ${x - 6} ${y0 - 8} ${x + 6} ${y0 - 16} ${x} ${y0 - 24} C ${x - 5} ${y0 - 30} ${x + 4} ${y0 - 34} ${x} ${y0 - 38}`;
    const ph = (frame * 0.022 + i * 0.33) % 1;
    return (
      <path
        key={i}
        d={d}
        pathLength={1}
        stroke={C.ink}
        strokeOpacity={0.28 * ramp(frame, 10, 30)}
        strokeWidth={2.6}
        strokeLinecap="round"
        fill="none"
        strokeDasharray="0.28 0.72"
        strokeDashoffset={-ph + 0.3}
      />
    );
  });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% 38%, #fbf5ea 0%, ${C.paper} 60%, #e5d3b6 100%)`, overflow: "hidden" }}>
      {/* pita aksen di bawah */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: height * 0.07, background: C.ink, transform: `translateY(${(1 - ramp(frame, 4, 24, OUT)) * 100}%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: height * 0.07, height: 10 * u, background: C.accent, transform: `scaleX(${ramp(frame, 10, 34, OUT)})` }} />
      {/* bayangan logo */}
      <div
        style={{
          position: "absolute",
          left: width / 2 - logo * 0.42,
          top: top + logo * 0.93,
          width: logo * 0.84,
          height: logo * 0.1,
          borderRadius: "50%",
          background: `radial-gradient(ellipse, ${C.ink}40 0%, ${C.ink}00 70%)`,
          opacity: land,
        }}
      />
      <svg width={logo} height={logo} viewBox={`0 0 ${BOX} ${BOX}`} style={{ position: "absolute", left: width / 2 - logo / 2, top: logoY, overflow: "visible", opacity: ramp(frame, 0, 10) }}>
        <defs>
          <clipPath id={`c${id}`}>
            {spec.parts.map((p) => (
              <path key={p.id} d={p.d} />
            ))}
          </clipPath>
          <linearGradient id={`s${id}`} x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {wisps}
        {spec.parts.map((p) => (
          <path key={p.id} d={p.d} fill={p.fill} />
        ))}
        <g clipPath={`url(#c${id})`}>
          <rect x={lerp(-140, 230, sweep)} y={-40} width={70} height={300} fill={`url(#s${id})`} transform="rotate(20 100 100)" />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: top + logo + 10 * u,
          textAlign: "center",
          fontFamily: BRAND,
          fontWeight: 600,
          fontSize: nameSize,
          lineHeight: 1.2,
          color: C.ink,
          opacity: nameT,
          transform: `translateY(${(1 - nameT) * 30}px)`,
          letterSpacing: -nameSize * 0.01,
        }}
      >
        {spec.name}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: top + logo + 10 * u + nameSize * 1.3,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: tagSize,
          color: `${C.ink}cc`,
          letterSpacing: tagSize * 0.05,
          opacity: tagT,
        }}
      >
        {spec.tagline}
      </div>
      {/* garis pemisah dengan daun kecil */}
      <div style={{ position: "absolute", left: width / 2 - 170 * u * lineT, width: 340 * u * lineT, top: top + logo + nameSize * 1.3 + tagSize * 1.6 + 40 * u, height: 3 * u, background: `${C.ink}55` }} />
      <svg width={36 * u} height={36 * u} viewBox="0 0 20 20" style={{ position: "absolute", left: width / 2 - 18 * u, top: top + logo + nameSize * 1.3 + tagSize * 1.6 + 23 * u, transform: `scale(${lineT}) rotate(${(1 - lineT) * -90}deg)` }}>
        <circle cx="10" cy="10" r="9" fill={C.paper} />
        <path d="M5 14 C6 7 10 4 15 4 C15 10 11 14 5 14 Z" fill={spec.parts[0].fill} />
      </svg>
      {rows.map((r, i) => {
        const t = ramp(frame, r.at, r.at + 16, Easing.out(Easing.back(1.4)));
        const y = top + logo + nameSize * 1.3 + tagSize * 1.6 + 100 * u + i * rowSize * 2.4;
        return (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: ramp(frame, r.at, r.at + 8), transform: `translateX(${(1 - t) * (i ? 1 : -1) * 80 * u}px)` }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: rowSize * 0.5,
                padding: `${rowSize * 0.32}px ${rowSize * 0.75}px ${rowSize * 0.32}px ${rowSize * 0.4}px`,
                borderRadius: rowSize * 2,
                background: i ? C.ink : spec.parts[0].fill,
                boxShadow: `0 ${8 * u}px ${20 * u}px ${C.ink}33`,
              }}
            >
              <div style={{ width: rowSize * 1.5, height: rowSize * 1.5, borderRadius: "50%", background: "rgba(255,255,255,0.14)", display: "flex", alignItems: "center", justifyContent: "center" }}>{r.icon}</div>
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: rowSize, color: C.paper, letterSpacing: rowSize * 0.01 }}>{r.text}</span>
            </div>
          </div>
        );
      })}
      <Grain seed="ec" opacity={0.07} />
    </AbsoluteFill>
  );
};
