/**
 * Peta kertas + sisipan perbesaran (map inset).
 *
 * <MapCard x y w h title>  lembar peta kertas tua bergaya (BUKAN peta akurat): laut, garis pantai, sungai berkelok,
 *                          kanal, jalan bergrid, satu lapangan. `pin` = titik penting (koordinat lokal kartu).
 * <MapInset>              lingkaran perbesaran yang "keluar" dari titik pin dengan dua garis penghubung
 *                          (p 0..1 = membuka). Isi lingkaran = peta yang sama diperbesar `mag` kali.
 * Ganti label (`labels`) untuk kota/negara lain; bentuk dibangkitkan dari `seed`.
 */
import React from "react";
import { D, HAND, INK, MAST } from "./palette";
import { Pt, clamp01, hash, hs, smooth } from "./util";

export type MapLabel = { x: number; y: number; text: string; size?: number; italic?: boolean; rot?: number };

/** Isi peta di koordinat lokal 0..w x 0..h. */
export const MapArt: React.FC<{ w: number; h: number; seed?: number; labels?: MapLabel[]; coast?: number }> = ({ w, h, seed = 3, labels = [], coast = 0.18 }) => {
  const coastPts: Pt[] = Array.from({ length: 12 }, (_, i) => ({ x: (w * i) / 11, y: h * coast + hs(seed + i) * h * 0.035 + Math.sin(i * 0.9) * h * 0.02 }));
  const sea = smooth(coastPts) + ` L${w} 0 L0 0 Z`;
  const river: Pt[] = Array.from({ length: 10 }, (_, i) => ({ x: w * (0.42 + Math.sin(i * 1.3 + seed) * 0.08 + hs(seed * 3 + i) * 0.03), y: h * coast + (h * (1 - coast) * i) / 9 }));
  const streetsV = Array.from({ length: 9 }, (_, i) => w * (0.08 + i * 0.11) + hs(seed + 40 + i) * 12);
  const streetsH = Array.from({ length: 10 }, (_, i) => h * (coast + 0.07 + i * 0.085) + hs(seed + 60 + i) * 10);
  return (
    <g>
      <rect width={w} height={h} fill="#E8DCC0" />
      <path d={sea} fill="#B9CCC8" />
      {[1, 2, 3].map((k) => (
        <path key={k} d={smooth(coastPts.map((p) => ({ x: p.x, y: p.y - k * 14 })))} fill="none" stroke="#8FAAA6" strokeWidth={2} opacity={0.6 - k * 0.15} />
      ))}
      <path d={smooth(coastPts)} fill="none" stroke="#6B7F7A" strokeWidth={4} />
      {streetsV.map((x, i) => (
        <line key={`v${i}`} x1={x} y1={h * coast + 10} x2={x + hs(seed + i) * 30} y2={h} stroke="#C7B48F" strokeWidth={i % 3 === 0 ? 9 : 4} />
      ))}
      {streetsH.map((y, i) => (
        <line key={`h${i}`} x1={0} y1={y} x2={w} y2={y + hs(seed + 80 + i) * 26} stroke="#C7B48F" strokeWidth={i % 3 === 1 ? 9 : 4} />
      ))}
      {Array.from({ length: 26 }, (_, i) => (
        <rect key={`b${i}`} x={hash(seed + i * 3) * w} y={h * coast + 30 + hash(seed + i * 5) * h * (0.75 - coast)} width={20 + hash(i) * 30} height={14 + hash(i * 2) * 22} fill="#BFA982" opacity={0.6} />
      ))}
      <rect x={w * 0.3} y={h * 0.5} width={w * 0.16} height={h * 0.1} fill="#B5C49A" stroke="#8E9F72" strokeWidth={3} />
      <path d={smooth(river)} fill="none" stroke="#9DB9B8" strokeWidth={16} />
      <path d={smooth(river)} fill="none" stroke="#7E9C9B" strokeWidth={3} />
      {labels.map((l, i) => (
        <text key={i} x={l.x} y={l.y} transform={l.rot ? `rotate(${l.rot} ${l.x} ${l.y})` : undefined} textAnchor="middle" fontFamily={l.italic ? MAST : INK} fontStyle={l.italic ? "italic" : "normal"} fontSize={l.size ?? 28} fill="#4A3F33" letterSpacing={l.italic ? 4 : 2}>
          {l.text}
        </text>
      ))}
    </g>
  );
};

/** Kartu peta di dunia. children digambar di atas peta (koordinat lokal 0..w, 0..h). */
export const MapCard: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; title?: string; seed?: number; labels?: MapLabel[]; children?: React.ReactNode }> = ({
  x,
  y,
  w,
  h,
  rot = 0,
  title,
  seed = 3,
  labels,
  children,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 - 22} y={-h / 2 - 22} width={w + 44} height={h + 44 + (title ? 70 : 0)} fill={D.paperWarm} filter="url(#shM)" />
    <g transform={`translate(${-w / 2} ${-h / 2})`}>
      <MapArt w={w} h={h} seed={seed} labels={labels} />
      <rect width={w} height={h} fill="url(#grain)" />
      <rect width={w} height={h} fill="url(#age)" />
      <rect width={w} height={h} fill="none" stroke="#5C4E3C" strokeWidth={4} />
      {/* lipatan peta */}
      <line x1={w / 2} y1={0} x2={w / 2} y2={h} stroke="#FFFFFF" strokeWidth={3} opacity={0.35} />
      <line x1={w / 2 + 3} y1={0} x2={w / 2 + 3} y2={h} stroke="#6B5434" strokeWidth={2} opacity={0.25} />
      <line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke="#FFFFFF" strokeWidth={3} opacity={0.3} />
      {children}
      {title ? (
        <text x={w / 2} y={h + 58} textAnchor="middle" fontFamily={MAST} fontWeight={700} fontSize={40} fill={D.ink} letterSpacing={6}>
          {title}
        </text>
      ) : null}
    </g>
  </g>
);

/** Penanda lokasi: titik merah + lingkaran berdenyut + label tulisan tangan. */
export const MapPin: React.FC<{ f: number; x: number; y: number; label?: string; at?: number }> = ({ f, x, y, label, at = 0 }) => {
  const t = clamp01((f - at) / 8);
  const ring = ((f - at) % 30) / 30;
  return t <= 0 ? null : (
    <g>
      <circle cx={x} cy={y} r={14 + ring * 50} fill="none" stroke={D.red} strokeWidth={4} opacity={(1 - ring) * 0.7} />
      <circle cx={x} cy={y} r={14 * t} fill={D.red} stroke="#FFF" strokeWidth={3} />
      {label ? (
        <text x={x + 26} y={y - 18} fontFamily={HAND} fontWeight={700} fontSize={36} fill={D.red} opacity={t}>
          {label}
        </text>
      ) : null}
    </g>
  );
};

/**
 * Sisipan perbesaran. from = titik di peta (lokal kartu, sudah ditambah offset kartu bila perlu, koordinat yang sama
 * dengan children), at = pusat lingkaran sisipan, r = jari-jari, mag = perbesaran, p = membuka 0..1.
 * children = isi yang diperbesar (biasanya <MapArt> yang sama + pin).
 */
export const MapInset: React.FC<{ id: string; from: Pt; at: Pt; r: number; mag: number; p: number; children: React.ReactNode }> = ({ id, from, at, r, mag, p, children }) => {
  if (p <= 0) return null;
  const rr = r * p;
  const c = { x: from.x + (at.x - from.x) * p, y: from.y + (at.y - from.y) * p };
  const ang = Math.atan2(c.y - from.y, c.x - from.x);
  const t1 = { x: c.x + Math.cos(ang + Math.PI / 2) * rr, y: c.y + Math.sin(ang + Math.PI / 2) * rr };
  const t2 = { x: c.x + Math.cos(ang - Math.PI / 2) * rr, y: c.y + Math.sin(ang - Math.PI / 2) * rr };
  return (
    <g>
      <circle cx={from.x} cy={from.y} r={r / mag} fill="none" stroke={D.ink} strokeWidth={4} opacity={p} />
      <path d={`M${from.x} ${from.y} L${t1.x} ${t1.y} M${from.x} ${from.y} L${t2.x} ${t2.y}`} stroke={D.ink} strokeWidth={3} strokeDasharray="10 8" opacity={0.7 * p} />
      <clipPath id={id}>
        <circle cx={c.x} cy={c.y} r={rr} />
      </clipPath>
      <circle cx={c.x} cy={c.y} r={rr + 14} fill={D.paper} filter="url(#shL)" />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${c.x} ${c.y}) scale(${mag}) translate(${-from.x} ${-from.y})`}>{children}</g>
      </g>
      <circle cx={c.x} cy={c.y} r={rr} fill="none" stroke={D.ink} strokeWidth={6} />
    </g>
  );
};
