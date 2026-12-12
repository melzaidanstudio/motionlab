import React from "react";
import { K, SMALL, TITLE } from "./palette";

/**
 * SET DALAM RUANGAN (kantor, lobi, rumah) dengan arsitektur datar 50an.
 *
 * Aturan kedalaman tanpa perspektif: dinding berakhir di y `base` (default 1600), lantai dari situ ke bawah.
 * Tokoh di depan berdiri di GROUND (1700); tokoh "di dalam" pintu/lift berdiri di `base` (pakai plant(..., gy = base - 12)
 * dan pinggul standHip(c) - (GROUND - base)). Pintu tinggi (puncak y 480) supaya tokoh jangkung muat.
 * Isi gradien "url(#wall)" dari RetroDefs.
 */
export const ROOM_BASE = 1600;

/** Dinding ruangan: plester krem bergradasi, lis atas, panel bawah (wainscot) berwarna, plint. */
export const RoomWall: React.FC<{ x0: number; x1: number; base?: number; panel?: string; panelDk?: string }> = ({ x0, x1, base = ROOM_BASE, panel = K.teal, panelDk = K.tealDk }) => (
  <g>
    <rect x={x0} y={-600} width={x1 - x0} height={base + 600} fill="url(#wall)" />
    <rect x={x0} y={160} width={x1 - x0} height={40} fill={K.creamShade} opacity={0.7} />
    <rect x={x0} y={1280} width={x1 - x0} height={base - 1280} fill={panel} />
    <rect x={x0} y={1280} width={x1 - x0} height={18} fill={K.ochre} />
    {Array.from({ length: Math.ceil((x1 - x0) / 240) }).map((_, i) => (
      <rect key={i} x={x0 + 30 + i * 240} y={1330} width={180} height={base - 1380} fill="none" stroke={panelDk} strokeWidth={8} />
    ))}
    <rect x={x0} y={base - 26} width={x1 - x0} height={26} fill={K.navy2} />
  </g>
);

/** Lantai ubin dua warna (pita-pita horizontal makin lebar ke depan = kesan kedalaman tanpa perspektif). */
export const Floor: React.FC<{ x0: number; x1: number; base?: number; a?: string; b?: string }> = ({ x0, x1, base = ROOM_BASE, a = K.creamDk, b = K.ochreLt }) => {
  const rows = [0, 40, 100, 190, 320];
  return (
    <g>
      <rect x={x0} y={base} width={x1 - x0} height={900} fill={a} />
      {rows.slice(0, -1).map((y, r) => {
        const h = rows[r + 1] - y;
        const w = 90 + r * 40;
        return Array.from({ length: Math.ceil((x1 - x0) / w) }).map((_, i) =>
          (i + r) % 2 ? <rect key={`${r}-${i}`} x={x0 + i * w} y={base + y} width={w} height={h} fill={b} /> : null,
        );
      })}
      <rect x={x0} y={base + 320} width={x1 - x0} height={600} fill={b} opacity={0.5} />
      <rect x={x0} y={base} width={x1 - x0} height={10} fill={K.navy} opacity={0.35} />
    </g>
  );
};

/**
 * Lift: kusen aluminium, dua daun pintu bergeser ke samping (open 0..1), isi kabin `car` (gambar tokoh di dalam lift di sini).
 * x = tengah pintu, lebar 380, puncak y 480. shake = geser px (pintu ditendang).
 */
export const LiftDoors: React.FC<{ x: number; open: number; base?: number; shake?: number; car?: React.ReactNode; id?: string }> = ({ x, open, base = ROOM_BASE, shake = 0, car, id = "lift" }) => {
  const w = 380;
  const top = 480;
  const half = w / 2;
  const slide = open * (half - 14);
  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect x={x - half} y={top} width={w} height={base - top} />
        </clipPath>
      </defs>
      {/* kusen */}
      <rect x={x - half - 40} y={top - 40} width={w + 80} height={base - top + 40} fill={K.aluDk} />
      <rect x={x - half - 40} y={top - 40} width={w + 80} height={14} fill={K.alu} />
      <g clipPath={`url(#${id}-clip)`}>
        {/* kabin */}
        <rect x={x - half} y={top} width={w} height={base - top} fill={K.ochreDk} />
        <rect x={x - half} y={top} width={w} height={60} fill={K.creamLt} opacity={0.6} />
        <rect x={x - half} y={base - 40} width={w} height={40} fill={K.leatherDk} />
        {car}
        {/* daun pintu */}
        <g transform={`translate(${shake} 0)`}>
          <rect x={x - half - slide} y={top} width={half} height={base - top} fill={K.alu} />
          <rect x={x - half - slide + half - 40} y={top} width={40} height={base - top} fill={K.aluDk} />
          <rect x={x + slide} y={top} width={half} height={base - top} fill={K.alu} />
          <rect x={x + half + slide - 40} y={top} width={40} height={base - top} fill={K.aluDk} />
          <path d={`M ${x - half - slide + 30} ${top + 40} L ${x - half - slide + 30} ${base - 40}`} stroke={K.creamLt} strokeWidth={6} opacity={0.6} />
          <path d={`M ${x + slide + 30} ${top + 40} L ${x + slide + 30} ${base - 40}`} stroke={K.creamLt} strokeWidth={6} opacity={0.6} />
        </g>
      </g>
    </g>
  );
};

/** Penunjuk lantai setengah lingkaran di atas lift; floor 1..max, jarum ke angka lantai (boleh pecahan saat bergerak). */
export const FloorDial: React.FC<{ x: number; y: number; floor: number; max?: number }> = ({ x, y, floor, max = 9 }) => {
  const ang = (f: number) => -180 + ((f - 1) / (max - 1)) * 180;
  const a = (ang(floor) * Math.PI) / 180;
  return (
    <g>
      <path d={`M ${x - 130} ${y} A 130 130 0 0 1 ${x + 130} ${y} Z`} fill={K.ochre} />
      <path d={`M ${x - 110} ${y} A 110 110 0 0 1 ${x + 110} ${y} Z`} fill={K.creamLt} />
      {Array.from({ length: max }).map((_, i) => {
        const r = (ang(i + 1) * Math.PI) / 180;
        return (
          <text key={i} x={x + Math.cos(r) * 84} y={y + Math.sin(r) * 84 + 9} textAnchor="middle" fontFamily={SMALL} fontWeight={700} fontSize={26} fill={K.navy}>
            {i + 1}
          </text>
        );
      })}
      <path d={`M ${x} ${y} L ${x + Math.cos(a) * 66} ${y + Math.sin(a) * 66}`} stroke={K.rust} strokeWidth={9} strokeLinecap="round" />
      <circle cx={x} cy={y} r={12} fill={K.navy} />
      <rect x={x - 140} y={y} width={280} height={14} fill={K.ochreDk} />
    </g>
  );
};

/** Panel tombol panggil lift (dua tombol). lit = tombol menyala; pressed = tombol tertekan (lebih kecil). */
export const CallButtons: React.FC<{ x: number; y: number; lit?: boolean; pressed?: boolean }> = ({ x, y, lit, pressed }) => (
  <g>
    <rect x={x - 34} y={y - 80} width={68} height={160} rx={10} fill={K.aluDk} />
    <rect x={x - 26} y={y - 72} width={52} height={144} rx={8} fill={K.alu} />
    <circle cx={x} cy={y - 34} r={pressed ? 15 : 19} fill={lit ? K.ochreLt : K.creamDk} />
    <circle cx={x} cy={y + 34} r={19} fill={K.creamDk} />
    <path d={`M ${x - 8} ${y - 30} L ${x} ${y - 42} L ${x + 8} ${y - 30} Z`} fill={K.navy} />
    <path d={`M ${x - 8} ${y + 30} L ${x} ${y + 42} L ${x + 8} ${y + 30} Z`} fill={K.navy} />
  </g>
);

/** Pintu biasa dengan papan nama di atasnya. open 0..1 = daun pintu menyempit (berayun ke dalam). */
export const RoomDoor: React.FC<{ x: number; open: number; sign?: string; base?: number; col?: string }> = ({ x, open, sign, base = ROOM_BASE, col = K.rust }) => {
  const w = 300;
  const top = 560;
  return (
    <g>
      <rect x={x - w / 2 - 22} y={top - 22} width={w + 44} height={base - top + 22} fill={K.ochreDk} />
      <rect x={x - w / 2} y={top} width={w} height={base - top} fill={K.navy} />
      <rect x={x - w / 2} y={top} width={w * (1 - open * 0.8)} height={base - top} fill={col} />
      <rect x={x - w / 2} y={top} width={w * (1 - open * 0.8) * 0.25} height={base - top} fill={K.rustDk} opacity={0.5} />
      <circle cx={x - w / 2 + w * (1 - open * 0.8) - 30} cy={1100} r={12} fill={K.ochre} />
      {sign && (
        <g>
          <rect x={x - 150} y={top - 130} width={300} height={80} rx={8} fill={K.navy2} />
          <text x={x} y={top - 72} textAnchor="middle" fontFamily={TITLE} fontSize={50} fill={K.creamLt}>
            {sign}
          </text>
        </g>
      )}
    </g>
  );
};

/** Jam dinding bulat (h 0-12, m 0-59). */
export const WallClock: React.FC<{ x: number; y: number; h: number; m: number; r?: number }> = ({ x, y, h, m, r = 70 }) => {
  const ma = ((m / 60) * 360 - 90) * (Math.PI / 180);
  const ha = (((h % 12) / 12) * 360 + (m / 60) * 30 - 90) * (Math.PI / 180);
  return (
    <g>
      <circle cx={x + 6} cy={y + 8} r={r} fill={K.navy} opacity={0.25} />
      <circle cx={x} cy={y} r={r} fill={K.navy2} />
      <circle cx={x} cy={y} r={r - 12} fill={K.creamLt} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <rect key={i} x={x + Math.cos(a) * (r - 24) - 4} y={y + Math.sin(a) * (r - 24) - 4} width={8} height={8} fill={K.navy} />;
      })}
      <path d={`M ${x} ${y} L ${x + Math.cos(ha) * r * 0.45} ${y + Math.sin(ha) * r * 0.45}`} stroke={K.navy} strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${x} ${y} L ${x + Math.cos(ma) * r * 0.7} ${y + Math.sin(ma) * r * 0.7}`} stroke={K.rust} strokeWidth={6} strokeLinecap="round" />
      <circle cx={x} cy={y} r={7} fill={K.ochre} />
    </g>
  );
};

/** Papan nama dinding (nama kantor, nomor lantai). */
export const WallSign: React.FC<{ x: number; y: number; text: string; w?: number; size?: number; fill?: string }> = ({ x, y, text, w = 420, size = 64, fill = K.navy2 }) => (
  <g>
    <rect x={x - w / 2 + 8} y={y + 8} width={w} height={size * 1.5} rx={10} fill={K.navy} opacity={0.25} />
    <rect x={x - w / 2} y={y} width={w} height={size * 1.5} rx={10} fill={fill} />
    <rect x={x - w / 2 + 10} y={y + 10} width={w - 20} height={size * 1.5 - 20} rx={6} fill="none" stroke={K.ochreLt} strokeWidth={4} />
    <text x={x} y={y + size * 1.05} textAnchor="middle" fontFamily={TITLE} fontSize={size} fill={K.creamLt}>
      {text}
    </text>
  </g>
);
