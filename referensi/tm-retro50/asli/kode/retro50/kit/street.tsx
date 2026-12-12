import React from "react";
import { K, TITLE } from "./palette";

/**
 * SET LUAR: jalan kampung kota tahun 50an. Arsitektur DATAR: dinding = satu bidang, atap = satu pita,
 * bayangan lis atap = satu bidang miring creamShade, jendela roster = garis-garis rata. Tanpa perspektif.
 * Alas bangunan di y 1400, tanah (Ground/WideGround) dari y 1396, kaki tokoh di y 1700 (GROUND).
 * Isi gradien "url(#sky|wall|ground)" berasal dari RetroDefs (canvas.tsx).
 */

/** Langit di ruang LAYAR (di luar World) dengan awan lonjong bergeser pelan mengikuti kamera (paralaks). */
export const ScreenSky: React.FC<{ cx: number }> = ({ cx }) => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="url(#sky)" />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const span = 2400;
      const bx = ((((i * 520 - cx * 0.12) % span) + span) % span) - 400;
      const by = 180 + (i % 3) * 130;
      const s = 0.8 + (i % 2) * 0.3;
      return (
        <g key={i} transform={`translate(${bx} ${by}) scale(${s})`} opacity={0.85}>
          <path d="M -150 20 Q -120 -30 -40 -22 Q 0 -60 60 -30 Q 140 -36 160 20 Z" fill={K.skyLow} />
          <path d="M -150 20 L 160 20 L 150 30 L -140 30 Z" fill={K.skyMid} opacity={0.5} />
        </g>
      );
    })}
  </g>
);

/** Langit di ruang DUNIA (ikut kamera) + kabel listrik. Untuk adegan yang kameranya hampir diam. */
export const Sky: React.FC = () => (
  <g>
    <rect x={-1400} y={-400} width={3800} height={1900} fill="url(#sky)" />
    {[
      [-700, 260, 1],
      [-80, 170, 0.8],
      [620, 230, 1.1],
      [1350, 150, 0.9],
    ].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={0.85}>
        <path d="M -150 20 Q -120 -30 -40 -22 Q 0 -60 60 -30 Q 140 -36 160 20 Z" fill={K.skyLow} />
        <path d="M -150 20 L 160 20 L 150 30 L -140 30 Z" fill={K.skyMid} opacity={0.5} />
      </g>
    ))}
    <path d="M -1400 470 Q -900 560 -440 500 Q 400 620 1500 470 Q 2000 520 2400 480" stroke={K.navy} strokeWidth={4} fill="none" opacity={0.75} />
    <path d="M -1400 500 Q -900 600 -440 530 Q 400 660 1500 505" stroke={K.navy} strokeWidth={3} fill="none" opacity={0.6} />
  </g>
);

/** Pohon kelapa: batang miring + daun runcing teal bergantian. (x, y) = pangkal batang. */
export const Palm: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -10 0 Q 10 -250 60 -480 L 76 -478 Q 30 -250 14 0 Z" fill={K.ochreDk} />
    {[-160, -120, -70, -20, 30, 70, 120].map((a, i) => (
      <path key={i} transform={`translate(68 -480) rotate(${a})`} d="M 0 0 Q 70 -30 190 10 Q 100 0 0 14 Z" fill={i % 2 ? K.tealDk : K.teal} />
    ))}
  </g>
);

/** Tiang listrik. */
export const Pole: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 8} y={420} width={16} height={980} fill={K.navy} />
    <rect x={x - 56} y={470} width={112} height={12} fill={K.navy} />
  </g>
);

/**
 * Rumah jengki datar (atap miring tidak simetris = ciri arsitektur 50an Indonesia).
 * x = tepi kiri, w = lebar, h = tinggi puncak dari alas (y 1400). sign = papan nama (opsional).
 * Pola untuk bangunan baru: dinding (wall), bayangan lis (shade, opacity .5), pita atap (roof), pintu, jendela roster.
 */
export const House: React.FC<{ x: number; w: number; h: number; wall: string; shade: string; roof: string; win: string; sign?: string; door?: string }> = ({ x, w, h, wall, shade, roof, win, sign, door = K.ochreDk }) => {
  const top = 1400 - h;
  const peak = x + w * 0.4;
  return (
    <g>
      <path d={`M ${x} 1400 L ${x} ${top + 80} L ${peak} ${top} L ${x + w} ${top + 120} L ${x + w} 1400 Z`} fill={wall} />
      <path d={`M ${x} ${top + 80} L ${peak} ${top} L ${x + w} ${top + 120} L ${x + w} ${top + 220} L ${peak} ${top + 120} L ${x} ${top + 200} Z`} fill={shade} opacity={0.5} />
      <path d={`M ${x - 40} ${top + 78} L ${peak} ${top - 18} L ${x + w + 40} ${top + 118} L ${x + w + 40} ${top + 142} L ${peak} ${top + 8} L ${x - 40} ${top + 104} Z`} fill={roof} />
      <rect x={x + w * 0.12} y={1400 - 330} width={w * 0.24} height={330} fill={door} />
      <rect x={x + w * 0.12 + 14} y={1400 - 316} width={w * 0.24 - 28} height={316} fill={K.doorDk} />
      <rect x={x + w * 0.52} y={top + 260} width={w * 0.34} height={190} fill={K.rust} />
      <rect x={x + w * 0.52 + 12} y={top + 272} width={w * 0.34 - 24} height={166} fill={K.navy2} />
      {Array.from({ length: 4 }).map((_, i) => (
        <rect key={i} x={x + w * 0.52 + 12} y={top + 282 + i * 40} width={w * 0.34 - 24} height={14} fill={win} />
      ))}
      {sign && (
        <g>
          <rect x={x + w * 0.08} y={top + 150} width={w * 0.84} height={84} fill={K.navy2} />
          <text x={x + w * 0.5} y={top + 212} textAnchor="middle" fontFamily={TITLE} fontSize={58} fill={K.creamLt}>
            {sign}
          </text>
        </g>
      )}
      <rect x={x} y={1350} width={w} height={50} fill={K.creamShade} />
    </g>
  );
};

/** Deretan rumah ke kiri (x -5900..-1400) untuk adegan kejar-kejaran panjang. */
export const StreetRow: React.FC = () => (
  <g>
    <path d="M -7200 480 Q -6400 560 -5600 490 Q -4800 570 -4000 490 Q -3200 570 -2400 490 Q -1800 560 -1400 470" stroke={K.navy} strokeWidth={4} fill="none" opacity={0.75} />
    <Palm x={-1700} y={1060} s={1.1} />
    <House x={-2350} w={640} h={700} wall={K.wallTeal} shade={K.tealDk} roof={K.navy2} win={K.tealDk} />
    <Pole x={-2420} />
    <House x={-3150} w={700} h={760} wall={K.ochreLt} shade={K.ochreDk} roof={K.rustDk} win={K.ochreDk} sign="PANGKAS RAMBUT" />
    <Palm x={-3260} y={1080} s={1.15} />
    <House x={-3950} w={620} h={640} wall={K.creamLt} shade={K.creamShade} roof={K.teal} win={K.tealDk} door={K.rust} />
    <Pole x={-4020} />
    <House x={-4900} w={860} h={800} wall="#c9a27e" shade={K.rustDk} roof={K.navy2} win={K.rust} sign="PASAR PAGI" />
    <Palm x={-5100} y={1040} s={1.2} />
    <House x={-5900} w={760} h={700} wall={K.wallTeal} shade={K.tealDk} roof={K.rustDk} win={K.tealDk} />
  </g>
);

/** Blok utama (x -1300..1700): warung teal, rumah jengki krem, pagar + rumah teal. Latar adegan gerobak. */
export const Buildings: React.FC = () => (
  <g>
    <Palm x={1240} y={1080} s={1.2} />
    <Palm x={-980} y={1000} s={1} />
    {/* warung kopi teal di kiri */}
    <path d="M -1300 1400 L -1300 780 L -760 780 L -760 740 L -500 740 L -500 780 L -120 780 L -120 1400 Z" fill="#6f8f88" />
    <path d="M -1300 780 L -120 780 L -120 840 L -1300 840 Z" fill="#587670" />
    <rect x={-1310} y={770} width={1200} height={22} fill={K.navy2} />
    <text x={-630} y={940} textAnchor="middle" fontFamily={TITLE} fontSize={82} fill={K.creamLt}>
      WARUNG
    </text>
    <rect x={-880} y={1080} width={210} height={320} fill={K.navy2} />
    <rect x={-880} y={1080} width={210} height={320} fill="none" stroke={K.ochre} strokeWidth={14} />
    <Awning x={-920} y={1000} n={7} />
    <rect x={-560} y={1010} width={300} height={190} fill={K.navy3} />
    <path d="M -560 1010 L -260 1010 L -560 1200 Z" fill="#2c3549" />
    <rect x={-560} y={1010} width={300} height={190} fill="none" stroke={K.creamLt} strokeWidth={10} />
    <rect x={-462} y={420} width={16} height={980} fill={K.navy} />
    <rect x={-510} y={470} width={112} height={12} fill={K.navy} />

    {/* rumah jengki krem (bangunan utama) */}
    <path d="M -120 1400 L -120 650 L 300 556 L 800 706 L 800 1400 Z" fill="url(#wall)" />
    <path d="M -120 650 L 300 556 L 800 706 L 800 830 L 300 690 L -120 790 Z" fill={K.creamShade} opacity={0.55} />
    <path d="M -168 646 L 300 538 L 846 702 L 846 728 L 300 566 L -168 674 Z" fill={K.rustDk} />
    {[
      [20, 760],
      [180, 724],
      [560, 770],
      [700, 812],
    ].map(([x, y], i) => (
      <g key={i}>
        <rect x={x} y={y} width={44} height={14} rx={6} fill={K.ochreDk} transform={`rotate(-14 ${x} ${y})`} />
        <rect x={x + 12} y={y + 16} width={30} height={8} rx={4} fill={K.creamShade} opacity={0.6} transform={`rotate(-14 ${x} ${y})`} />
      </g>
    ))}
    <rect x={96} y={1036} width={210} height={364} fill={K.ochreDk} />
    <rect x={112} y={1052} width={178} height={348} fill={K.doorDk} />
    <path d="M 112 1052 L 290 1052 L 290 1400 L 230 1400 Z" fill="#2c231c" />
    <rect x={420} y={880} width={250} height={210} fill={K.rust} />
    <rect x={434} y={894} width={222} height={182} fill={K.navy2} />
    {Array.from({ length: 4 }).map((_, i) => (
      <rect key={i} x={434} y={906 + i * 44} width={222} height={16} fill={K.tealDk} />
    ))}
    <rect x={-120} y={1350} width={920} height={50} fill={K.creamShade} />
    <rect x={-120} y={1392} width={920} height={10} fill={K.ochreDk} opacity={0.7} />

    {/* pagar tembok + rumah teal di belakang */}
    <path d="M 860 1060 L 860 760 L 1140 680 L 1700 820 L 1700 1060 Z" fill={K.wallTeal} />
    <path d="M 840 760 L 1140 668 L 1720 812 L 1720 838 L 1140 696 L 840 788 Z" fill={K.navy2} />
    <rect x={960} y={860} width={140} height={150} fill={K.navy3} />
    <rect x={1280} y={880} width={160} height={130} fill={K.navy3} />
    <rect x={800} y={1040} width={900} height={360} fill={K.creamDk} />
    <rect x={800} y={1040} width={900} height={26} fill={K.creamLt} />
    {[800, 1140, 1480].map((x) => (
      <g key={x}>
        <rect x={x} y={1000} width={70} height={400} fill={K.cream} />
        <rect x={x - 8} y={990} width={86} height={22} fill={K.creamLt} />
        <rect x={x + 44} y={1012} width={26} height={388} fill={K.creamShade} opacity={0.6} />
      </g>
    ))}
    {[960, 1040, 1300, 1380].map((x) => (
      <circle key={x} cx={x} cy={1160} r={22} fill={K.creamShade} />
    ))}
    <rect x={800} y={1360} width={900} height={40} fill={K.creamShade} />
  </g>
);

/** Tenda bergaris karat-krem dengan tepi bergelombang. (x, y) = kiri atas, n = jumlah lajur 44 px. */
export const Awning: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <path key={i} d={`M ${x + i * 44} ${y} L ${x + 44 + i * 44} ${y} L ${x + 44 + i * 44} ${y + 56} Q ${x + 22 + i * 44} ${y + 74} ${x + i * 44} ${y + 56} Z`} fill={i % 2 ? K.creamLt : K.rust} />
    ))}
  </g>
);

/** Tanah pendek (x -1400..2400) dengan sapuan kuas kering, kerikil, rumput. */
export const Ground: React.FC = () => (
  <g>
    <rect x={-1400} y={1396} width={3800} height={800} fill="url(#ground)" />
    <rect x={-1400} y={1396} width={3800} height={24} fill={K.ochreDk} opacity={0.55} />
    {[
      [-900, 1490, 520],
      [-200, 1560, 640],
      [700, 1470, 480],
      [1100, 1600, 600],
      [-600, 1800, 700],
      [300, 1860, 560],
    ].map(([x, y, w], i) => (
      <path key={i} d={`M ${x} ${y} Q ${x + w / 2} ${y - 10} ${x + w} ${y + 4}`} stroke={i % 2 ? K.ochreLt : K.sandDk} strokeWidth={10} fill="none" opacity={0.55} strokeLinecap="round" />
    ))}
    {[
      [-380, 1760],
      [60, 1820],
      [1180, 1790],
      [-760, 1640],
    ].map(([x, y], i) => (
      <g key={i}>
        <ellipse cx={x} cy={y} rx={22} ry={12} fill={K.ochreDk} />
        <ellipse cx={x - 4} cy={y - 4} rx={14} ry={6} fill={K.ochreLt} />
      </g>
    ))}
    {[
      [-60, 1600],
      [900, 1880],
      [-1000, 1880],
    ].map(([x, y], i) => (
      <g key={i} stroke={K.tealDk} strokeWidth={6} strokeLinecap="round">
        <path d={`M ${x} ${y} L ${x - 22} ${y - 46}`} />
        <path d={`M ${x + 6} ${y} L ${x + 8} ${y - 58}`} />
        <path d={`M ${x + 12} ${y} L ${x + 34} ${y - 40}`} />
      </g>
    ))}
  </g>
);

/** Tanah panjang (x -7400..2800) untuk kejar-kejaran; pola sapuan berulang deterministik. */
export const WideGround: React.FC = () => (
  <g>
    <rect x={-7400} y={1396} width={10200} height={800} fill="url(#ground)" />
    <rect x={-7400} y={1396} width={10200} height={24} fill={K.ochreDk} opacity={0.55} />
    {Array.from({ length: 22 }).map((_, i) => {
      const x = -7200 + i * 430 + (i % 3) * 60;
      const y = 1470 + ((i * 137) % 380);
      const w = 380 + ((i * 71) % 300);
      return <path key={i} d={`M ${x} ${y} Q ${x + w / 2} ${y - 10} ${x + w} ${y + 4}`} stroke={i % 2 ? K.ochreLt : K.sandDk} strokeWidth={10} fill="none" opacity={0.55} strokeLinecap="round" />;
    })}
    {Array.from({ length: 12 }).map((_, i) => {
      const x = -6800 + i * 760;
      const y = 1640 + ((i * 97) % 220);
      return (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={22} ry={12} fill={K.ochreDk} />
          <ellipse cx={x - 4} cy={y - 4} rx={14} ry={6} fill={K.ochreLt} />
        </g>
      );
    })}
  </g>
);

/** Gang sempit: tembok bata kiri, tembok krem + pintu teal kanan, pot tanaman, tanah. (x -800..2400) */
export const AlleySet: React.FC = () => (
  <g>
    <rect x={-800} y={-400} width={3600} height={1800} fill="url(#sky)" />
    <path d="M -800 1400 L -800 300 L 520 300 L 520 1400 Z" fill="#b8704a" />
    {Array.from({ length: 14 }).map((_, r) =>
      Array.from({ length: 8 }).map((_, c) => (
        <rect key={`${r}-${c}`} x={-780 + c * 170 + (r % 2) * 80} y={330 + r * 76} width={140} height={50} fill={r % 3 === c % 3 ? K.rust : "#a65f3c"} opacity={0.75} />
      )),
    )}
    <path d="M -800 300 L 540 300 L 540 330 L -800 330 Z" fill={K.rustDk} />
    <path d="M 520 1400 L 520 360 L 2400 360 L 2400 1400 Z" fill="url(#wall)" />
    <path d="M 520 360 L 2400 360 L 2400 420 L 520 420 Z" fill={K.creamShade} opacity={0.7} />
    <rect x={1240} y={880} width={240} height={520} fill={K.tealDk} />
    <rect x={1258} y={898} width={204} height={502} fill={K.teal} />
    <circle cx={1430} cy={1150} r={10} fill={K.ochre} />
    <rect x={1700} y={620} width={260} height={230} fill={K.rust} />
    <rect x={1714} y={634} width={232} height={202} fill={K.navy2} />
    <PottedPlant x={1060} />
    <rect x={-800} y={1396} width={3600} height={800} fill="url(#ground)" />
    <rect x={-800} y={1396} width={3600} height={24} fill={K.ochreDk} opacity={0.55} />
    <path d="M -800 1600 Q 400 1580 2400 1620" stroke={K.sandDk} strokeWidth={10} fill="none" opacity={0.5} />
    <path d="M -800 1820 Q 600 1800 2400 1840" stroke={K.ochreLt} strokeWidth={10} fill="none" opacity={0.5} />
  </g>
);

/** Pot karat dengan daun lidah mertua. x = tengah, alas di y (default 1400). */
export const PottedPlant: React.FC<{ x: number; y?: number }> = ({ x, y = 1400 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -50 0 L 50 0 L 40 90 L -40 90 Z" fill={K.rust} transform="translate(0 -90)" />
    {[-40, -10, 20, 45].map((a) => (
      <path key={a} d="M 0 -90 Q 20 -200 0 -280" stroke={K.tealDk} strokeWidth={14} fill="none" transform={`rotate(${a} 0 -90)`} strokeLinecap="round" />
    ))}
  </g>
);
