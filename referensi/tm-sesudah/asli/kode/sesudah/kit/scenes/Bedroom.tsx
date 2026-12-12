import React from "react";
import { MorphProps, Pose, dustSpecks, tidyOpacity, tidyProgress, tidyTransform } from "../scene";
import { Pt, mix, morphPts, smoothClosed, useUid } from "../draw";
import { C } from "../tokens";
import { clamp01, wobble } from "../motion";

/* ================= barang-barang (digambar di sekitar titik 0,0) ================= */

const Shirt: React.FC<{ color?: string }> = ({ color = C.coral }) => (
  <g>
    <path d="M-45 -60 L-20 -70 Q0 -52 20 -70 L45 -60 L82 -28 L62 -4 L45 -16 L45 64 L-45 64 L-45 -16 L-62 -4 L-82 -28 Z" fill={color} stroke="#B9503A" strokeWidth={4} strokeLinejoin="round" />
    <path d="M-20 -70 Q0 -52 20 -70" stroke="#B9503A" strokeWidth={7} fill="none" />
    <path d="M10 -40 Q30 0 22 60 L45 64 L45 -16 Z" fill="#000" opacity={0.08} />
    <circle cx={0} cy={6} r={16} fill="#FFE2A8" opacity={0.9} />
  </g>
);

const Sock: React.FC<{ color?: string }> = ({ color = "#7FB3E8" }) => (
  <g>
    <path d="M-14 -52 L14 -52 L14 16 Q14 32 30 32 L46 32 Q58 32 58 45 Q58 58 46 58 L4 58 Q-14 58 -14 40 Z" fill={color} stroke="#4E7DAD" strokeWidth={4} strokeLinejoin="round" />
    <rect x={-14} y={-52} width={28} height={10} fill="#FFFFFF" />
    <rect x={-14} y={-34} width={28} height={8} fill="#FFFFFF" />
    <path d="M30 32 Q46 34 58 45 Q58 58 46 58 L36 58 Q40 44 30 32Z" fill="#FFFFFF" opacity={0.8} />
  </g>
);

const Jeans: React.FC = () => (
  <g>
    <path d="M-50 -70 L50 -70 L58 70 L18 70 L4 -8 L-8 70 L-48 70 Z" fill="#4A6FA5" stroke="#2F4C7A" strokeWidth={4} strokeLinejoin="round" />
    <rect x={-50} y={-70} width={100} height={14} fill="#3B5C8F" />
    <path d="M-36 -54 Q-30 -34 -14 -36 M36 -54 Q30 -34 14 -36" stroke="#F2C66B" strokeWidth={3} fill="none" strokeDasharray="5 5" />
    <path d="M24 -50 L50 -50 L58 70 L36 70Z" fill="#000" opacity={0.1} />
  </g>
);

const Book: React.FC<{ color: string; band?: string }> = ({ color, band = "#FFFFFF" }) => (
  <g>
    <rect x={-15} y={-50} width={30} height={100} rx={4} fill={color} stroke="rgba(0,0,0,0.25)" strokeWidth={3} />
    <rect x={-15} y={-30} width={30} height={8} fill={band} opacity={0.85} />
    <rect x={-15} y={24} width={30} height={6} fill={band} opacity={0.85} />
    <rect x={6} y={-50} width={9} height={100} fill="#000" opacity={0.12} />
  </g>
);

const PaperBall: React.FC = () => (
  <g>
    <path d={smoothClosed([[-20, -6], [-10, -20], [6, -19], [20, -8], [18, 10], [6, 20], [-12, 18], [-21, 6]])} fill="#F4F1EA" stroke="#B9B3A6" strokeWidth={3} />
    <path d="M-10 -10 L2 -2 L-4 10 M4 -14 L10 2 L2 12" stroke="#B9B3A6" strokeWidth={2.5} fill="none" />
  </g>
);

const Pillow: React.FC<{ color?: string }> = ({ color = "#FDF6EC" }) => (
  <g>
    <rect x={-66} y={-30} width={132} height={60} rx={28} fill={color} stroke="#D9C9B4" strokeWidth={4} />
    <path d="M-50 12 Q0 26 50 12" stroke="#E6D7C3" strokeWidth={5} fill="none" />
    <ellipse cx={-20} cy={-10} rx={30} ry={8} fill="#FFFFFF" opacity={0.7} />
  </g>
);

const Mug: React.FC = () => (
  <g>
    <path d="M18 -10 Q36 -10 36 4 Q36 18 18 16" stroke={C.freshDeep} strokeWidth={7} fill="none" />
    <rect x={-20} y={-22} width={40} height={44} rx={8} fill={C.fresh} stroke={C.freshDeep} strokeWidth={4} />
    <ellipse cx={0} cy={-20} rx={18} ry={5} fill="#6B4A2E" />
  </g>
);

const Frame: React.FC = () => (
  <g>
    <rect x={-68} y={-52} width={136} height={104} rx={6} fill="#C98B5A" stroke="#8E5A33" strokeWidth={4} />
    <rect x={-54} y={-38} width={108} height={76} fill="#FFF1D6" />
    <path d="M-54 38 L-20 -6 L0 16 L22 -16 L54 38 Z" fill={C.fresh} />
    <circle cx={30} cy={-20} r={10} fill={C.sun} />
  </g>
);

/** Lampu meja: titik 0,0 = alas lampu. */
const Lamp: React.FC<{ on: number }> = ({ on }) => (
  <g>
    <ellipse cx={0} cy={-60} rx={60 * on + 1} ry={40 * on + 1} fill={C.sun} opacity={0.35 * on} />
    <rect x={-22} y={-8} width={44} height={10} rx={5} fill="#8E5A33" />
    <rect x={-5} y={-70} width={10} height={64} fill="#B07A4E" />
    <path d="M-38 -66 L38 -66 L26 -118 L-26 -118 Z" fill={mix("#D9C9A8", "#FFE7A8", on)} stroke="#C29A5C" strokeWidth={4} strokeLinejoin="round" />
  </g>
);

/* ================= daftar barang: pose berantakan -> pose rapi ================= */

type Item = { id: string; messy: Pose; neat: Pose; arc?: number; draw: React.ReactNode };
const BOOKS = ["#E9806E", "#5BA4D9", "#F2C14E"];

const ITEMS: Item[] = [
  { id: "pillow", messy: { x: 300, y: 905, r: -18 }, neat: { x: 716, y: 532, r: -3 }, arc: 160, draw: <Pillow /> },
  { id: "shirt", messy: { x: 205, y: 880, r: -24 }, neat: { x: 150, y: 640, r: -4, s: 0.55 }, draw: <Shirt /> },
  { id: "jeans", messy: { x: 470, y: 945, r: 72 }, neat: { x: 176, y: 646, r: 8, s: 0.42 }, draw: <Jeans /> },
  { id: "sock1", messy: { x: 655, y: 955, r: 40 }, neat: { x: 114, y: 650, r: -14, s: 0.55 }, draw: <Sock /> },
  { id: "sock2", messy: { x: 95, y: 955, r: -64 }, neat: { x: 200, y: 652, r: 18, s: 0.55 }, draw: <Sock color={C.sun} /> },
  { id: "bookA", messy: { x: 770, y: 900, r: -78 }, neat: { x: 432, y: 180 }, arc: 200, draw: <Book color={BOOKS[0]} /> },
  { id: "bookB", messy: { x: 860, y: 955, r: 66 }, neat: { x: 464, y: 180 }, arc: 220, draw: <Book color={BOOKS[1]} /> },
  { id: "bookC", messy: { x: 705, y: 980, r: 8 }, neat: { x: 496, y: 180 }, arc: 230, draw: <Book color={BOOKS[2]} /> },
  { id: "mug", messy: { x: 585, y: 800, r: 80 }, neat: { x: 268, y: 518 }, draw: <Mug /> },
  { id: "paper1", messy: { x: 560, y: 965 }, neat: { x: 150, y: 660, s: 0.2, o: 0 }, draw: <PaperBall /> },
  { id: "paper2", messy: { x: 345, y: 800 }, neat: { x: 150, y: 660, s: 0.2, o: 0 }, draw: <PaperBall /> },
  { id: "paper3", messy: { x: 905, y: 865 }, neat: { x: 150, y: 660, s: 0.2, o: 0 }, draw: <PaperBall /> },
];

/* ================= bentuk yang berubah (morph) ================= */

const BLANKET_NEAT: Pt[] = [
  [398, 548], [500, 546], [600, 547], [700, 546], [768, 550], [776, 600], [772, 690], [700, 694], [600, 692], [500, 694], [396, 692], [392, 620],
];
const BLANKET_MESSY: Pt[] = [
  [440, 566], [540, 548], [640, 572], [730, 556], [800, 582], [772, 650], [704, 690], [664, 762], [604, 832], [500, 826], [450, 760], [418, 660],
];
const CURTAIN_L_NEAT: Pt[] = [[34, 70], [116, 70], [100, 240], [84, 300], [104, 440], [30, 440]];
const CURTAIN_L_MESSY: Pt[] = [[34, 70], [210, 84], [196, 230], [214, 330], [176, 446], [30, 440]];
const CURTAIN_R_NEAT: Pt[] = [[264, 70], [346, 70], [350, 440], [276, 440], [296, 300], [280, 240]];
const CURTAIN_R_MESSY: Pt[] = [[220, 92], [346, 70], [350, 440], [236, 446], [214, 330], [228, 230]];

/** Kamar tidur. t 0 = berantakan, suram; t 1 = rapi, hangat. Ukuran 960x1000. */
export const Bedroom: React.FC<MorphProps> = ({ frame, w, h, t }) => {
  const u = useUid("bed");
  const light = clamp01(t * 1.2 - 0.1);
  const wall = mix("#C9B6A6", "#F8DCC2", light);
  const wallStripe = mix("#BFAB9B", "#F3D0B2", light);
  const floor = mix("#9C7556", "#D29462", light);
  const floorLine = mix("#7E5C42", "#B37548", light);
  const sky1 = mix("#8F9BAA", "#8FD0F2", light);
  const sky2 = mix("#BAC2CC", "#E2F4FB", light);
  const curtain = mix("#7FA79C", "#59C9AE", light);
  const n = ITEMS.length;
  const dust = dustSpecks(26, w, h, "bed");

  // baris papan lantai, makin dekat makin tinggi
  const rows: Array<[number, number]> = [];
  for (let y = 620, hh = 34; y < h; y += hh, hh += 9) rows.push([y, hh]);

  const items = ITEMS.map((it, i) => {
    const p = tidyProgress(t, i, n, 0.5);
    const idle = p === 0 ? wobble(frame, 0.12, 1.5, i) : 0;
    return (
      <g key={it.id} opacity={tidyOpacity(it.messy, it.neat, p)} transform={tidyTransform(it.messy, it.neat, p, it.arc ?? 130)}>
        <g transform={`rotate(${idle})`}>{it.draw}</g>
      </g>
    );
  });
  const pFrame = tidyProgress(t, 2, n, 0.5);
  const pLamp = tidyProgress(t, 4, n, 0.5);
  const pRug = tidyProgress(t, 6, n, 0.5);
  const pBlanket = tidyProgress(t, 1, n, 0.5);
  const blanket = morphPts(BLANKET_MESSY, BLANKET_NEAT, pBlanket);
  const pc = tidyProgress(t, 0, n, 0.5);

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id={`${u}Sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky1} />
          <stop offset="1" stopColor={sky2} />
        </linearGradient>
        <linearGradient id={`${u}Fl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0.22} />
          <stop offset="0.25" stopColor="#000" stopOpacity={0} />
        </linearGradient>
        <pattern id={`${u}Duvet`} width={44} height={44} patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <rect width={44} height={44} fill={mix("#C98466", "#F2A35C", light)} />
          <rect width={14} height={44} fill={mix("#D99B7C", "#F7BE7E", light)} />
          <circle cx={30} cy={22} r={4} fill="#FFF3E3" opacity={0.6} />
        </pattern>
        <filter id={`${u}Soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={10} />
        </filter>
        <filter id={`${u}Beam`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={18} />
        </filter>
      </defs>

      {/* dinding */}
      <rect width={w} height={620} fill={wall} />
      {new Array(13).fill(0).map((_, i) => (
        <rect key={i} x={i * 76 + 20} y={0} width={30} height={620} fill={wallStripe} opacity={0.6} />
      ))}
      <rect y={596} width={w} height={26} fill={mix("#E0D6CC", "#FFF8EE", light)} />
      <rect y={618} width={w} height={6} fill="#000" opacity={0.08} />

      {/* jendela */}
      <rect x={52} y={82} width={276} height={334} rx={10} fill="#FFFFFF" />
      <rect x={66} y={96} width={248} height={306} fill={`url(#${u}Sky)`} />
      <path d="M66 330 Q120 286 170 316 Q220 270 314 300 L314 402 L66 402Z" fill={mix("#6E8B76", "#7CCB8C", light)} />
      <circle cx={250} cy={160} r={26} fill={C.sun} opacity={light} />
      <rect x={186} y={96} width={10} height={306} fill="#FFFFFF" />
      <rect x={66} y={244} width={248} height={10} fill="#FFFFFF" />
      <rect x={40} y={410} width={300} height={18} rx={6} fill="#FFFFFF" />
      <rect x={24} y={60} width={340} height={12} rx={6} fill="#8E5A33" />
      <path d={smoothClosed(morphPts(CURTAIN_L_MESSY, CURTAIN_L_NEAT, pc), 0.6)} fill={curtain} stroke={mix("#5E8278", "#2E9E84", light)} strokeWidth={4} />
      <path d={smoothClosed(morphPts(CURTAIN_R_MESSY, CURTAIN_R_NEAT, pc), 0.6)} fill={curtain} stroke={mix("#5E8278", "#2E9E84", light)} strokeWidth={4} />
      <rect x={70 + pc * 10} y={288} width={40} height={14} rx={7} fill={C.sun} opacity={pc} />
      <rect x={280} y={288} width={40} height={14} rx={7} fill={C.sun} opacity={pc} />

      {/* rak dinding + tanaman */}
      <rect x={400} y={230} width={270} height={18} rx={4} fill="#B07A4E" />
      <rect x={400} y={244} width={270} height={6} fill="#000" opacity={0.15} />
      <path d="M430 248 l0 26 l22 0 M640 248 l0 26 l-22 0" stroke="#8E5A33" strokeWidth={6} fill="none" />
      <g transform="translate(560 230)">
        <g transform={`rotate(${(1 - light) * 24 + wobble(frame, 0.05, 2)} 0 -50)`}>
          <rect x={-4} y={-98} width={8} height={50} fill="#5C8C4A" />
          <ellipse cx={-26} cy={-92} rx={28} ry={12} fill={mix("#7C8A5A", "#4FB06A", light)} transform={`rotate(${-20 + (1 - light) * 40} -6 -80)`} />
          <ellipse cx={26} cy={-100} rx={28} ry={12} fill={mix("#7C8A5A", "#5BC478", light)} transform={`rotate(${20 + (1 - light) * 50} 6 -86)`} />
          <ellipse cx={0} cy={-112} rx={12} ry={24} fill={mix("#7C8A5A", "#4FB06A", light)} />
        </g>
        <path d="M-26 -50 L26 -50 L20 0 L-20 0 Z" fill={C.coral} />
        <rect x={-29} y={-56} width={58} height={10} rx={4} fill="#D9604A" />
      </g>
      <g transform="translate(620 180)">
        <g transform={`rotate(${-16 * (1 - light)} -15 50)`}>
          <Book color="#9C7FD0" />
        </g>
      </g>
      <g transform={`translate(760 170) rotate(${14 * (1 - pFrame)})`}>
        <Frame />
      </g>

      {/* lantai */}
      <rect y={620} width={w} height={h - 620} fill={floor} />
      {rows.map(([y, hh], r) => (
        <g key={r}>
          <line x1={0} y1={y} x2={w} y2={y} stroke={floorLine} strokeWidth={3} />
          {new Array(5).fill(0).map((_, j) => {
            const x = ((j * 230 + r * 97) % 1000) - 20;
            return <line key={j} x1={x} y1={y} x2={x} y2={y + hh} stroke={floorLine} strokeWidth={3} />;
          })}
        </g>
      ))}
      <rect y={620} width={w} height={h - 620} fill={`url(#${u}Fl)`} />

      {/* sinar matahari dari jendela */}
      <polygon points="80,420 330,420 700,1000 260,1000" fill={C.sun} opacity={0.28 * light} filter={`url(#${u}Beam)`} />

      {/* karpet */}
      <g transform={`translate(560 880) rotate(${-9 * (1 - pRug)})`}>
        <ellipse cx={6} cy={10} rx={312} ry={74} fill="#000" opacity={0.12} filter={`url(#${u}Soft)`} />
        <ellipse cx={0} cy={0} rx={300} ry={70} fill={mix("#B98E86", "#F3A79A", light)} />
        <ellipse cx={0} cy={0} rx={250} ry={52} fill="none" stroke="#FFF3E3" strokeWidth={8} opacity={0.8} />
        <ellipse cx={0} cy={0} rx={200} ry={36} fill="none" stroke={mix("#9A746E", "#E07A6A", light)} strokeWidth={6} />
        <path d={`M240 -40 Q300 -${30 + 20 * (1 - pRug)} 300 0 L${300 - 60 * (1 - pRug)} ${-20 * (1 - pRug)} Z`} fill="#000" opacity={0.12 * (1 - pRug)} />
      </g>

      {/* meja kecil + lampu */}
      <ellipse cx={310} cy={772} rx={80} ry={14} fill="#000" opacity={0.18} filter={`url(#${u}Soft)`} />
      <rect x={236} y={530} width={150} height={24} rx={8} fill="#C98B5A" />
      <rect x={246} y={552} width={130} height={200} rx={8} fill="#B07A4E" />
      <rect x={260} y={572} width={102} height={70} rx={6} fill="#C98B5A" />
      <rect x={260} y={656} width={102} height={70} rx={6} fill="#C98B5A" />
      <circle cx={311} cy={607} r={6} fill="#8E5A33" />
      <circle cx={311} cy={691} r={6} fill="#8E5A33" />
      <rect x={254} y={750} width={14} height={20} fill="#8E5A33" />
      <rect x={354} y={750} width={14} height={20} fill="#8E5A33" />
      <g transform={`translate(338 532) rotate(${-24 * (1 - pLamp)})`}>
        <Lamp on={light} />
      </g>

      {/* ranjang (tampak samping) */}
      <ellipse cx={650} cy={772} rx={290} ry={18} fill="#000" opacity={0.2} filter={`url(#${u}Soft)`} />
      <rect x={862} y={360} width={74} height={400} rx={30} fill="#B07A4E" />
      <rect x={874} y={380} width={50} height={360} rx={22} fill="#C98B5A" />
      <rect x={384} y={520} width={34} height={240} rx={14} fill="#B07A4E" />
      <rect x={392} y={640} width={490} height={82} rx={12} fill="#C98B5A" />
      <rect x={392} y={700} width={490} height={22} rx={8} fill="#A86C40" />
      <rect x={410} y={720} width={18} height={44} fill="#8E5A33" />
      <rect x={846} y={720} width={18} height={44} fill="#8E5A33" />
      <rect x={404} y={562} width={470} height={84} rx={20} fill="#FFFFFF" />
      <rect x={404} y={624} width={470} height={22} rx={10} fill="#E9E2D8" />
      {/* bantal yang tetap di ranjang (bantal kedua) */}
      <g transform={`translate(${830 - 0} 540) rotate(${26 * (1 - pc)})`}>
        <Pillow color="#FFE8C2" />
      </g>
      {/* selimut */}
      <path d={smoothClosed(blanket, 0.8)} fill={`url(#${u}Duvet)`} stroke={mix("#A9674A", "#D9843A", light)} strokeWidth={5} />
      <path d={smoothClosed(blanket, 0.8)} fill="none" stroke="#FFF3E3" strokeWidth={6} strokeDasharray="2 22" opacity={0.7} />
      {/* lipatan kusut: hilang saat selimut rapi */}
      <g opacity={1 - pBlanket} stroke="#8A4E36" strokeWidth={5} fill="none" strokeLinecap="round">
        <path d="M470 604 q60 30 120 8" />
        <path d="M610 616 q50 36 110 18" />
        <path d="M498 690 q40 50 28 112" />
        <path d="M596 700 q-18 60 12 108" />
        <path d="M690 640 q-22 30 -62 42" />
        <path d="M452 652 q30 -8 56 6" />
      </g>
      <rect x={398} y={546 + (1 - pc) * 30} width={372} height={22} rx={10} fill="#FFFFFF" opacity={pc} />

      {/* keranjang cucian: bagian belakang */}
      <ellipse cx={150} cy={780} rx={90} ry={14} fill="#000" opacity={0.18} filter={`url(#${u}Soft)`} />
      <rect x={66} y={652} width={168} height={24} rx={12} fill="#B98A50" />

      {/* barang-barang yang dirapikan */}
      {items}

      {/* keranjang cucian: bagian depan menutupi baju di dalamnya */}
      <path d="M64 668 L236 668 L222 774 L78 774 Z" fill="#D9A866" />
      {new Array(6).fill(0).map((_, i) => (
        <line key={i} x1={72 + i * 2} y1={686 + i * 16} x2={228 - i * 2} y2={686 + i * 16} stroke="#B98A50" strokeWidth={5} />
      ))}
      {new Array(7).fill(0).map((_, i) => (
        <line key={i} x1={86 + i * 22} y1={672} x2={92 + i * 19} y2={772} stroke="#C49556" strokeWidth={3} />
      ))}
      <rect x={60} y={662} width={180} height={16} rx={8} fill="#E8BE7E" />

      {/* debu (berantakan) dan cahaya kusam */}
      <g opacity={0.65 * (1 - light)}>
        {dust.map((d, i) => (
          <circle key={i} cx={d.x + wobble(frame, 0.03, 14, d.ph)} cy={d.y + wobble(frame, 0.025, 10, d.ph * 2)} r={d.r} fill="#E8E2D6" />
        ))}
      </g>
      <rect width={w} height={h} fill="#3E4A5C" opacity={0.26 * (1 - light)} style={{ mixBlendMode: "multiply" }} />
      <rect width={w} height={h} fill={C.sun} opacity={0.07 * light} style={{ mixBlendMode: "soft-light" }} />
    </svg>
  );
};
