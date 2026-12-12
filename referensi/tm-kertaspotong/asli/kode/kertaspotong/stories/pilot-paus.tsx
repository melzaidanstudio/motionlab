/**
 * Kertas Potong Berlapis — pilot "Nelayan kecil dan paus".
 * Diorama kertas: tiap lapis = satu lembar kertas datar dengan tepi potong tangan (displacement),
 * serat kertas (feTurbulence dikali warna), bayangan lembut ke lapis di belakangnya, dan kabut
 * yang makin pucat untuk lapis yang makin jauh. Kamera mendorong pelan menembus lapisan (paralaks).
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { lerp, ramp } from "../../../core/ease";

export const PILOT_FRAMES = 270;

const HAND = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;

const W = 1080;
const H = 1920;
const WL = 640; // garis permukaan laut

// ---------- palet ----------
const C = {
  sky0: "#FBEFE2",
  sky1: "#F6E2CE",
  sun: "#F7C9A0",
  sunHalo: "#FADDC2",
  cloud: "#FFF6EC",
  cloud2: "#F8E6D4",
  island: "#C7DCD6",
  island2: "#B3CEC9",
  water0: "#D3E8E5",
  water1: "#A9CDD0",
  water2: "#86B2BA",
  wave0: "#C3DFDB",
  wave1: "#A2CACA",
  wave2: "#78AAB1",
  far: "#B4D1D3",
  far2: "#A0C3C8",
  mid: "#86ACB6",
  mid2: "#7299A5",
  near: "#557F8D",
  near2: "#46707E",
  fg: "#2E5664",
  fg2: "#244653",
  whale: "#45707F",
  whaleBelly: "#CFE1DF",
  whaleFin: "#7FA8B2",
  jelly: "#EE8357",
  jellyIn: "#F6A878",
  jellyRim: "#F9C9A0",
  jellyArm: "#E66F45",
  fish: "#F2AE7C",
  fish2: "#F7CDA6",
  wood: "#C8764A",
  wood2: "#E3A06B",
  woodDark: "#9C5535",
  skin: "#E5AF86",
  shirt: "#F1DDBB",
  pants: "#4A6C7A",
  hat: "#E8C27D",
  hatDark: "#C99A55",
  ink: "#2A3A40",
  rope: "#E4CFA3",
  snow: "#F5FBF8",
};

// ---------- util deterministik ----------
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
type P = { x: number; y: number };
const rot = (p: P, c: P, deg: number): P => {
  const r = (deg * Math.PI) / 180;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return { x: c.x + dx * Math.cos(r) - dy * Math.sin(r), y: c.y + dx * Math.sin(r) + dy * Math.cos(r) };
};
const ik = (s: P, h: P, l1: number, l2: number, bend: number): { e: P; h: P } => {
  const dx = h.x - s.x;
  const dy = h.y - s.y;
  let d = Math.hypot(dx, dy);
  const a = Math.atan2(dy, dx);
  d = Math.min(Math.max(d, 1), l1 + l2 - 0.5);
  const c = Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const ang = a + bend * Math.acos(c);
  return {
    e: { x: s.x + l1 * Math.cos(ang), y: s.y + l1 * Math.sin(ang) },
    h: { x: s.x + d * Math.cos(a), y: s.y + d * Math.sin(a) },
  };
};
const smooth = (t: number) => t * t * (3 - 2 * t);

// ---------- lembar kertas ----------
type Region = { x: number; y: number; w: number; h: number };
const FULL: Region = { x: -80, y: -80, w: W + 160, h: H + 160 };


const Paper: React.FC<{
  id: string;
  seed?: number;
  rough?: number;
  shadow?: number;
  shadowOp?: number;
  haze?: number;
  hazeColor?: string;
  region?: Region;
  edge?: number;
  children: React.ReactNode;
}> = ({ id, seed = 1, rough = 7, shadow = 10, shadowOp = 0.38, haze = 0, hazeColor = C.water1, region = FULL, edge = 0.35, children }) => {
  const fid = `pp-${id}`;
  return (
    <g>
      <defs>
        <filter
          id={fid}
          filterUnits="userSpaceOnUse"
          x={region.x}
          y={region.y}
          width={region.w}
          height={region.h}
          colorInterpolationFilters="sRGB"
        >
          {/* tepi potong tangan */}
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={2} seed={seed} result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale={rough} xChannelSelector="R" yChannelSelector="G" result="cut" />
          {/* serat kertas */}
          <feTurbulence type="fractalNoise" baseFrequency="0.85 0.55" numOctaves={3} seed={seed + 11} result="fib" />
          <feColorMatrix
            in="fib"
            type="matrix"
            values="0.17 0.17 0.17 0 0.76  0.17 0.17 0.17 0 0.76  0.17 0.17 0.17 0 0.76  0 0 0 0 1"
            result="fibG"
          />
          <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves={2} seed={seed + 23} result="mot" />
          <feColorMatrix
            in="mot"
            type="matrix"
            values="0.12 0.12 0.12 0 0.83  0.12 0.12 0.12 0 0.83  0.12 0.12 0.12 0 0.83  0 0 0 0 1"
            result="motG"
          />
          <feComposite in="cut" in2="fibG" operator="arithmetic" k1={1} result="t1" />
          <feComposite in="t1" in2="motG" operator="arithmetic" k1={1} result="tex" />
          {/* kabut kedalaman */}
          <feFlood floodColor={hazeColor} floodOpacity={haze} result="hz" />
          <feComposite in="hz" in2="cut" operator="in" result="hzc" />
          {/* sorot tepi atas (tebal kertas) */}
          <feOffset in="cut" dy={2.5} result="cutS" />
          <feComposite in="cut" in2="cutS" operator="out" result="edgeA" />
          <feFlood floodColor="#FFFFFF" floodOpacity={edge} result="wf" />
          <feComposite in="wf" in2="edgeA" operator="in" result="edgeW" />
          {/* bayangan ke lapis belakang */}
          <feGaussianBlur in="cut" stdDeviation={shadow} result="bl" />
          <feFlood floodColor="#0E3442" floodOpacity={shadowOp} result="sc" />
          <feComposite in="sc" in2="bl" operator="in" result="shA" />
          <feOffset in="shA" dx={shadow * 0.25} dy={shadow * 0.75} result="sh" />
          <feMerge>
            <feMergeNode in="sh" />
            <feMergeNode in="tex" />
            <feMergeNode in="hzc" />
            <feMergeNode in="edgeW" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>{children}</g>
    </g>
  );
};


// ---------- bentuk ----------
const waveStrip = (base: number, thick: number, amp: number, k: number, ph: number, f: number, spd: number) => {
  const pts: string[] = [];
  for (let x = -120; x <= W + 120; x += 24) {
    const y = base + amp * Math.sin(x * k + ph + f * spd) + amp * 0.35 * Math.sin(x * k * 2.3 + ph * 1.7 - f * spd * 0.7);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  for (let x = W + 120; x >= -120; x -= 40) {
    const y = base + thick + amp * 0.5 * Math.sin(x * k * 0.8 + ph + 1 + f * spd * 0.8);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
};

/** Punggung bukit/batu bergerigi: tepi atas acak deterministik, isi sampai bawah. */
const ridge = (y0: number, amp: number, step: number, seed: number, x0 = -100, x1 = W + 100, bottom = H + 100) => {
  const pts: string[] = [];
  let i = 0;
  for (let x = x0; x <= x1; x += step) {
    const y = y0 - amp * (0.5 + 0.5 * Math.sin(x * 0.006 + seed)) - amp * 0.45 * hash(seed * 31 + i);
    pts.push(`${x},${y.toFixed(1)}`);
    i++;
  }
  return `M ${x0},${bottom} L ${pts.join(" L ")} L ${x1},${bottom} Z`;
};

/** Tebing samping: kolom batu dengan tepi bergerigi. side -1 kiri, 1 kanan. */
const cliff = (side: number, top: number, width: number, seed: number) => {
  const pts: string[] = [];
  const edgeX = (y: number, i: number) => {
    const w = width * (0.75 + 0.25 * Math.sin(y * 0.004 + seed)) + 40 * hash(seed + i * 7.3);
    return side < 0 ? w : W - w;
  };
  const outer = side < 0 ? -120 : W + 120;
  pts.push(`${outer},${top + 60}`);
  let i = 0;
  // puncak membulat
  for (let y = top; y <= H + 100; y += 70) {
    const x = edgeX(y, i);
    const xx = y === top ? lerp(outer, x, 0.75) : x;
    pts.push(`${xx.toFixed(1)},${y}`);
    i++;
  }
  pts.push(`${outer},${H + 100}`);
  return `M ${pts.join(" L ")} Z`;
};

/** Rumput laut / kelp: pita meruncing dengan daun-daun, bergoyang. */
const Kelp: React.FC<{ x: number; base: number; h: number; w: number; sway: number; color: string; leaves?: number; seed: number }> = ({
  x,
  base,
  h,
  w,
  sway,
  color,
  leaves = 7,
  seed,
}) => {
  const N = 14;
  const center: P[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    center.push({ x: x + sway * t * t * 1.2 + Math.sin(t * 3 + seed) * 14 * t, y: base - h * t });
  }
  const left: string[] = [];
  const right: string[] = [];
  center.forEach((p, i) => {
    const t = i / N;
    const ww = w * (1 - t * 0.82);
    left.push(`${(p.x - ww / 2).toFixed(1)},${p.y.toFixed(1)}`);
    right.unshift(`${(p.x + ww / 2).toFixed(1)},${p.y.toFixed(1)}`);
  });
  const stem = `M ${left.join(" L ")} L ${right.join(" L ")} Z`;
  const leafEls: React.ReactNode[] = [];
  for (let j = 0; j < leaves; j++) {
    const t = 0.18 + (0.78 * j) / leaves;
    const idx = Math.min(N - 1, Math.floor(t * N));
    const p = center[idx];
    const side = j % 2 === 0 ? 1 : -1;
    const len = (h * 0.2) * (1 - t * 0.5) * (0.8 + 0.4 * hash(seed + j));
    const ang = side * (48 - 18 * t) + sway * 0.09;
    leafEls.push(
      <path
        key={j}
        transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(ang - 90 * 0).toFixed(1)})`}
        d={`M 0 0 C ${side * len * 0.15} ${-len * 0.25} ${side * len * 0.35} ${-len * 0.7} 0 ${-len} C ${-side * len * 0.15} ${-len * 0.6} ${-side * len * 0.05} ${-len * 0.25} 0 0 Z`}
        fill={color}
      />,
    );
  }
  return (
    <g>
      <path d={stem} fill={color} />
      {leafEls}
    </g>
  );
};

/** Rumput laut bercabang (seperti siluet referensi). */
const SeaFan: React.FC<{ x: number; base: number; h: number; sway: number; color: string; seed: number }> = ({ x, base, h, sway, color, seed }) => {
  const branches: React.ReactNode[] = [];
  const grow = (p: P, ang: number, len: number, wid: number, depth: number, key: string) => {
    if (depth > 3 || len < 18) return;
    const bend = sway * 0.12 * (depth + 1);
    const a = ((ang + bend) * Math.PI) / 180;
    const q: P = { x: p.x + Math.cos(a) * len, y: p.y + Math.sin(a) * len };
    const m: P = { x: (p.x + q.x) / 2 + Math.sin(a) * len * 0.12, y: (p.y + q.y) / 2 };
    branches.push(
      <path
        key={key}
        d={`M ${p.x.toFixed(1)} ${p.y.toFixed(1)} Q ${m.x.toFixed(1)} ${m.y.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`}
        stroke={color}
        strokeWidth={wid}
        strokeLinecap="round"
        fill="none"
      />,
    );
    const n = 2 + (hash(seed + depth * 3 + len) > 0.5 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const spread = (i - (n - 1) / 2) * (34 - depth * 4) + (hash(seed + i * 5 + depth) - 0.5) * 18;
      grow(q, ang + spread, len * (0.68 + 0.12 * hash(seed + i + depth * 9)), wid * 0.66, depth + 1, `${key}-${i}`);
    }
  };
  grow({ x, y: base }, -90, h * 0.36, 16, 0, "r");
  return <g>{branches}</g>;
};

/** Ubur-ubur kertas: kubah, lapis dalam, tepi bergerigi, lengan mulut, sulur tipis. */
const Jelly: React.FC<{ f: number; r: number; ph: number; tone?: number }> = ({ f, r, ph }) => {
  const c = 0.5 + 0.5 * Math.sin(f * 0.11 + ph);
  const sx = 1 + 0.09 * c;
  const sy = 1 - 0.11 * c;
  const R = r;
  const bell = `M ${-R} 0 C ${-R} ${-R * 1.25} ${R} ${-R * 1.25} ${R} 0 Z`;
  const scallops: string[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const x0 = -R + (2 * R * i) / n;
    const x1 = -R + (2 * R * (i + 1)) / n;
    scallops.push(`M ${x0} -2 Q ${(x0 + x1) / 2} ${R * 0.16} ${x1} -2 Z`);
  }
  const tentacles: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const x0 = -R * 0.88 + (1.76 * R * i) / 15;
    const len = R * (1.9 + 1.0 * hash(i + ph * 10));
    const pts: string[] = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      const x = x0 * (1 - t * 0.25) + Math.sin(f * 0.07 + i * 0.9 + t * 4 + ph) * R * 0.16 * t;
      pts.push(`${x.toFixed(1)},${(t * len + R * 0.05).toFixed(1)}`);
    }
    tentacles.push(<path key={i} d={`M ${pts.join(" L ")}`} stroke={i % 3 === 0 ? C.jellyIn : C.jellyRim} strokeWidth={R * 0.016 + 1} fill="none" opacity={0.8} />);
  }
  const arms: React.ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    const x0 = -R * 0.36 + (R * 0.72 * i) / 3;
    const len = R * (1.7 + 0.5 * hash(i * 3 + ph));
    const L: string[] = [];
    const Rr: string[] = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      const x = x0 + Math.sin(f * 0.06 + i * 1.3 + t * 5 + ph) * R * 0.14 * t;
      const w = R * 0.13 * (1 - t * 0.6) * (0.8 + 0.4 * Math.sin(t * 9 + i));
      L.push(`${(x - w).toFixed(1)},${(t * len + R * 0.04).toFixed(1)}`);
      Rr.unshift(`${(x + w).toFixed(1)},${(t * len + R * 0.04).toFixed(1)}`);
    }
    arms.push(<path key={i} d={`M ${L.join(" L ")} L ${Rr.join(" L ")} Z`} fill={i % 2 ? C.jellyArm : C.jellyIn} />);
  }
  return (
    <g transform={`scale(${sx.toFixed(3)} ${(2 - sy).toFixed(3)})`}>
      {tentacles}
      {arms}
      <g transform={`scale(1 ${(sy / (2 - sy)).toFixed(3)})`}>
        <path d={bell} fill={C.jelly} />
        <path d={`M ${-R * 0.7} -4 C ${-R * 0.7} ${-R * 0.95} ${R * 0.7} ${-R * 0.95} ${R * 0.7} -4 Z`} fill={C.jellyIn} />
        <path d={`M ${-R * 0.38} -8 C ${-R * 0.38} ${-R * 0.6} ${R * 0.38} ${-R * 0.6} ${R * 0.38} -8 Z`} fill={C.jellyRim} />
        {[-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].map((u, i) => (
          <path
            key={`rb${i}`}
            d={`M ${u * R * 0.5} ${-R * 0.88} Q ${u * R * 1.0} ${-R * 0.5} ${u * R * 1.02} -4`}
            stroke={C.jellyArm}
            strokeWidth={R * 0.03 + 1}
            fill="none"
            opacity={0.55}
          />
        ))}
        {scallops.map((d, i) => (
          <path key={i} d={d} fill={C.jellyRim} />
        ))}
      </g>
    </g>
  );
};

const Fish: React.FC<{ f: number; s: number; ph: number; color: string; dir?: number }> = ({ f, s, ph, color, dir = 1 }) => {
  const wag = Math.sin(f * 0.45 + ph) * 16;
  return (
    <g transform={`scale(${dir * s} ${s})`}>
      <g transform={`translate(-18 0) rotate(${wag.toFixed(1)})`}>
        <path d="M 0 0 L -16 -11 Q -12 0 -16 11 Z" fill={color} />
      </g>
      <path d="M -20 0 C -10 -14 12 -14 22 0 C 12 13 -10 13 -20 0 Z" fill={color} />
      <path d="M -6 -9 C 0 -16 8 -14 10 -9 Z" fill={C.fish2} />
      <circle cx={13} cy={-2} r={2.4} fill={C.ink} />
    </g>
  );
};

// ---------- paus ----------
const Whale: React.FC<{ f: number; look: number; blink: number }> = ({ f, look, blink }) => {
  const fluke = Math.sin(f * 0.055) * 9;
  const fin = Math.sin(f * 0.05 + 1) * 8 + 4;
  return (
    <g>
      {/* ekor */}
      <g transform={`rotate(${fluke.toFixed(2)} -300 0)`}>
        <path d="M -290 -24 C -340 -26 -380 -14 -412 -5 L -412 7 C -380 16 -340 28 -290 24 Z" fill={C.whale} />
        <path
          d="M -405 0 C -430 -34 -478 -84 -540 -104 C -522 -64 -498 -26 -476 -2 C -498 24 -522 66 -540 108 C -478 86 -432 36 -405 0 Z"
          fill={C.whale}
        />
      </g>
      {/* sirip jauh */}
      <g transform={`rotate(${(-fin * 0.6).toFixed(2)} 140 46)`}>
        <path d="M 150 40 C 120 100 70 150 -10 186 C 30 140 80 96 110 40 Z" fill="#3A6372" />
      </g>
      {/* badan */}
      <path
        d="M -300 -20 C -200 -66 -110 -104 0 -104 C 140 -104 282 -90 370 -32 C 388 -18 380 2 354 24 C 290 80 180 108 60 104 C -60 100 -200 62 -300 22 Z"
        fill={C.whale}
      />
      {/* sirip punggung */}
      <path d="M -170 -72 C -150 -96 -128 -110 -104 -118 C -112 -100 -112 -88 -106 -82 Z" fill={C.whale} />
      {/* lapis sisi badan (kertas kedua, lebih terang) */}
      <Paper id="wflank" seed={41} rough={4} shadow={5} shadowOp={0.25} edge={0.25} region={{ x: -560, y: -200, w: 1000, h: 400 }}>
        <path d="M -280 4 C -180 -20 -60 -46 80 -50 C 200 -54 300 -40 352 -14 C 360 0 356 12 344 22 C 220 40 40 60 -120 52 C -200 46 -250 30 -280 4 Z" fill="#527D8C" />
      </Paper>
      {/* perut berlipat */}
      <path
        d="M 354 24 C 290 80 180 108 60 104 C -40 101 -130 82 -190 60 C -60 66 120 54 252 32 C 300 24 330 18 354 24 Z"
        fill={C.whaleBelly}
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M ${330 - i * 6} ${30 + i * 9} C ${240} ${56 + i * 11} ${120} ${70 + i * 9} ${-120 + i * 20} ${70 + i * 4}`}
          stroke="#A9C6C8"
          strokeWidth={3}
          fill="none"
        />
      ))}
      {/* mulut */}
      <path d="M 372 -8 C 330 14 280 26 214 24" stroke="#2C5462" strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* teritip / bintik */}
      {[
        [300, -58, 7],
        [322, -44, 5],
        [270, -70, 5],
        [338, -26, 4],
        [-40, -70, 4],
        [20, -84, 5],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#9FC0C6" />
      ))}
      {/* mata */}
      <g transform="translate(262 -6)">
        <ellipse cx={0} cy={0} rx={13} ry={13 * (1 - blink * 0.9)} fill="#F4F1E6" />
        {blink < 0.6 && <circle cx={3 + look * 1.5} cy={-3 - look * 4} r={6.5} fill="#1F3A44" />}
        {blink < 0.6 && <circle cx={5 + look * 1.5} cy={-6 - look * 4} r={2.2} fill="#FFFFFF" />}
        <path d="M -16 -12 C -6 -20 8 -20 18 -12" stroke="#2C5462" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      </g>
      {/* sirip dekat (melambai) */}
      <g transform={`rotate(${fin.toFixed(2)} 150 50)`}>
        <Paper id="wfin" seed={42} rough={3} shadow={7} shadowOp={0.32} region={{ x: -100, y: -40, w: 340, h: 320 }}>
        <path
          d="M 168 44 C 140 112 90 170 -6 214 C -22 214 -22 202 -12 196 C 50 156 96 110 124 44 Z"
          fill={C.whaleFin}
        />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={-4 + i * 1} cy={204} r={0} fill="none" />
        ))}
        <path d="M 150 60 C 126 112 86 158 20 192" stroke="#A3C3CA" strokeWidth={3} fill="none" />
        </Paper>
      </g>
    </g>
  );
};

// ---------- nelayan + perahu ----------
const Boat: React.FC<{ f: number }> = ({ f }) => {
  // fase: tarik jaring (0-118) -> berhenti, tertegun (118-150) -> condong menatap ke bawah (150+)
  const pull = f < 118 ? 1 : 1 - ramp(f, 118, 130);
  const lean = ramp(f, 140, 178, Easing.inOut(Easing.cubic)) * 20;
  const headTilt = ramp(f, 132, 170) * 26 - ramp(f, 118, 132) * 6 * (1 - ramp(f, 132, 150));
  const awe = ramp(f, 150, 170);

  const hip: P = { x: -24, y: -96 };
  const T = (p: P) => rot(p, hip, lean);
  const shN = T({ x: -16, y: -166 });
  const shF = T({ x: -30, y: -168 });
  const neck = T({ x: -20, y: -176 });
  const headC = rot(T({ x: -18, y: -198 }), neck, headTilt);

  // tangan saat menarik tali (bergantian)
  const cyc = (ph: number) => {
    const a = ((f / 28 + ph) % 1 + 1) % 1;
    // 0..0.55 tarik (maju->belakang), 0.55..1 kembali meraih
    const t = a < 0.55 ? smooth(a / 0.55) : 1 - smooth((a - 0.55) / 0.45);
    const lift = a < 0.55 ? 0 : Math.sin(((a - 0.55) / 0.45) * Math.PI) * 16;
    return { x: lerp(96, 6, t), y: lerp(-104, -150, t) - lift };
  };
  const pullN = cyc(0);
  const pullF = cyc(0.5);
  // pose akhir: tangan jauh pegang bibir perahu, tangan dekat ke tepi caping (takjub)
  const gripF: P = { x: 104, y: -50 };
  const hatHold: P = rot({ x: headC.x + 30, y: headC.y - 12 }, headC, 0);
  const restN: P = { x: 70, y: -118 };
  const restF: P = { x: 60, y: -112 };
  const k1 = ramp(f, 118, 140);
  const k2 = ramp(f, 150, 182);
  const k3 = ramp(f, 182, 206);
  const mix = (a: P, b: P, t: number): P => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
  let hN = pull > 0.999 ? pullN : mix(pullN, restN, k1);
  let hF = pull > 0.999 ? pullF : mix(pullF, restF, k1);
  hF = mix(hF, gripF, k2);
  hN = mix(hN, hatHold, k3);
  // gerak kecil hidup pada pose akhir
  hN = { x: hN.x + Math.sin(f * 0.1) * 2 * k3, y: hN.y + Math.cos(f * 0.1) * 2 * k3 };

  const armN = ik(shN, hN, 50, 48, 1);
  const armF = ik(shF, hF, 50, 48, 1);

  // jaring: naik selama ditarik
  const netY = lerp(300, 92, ramp(f, 0, 120, Easing.out(Easing.quad)));
  const netSway = Math.sin(f * 0.07) * 8;
  const gun: P = { x: 150, y: -46 };
  const ropeHand = hF.x > hN.x ? hF : hN;

  const torso = [T({ x: -44, y: -94 }), T({ x: 2, y: -94 }), T({ x: 6, y: -170 }), T({ x: -40, y: -172 })];
  const torsoD = `M ${torso[0].x} ${torso[0].y} L ${torso[1].x} ${torso[1].y} Q ${torso[2].x + 4} ${torso[2].y + 18} ${torso[2].x} ${torso[2].y} Q ${(torso[2].x + torso[3].x) / 2} ${torso[2].y - 10} ${torso[3].x} ${torso[3].y} Q ${torso[3].x - 6} ${torso[3].y + 30} ${torso[0].x} ${torso[0].y} Z`;
  const ht = headTilt + lean;
  const arm = (a: { e: P; h: P }, s: P, col: string, key: string) => (
    <g key={key}>
      <path
        d={`M ${s.x} ${s.y} L ${a.e.x} ${a.e.y} L ${a.h.x} ${a.h.y}`}
        stroke={col}
        strokeWidth={15}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d={`M ${a.e.x} ${a.e.y} L ${a.h.x} ${a.h.y}`} stroke={C.skin} strokeWidth={12} strokeLinecap="round" fill="none" />
      <circle cx={a.h.x} cy={a.h.y} r={9} fill={C.skin} />
    </g>
  );
  // lengan baju sampai siku: gambar lengan baju hanya ruas atas
  const armDraw = (a: { e: P; h: P }, s: P, key: string, sleeve: string) => (
    <g key={key}>
      <path d={`M ${a.e.x} ${a.e.y} L ${a.h.x} ${a.h.y}`} stroke={C.skin} strokeWidth={12} strokeLinecap="round" fill="none" />
      <circle cx={a.h.x} cy={a.h.y} r={8.5} fill={C.skin} />
      <path d={`M ${s.x} ${s.y} L ${a.e.x} ${a.e.y}`} stroke={sleeve} strokeWidth={17} strokeLinecap="round" fill="none" />
    </g>
  );
  void arm;

  return (
    <g>
      {/* tali + jaring di dalam air */}
      <g>
        <path
          d={`M ${gun.x} ${gun.y} Q ${gun.x + 20 + netSway} ${(gun.y + netY) / 2} ${gun.x + 14 + netSway} ${netY - 40}`}
          stroke={C.rope}
          strokeWidth={3}
          fill="none"
        />
        <g transform={`translate(${gun.x + 14 + netSway} ${netY})`}>
          <defs>
            <pattern id="netpat" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M 0 0 L 14 0 M 0 0 L 0 14" stroke={C.rope} strokeWidth={2.2} />
            </pattern>
          </defs>
          <path d="M -46 -40 C -60 10 -30 64 0 70 C 30 64 60 10 46 -40 Z" fill="url(#netpat)" />
          <path d="M -46 -40 C -20 -48 20 -48 46 -40" stroke={C.rope} strokeWidth={4} fill="none" />
          <g transform="translate(-10 18) rotate(-20)">
            <Fish f={f} s={0.8} ph={1} color={C.fish} />
          </g>
          <g transform="translate(14 38) rotate(30)">
            <Fish f={f} s={0.65} ph={2.4} color={C.fish2} dir={-1} />
          </g>
        </g>
      </g>
      {/* kaki (tertutup lambung bawahnya) */}
      <path d="M -36 -98 L -38 -40 M -14 -98 L -10 -40" stroke={C.pants} strokeWidth={17} strokeLinecap="round" />
      {/* lambung perahu */}
      <path
        d="M -210 -92 C -196 -62 -178 -50 -150 -46 L 150 -46 C 178 -50 196 -62 210 -92 C 202 -30 164 22 92 36 L -92 36 C -164 22 -202 -30 -210 -92 Z"
        fill={C.wood}
      />
      <path d="M -196 -62 C -170 -48 -140 -44 -100 -44 L 100 -44 C 140 -44 170 -48 196 -62 L 190 -48 C 160 -34 130 -32 100 -32 L -100 -32 C -130 -32 -160 -34 -190 -48 Z" fill={C.wood2} />
      <path d="M -170 -6 C -120 6 120 6 170 -6" stroke={C.woodDark} strokeWidth={4} fill="none" />
      <path d="M -150 14 C -100 24 100 24 150 14" stroke={C.woodDark} strokeWidth={3} fill="none" opacity={0.7} />
      <circle cx={180} cy={-60} r={7} fill="#F2E2C4" />
      <circle cx={180} cy={-60} r={3} fill={C.ink} />
      {/* tali dari tangan ke bibir perahu */}
      {f < 210 && (
        <path
          d={`M ${ropeHand.x} ${ropeHand.y} Q ${(ropeHand.x + gun.x) / 2} ${Math.max(ropeHand.y, gun.y) + 10} ${gun.x} ${gun.y}`}
          stroke={C.rope}
          strokeWidth={3}
          fill="none"
          opacity={1 - ramp(f, 186, 206)}
        />
      )}
      {/* lengan jauh */}
      {armDraw(armF, shF, "af", "#DCC59F")}
      {/* badan */}
      <path d={torsoD} fill={C.shirt} />
      <path d={`M ${T({ x: -42, y: -110 }).x} ${T({ x: -42, y: -110 }).y} L ${T({ x: 4, y: -110 }).x} ${T({ x: 4, y: -110 }).y}`} stroke={C.pants} strokeWidth={8} />
      {/* kepala + caping */}
      <g transform={`translate(${headC.x} ${headC.y}) rotate(${ht.toFixed(2)})`}>
        <rect x={-8} y={14} width={14} height={14} fill={C.skin} />
        <circle cx={0} cy={0} r={22} fill={C.skin} />
        {/* mata: titik, membesar saat takjub */}
        <ellipse cx={12} cy={-1} rx={2.6 + awe * 1.4} ry={2.6 + awe * 2} fill={C.ink} />
        <path d={`M 7 ${-9 - awe * 4} Q 12 ${-12 - awe * 5} 18 ${-9 - awe * 3}`} stroke={C.ink} strokeWidth={2} fill="none" />
        {awe > 0.05 ? (
          <ellipse cx={15} cy={11} rx={2 + awe * 1.5} ry={2 + awe * 3} fill="#7A3B2C" />
        ) : (
          <path d="M 9 11 Q 14 13 19 10" stroke="#7A3B2C" strokeWidth={2.2} fill="none" strokeLinecap="round" />
        )}
        <circle cx={6} cy={6} r={4.5} fill="#EE9C7E" opacity={0.7} />
        {/* caping */}
        <path d="M -48 -8 L 2 -46 L 52 -8 Q 2 -16 -48 -8 Z" fill={C.hat} />
        <path d="M -30 -20 L 2 -46 L 34 -20" stroke={C.hatDark} strokeWidth={3} fill="none" />
        <path d="M -48 -8 Q 2 -16 52 -8" stroke={C.hatDark} strokeWidth={3} fill="none" />
      </g>
      {/* lengan dekat */}
      {armDraw(armN, shN, "an", C.shirt)}
    </g>
  );
};

// ---------- adegan ----------
export const KertasPotongPilot: React.FC = () => {
  const f = useCurrentFrame();
  const p = f / (PILOT_FRAMES - 1);
  const push = 0.3 * p + 0.7 * Easing.inOut(Easing.sin)(p);
  const FX = 540;
  const FY = 980;
  const cam = (d: number) => {
    const s = 1 + push * (0.02 + 0.2 * d);
    const ty = -push * 70 * d + Math.sin(f * 0.03) * 4 * d;
    const tx = Math.sin(f * 0.021) * 6 * d;
    return `translate(${(FX + tx).toFixed(2)} ${(FY + ty).toFixed(2)}) scale(${s.toFixed(4)}) translate(${-FX} ${-FY})`;
  };

  // paus naik
  const rise = ramp(f, 20, 215, Easing.inOut(Easing.cubic));
  const whaleX = lerp(500, 556, rise);
  const whaleY = lerp(1840, 1210, rise) + Math.sin(f * 0.05) * 6;
  const whaleS = lerp(0.72, 1, rise);
  const whaleR = lerp(-13, -4, rise) + Math.sin(f * 0.04) * 1.2;
  const whaleHaze = lerp(0.72, 0.1, rise);
  const look = ramp(f, 160, 200);
  const blinkT = (a: number) => Math.max(0, 1 - Math.abs(f - a) / 4);
  const blink = Math.max(blinkT(150), blinkT(236));

  // perahu
  const lift = ramp(f, 170, 230) * (1 - ramp(f, 230, 270) * 0.6);
  const boatY = WL - 8 + Math.sin(f * 0.085 + 1) * 7 - lift * 10;
  const boatR = Math.sin(f * 0.085) * 3.2;
  const boatX = 520 + Math.sin(f * 0.02) * 6;

  const caption = ramp(f, 196, 226);

  return (
    <AbsoluteFill style={{ backgroundColor: C.water1 }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F3E7DC" />
            <stop offset="0.55" stopColor={C.sky0} />
            <stop offset="1" stopColor={C.sky1} />
          </linearGradient>
          <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.water0} />
            <stop offset="0.45" stopColor={C.water1} />
            <stop offset="1" stopColor={C.water2} />
          </linearGradient>
          <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.5} />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="wfront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.wave2} />
            <stop offset="1" stopColor="#93BFC3" />
          </linearGradient>
          <linearGradient id="wback" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.wave1} />
            <stop offset="1" stopColor={C.water0} />
          </linearGradient>
          <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.water0} stopOpacity={0} />
            <stop offset="0.5" stopColor={C.water0} stopOpacity={0.45} />
            <stop offset="1" stopColor={C.water0} stopOpacity={0.1} />
          </linearGradient>
          <radialGradient id="vig" cx="0.5" cy="0.45" r="0.75">
            <stop offset="0.6" stopColor="#0E3442" stopOpacity={0} />
            <stop offset="1" stopColor="#0E3442" stopOpacity={0.32} />
          </radialGradient>
          <filter id="grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0.07 0" />
          </filter>
        </defs>

        {/* L0 latar: langit fajar + air */}
        <g transform={cam(0)}>
          <rect x={-200} y={-200} width={W + 400} height={WL + 260} fill="url(#sky)" />
          <rect x={-200} y={WL - 10} width={W + 400} height={H - WL + 400} fill="url(#sea)" />
          <Paper id="sun" seed={3} rough={5} shadow={6} shadowOp={0.12} edge={0.5}>
            <circle cx={860} cy={330} r={150} fill={C.sunHalo} opacity={0.7} />
            <circle cx={860} cy={330} r={112} fill="#F9D6B6" />
            <circle cx={860} cy={330} r={80} fill={C.sun} />
          </Paper>
          {/* sinar cahaya di bawah air */}
          {[0, 1, 2, 3, 4].map((i) => {
            const x = 140 + i * 210 + Math.sin(f * 0.02 + i) * 20;
            const o = 0.35 + 0.25 * Math.sin(f * 0.05 + i * 1.7);
            return (
              <path
                key={i}
                d={`M ${x - 40} ${WL} L ${x + 40} ${WL} L ${x + 220} ${1700} L ${x + 60} ${1700} Z`}
                fill="url(#ray)"
                opacity={o}
              />
            );
          })}
        </g>

        {/* L1 jauh: awan, pulau, punggung dasar laut pucat */}
        <g transform={cam(0.1)}>
          <Paper id="cloudfar" seed={5} rough={6} shadow={7} shadowOp={0.14}>
            <path d={`M ${-40 + f * 0.15} 250 C 40 200 120 230 170 215 C 240 190 330 220 380 250 Z`} fill={C.cloud2} />
            <path d={`M ${560 - f * 0.1} 190 C 640 150 720 170 760 160 C 830 140 930 170 990 196 Z`} fill={C.cloud2} />
          </Paper>
          <Paper id="island" seed={6} rough={6} shadow={6} shadowOp={0.16}>
            <path d={`M 40 ${WL - 4} C 90 ${WL - 70} 150 ${WL - 96} 210 ${WL - 92} C 260 ${WL - 88} 300 ${WL - 50} 360 ${WL - 4} Z`} fill={C.island} />
            <path d={`M 250 ${WL - 4} C 290 ${WL - 40} 330 ${WL - 52} 380 ${WL - 46} C 420 ${WL - 40} 450 ${WL - 20} 480 ${WL - 4} Z`} fill={C.island2} />
          </Paper>
          <Paper id="farridge" seed={7} rough={8} shadow={10} shadowOp={0.16} haze={0.2} hazeColor={C.water0}>
            <path d={ridge(1560, 120, 60, 2)} fill={C.far} />
            <path d={cliff(-1, 820, 120, 1)} fill={C.far} />
            <path d={cliff(1, 760, 140, 4)} fill={C.far} />
          </Paper>
          <Paper id="farweed" seed={30} rough={4} shadow={8} shadowOp={0.12} haze={0.15} hazeColor={C.water0}>
            {[90, 300, 470, 640, 980].map((x, i) => (
              <Kelp key={i} x={x} base={1640} h={380 + hash(i + 40) * 260} w={16} sway={Math.sin(f * 0.03 + i) * 22} color={C.far2} seed={i + 30} leaves={8} />
            ))}
            {[200, 560, 860].map((x, i) => (
              <SeaFan key={`s${i}`} x={x} base={1660} h={300 + hash(i + 60) * 120} sway={Math.sin(f * 0.035 + i * 2) * 8} color={C.far2} seed={i * 7 + 2} />
            ))}
          </Paper>
          {/* kawanan ikan kecil jauh */}
          {Array.from({ length: 9 }).map((_, i) => {
            const x = 1150 - ((f * 1.3 + i * 38 + hash(i) * 30) % 1400);
            const y = 1430 + Math.sin(i * 1.7) * 40 + Math.sin(f * 0.05 + i) * 8;
            return (
              <g key={i} transform={`translate(${x} ${y})`} opacity={0.55}>
                <Fish f={f} s={0.45} ph={i} color={C.wave0} dir={-1} />
              </g>
            );
          })}
        </g>

        {/* L2 permukaan jauh + punggung dasar kedua */}
        <g transform={cam(0.2)}>
          {[0, 1].map((i) => {
            const gx = 160 + i * 120 + f * (1.1 + i * 0.3);
            const gy = 210 + i * 50 + Math.sin(f * 0.05 + i) * 10;
            const flap = Math.sin(f * 0.32 + i * 2) * 14;
            return (
              <path
                key={`g${i}`}
                transform={`translate(${gx.toFixed(1)} ${gy.toFixed(1)}) scale(${1 - i * 0.2})`}
                d={`M -26 ${-flap * 0.6} Q -12 ${-flap - 6} 0 0 Q 12 ${-flap - 6} 26 ${-flap * 0.6} Q 12 ${-flap * 0.4 - 2} 0 5 Q -12 ${-flap * 0.4 - 2} -26 ${-flap * 0.6} Z`}
                fill="#7C9AA3"
              />
            );
          })}
          <Paper id="cloudmid"seed={8} rough={6} shadow={8} shadowOp={0.15}>
            <path d={`M ${-80 + f * 0.25} 360 C 0 320 80 330 130 316 C 200 296 280 318 330 350 C 220 370 60 372 -80 360 Z`} fill={C.cloud} />
            <path d={`M ${700 - f * 0.2} 300 C 780 268 860 276 910 262 C 980 244 1060 270 1120 300 C 980 314 820 316 700 300 Z`} fill={C.cloud} />
          </Paper>
          <Paper id="wavefar" seed={9} rough={5} shadow={7} shadowOp={0.18}>
            <path d={waveStrip(WL - 26, 70, 7, 0.018, 0.3, f, 0.04)} fill={C.wave0} />
          </Paper>
          <Paper id="ridge2" seed={10} rough={8} shadow={12} shadowOp={0.2} haze={0.1} hazeColor={C.water0}>
            <path d={ridge(1690, 140, 54, 5)} fill={C.far2} />
          </Paper>
          <rect x={-200} y={1250} width={W + 400} height={600} fill="url(#mist)" />
          {/* ubur-ubur kecil jauh */}
          <g transform={`translate(${790 + Math.sin(f * 0.03) * 10} ${1420 - f * 0.35})`} opacity={0.7}>
            <Paper id="jfar" seed={11} rough={3} shadow={5} shadowOp={0.15} haze={0.35} region={{ x: -120, y: -120, w: 240, h: 360 }}>
              <Jelly f={f} r={34} ph={2.1} />
            </Paper>
          </g>
        </g>

        {/* paus (lapis tengah-dalam) */}
        <g transform={cam(0.32)}>
          <g transform={`translate(${whaleX.toFixed(1)} ${whaleY.toFixed(1)}) rotate(${whaleR.toFixed(2)}) scale(${whaleS.toFixed(3)})`}>
            <Paper
              id="whale"
              seed={12}
              rough={6}
              shadow={14}
              shadowOp={0.3}
              haze={whaleHaze}
              hazeColor={C.water1}
              region={{ x: -620, y: -220, w: 1080, h: 480 }}
            >
              <Whale f={f} look={look} blink={blink} />
            </Paper>
          </g>
          {/* gelembung dari lubang napas */}
          {Array.from({ length: 10 }).map((_, i) => {
            const t0 = 150 + i * 10;
            const age = f - t0;
            if (age < 0) return null;
            const y = whaleY - 110 - age * 3.2;
            if (y < WL + 30) return null;
            const x = whaleX + 120 + Math.sin(age * 0.12 + i) * 10 + (hash(i) - 0.5) * 30;
            const r = 5 + hash(i + 9) * 9;
            return <circle key={i} cx={x} cy={y} r={r} fill="none" stroke="#F2FAF8" strokeWidth={3} opacity={0.75} />;
          })}
        </g>

        {/* L3 tengah: tebing + rumput laut tengah */}
        <g transform={cam(0.42)}>
          <Paper id="midcliff" seed={13} rough={9} shadow={14} shadowOp={0.26}>
            <path d={cliff(-1, 1080, 150, 7)} fill={C.mid} />
            <path d={cliff(1, 1000, 130, 9)} fill={C.mid} />
            <path d={ridge(1800, 90, 50, 8)} fill={C.mid} />
          </Paper>
          <Paper id="midweed" seed={14} rough={4} shadow={10} shadowOp={0.22}>
            <SeaFan x={230} base={1830} h={360} sway={Math.sin(f * 0.04) * 10} color={C.mid2} seed={3} />
            <SeaFan x={840} base={1810} h={420} sway={Math.sin(f * 0.04 + 1.5) * 10} color={C.mid2} seed={8} />
            <Kelp x={660} base={1900} h={300} w={18} sway={Math.sin(f * 0.035 + 2) * 30} color={C.mid2} seed={4} />
          </Paper>
        </g>

        {/* L4 ubur-ubur besar + kawanan ikan */}
        <g transform={cam(0.55)}>
          <g transform={`translate(${250 + Math.sin(f * 0.025) * 12} ${930 - f * 0.18 - (0.5 + 0.5 * Math.sin(f * 0.11 + 0.6)) * 10}) rotate(${Math.sin(f * 0.03) * 5})`}>
            <Paper id="jbig" seed={15} rough={4} shadow={10} shadowOp={0.24} region={{ x: -200, y: -200, w: 400, h: 700 }}>
              <Jelly f={f} r={104} ph={0} />
            </Paper>
          </g>
          <g transform={`translate(${880 + Math.sin(f * 0.03 + 2) * 10} ${860 - f * 0.3}) rotate(${8 + Math.sin(f * 0.035) * 4})`}>
            <Paper id="jmid" seed={16} rough={3} shadow={8} shadowOp={0.2} haze={0.12} region={{ x: -150, y: -150, w: 300, h: 520 }}>
              <Jelly f={f} r={62} ph={1.3} />
            </Paper>
          </g>
          <Paper id="fish" seed={17} rough={2} shadow={6} shadowOp={0.22}>
            {Array.from({ length: 7 }).map((_, i) => {
              const x = -140 + f * 3.1 + (i % 4) * 46 + hash(i + 3) * 30 - (i > 3 ? 60 : 0);
              const y = 1330 + (i % 3) * 34 + (i > 3 ? 50 : 0) + Math.sin(f * 0.08 + i) * 10;
              return (
                <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.cos(f * 0.08 + i) * 6).toFixed(1)})`}>
                  <Fish f={f} s={1.15} ph={i * 1.3} color={i % 3 === 0 ? C.fish2 : C.fish} />
                </g>
              );
            })}
          </Paper>
        </g>

        {/* L5 permukaan: gelombang belakang, perahu, gelombang depan */}
        <g transform={cam(0.62)}>
          <Paper id="waveback" seed={18} rough={5} shadow={8} shadowOp={0.2}>
            <path d={waveStrip(WL - 12, 84, 9, 0.014, 1.2, f, 0.06)} fill="url(#wback)" />
          </Paper>
          <g transform={`translate(${boatX.toFixed(1)} ${boatY.toFixed(1)}) rotate(${boatR.toFixed(2)}) scale(1.22)`}>
            <Paper id="boat" seed={19} rough={3} shadow={8} shadowOp={0.28} region={{ x: -300, y: -320, w: 600, h: 720 }}>
              <Boat f={f} />
            </Paper>
          </g>
          <Paper id="wavefront" seed={20} rough={5} shadow={10} shadowOp={0.26} edge={0.5}>
            <path d={waveStrip(WL + 8, 64, 10, 0.011, 2.4, f, 0.075)} fill="url(#wfront)" />
          </Paper>
        </g>

        {/* L6 dekat: tebing gelap + dasar */}
        <g transform={cam(0.78)}>
          <Paper id="nearcliff" seed={21} rough={10} shadow={16} shadowOp={0.32}>
            <path d={cliff(-1, 1380, 110, 11)} fill={C.near} />
            <path d={cliff(1, 1300, 120, 13)} fill={C.near} />
            <path d={ridge(1880, 70, 46, 12)} fill={C.near2} />
          </Paper>
        </g>

        {/* L7 latar depan: siluet rumput laut paling gelap */}
        <g transform={cam(1)}>
          <Paper id="fgweed" seed={22} rough={5} shadow={18} shadowOp={0.35}>
            <Kelp x={60} base={1990} h={560} w={34} sway={Math.sin(f * 0.03) * 40} color={C.fg} seed={1} leaves={9} />
            <SeaFan x={170} base={1980} h={330} sway={Math.sin(f * 0.035 + 1) * 12} color={C.fg2} seed={12} />
            <Kelp x={1010} base={1990} h={620} w={34} sway={Math.sin(f * 0.03 + 2) * 40} color={C.fg} seed={2} leaves={9} />
            <SeaFan x={900} base={1990} h={300} sway={Math.sin(f * 0.035 + 2.6) * 12} color={C.fg2} seed={21} />
          </Paper>
        </g>

        {/* partikel melayang */}
        <g>
          {Array.from({ length: 46 }).map((_, i) => {
            const depth = hash(i + 100);
            const sp = 0.25 + depth * 0.8;
            const span = H - WL - 40;
            const y = WL + 40 + ((((hash(i + 200) * span - f * sp) % span) + span) % span);
            const x = hash(i + 300) * W + Math.sin(f * 0.03 + i) * 10 * depth;
            const r = 1.5 + depth * 4;
            const edgeFade = Math.min(1, (y - WL - 40) / 80);
            return <circle key={i} cx={x} cy={y} r={r} fill={C.snow} opacity={(0.25 + depth * 0.45) * edgeFade} />;
          })}
        </g>

        {/* keterangan tulisan tangan */}
        <g opacity={caption} transform={`translate(540 ${1660 + (1 - caption) * 16})`}>
          <text
            textAnchor="middle"
            fontFamily={HAND}
            fontSize={74}
            fill="#0E3442"
            opacity={0.35}
            x={3}
            y={5}
          >
            Laut tak pernah benar-benar sepi.
          </text>
          <text textAnchor="middle" fontFamily={HAND} fontSize={74} fill="#FBF3E6">
            Laut tak pernah benar-benar sepi.
          </text>
        </g>

        {/* vinyet + butir kertas global */}
        <rect x={0} y={0} width={W} height={H} fill="url(#vig)" />
        <rect x={0} y={0} width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};
