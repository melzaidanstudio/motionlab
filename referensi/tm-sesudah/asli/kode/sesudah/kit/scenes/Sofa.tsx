import React from "react";
import { MorphProps, Pose, tidyOpacity, tidyProgress, tidyTransform } from "../scene";
import { Pt, blobPts, mix, morphPts, smoothClosed, useUid } from "../draw";
import { Foam } from "../Foam";
import { C } from "../tokens";
import { clamp01, rnd, wobble } from "../motion";

/** Jadwal di dalam t (0..1) untuk varian transformasi sofa. */
export const SOFA_PHASE = {
  foamGrow: [0.0, 0.32] as const,
  stainFade: [0.18, 0.5] as const,
  foamPop: [0.45, 0.68] as const,
  tidy: [0.55, 1.0] as const,
};
const seg = (t: number, [a, b]: readonly [number, number]) => clamp01((t - a) / (b - a));

const STAINS = [
  { x: 270, y: 700, r: 50, s: 0.45 },
  { x: 610, y: 530, r: 44, s: 0.8 },
  { x: 812, y: 610, r: 30, s: 0.9 },
  { x: 420, y: 540, r: 34, s: 0.8 },
];

const Cushion: React.FC<{ color: string; dot: string }> = ({ color, dot }) => (
  <g>
    <path d="M-64 -58 Q0 -48 64 -58 Q56 0 64 58 Q0 48 -64 58 Q-56 0 -64 -58Z" fill={color} stroke="rgba(0,0,0,0.2)" strokeWidth={4} />
    {[-30, 0, 30].map((x) => [-28, 0, 28].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill={dot} />))}
    <path d="M-40 -30 Q-10 -40 10 -36" stroke="#FFFFFF" strokeWidth={6} opacity={0.4} fill="none" strokeLinecap="round" />
  </g>
);

const Wrapper: React.FC = () => (
  <g>
    <path d="M-34 -14 L30 -18 L36 14 L-30 18 Z" fill="#E85B5B" stroke="#A83A3A" strokeWidth={3} />
    <path d="M-34 -14 l-10 -6 l4 12 l-6 10 l12 -2 M30 -18 l12 -4 l-4 12 l8 10 l-10 -2" stroke="#A83A3A" strokeWidth={3} fill="#E85B5B" />
    <rect x={-12} y={-6} width={24} height={10} fill={C.sun} />
  </g>
);

const Cup: React.FC = () => (
  <g>
    <path d="M-18 -20 L18 -20 L14 20 L-14 20Z" fill="#FFFFFF" stroke="#B8B2A8" strokeWidth={3} />
    <path d="M18 -10 q14 0 12 12 q-2 8 -14 8" stroke="#B8B2A8" strokeWidth={4} fill="none" />
  </g>
);

type Item = { id: string; messy: Pose; neat: Pose; arc?: number; draw: React.ReactNode };
const ITEMS: Item[] = [
  { id: "cushA", messy: { x: 250, y: 900, r: -34 }, neat: { x: 262, y: 566, r: -8 }, arc: 150, draw: <Cushion color={C.coral} dot="#FFD9C9" /> },
  { id: "cushB", messy: { x: 660, y: 640, r: 48 }, neat: { x: 690, y: 566, r: 8 }, arc: 90, draw: <Cushion color="#5FA8E8" dot="#D7ECFF" /> },
  { id: "wrap", messy: { x: 520, y: 930, r: 18 }, neat: { x: 520, y: 1100, s: 0.3, o: 0 }, draw: <Wrapper /> },
  { id: "cup", messy: { x: 760, y: 900, r: 96 }, neat: { x: 760, y: 1080, r: 0, s: 0.4, o: 0 }, arc: 60, draw: <Cup /> },
];

const THROW_MESSY: Pt[] = [[520, 616], [600, 594], [680, 614], [720, 642], [700, 694], [620, 706], [548, 694], [508, 654]];
const THROW_NEAT: Pt[] = [[766, 556], [812, 552], [858, 556], [862, 610], [860, 690], [812, 694], [764, 690], [760, 620]];

/**
 * Ruang tamu dengan sofa. t 0 = sofa bernoda, bantal berserakan; t 1 = bersih, rapi, hangat.
 * Dipakai sebagai Scene (sceneFromMorph) atau langsung dianimasikan (varian transformasi):
 * busa tumbuh di atas noda, noda larut, busa pecah, lalu bantal melompat ke tempatnya.
 */
export const Sofa: React.FC<MorphProps> = ({ frame, w, h, t }) => {
  const u = useUid("sofa");
  const fg = seg(t, SOFA_PHASE.foamGrow);
  const sf = seg(t, SOFA_PHASE.stainFade);
  const fp = seg(t, SOFA_PHASE.foamPop);
  const td = seg(t, SOFA_PHASE.tidy);
  const light = clamp01(td * 1.1);
  const wall = mix("#A7A9B4", "#CFDCF6", light);
  const fabric = mix("#B8955A", "#EDB03E", light);
  const fabricDark = mix("#94753F", "#D08F22", light);
  const fabricLight = mix("#C9A76C", "#F7C55E", light);
  const n = ITEMS.length;
  const throwPts = morphPts(THROW_MESSY, THROW_NEAT, tidyProgress(td, 1, 3, 0.4));

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <filter id={`${u}Soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={12} />
        </filter>
        <radialGradient id={`${u}Lamp`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={C.sun} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.sun} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${u}Shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="0.5" stopColor="#000000" stopOpacity={0} />
          <stop offset="1" stopColor="#5B3F26" stopOpacity={0.22} />
        </linearGradient>
      </defs>
      {/* dinding: panel bawah + garis */}
      <rect width={w} height={800} fill={wall} />
      <rect y={500} width={w} height={300} fill="#000" opacity={0.05} />
      <rect y={494} width={w} height={10} fill="#FFFFFF" opacity={0.6} />
      {/* cahaya jendela jatuh di dinding (sesudah) */}
      <polygon points="560,0 860,0 760,420 470,420" fill="#FFFFFF" opacity={0.28 * light} filter={`url(#${u}Soft)`} />
      {/* lukisan dinding */}
      <g transform={`translate(330 230) rotate(${-6 * (1 - light)})`}>
        <rect x={-110} y={-80} width={220} height={160} rx={8} fill="#FFFFFF" stroke="#8E5A33" strokeWidth={8} />
        <circle cx={-30} cy={-10} r={44} fill={C.coral} />
        <rect x={0} y={-50} width={80} height={100} fill={C.fresh} opacity={0.9} />
      </g>
      <g transform={`translate(640 200) rotate(${8 * (1 - light)})`}>
        <rect x={-70} y={-90} width={140} height={180} rx={70} fill="#FFFFFF" stroke="#8E5A33" strokeWidth={8} />
        <path d="M-50 40 Q0 -60 50 40Z" fill={C.sun} />
      </g>
      {/* lampu berdiri kiri */}
      <circle cx={70} cy={300} r={160} fill={`url(#${u}Lamp)`} opacity={light} />
      <rect x={64} y={330} width={10} height={470} fill="#5E5C66" />
      <ellipse cx={69} cy={800} rx={40} ry={8} fill="#5E5C66" />
      <path d="M20 330 L118 330 L96 250 L42 250Z" fill={mix("#CFC6B4", "#FFF0C4", light)} stroke="#B8A780" strokeWidth={4} />
      {/* tanaman kanan */}
      <g transform="translate(905 800)">
        <g transform={`rotate(${wobble(frame, 0.05, 2)} 0 -80)`}>
          {[-40, -15, 15, 40].map((a, i) => (
            <ellipse key={i} cx={Math.sin((a * Math.PI) / 180) * 70} cy={-150 - Math.cos((a * Math.PI) / 180) * 40} rx={18} ry={60} fill={mix("#7C8A5A", "#3FAE6A", light)} transform={`rotate(${a + (1 - light) * (a > 0 ? 30 : -30)} ${Math.sin((a * Math.PI) / 180) * 70} ${-150 - Math.cos((a * Math.PI) / 180) * 40})`} />
          ))}
        </g>
        <path d="M-36 -90 L36 -90 L28 0 L-28 0Z" fill="#FFFFFF" stroke="#C9C3B8" strokeWidth={4} />
      </g>

      {/* lantai karpet */}
      <rect y={790} width={w} height={h - 790} fill={mix("#B9AE9C", "#F0DFC4", light)} />
      <rect y={790} width={w} height={20} fill="#000" opacity={0.1} />
      {/* papan lantai kayu tipis di tepi + karpet bergaris */}
      {new Array(5).fill(0).map((_, i) => (
        <line key={i} x1={0} y1={830 + i * 36 + i * i * 4} x2={w} y2={830 + i * 36 + i * i * 4} stroke={mix("#A49884", "#E3CDAA", light)} strokeWidth={3} />
      ))}
      <g transform={`translate(480 900) rotate(${-5 * (1 - light)})`}>
        <ellipse cx={0} cy={8} rx={392} ry={66} fill="#000" opacity={0.1} />
        <rect x={-380} y={-58} width={760} height={116} rx={56} fill={mix("#9FA8A4", "#BFEFE0", light)} />
        {[-300, -180, -60, 60, 180, 300].map((x, i) => (
          <rect key={i} x={x - 22} y={-58} width={44} height={116} fill={i % 2 ? mix("#B7B0A2", "#FFF3E3", light) : mix("#8E9A96", "#8FDCC4", light)} opacity={0.85} />
        ))}
        <rect x={-380} y={-58} width={760} height={116} rx={56} fill="none" stroke={mix("#7F8884", "#2BC4A0", light)} strokeWidth={6} />
        {new Array(16).fill(0).map((_, i) => (
          <line key={i} x1={-340 + i * 45} y1={58} x2={-344 + i * 45} y2={72} stroke={mix("#7F8884", "#2BC4A0", light)} strokeWidth={4} strokeLinecap="round" />
        ))}
      </g>
      <ellipse cx={480} cy={800} rx={420} ry={22} fill="#000" opacity={0.25} filter={`url(#${u}Soft)`} />

      {/* sofa (diperbesar SOFA_ZOOM di sekitar titik lantai) */}
      <g transform={`translate(${SOFA_PIVOT.x} ${SOFA_PIVOT.y}) scale(${SOFA_ZOOM}) translate(${-SOFA_PIVOT.x} ${-SOFA_PIVOT.y})`}>
      <rect x={150} y={420} width={660} height={240} rx={60} fill={fabricDark} />
      <rect x={176} y={440} width={300} height={200} rx={44} fill={fabric} />
      <rect x={484} y={440} width={300} height={200} rx={44} fill={fabric} />
      <rect x={196} y={456} width={260} height={30} rx={15} fill={fabricLight} opacity={0.8} />
      <rect x={504} y={456} width={260} height={30} rx={15} fill={fabricLight} opacity={0.8} />
      <rect x={170} y={612} width={620} height={150} rx={30} fill={fabricDark} />
      <rect x={186} y={606} width={296} height={70} rx={26} fill={fabricLight} />
      <rect x={478} y={606} width={296} height={70} rx={26} fill={fabricLight} />
      <rect x={186} y={670} width={296} height={84} rx={20} fill={fabric} />
      <rect x={478} y={670} width={296} height={84} rx={20} fill={fabric} />
      {/* lengan */}
      <rect x={96} y={530} width={110} height={250} rx={48} fill={fabric} />
      <rect x={754} y={530} width={110} height={250} rx={48} fill={fabric} />
      <rect x={108} y={540} width={86} height={30} rx={15} fill={fabricLight} />
      <rect x={766} y={540} width={86} height={30} rx={15} fill={fabricLight} />
      <rect x={140} y={770} width={20} height={30} rx={6} fill="#5B3F26" />
      <rect x={800} y={770} width={20} height={30} rx={6} fill="#5B3F26" />
      {/* bayangan lembut: kain makin gelap ke bawah, kerutan jahitan */}
      <rect x={96} y={640} width={768} height={142} rx={46} fill={`url(#${u}Shade)`} />
      <path d="M330 612 q0 10 0 60 M630 612 q0 10 0 60" stroke={fabricDark} strokeWidth={4} opacity={0.6} />
      <path d="M206 760 Q480 776 754 760" stroke="#FFFFFF" strokeWidth={4} opacity={0.25} fill="none" />

      {/* noda kopi + remah */}
      <g opacity={1 - sf}>
        {STAINS.map((s, i) => (
          <g key={i}>
            <path d={smoothClosed(blobPts(s.x, s.y, s.r, 10, (k) => rnd(`st${i}-${k}`), s.s))} fill={C.stain} opacity={0.75} />
            <path d={smoothClosed(blobPts(s.x + 4, s.y + 2, s.r * 0.6, 8, (k) => rnd(`su${i}-${k}`), s.s))} fill="#6B4322" opacity={0.6} />
          </g>
        ))}
        {new Array(14).fill(0).map((_, i) => (
          <circle key={i} cx={220 + rnd(`cr${i}`) * 520} cy={616 + rnd(`cy${i}`) * 40} r={3 + rnd(`cz${i}`) * 3} fill="#C99A5B" />
        ))}
      </g>

      {/* selimut kecil */}
      <path d={smoothClosed(throwPts, 0.8)} fill={mix("#8E86B4", "#9AA8F0", light)} stroke={mix("#6A6290", "#6F7FD0", light)} strokeWidth={4} />
      <path d={smoothClosed(throwPts, 0.8)} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="4 18" opacity={0.6} />

      {/* barang */}
      {ITEMS.map((it, i) => {
        const p = tidyProgress(td, i, n, 0.45);
        const idle = p === 0 ? wobble(frame, 0.1, 1.5, i) : 0;
        return (
          <g key={it.id} opacity={tidyOpacity(it.messy, it.neat, p)} transform={tidyTransform(it.messy, it.neat, p, it.arc ?? 120)}>
            <g transform={`rotate(${idle})`}>{it.draw}</g>
          </g>
        );
      })}

      {/* busa di atas noda */}
      {STAINS.map((s, i) => (
        <Foam key={i} x={s.x} y={s.y} R={s.r * 1.9} grow={clamp01(fg * 1.3 - i * 0.1)} pop={fp} seed={`sf${i}`} frame={frame} n={24} />
      ))}

      </g>
      <rect width={w} height={h} fill="#3E4A5C" opacity={0.22 * (1 - light)} style={{ mixBlendMode: "multiply" }} />
    </svg>
  );
};

/** Sofa digambar di 960x1000 lalu diperbesar di sekitar titik lantai ini. */
export const SOFA_ZOOM = 1.14;
export const SOFA_PIVOT = { x: 480, y: 800 };
/** Titik gambar sofa -> titik kanvas adegan (sesudah diperbesar). */
export const sofaPt = (x: number, y: number) => ({ x: SOFA_PIVOT.x + (x - SOFA_PIVOT.x) * SOFA_ZOOM, y: SOFA_PIVOT.y + (y - SOFA_PIVOT.y) * SOFA_ZOOM });

/** Pusat noda dalam koordinat gambar sofa (pakai sofaPt untuk kanvas). */
export const SOFA_STAINS = STAINS.map((s) => ({ x: s.x, y: s.y }));
