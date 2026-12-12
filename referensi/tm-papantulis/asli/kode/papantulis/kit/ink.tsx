/**
 * Tinta spidol: semua yang muncul di papan adalah daftar Item dengan jendela waktu t0..t1 (frame GLOBAL komposisi).
 * Selama t0..t1 item tergambar sedikit demi sedikit dan tangan (kit/hand.tsx) mengikuti ujungnya.
 *
 *   const items: Item[] = [
 *     stroke(circle(540, 800, 120, "kepala"), 10, 24),          // garis hitam, mulai frame 10, 24 frame
 *     fill(circle(540, 800, 120, "isi"), 36, 20, "yellow"),    // arsiran warna (aksen)
 *     write("Hemat [red:banget]", 540, 1100, 70, 60, 30),        // tulisan tangan
 *   ];
 *   <Ink items={items} t={frame} />
 *
 * Warna kata pada write(): "[red:kata]". Nama warna dari INK.
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { INK, InkName, MARKER, NOTE } from "./palette";
import { clamp01, lengthOf, pathD, pointAt, Pt, resample, slice } from "./geom";

export type StrokeItem = {
  kind: "stroke";
  pts: Pt[];
  color: string;
  w: number;
  t0: number;
  t1: number;
  alpha?: number;
  /** jangan tampilkan tangan untuk item ini (mis. garis yang "muncul sendiri") */
  noHand?: boolean;
  /** ujung panah di akhir garis */
  arrow?: boolean;
  /** garis putus-putus: panjang tiap ruas (px) */
  dash?: number;
};
export type WritePart = { s: string; c: string };
export type WriteItem = {
  kind: "write";
  x: number;
  y: number;
  size: number;
  parts: WritePart[];
  anchor: "start" | "middle" | "end";
  font: "marker" | "note";
  t0: number;
  t1: number;
  rot?: number;
  noHand?: boolean;
  alpha?: number;
};
export type FillItem = {
  kind: "fill";
  shape: Pt[];
  zig: Pt[];
  color: string;
  w: number;
  t0: number;
  t1: number;
  alpha: number;
  noHand?: boolean;
};
export type Item = StrokeItem | WriteItem | FillItem;

const col = (c: InkName | string) => (c in INK ? INK[c as InkName] : c);

/** Garis spidol. dur = lama digambar (frame). Lebar default 8 (garis utama), 5 untuk detail, 12 untuk tebal. */
export const stroke = (pts: Pt[], t0: number, dur: number, color: InkName | string = "black", o: Partial<StrokeItem> = {}): StrokeItem => ({
  kind: "stroke",
  pts,
  color: col(color),
  w: 8,
  t0,
  t1: t0 + Math.max(1, dur),
  ...o,
});

/** Beberapa garis berurutan dengan jeda kecil (tangan terangkat sebentar di antaranya). */
export const strokes = (list: Pt[][], t0: number, durEach: number, color: InkName | string = "black", gap = 3, o: Partial<StrokeItem> = {}): StrokeItem[] =>
  list.map((pts, i) => stroke(pts, t0 + i * (durEach + gap), durEach, color, o));

/** Lebar teks ditaksir dari jumlah huruf (cukup untuk sapuan pena dan mask). */
export const textWidth = (it: Pick<WriteItem, "parts" | "size" | "font">) =>
  it.parts.reduce((s, p) => s + p.s.length, 0) * it.size * (it.font === "note" ? 0.43 : 0.56);

/**
 * Tulisan tangan di papan. markup "Kopi? [red:Coret.]"; warna dasar hitam.
 * font "marker" (Mali tebal, teks besar) atau "note" (Patrick Hand, label kecil).
 */
export const write = (
  markup: string,
  x: number,
  y: number,
  size: number,
  t0: number,
  dur: number,
  o: Partial<WriteItem> & { base?: InkName | string } = {},
): WriteItem => {
  const parts: WritePart[] = [];
  const re = /\[(\w+):([^\]]+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  const base = col(o.base ?? "black");
  while ((m = re.exec(markup))) {
    if (m.index > last) parts.push({ s: markup.slice(last, m.index), c: base });
    parts.push({ s: m[2], c: col(m[1]) });
    last = m.index + m[0].length;
  }
  if (last < markup.length) parts.push({ s: markup.slice(last), c: base });
  return { kind: "write", x, y, size, parts, anchor: "middle", font: "marker", t0, t1: t0 + Math.max(1, dur), ...o };
};

/**
 * Arsiran warna di dalam bentuk tertutup (aksen warna). Spidol bolak-balik miring, dipotong rapi oleh bentuknya.
 * `shape` = garis tertutup (mis. circle()/box()/curve() yang kembali ke awal).
 */
export const fill = (shape: Pt[], t0: number, dur: number, color: InkName | string = "yellow", o: { w?: number; alpha?: number; angle?: number; noHand?: boolean } = {}): FillItem => {
  const w = o.w ?? 22;
  const ang = ((o.angle ?? -35) * Math.PI) / 180;
  const xs = shape.map((p) => p[0]);
  const ys = shape.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  // bentuk diputar ke sistem miring (u sepanjang sapuan, v tegak lurus) supaya zig-zag pas menutup bentuk
  const uv = shape.map(([x, y]) => [(x - cx) * c + (y - cy) * s, -(x - cx) * s + (y - cy) * c]);
  const u0 = Math.min(...uv.map((p) => p[0])) - w * 0.3;
  const u1 = Math.max(...uv.map((p) => p[0])) + w * 0.3;
  const v0 = Math.min(...uv.map((p) => p[1]));
  const v1 = Math.max(...uv.map((p) => p[1]));
  const gap = w * 0.75;
  const n = Math.max(1, Math.ceil((v1 - v0) / gap));
  const raw: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const v = v0 + ((v1 - v0) * i) / n;
    raw.push(i % 2 ? [u1, v] : [u0, v]);
  }
  const zig = resample(raw.map(([u, v]) => [cx + u * c - v * s, cy + u * s + v * c] as Pt), 14);
  return { kind: "fill", shape, zig, color: col(color), w, t0, t1: t0 + Math.max(1, dur), alpha: o.alpha ?? 0.9, noHand: o.noHand };
};

/** Progres 0..1 item di frame t (sedikit pelan di awal dan akhir sapuan). */
export const progress = (t: number, it: Item) =>
  interpolate(t, [it.t0, it.t1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });

const textLeft = (it: WriteItem) => {
  const w = textWidth(it);
  return it.anchor === "start" ? it.x : it.anchor === "end" ? it.x - w : it.x - w / 2;
};

/** Posisi ujung spidol untuk item pada fraksi p (koordinat papan). */
export const tipOf = (it: Item, p: number): Pt => {
  if (it.kind === "stroke") return pointAt(it.pts, p);
  if (it.kind === "fill") return pointAt(it.zig, p);
  const n = it.parts.reduce((s, q) => s + q.s.length, 0);
  // ujung naik-turun membentuk huruf, maju dari kiri ke kanan
  const x = textLeft(it) + textWidth(it) * p;
  const y = it.y - it.size * 0.34 + Math.sin(p * n * Math.PI * 1.7) * it.size * 0.24;
  if (!it.rot) return [x, y];
  const r = (it.rot * Math.PI) / 180;
  const dx = x - it.x;
  const dy = y - it.y;
  return [it.x + dx * Math.cos(r) - dy * Math.sin(r), it.y + dx * Math.sin(r) + dy * Math.cos(r)];
};

export const colorOf = (it: Item) => (it.kind === "write" ? it.parts[it.parts.length - 1].c : it.color);

const arrowHead = (pts: Pt[], w: number): string => {
  const n = pts.length;
  if (n < 2) return "";
  const b = pts[n - 1];
  const a = pts[Math.max(0, n - 4)];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const L = 18 + w * 2.2;
  const p1: Pt = [b[0] - L * Math.cos(ang - 0.5), b[1] - L * Math.sin(ang - 0.5)];
  const p2: Pt = [b[0] - L * Math.cos(ang + 0.5), b[1] - L * Math.sin(ang + 0.5)];
  return `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)} L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
};

const WriteEl: React.FC<{ it: WriteItem; id: string; p: number }> = ({ it, id, p }) => {
  const w = textWidth(it);
  const left = textLeft(it);
  return (
    <g opacity={it.alpha ?? 1} transform={it.rot ? `rotate(${it.rot} ${it.x} ${it.y})` : undefined}>
      {p < 1 ? (
        <defs>
          <clipPath id={id}>
            <rect x={left - 30} y={it.y - it.size * 1.4} width={(w + 60) * p + 4} height={it.size * 2} />
          </clipPath>
        </defs>
      ) : null}
      <text
        x={it.x}
        y={it.y}
        fontFamily={it.font === "note" ? NOTE : MARKER}
        fontWeight={it.font === "note" ? 400 : 700}
        fontSize={it.size}
        textAnchor={it.anchor}
        clipPath={p < 1 ? `url(#${id})` : undefined}
      >
        {it.parts.map((pt, i) => (
          <tspan key={i} fill={pt.c}>
            {pt.s}
          </tspan>
        ))}
      </text>
    </g>
  );
};

/**
 * Gambar daftar item di frame t. `idp` = awalan id unik per lapis (wajib unik bila ada beberapa <Ink> sekaligus).
 * Arsiran warna (fill) selalu di BAWAH garis hitam, seperti spidol warna yang ditimpa garis.
 */
export const Ink: React.FC<{ items: Item[]; t: number; idp: string }> = ({ items, t, idp }) => {
  const fills: React.ReactNode[] = [];
  const lines: React.ReactNode[] = [];
  items.forEach((it, i) => {
    if (t < it.t0) return;
    const p = progress(t, it);
    if (p <= 0.001) return;
    const key = `${idp}-${i}`;
    if (it.kind === "write") {
      lines.push(<WriteEl key={key} it={it} id={`${key}-m`} p={p} />);
      return;
    }
    if (it.kind === "fill") {
      fills.push(
        <g key={key}>
          <defs>
            <clipPath id={`${key}-c`}>
              <path d={pathD(it.shape) + "Z"} />
            </clipPath>
          </defs>
          <path
            d={pathD(slice(it.zig, p))}
            clipPath={`url(#${key}-c)`}
            fill="none"
            stroke={it.color}
            strokeWidth={it.w}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={it.alpha}
          />
        </g>,
      );
      return;
    }
    lines.push(
      <g key={key} opacity={it.alpha ?? 1}>
        <path
          d={it.dash ? pathD(slice(it.pts, p)) : pathD(it.pts)}
          pathLength={it.dash ? undefined : 1}
          strokeDasharray={it.dash ? `${it.dash} ${it.dash * 0.8}` : p >= 1 ? undefined : `${p.toFixed(4)} 2`}
          fill="none"
          stroke={it.color}
          strokeWidth={it.w}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {it.arrow && p > 0.97 ? (
          <path d={arrowHead(it.pts, it.w)} fill="none" stroke={it.color} strokeWidth={it.w} strokeLinecap="round" strokeLinejoin="round" />
        ) : null}
      </g>,
    );
  });
  return (
    <g>
      <g filter="url(#pt-fillink)">{fills}</g>
      <g filter="url(#pt-ink)">{lines}</g>
    </g>
  );
};

/** Item terakhir yang selesai kapan? (untuk menyusun jadwal adegan) */
export const endOf = (items: Item[]) => Math.max(...items.map((i) => i.t1));
/** Geser seluruh jadwal item sebanyak df frame. */
export const delay = <T extends Item>(items: T[], df: number): T[] => items.map((i) => ({ ...i, t0: i.t0 + df, t1: i.t1 + df }));
/** Pindahkan item ke tempat lain di papan. */
export const moveItems = <T extends Item>(items: T[], dx: number, dy: number): T[] =>
  items.map((it) => {
    if (it.kind === "stroke") return { ...it, pts: it.pts.map((p) => [p[0] + dx, p[1] + dy] as Pt) };
    if (it.kind === "fill") return { ...it, shape: it.shape.map((p) => [p[0] + dx, p[1] + dy] as Pt), zig: it.zig.map((p) => [p[0] + dx, p[1] + dy] as Pt) };
    return { ...it, x: it.x + dx, y: it.y + dy };
  });
/**
 * Susun ulang jadwal: item digambar berurutan mulai t0, lama tiap item sebanding panjangnya
 * (kecepatan `pxPerFrame`), jeda `gap` frame di antaranya. Cara paling cepat menulis adegan.
 */
export const sequence = <T extends Item>(items: T[], t0: number, pxPerFrame = 38, gap = 2, minDur = 4): T[] => {
  let t = t0;
  return items.map((it) => {
    const len = it.kind === "stroke" ? lengthOf(it.pts) : it.kind === "fill" ? lengthOf(it.zig) * 0.35 : textWidth(it) * 1.25;
    const d = Math.max(minDur, Math.round(len / pxPerFrame));
    const out = { ...it, t0: t, t1: t + d };
    t += d + gap;
    return out;
  });
};

// ---------------------------------------------------------------- posisi pena

export type PenState = {
  /** ujung spidol di koordinat papan */
  pos: Pt;
  color: string;
  /** 0 = menempel di papan, 1 = terangkat penuh */
  lift: number;
  /** 0 = di papan, 1 = keluar layar (kanan bawah) */
  away: number;
  drawing: boolean;
};

/**
 * Di mana tangan pada frame t. Aturan:
 * - ada item yang sedang digambar -> ujung di item itu.
 * - jeda <= 22 frame -> pena terangkat dan pindah melengkung ke awal item berikut.
 * - jeda lebih panjang -> tangan mundur keluar layar 12 frame, lalu masuk lagi 14 frame sebelum item berikut.
 */
export const penAt = (items: Item[], t: number): PenState | null => {
  const live = items.filter((it) => !it.noHand);
  if (!live.length) return null;
  let active: Item | null = null;
  for (const it of live) if (t >= it.t0 && t < it.t1 && (!active || it.t0 >= active.t0)) active = it;
  if (active) {
    const p = progress(t, active);
    return { pos: tipOf(active, p), color: colorOf(active), lift: 0, away: 0, drawing: true };
  }
  let prev: Item | null = null;
  let next: Item | null = null;
  for (const it of live) {
    if (it.t1 <= t && (!prev || it.t1 > prev.t1)) prev = it;
    if (it.t0 > t && (!next || it.t0 < next.t0)) next = it;
  }
  const OUT = 12;
  const IN = 14;
  if (prev && next && next.t0 - prev.t1 <= 22) {
    const u = clamp01((t - prev.t1) / Math.max(1, next.t0 - prev.t1));
    const a = tipOf(prev, 1);
    const b = tipOf(next, 0);
    const e = Easing.inOut(Easing.cubic)(u);
    return { pos: [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e], color: colorOf(next), lift: Math.sin(u * Math.PI), away: 0, drawing: false };
  }
  if (prev && t - prev.t1 < OUT) {
    const u = clamp01((t - prev.t1) / OUT);
    return { pos: tipOf(prev, 1), color: colorOf(prev), lift: Math.min(1, u * 3), away: Easing.in(Easing.cubic)(u), drawing: false };
  }
  if (next && next.t0 - t <= IN) {
    const u = clamp01((next.t0 - t) / IN);
    return { pos: tipOf(next, 0), color: colorOf(next), lift: Math.min(1, u * 3), away: Easing.in(Easing.cubic)(u), drawing: false };
  }
  return null;
};
