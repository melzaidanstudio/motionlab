import React from "react";
import { Easing, interpolate, random } from "remotion";
import { BODY, CHALK, HEAD } from "./palette";
import { boil, clamp01, lengthOf, pathD, pointAt, Pt, slice } from "./geom";

/**
 * Semua yang tergambar di papan adalah daftar Item. Tiap item punya jendela waktu t0..t1
 * (frame lokal adegan) saat kapur menggambarnya. Sesudah t1 item tetap ada (dan sedikit "boil").
 */
export type PathItem = {
  kind: "path";
  pts: Pt[];
  color: string;
  w: number;
  t0: number;
  t1: number;
  boil?: number; // getar garis, px (default 1)
  dash?: number; // garis putus-putus, panjang tiap ruas
  side?: boolean; // arsiran kapur miring (lebar, bergaris)
  alpha?: number;
  noTip?: boolean; // jangan tampilkan batang kapur saat item ini digambar
  noDust?: boolean;
};

export type TextPart = { s: string; c: string };
export type TextItem = {
  kind: "text";
  x: number;
  y: number;
  size: number;
  font?: "head" | "body";
  anchor?: "start" | "middle" | "end";
  parts: TextPart[];
  t0: number;
  t1: number;
  rot?: number;
  alpha?: number;
  noTip?: boolean;
};

export type Item = PathItem | TextItem;

/** Garis kapur. `dur` = lama digambar (frame). */
export const stroke = (pts: Pt[], color: string, t0: number, dur: number, o: Partial<PathItem> = {}): PathItem => ({
  kind: "path",
  pts,
  color,
  w: 9,
  t0,
  t1: t0 + Math.max(1, dur),
  ...o,
});

/** Arsiran kapur miring, untuk mewarnai langit, tanah, matahari. */
export const shade = (pts: Pt[], color: string, t0: number, dur: number, w = 70, alpha = 0.55): PathItem =>
  stroke(pts, color, t0, dur, { side: true, w, alpha, noDust: true });

/** Arsiran garis tipis (zig-zag). Lebih bersih dari `shade` untuk bidang kecil: matahari, baju. */
export const hatchFill = (zig: Pt[], color: string, t0: number, dur: number, w = 5, alpha = 0.75): PathItem =>
  stroke(zig, color, t0, dur, { w, alpha, boil: 0.6, noTip: false });

/**
 * Tulisan kapur. Warna per kata memakai tanda kurung siku: "Kenapa langit [blue:BIRU]?".
 * Nama warna diambil dari CHALK; kata tanpa tanda memakai `base`.
 */
export const write = (
  markup: string,
  x: number,
  y: number,
  size: number,
  t0: number,
  dur: number,
  o: Partial<TextItem> & { base?: string } = {},
): TextItem => {
  const parts: TextPart[] = [];
  const re = /\[(\w+):([^\]]+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  const base = o.base ?? CHALK.white;
  while ((m = re.exec(markup))) {
    if (m.index > last) parts.push({ s: markup.slice(last, m.index), c: base });
    parts.push({ s: m[2], c: (CHALK as Record<string, string>)[m[1]] ?? base });
    last = m.index + m[0].length;
  }
  if (last < markup.length) parts.push({ s: markup.slice(last), c: base });
  return { kind: "text", x, y, size, parts, t0, t1: t0 + Math.max(1, dur), font: "body", anchor: "middle", ...o };
};

const progress = (t: number, it: Item) =>
  interpolate(t, [it.t0, it.t1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

/** Lebar tulisan ditaksir dari jumlah huruf (cukup untuk sapuan pena). */
export const textWidth = (it: TextItem) => {
  const chars = it.parts.reduce((s, p) => s + p.s.length, 0);
  return chars * it.size * (it.font === "head" ? 0.56 : 0.5);
};

const textLeft = (it: TextItem) => {
  const W = textWidth(it);
  const a = it.anchor ?? "middle";
  return a === "start" ? it.x : a === "end" ? it.x - W : it.x - W / 2;
};

/** Posisi ujung kapur pada item di fraksi p. */
const tipOf = (it: Item, p: number): Pt => {
  if (it.kind === "path") return pointAt(it.pts, p);
  return [textLeft(it) + textWidth(it) * p, it.y - it.size * 0.28];
};

const TextEl: React.FC<{ it: TextItem; id: string; p: number; halo?: boolean }> = ({ it, id, p, halo }) => {
  const W = textWidth(it);
  const left = textLeft(it);
  return (
    <g mask={p < 1 ? `url(#${id})` : undefined} opacity={it.alpha ?? 1} transform={it.rot ? `rotate(${it.rot} ${it.x} ${it.y})` : undefined}>
      <text
        x={it.x}
        y={it.y}
        fontFamily={it.font === "head" ? HEAD : BODY}
        fontWeight={700}
        fontSize={it.size}
        textAnchor={it.anchor ?? "middle"}
        stroke={halo ? CHALK.white : "none"}
        strokeWidth={halo ? 10 : 0}
      >
        {it.parts.map((pt, i) => (
          <tspan key={i} fill={pt.c}>
            {pt.s}
          </tspan>
        ))}
      </text>
      {p < 1 ? (
        <mask id={id} maskUnits="userSpaceOnUse">
          <rect x={left - 40} y={it.y - it.size * 1.3} width={(W + 80) * p} height={it.size * 1.9} fill="white" />
        </mask>
      ) : null}
    </g>
  );
};

/**
 * Menggambar daftar item di frame lokal `t`.
 * `ghost` = versi bekas hapusan (tanpa debu, tanpa kapur, tanpa halo).
 */
export const ChalkLayer: React.FC<{
  items: Item[];
  t: number;
  frame: number;
  idp: string;
  ghost?: boolean;
  tip?: boolean;
}> = ({ items, t, frame, idp, ghost = false, tip = true }) => {
  const visible = items
    .map((it, i) => ({ it, i, p: progress(t, it) }))
    .filter((v) => t >= v.it.t0 && v.p > 0.001);

  const sideEls: React.ReactNode[] = [];
  const haloEls: React.ReactNode[] = [];
  const mainEls: React.ReactNode[] = [];
  const fineEls: React.ReactNode[] = [];

  for (const { it, i, p } of visible) {
    const key = `${idp}-${i}`;
    if (it.kind === "text") {
      (it.size < 66 ? fineEls : mainEls).push(<TextEl key={key} it={it} id={`${key}-m`} p={p} />);
      if (!ghost) haloEls.push(<TextEl key={key} it={it} id={`${key}-hm`} p={p} halo />);
      continue;
    }
    const pts = ghost ? it.pts : boil(it.pts, frame, key, it.boil ?? 1);
    const common = {
      fill: "none",
      stroke: it.color,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
      opacity: it.alpha ?? 1,
    };
    let el: React.ReactNode;
    if (it.dash) {
      el = <path key={key} d={pathD(slice(pts, p))} strokeWidth={it.w} strokeDasharray={`${it.dash} ${it.dash * 0.9}`} {...common} />;
    } else {
      el = (
        <path
          key={key}
          d={pathD(pts)}
          pathLength={1}
          strokeDasharray={p >= 1 ? undefined : `${p} 2`}
          strokeWidth={it.w}
          {...common}
        />
      );
    }
    if (it.side) sideEls.push(el);
    else {
      mainEls.push(el);
      if (!ghost)
        haloEls.push(
          <path
            key={key + "h"}
            d={pathD(it.dash ? slice(pts, p) : pts)}
            pathLength={it.dash ? undefined : 1}
            strokeDasharray={it.dash || p >= 1 ? undefined : `${p} 2`}
            fill="none"
            stroke={it.color}
            strokeWidth={it.w * 2.8}
            strokeLinecap="round"
          />,
        );
    }
  }

  return (
    <g>
      <g filter="url(#kp-side)">{sideEls}</g>
      {!ghost ? (
        <g filter="url(#kp-halo)" opacity={0.3}>
          {haloEls}
        </g>
      ) : null}
      <g filter="url(#kp-chalk)">{mainEls}</g>
      <g filter="url(#kp-chalk-fine)">{fineEls}</g>
      {!ghost ? <Dust items={items} t={t} /> : null}
      {!ghost && tip ? <Tip items={items} t={t} /> : null}
    </g>
  );
};

/** Debu kapur: rontok dari ujung kapur saat menggambar, jatuh pelan lalu hilang. */
const Dust: React.FC<{ items: Item[]; t: number }> = ({ items, t }) => {
  const LIFE = 48;
  const dots: React.ReactNode[] = [];
  items.forEach((it, i) => {
    if (it.kind === "path" && (it.noDust || it.side)) return;
    if (t < it.t0 || t > it.t1 + LIFE) return;
    const n =
      it.kind === "path"
        ? Math.min(26, Math.ceil(lengthOf(it.pts) / 45))
        : Math.min(34, Math.ceil(it.parts.reduce((s, p) => s + p.s.length, 0) * 1.3));
    for (let k = 0; k < n; k++) {
      const te = it.t0 + ((k + 0.5) / n) * (it.t1 - it.t0);
      const age = t - te;
      if (age < 0 || age > LIFE) continue;
      const seed = `d-${i}-${k}`;
      const [x0, y0] = tipOf(it, (te - it.t0) / (it.t1 - it.t0));
      const r1 = random(seed + "a");
      const r2 = random(seed + "b");
      const r3 = random(seed + "c");
      const x = x0 + (r1 - 0.5) * 26 * (age / 20) + Math.sin(age * 0.12 + r2 * 6) * 4;
      const y = y0 + 6 + age * (0.6 + r3 * 1.2) + 0.012 * age * age;
      const o = (1 - age / LIFE) * (0.45 + 0.4 * r2);
      dots.push(<circle key={seed} cx={x} cy={y} r={1.1 + r3 * 2.4} fill={it.kind === "path" ? it.color : CHALK.white} opacity={o} />);
    }
  });
  return <g>{dots}</g>;
};

/** Batang kapur yang sedang menulis. Muncul hanya saat ada garis yang sedang digambar. */
const Tip: React.FC<{ items: Item[]; t: number }> = ({ items, t }) => {
  const live = items.filter((it) => !it.noTip && !(it.kind === "path" && it.side));
  let active: Item | null = null;
  for (const it of live) if (t >= it.t0 && t < it.t1 && (!active || it.t0 >= active.t0)) active = it;
  let pos: Pt | null = null;
  let color = CHALK.white;
  let lift = 0;
  if (active) {
    pos = tipOf(active, progress(t, active));
    color = active.kind === "path" ? active.color : active.parts[0].c;
  } else {
    // di antara dua garis: kapur terangkat dan pindah
    let prev: Item | null = null;
    let next: Item | null = null;
    for (const it of live) {
      if (it.t1 <= t && (!prev || it.t1 > prev.t1)) prev = it;
      if (it.t0 > t && (!next || it.t0 < next.t0)) next = it;
    }
    if (prev && next && next.t0 - prev.t1 <= 16) {
      const u = clamp01((t - prev.t1) / Math.max(1, next.t0 - prev.t1));
      const a = tipOf(prev, 1);
      const b = tipOf(next, 0);
      const e = Easing.inOut(Easing.cubic)(u);
      pos = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
      lift = Math.sin(u * Math.PI);
      color = next.kind === "path" ? next.color : next.parts[0].c;
    } else if (prev && t - prev.t1 < 12) {
      // selesai: tangan ditarik keluar ke kanan bawah (tidak memudar, supaya tidak ada tangan transparan)
      const u = Easing.in(Easing.cubic)((t - prev.t1) / 12);
      const a = tipOf(prev, 1);
      pos = [a[0] + u * 900, a[1] + u * 760];
      color = prev.kind === "path" ? prev.color : prev.parts[0].c;
      return <ChalkInHand x={pos[0]} y={pos[1]} color={color} lift={Math.min(1, u * 3)} fade={1} />;
    }
  }
  if (!pos) return null;
  return <ChalkInHand x={pos[0]} y={pos[1]} color={color} lift={lift} fade={1} />;
};

/** Kapur di tangan: batang miring ke kanan bawah, ujung berwarna menempel di titik (x,y). */
export const ChalkInHand: React.FC<{ x: number; y: number; color: string; lift?: number; fade?: number }> = ({
  x,
  y,
  color,
  lift = 0,
  fade = 1,
}) => (
  <g transform={`translate(${x + lift * 10} ${y - lift * 18}) rotate(${38 - lift * 6})`} opacity={fade}>
    {/* bayangan di papan */}
    <rect x={10 + lift * 16} y={4 + lift * 14} width={150} height={24} rx={11} fill="#000" opacity={0.3 - lift * 0.15} filter="url(#kp-soft)" />
    <rect x={0} y={-11} width={150} height={22} rx={10} fill={CHALK.white} />
    <rect x={0} y={-11} width={34} height={22} rx={10} fill={color} />
    <rect x={0} y={-11} width={150} height={7} rx={3} fill="#fff" opacity={0.4} />
    <rect x={0} y={4} width={150} height={7} rx={3} fill="#000" opacity={0.15} />
    {/* tangan guru dari kanan bawah: lengan baju, punggung tangan, jempol di bawah, telunjuk di atas kapur */}
    <g strokeLinejoin="round">
      <path d="M215 -46 L 620 -80 L 640 110 L 230 64 Z" fill="#3E5C7A" stroke="#22374D" strokeWidth={4} />
      <path d="M226 30 L 636 70 L 640 110 L 230 64 Z" fill="#000" opacity={0.22} />
      <path d="M215 -46 L 262 -50 L 278 68 L 230 64 Z" fill="#33506C" stroke="#22374D" strokeWidth={4} />
      <path d="M300 -48 Q 360 -40 420 -56 M 320 10 Q 400 20 470 8" fill="none" stroke="#22374D" strokeWidth={3} opacity={0.5} />
      <path
        d="M96 -26 Q 104 -40 130 -40 L 170 -44 Q 214 -52 232 -18 Q 246 16 226 50 Q 204 70 160 58 L 120 40 Q 104 34 112 22 Z"
        fill="#E7B48D"
        stroke="#8E5C3D"
        strokeWidth={4}
      />
      {/* telunjuk menekan kapur */}
      <path d="M58 -14 Q 60 -28 80 -28 L 150 -30 Q 160 -20 150 -10 L 80 -6 Q 60 -4 58 -14 Z" fill="#EDBD97" stroke="#8E5C3D" strokeWidth={4} />
      <path d="M66 -22 Q 62 -16 66 -10" fill="none" stroke="#C78E6A" strokeWidth={3} />
      {/* jempol dari bawah */}
      <path d="M84 16 Q 84 4 100 4 L 150 8 Q 162 18 152 28 L 100 30 Q 84 30 84 16 Z" fill="#E3AC84" stroke="#8E5C3D" strokeWidth={4} />
      {/* ruas jari yang menggenggam */}
      <path d="M162 -36 Q 178 -14 170 6 M 190 -38 Q 204 -12 196 12" fill="none" stroke="#B57A55" strokeWidth={3.5} />
      <path d="M150 -30 Q 190 -46 228 -24" fill="none" stroke="#fff" strokeWidth={4} opacity={0.25} />
    </g>
  </g>
);
