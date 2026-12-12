/**
 * Tempat: warung kopi papan di pinggir jalan kampung, dilukis cat air.
 * Koordinat dunia: lebar shot = 1080, lubang warung x 250..830, y 600..860, meja (papan) di y 860,
 * bangku di depan y 985, tanah y 1080.
 */
import React from "react";
import { interpolateColors } from "remotion";
import { Brush, Ink, Part, Wash, usePaint } from "./paint";
import { FLAP, flapGeom } from "./timeline";
import { lerp } from "../../core/ease";
import { HAND } from "./fonts";

export const COL = {
  wall: "#CC9563",
  wallDark: "#D1A271",
  plank: "#D7A46A",
  roof: "#BA6A4E",
  roofCool: "#6E6A86",
  sign: "#F4E5C2",
  signInk: "#A2392C",
  interior: "#D9BE98",
  shelf: "#A87445",
  road: "#EBCFA4",
  hillFar: "#7C6C9E",
  hillNear: "#4E5D86",
  tree: "#3F6B6A",
  treeWarm: "#6E8B5E",
};

export type View = { x0: number; y0: number; x1: number; y1: number };

/** Langit fajar: gradasi + awan basah + matahari terbit. Hanya digambar di area yang terlihat. */
export const Sky: React.FC<{ d: number; v: View; f: number }> = ({ d, v, f }) => {
  const { sfx } = usePaint();
  const top = interpolateColors(d, [0, 1], ["#2A3270", "#5E74AE"]);
  const mid = interpolateColors(d, [0, 1], ["#41407C", "#E7A27C"]);
  const low = interpolateColors(d, [0, 1], ["#8A5E86", "#F7CB80"]);
  const cloud = interpolateColors(d, [0, 1], ["#6E5A92", "#F0A08A"]);
  const cloud2 = interpolateColors(d, [0, 1], ["#2E3468", "#C7849A"]);
  const y0 = Math.max(v.y0, -300);
  const y1 = Math.min(v.y1, 1090);
  if (y1 <= y0) return null;
  const sunY = lerp(980, 850, d);
  const drift = f * 0.15;
  return (
    <g>
      <defs>
        <linearGradient id={`sky-${sfx}`} x1="0" y1="80" x2="0" y2="1040" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={top} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
        <radialGradient id={`sun-${sfx}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE7A8" stopOpacity="1" />
          <stop offset="0.35" stopColor="#F8C177" stopOpacity="0.8" />
          <stop offset="1" stopColor="#F2A06A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Wash k="wa">
        <rect x={v.x0 - 40} y={y0 - 40} width={v.x1 - v.x0 + 80} height={y1 - y0 + 80} fill={`url(#sky-${sfx})`} />
      </Wash>
      {/* cahaya matahari yang mekar di kertas basah */}
      <Wash k="ws" o={0.25 + 0.75 * d}>
        <circle cx={112} cy={sunY} r={300} fill={`url(#sun-${sfx})`} />
      </Wash>
      <Wash k="wb" o={0.55 + 0.45 * d}>
        <circle cx={112} cy={sunY} r={46} fill="#FCE3A0" />
      </Wash>
      {/* awan: sapuan horizontal basah */}
      <Wash k="wa" o={0.75}>
        <path d={`M ${-60 + drift} 300 C ${120 + drift} 262 ${300 + drift} 290 ${420 + drift} 276 C ${520 + drift} 266 ${560 + drift} 300 ${470 + drift} 318 C ${300 + drift} 334 ${80 + drift} 330 ${-60 + drift} 330 Z`} fill={cloud2} />
        <path d={`M ${620 - drift} 210 C ${760 - drift} 180 ${960 - drift} 196 ${1140 - drift} 220 L ${1140 - drift} 250 C ${940 - drift} 262 ${760 - drift} 248 ${640 - drift} 238 Z`} fill={cloud2} />
      </Wash>
      <Wash k="wa" o={0.7}>
        <path d={`M ${560 + drift} 470 C ${700 + drift} 440 ${880 + drift} 452 ${1100 + drift} 470 L ${1100 + drift} 500 C ${880 + drift} 512 ${700 + drift} 504 ${580 + drift} 494 Z`} fill={cloud} />
        <path d={`M ${-80 - drift} 560 C ${60 - drift} 534 ${220 - drift} 540 ${330 - drift} 556 C ${250 - drift} 576 ${60 - drift} 580 ${-80 - drift} 584 Z`} fill={cloud} />
      </Wash>
      {/* burung kecil */}
      <Ink
        w={2.4}
        d={[
          `M ${700 - f * 0.9} ${330 + Math.sin(f * 0.3) * 4} q 9 -9 16 0 q 7 -9 16 0`,
          `M ${760 - f * 0.8} ${360 + Math.sin(f * 0.3 + 1) * 4} q 7 -7 12 0 q 5 -7 12 0`,
        ]}
      />
    </g>
  );
};

/** Bukit dan pohon kampung di belakang warung. */
export const Land: React.FC<{ d: number }> = ({ d }) => {
  const far = interpolateColors(d, [0, 1], ["#3E3F74", COL.hillFar]);
  const near = interpolateColors(d, [0, 1], ["#2C3560", COL.hillNear]);
  const tree = interpolateColors(d, [0, 1], ["#253C52", COL.tree]);
  const road = interpolateColors(d, [0, 1], ["#A99AB4", COL.road]);
  return (
    <g>
      <Wash k="wa" o={0.85}>
        <path d="M -300 1000 C -100 930 60 948 220 970 C 360 990 520 930 700 950 C 860 968 1000 920 1400 960 L 1400 1100 L -300 1100 Z" fill={far} />
      </Wash>
      <Wash k="wa" o={0.9}>
        <path d="M -300 1040 C -160 1000 -20 1010 120 1030 L 120 1100 L -300 1100 Z" fill={near} />
        <path d="M 960 1030 C 1060 1000 1200 1006 1400 1030 L 1400 1100 L 960 1100 Z" fill={near} />
      </Wash>
      {/* pohon bulat di kiri */}
      <Part k="wa">
        <path d="M -60 1066 C -100 1010 -90 950 -50 930 C -30 900 30 898 50 930 C 86 946 92 1010 70 1066 Z" fill={tree} />
      </Part>
      <Ink w={3} d="M 6 1066 L 8 1000 M 8 1020 L -10 1000 M 8 1010 L 28 994" />
      {/* pohon kelapa kanan */}
      <Part k="wb">
        <path d="M 1004 1080 C 1000 960 990 820 1012 690 L 1022 692 C 1006 820 1016 960 1020 1080 Z" fill="#8B6A55" />
      </Part>
      <Brush
        w={13}
        c={tree}
        o={0.95}
        d={[
          "M 1016 690 C 980 660 930 666 900 700",
          "M 1016 690 C 990 650 960 630 930 634",
          "M 1016 690 C 1040 650 1080 650 1110 680",
          "M 1016 690 C 1046 670 1090 690 1100 730",
          "M 1016 690 C 1010 650 1020 620 1046 608",
          "M 1016 690 C 980 690 950 720 946 756",
        ]}
      />
      {/* jalan tanah */}
      <Wash k="wa" o={0.9}>
        <path d="M -300 1072 L 1400 1072 L 1400 1500 L -300 1500 Z" fill={road} />
      </Wash>
      <Wash k="wa" o={0.35}>
        <path d="M 200 1180 C 400 1160 700 1170 900 1200 C 700 1220 400 1210 200 1180 Z" fill="#FFF6E2" />
      </Wash>
      <Ink w={1.8} o={0.75} d={["M 70 1092 q 2 -14 -4 -24 M 76 1092 q 1 -16 6 -22 M 82 1092 q 2 -10 8 -14", "M 958 1094 q -2 -14 -8 -20 M 964 1094 q 1 -16 5 -24 M 970 1094 q 3 -10 9 -12"]} />
    </g>
  );
};

/** Dinding papan, atap seng, papan nama. */
export const Building: React.FC<{ d: number }> = ({ d }) => {
  const { sfx } = usePaint();
  const wall = interpolateColors(d, [0, 1], ["#8A6A7E", COL.wall]);
  const roof = interpolateColors(d, [0, 1], ["#77577A", COL.roof]);
  const planks = [];
  for (let x = 200; x < 930; x += 52) planks.push(`M ${x} ${566 + (x % 3) * 2} L ${x + 2} 1072`);
  return (
    <g>
      <Part k="wb">
        <path d="M 150 556 L 930 556 L 932 1074 L 148 1074 Z" fill={wall} />
      </Part>
      <Ink w={1.6} o={0.55} d={planks} dash="160 14 90 10" />
      <Ink w={1.4} o={0.5} d={["M 196 930 q 6 -6 12 0 q -6 6 -12 0", "M 880 700 q 5 -5 10 0 q -5 5 -10 0"]} />
      {/* atap seng karatan */}
      <Part k="wb">
        <path d="M 96 572 L 984 572 L 902 404 L 178 404 Z" fill={roof} />
      </Part>
      <Wash k="wa" o={0.5}>
        <path d="M 520 420 L 700 420 L 760 566 L 560 566 Z" fill={COL.roofCool} />
      </Wash>
      <Ink
        w={1.5}
        o={0.6}
        d={Array.from({ length: 16 }, (_, i) => {
          const t = (i + 0.5) / 16;
          return `M ${lerp(178, 902, t)} 408 L ${lerp(96, 984, t)} 568`;
        })}
      />
      {/* bayangan di bawah atap */}
      <Wash k="wa" o={0.6}>
        <path d="M 150 572 L 930 572 L 930 600 C 700 594 400 598 150 604 Z" fill="#3E2B3E" />
      </Wash>
      {/* papan nama */}
      <Part k="wb">
        <path d="M 340 432 L 742 426 L 746 520 L 344 526 Z" fill={COL.sign} />
      </Part>
      <Ink w={2.2} d="M 380 432 L 372 404 M 706 428 L 714 404" />
      <g filter={`url(#ik-${sfx})`} opacity={0.92}>
        <text x={543} y={494} textAnchor="middle" fontFamily={HAND} fontSize={58} fill={COL.signInk} transform="rotate(-0.8 543 480)">
          Warung Kopi Bu Sari
        </text>
      </g>
    </g>
  );
};

/** Isi warung yang terlihat lewat lubang: dinding dalam, rak, toples, renceng kopi, jam. */
export const Interior: React.FC<{ d: number; open: number }> = ({ d, open }) => {
  const { sfx } = usePaint();
  const back = interpolateColors(d * 0.5 + open * 0.5, [0, 1], ["#6E6380", COL.interior]);
  const jar = (x: number, y: number, c: string, h = 46) => (
    <g key={x}>
      <Part k="wb" thin>
        <path d={`M ${x - 20} ${y} L ${x - 20} ${y - h} Q ${x - 20} ${y - h - 8} ${x - 12} ${y - h - 8} L ${x + 12} ${y - h - 8} Q ${x + 20} ${y - h - 8} ${x + 20} ${y - h} L ${x + 20} ${y} Z`} fill="#C9D9DA" opacity={0.75} />
      </Part>
      <Wash k="wb">
        <path d={`M ${x - 17} ${y - 3} L ${x - 17} ${y - h * 0.55} Q ${x} ${y - h * 0.62} ${x + 17} ${y - h * 0.55} L ${x + 17} ${y - 3} Z`} fill={c} />
      </Wash>
      <Part k="wb" thin>
        <rect x={x - 16} y={y - h - 16} width={32} height={9} rx={3} fill="#C9463A" />
      </Part>
    </g>
  );
  return (
    <g clipPath={`url(#hole-${sfx})`}>
      <Wash k="wa">
        <rect x={240} y={590} width={600} height={280} fill={`url(#iw-${sfx})`} />
      </Wash>
      <defs>
        <linearGradient id={`iw-${sfx}`} x1="300" y1="590" x2="560" y2="870" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={back} />
          <stop offset="0.55" stopColor={interpolateColors(0.35, [0, 1], [back, "#F2D7A6"])} />
          <stop offset="1" stopColor={interpolateColors(0.15, [0, 1], [back, "#8E6E9A"])} />
        </linearGradient>
      </defs>
      {/* kembang air (backrun): air menetes ke cat setengah kering, tengah pucat bertepi gelap */}
      <Wash k="wa" o={0.55}>
        <path d="M 300 760 C 290 730 330 716 352 732 C 372 720 398 740 386 764 C 396 790 356 800 340 786 C 318 800 292 786 300 760 Z" fill="#F3DDB4" />
        <path d="M 640 790 C 636 770 664 760 680 772 C 700 764 714 784 704 800 C 708 818 680 822 670 812 C 652 820 634 808 640 790 Z" fill="#F3DDB4" />
      </Wash>
      {/* rak kiri dan kanan */}
      <Part k="wb">
        <rect x={262} y={712} width={190} height={10} fill={COL.shelf} />
        <rect x={650} y={700} width={172} height={10} fill={COL.shelf} />
      </Part>
      {jar(292, 712, "#E0B24A")}
      {jar(342, 712, "#C0503E", 40)}
      {jar(398, 712, "#7FAF6E", 50)}
      {jar(690, 700, "#E59A55", 42)}
      {jar(744, 700, "#6E4A2F", 50)}
      {/* renceng kopi saset tergantung */}
      {[276, 302, 800].map((x, i) => (
        <g key={x}>
          <Ink w={1.2} d={`M ${x} 600 L ${x} 616`} />
          <Part k="wb" thin>
            {Array.from({ length: 5 }, (_, j) => (
              <rect key={j} x={x - 9} y={616 + j * 17} width={18} height={15} rx={2} fill={["#C44B3C", "#E2B04C", "#4C7DA0"][i]} />
            ))}
          </Part>
        </g>
      ))}
      {/* jam dinding: jam lima */}
      <Part k="wb">
        <circle cx={668} cy={640} r={20} fill="#F3E8CF" />
      </Part>
      <Ink w={2.2} d={["M 668 640 L 668 625", "M 668 640 L 677 645"]} />
      {/* bayangan: glasir ungu di bagian yang tidak kena sinar */}
      <Wash k="ws" o={0.5} blend="multiply">
        <path d="M 500 586 C 600 630 720 690 860 770 L 860 586 Z" fill="#7A6AA8" />
      </Wash>
    </g>
  );
};

/** Papan meja (counter) dan dinding bawahnya, di depan Bu Sari. */
export const Counter: React.FC<{ d: number }> = ({ d }) => {
  const { sfx } = usePaint();
  const plank = interpolateColors(d, [0, 1], ["#8E7486", COL.plank]);
  const low = interpolateColors(d, [0, 1], ["#5E4660", COL.wallDark]);
  return (
    <g>
      <Part k="wb">
        <path d="M 150 878 L 930 878 L 932 1074 L 148 1074 Z" fill={`url(#lw-${sfx})`} />
      </Part>
      <defs>
        <linearGradient id={`lw-${sfx}`} x1="0" y1="878" x2="0" y2="1074" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={interpolateColors(0.35, [0, 1], [low, "#6E4A52"])} />
          <stop offset="0.5" stopColor={low} />
          <stop offset="1" stopColor={interpolateColors(0.3, [0, 1], [low, "#9A86B0"])} />
        </linearGradient>
      </defs>
      <Wash k="wa" o={0.5}>
        <path d="M 760 930 C 750 906 784 896 800 910 C 822 900 842 922 830 944 C 836 966 806 972 792 962 C 772 972 750 956 760 930 Z" fill="#F0D2A4" />
      </Wash>
      <Ink w={1.5} o={0.5} d={[0, 1, 2, 3].map((i) => `M 152 ${920 + i * 42} L 928 ${918 + i * 42}`)} dash="200 12 120 16" />
      <Wash k="wa" o={0.55}>
        <rect x={150} y={878} width={780} height={22} fill="#3A2530" />
      </Wash>
      <Part k="wb">
        <path d="M 222 852 L 858 852 L 862 880 L 218 880 Z" fill={plank} />
      </Part>
      <Ink w={1.3} o={0.6} d="M 240 866 C 400 862 600 870 840 864" />
      {/* kertas menu ditempel di depan meja */}
      <Part k="wb" thin>
        <path d="M 404 886 L 572 882 L 576 940 L 402 944 Z" fill="#F6EBD0" />
      </Part>
      <Ink w={2.4} d={["M 410 888 l 4 4", "M 566 884 l -4 4"]} />
      <g filter={`url(#ik-${sfx})`}>
        <text x={489} y={922} textAnchor="middle" fontFamily={HAND} fontSize={30} fill="#7A3A2A" transform="rotate(-1.5 489 914)">
          kopi · teh · gorengan
        </text>
      </g>
    </g>
  );
};

/** Bangku panjang di depan warung. */
export const Bench: React.FC<{ d: number }> = ({ d }) => {
  const wood = interpolateColors(d, [0, 1], ["#7A6178", "#C08A55"]);
  return (
    <g>
      {/* pot bunga di depan warung */}
      <Part k="wb">
        <path d="M 196 1040 L 252 1040 L 244 1084 L 204 1084 Z" fill="#C0643F" />
      </Part>
      <Brush w={6} c="#4F7A4E" d={["M 224 1040 Q 220 1010 206 994", "M 224 1040 Q 226 1004 236 986", "M 224 1040 Q 236 1016 252 1008"]} />
      <Part k="wb" thin>
        <circle cx={206} cy={992} r={9} fill="#E0574E" />
        <circle cx={237} cy={984} r={10} fill="#F2B84E" />
        <circle cx={253} cy={1006} r={8} fill="#E0574E" />
      </Part>
      <Wash k="wa" o={0.5}>
        <ellipse cx={752} cy={1086} rx={210} ry={14} fill="#4A3A55" />
      </Wash>
      <Part k="wb">
        <path d="M 604 994 L 616 994 L 618 1084 L 602 1084 Z M 888 994 L 900 994 L 904 1084 L 888 1084 Z" fill={wood} />
        <path d="M 574 984 L 932 984 L 934 1000 L 572 1000 Z" fill={wood} />
      </Part>
    </g>
  );
};

/** Daun penutup warung (papan berengsel di atas). */
export const Flap: React.FC<{ deg: number; d: number }> = ({ deg, d }) => {
  const g = flapGeom(deg);
  const h = FLAP.hingeY;
  const face = interpolateColors(d, [0, 1], ["#6A4E68", "#A86E43"]);
  const under = interpolateColors(d, [0, 1], ["#3F2E48", "#74482E"]);
  const lines = Array.from({ length: 9 }, (_, i) => {
    const t = (i + 1) / 10;
    return `M ${lerp(FLAP.x0, FLAP.x1, t)} ${h} L ${lerp(g.l1, g.r1, t)} ${g.ey}`;
  });
  const thick = g.under ? -9 : 9;
  return (
    <g>
      <Part k="wb">
        <path d={`M ${FLAP.x0} ${h} L ${FLAP.x1} ${h} L ${g.r1} ${g.ey} L ${g.l1} ${g.ey} Z`} fill={g.under ? under : face} />
      </Part>
      <Ink w={1.5} o={0.6} d={lines} />
      {/* tebal papan di tepi bawah */}
      <Part k="wb" thin>
        <path d={`M ${g.l1} ${g.ey} L ${g.r1} ${g.ey} L ${g.r1} ${g.ey + thick} L ${g.l1} ${g.ey + thick} Z`} fill="#C99462" />
      </Part>
      {/* celah cahaya saat masih tertutup */}
      {deg < 40 ? (
        <Wash k="ws" o={0.9 * (1 - deg / 40)}>
          <rect x={FLAP.x0 + 10} y={g.ey + 1} width={FLAP.x1 - FLAP.x0 - 20} height={Math.max(3, 860 - g.ey)} fill="#F6C67A" />
        </Wash>
      ) : null}
      {/* engsel */}
      <Ink w={3} d={[`M 320 ${h - 4} L 320 ${h + 6}`, `M 760 ${h - 4} L 760 ${h + 6}`]} />
    </g>
  );
};

/** Sinar pagi dari kiri, dan petak cahaya hangat di dalam warung. */
export const Rays: React.FC<{ d: number }> = ({ d }) => (
  <Wash k="ws" o={0.5 * d} blend="screen">
    <path d="M 112 860 L 250 620 L 310 650 Z" fill="#F7C27A" />
    <path d="M 112 860 L 250 730 L 262 800 Z" fill="#F7C27A" />
    <path d="M 112 860 L 40 610 L 76 600 Z" fill="#F7C27A" />
  </Wash>
);

/** Petak sinar pagi di dinding dalam (digambar sebelum Bu Sari, supaya warna tokoh tetap bersih). */
export const InteriorLight: React.FC<{ d: number; open: number }> = ({ d, open }) => {
  const { sfx } = usePaint();
  return (
    <g clipPath={`url(#hole-${sfx})`}>
      <Wash k="ws" o={0.5 * open * (0.6 + 0.4 * d)} blend="screen">
        <path d="M 250 600 L 470 600 L 760 870 L 250 870 Z" fill="#F8C47C" />
      </Wash>
    </g>
  );
};

/** Gelap di dalam warung selama papan belum terbuka (di atas Bu Sari juga). */
export const Dimness: React.FC<{ open: number }> = ({ open }) => {
  const { sfx } = usePaint();
  if (open >= 0.99) return null;
  return (
    <g clipPath={`url(#hole-${sfx})`}>
      <Wash k="ws" o={0.8 * (1 - open)} blend="multiply">
        <rect x={240} y={590} width={600} height={280} fill="#3C3566" />
      </Wash>
    </g>
  );
};

/** clipPath lubang warung, satu per kamera. */
export const HoleClip: React.FC = () => {
  const { sfx } = usePaint();
  return (
    <clipPath id={`hole-${sfx}`}>
      <rect x={250} y={600} width={580} height={260} />
    </clipPath>
  );
};
