import React, { useId } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { type Edge, paperRect, poly, type Pt } from "./geom";
import { jitter, rnd, slap, twos } from "./motion";
import { C, STAMP_FONT } from "./palette";

export const sid = (s: string) => "k" + s.replace(/[^a-zA-Z0-9]/g, "");

/**
 * Semua filter gaya ini. Pasang SEKALI di akar komposisi (<KolaseDefs/>); semua SVG dan
 * div di dokumen bisa memakainya lewat url(#kz-...).
 *  kz-fiber  tepi sobekan berbulu (serat kertas putih)
 *  kz-tex    butir kertas di dalam potongan
 *  kz-riso   tinta risograf berbintik (pakai dengan mix-blend-mode: multiply)
 *  kz-stamp  tinta cap karet yang belang
 *  kz-shadow bayangan potongan kertas kecil di dalam SVG (tokoh)
 */
export const KolaseDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="kz-fiber" x="-6%" y="-6%" width="112%" height="112%">
        <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="3" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="kz-tex" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="8" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.08  0 0 0 0 0.05  1.1 0 0 0 -0.42" result="a" />
        <feComposite in="a" in2="SourceGraphic" operator="in" result="sp" />
        <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="5" result="f" />
        <feColorMatrix in="f" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.4 0 0 0 -0.17" result="fa" />
        <feComposite in="fa" in2="SourceGraphic" operator="in" result="fib" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="fib" />
          <feMergeNode in="sp" />
        </feMerge>
      </filter>
      <filter id="kz-riso" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="4" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.2 0 0 0 2.55" result="m" />
        <feComposite in="SourceGraphic" in2="m" operator="in" />
      </filter>
      <filter id="kz-stamp" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="3" seed="11" result="big" />
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="12" result="fine" />
        <feColorMatrix in="big" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4 0 0 0 2.9" result="m1" />
        <feColorMatrix in="fine" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3 0 0 0 2.5" result="m2" />
        <feComposite in="m1" in2="m2" operator="in" result="m" />
        <feDisplacementMap in="SourceGraphic" in2="fine" scale="3" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feComposite in="d" in2="m" operator="in" />
      </filter>
      <filter id="kz-shadow" x="-20%" y="-20%" width="150%" height="150%">
        <feDropShadow dx="3" dy="6" stdDeviation="3" floodColor="#2a1608" floodOpacity="0.38" />
      </filter>
      <filter id="kz-marker" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed="21" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
);

/** Bayangan CSS untuk potongan yang menempel (lift 0) atau terangkat (lift 1). */
export const dropShadow = (lift: number, base = 1) => {
  const dx = (3 + lift * 16) * base, dy = (6 + lift * 30) * base, bl = (3 + lift * 14) * base;
  return `drop-shadow(${dx.toFixed(1)}px ${dy.toFixed(1)}px ${bl.toFixed(1)}px rgba(40,22,8,${(0.42 - lift * 0.15).toFixed(2)}))`;
};

/**
 * Tempat satu benda di halaman: (x,y) = pusat benda, dalam px halaman.
 * at = frame benda "ditempel" (slap + pantul). Tanpa at = sudah menempel dari awal.
 * jit = kuat getar stop-motion (px). shadow=false untuk tinta (cap, spidol).
 */
export const Place: React.FC<{
  x: number; y: number; rot?: number; at?: number; seed?: string; jit?: number; shadow?: boolean;
  scale?: number; children: React.ReactNode; z?: number; style?: React.CSSProperties;
}> = ({ x, y, rot = 0, at, seed = "p", jit = 0.8, shadow = true, scale = 1, children, z, style }) => {
  const frame = useCurrentFrame();
  const sl = at === undefined ? { vis: true, s: 1, rot: 0, lift: 0 } : slap(frame, at, seed);
  if (!sl.vis) return null;
  const j = jitter(frame, seed, jit);
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, zIndex: z,
        transform: `translate(-50%,-50%) translate(${j.x}px,${j.y}px) rotate(${rot + sl.rot + j.r}deg) scale(${sl.s * scale})`,
        filter: shadow ? dropShadow(sl.lift) : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Potongan kertas: sobek (tepi serat putih berbulu) atau digunting (tepi bersih).
 * edges = [atas, kanan, bawah, kiri]. pattern = isi tambahan di dalam potongan (garis, titik).
 * children = isi di atas kertas (teks, gambar), tata letak bebas (position absolute).
 */
export const Scrap: React.FC<{
  w: number; h: number; color: string; seed: string; edges?: readonly Edge[]; amp?: number;
  pattern?: "lines" | "grid" | "dots" | "stripes" | "none"; patternColor?: string;
  children?: React.ReactNode; style?: React.CSSProperties;
}> = ({ w, h, color, seed, edges = ["torn", "torn", "torn", "torn"], amp = 7, pattern = "none", patternColor = "rgba(44,111,214,0.35)", children, style }) => {
  const id = sid(useId());
  const pad = 16;
  const pts = paperRect(w, h, seed, edges, amp);
  const d = poly(pts);
  const torn = edges.includes("torn");
  return (
    <div style={{ position: "relative", width: w, height: h, ...style }}>
      <svg width={w + pad * 2} height={h + pad * 2} style={{ position: "absolute", left: -pad, top: -pad, overflow: "visible" }}>
        <defs>
          <clipPath id={`${id}c`}>
            <path d={d} />
          </clipPath>
        </defs>
        <g transform={`translate(${pad} ${pad})`}>
          {torn && <path d={d} fill={C.white} filter="url(#kz-fiber)" />}
          <path d={d} fill={color} filter="url(#kz-tex)" transform={torn ? "translate(-2.5 -2)" : undefined} />
          {pattern !== "none" && (
            <g clipPath={`url(#${id}c)`} transform={torn ? "translate(-2.5 -2)" : undefined}>
              <Pattern kind={pattern} w={w} h={h} color={patternColor} />
            </g>
          )}
        </g>
      </svg>
      {children}
    </div>
  );
};

const Pattern: React.FC<{ kind: "lines" | "grid" | "dots" | "stripes"; w: number; h: number; color: string }> = ({ kind, w, h, color }) => {
  const els: React.ReactNode[] = [];
  if (kind === "lines" || kind === "grid") {
    for (let y = 46; y < h; y += 44) els.push(<line key={`h${y}`} x1={-10} x2={w + 10} y1={y} y2={y} stroke={color} strokeWidth={2} />);
    if (kind === "lines") els.push(<line key="m" x1={60} x2={60} y1={-10} y2={h + 10} stroke="rgba(255,79,154,0.55)" strokeWidth={2.5} />);
    if (kind === "grid") for (let x = 22; x < w; x += 44) els.push(<line key={`v${x}`} y1={-10} y2={h + 10} x1={x} x2={x} stroke={color} strokeWidth={2} />);
  }
  if (kind === "dots") for (let y = 18; y < h; y += 36) for (let x = (y / 36) % 2 ? 18 : 36; x < w; x += 36) els.push(<circle key={`${x}-${y}`} cx={x} cy={y} r={7} fill={color} />);
  if (kind === "stripes") for (let x = -h; x < w; x += 40) els.push(<line key={x} x1={x} y1={h + 10} x2={x + h + 20} y2={-10} stroke={color} strokeWidth={14} />);
  return <>{els}</>;
};

/** Selotip kertas (masking tape) atau washi bermotif. Ujung digunting zig-zag. */
export const Tape: React.FC<{ w: number; h?: number; kind?: "masking" | "washiPink" | "washiBlue" | "clear"; seed?: string }> = ({ w, h = 54, kind = "masking", seed = "t" }) => {
  const zz = (left: boolean) => {
    const out: string[] = [];
    const n = 5;
    for (let i = 0; i <= n; i++) {
      const y = (i / n) * 100;
      const x = (i % 2 ? 2.2 : 0) + rnd(seed, i + (left ? 0 : 20)) * 1.4;
      out.push(`${left ? x : 100 - x}% ${left ? y : 100 - y}%`);
    }
    return out;
  };
  const bg: Record<string, string> = {
    masking: "rgba(236,222,180,0.86)",
    clear: "rgba(255,255,255,0.32)",
    washiPink: `repeating-linear-gradient(90deg, rgba(255,79,154,0.82) 0 14px, rgba(255,240,246,0.82) 14px 28px)`,
    washiBlue: `radial-gradient(circle, rgba(255,253,247,0.95) 5px, transparent 6px) 0 0/26px 26px, rgba(44,111,214,0.78)`,
  };
  return (
    <div
      style={{
        width: w, height: h, background: bg[kind],
        clipPath: `polygon(${[...zz(true), ...zz(false)].join(",")})`,
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.15)",
      }}
    >
      <div style={{ width: "100%", height: "100%", background: "repeating-linear-gradient(90deg, rgba(0,0,0,0.035) 0 2px, transparent 2px 7px)" }} />
    </div>
  );
};

/** Staples: kawat logam dengan dua kaki menembus kertas. */
export const Staple: React.FC<{ w?: number }> = ({ w = 74 }) => (
  <svg width={w + 8} height={18} style={{ overflow: "visible" }}>
    <circle cx={5} cy={9} r={3.4} fill="#3a3a3e" />
    <circle cx={w + 3} cy={9} r={3.4} fill="#3a3a3e" />
    <rect x={4} y={5.5} width={w} height={7} rx={3.5} fill="#8E9299" />
    <rect x={6} y={6.5} width={w - 4} height={2.4} rx={1.2} fill="#E4E7EC" />
  </svg>
);

/** Cap karet: tulisan dalam bingkai, tinta belang, ditekan (thump) di frame at. */
export const Stamp: React.FC<{
  lines: readonly string[]; at: number; color?: string; size?: number; shape?: "rect" | "circle"; rot?: number;
}> = ({ lines, at, color = C.stampRed, size = 64, shape = "rect", rot = -8 }) => {
  const frame = useCurrentFrame();
  const f = twos(frame) - at;
  if (f < 0) return null;
  const s = f < 2 ? 1.18 : f < 4 ? 0.97 : 1;
  const lh = size * 1.05;
  const maxLen = Math.max(...lines.map((l) => l.length));
  const w = shape === "circle" ? Math.max(maxLen * size * 0.7, lines.length * lh) + 80 : maxLen * size * 0.72 + 70;
  const h = shape === "circle" ? w : lines.length * lh + 50;
  return (
    <div style={{ transform: `rotate(${rot}deg) scale(${s})`, mixBlendMode: "multiply", opacity: f < 2 ? 0.75 : 0.92 }}>
      <svg width={w} height={h} style={{ overflow: "visible" }}>
        <g filter="url(#kz-stamp)">
          {shape === "rect" ? (
            <>
              <rect x={6} y={6} width={w - 12} height={h - 12} rx={14} fill="none" stroke={color} strokeWidth={9} />
              <rect x={18} y={18} width={w - 36} height={h - 36} rx={8} fill="none" stroke={color} strokeWidth={3} />
            </>
          ) : (
            <>
              <circle cx={w / 2} cy={h / 2} r={w / 2 - 6} fill="none" stroke={color} strokeWidth={9} />
              <circle cx={w / 2} cy={h / 2} r={w / 2 - 20} fill="none" stroke={color} strokeWidth={3} />
            </>
          )}
          {lines.map((l, i) => (
            <text
              key={i} x={w / 2} y={h / 2 + (i - (lines.length - 1) / 2) * lh + size * 0.36}
              textAnchor="middle" fontFamily={STAMP_FONT} fontSize={size} fill={color} letterSpacing={2}
            >
              {l}
            </text>
          ))}
        </g>
      </svg>
    </div>
  );
};

/** Grup cetak risograf: tinta berbintik, ditumpuk multiply. Taruh bentuk SVG di dalamnya. */
export const Riso: React.FC<{ children: React.ReactNode; dx?: number; dy?: number }> = ({ children, dx = 0, dy = 0 }) => (
  <g style={{ mixBlendMode: "multiply" }} filter="url(#kz-riso)" transform={dx || dy ? `translate(${dx} ${dy})` : undefined}>
    {children}
  </g>
);

/**
 * Meja flat-lay: alas potong hijau bergaris kisi + angka penggaris, sisa potongan kertas,
 * pensil, dan klip kertas di tepi. Dipakai di belakang semua halaman.
 */
export const Desk: React.FC = () => {
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= 1300; x += 50) lines.push(<line key={`x${x}`} x1={x} x2={x} y1={0} y2={2200} stroke={C.matLine} strokeWidth={x % 250 === 0 ? 3 : 1.2} />);
  for (let y = 0; y <= 2200; y += 50) lines.push(<line key={`y${y}`} y1={y} y2={y} x1={0} x2={1300} stroke={C.matLine} strokeWidth={y % 250 === 0 ? 3 : 1.2} />);
  const nums: React.ReactNode[] = [];
  for (let i = 1; i < 26; i++) nums.push(<text key={i} x={i * 50 + 3} y={30} fontSize={16} fill={C.matText} fontFamily="monospace">{i}</text>);
  for (let i = 1; i < 44; i++) nums.push(<text key={`v${i}`} x={8} y={i * 50 - 4} fontSize={16} fill={C.matText} fontFamily="monospace">{i}</text>);
  return (
    <AbsoluteFill style={{ background: C.mat }}>
      <svg width={1300} height={2200} style={{ position: "absolute", left: -110, top: -140 }}>
        <rect width={1300} height={2200} fill={C.mat} filter="url(#kz-tex)" />
        {lines}
        <line x1={0} y1={600} x2={1300} y2={1350} stroke={C.matLine} strokeWidth={1.5} strokeDasharray="10 8" />
        <line x1={0} y1={1600} x2={1300} y2={850} stroke={C.matLine} strokeWidth={1.5} strokeDasharray="10 8" />
        {nums}
      </svg>
    </AbsoluteFill>
  );
};

/** Sisa potongan dan alat di meja (di bawah halaman, mengintip di tepi). */
export const DeskClutter: React.FC = () => (
  <>
    <Place x={70} y={250} rot={-24} seed="dc1" jit={0.3}>
      <Scrap w={170} h={120} color={C.pink} seed="dc1" />
    </Place>
    <Place x={1020} y={1700} rot={18} seed="dc2" jit={0.3}>
      <Scrap w={190} h={150} color={C.yellow} seed="dc2" pattern="dots" patternColor="rgba(255,79,154,0.5)" />
    </Place>
    <Place x={1030} y={180} rot={60} seed="dc3" jit={0.3}>
      <Pencil len={360} />
    </Place>
    <Place x={50} y={1800} rot={-12} seed="dc4" jit={0.3}>
      <Scrap w={200} h={140} color={C.blue} seed="dc4" />
    </Place>
  </>
);

/** Pensil kuning bersegi, ujung runcing, penghapus pink. (0,0) di kiri atas, horizontal, ujung di kanan. */
export const Pencil: React.FC<{ len?: number; w?: number }> = ({ len = 300, w = 30 }) => (
  <svg width={len} height={w} style={{ overflow: "visible", display: "block" }}>
    <rect x={0} y={0} width={34} height={w} rx={6} fill={C.pink} />
    <rect x={30} y={-1} width={22} height={w + 2} fill="#B9BCC2" />
    <line x1={36} x2={36} y1={0} y2={w} stroke="#8E9299" strokeWidth={2} />
    <line x1={44} x2={44} y1={0} y2={w} stroke="#8E9299" strokeWidth={2} />
    <rect x={52} y={0} width={len - 52 - 60} height={w} fill={C.yellow} />
    <rect x={52} y={w * 0.36} width={len - 52 - 60} height={w * 0.28} fill="#F2B92B" />
    <path d={`M${len - 60} 0 L${len - 6} ${w / 2 - 3} L${len - 6} ${w / 2 + 3} L${len - 60} ${w} Z`} fill="#E9C9A0" />
    <path d={`M${len - 22} ${w / 2 - 8} L${len} ${w / 2} L${len - 22} ${w / 2 + 8} Z`} fill={C.toner} />
  </svg>
);

/** Partikel hitam fotokopi di seluruh layar, berganti tiap 2 frame, plus garis gores mesin fotokopi. */
export const Toner: React.FC<{ streakSeed?: string }> = ({ streakSeed = "st" }) => {
  const frame = useCurrentFrame();
  const s = Math.floor(frame / 2) % 50;
  const xs: Pt[] = [0, 1, 2].map((i) => [80 + rnd(streakSeed, i) * 920, 0.25 + rnd(streakSeed, i + 9) * 0.4]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920}>
        <defs>
          <filter id={`kz-toner${s}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed={s + 1} result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.11  0 0 0 0 0.1  0 0 0 0 0.1  14 0 0 0 -9.3" />
          </filter>
        </defs>
        <rect width={1080} height={1920} filter={`url(#kz-toner${s})`} opacity={0.75} />
        {xs.map(([x, o], i) => (
          <rect key={i} x={x + (rnd(streakSeed, s + i * 50) - 0.5) * 3} y={0} width={2 + i} height={1920} fill={C.toner} opacity={o * 0.18} />
        ))}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(20,16,10,0.28) 100%)" }} />
    </AbsoluteFill>
  );
};

/**
 * Halaman zine (kertas fotokopi A5 yang dipotong), dengan butir kertas, pinggir agak gelap
 * khas fotokopi, garis lipatan, dan nomor halaman ketikan. Anak-anak diletakkan dengan <Place>.
 */
export const PW = 980;
export const PH = 1770;
export const PageSheet: React.FC<{ tint?: string; num?: string; children?: React.ReactNode }> = ({ tint = C.paper, num, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, background: tint, overflow: "hidden" }}>
    <svg width={PW} height={PH} style={{ position: "absolute", left: 0, top: 0 }}>
      <rect width={PW} height={PH} fill={tint} filter="url(#kz-tex)" />
    </svg>
    <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 70px rgba(60,50,30,0.30), inset 0 0 12px rgba(30,24,16,0.35)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: PH / 2 - 1, height: 2, background: "rgba(80,70,50,0.10)" }} />
    {children}
    {num && (
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: "monospace", fontSize: 26, color: "rgba(29,27,27,0.6)" }}>
        — {num} —
      </div>
    )}
  </div>
);
