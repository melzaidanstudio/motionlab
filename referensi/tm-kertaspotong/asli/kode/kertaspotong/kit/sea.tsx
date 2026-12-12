/** Makhluk dan tanaman laut: rumput laut, kipas laut, ubur-ubur, ikan. Contoh pola untuk tumbuhan/hewan kecil. */
import React from "react";
import { C } from "./palette";
import { hash, P } from "./util";

export const Kelp: React.FC<{ x: number; base: number; h: number; w: number; sway: number; color: string; leaves?: number; seed: number }> = ({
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
    const len = h * 0.2 * (1 - t * 0.5) * (0.8 + 0.4 * hash(seed + j));
    const ang = side * (48 - 18 * t) + sway * 0.09;
    leafEls.push(
      <path
        key={j}
        transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${ang.toFixed(1)})`}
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

export const SeaFan: React.FC<{ x: number; base: number; h: number; sway: number; color: string; seed: number }> = ({ x, base, h, sway, color, seed }) => {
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

export const Jelly: React.FC<{ f: number; r: number; ph: number }> = ({ f, r, ph }) => {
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
        {scallops.map((d, i) => (
          <path key={i} d={d} fill={C.jellyRim} />
        ))}
      </g>
    </g>
  );
};

export const Fish: React.FC<{ f: number; s: number; ph: number; color: string; dir?: number }> = ({ f, s, ph, color, dir = 1 }) => {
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
