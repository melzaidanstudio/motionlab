import React, { useMemo } from "react";
import { rnd } from "./motion";
import { usePaperStyle } from "./Paper";
import { useTheme } from "./theme";

/** Segel lilin: tepi tidak rata, cincin cap, monogram timbul, kilap bergerak, retak bergerigi. */
const sealOutline = (r: number, seed: string): string => {
  let d = "";
  const N = 30;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const k = 1 + (rnd(`${seed}${i % N}`) - 0.5) * 0.12 + Math.sin(i * 2.3) * 0.025;
    d += `${i === 0 ? "M" : "L"}${(Math.cos(a) * r * k).toFixed(1)} ${(Math.sin(a) * r * k).toFixed(1)} `;
  }
  return d + "Z";
};
const crackPts = (r: number): [number, number][] => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 9; i++) {
    const x = -r * 1.2 + (i / 9) * r * 2.4;
    pts.push([x, (i % 2 === 0 ? -1 : 1) * r * 0.07 + (rnd(`ck${i}`) - 0.5) * r * 0.08]);
  }
  return pts;
};

export const WaxSeal: React.FC<{
  r: number;
  monogram: string;
  crack: number;
  half: "top" | "bottom" | "whole";
  shine: number;
}> = ({ r, monogram, crack, half, shine }) => {
  const { c, f } = useTheme();
  const outline = useMemo(() => sealOutline(r, "seal"), [r]);
  const pts = crackPts(r);
  const crackD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]} ${p[1]}`).join(" ");
  const big = r * 1.6;
  const topClip = `M${-big} ${-big} L${big} ${-big} L${big} ${pts[pts.length - 1][1]} ` + [...pts].reverse().map((p) => `L${p[0]} ${p[1]}`).join(" ") + " Z";
  const botClip = `M${-big} ${big} L${big} ${big} L${big} ${pts[pts.length - 1][1]} ` + [...pts].reverse().map((p) => `L${p[0]} ${p[1]}`).join(" ") + " Z";
  const cid = `seal-${half}`;
  const S = r * 2.6;
  return (
    <svg width={S} height={S} viewBox={`${-S / 2} ${-S / 2} ${S} ${S}`} style={{ position: "absolute", left: -S / 2, top: -S / 2, overflow: "visible" }}>
      <defs>
        <radialGradient id={`${cid}-g`} cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor={c.wax} />
          <stop offset="0.7" stopColor={c.wax} />
          <stop offset="1" stopColor={c.waxDeep} />
        </radialGradient>
        <clipPath id={`${cid}-c`}>
          <path d={half === "top" ? topClip : half === "bottom" ? botClip : `M${-big} ${-big} H${big} V${big} H${-big} Z`} />
        </clipPath>
        <filter id={`${cid}-sh`} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#000" floodOpacity="0.35" />
        </filter>
      </defs>
      <g clipPath={`url(#${cid}-c)`} filter={`url(#${cid}-sh)`}>
        <path d={outline} fill={`url(#${cid}-g)`} />
        <circle r={r * 0.74} fill="none" stroke={c.waxDeep} strokeWidth={r * 0.07} opacity={0.6} />
        <circle r={r * 0.74} cy={-1.5} fill="none" stroke="#fff" strokeWidth={r * 0.025} opacity={0.18} />
        {/* monogram timbul: bayang gelap di bawah, sorot terang di atas */}
        <text y={r * 0.2} textAnchor="middle" fontFamily={f.script} fontSize={r * 0.82} fill={c.waxDeep} opacity={0.75} transform="translate(1.5 2)">
          {monogram}
        </text>
        <text y={r * 0.2} textAnchor="middle" fontFamily={f.script} fontSize={r * 0.82} fill="#fff" opacity={0.28} transform="translate(-1 -1.2)">
          {monogram}
        </text>
        <text y={r * 0.2} textAnchor="middle" fontFamily={f.script} fontSize={r * 0.82} fill={c.wax}>
          {monogram}
        </text>
        {/* kilap lilin bergeser pelan */}
        <ellipse cx={-r * 0.35 + shine * r * 0.25} cy={-r * 0.45} rx={r * 0.3} ry={r * 0.12} fill="#fff" opacity={0.32} transform={`rotate(-28 ${-r * 0.35} ${-r * 0.45})`} />
        {crack > 0 ? (
          <path d={crackD} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crack} stroke={c.waxDeep} strokeWidth={r * 0.06} fill="none" strokeLinejoin="round" />
        ) : null}
      </g>
    </svg>
  );
};

/**
 * Amplop dilihat dari belakang (sisi tutup). `open` 0..1 memutar tutup 180 derajat ke atas.
 * `children` = kartu, diletakkan di antara pelapis dalam dan kantong depan (koordinat amplop).
 */
export const Envelope: React.FC<{
  width: number;
  height: number;
  open: number;
  crack: number;
  shine: number;
  monogram: string;
  children?: React.ReactNode;
}> = ({ width: W, height: H, open, crack, shine, monogram, children }) => {
  const { c } = useTheme();
  const outer = usePaperStyle(c.envelope);
  const linerPaper = usePaperStyle(c.liner);
  const flapH = H * 0.6;
  const vY = H * 0.5;
  const angle = open * 180;
  const flapBehind = angle > 90;
  const sealR = W * 0.085;
  const liner: React.CSSProperties = {
    ...linerPaper,
    backgroundImage: `radial-gradient(circle at 50% 50%, ${c.gold[1]} 0 2.4px, transparent 3px), radial-gradient(circle at 50% 50%, ${c.leaf} 0 1.6px, transparent 2.2px), ${linerPaper.backgroundImage}`,
    backgroundSize: `44px 44px, 44px 44px, ${linerPaper.backgroundSize}`,
    backgroundPosition: "0 0, 22px 22px, 0 0",
  };

  const flap = (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: W,
        height: flapH,
        transformOrigin: "50% 0",
        transform: `perspective(1800px) rotateX(${angle}deg)`,
        transformStyle: "preserve-3d",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
          backfaceVisibility: "hidden",
          ...outer,
        }}
      >
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(255,255,255,0.12), rgba(0,0,0,0.1))` }} />
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
          backfaceVisibility: "hidden",
          transform: "rotateX(180deg)",
          ...liner,
        }}
      />
      <div style={{ position: "absolute", left: W / 2, top: flapH, backfaceVisibility: "hidden" }}>
        <WaxSeal r={sealR} monogram={monogram} crack={crack} half="top" shine={shine} />
      </div>
    </div>
  );

  return (
    <div style={{ position: "absolute", width: W, height: H }}>
      {/* bayangan amplop di atas linen */}
      <div style={{ position: "absolute", inset: 8, boxShadow: "0 30px 60px rgba(0,0,0,0.45), 0 6px 12px rgba(0,0,0,0.3)" }} />
      {flapBehind ? flap : null}
      {/* bagian dalam belakang (pelapis bermotif) */}
      <div style={{ position: "absolute", inset: 0, ...liner }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.22), rgba(0,0,0,0) 40%)" }} />
      </div>
      {children}
      {/* kantong depan: lipatan sisi + lipatan bawah */}
      <div style={{ position: "absolute", inset: 0, clipPath: `polygon(0 0, 50% ${(vY / H) * 100}%, 100% 0, 100% 100%, 0 100%)`, ...outer }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <polygon points={`0,0 ${W / 2},${vY} 0,${H}`} fill="#fff" opacity={0.1} />
          <polygon points={`${W},0 ${W / 2},${vY} ${W},${H}`} fill="#000" opacity={0.06} />
          <polygon points={`0,${H} ${W / 2},${H * 0.44} ${W},${H}`} fill={c.envelopeShade} opacity={0.45} />
          <polyline points={`0,${H} ${W / 2},${H * 0.44} ${W},${H}`} fill="none" stroke="#000" strokeOpacity={0.12} strokeWidth={2} />
          <polyline points={`0,0 ${W / 2},${vY} ${W},0`} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} />
        </svg>
        <div style={{ position: "absolute", left: W / 2, top: flapH }}>
          <WaxSeal r={sealR} monogram={monogram} crack={crack} half="bottom" shine={shine} />
        </div>
      </div>
      {flapBehind ? null : (
        <>
          {/* bayangan tutup di atas kantong */}
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: flapH + 14, clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: "rgba(0,0,0,0.16)", filter: "blur(6px)", opacity: 1 - open * 2 }} />
          {flap}
        </>
      )}
    </div>
  );
};
