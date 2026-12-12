/**
 * Persamaan dari SVG murni: tiap persamaan adalah daftar TOKEN berkunci. Lebar token diukur dengan huruf asli
 * (canvas measureText, setelah <MathStage> menunggu huruf), jadi tiap token punya posisi sendiri dan bisa:
 *   - ditulis satu per satu (Eq, p 0..1),
 *   - pindah mulus ke persamaan berikutnya: token berkunci sama meluncur ke tempat barunya (EqMorph),
 *   - diberi kotak sorot yang tergambar (EqBox).
 *
 * Token:
 *   { k: "x", s: "x", it: true }           teks (it = miring untuk variabel)
 *   { k: "eq", sym: "=" }                   simbol garis: "=" "≈" "+" "−" "×" "→" (digambar, bisa morph = <-> ≈)
 *   { k: "f", frac: ["1", "3"] }            pecahan bertumpuk
 *   { k: "two", s: "2", sup: true }         pangkat (kecil, naik)
 *   c: warna (nama palet atau hex), sp: spasi tambahan setelah token (dalam em).
 *
 *   const A: Tok[] = [t("a", "0,999…"), sym("eq", "≈"), t("one", "1")];
 *   <Eq toks={A} y={900} size={150} p={ramp(f, 0, 30)} />
 */
import React from "react";
import { lerp } from "../../../core/ease";
import { clamp01, lerpPts, mixC, P, ptsPath } from "./geom";
import { C, hue, MATH } from "./palette";

export type SymName = "=" | "≈" | "+" | "−" | "×" | "→";
export type Tok = {
  k: string;
  s?: string;
  sym?: SymName;
  frac?: [string, string];
  it?: boolean;
  sup?: boolean;
  bold?: boolean;
  c?: string;
  sp?: number;
};

/* ---------- pembuat token singkat ---------- */
export const t = (k: string, s: string, c?: string, extra: Partial<Tok> = {}): Tok => ({ k, s, c, ...extra });
export const v = (k: string, s: string, c?: string): Tok => ({ k, s, c, it: true });
export const sym = (k: string, s: SymName, c?: string): Tok => ({ k, sym: s, c });
export const frac = (k: string, n: string, d: string, c?: string): Tok => ({ k, frac: [n, d], c });
export const sup = (k: string, s: string, c?: string): Tok => ({ k, s, c, sup: true });

/* ---------- ukur teks ---------- */
let ctx: CanvasRenderingContext2D | null = null;
const cache = new Map<string, number>();
export const textW = (s: string, size: number, italic = false, weight = 400, family = MATH): number => {
  const key = `${family}|${italic}|${weight}|${s}`;
  let w1 = cache.get(key);
  if (w1 === undefined) {
    if (!ctx) ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return s.length * size * 0.5;
    ctx.font = `${italic ? "italic " : ""}${weight} 100px "${family}"`;
    w1 = ctx.measureText(s).width / 100;
    cache.set(key, w1);
  }
  return w1 * size;
};

/* ---------- simbol garis (dua garis tiap simbol, 24 titik per garis, satuan em) ---------- */
const N = 24;
const line = (x0: number, y0: number, x1: number, y1: number): P[] => Array.from({ length: N }, (_, i) => ({ x: lerp(x0, x1, i / (N - 1)), y: lerp(y0, y1, i / (N - 1)) }));
const wave = (y: number): P[] => Array.from({ length: N }, (_, i) => {
  const u = i / (N - 1);
  return { x: lerp(-0.3, 0.3, u), y: y - 0.07 * Math.sin(u * Math.PI * 2) };
});
const MID = -0.27; // tinggi garis tengah huruf (em di atas baseline)
export const SYM: Record<SymName, [P[], P[]]> = {
  "=": [line(-0.3, MID - 0.1, 0.3, MID - 0.1), line(-0.3, MID + 0.1, 0.3, MID + 0.1)],
  "≈": [wave(MID - 0.1), wave(MID + 0.1)],
  "+": [line(-0.26, MID, 0.26, MID), line(0, MID - 0.26, 0, MID + 0.26)],
  "−": [line(-0.26, MID, 0.26, MID), line(-0.26, MID, 0.26, MID)],
  "×": [line(-0.19, MID - 0.19, 0.19, MID + 0.19), line(-0.19, MID + 0.19, 0.19, MID - 0.19)],
  "→": [line(-0.32, MID, 0.3, MID), [...line(0.14, MID - 0.14, 0.31, MID).slice(0, 12), ...line(0.31, MID, 0.14, MID + 0.14).slice(12)]],
};
const SYM_W = 0.62; // lebar kotak simbol (em)
const SYM_PAD = 0.24; // ruang kiri-kanan simbol (em)

/* ---------- tata letak ---------- */
export type Placed = { tok: Tok; x: number; w: number; size: number; dy: number };
const SUP_SCALE = 0.6;
const tokSize = (tok: Tok, size: number) => (tok.sup ? size * SUP_SCALE : size);
const tokW = (tok: Tok, size: number): number => {
  const s = tokSize(tok, size);
  if (tok.sym) return s * (SYM_W + 2 * SYM_PAD);
  if (tok.frac) return Math.max(textW(tok.frac[0], s * 0.72), textW(tok.frac[1], s * 0.72)) + s * 0.24;
  return textW(tok.s ?? "", s, tok.it, tok.bold ? 600 : 400);
};

/** Tata letak satu baris token, rata tengah di cx. Mengembalikan posisi kiri tiap token + lebar total. */
export const eqLayout = (toks: Tok[], size: number, cx = 540): { items: Placed[]; width: number; left: number } => {
  const gap = size * 0.06;
  const ws = toks.map((tk) => tokW(tk, size));
  const width = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, toks.length - 1) + toks.reduce((a, tk) => a + (tk.sp ?? 0) * size, 0);
  let x = cx - width / 2;
  const items = toks.map((tok, i) => {
    const it: Placed = { tok, x, w: ws[i], size: tokSize(tok, size), dy: tok.sup ? -size * 0.42 : 0 };
    x += ws[i] + gap + (tok.sp ?? 0) * size;
    return it;
  });
  return { items, width, left: cx - width / 2 };
};

/** Pusat (x,y) token berkunci k dalam tata letak (untuk panah, label, garis penunjuk). */
export const tokCenter = (toks: Tok[], k: string, size: number, cx: number, y: number): P => {
  const it = eqLayout(toks, size, cx).items.find((i) => i.tok.k === k);
  if (!it) return { x: cx, y };
  return { x: it.x + it.w / 2, y: y + it.dy - it.size * 0.3 };
};

/* ---------- gambar satu token ---------- */
const TokDraw: React.FC<{ it: Placed; y: number; color: string; op: number; symPts?: [P[], P[]]; glow?: boolean }> = ({ it, y, color, op, symPts, glow }) => {
  const { tok, x, w, size, dy } = it;
  const by = y + dy;
  const filter = glow ? "url(#glow)" : undefined;
  if (tok.sym) {
    const pts = symPts ?? SYM[tok.sym];
    const cx = x + w / 2;
    return (
      <g opacity={op} filter={filter}>
        {pts.map((ln, i) => (
          <path
            key={i}
            d={ptsPath(ln.map((p) => ({ x: cx + p.x * size, y: by + p.y * size })))}
            stroke={color}
            strokeWidth={Math.max(3, size * 0.055)}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}
      </g>
    );
  }
  if (tok.frac) {
    const fs = size * 0.72;
    const cx = x + w / 2;
    const barY = by - size * 0.29;
    return (
      <g opacity={op} filter={filter} fill={color}>
        <text x={cx} y={barY - size * 0.12} textAnchor="middle" fontFamily={MATH} fontSize={fs}>
          {tok.frac[0]}
        </text>
        <rect x={x + size * 0.04} y={barY - size * 0.025} width={w - size * 0.08} height={Math.max(3, size * 0.05)} rx={2} />
        <text x={cx} y={barY + fs * 0.78} textAnchor="middle" fontFamily={MATH} fontSize={fs}>
          {tok.frac[1]}
        </text>
      </g>
    );
  }
  return (
    <text
      x={x}
      y={by}
      opacity={op}
      filter={filter}
      fontFamily={MATH}
      fontStyle={tok.it ? "italic" : "normal"}
      fontWeight={tok.bold ? 600 : 400}
      fontSize={size}
      fill={color}
    >
      {tok.s}
    </text>
  );
};

/**
 * Persamaan yang menulis dirinya: token muncul kiri ke kanan (naik sedikit + terang lalu tenang ke warnanya).
 * p 0..1 = kemajuan menulis seluruh persamaan. glowKeys = token yang diberi cahaya.
 */
export const Eq: React.FC<{
  toks: Tok[];
  y: number;
  size?: number;
  cx?: number;
  p?: number;
  /** alternatif p: jumlah token yang sudah tampil (boleh pecahan). shown=2.5 -> token ke-3 setengah muncul. */
  shown?: number;
  color?: string;
  opacity?: number;
  glowKeys?: string[];
  /** tata letak dihitung dari daftar ini (mis. persamaan lengkap) supaya token yang sudah tampil tidak bergeser */
  layoutToks?: Tok[];
}> = ({ toks, y, size = 120, cx = 540, p = 1, shown, color = C.chalk, opacity = 1, glowKeys = [], layoutToks }) => {
  const items = eqLayout(layoutToks ?? toks, size, cx).items.filter((it) => toks.some((tk) => tk.k === it.tok.k));
  const n = items.length;
  return (
    <g opacity={opacity}>
      {items.map((it, i) => {
        const a = shown !== undefined ? clamp01(shown - i) : clamp01((p * (n + 1.5) - i) / 2.5);
        const base = hue(it.tok.c ?? color);
        const col = mixC("#FFFFFF", base, 0.35 + 0.65 * a);
        return (
          <g key={it.tok.k} transform={`translate(0 ${((1 - a) * size * 0.18).toFixed(2)})`}>
            <TokDraw it={it} y={y} color={col} op={a} glow={glowKeys.includes(it.tok.k)} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Persamaan A berubah menjadi persamaan B. Token berkunci sama meluncur (lengkung kecil) ke posisi barunya,
 * warnanya bercampur, simbol "=" <-> "≈" berubah bentuk. Token yang hanya ada di A memudar turun; yang hanya di B
 * muncul naik. Ukuran dan tinggi bisa berbeda (sizeA/sizeB, yA/yB).
 */
export const EqMorph: React.FC<{
  a: Tok[];
  b: Tok[];
  t: number;
  yA: number;
  yB?: number;
  sizeA?: number;
  sizeB?: number;
  cx?: number;
  color?: string;
  arc?: number;
  glowKeys?: string[];
}> = ({ a, b, t: tt, yA, yB = yA, sizeA = 120, sizeB = sizeA, cx = 540, color = C.chalk, arc = 0.35, glowKeys = [] }) => {
  const t = clamp01(tt);
  const LA = eqLayout(a, sizeA, cx).items;
  const LB = eqLayout(b, sizeB, cx).items;
  const out: React.ReactNode[] = [];
  const y = lerp(yA, yB, t);
  for (const ia of LA) {
    const ib = LB.find((x) => x.tok.k === ia.tok.k);
    const ca = hue(ia.tok.c ?? color);
    if (!ib) {
      out.push(
        <g key={"a" + ia.tok.k} transform={`translate(0 ${(t * sizeA * 0.35).toFixed(2)})`}>
          <TokDraw it={ia} y={lerp(yA, yB, t)} color={ca} op={1 - clamp01(t * 2.2)} />
        </g>,
      );
      continue;
    }
    const cb = hue(ib.tok.c ?? color);
    const size = lerp(ia.size, ib.size, t);
    const x = lerp(ia.x, ib.x, t);
    const w = lerp(ia.w, ib.w, t);
    const travel = clamp01(Math.abs(ib.x - ia.x) / (size * 1.5));
    const dy = lerp(ia.dy, ib.dy, t) - Math.sin(Math.PI * t) * arc * size * travel * (ia.x < ib.x ? 1 : -1) * 0.5;
    const mid: Placed = { tok: ia.tok, x, w, size, dy };
    const col = mixC(ca, cb, t);
    const sameText = (ia.tok.s ?? "") === (ib.tok.s ?? "") && !!ia.tok.frac === !!ib.tok.frac;
    if (ia.tok.sym && ib.tok.sym) {
      const sp = SYM[ia.tok.sym].map((ln, i) => lerpPts(ln, SYM[ib.tok.sym as SymName][i], t)) as [P[], P[]];
      out.push(<TokDraw key={ia.tok.k} it={mid} y={y} color={col} op={1} symPts={sp} glow={glowKeys.includes(ia.tok.k)} />);
    } else if (sameText) {
      out.push(<TokDraw key={ia.tok.k} it={{ ...mid, tok: t < 0.5 ? ia.tok : ib.tok }} y={y} color={col} op={1} glow={glowKeys.includes(ia.tok.k)} />);
    } else {
      out.push(
        <g key={ia.tok.k}>
          <TokDraw it={{ ...mid, tok: ia.tok, x: x + (w - ia.w * (size / ia.size)) / 2 }} y={y} color={col} op={1 - clamp01(t * 2 - 0.3)} />
          <TokDraw it={{ ...mid, tok: ib.tok, x: x + (w - ib.w * (size / ib.size)) / 2 }} y={y} color={col} op={clamp01(t * 2 - 0.7)} glow={glowKeys.includes(ib.tok.k)} />
        </g>,
      );
    }
  }
  for (const ib of LB) {
    if (LA.find((x) => x.tok.k === ib.tok.k)) continue;
    const a2 = clamp01(t * 2 - 0.8);
    out.push(
      <g key={"b" + ib.tok.k} transform={`translate(0 ${((1 - a2) * sizeB * 0.3).toFixed(2)})`}>
        <TokDraw it={ib} y={y} color={hue(ib.tok.c ?? color)} op={a2} glow={glowKeys.includes(ib.tok.k)} />
      </g>,
    );
  }
  return <g>{out}</g>;
};

/**
 * Kotak sorot membulat yang tergambar di sekeliling token-token berkunci `keys` (p 0..1 = garis berjalan,
 * isi tipis menyusul). Pakai tata letak yang sama dengan Eq (toks, size, cx, y).
 */
export const EqBox: React.FC<{ toks: Tok[]; keys: string[]; y: number; size?: number; cx?: number; p: number; color?: string; pad?: number }> = ({
  toks,
  keys,
  y,
  size = 120,
  cx = 540,
  p,
  color = C.saffron,
  pad = 0.16,
}) => {
  if (p <= 0) return null;
  const sel = eqLayout(toks, size, cx).items.filter((i) => keys.includes(i.tok.k));
  if (!sel.length) return null;
  const hasFrac = sel.some((i) => i.tok.frac);
  const x0 = Math.min(...sel.map((i) => i.x)) - size * pad;
  const x1 = Math.max(...sel.map((i) => i.x + i.w)) + size * pad;
  const top = y - size * (hasFrac ? 1.05 : 0.86) - size * pad * 0.5;
  const bot = y + size * (hasFrac ? 0.5 : 0.24) + size * pad * 0.5;
  const col = hue(color);
  return (
    <g>
      <rect x={x0} y={top} width={x1 - x0} height={bot - top} rx={size * 0.14} fill={col} opacity={0.12 * clamp01(p * 2 - 1)} />
      <rect
        x={x0}
        y={top}
        width={x1 - x0}
        height={bot - top}
        rx={size * 0.14}
        fill="none"
        stroke={col}
        strokeWidth={4}
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - clamp01(p)}
        filter="url(#glow)"
      />
    </g>
  );
};
