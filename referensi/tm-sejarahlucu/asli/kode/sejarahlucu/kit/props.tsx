/**
 * Properti sejarah sederhana: bentuk rata + garis tinta 5. Semua digambar di sekitar (0,0) = titik pegang/pusat
 * yang dijelaskan di tiap komponen, lalu ditaruh dengan x/y/s/r.
 */
import React from "react";
import { BIG, C, HAND, LINE } from "./palette";
import { hash } from "./util";

const st = { stroke: C.ink, strokeWidth: LINE.prop, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
type At = { x?: number; y?: number; s?: number; r?: number };
const T = ({ x = 0, y = 0, s = 1, r = 0 }: At) => `translate(${x} ${y}) rotate(${r}) scale(${s})`;

/** Kertas dokumen 200x260, pusat di tengah. kind: "hand" coretan tulisan tangan miring, "typed" baris ketik rapi. */
export const Sheet: React.FC<At & { kind?: "hand" | "typed" | "blank"; lines?: number; title?: string; edits?: boolean; sign?: number }> = ({
  kind = "hand",
  lines = 7,
  title,
  edits,
  sign = 0,
  ...at
}) => (
  <g transform={T(at)}>
    <path d="M-100,-130 L84,-130 L100,-114 L100,130 L-100,130 Z" fill={C.white} {...st} />
    <path d="M84,-130 L84,-114 L100,-114" fill="none" {...st} strokeWidth={3} />
    {title ? (
      <text x={0} y={-92} textAnchor="middle" fontFamily={kind === "typed" ? "Courier New, monospace" : HAND} fontWeight={700} fontSize={26} fill={C.ink}>
        {title}
      </text>
    ) : null}
    {Array.from({ length: lines }, (_, i) => {
      const y = -60 + i * 24;
      const w = 150 - hash(i + 3) * (i === lines - 1 ? 80 : 30);
      if (kind === "typed") return <path key={i} d={`M-80,${y} L${-80 + w},${y}`} stroke={C.ink} strokeWidth={5} strokeDasharray="7 4" />;
      if (kind === "blank") return null;
      let d = `M-80,${y}`;
      for (let k = 0; k < 8; k++) d += ` q${w / 16},${-8 + hash(i * 9 + k) * 6} ${w / 8},0`;
      return <path key={i} d={d} fill="none" stroke="#3A4F7A" strokeWidth={3.5} strokeLinecap="round" />;
    })}
    {edits ? (
      <g stroke={C.red} strokeWidth={4} fill="none" strokeLinecap="round">
        <path d="M-60,-62 L10,-58" />
        <path d="M20,-14 L70,-10" />
        <path d="M-70,34 Q-40,20 -10,36" />
      </g>
    ) : null}
    {sign > 0 ? (
      <g fill="none" stroke="#3A4F7A" strokeWidth={4} strokeLinecap="round">
        <path d={`M-80,104 q12,-26 22,0 q8,16 18,-6 q10,-20 20,4`} strokeDasharray="200" strokeDashoffset={200 * (1 - Math.min(1, sign))} />
        <path d={`M14,104 q10,-24 20,-2 q10,18 20,-8 q8,-16 22,6`} strokeDasharray="200" strokeDashoffset={200 * (1 - Math.min(1, Math.max(0, sign - 1)))} />
      </g>
    ) : null}
  </g>
);

/** Gumpalan kertas bulat r~34. `open` 0..1 = mulai terbuka (bentuk melebar, terlihat coretan). */
export const PaperBall: React.FC<At & { open?: number }> = ({ open = 0, ...at }) => (
  <g transform={T(at)}>
    <path
      d={`M-34,-6 L-24,-30 L-4,-36 L18,-30 L34,-12 L32,14 L16,32 L-8,34 L-28,22 Z`}
      transform={`scale(${1 + open * 0.5} ${1 + open * 0.2})`}
      fill={C.white}
      {...st}
    />
    <path d="M-20,-14 L-2,-4 L14,-18 M-12,12 L6,4 L22,14 M-4,-4 L-6,18" fill="none" stroke={C.inkSoft} strokeWidth={3} />
    <path d="M-18,-22 q6,-4 12,0 q6,4 12,0" fill="none" stroke="#3A4F7A" strokeWidth={3} opacity={0.5 + open * 0.5} />
  </g>
);

/** Keranjang sampah anyaman. (0,0) = dasar tengah. Tinggi 190, mulut lebar 180. `mouthY` = -190. */
export const Basket: React.FC<At & { squash?: number; face?: "none" | "proud"; medal?: number }> = ({ squash = 0, face = "none", medal = 0, ...at }) => (
  <g transform={T(at)}>
    <g transform={`scale(${1 + squash * 0.12} ${1 - squash * 0.12})`}>
      <path d="M-90,-190 L-68,0 L68,0 L90,-190 Z" fill="#C79A5B" {...st} />
      {[-60, -30, 0, 30, 60].map((x) => (
        <path key={x} d={`M${x * 1.25},-186 L${x * 0.95},-4`} stroke="#8E6635" strokeWidth={4} />
      ))}
      {[-150, -110, -70, -30].map((y) => (
        <path key={y} d={`M${-90 + (190 + y) * 0.11},${y} Q0,${y + 10} ${90 - (190 + y) * 0.11},${y}`} fill="none" stroke="#8E6635" strokeWidth={4} />
      ))}
      <ellipse cx={0} cy={-190} rx={92} ry={18} fill="#8E6635" {...st} />
      <ellipse cx={0} cy={-190} rx={78} ry={11} fill="#5E4224" />
      {face === "proud" ? (
        <g>
          <path d="M-34,-110 q8,-10 16,0 M18,-110 q8,-10 16,0" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <path d="M-20,-84 Q0,-66 20,-84" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={-44} cy={-92} rx={9} ry={6} fill={C.red} opacity={0.5} />
          <ellipse cx={44} cy={-92} rx={9} ry={6} fill={C.red} opacity={0.5} />
        </g>
      ) : null}
    </g>
    {medal > 0 ? <Medal x={0} y={-40} s={medal} /> : null}
  </g>
);

export const Medal: React.FC<At> = (at) => (
  <g transform={T(at)}>
    <path d="M-16,-40 L-6,0 L6,0 L16,-40 Z" fill={C.red} {...st} strokeWidth={4} />
    <path d="M-6,-40 L0,-14 L6,-40 Z" fill={C.white} />
    <circle cx={0} cy={14} r={20} fill={C.yellow} {...st} strokeWidth={4} />
    <path d="M0,4 L4,12 L12,13 L6,18 L8,26 L0,22 L-8,26 L-6,18 L-12,13 L-4,12 Z" fill={C.white} stroke={C.ink} strokeWidth={2} />
  </g>
);

/** Mesin tik 1940-an. (0,0) = tengah dasar. Lebar 300. `carriage` geser rol (-1..1), `paper` 0..1 kertas naik, `keys` indeks tuts yang turun. */
export const Typewriter: React.FC<At & { carriage?: number; paper?: number; keyDown?: number; color?: string; tag?: string; tagLeft?: boolean }> = ({
  carriage = 0,
  paper = 0.4,
  keyDown = -1,
  color = "#3F4A44",
  tag,
  tagLeft = false,
  ...at
}) => (
  <g transform={T(at)}>
    {/* kertas */}
    <g transform={`translate(${carriage * 40} 0)`}>
      <rect x={-80} y={-150 - paper * 120} width={160} height={70 + paper * 120} fill={C.white} {...st} />
      {Array.from({ length: Math.floor(paper * 6) }, (_, i) => (
        <path key={i} d={`M-62,${-140 - paper * 120 + 20 + i * 18} l${90 + hash(i) * 30},0`} stroke={C.ink} strokeWidth={4} strokeDasharray="6 3" />
      ))}
      <rect x={-130} y={-112} width={260} height={30} rx={14} fill={C.dark} {...st} />
      <circle cx={-140} cy={-97} r={14} fill={C.dark} {...st} />
      <path d="M130,-108 l34,-14" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
    </g>
    <path d="M-150,0 L-130,-90 L130,-90 L150,0 Z" fill={color} {...st} />
    {[0, 1, 2].map((row) =>
      Array.from({ length: 7 - row }, (_, i) => {
        const id = row * 7 + i;
        const x = -96 + i * 32 + row * 16;
        const y = -62 + row * 22;
        const d = id === keyDown ? 4 : 0;
        return <circle key={id} cx={x} cy={y + d} r={10} fill={C.cream} stroke={C.ink} strokeWidth={3} />;
      }),
    )}
    <rect x={-60} y={-14} width={120} height={10} rx={5} fill={C.cream} stroke={C.ink} strokeWidth={3} />
    {tag ? (
      <g transform={tagLeft ? "translate(-250 -40) rotate(-10)" : "translate(150 -60) rotate(14)"}>
        <path d={tagLeft ? "M94,8 L110,-20" : "M-6,0 L-30,-30"} stroke={C.ink} strokeWidth={3} />
        <path d="M0,-10 L84,-10 L98,8 L84,26 L0,26 Z" fill={C.yellow} {...st} strokeWidth={4} />
        <circle cx={88} cy={8} r={4} fill={C.ink} />
        <text x={44} y={16} textAnchor="middle" fontFamily={HAND} fontSize={22} fill={C.ink}>
          {tag}
        </text>
      </g>
    ) : null}
  </g>
);

/** Meja kayu. (0,0) = tengah permukaan atas. */
export const Table: React.FC<At & { w?: number; h?: number }> = ({ w = 700, h = 260, ...at }) => (
  <g transform={T(at)}>
    <rect x={-w / 2 + 30} y={10} width={26} height={h} fill={C.woodDark} {...st} />
    <rect x={w / 2 - 56} y={10} width={26} height={h} fill={C.woodDark} {...st} />
    <rect x={-w / 2} y={-14} width={w} height={34} rx={6} fill={C.wood} {...st} />
    <rect x={-w / 2 + 20} y={20} width={w - 40} height={40} fill={C.woodDark} {...st} />
  </g>
);

/** Pena celup. (0,0) = ujung pena. */
export const Pen: React.FC<At> = (at) => (
  <g transform={T(at)}>
    <path d="M0,0 L-8,-22 L54,-110 L68,-100 L6,-14 Z" fill={C.dark} {...st} strokeWidth={4} />
    <path d="M0,0 L-8,-22 L4,-18 Z" fill={C.yellow} stroke={C.ink} strokeWidth={3} />
  </g>
);

/** Mobil sedan 1940-an, menghadap kanan. (0,0) = tanah tengah. Lebar ~360. `wheel` = sudut roda. */
export const Car: React.FC<At & { color?: string; wheel?: number; riders?: React.ReactNode }> = ({ color = "#4B5F78", wheel = 0, riders, ...at }) => (
  <g transform={T(at)}>
    <path d="M-170,-40 Q-176,-90 -120,-96 L-70,-150 Q0,-170 60,-150 L110,-100 Q172,-96 176,-50 L176,-30 L-170,-30 Z" fill={color} {...st} />
    <path d="M-56,-140 L-6,-152 L-6,-102 L-90,-102 Z" fill="#CFE6EA" {...st} strokeWidth={4} />
    <path d="M8,-152 Q46,-148 90,-104 L8,-102 Z" fill="#CFE6EA" {...st} strokeWidth={4} />
    {riders}
    <rect x={-180} y={-40} width={50} height={16} rx={6} fill={C.grey} {...st} strokeWidth={4} />
    <rect x={150} y={-46} width={40} height={16} rx={6} fill={C.grey} {...st} strokeWidth={4} />
    <circle cx={168} cy={-70} r={10} fill={C.lamp} {...st} strokeWidth={4} />
    {[-100, 100].map((x) => (
      <g key={x} transform={`translate(${x} -24) rotate(${wheel})`}>
        <circle r={36} fill={C.dark} {...st} />
        <circle r={14} fill={C.grey} stroke={C.ink} strokeWidth={4} />
        <path d="M0,-30 L0,30 M-30,0 L30,0" stroke={C.grey} strokeWidth={4} />
      </g>
    ))}
  </g>
);

/** Rumah dua lantai bergaya kolonial (fasad), pusat bawah (0,0). Lebar 640. `lit` 0..1 jendela menyala. */
export const House: React.FC<At & { lit?: number; wall?: string; sign?: string }> = ({ lit = 1, wall = C.white, sign, ...at }) => (
  <g transform={T(at)}>
    <path d="M-340,-440 L0,-560 L340,-440 Z" fill="#B85C45" {...st} />
    <rect x={-300} y={-440} width={600} height={440} fill={wall} {...st} />
    <rect x={-330} y={-250} width={660} height={26} fill={C.wallDark} {...st} />
    {[-220, -110, 0, 110, 220].map((x) => (
      <rect key={x} x={x - 14} y={-224} width={28} height={224} fill={C.cream} {...st} strokeWidth={4} />
    ))}
    {[-200, -60, 80, 200].map((x, i) => (
      <g key={x}>
        <rect x={x - 40} y={-400} width={80} height={110} fill={lit > 0.5 && i !== 1 ? C.lamp : "#5A6A8A"} {...st} />
        <path d={`M${x},-400 L${x},-290 M${x - 40},-345 L${x + 40},-345`} stroke={C.ink} strokeWidth={4} />
      </g>
    ))}
    <rect x={-60} y={-180} width={120} height={180} rx={50} fill={lit > 0.5 ? C.lamp : C.woodDark} {...st} />
    <path d="M0,-180 L0,0" stroke={C.ink} strokeWidth={4} />
    {sign ? (
      <g transform="translate(0 -470)">
        <rect x={-170} y={-26} width={340} height={52} rx={8} fill={C.white} {...st} />
        <text x={0} y={12} textAnchor="middle" fontFamily={HAND} fontSize={34} fill={C.ink}>
          {sign}
        </text>
      </g>
    ) : null}
  </g>
);

/** Kalender sobek. (0,0) = tengah. Tampilkan `top` (bulan/kecil) dan `big` (angka besar). `flip` 0..1 halaman lepas. */
export const Calendar: React.FC<At & { top: string; big: string; next?: string; flip?: number }> = ({ top, big, next, flip = 0, ...at }) => (
  <g transform={T(at)}>
    <rect x={-150} y={-170} width={300} height={340} rx={12} fill={C.white} {...st} />
    {next ? (
      <text x={0} y={60} textAnchor="middle" fontFamily={BIG} fontSize={110} fontWeight={800} fill={C.ink}>
        {next}
      </text>
    ) : null}
    <g transform={`translate(0 -170) rotate(${-flip * 70}) translate(${flip * 120} ${flip * 160})`} opacity={1 - flip}>
      <rect x={-150} y={0} width={300} height={340} rx={12} fill={C.white} {...st} />
      <rect x={-150} y={0} width={300} height={80} rx={12} fill={C.red} {...st} />
      <text x={0} y={56} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.white} fontFamily={BIG}>
        {top}
      </text>
      <text x={0} y={230} textAnchor="middle" fontSize={110} fontWeight={800} fill={C.ink} fontFamily={BIG}>
        {big}
      </text>
    </g>
    <rect x={-150} y={-170} width={300} height={22} fill={C.dark} {...st} />
  </g>
);

/** Bulan sabit (malam). */
export const Moon: React.FC<At> = (at) => (
  <g transform={T(at)}>
    <path d="M0,-60 A60,60 0 1 0 50,30 A48,48 0 1 1 0,-60 Z" fill={C.lamp} {...st} />
  </g>
);

/** Bintang kecil berkedip; `tw` 0..1. */
export const Star: React.FC<At & { tw?: number; color?: string }> = ({ tw = 1, color = C.yellow, ...at }) => (
  <g transform={T(at)}>
    <path
      d="M0,-20 L5,-6 L20,-5 L8,4 L12,19 L0,10 L-12,19 L-8,4 L-20,-5 L-5,-6 Z"
      fill={color}
      stroke={C.ink}
      strokeWidth={3}
      transform={`scale(${0.7 + 0.3 * tw})`}
    />
  </g>
);

/**
 * Bendera berkibar. (0,0) = kaki tiang. `wave` = fase.
 * Garis mendatar: `stripes` (atas -> bawah, default [top, bottom]). Salib: `cross` = warna salib di atas latar stripes[0].
 */
export const Flag: React.FC<At & { wave?: number; top?: string; bottom?: string; stripes?: string[]; cross?: string; pole?: number }> = ({
  wave = 0,
  top = C.red,
  bottom = C.white,
  stripes,
  cross,
  pole = 300,
  ...at
}) => {
  const w = 160;
  const h = 100;
  const yw = (x: number) => Math.sin(wave + x * 0.03) * 8 * (x / w);
  const cols = cross ? [stripes?.[0] ?? C.white] : stripes ?? [top, bottom];
  const band = (y0: number, y1: number) => {
    let d = `M0,${y0}`;
    for (let x = 20; x <= w; x += 20) d += ` L${x},${y0 + yw(x)}`;
    for (let x = w; x >= 0; x -= 20) d += ` L${x},${y1 + yw(x)}`;
    return d + " Z";
  };
  const hb = h / cols.length;
  return (
    <g transform={T(at)}>
      {cols.map((c, i) => (
        <path key={i} d={band(-pole + i * hb, -pole + (i + 1) * hb)} fill={c} {...st} strokeWidth={4} />
      ))}
      {cross ? (
        <g>
          <path d={band(-pole + h / 2 - 9, -pole + h / 2 + 9)} fill={cross} />
          <path d={`M${w * 0.42},${-pole + yw(w * 0.42)} L${w * 0.58},${-pole + yw(w * 0.58)} L${w * 0.58},${-pole + h + yw(w * 0.58)} L${w * 0.42},${-pole + h + yw(w * 0.42)} Z`} fill={cross} />
          <path d={band(-pole, -pole + h)} fill="none" {...st} strokeWidth={4} />
        </g>
      ) : null}
      <path d={`M0,0 L0,${-pole - 10}`} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <circle cx={0} cy={-pole - 14} r={8} fill={C.yellow} stroke={C.ink} strokeWidth={3} />
    </g>
  );
};

/** Kapal layar kayu abad 17, menghadap kanan. (0,0) = garis air tengah. `rock` = derajat goyang. */
/** `flag` = { stripes } atau { cross } (lihat Flag), berkibar di tiang depan. `wave` = fase kibar. */
export const Ship: React.FC<At & { rock?: number; sail?: string; flag?: { stripes?: string[]; cross?: string }; wave?: number }> = ({ rock = 0, sail = C.white, flag, wave = 0, ...at }) => (
  <g transform={T(at)}>
    <g transform={`rotate(${rock})`}>
      <path d="M-160,-60 L170,-60 L130,10 L-130,10 Z" fill={C.wood} {...st} />
      <path d="M-160,-60 L-170,-100 L-110,-100 L-100,-60 Z" fill={C.wood} {...st} />
      <path d="M-130,-30 L130,-30" stroke={C.woodDark} strokeWidth={4} />
      {[-70, 40].map((x, i) => (
        <g key={x}>
          <path d={`M${x},-60 L${x},${-300 + i * 30}`} stroke={C.ink} strokeWidth={7} />
          <path d={`M${x - 80},${-260 + i * 30} Q${x + 10},${-230 + i * 30} ${x + 80},${-260 + i * 30} L${x + 70},${-120} Q${x},${-96} ${x - 70},-120 Z`} fill={sail} {...st} />
        </g>
      ))}
      {flag ? <Flag x={-70} y={-240} s={0.6} pole={110} wave={wave} stripes={flag.stripes} cross={flag.cross} /> : null}
    </g>
  </g>
);

/** Buah pala terbuka (biji coklat + fuli merah). r ~40. */
export const Nutmeg: React.FC<At & { open?: number }> = ({ open = 1, ...at }) => (
  <g transform={T(at)}>
    <path d={`M-40,0 A40,44 0 0 1 ${-6 - open * 6},-44 L${-6 - open * 6},40 A40,44 0 0 1 -40,0 Z`} fill="#E9D27A" {...st} strokeWidth={4} />
    <path d={`M40,0 A40,44 0 0 0 ${6 + open * 6},-44 L${6 + open * 6},40 A40,44 0 0 0 40,0 Z`} fill="#E9D27A" {...st} strokeWidth={4} />
    <circle cx={0} cy={0} r={22} fill={C.brown} stroke={C.ink} strokeWidth={4} />
    <path d="M-14,-14 Q0,0 -10,16 M6,-20 Q-4,0 10,18 M16,-8 Q4,4 14,14" fill="none" stroke={C.red} strokeWidth={5} strokeLinecap="round" />
  </g>
);

/** Lemari kaca arsip/museum dengan sorot lampu. (0,0) = dasar tengah. `glow` 0..1. Isi lewat children (pusat di (0,-260)). */
export const Vitrine: React.FC<At & { glow?: number; label?: string; children?: React.ReactNode }> = ({ glow = 1, label, children, ...at }) => (
  <g transform={T(at)}>
    <path d={`M-60,-760 L60,-760 L260,0 L-260,0 Z`} fill={C.lamp} opacity={0.35 * glow} />
    <rect x={-200} y={-90} width={400} height={90} fill={C.woodDark} {...st} />
    <rect x={-180} y={-460} width={360} height={370} fill="#DDEFF0" opacity={0.6} {...st} />
    <g transform="translate(0 -275)">{children}</g>
    <path d="M-150,-440 L-90,-380 M-120,-440 L-60,-380" stroke={C.white} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
    {label ? (
      <g transform="translate(0 -45)">
        <rect x={-150} y={-24} width={300} height={48} rx={6} fill={C.yellow} {...st} strokeWidth={4} />
        <text x={0} y={12} textAnchor="middle" fontFamily={HAND} fontSize={32} fill={C.ink}>
          {label}
        </text>
      </g>
    ) : null}
  </g>
);

/** Garis gerak (speed lines) di belakang benda bergerak ke arah `ang` derajat. */
export const SpeedLines: React.FC<At & { ang?: number; len?: number; n?: number; o?: number }> = ({ ang = 0, len = 120, n = 4, o = 1, ...at }) => (
  <g transform={T(at)} opacity={o}>
    <g transform={`rotate(${ang})`}>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${-40 - i * 10},${(i - (n - 1) / 2) * 22} l${-len + i * 16},0`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      ))}
    </g>
  </g>
);
