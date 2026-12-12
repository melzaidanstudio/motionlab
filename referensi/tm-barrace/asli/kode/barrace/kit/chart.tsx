/**
 * Grafik balapan: garis sumbu yang ikut melebar, bar meluncur antarbaris, nama di kiri, lencana di ujung bar,
 * nilai yang berdetak di kanan lencana.
 *
 *   const L = LAYOUT;                                    // atau { ...LAYOUT, top: 700, rows: 8 }
 *   const geo = barGeometry(race, f, L);                 // posisi tiap bar (untuk kamera, panah, cap)
 *   <RaceChart race={race} f={f} layout={L} badges={BADGES} focus={{ VNM: 1 }} format={(v) => ringkas(v)} />
 */
import React from "react";
import { C, NUM, SANS } from "./palette";
import { Race } from "./race";
import { Badge } from "./badges";
import { angka } from "./format";

export type Layout = {
  top: number; // y baris pertama (atas bar peringkat 1)
  rowH: number; // jarak antarbaris
  barH: number; // tebal bar
  rows: number; // jumlah baris yang tampil (peringkat >= rows disembunyikan)
  nameX: number; // tepi kanan kolom nama
  x0: number; // pangkal bar
  xMax: number; // ujung bar pemimpin
  badgeR: number;
  gridTop: number; // y label angka sumbu
};

/** Tata letak bawaan 1080x1920: 6 baris di y 650-1300, nama kiri, ruang nilai di kanan. */
export const LAYOUT: Layout = { top: 650, rowH: 108, barH: 78, rows: 6, nameX: 246, x0: 266, xMax: 770, badgeR: 37, gridTop: 618 };

export type BarGeo = { id: string; rank: number; y: number; cy: number; x1: number; cx: number; v: number | null; valueX: number };

/** Posisi tiap bar pada frame f. x1 = ujung bar, cx = pusat lencana, valueX = awal teks nilai. */
export const barGeometry = (race: Race, f: number, L: Layout = LAYOUT): Record<string, BarGeo> => {
  const rank = race.rank(f);
  const max = race.max(f);
  const out: Record<string, BarGeo> = {};
  for (const s of race.ds.series) {
    const v = race.value(s.id, f);
    const r = rank[s.id] ?? 99;
    const y = L.top + r * L.rowH;
    const w = v == null ? 0 : (v / max) * (L.xMax - L.x0);
    const x1 = L.x0 + w;
    const cx = L.x0 + Math.max(w, L.badgeR + 4);
    out[s.id] = { id: s.id, rank: r, y, cy: y + L.barH / 2, x1, cx, v, valueX: cx + L.badgeR + 14 };
  }
  return out;
};

const NICE = [1, 2, 2.5, 5];

/** Garis sumbu tegak yang muncul/menghilang halus saat skala berubah. */
const Grid: React.FC<{ max: number; L: Layout; bottom: number; unit?: string }> = ({ max, L, bottom }) => {
  const span = L.xMax - L.x0;
  const lines = new Map<number, number>();
  for (let e = -2; e <= 8; e++) {
    for (const n of NICE) {
      const step = n * Math.pow(10, e);
      const px = (step / max) * span;
      const op = Math.min(1, Math.max(0, (px - 80) / 70)) * Math.min(1, Math.max(0, (560 - px) / 160));
      if (op <= 0.01) continue;
      for (let k = 1; k * step <= max * 1.02; k++) {
        const v = +(k * step).toPrecision(6);
        lines.set(v, Math.max(lines.get(v) ?? 0, op));
      }
    }
  }
  return (
    <g>
      {[...lines.entries()].map(([v, op]) => {
        const x = L.x0 + (v / max) * span;
        return (
          <g key={v} opacity={op}>
            <line x1={x} x2={x} y1={L.gridTop + 12} y2={bottom} stroke={C.grid} strokeWidth={2} />
            <text x={x} y={L.gridTop} textAnchor="middle" fontFamily={NUM} fontWeight={600} fontSize={28} fill={C.gridText}>
              {angka(v, v < 10 && v % 1 ? 1 : 0)}
            </text>
          </g>
        );
      })}
      <line x1={L.x0} x2={L.x0} y1={L.gridTop + 12} y2={bottom} stroke="rgba(200,212,255,0.35)" strokeWidth={3} />
    </g>
  );
};

export type RaceChartProps = {
  race: Race;
  f: number;
  layout?: Layout;
  /** Lencana per id (bendera/ikon/inisial). */
  badges: Record<string, React.ReactNode>;
  /** Warna latar lencana per id (opsional). */
  badgeBg?: Record<string, string>;
  /** Sorot peserta 0..1: yang disorot menyala, yang lain meredup sebanding sorotan terbesar. */
  focus?: Record<string, number>;
  /** Sorot merah (krisis) 0..1 per id. */
  alarm?: Record<string, number>;
  format?: (v: number) => string;
  /** Satuan kecil di belakang nilai, mis. "miliar". Kosongkan untuk tanpa satuan. */
  unit?: string;
};

export const RaceChart: React.FC<RaceChartProps> = ({ race, f, layout: L = LAYOUT, badges, badgeBg = {}, focus = {}, alarm = {}, format = (v) => angka(v, 0), unit = "" }) => {
  const geo = barGeometry(race, f, L);
  const max = race.max(f);
  const fMax = Math.max(0, ...Object.values(focus));
  const bottom = L.top + L.rows * L.rowH - (L.rowH - L.barH) / 2;
  // gambar dari peringkat bawah ke atas, yang disorot paling akhir (di atas)
  const list = race.ds.series
    .filter((s) => geo[s.id].rank < L.rows && geo[s.id].v != null)
    .sort((a, b) => (focus[a.id] ?? 0) - (focus[b.id] ?? 0) || geo[b.id].rank - geo[a.id].rank);
  return (
    <g>
      <defs>
        <filter id="bar-glow" x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <linearGradient id="bar-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.32} />
          <stop offset="0.45" stopColor="#FFFFFF" stopOpacity={0.06} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.22} />
        </linearGradient>
      </defs>
      <Grid max={max} L={L} bottom={bottom} />
      {list.map((s) => {
        const g = geo[s.id];
        const fo = focus[s.id] ?? 0;
        const al = alarm[s.id] ?? 0;
        const dim = 1 - 0.62 * Math.max(0, fMax - fo);
        // baris yang keluar di bawah memudar
        const fadeOut = Math.min(1, Math.max(0, L.rows - g.rank));
        const op = dim * fadeOut;
        // saat dua bar bersilangan, label bar yang di belakang (digambar lebih dulu) memudar supaya teks tidak bertumpuk
        const idx = list.indexOf(s);
        const near = Math.min(1, ...list.slice(idx + 1).map((o) => Math.min(1, Math.max(0, (Math.abs(geo[o.id].rank - g.rank) - 0.2) / 0.45))));
        const lab = near;
        const w = Math.max(6, g.x1 - L.x0);
        const v = g.v as number;
        return (
          <g key={s.id} opacity={op}>
            {fo > 0.01 && <rect x={L.x0} y={g.y - 4} width={w + 20} height={L.barH + 8} rx={16} fill={s.color} opacity={0.55 * fo} filter="url(#bar-glow)" />}
            {al > 0.01 && <rect x={L.x0} y={g.y - 6} width={w + 24} height={L.barH + 12} rx={18} fill={C.danger} opacity={0.7 * al} filter="url(#bar-glow)" />}
            <rect x={L.x0} y={g.y} width={w} height={L.barH} rx={12} fill={s.color} />
            <rect x={L.x0} y={g.y} width={w} height={L.barH} rx={12} fill="url(#bar-sheen)" />
            {al > 0.01 && <rect x={L.x0} y={g.y} width={w} height={L.barH} rx={12} fill={C.danger} opacity={0.45 * al} />}
            <text opacity={lab} x={L.nameX} y={g.cy + 13} textAnchor="end" fontFamily={SANS} fontWeight={800} fontSize={36} fill={fo > 0.5 ? C.hi : C.ink} stroke={C.bg0} strokeWidth={10} strokeLinejoin="round" paintOrder="stroke">
              {s.name}
            </text>
            <g transform={`translate(${g.cx} ${g.cy})`}>
              <Badge uid={`${s.id}`} r={L.badgeR} bg={badgeBg[s.id]}>
                {badges[s.id]}
              </Badge>
            </g>
            <text opacity={lab} x={g.valueX} y={g.cy + 16} fontFamily={NUM} fontWeight={800} fontSize={48} fill={C.ink} stroke={C.bg0} strokeWidth={9} strokeLinejoin="round" paintOrder="stroke">
              {format(v)}
              {unit ? (
                <tspan fontFamily={SANS} fontWeight={600} fontSize={24} fill={C.ink2} dx={8}>
                  {unit}
                </tspan>
              ) : null}
            </text>
          </g>
        );
      })}
    </g>
  );
};
