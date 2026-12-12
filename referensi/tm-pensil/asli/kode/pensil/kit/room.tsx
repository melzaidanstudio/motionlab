/**
 * Tempat dan benda dalam gaya pensil: kamar malam, jendela dengan pohon dan bulan, tirai, ranjang,
 * lemari, jam digital. Semua bentuk = garis pensil + arsiran (Tone) + usapan (Smudge) + hapusan (Erase).
 */
import React from "react";
import { Erase, Ghost, Guide, Line, PaperFill, Smudge, Tone } from "./marks";
import { ellipse, GRAPHITE, P, poly, rect, sr } from "./pencil";

export { Wardrobe } from "./wardrobe";

/**
 * Latar kamar gelap: seluruh bingkai diarsir. `holes` = bagian yang tidak diarsir (berkas cahaya).
 * Di bawah arsiran ada "debu grafit" (usapan rata yang sangat halus) supaya sela arsiran di bidang paling gelap
 * tidak terbaca sebagai bintik putih.
 */
export const NightFill: React.FC<{ tone: number; seed: string; holes?: P[][]; w?: number; h?: number }> = ({ tone, seed, holes, w = 1080, h = 1920 }) => (
  <g>
    {tone > 0.6 && (
      <path
        d={poly(rect(-200, -200, w + 400, h + 400)) + (holes ? holes.map((hh) => " " + poly(hh)).join("") : "")}
        fillRule="evenodd"
        fill={GRAPHITE}
        fillOpacity={0.3 * Math.min(1, (tone - 0.6) / 0.3)}
        filter="url(#smM)"
      />
    )}
    <Tone shape={rect(-60, -60, w + 120, h + 120)} tone={tone} seed={seed} angle={34} spacing={8} len={150} curved={false} holes={holes} />
    {/* sudut-sudut kamar diusap jari: grafit yang diratakan, makin pekat ke tepi */}
    <Smudge shape={rect(-200, -200, w + 400, 420)} dark={0.35 * tone} blur="L" curved={false} />
    <Smudge shape={rect(-200, -200, 300, h + 400)} dark={0.3 * tone} blur="L" curved={false} />
    <Smudge shape={rect(w - 100, -200, 300, h + 400)} dark={0.3 * tone} blur="L" curved={false} />
    <Smudge shape={rect(-200, h - 260, w + 400, 460)} dark={0.3 * tone} blur="L" curved={false} />
  </g>
);

/* ------------------------------------------------------------------ jendela */

type WindowProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  seed: string;
  /** gelap langit di luar (0.2 terang bulan .. 0.6) */
  sky?: number;
  /** tampilkan bulan dan pohon */
  outside?: boolean;
  /** pusat palang silang (relatif 0..1) */
  bar?: P;
};

export const Window: React.FC<WindowProps> = ({ x, y, w, h, seed, sky = 0.3, outside = true, bar = [0.5, 0.45] }) => {
  const glass = rect(x, y, w, h);
  const bx = x + w * bar[0];
  const by = y + h * bar[1];
  const t = 22; // tebal kusen
  return (
    <g>
      <PaperFill shape={glass} curved={false} />
      <Tone shape={glass} tone={sky} seed={seed + "sky"} angle={-12} spacing={12} len={200} curved={false} />
      {outside && (
        <g>
          {/* bulan: lingkaran yang dihapus bersih, dengan halo usapan */}
          <circle cx={x + w * 0.72} cy={y + h * 0.2} r={58} fill="#f4f0e8" />
          <Line pts={ellipse(x + w * 0.72, y + h * 0.2, 58, 58, 20)} seed={seed + "moon"} w={2.2} dark={0.5} closed />
          <Erase pts={ellipse(x + w * 0.72, y + h * 0.2, 80, 80, 20)} seed={seed + "halo"} w={26} strength={0.5} />
          {/* pohon: dahan pekat dari sisi kiri */}
          <Branches x={x} y={y} w={w} h={h} seed={seed} />
          {/* atap tetangga jauh di bawah: rumah ini tinggi */}
          <Tone shape={[[x, y + h * 0.88], [x + w * 0.3, y + h * 0.8], [x + w * 0.55, y + h * 0.86], [x + w, y + h * 0.78], [x + w, y + h], [x, y + h]]} tone={0.72} seed={seed + "roof"} angle={20} spacing={9} curved={false} />
          <Line pts={[[x, y + h * 0.88], [x + w * 0.3, y + h * 0.8], [x + w * 0.55, y + h * 0.86], [x + w, y + h * 0.78]]} seed={seed + "roofL"} w={2.4} />
        </g>
      )}
      {/* kilau kaca dihapus miring */}
      <Erase pts={[[x + w * 0.12, y + h * 0.42], [x + w * 0.3, y + h * 0.22]]} seed={seed + "gl1"} w={12} strength={0.55} />
      <Erase pts={[[x + w * 0.18, y + h * 0.48], [x + w * 0.33, y + h * 0.31]]} seed={seed + "gl2"} w={6} strength={0.45} />
      {/* kusen dan palang */}
      {[
        rect(x - t, y - t, w + t * 2, t),
        rect(x - t, y + h, w + t * 2, t * 1.6),
        rect(x - t, y - t, t, h + t * 2),
        rect(x + w, y - t, t, h + t * 2),
        rect(bx - t / 2, y, t, h),
        rect(x, by - t / 2, w, t),
      ].map((r, i) => (
        <g key={i}>
          <PaperFill shape={r} curved={false} />
          <Tone shape={r} tone={0.42} seed={`${seed}fr${i}`} angle={i % 2 ? 0 : 90} spacing={8} len={90} curved={false} />
          <Line pts={r} seed={`${seed}frl${i}`} w={2.6} closed />
        </g>
      ))}
      <Guide a={[x - 60, y - t]} b={[x + w + 60, y - t]} seed={seed + "g1"} />
      <Guide a={[x - t, y - 70]} b={[x - t, y + h + 80]} seed={seed + "g2"} />
    </g>
  );
};

const Branches: React.FC<{ x: number; y: number; w: number; h: number; seed: string }> = ({ x, y, w, h, seed }) => {
  const main: P[] = [[x - 10, y + h * 0.58], [x + w * 0.22, y + h * 0.5], [x + w * 0.42, y + h * 0.38], [x + w * 0.56, y + h * 0.34]];
  const twigs: P[][] = [
    [[x + w * 0.2, y + h * 0.51], [x + w * 0.3, y + h * 0.36], [x + w * 0.33, y + h * 0.26]],
    [[x + w * 0.38, y + h * 0.41], [x + w * 0.5, y + h * 0.45], [x + w * 0.62, y + h * 0.43]],
    [[x + w * 0.1, y + h * 0.55], [x + w * 0.16, y + h * 0.66], [x + w * 0.27, y + h * 0.7]],
    [[x + w * 0.45, y + h * 0.36], [x + w * 0.5, y + h * 0.27]],
  ];
  return (
    <g>
      <Line pts={main} seed={seed + "br0"} w={9} dark={0.85} amp={2} />
      <Line pts={main.map(([a, b]) => [a, b + 4] as P)} seed={seed + "br0b"} w={5} dark={0.7} amp={2} />
      {twigs.map((t, i) => (
        <Line key={i} pts={t} seed={`${seed}tw${i}`} w={4} dark={0.85} amp={1.6} />
      ))}
      {/* daun kering kecil */}
      {Array.from({ length: 10 }).map((_, i) => {
        const px = x + w * (0.12 + ((i * 0.37) % 0.5));
        const py = y + h * (0.33 + ((i * 0.21) % 0.35));
        return <path key={i} d={`M${px} ${py} q8 ${-10 + sr(seed + "lf" + i, 4)} 18 0 q-8 8 -18 0Z`} fill="#2a2a30" fillOpacity={0.75} />;
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ tirai */

type CurtainProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  seed: string;
  /** 0 = tertutup penuh, 1 = tersibak ke kanan */
  open: number;
  /** cahaya bulan dari belakang tirai (0..1): tirai jadi lebih terang */
  backlight?: number;
  /** bayangan tangan mengetuk di balik tirai: 0 = tidak ada, >0 = posisi ketuk (0..1) */
  knock?: number;
  knockOn?: boolean;
  /** arah tirai disibak: "right" (berkumpul di kanan) atau "left" */
  dir?: "left" | "right";
};

export const Curtain: React.FC<CurtainProps> = ({ x, y, w, h, seed, open, backlight = 0.5, knock = 0, knockOn = false, dir = "right" }) => {
  const minW = w * 0.2;
  const cw = w - (w - minW) * open + 20;
  const left = dir === "right" ? x + w + 20 - cw : x - 20;
  const folds = 7;
  const top = y - 30;
  const bot = y + h + 40;
  const right = left + cw;
  const shape: P[] =
    dir === "right"
      ? [[left, top], [right, top], [right + 6, bot], [left - 10 * (1 - open), bot]]
      : [[left, top], [right, top], [right + 10 * (1 - open), bot], [left - 6, bot]];
  const edgeLine: [P, P] = dir === "right" ? [shape[0], shape[3]] : [shape[1], shape[2]];
  return (
    <g>
      <PaperFill shape={shape} curved={false} />
      <Tone shape={shape} tone={0.55 - backlight * 0.35} seed={seed + "ct"} angle={88} spacing={11} len={160} curved={false} />
      {/* bayangan tangan di balik tirai: buku-buku jari menempel di kaca */}
      {knockOn && <KnockShadow cx={left + cw * 0.45} cy={y + h * 0.38} press={knock} />}
      {Array.from({ length: folds }).map((_, i) => {
        const fx = left + (cw / folds) * (i + 0.5);
        const fold: P[] = [[fx, top + 6], [fx + sr(seed + "fw" + i, 6), y + h * 0.5], [fx + sr(seed + "fz" + i, 10), bot - 4]];
        const band: P[] = [[fx, top], [fx + (cw / folds) * 0.35, top], [fx + (cw / folds) * 0.35 + 4, bot], [fx + 4, bot]];
        return (
          <g key={i}>
            <Tone shape={band} tone={0.5} seed={`${seed}fb${i}`} angle={92} spacing={8} len={220} curved={false} />
            <Line pts={fold} seed={`${seed}fl${i}`} w={2.2} dark={0.55} />
          </g>
        );
      })}
      <Line pts={edgeLine} seed={seed + "edge"} w={3} />
      <Line pts={[[x - 40, top], [x + w + 40, top]]} seed={seed + "rod"} w={5} />
      {/* ring gorden */}
      {Array.from({ length: folds + 1 }).map((_, i) => (
        <Line key={i} pts={ellipse(left + (cw / folds) * i, top, 9, 12, 10)} seed={`${seed}rg${i}`} w={2} closed />
      ))}
      <Ghost pts={[[x + w * 0.5, top + 10], [x + w * 0.52, bot - 20]]} seed={seed + "ghc"} dx={-24} />
    </g>
  );
};

/**
 * Bayangan tangan di balik tirai: telapak terbuka, jari panjang. Saat mengetuk, ujung jari menekan
 * (bayangan lebih tajam dan pekat). Hanya usapan, tanpa garis: benar-benar bayangan.
 */
const KnockShadow: React.FC<{ cx: number; cy: number; press: number }> = ({ cx, cy, press }) => {
  const s = 1.25 + press * 0.06;
  const d = 0.42 + press * 0.3;
  const fingers = [
    { x: -30, a: -0.22, l: 92 },
    { x: -10, a: -0.07, l: 104 },
    { x: 12, a: 0.06, l: 100 },
    { x: 32, a: 0.2, l: 84 },
  ];
  return (
    <g>
      {/* lengan samar */}
      <Smudge shape={[[cx - 34 * s, cy + 40 * s], [cx + 30 * s, cy + 40 * s], [cx + 44 * s, cy + 300 * s], [cx - 40 * s, cy + 300 * s]]} dark={0.3} blur="M" curved={false} />
      <Smudge shape={ellipse(cx, cy + 10 * s, 46 * s, 52 * s, 14)} dark={d} blur="S" />
      {fingers.map((f, i) => {
        const fx = cx + f.x * s + Math.sin(f.a) * f.l * 0.5 * s;
        const fy = cy - 36 * s - Math.cos(f.a) * f.l * 0.5 * s;
        return <Smudge key={i} shape={ellipse(fx, fy, 10 * s, (f.l / 2) * s, 10, 0, Math.PI * 2, f.a)} dark={d} blur="S" />;
      })}
      <Smudge shape={ellipse(cx - 52 * s, cy + 6 * s, 11 * s, 36 * s, 10, 0, Math.PI * 2, -0.9)} dark={d} blur="S" />
    </g>
  );
};
/* ------------------------------------------------------------------ ranjang, bantal, selimut */

export const Pillow: React.FC<{ shape: P[]; seed: string; tone?: number }> = ({ shape, seed, tone = 0.3 }) => (
  <g>
    <PaperFill shape={shape} />
    <Tone shape={shape} tone={tone} seed={seed + "pt"} angle={-20} spacing={11} />
    <Line pts={shape} seed={seed + "pl"} w={3} closed />
  </g>
);

/** Selimut: bidang dengan lipatan melengkung. */
export const Blanket: React.FC<{ shape: P[]; seed: string; tone?: number; folds?: P[][] }> = ({ shape, seed, tone = 0.35, folds = [] }) => (
  <g>
    <PaperFill shape={shape} />
    <Tone shape={shape} tone={tone} seed={seed + "bt"} angle={-28} spacing={10} />
    {folds.map((f, i) => (
      <g key={i}>
        <Line pts={f} seed={`${seed}bf${i}`} w={2.6} dark={0.6} />
        <Smudge shape={f.map(([a, b]) => [a + 6, b + 14] as P).concat(f.slice().reverse().map(([a, b]) => [a + 2, b + 2] as P))} dark={0.3} blur="S" />
      </g>
    ))}
    <Line pts={shape} seed={seed + "bl"} w={3.2} closed />
  </g>
);

const lerp2 = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Jam digital: angka tujuh-segmen digambar pensil, layar dihapus terang. */
export const Clock: React.FC<{ x: number; y: number; s?: number; seed: string; text?: string; blink?: boolean }> = ({ x, y, s = 1, seed, text = "03:00", blink = true }) => {
  const W = 300 * s;
  const H = 130 * s;
  const body = rect(x, y, W, H);
  const segs: Record<string, number[]> = {
    "0": [0, 1, 2, 3, 4, 5],
    "3": [0, 1, 2, 3, 6],
  };
  const digit = (ch: string, dx: number) => {
    const on = segs[ch] ?? [];
    const w = 34 * s;
    const h = 36 * s;
    const ox = x + dx;
    const oy = y + 28 * s;
    const lines: [P, P][] = [
      [[ox, oy], [ox + w, oy]],
      [[ox + w, oy], [ox + w, oy + h]],
      [[ox + w, oy + h], [ox + w, oy + h * 2]],
      [[ox, oy + h * 2], [ox + w, oy + h * 2]],
      [[ox, oy + h], [ox, oy + h * 2]],
      [[ox, oy], [ox, oy + h]],
      [[ox, oy + h], [ox + w, oy + h]],
    ];
    return on.map((i) => <Line key={ch + dx + i} pts={[lerp2(lines[i][0], lines[i][1], 0.1), lerp2(lines[i][0], lines[i][1], 0.9)]} seed={`${seed}d${dx}${i}`} w={8 * s} dark={0.95} amp={0.5} />);
  };
  const chars = text.split("");
  return (
    <g>
      <PaperFill shape={body} curved={false} />
      <Tone shape={body} tone={0.85} seed={seed + "cb"} angle={20} spacing={7} curved={false} />
      {/* layar menyala = kertas dihapus */}
      <path d={`M${x + 18 * s} ${y + 16 * s} H${x + W - 18 * s} V${y + H - 16 * s} H${x + 18 * s} Z`} fill="#f4f0e8" fillOpacity={0.92} />
      <Erase pts={[[x + 10 * s, y + 66 * s], [x + W - 10 * s, y + 66 * s]]} seed={seed + "scr"} w={110 * s} strength={0.5} />
      <Line pts={body} seed={seed + "cl"} w={3} closed />
      {chars.map((c, i) => {
        const dx = 34 * s + i * 52 * s;
        if (c === ":") {
          return blink ? (
            <g key={i}>
              <circle cx={x + dx + 10 * s} cy={y + 52 * s} r={5 * s} fill="#2a2a30" />
              <circle cx={x + dx + 10 * s} cy={y + 88 * s} r={5 * s} fill="#2a2a30" />
            </g>
          ) : null;
        }
        return <g key={i}>{digit(c, i > 2 ? dx - 26 * s : dx)}</g>;
      })}
    </g>
  );
};
