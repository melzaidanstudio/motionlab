import React from "react";
import { K, SMALL, TITLE } from "./palette";
import { GROUND } from "./rig";
import { stepped } from "../../../core/ease";
import { Bowl, Melon } from "./props";
import { Steam } from "./fx";

/**
 * PROPERTI BESAR jalanan: gerobak, jemuran, becak, lapak buah + payung, kardus.
 * Benda yang bisa "ditabrak" menerima `hit` = frame tabrakan; mereka bergoyang/berhamburan sendiri sesudahnya.
 * Benda yang menutupi tokoh dibagi dua: *Back (di belakang tokoh) dan *Front (di depan tokoh).
 */

// ---------- gerobak bakso ----------
const CartWheel: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 1610)`}>
    <circle r={90} fill="none" stroke={K.navy} strokeWidth={18} />
    <circle r={80} fill="none" stroke={K.rustDk} strokeWidth={4} />
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d="M 0 0 L 0 -82" stroke={K.navy2} strokeWidth={4} transform={`rotate(${i * 22.5})`} />
    ))}
    <circle r={16} fill={K.ochre} />
  </g>
);

/**
 * Gerobak dorong teal (x 560..1150, meja di y 1234). balls = isi mangkuk di meja, lidOff = dandang terbuka + uap.
 * title/sub = tulisan di badan gerobak (ganti untuk dagangan lain: "SOTO", "ES CAMPUR", ...).
 */
export const Cart: React.FC<{ balls: number; lidOff: boolean; t: number; title?: string; sub?: string }> = ({ balls, lidOff, t, title = "BAKSO", sub = "MAS DARTO" }) => (
  <g>
    <ellipse cx={900} cy={GROUND + 4} rx={330} ry={22} fill={K.navy} opacity={0.35} />
    <rect x={560} y={1290} width={100} height={14} rx={7} fill={K.ochreDk} />
    <rect x={670} y={1500} width={18} height={200} fill={K.navy} />
    <rect x={1110} y={1500} width={18} height={200} fill={K.navy} />
    <rect x={650} y={1250} width={490} height={270} fill={K.teal} />
    <rect x={650} y={1250} width={490} height={20} fill={K.ochre} />
    <rect x={650} y={1496} width={490} height={24} fill={K.ochre} />
    <rect x={1060} y={1270} width={80} height={226} fill={K.tealDk} />
    <rect x={676} y={1290} width={370} height={190} fill="none" stroke={K.tealLt} strokeWidth={6} />
    <text x={860} y={1410} textAnchor="middle" fontFamily={TITLE} fontSize={100} fill={K.creamLt}>
      {title}
    </text>
    <text x={860} y={1462} textAnchor="middle" fontFamily={SMALL} fontWeight={700} fontSize={30} letterSpacing={8} fill={K.ochreLt}>
      {sub}
    </text>
    <CartWheel x={790} />
    <CartWheel x={1010} />
    <rect x={638} y={1234} width={514} height={18} fill={K.ochreDk} />
    <rect x={676} y={1094} width={148} height={140} fill={K.alu} />
    <rect x={756} y={1094} width={68} height={140} fill={K.aluDk} />
    <rect x={664} y={1086} width={172} height={16} rx={6} fill={K.aluDk} />
    <rect x={660} y={1130} width={18} height={30} rx={6} fill={K.navy2} />
    <rect x={822} y={1130} width={18} height={30} rx={6} fill={K.navy2} />
    {lidOff && (
      <g>
        <ellipse cx={750} cy={1090} rx={74} ry={10} fill="#4f3a28" />
        <circle cx={724} cy={1086} r={12} fill={K.meat} />
        <circle cx={760} cy={1084} r={13} fill={K.meatLt} />
      </g>
    )}
    <Steam t={t} amt={lidOff ? 1 : 0} />
    <g transform="translate(895 1206)">
      <Bowl balls={balls} />
    </g>
    <rect x={968} y={1140} width={170} height={14} fill={K.ochre} />
    <rect x={976} y={1154} width={156} height={82} fill={K.glass} opacity={0.85} />
    <path d="M 990 1222 q 10 -14 20 0 q 10 -14 20 0 q 10 -14 20 0" stroke={K.ochreLt} strokeWidth={8} fill="none" />
    <ellipse cx={1090} cy={1214} rx={30} ry={14} fill={K.tealLt} />
    <path d="M 990 1162 L 1010 1162 L 1000 1230 Z" fill={K.creamLt} opacity={0.5} />
    <rect x={968} y={1154} width={10} height={82} fill={K.tealDk} />
    <rect x={1130} y={1154} width={10} height={82} fill={K.tealDk} />
  </g>
);

/** Mangkuk kecil di tanah (untuk hewan makan). */
export const SmallBowl: React.FC<{ x: number; balls: number }> = ({ x, balls }) => (
  <g transform={`translate(${x} ${GROUND - 22}) scale(0.62)`}>
    <Bowl balls={balls} />
  </g>
);

// ---------- jemuran ----------
export const LINE_Y = 410;
/**
 * Jemuran bambu (tiang di x -1560 dan -940; geser dengan dx). Kemeja, sarung, kain lurik besar.
 * sheetOn = kain lurik masih tergantung; hit = frame tali ditabrak (tali bergetar 40 frame).
 */
export const Laundry: React.FC<{ t: number; sheetOn: boolean; hit: number; dx?: number }> = ({ t, sheetOn, hit, dx = 0 }) => {
  const age = t - hit;
  const wob = age >= 0 && age < 40 ? Math.sin(age * 0.9) * 40 * (1 - age / 40) : 0;
  const sag = (x: number) => {
    const u = (x + 1560) / 620;
    return LINE_Y + Math.sin(u * Math.PI) * (40 + wob);
  };
  const flap = Math.sin(stepped(t, 4) * 0.35) * 6;
  return (
    <g transform={dx ? `translate(${dx} 0)` : undefined}>
      {[-1560, -940].map((x) => (
        <g key={x}>
          <rect x={x - 11} y={LINE_Y - 30} width={22} height={1700 - LINE_Y + 30} fill={K.ochreDk} />
          {[600, 900, 1200, 1500].map((y) => (
            <rect key={y} x={x - 13} y={y} width={26} height={8} fill={K.sandDk} />
          ))}
        </g>
      ))}
      <path d={`M -1560 ${LINE_Y} Q -1250 ${LINE_Y + 2 * (40 + wob)} -940 ${LINE_Y}`} stroke={K.navy} strokeWidth={4} fill="none" />
      <g transform={`translate(-1470 ${sag(-1470)})`}>
        <path d={`M -50 0 L 50 0 L 80 50 L 56 66 L 46 48 L 44 ${200 + flap} L -44 ${200 - flap} L -46 48 L -56 66 L -80 50 Z`} fill={K.teal} />
        <path d="M -14 0 L 0 28 L 14 0 Z" fill={K.tealDk} />
      </g>
      <g transform={`translate(-1360 ${sag(-1360)})`}>
        <path d={`M -48 0 L 48 0 L 52 ${330 + flap} L -52 ${330 - flap} Z`} fill={K.rust} />
        {[60, 140, 220, 300].map((y) => (
          <rect key={y} x={-50} y={y} width={100} height={16} fill={K.rustDk} />
        ))}
        {[-24, 14].map((x) => (
          <rect key={x} x={x} y={0} width={12} height={330} fill={K.ochre} opacity={0.6} />
        ))}
      </g>
      {sheetOn && (
        <g transform={`translate(-1210 ${sag(-1210)})`}>
          <path d={`M -90 0 L 90 0 L ${96 + flap} 520 Q 40 ${540 - flap} 0 520 Q -40 ${500 + flap} ${-96 - flap} 520 Z`} fill={K.creamLt} />
          <path d="M -60 0 L -62 520 M -10 0 L -12 520 M 40 0 L 40 520" stroke={K.rust} strokeWidth={12} opacity={0.75} />
          <path d="M 50 0 L 90 0 L 96 520 L 60 520 Z" fill={K.creamDk} opacity={0.6} />
        </g>
      )}
      {[-1500, -1440, -1395, -1325, -1280, -1140].map((x) => (
        <rect key={x} x={x - 4} y={sag(x) - 12} width={8} height={22} fill={K.navy2} />
      ))}
    </g>
  );
};

// ---------- becak (menghadap kanan; jok penumpang di depan) ----------
const BecakWheel: React.FC<{ x: number; y: number; r: number; rot: number; far?: boolean }> = ({ x, y, r, rot, far }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="none" stroke={far ? K.navy3 : K.navy} strokeWidth={14} />
    {Array.from({ length: 6 }).map((_, i) => (
      <path key={i} d={`M 0 0 L 0 ${-r + 6}`} stroke={far ? K.navy3 : K.navy2} strokeWidth={4} transform={`rotate(${i * 30})`} />
    ))}
    <circle r={12} fill={K.ochre} />
  </g>
);
/**
 * Becak bagian belakang (roda, rangka, sadel, kap, sandaran). bx = posisi sandaran; roll = putaran roda (derajat).
 * Penumpang duduk di (bx + 150, y 1390); gambar BecakFront SESUDAH penumpang supaya kakinya tertutup.
 */
export const Becak: React.FC<{ bx: number; roll?: number }> = ({ bx, roll = 0 }) => (
  <g>
    <ellipse cx={bx + 20} cy={GROUND + 4} rx={360} ry={20} fill={K.navy} opacity={0.35} />
    <BecakWheel x={bx + 230} y={GROUND - 80} r={80} rot={roll * 1.4} far />
    <path d={`M ${bx + 30} 1500 L ${bx - 260} 1590 L ${bx - 230} 1380`} stroke={K.navy} strokeWidth={16} fill="none" strokeLinejoin="round" />
    <path d={`M ${bx - 290} 1360 L ${bx - 190} 1360 L ${bx - 200} 1378 L ${bx - 286} 1376 Z`} fill={K.leatherDk} />
    <path d={`M ${bx + 30} 1290 L ${bx - 120} 1280`} stroke={K.navy} strokeWidth={12} strokeLinecap="round" />
    <rect x={bx - 150} y={1268} width={40} height={20} rx={8} fill={K.rustDk} />
    <BecakWheel x={bx - 260} y={GROUND - 110} r={110} rot={roll} />
    <path d={`M ${bx - 70} 1270 Q ${bx - 70} 1110 ${bx + 40} 1110 Q ${bx + 80} 1110 ${bx + 80} 1180 L ${bx + 80} 1270 Z`} fill={K.creamLt} />
    {[-40, 0, 40].map((d) => (
      <path key={d} d={`M ${bx + 20 + d * 0.6} 1118 Q ${bx + d - 30} 1180 ${bx + d - 30} 1268`} stroke={K.rust} strokeWidth={10} fill="none" />
    ))}
    <rect x={bx + 30} y={1150} width={56} height={260} rx={14} fill={K.rust} />
    <rect x={bx + 30} y={1150} width={20} height={260} rx={8} fill={K.rustDk} />
  </g>
);
/** Bagian depan becak (bak penumpang + pijakan + roda dekat) yang menutupi kaki/pinggul penumpang. */
export const BecakFront: React.FC<{ bx: number; roll?: number }> = ({ bx, roll = 0 }) => (
  <g>
    <path d={`M ${bx + 20} 1400 L ${bx + 300} 1400 Q ${bx + 330} 1460 ${bx + 300} 1540 L ${bx + 20} 1540 Z`} fill={K.teal} />
    <path d={`M ${bx + 20} 1400 L ${bx + 300} 1400 L ${bx + 306} 1418 L ${bx + 20} 1418 Z`} fill={K.ochre} />
    <path d={`M ${bx + 40} 1440 L ${bx + 280} 1440`} stroke={K.tealLt} strokeWidth={6} />
    <circle cx={bx + 160} cy={1490} r={26} fill={K.ochreLt} />
    <circle cx={bx + 160} cy={1490} r={14} fill={K.rust} />
    <path d={`M ${bx + 290} 1530 L ${bx + 340} 1560 L ${bx + 400} 1560`} stroke={K.navy} strokeWidth={12} fill="none" />
    <rect x={bx + 300} y={1552} width={110} height={16} fill={K.ochreDk} />
    <BecakWheel x={bx + 200} y={GROUND - 80} r={80} rot={roll * 1.4} />
  </g>
);

// ---------- lapak buah + payung ----------
/** Payung lapak bergaris + pisang tergantung. Bergoyang 38 frame sesudah `hit`. */
export const Parasol: React.FC<{ x: number; t: number; hit?: number }> = ({ x, t, hit = -999 }) => {
  const wob = t >= hit && t < hit + 38 ? Math.sin((t - hit) * 0.8) * 8 * (1 - (t - hit) / 38) : 0;
  return (
    <g transform={`rotate(${wob} ${x} 1700)`}>
      <rect x={x - 8} y={600} width={16} height={1100} fill={K.navy} />
      <path d={`M ${x - 250} 690 Q ${x} 470 ${x + 250} 690 Z`} fill={K.creamLt} />
      {[-1, 1].map((s) => (
        <path key={s} d={`M ${x} 540 Q ${x + s * 90} 560 ${x + s * 150} 690 L ${x + s * 60} 690 Q ${x + s * 40} 580 ${x} 540 Z`} fill={K.rust} />
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <path key={i} d={`M ${x - 250 + i * 83} 690 q 42 34 83 0`} fill={i % 2 ? K.rust : K.creamLt} />
      ))}
      <circle cx={x} cy={536} r={12} fill={K.ochre} />
      <g transform={`translate(${x + 200} 700)`}>
        <rect x={-3} y={0} width={6} height={30} fill={K.navy2} />
        {[-24, -8, 8, 24].map((d) => (
          <path key={d} d={`M ${d * 0.4} 26 Q ${d - 10} 70 ${d + 8} 110`} stroke={K.ochreLt} strokeWidth={18} fill="none" strokeLinecap="round" />
        ))}
      </g>
    </g>
  );
};

/** Posisi semangka di meja lapak, relatif ke tengah lapak x. */
export const STALL_MELONS: [number, number][] = [
  [70, 1252],
  [160, 1252],
  [115, 1180],
  [0, 1252],
];
const ORANGES: [number, number][] = [
  [-150, 1270],
  [-110, 1270],
  [-70, 1270],
  [-130, 1236],
  [-90, 1236],
  [-110, 1204],
];
const ORANGE_V: [number, number][] = [
  [-9, -26],
  [-5, -32],
  [4, -24],
  [-12, -20],
  [7, -30],
  [-2, -36],
];
/** Buah di atas meja lapak (gambar DI BELAKANG tokoh). Sesudah `hit` jeruk berhamburan dan semangka atas hilang. */
export const StallBack: React.FC<{ x: number; t: number; hit?: number }> = ({ x, t, hit = 99999 }) => {
  const crashed = t >= hit;
  return (
    <g>
      {STALL_MELONS.map(([mx, my], i) => (crashed && i === 2 ? null : <Melon key={i} x={x + mx} y={my} />))}
      {ORANGES.map(([ox, oy], i) => {
        const [vx, vy] = ORANGE_V[i];
        if (crashed && t < hit + 68) {
          const a = t - hit;
          return <circle key={i} cx={x + ox + vx * a} cy={Math.min(1690, oy + vy * a + 1.1 * a * a)} r={20} fill={K.ochre} />;
        }
        if (crashed) return <circle key={i} cx={x + ox + vx * 68} cy={1690} r={20} fill={K.ochre} />;
        return <circle key={i} cx={x + ox} cy={oy} r={20} fill={K.ochre} />;
      })}
    </g>
  );
};
/** Meja lapak berpapan + papan nama (gambar DI DEPAN tokoh). Bergetar 18 frame sesudah `hit`. */
export const StallFront: React.FC<{ x: number; t: number; hit?: number; label?: string }> = ({ x, t, hit = 99999, label = "BUAH" }) => {
  const shake = t >= hit && t < hit + 18 ? Math.sin((t - hit) * 2.2) * 6 : 0;
  return (
    <g transform={`translate(${shake} 0)`}>
      <ellipse cx={x} cy={GROUND + 4} rx={260} ry={18} fill={K.navy} opacity={0.35} />
      <rect x={x - 200} y={1300} width={14} height={400} fill={K.ochreDk} />
      <rect x={x + 186} y={1300} width={14} height={400} fill={K.ochreDk} />
      <rect x={x - 220} y={1290} width={440} height={26} fill={K.ochreDk} />
      <rect x={x - 210} y={1316} width={420} height={384} fill={K.ochre} />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} x={x - 210 + i * 60} y={1316} width={8} height={384} fill={K.ochreDk} opacity={0.6} />
      ))}
      <rect x={x - 150} y={1380} width={300} height={90} fill={K.navy2} />
      <text x={x} y={1442} textAnchor="middle" fontFamily={TITLE} fontSize={56} fill={K.creamLt}>
        {label}
      </text>
    </g>
  );
};

// ---------- kardus ----------
/** Tutup kardus terbuka (di belakang isi). x = tepi kiri kardus. */
export const BoxBack: React.FC<{ x?: number }> = ({ x = 150 }) => (
  <g>
    <path d={`M ${x - 10} 1540 L ${x - 60} 1470 L ${x + 120} 1460 L ${x + 140} 1540 Z`} fill={K.sandDk} />
    <path d={`M ${x + 130} 1540 L ${x + 150} 1450 L ${x + 280} 1470 L ${x + 250} 1540 Z`} fill={K.sand} />
    <rect x={x} y={1530} width={240} height={20} fill="#5a4330" />
  </g>
);
/** Badan kardus (di depan isi). */
export const BoxFront: React.FC<{ x?: number }> = ({ x = 150 }) => (
  <g>
    <ellipse cx={x + 120} cy={GROUND + 4} rx={150} ry={14} fill={K.navy} opacity={0.35} />
    <rect x={x} y={1540} width={240} height={160} fill={K.sand} />
    <rect x={x + 160} y={1540} width={80} height={160} fill={K.sandDk} />
    <rect x={x + 100} y={1540} width={30} height={160} fill={K.ochreLt} opacity={0.7} />
    <path d={`M ${x - 4} 1540 L ${x + 244} 1540 L ${x + 260} 1566 L ${x - 20} 1566 Z`} fill={K.ochreDk} />
  </g>
);
