/**
 * Properti meja (koordinat dunia).
 *
 * <Typewriter>  mesin tik dilihat dari depan-atas: kertas keluar dari rol, kereta (rol + kertas) bergeser ke kiri
 *               tiap huruf, lengan huruf menghantam titik ketik. children = isi kertas (pakai <Typed>).
 * <Bin>         keranjang sampah anyaman kawat (samping) + gumpalan kertas di dalam.
 * <Crumple>     gumpalan kertas (squash 0..1: 0 = lembar datar terlipat, 1 = bola).
 * <Mug>, <Pen>, <Lens>  cangkir kopi (atas), pulpen, kaca pembesar (memperbesar children di dalam lensa).
 */
import React from "react";
import { D, INK, MONO } from "./palette";
import { Pt, hash, hs, smooth } from "./util";

/**
 * Mesin tik. (x, y) = titik ketik (tempat lengan huruf menghantam) di dunia.
 * col = kolom huruf yang sedang diketik (kereta bergeser -col*cw), row = baris (kertas naik row*lh).
 * strike 0..1 = lengan sedang menghantam (1 = menempel kertas). paperW/paperH ukuran kertas, size = ukuran huruf.
 * children digambar di koordinat kertas (0,0 kiri atas); titik ketik baris 0 kolom 0 = (margin, top).
 */
export const Typewriter: React.FC<{
  x: number;
  y: number;
  col: number;
  row: number;
  strike: number;
  size?: number;
  lineH?: number;
  paperW?: number;
  paperH?: number;
  margin?: number;
  top?: number; // y baris pertama di kertas
  body?: string;
  children?: React.ReactNode;
}> = ({ x, y, col, row, strike, size = 40, lineH = 1.5, paperW = 760, paperH = 900, margin = 80, top = 140, body = "#1F2A26", children }) => {
  const cw = size * MONO;
  const lh = size * lineH;
  // posisi kertas: titik ketik (margin + col*cw, top + row*lh) harus jatuh di (x, y)
  const px = x - margin - col * cw;
  const py = y - top - row * lh;
  const platenY = y + 46;
  const carX = px - 120;
  const carW = paperW + 240;
  return (
    <g>
      {/* kertas (bagian yang sudah keluar dari rol) */}
      <g>
        <clipPath id="twPaper">
          <rect x={px - 20} y={py - 2000} width={paperW + 40} height={platenY - py + 2000 + 4} />
        </clipPath>
        <g clipPath="url(#twPaper)">
          <rect x={px} y={py} width={paperW} height={paperH} fill={D.paper} filter="url(#shM)" />
          <rect x={px} y={py} width={paperW} height={paperH} fill="url(#grain)" />
          <rect x={px} y={py} width={paperW} height={paperH} fill="url(#age)" opacity={0.6} />
          <g transform={`translate(${px} ${py})`}>{children}</g>
          {/* bayangan rol di kertas */}
          <rect x={px} y={platenY - 60} width={paperW} height={60} fill="url(#twShade)" />
        </g>
      </g>
      <defs>
        <linearGradient id="twShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="twRoll" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A3A3A" />
          <stop offset="0.35" stopColor="#0C0C0C" />
          <stop offset="0.7" stopColor="#1C1C1C" />
          <stop offset="1" stopColor="#050505" />
        </linearGradient>
        <linearGradient id="twBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={body} />
          <stop offset="1" stopColor="#0B0F0D" />
        </linearGradient>
      </defs>
      {/* kereta + rol */}
      <rect x={carX} y={platenY - 10} width={carW} height={70} rx={34} fill="url(#twRoll)" />
      <rect x={carX - 46} y={platenY + 2} width={52} height={46} rx={12} fill="#C9C9C4" />
      <rect x={carX + carW - 6} y={platenY + 2} width={52} height={46} rx={12} fill="#C9C9C4" />
      <rect x={carX + 30} y={platenY - 4} width={carW - 60} height={6} fill="#FFFFFF" opacity={0.12} />
      {/* skala kereta */}
      <rect x={carX + 40} y={platenY + 58} width={carW - 80} height={20} fill="#D9D3C2" />
      {Array.from({ length: Math.floor((carW - 80) / cw) }, (_, i) => (
        <line key={i} x1={carX + 40 + i * cw} y1={platenY + 58} x2={carX + 40 + i * cw} y2={platenY + (i % 5 ? 66 : 74)} stroke="#333" strokeWidth={2} />
      ))}
      {/* badan tetap (tidak ikut kereta) */}
      <path d={`M${x - 620} ${platenY + 90} L${x + 620} ${platenY + 90} L${x + 700} ${platenY + 900} L${x - 700} ${platenY + 900} Z`} fill="url(#twBody)" filter="url(#shL)" />
      <path d={`M${x - 620} ${platenY + 90} L${x + 620} ${platenY + 90}`} stroke="#7F8E86" strokeWidth={6} />
      <path d={`M${x - 600} ${platenY + 110} L${x + 600} ${platenY + 110} L${x + 640} ${platenY + 380} L${x - 640} ${platenY + 380} Z`} fill="#FFFFFF" opacity={0.05} />
      <rect x={x - 700} y={platenY + 380} width={1400} height={10} fill="#C9C2B0" opacity={0.55} />
      <rect x={x - 130} y={platenY + 300} width={260} height={50} rx={8} fill="#C9C2B0" opacity={0.85} />
      <text x={x} y={platenY + 336} textAnchor="middle" fontFamily={INK} fontSize={30} fill="#1F2A26" letterSpacing={8}>ARSIPA</text>
      {/* pemandu pita + penunjuk titik ketik */}
      <path d={`M${x - 46} ${y + 36} L${x + 46} ${y + 36} L${x + 30} ${y + 92} L${x - 30} ${y + 92} Z`} fill="#B9B7AE" />
      <rect x={x - 26} y={y + 14} width={52} height={22} fill="#7A1C1C" opacity={0.85} />
      <rect x={x - 26} y={y + 14} width={52} height={10} fill="#141414" opacity={0.9} />
      {/* keranjang lengan huruf (busur) */}
      {Array.from({ length: 23 }, (_, i) => {
        const a = Math.PI * (0.12 + (0.76 * i) / 22);
        const bx = x + Math.cos(a) * 300;
        const by = platenY + 200 + Math.sin(a) * -60 + 120;
        return <line key={i} x1={bx} y1={by} x2={x + Math.cos(a) * 150} y2={platenY + 150} stroke="#8D8F88" strokeWidth={6} opacity={0.5} />;
      })}
      {/* lengan huruf yang menghantam */}
      {strike > 0.02 ? (
        <g>
          <line x1={x + 40} y1={platenY + 230} x2={x + 40 * (1 - strike)} y2={y + 30 + (1 - strike) * 160} stroke="#8F918A" strokeWidth={9} strokeLinecap="round" />
          <rect x={x - 14} y={y + 8 + (1 - strike) * 160} width={28} height={30} rx={4} fill="#9C9E96" />
        </g>
      ) : null}
      {/* barisan tombol */}
      {[0, 1, 2, 3].map((r) =>
        Array.from({ length: 11 - (r === 3 ? 1 : 0) }, (_, i) => {
          const kx = x + (i - 5 + r * 0.25) * (92 + r * 8);
          const ky = platenY + 470 + r * 104;
          const rr = 34 + r * 3;
          return (
            <g key={`${r}-${i}`}>
              <line x1={kx} y1={ky} x2={kx * 0.85 + x * 0.15} y2={ky - 70} stroke="#3B403D" strokeWidth={8} />
              <circle cx={kx} cy={ky + 6} r={rr} fill="#000" opacity={0.5} />
              <circle cx={kx} cy={ky} r={rr} fill="#EDE8DA" stroke="#2A2A2A" strokeWidth={6} />
              <text x={kx} y={ky + 12} textAnchor="middle" fontFamily={INK} fontSize={32} fill="#222">
                {"QWERTYUIOPASDFGHJKLZXCVBNM1234567890"[(r * 11 + i) % 36]}
              </text>
            </g>
          );
        }),
      )}
    </g>
  );
};

/** Gumpalan kertas. squash 0 = lembar (sedikit kusut), 1 = bola kertas. */
export const Crumple: React.FC<{ x: number; y: number; r?: number; squash: number; rot?: number; seed?: number; tone?: string; children?: React.ReactNode }> = ({
  x,
  y,
  r = 120,
  squash,
  rot = 0,
  seed = 1,
  tone = D.paper,
  children,
}) => {
  const n = 14;
  const pts: Pt[] = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = r * (1 + hs(seed + i) * 0.22);
    return { x: Math.cos(a) * k, y: Math.sin(a) * k };
  });
  const s = 1 - squash * 0.6;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {squash < 0.98 && children ? <g opacity={1 - squash * 1.6}>{children}</g> : null}
      <g opacity={Math.min(1, squash * 2.5)}>
        <path d={smooth(pts, true) + " Z"} fill={tone} filter="url(#shM)" />
        <path d={smooth(pts, true) + " Z"} fill="url(#grain)" />
        {Array.from({ length: 9 }, (_, i) => {
          const a = hash(seed * 4 + i) * Math.PI * 2;
          const l = r * (0.4 + hash(seed + i * 3) * 0.5);
          return (
            <path
              key={i}
              d={`M${Math.cos(a) * l * 0.1} ${Math.sin(a) * l * 0.1} L${Math.cos(a + 0.4) * l * 0.6} ${Math.sin(a + 0.4) * l * 0.6} L${Math.cos(a) * l} ${Math.sin(a) * l}`}
              fill="none"
              stroke="#8C7A5E"
              strokeWidth={4}
              opacity={0.5}
            />
          );
        })}
        <path d={`M${-r * 0.5} ${-r * 0.2} L${-r * 0.1} ${r * 0.1} L${r * 0.4} ${-r * 0.3}`} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.5} />
      </g>
    </g>
  );
};

/** Keranjang sampah kawat (samping). (x, y) = tengah bibir atas. front = digambar di depan isi (pakai part). */
export const Bin: React.FC<{ x: number; y: number; w?: number; h?: number; part?: "back" | "front" }> = ({ x, y, w = 420, h = 480, part = "front" }) => {
  const bw = w * 0.78;
  if (part === "back")
    return (
      <g>
        <ellipse cx={x} cy={y + h + 10} rx={bw / 2 + 30} ry={30} fill="#000" opacity={0.4} />
        <ellipse cx={x} cy={y} rx={w / 2} ry={44} fill="#141210" />
      </g>
    );
  return (
    <g>
      {Array.from({ length: 15 }, (_, i) => {
        const t = i / 14;
        return <line key={i} x1={x - w / 2 + w * t} y1={y + 30 * Math.sin(t * Math.PI)} x2={x - bw / 2 + bw * t} y2={y + h + 20 * Math.sin(t * Math.PI)} stroke="#2E2E30" strokeWidth={6} />;
      })}
      {[0.25, 0.5, 0.75].map((t) => (
        <ellipse key={t} cx={x} cy={y + h * t} rx={(w + (bw - w) * t) / 2} ry={38} fill="none" stroke="#2E2E30" strokeWidth={6} strokeDasharray="0" opacity={0.9} />
      ))}
      <path d={`M${x - w / 2} ${y} A${w / 2} 44 0 0 0 ${x + w / 2} ${y}`} fill="none" stroke="#4A4A4E" strokeWidth={14} />
      <path d={`M${x - bw / 2} ${y + h} A${bw / 2} 30 0 0 0 ${x + bw / 2} ${y + h}`} fill="none" stroke="#3A3A3E" strokeWidth={12} />
    </g>
  );
};

/** Cangkir kopi dilihat dari atas. */
export const Mug: React.FC<{ x: number; y: number; r?: number; f?: number }> = ({ x, y, r = 110, f = 0 }) => (
  <g filter="url(#shM)">
    <rect x={x + r * 0.7} y={y - 26} width={r * 0.75} height={52} rx={26} fill="#E9E4DA" />
    <circle cx={x} cy={y} r={r} fill="#EFEAE0" />
    <circle cx={x} cy={y} r={r * 0.82} fill="#3B2314" />
    <circle cx={x} cy={y} r={r * 0.82} fill="none" stroke="#1E110A" strokeWidth={8} />
    <ellipse cx={x - r * 0.25 + Math.sin(f * 0.05) * 4} cy={y - r * 0.25} rx={r * 0.28} ry={r * 0.12} fill="#FFFFFF" opacity={0.18} />
  </g>
);

export const Pen: React.FC<{ x: number; y: number; rot?: number; len?: number; color?: string }> = ({ x, y, rot = -30, len = 420, color = "#1A1F3A" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} filter="url(#shM)">
    <rect x={-len / 2} y={-14} width={len * 0.86} height={28} rx={14} fill={color} />
    <path d={`M${len * 0.36} -14 L${len / 2} 0 L${len * 0.36} 14 Z`} fill="#C9C2B0" />
    <rect x={-len / 2 + 30} y={-20} width={len * 0.32} height={8} rx={4} fill="#C9A44E" />
    <rect x={-len / 2} y={-6} width={len * 0.86} height={5} fill="#FFFFFF" opacity={0.2} />
  </g>
);

/**
 * Kaca pembesar: lensa bulat di (x, y) radius r. children = dunia yang SAMA digambar ulang; lensa
 * memperbesarnya `mag` kali di sekitar titik (x, y). Gagang mengarah ke kanan bawah.
 */
export const Lens: React.FC<{ id: string; x: number; y: number; r?: number; mag?: number; handle?: number; children: React.ReactNode }> = ({ id, x, y, r = 200, mag = 2, handle = 40, children }) => (
  <g>
    <g transform={`translate(${x + r * 0.7} ${y + r * 0.7}) rotate(${handle})`} filter="url(#shL)">
      <rect x={0} y={-24} width={r * 1.4} height={48} rx={22} fill="#2B1B12" />
      <rect x={0} y={-24} width={r * 1.4} height={12} rx={6} fill="#FFFFFF" opacity={0.12} />
    </g>
    <clipPath id={id}>
      <circle cx={x} cy={y} r={r} />
    </clipPath>
    <g clipPath={`url(#${id})`}>
      <g transform={`translate(${x} ${y}) scale(${mag}) translate(${-x} ${-y})`}>{children}</g>
      <circle cx={x} cy={y} r={r} fill="url(#glass)" />
    </g>
    <circle cx={x} cy={y} r={r} fill="none" stroke="#1C1C1E" strokeWidth={26} filter="url(#shM)" />
    <circle cx={x} cy={y} r={r - 10} fill="none" stroke="#9A9A9E" strokeWidth={4} opacity={0.7} />
  </g>
);
