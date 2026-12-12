import React from "react";
import { AbsoluteFill } from "remotion";
import { BRAND, C, G, H, SANS, SERIF, W, Z, colX } from "./tokens";
import { EASE_IO, Rect, clamp01, prog, rectAt } from "./motion";

/** Bentuk logo fiktif. `build` 0..1: kepingan meluncur masuk dan mengunci. */
export const LogoShape: React.FC<{ size?: number; build?: number; shape?: typeof BRAND.shape; light?: boolean }> = ({
  size = 64,
  build = 1,
  shape = BRAND.shape,
  light = false,
}) => {
  const a = light ? "#FFFFFF" : BRAND.color;
  const b = light ? "rgba(255,255,255,0.62)" : BRAND.deep;
  const piece = (i: number) => {
    const t = clamp01(build * 1.6 - i * 0.2);
    const e = 1 - Math.pow(1 - t, 3);
    return { o: t > 0 ? 1 : 0, d: (1 - e) * 22 };
  };
  if (shape === "arch") {
    const p0 = piece(0), p1 = piece(1);
    return (
      <svg width={size} height={size} viewBox="0 0 64 64">
        <path d="M6 58 L6 34 A26 26 0 0 1 58 34 L58 58 L44 58 L44 34 A12 12 0 0 0 20 34 L20 58 Z" fill={a} opacity={p0.o} transform={`translate(0 ${-p0.d})`} />
        <rect x={26} y={44} width={12} height={14} fill={b} opacity={p1.o} transform={`translate(0 ${p1.d})`} />
      </svg>
    );
  }
  if (shape === "stack") {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64">
        {[0, 1, 2].map((i) => {
          const p = piece(i);
          return <rect key={i} x={6 + i * 6} y={10 + i * 17} width={52 - i * 12} height={12} rx={3} fill={i === 1 ? b : a} opacity={p.o} transform={`translate(${-p.d} 0)`} />;
        })}
      </svg>
    );
  }
  // kite: belah ketupat dari 4 segitiga, satu terangkat seperti layang-layang
  const tris = [
    { d: "M32 4 L32 32 L4 32 Z", fill: a, dx: -1, dy: -1 },
    { d: "M32 4 L60 32 L32 32 Z", fill: b, dx: 1, dy: -1 },
    { d: "M4 32 L32 32 L32 60 Z", fill: b, dx: -1, dy: 1 },
    { d: "M36 36 L58 36 L36 58 Z", fill: a, dx: 1, dy: 1 },
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{ overflow: "visible" }}>
      {tris.map((t, i) => {
        const p = piece(i);
        return <path key={i} d={t.d} fill={t.fill} opacity={p.o} transform={`translate(${t.dx * p.d} ${t.dy * p.d})`} />;
      })}
    </svg>
  );
};

/** Logo + nama merek. Nama: sans tebal + kata akhir serif italik. */
export const BrandMark: React.FC<{ size?: number; build?: number; light?: boolean; withName?: boolean }> = ({
  size = 56,
  build = 1,
  light = false,
  withName = true,
}) => {
  const words = BRAND.name.split(" ");
  const last = words.pop();
  const nameO = prog(build, 0.45, 1);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.3 }}>
      <LogoShape size={size} build={build} light={light} />
      {withName && (
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: size * 0.56,
            letterSpacing: -0.4,
            color: light ? C.onBrand : C.ink,
            opacity: nameO,
            transform: `translateX(${(1 - nameO) * -14}px)`,
            whiteSpace: "nowrap",
          }}
        >
          {words.join(" ")} <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, color: light ? C.onBrand2 : BRAND.color }}>{last}</span>
        </div>
      )}
    </div>
  );
};

/**
 * Panggung: kertas abu dingin, garis kolom grid 6 kolom (rambut), tanda registrasi,
 * kepala merek tetap di atas. Garis grid tergambar dari atas di awal video.
 */
export const Stage: React.FC<{ f: number; tag?: string; children?: React.ReactNode }> = ({ f, tag = "Karier", children }) => {
  const g = prog(f, 0, 22, EASE_IO);
  const edges: number[] = [];
  for (let i = 0; i < 6; i++) edges.push(colX(i), colX(i) + G.col);
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper, overflow: "hidden" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {edges.map((x, i) => (
          <line key={i} x1={x} x2={x} y1={0} y2={H * g} stroke={C.hair} strokeWidth={1.5} />
        ))}
        {[Z.top - 40, Z.bottom + 20].map((y, i) => (
          <line key={i} x1={0} x2={W * g} y1={y} y2={y} stroke={C.hair} strokeWidth={1.5} />
        ))}
        {[
          [G.m, Z.top - 40],
          [W - G.m, Z.top - 40],
          [G.m, Z.bottom + 20],
          [W - G.m, Z.bottom + 20],
        ].map(([x, y], i) => (
          <g key={i} stroke={C.ink3} strokeWidth={2} opacity={g}>
            <line x1={x - 12} x2={x + 12} y1={y} y2={y} />
            <line x1={x} x2={x} y1={y - 12} y2={y + 12} />
          </g>
        ))}
      </svg>
      <div style={{ position: "absolute", left: G.m, top: Z.head, right: G.m, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <BrandMark size={50} build={prog(f, 2, 26)} />
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 26,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: C.ink2,
            opacity: prog(f, 10, 24),
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ width: 12, height: 12, borderRadius: 6, background: BRAND.color, opacity: 0.5 + 0.5 * Math.abs(Math.sin(f * 0.12)) }} />
          {tag}
        </div>
      </div>
      {children}
    </AbsoluteFill>
  );
};

/**
 * Bidang warna merek yang berubah bentuk antar beat (tanda khas gaya ini):
 * kotak foto -> pita angka -> garis waktu -> kepala kartu -> panel -> kartu kontak.
 */
export const MorphBlock: React.FC<{ f: number; keys: { f: number; r: Rect }[]; color?: string; children?: React.ReactNode }> = ({
  f,
  keys,
  color = BRAND.color,
  children,
}) => {
  const r = rectAt(f, keys);
  if (r.w < 1 || r.h < 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        borderRadius: r.r,
        background: color,
        overflow: "hidden",
      }}
    >
      {/* pola garis halus di dalam bidang merek */}
      <svg width={r.w} height={r.h} style={{ position: "absolute", inset: 0, opacity: 0.12 }}>
        {Array.from({ length: Math.ceil((r.w + r.h) / 34) }).map((_, i) => (
          <line key={i} x1={i * 34} y1={0} x2={i * 34 - r.h} y2={r.h} stroke="#FFFFFF" strokeWidth={1.2} />
        ))}
      </svg>
      {children}
    </div>
  );
};

/**
 * Judul bagian: nomor bagian di kotak garis + label huruf kapital, lalu judul besar
 * (sans tebal, kata kunci serif italik warna merek). Kata judul naik satu per satu.
 */
export const SectionTitle: React.FC<{
  f: number;
  at: number;
  num: string;
  label: string;
  title: (string | { em: string })[];
  size?: number;
  y?: number;
  out?: number;
}> = ({ f, at, num, label, title, size = 88, y = Z.top, out = 99999 }) => {
  const o = prog(f, out, out + 12);
  const l = prog(f, at, at + 14);
  return (
    <div style={{ position: "absolute", left: G.m, top: y, width: G.inner, opacity: 1 - o, transform: `translateY(${-o * 40}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: l, transform: `translateX(${(1 - l) * -30}px)` }}>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 28,
            color: BRAND.color,
            border: `2.5px solid ${BRAND.color}`,
            borderRadius: 8,
            padding: "4px 12px",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {num}
        </div>
        <div style={{ height: 2.5, width: 40 * l, background: C.ink3 }} />
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: 3.5, textTransform: "uppercase", color: C.ink2 }}>{label}</div>
      </div>
      <div style={{ marginTop: 22, fontSize: size, lineHeight: 1.04, letterSpacing: -size * 0.03, color: C.ink }}>
        {title.map((w, i) => {
          const t = prog(f, at + 4 + i * 3, at + 20 + i * 3);
          const em = typeof w !== "string";
          return (
            <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", paddingBottom: 6, marginRight: size * 0.24 }}>
              <span
                style={{
                  display: "inline-block",
                  transform: `translateY(${(1 - t) * 105}%)`,
                  fontFamily: em ? SERIF : SANS,
                  fontStyle: em ? "italic" : "normal",
                  fontWeight: em ? 500 : 700,
                  color: em ? BRAND.color : C.ink,
                  letterSpacing: em ? -size * 0.01 : undefined,
                }}
              >
                {em ? w.em : w}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Strip kemajuan: segmen per bagian, bagian aktif terisi warna merek. */
export const Progress: React.FC<{ f: number; marks: number[]; end: number }> = ({ f, marks, end }) => {
  const n = marks.length;
  let idx = 0;
  marks.forEach((m, i) => {
    if (f >= m) idx = i;
  });
  const segW = (G.inner - 150 - (n - 1) * 10) / n;
  return (
    <div style={{ position: "absolute", left: G.m, top: Z.progress, width: G.inner, display: "flex", alignItems: "center", gap: 10, opacity: prog(f, 6, 20) }}>
      {marks.map((m, i) => {
        const next = i < n - 1 ? marks[i + 1] : end;
        const fill = clamp01((f - m) / (next - m));
        return (
          <div key={i} style={{ width: segW, height: 6, borderRadius: 3, background: C.line, overflow: "hidden" }}>
            <div style={{ width: `${fill * 100}%`, height: "100%", background: i <= idx ? BRAND.color : C.line }} />
          </div>
        );
      })}
      <div style={{ marginLeft: "auto", fontFamily: SANS, fontWeight: 600, fontSize: 26, color: C.ink2, fontVariantNumeric: "tabular-nums" }}>
        {String(idx + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
      </div>
    </div>
  );
};
