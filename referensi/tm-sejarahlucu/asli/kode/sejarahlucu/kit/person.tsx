/**
 * Tokoh sejarah sederhana: kepala bulat besar, wajah minimal (dua titik mata, alis, mulut), badan trapesium,
 * lengan & kaki = goresan tebal bergaris tinta, tangan bulat. Identitas tokoh datang dari TOPI, kacamata,
 * kumis, warna baju, dan papan nama — bukan dari wajah yang mirip orang aslinya.
 *
 * Koordinat lokal: (0,0) = tanah di antara kaki, atas = y negatif. Tinggi ~300 satuan.
 *   bahu kiri/kanan (-40,-172)/(40,-172), pinggul (-20,-92)/(20,-92), pusat kepala (0,-238) r 54.
 *   Jangkauan lengan 100 dari bahu. Tangan default menggantung di (+-62,-82).
 * Pakai: <Person look={SOEKARNO} pose={{ hR: { x: 70, y: -150 }, expr: "happy" }} x={500} y={1300} s={1.4} />
 */
import React from "react";
import { C, LINE } from "./palette";
import { ik, P } from "./util";

export type Hat = "none" | "peci" | "navy" | "fedora" | "band" | "brim" | "plume" | "cap";
export type Expr = "neutral" | "happy" | "shock" | "worry" | "focus" | "smug" | "sleepy" | "grin";

export type Look = {
  skin: string;
  shirt: string;
  pants: string;
  shoe?: string;
  hat?: Hat;
  hatColor?: string;
  hair?: string; // warna rambut bila tanpa topi
  glasses?: boolean;
  mustache?: string; // warna kumis
  jacket?: string; // jas terbuka di atas baju
  tie?: string;
  ruff?: boolean; // kerah renda bulat (abad 17)
  badge?: string; // teks kecil di dada, mis. "PERS"
  greyHair?: boolean; // tua: rambut samping abu-abu
};

export type Pose = {
  hL?: P; // tangan kiri layar (lokal)
  hR?: P; // tangan kanan layar
  fL?: P;
  fR?: P;
  lean?: number; // derajat, badan miring di sekitar kaki
  look?: number; // -1 (lihat kiri) .. 1 (kanan)
  lookY?: number; // -1 atas .. 1 bawah
  expr?: Expr;
  talk?: number; // 0..1 mulut terbuka
  blink?: number; // 0..1 mata tertutup
  tilt?: number; // derajat, kepala miring
  bob?: number; // geser badan atas (napas/langkah), y lokal
  hide?: "legs"; // sembunyikan kaki (duduk di balik meja)
};

const SH_L: P = { x: -40, y: -172 };
const SH_R: P = { x: 40, y: -172 };
const HIP_L: P = { x: -20, y: -92 };
const HIP_R: P = { x: 20, y: -92 };
export const HEAD: P = { x: 0, y: -238 };
export const ARM = { upper: 50, lower: 50 };

/** Langkah jalan: fase (naik 1 per langkah penuh). Kembalikan kaki & ayunan tangan & bob. */
export const walk = (phase: number, stride = 26) => {
  const s = Math.sin(phase * Math.PI * 2);
  const c = Math.cos(phase * Math.PI * 2);
  return {
    fL: { x: -20 + s * stride, y: -Math.max(0, c) * 16 },
    fR: { x: 20 - s * stride, y: -Math.max(0, -c) * 16 },
    hL: { x: -60 - s * 18, y: -86 },
    hR: { x: 60 + s * 18, y: -86 },
    bob: -Math.abs(s) * 6,
  };
};

const Limb: React.FC<{ a: P; b: P; c: P; color: string; w: number }> = ({ a, b, c, color, w }) => {
  const d = `M${a.x},${a.y} L${b.x},${b.y} L${c.x},${c.y}`;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={C.ink} strokeWidth={w + LINE.body * 2} />
      <path d={d} stroke={color} strokeWidth={w} />
    </g>
  );
};

const HatShape: React.FC<{ hat: Hat; color?: string }> = ({ hat, color }) => {
  const s = { stroke: C.ink, strokeWidth: LINE.body, strokeLinejoin: "round" as const };
  switch (hat) {
    case "peci": {
      const col = color ?? "#3A3036";
      return (
        <g>
          <path d="M-47,-266 L-42,-306 Q0,-314 42,-306 L47,-266 Q0,-258 -47,-266 Z" fill={col} {...s} />
          <path d="M-38,-300 Q0,-306 38,-300" fill="none" stroke="#6A5A64" strokeWidth={3} />
        </g>
      );
    }
    case "navy": {
      const col = color ?? C.white;
      return (
        <g>
          <path d="M-58,-284 Q-60,-312 0,-316 Q60,-312 58,-284 Z" fill={col} {...s} />
          <rect x={-50} y={-286} width={100} height={18} rx={4} fill={C.dark} {...s} />
          <path d="M-46,-268 Q0,-252 46,-268" fill={C.dark} {...s} />
          <circle cx={0} cy={-298} r={8} fill={C.yellow} stroke={C.ink} strokeWidth={3} />
        </g>
      );
    }
    case "fedora": {
      const col = color ?? C.brown;
      return (
        <g>
          <ellipse cx={0} cy={-272} rx={76} ry={13} fill={col} {...s} />
          <path d="M-42,-272 L-38,-318 Q0,-304 38,-318 L42,-272 Z" fill={col} {...s} />
          <rect x={-42} y={-286} width={84} height={12} fill={C.dark} />
        </g>
      );
    }
    case "band":
      return (
        <g>
          <path d="M-54,-262 Q0,-276 54,-262 L54,-250 Q0,-264 -54,-250 Z" fill={C.red} {...s} />
          <path d="M-54,-250 Q0,-264 54,-250 L52,-238 Q0,-252 -52,-238 Z" fill={C.white} {...s} />
          <path d="M52,-254 L82,-268 L78,-246 Z" fill={C.red} {...s} />
          <path d="M52,-250 L80,-236 L70,-226 Z" fill={C.white} {...s} />
        </g>
      );
    case "brim": {
      const col = color ?? C.dark;
      return (
        <g>
          <ellipse cx={0} cy={-276} rx={88} ry={15} fill={col} {...s} />
          <path d="M-40,-276 L-34,-340 Q0,-348 34,-340 L40,-276 Z" fill={col} {...s} />
          <rect x={-39} y={-292} width={78} height={10} fill="#8C7B5A" />
        </g>
      );
    }
    case "plume": {
      const col = color ?? C.brown;
      return (
        <g>
          <ellipse cx={0} cy={-274} rx={86} ry={15} fill={col} {...s} />
          <path d="M-40,-274 L-36,-322 Q0,-332 36,-322 L40,-274 Z" fill={col} {...s} />
          <path d="M28,-318 Q90,-370 104,-300 Q76,-330 34,-300 Z" fill={C.white} {...s} />
        </g>
      );
    }
    case "cap": {
      const col = color ?? C.khaki;
      return (
        <g>
          <path d="M-54,-268 Q-56,-310 0,-312 Q56,-310 54,-268 Z" fill={col} {...s} />
          <path d="M-10,-268 Q40,-262 80,-266 Q60,-256 -10,-258 Z" fill={col} {...s} />
        </g>
      );
    }
    default:
      return null;
  }
};

/** Wajah minimal. lx/ly = geser wajah ke arah pandang. */
const Face: React.FC<{ look: Look; pose: Pose }> = ({ look, pose }) => {
  const lx = (pose.look ?? 0) * 16;
  const ly = (pose.lookY ?? 0) * 10;
  const e = pose.expr ?? "neutral";
  const blink = pose.blink ?? 0;
  const ey = -240 + ly;
  const exs = [-18 + lx, 18 + lx];
  const talk = pose.talk ?? 0;
  const my = -210 + ly;
  const ink = { stroke: C.ink, strokeWidth: 4.5, strokeLinecap: "round" as const, fill: "none" };
  const eyes = () => {
    if (blink > 0.6 || e === "sleepy") return exs.map((x, i) => <path key={i} d={`M${x - 8},${ey} Q${x},${ey + 5} ${x + 8},${ey}`} {...ink} />);
    if (e === "happy" || e === "grin") return exs.map((x, i) => <path key={i} d={`M${x - 8},${ey + 3} Q${x},${ey - 8} ${x + 8},${ey + 3}`} {...ink} />);
    if (e === "shock")
      return exs.map((x, i) => (
        <g key={i}>
          <circle cx={x} cy={ey} r={11} fill={C.white} stroke={C.ink} strokeWidth={4} />
          <circle cx={x + lx * 0.15} cy={ey} r={4.5} fill={C.ink} />
        </g>
      ));
    if (e === "smug") return exs.map((x, i) => <path key={i} d={`M${x - 8},${ey} L${x + 8},${ey}`} {...ink} strokeWidth={5.5} />);
    return exs.map((x, i) => <ellipse key={i} cx={x} cy={ey} rx={5.5} ry={6.5 * (1 - blink)} fill={C.ink} />);
  };
  const brows = () => {
    const tilt = e === "worry" ? -5 : e === "focus" ? 2.5 : e === "shock" ? -2 : e === "smug" ? 3 : 0;
    const up = e === "shock" ? -12 : e === "worry" ? -4 : 0;
    return exs.map((x, i) => {
      const s = i === 0 ? 1 : -1;
      return <path key={i} d={`M${x - 10},${ey - 18 + up - tilt * s} L${x + 10},${ey - 18 + up + tilt * s}`} {...ink} strokeWidth={4} />;
    });
  };
  const mouth = () => {
    const mx = lx * 1.1;
    if (e === "shock") return <ellipse cx={mx} cy={my + 2} rx={9} ry={11 + talk * 4} fill={C.ink} />;
    if (talk > 0.05) return <ellipse cx={mx} cy={my} rx={11} ry={3 + talk * 9} fill={C.ink} />;
    if (e === "happy") return <path d={`M${mx - 14},${my - 3} Q${mx},${my + 12} ${mx + 14},${my - 3}`} {...ink} />;
    if (e === "grin")
      return <path d={`M${mx - 16},${my - 4} Q${mx},${my + 16} ${mx + 16},${my - 4} Z`} fill={C.white} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />;
    if (e === "worry") return <path d={`M${mx - 12},${my + 2} Q${mx - 6},${my - 4} ${mx},${my + 2} Q${mx + 6},${my + 6} ${mx + 12},${my}`} {...ink} />;
    if (e === "smug") return <path d={`M${mx - 10},${my} Q${mx + 4},${my + 6} ${mx + 14},${my - 6}`} {...ink} />;
    if (e === "focus") return <path d={`M${mx - 8},${my} L${mx + 8},${my}`} {...ink} />;
    return <path d={`M${mx - 9},${my - 1} Q${mx},${my + 5} ${mx + 9},${my - 1}`} {...ink} />;
  };
  return (
    <g>
      {eyes()}
      {brows()}
      {look.glasses ? (
        <g fill="none" stroke={C.ink} strokeWidth={4}>
          <circle cx={exs[0]} cy={ey} r={15} />
          <circle cx={exs[1]} cy={ey} r={15} />
          <path d={`M${exs[0] + 15},${ey} L${exs[1] - 15},${ey}`} />
        </g>
      ) : null}
      {look.mustache ? <path d={`M${lx * 1.1 - 20},${my - 9} Q${lx * 1.1},${my - 20} ${lx * 1.1 + 20},${my - 9} Q${lx * 1.1},${my - 4} ${lx * 1.1 - 20},${my - 9} Z`} fill={look.mustache} stroke={C.ink} strokeWidth={3} /> : null}
      {mouth()}
    </g>
  );
};

export const Person: React.FC<{ look: Look; pose?: Pose; x?: number; y?: number; s?: number; flip?: boolean; arms?: "front" | "back" }> = ({
  look,
  pose = {},
  x = 0,
  y = 0,
  s = 1,
  flip = false,
}) => {
  const hL = pose.hL ?? { x: -62, y: -82 };
  const hR = pose.hR ?? { x: 62, y: -82 };
  const fL = pose.fL ?? { x: -24, y: 0 };
  const fR = pose.fR ?? { x: 24, y: 0 };
  const bob = pose.bob ?? 0;
  const shL = { x: SH_L.x, y: SH_L.y + bob };
  const shR = { x: SH_R.x, y: SH_R.y + bob };
  const aL = ik(shL, hL, ARM.upper, ARM.lower, hL.y < shL.y ? 1 : 1);
  const aR = ik(shR, hR, ARM.upper, ARM.lower, -1);
  const lL = ik(HIP_L, fL, 48, 48, -1);
  const lR = ik(HIP_R, fR, 48, 48, 1);
  const sleeve = look.jacket ?? look.shirt;
  const shoe = look.shoe ?? C.dark;
  const st = { stroke: C.ink, strokeWidth: LINE.body, strokeLinejoin: "round" as const };
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${pose.lean ?? 0})`}>
      {pose.hide === "legs" ? null : (
        <g>
          <Limb a={HIP_L} b={lL.e} c={lL.h} color={look.pants} w={24} />
          <Limb a={HIP_R} b={lR.e} c={lR.h} color={look.pants} w={24} />
          <ellipse cx={lL.h.x - 6} cy={lL.h.y + 2} rx={20} ry={10} fill={shoe} {...st} />
          <ellipse cx={lR.h.x + 6} cy={lR.h.y + 2} rx={20} ry={10} fill={shoe} {...st} />
        </g>
      )}
      <g transform={`translate(0 ${bob})`}>
        {/* pinggul + badan */}
        <rect x={-36} y={-112} width={72} height={30} rx={10} fill={look.pants} {...st} />
        <path d="M-46,-170 Q-48,-184 -32,-186 L32,-186 Q48,-184 46,-170 L38,-96 Q0,-88 -38,-96 Z" fill={look.shirt} {...st} />
        {look.tie ? <path d="M0,-180 L-8,-150 L0,-120 L8,-150 Z" fill={look.tie} stroke={C.ink} strokeWidth={3} /> : null}
        {look.jacket ? (
          <g>
            <path d="M-46,-170 Q-48,-184 -32,-186 L-8,-186 L-14,-94 L-38,-96 Z" fill={look.jacket} {...st} />
            <path d="M46,-170 Q48,-184 32,-186 L8,-186 L14,-94 L38,-96 Z" fill={look.jacket} {...st} />
          </g>
        ) : (
          <path d="M-16,-186 L0,-170 L16,-186" fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        )}
        {look.badge ? (
          <g transform="translate(20 -150) rotate(-6)">
            <rect x={-18} y={-11} width={36} height={22} rx={3} fill={C.white} stroke={C.ink} strokeWidth={3} />
            <text x={0} y={6} textAnchor="middle" fontSize={13} fontWeight={800} fill={C.ink} fontFamily="sans-serif">
              {look.badge}
            </text>
          </g>
        ) : null}
        {look.ruff ? <ellipse cx={0} cy={-188} rx={46} ry={14} fill={C.white} {...st} strokeDasharray="10 3" /> : null}
        {/* leher + kepala */}
        <rect x={-12} y={-198} width={24} height={20} fill={look.skin} stroke={C.ink} strokeWidth={4} />
        <g transform={`rotate(${pose.tilt ?? 0} 0 -200)`}>
          <circle cx={-54} cy={-234} r={11} fill={look.skin} {...st} />
          <circle cx={54} cy={-234} r={11} fill={look.skin} {...st} />
          <circle cx={HEAD.x} cy={HEAD.y} r={54} fill={look.skin} {...st} />
          {look.hat === "none" || !look.hat ? (
            look.hair ? <path d="M-54,-244 Q-56,-300 0,-296 Q56,-300 54,-244 Q40,-272 0,-270 Q-36,-272 -54,-244 Z" fill={look.hair} {...st} /> : null
          ) : null}
          {look.greyHair ? (
            <g fill={C.white} stroke={C.ink} strokeWidth={3}>
              <path d="M-56,-252 Q-66,-238 -56,-222 Q-48,-236 -52,-252 Z" />
              <path d="M56,-252 Q66,-238 56,-222 Q48,-236 52,-252 Z" />
            </g>
          ) : null}
          <Face look={look} pose={pose} />
          <HatShape hat={look.hat ?? "none"} color={look.hatColor} />
        </g>
        {/* lengan di depan badan, tangan bulat */}
        <Limb a={shL} b={aL.e} c={aL.h} color={sleeve} w={18} />
        <Limb a={shR} b={aR.e} c={aR.h} color={sleeve} w={18} />
        <circle cx={aL.h.x} cy={aL.h.y} r={13} fill={look.skin} {...st} strokeWidth={5} />
        <circle cx={aR.h.x} cy={aR.h.y} r={13} fill={look.skin} {...st} strokeWidth={5} />
      </g>
    </g>
  );
};

/** Ubah titik layar ke koordinat lokal tokoh (untuk menaruh tangan tepat di benda). Isi `lean` bila tokoh dimiringkan. */
export const toLocal = (p: P, at: P, s: number, flip = false, lean = 0): P => {
  const x = ((p.x - at.x) / s) * (flip ? -1 : 1);
  const y = (p.y - at.y) / s;
  const a = (-lean * Math.PI) / 180;
  return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) };
};
/** Ubah titik lokal tokoh ke layar. */
export const toScreen = (p: P, at: P, s: number, flip = false): P => ({ x: at.x + p.x * s * (flip ? -1 : 1), y: at.y + p.y * s });

/**
 * Orang mini untuk peta, kerumunan, pasukan: kepala bulat + badan kapsul + topi warna. ~40 satuan tinggi.
 * `step` = fase jalan (bob). Bisa ratusan di layar tanpa berat.
 */
export const Folk: React.FC<{ x: number; y: number; s?: number; body?: string; hat?: string; skin?: string; step?: number; flag?: string }> = ({
  x,
  y,
  s = 1,
  body = C.cream,
  hat,
  skin = C.skinWarm,
  step = 0,
  flag,
}) => {
  const b = -Math.abs(Math.sin(step * Math.PI)) * 4;
  return (
    <g transform={`translate(${x} ${y + b}) scale(${s})`}>
      <path d="M-8,0 L-6,-10 M8,0 L6,-10" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
      <rect x={-11} y={-28} width={22} height={22} rx={9} fill={body} stroke={C.ink} strokeWidth={3.5} />
      <circle cx={0} cy={-38} r={10} fill={skin} stroke={C.ink} strokeWidth={3.5} />
      {hat ? <path d="M-10,-42 Q0,-54 10,-42 Z" fill={hat} stroke={C.ink} strokeWidth={3} /> : null}
      {flag ? (
        <g>
          <path d="M10,-20 L10,-66" stroke={C.ink} strokeWidth={3} />
          <rect x={10} y={-66} width={22} height={8} fill={flag} stroke={C.ink} strokeWidth={2} />
          <rect x={10} y={-58} width={22} height={8} fill={C.white} stroke={C.ink} strokeWidth={2} />
        </g>
      ) : null}
    </g>
  );
};
