/**
 * Papan tulis putih, kamera, dan tangan otomatis.
 *
 * Dunia = satu papan putih sangat besar (koordinat papan, piksel). Tiap adegan digambar di AREA papan yang berbeda
 * (mis. x 0-1080, x 1400-2480, y 2200-...). Kamera menggeser papan ke area baru dengan cepat (pan + blur gerak),
 * persis seperti video papan tulis: penonton merasa papan bergeser, bukan ganti slide.
 *
 *   const keys: CamKey[] = [
 *     { f: 0, x: 540, y: 900, z: 1 },               // diam di area 1
 *     { f: 180, dur: 14, x: 1940, y: 900, z: 1 },   // frame 180-194 geser cepat ke area 2
 *   ];
 *   const cam = camAt(keys, frame);
 *   <BoardStage cam={cam}>
 *     <g transform={camTransform(cam)}> <Ink .../> </g>
 *     <PenHand items={allItems} f={frame} cam={cam} />
 *     <Caption .../>  (layar, tidak ikut kamera)
 *   </BoardStage>
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { BOARD, H, W } from "./palette";
import { hash, Pt } from "./geom";
import { HandDefs, handAngle, MarkerHand } from "./hand";
import { Item, penAt } from "./ink";

export type Cam = { x: number; y: number; z: number; /** kecepatan geser px/frame (untuk blur gerak) */ vx: number; vy: number };
/** Titik kunci kamera: mulai frame f, bergerak selama dur frame (0 = loncat) menuju x,y,z. */
export type CamKey = { f: number; dur?: number; x: number; y: number; z: number; ease?: (t: number) => number };

const ease = Easing.bezier(0.7, 0, 0.25, 1);

export const camAt = (keys: CamKey[], f: number): Cam => {
  const at = (ff: number) => {
    let cur = { x: keys[0].x, y: keys[0].y, z: keys[0].z };
    for (const k of keys) {
      if (ff < k.f) break;
      const dur = k.dur ?? 0;
      const u = dur ? interpolate(ff, [k.f, k.f + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: k.ease ?? ease }) : 1;
      cur = { x: cur.x + (k.x - cur.x) * u, y: cur.y + (k.y - cur.y) * u, z: cur.z + (k.z - cur.z) * u };
    }
    return cur;
  };
  const a = at(f);
  const b = at(f + 1);
  return { ...a, vx: (b.x - a.x) * a.z, vy: (b.y - a.y) * a.z };
};

/** Transform SVG dunia -> layar. Titik (cam.x, cam.y) papan tampil di tengah layar. */
export const camTransform = (c: Cam) => `translate(${W / 2} ${H / 2}) scale(${c.z.toFixed(4)}) translate(${(-c.x).toFixed(2)} ${(-c.y).toFixed(2)})`;
export const toScreen = (p: Pt, c: Cam): Pt => [W / 2 + (p[0] - c.x) * c.z, H / 2 + (p[1] - c.y) * c.z];

/** Bekas hapusan samar di papan (ikut kamera, jadi geseran papan terasa). Deterministik. */
const Ghosts: React.FC<{ cam: Cam }> = ({ cam }) => {
  const els: React.ReactNode[] = [];
  const cell = 700;
  const vw = W / cam.z;
  const vh = H / cam.z;
  const x0 = Math.floor((cam.x - vw / 2) / cell) - 1;
  const x1 = Math.ceil((cam.x + vw / 2) / cell) + 1;
  const y0 = Math.floor((cam.y - vh / 2) / cell) - 1;
  const y1 = Math.ceil((cam.y + vh / 2) / cell) + 1;
  for (let i = x0; i <= x1; i++)
    for (let j = y0; j <= y1; j++) {
      const s = `g${i}_${j}`;
      if (hash(s) < 0.35) continue;
      const cx = i * cell + hash(s + "x") * cell;
      const cy = j * cell + hash(s + "y") * cell;
      const r = 90 + hash(s + "r") * 220;
      const a = hash(s + "a") * 3;
      const kind = hash(s + "k");
      const d =
        kind < 0.5
          ? `M${cx - r} ${cy} Q${cx} ${cy - r * 0.5} ${cx + r} ${cy + r * 0.1}`
          : `M${cx - r * 0.6} ${cy - r * 0.2} C${cx - r * 0.2} ${cy + r * 0.5} ${cx + r * 0.3} ${cy - r * 0.6} ${cx + r * 0.7} ${cy + r * 0.1}`;
      els.push(
        <path
          key={s}
          d={d}
          transform={`rotate(${a * 40 - 60} ${cx} ${cy})`}
          fill="none"
          stroke={BOARD.ghost}
          strokeWidth={14 + hash(s + "w") * 26}
          strokeLinecap="round"
          opacity={0.1 + hash(s + "o") * 0.1}
        />,
      );
    }
  return (
    <g transform={camTransform(cam)} filter="url(#pt-ghost)">
      {els}
    </g>
  );
};

/** Semua defs gaya ini: tinta, blur, gradasi papan, tangan. */
export const BoardDefs: React.FC = () => (
  <defs>
    <filter id="pt-ink" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={3} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={1.8} xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="pt-fillink" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.05 0.4" numOctaves={2} seed={8} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={4} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.25" result="streak" />
      <feComposite in="d" in2="streak" operator="in" />
    </filter>
    <filter id="pt-ghost" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation={9} />
    </filter>
    <radialGradient id="pt-sheen" cx="0.42" cy="0.3" r="0.95">
      <stop offset="0" stopColor={BOARD.sheen} />
      <stop offset="0.55" stopColor={BOARD.base} />
      <stop offset="1" stopColor={BOARD.edge} />
    </radialGradient>
    <linearGradient id="pt-glare" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0.3" stopColor="#fff" stopOpacity={0} />
      <stop offset="0.45" stopColor="#fff" stopOpacity={0.55} />
      <stop offset="0.6" stopColor="#fff" stopOpacity={0} />
    </linearGradient>
    <HandDefs />
  </defs>
);

/**
 * Kanvas 1080x1920: papan putih (kilap + bekas hapusan), isi, lalu kilap lampu tipis di atas semuanya.
 * Blur gerak otomatis saat kamera bergeser cepat: bungkus gambar papan dengan <BoardMotion cam>.
 */
export const BoardStage: React.FC<{ cam: Cam; children: React.ReactNode; width?: number; height?: number; ghosts?: boolean }> = ({
  cam,
  children,
  width = W,
  height = H,
  ghosts = true,
}) => (
  <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ backgroundColor: BOARD.base }}>
    <BoardDefs />
    <rect x={0} y={0} width={width} height={height} fill="url(#pt-sheen)" />
    {ghosts ? <BoardMotion cam={cam}><Ghosts cam={cam} /></BoardMotion> : null}
    {children}
    <rect x={0} y={0} width={width} height={height} fill="url(#pt-glare)" opacity={0.25} />
  </svg>
);

/** Blur gerak searah geseran kamera (hanya saat cepat). Bungkus lapis gambar papan dengan ini. */
export const BoardMotion: React.FC<{ cam: Cam; children: React.ReactNode; id?: string }> = ({ cam, children, id = "pt-mb" }) => {
  const sx = Math.min(40, Math.abs(cam.vx) * 0.22);
  const sy = Math.min(40, Math.abs(cam.vy) * 0.22);
  if (sx < 0.6 && sy < 0.6) return <g>{children}</g>;
  return (
    <g>
      <defs>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={`${sx.toFixed(1)} ${sy.toFixed(1)}`} />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};

/**
 * Tangan otomatis: mengikuti item yang sedang digambar (koordinat papan) lewat kamera.
 * Saat jeda panjang tangan keluar ke kanan bawah layar, lalu masuk lagi. Saat kamera bergeser tangan ikut terbawa.
 */
export const PenHand: React.FC<{ items: Item[]; f: number; cam: Cam; scale?: number; skin?: Parameters<typeof MarkerHand>[0]["skin"] }> = ({ items, f, cam, scale = 1, skin }) => {
  const pen = penAt(items, f);
  if (!pen) return null;
  const s = toScreen(pen.pos, cam);
  const away = pen.away;
  const x = s[0] + away * 820;
  const y = s[1] + away * 1150;
  // gerak tangan alami: sedikit getar jari saat menggambar, ayunan kecil saat berpindah
  const flex = pen.drawing ? Math.sin(f * 1.3) * 1.2 + Math.sin(f * 0.37) * 0.8 : Math.sin(f * 0.2) * 0.5;
  const ang = handAngle(x, y) + (pen.lift > 0 ? pen.lift * 3 : 0);
  return <MarkerHand x={x} y={y} angle={ang} scale={scale} color={pen.color} lift={pen.lift} flex={flex} skin={skin} />;
};

/**
 * Sapuan bersih: pita putih papan menyapu layar dari kanan ke kiri (p 0..1, pakai ramp 8-12 frame), tepi lembut
 * bergaris seperti bekas lap. Saat p = 1 layar putih bersih: di frame itu pindahkan kamera ke area kosong
 * (loncat, dur 0), lalu hentikan sapuan. Dipakai sebelum kartu penutup atau ganti bab.
 */
export const WipeClean: React.FC<{ p: number; id?: string }> = ({ p, id = "pt-wipe" }) => {
  if (p <= 0) return null;
  const x = W + 260 - (W + 520) * p;
  return (
    <g>
      <defs>
        <linearGradient id={id + "-g"} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={BOARD.base} stopOpacity={0} />
          <stop offset="0.5" stopColor={BOARD.base} stopOpacity={1} />
        </linearGradient>
      </defs>
      <rect x={x - 260} y={-20} width={260} height={H + 40} fill={`url(#${id}-g)`} />
      <rect x={x} y={-20} width={W + 600} height={H + 40} fill={BOARD.base} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={x - 200 + hash(id + i) * 160} y={i * 330 + 40} width={260} height={18 + hash(id + "h" + i) * 26} rx={12} fill={BOARD.ghost} opacity={0.18} />
      ))}
    </g>
  );
};
