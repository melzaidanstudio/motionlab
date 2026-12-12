/**
 * CERITA UJI: "Jago Mogok Jadi Menu" (komedi warung, 11 detik, 330 frame). Dibuat hanya dari SKILL.md + kit.
 * Malam di depan warung. Papan nama bertuliskan "AYAM GORENG" dengan lukisan ayam jago.
 * 1 (0-48)    HOOK: jago lukisan berkokok keras, lampu warung menyala, papan bergetar. KUKURUYUUUK!
 * 2 (60-150)  Jago mendongak membaca papan di atas kepalanya: "AYAM... GORENG?!" (kaget, sayap ke pipi).
 * 3 (150-256) Ambil kuas dari kaleng cat di lukisan, keluar bingkai dan mengecat ulang: AYAM GORENG -> TAHU GORENG,
 *             baris bawah dicat ulang: "enak, murah, kenyang" -> "ayamnya cuti dulu".
 * 4 (250-330) Twist: tahu goreng lukisan muncul, panik "LAH, KOK AKU?!"; jago nyengir dan mengacungkan jempol.
 * Nama warung, tokoh, dan merek fiktif. Suara dibuat terpisah: CAPS + TALK siap disamakan dengan VO.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { Arm, Legs, type HandP } from "../kit/body";
import { CornerTag, SignCaption, type Cap } from "../kit/caption";
import { Brow, Eye, Highlight } from "../kit/face";
import { PaintedBoard } from "../kit/frame";
import { Letter, ScriptWipe, SwapLetter } from "../kit/lettering";
import { between, shake, talk } from "../kit/motion";
import { Defs, Grain, Sparkle } from "../kit/paint";
import { C, OUT } from "../kit/palette";
import { Brush, Bulb, PaintCan } from "../kit/props";
import { BandSky, Landscape } from "../kit/scenes";

export const UJI_FRAMES = 330;

/* ------------------------------------------------------------------ teks layar + jendela bicara */

const CAPS: Cap[] = [
  { a: 0, b: 50, t: "KUKURUYUUUK!", k: "sfx" },
  { a: 58, b: 92, t: "...EH, BENTAR." },
  { a: 92, b: 150, t: "AYAM... GORENG?!" },
  { a: 156, b: 204, t: "GANTI MENU, BOS!" },
  { a: 208, b: 250, t: "SRET! SRET!", k: "sfx" },
  { a: 258, b: 306, t: "LAH, KOK AKU?!", k: "alt", who: "TAHU" },
  { a: 308, b: 330, t: "HEHEHE." },
];
const TALK_JAGO: [number, number][] = [[60, 84], [94, 136], [158, 196], [308, 326]];
const TALK_TAHU: [number, number][] = [[260, 300]];

/* ------------------------------------------------------------------ tokoh baru: Jago (pola Tiger) */

type JagoPose = {
  crow: number; // 0..1 leher menjulur & paruh terbuka lebar
  open: number;
  smile: number;
  brow: number;
  eye: number;
  look: [number, number];
  blink: boolean;
  wink: boolean;
  L: HandP;
  R: HandP;
  brush: boolean; // kuas di tangan kanan
};

const HEAD = "M-150 0 Q-160 -170 0 -175 Q160 -170 150 0 Q140 150 0 160 Q-140 150 -150 0 Z";
const BODY = "M-160 170 Q-235 360 -120 500 Q0 545 120 500 Q235 360 160 170 Q0 125 -160 170 Z";

/** Paruh tampak depan: atas kuning, bawah oranye, terbuka sesuai open. (0,0) = pangkal paruh. */
const Beak: React.FC<{ open: number }> = ({ open }) => (
  <g>
    {open > 0.05 ? (
      <>
        <ellipse cx={0} cy={44} rx={40} ry={12 + 40 * open} fill={C.red2} stroke={C.ink} strokeWidth={7} />
        <path d={`M-42 ${50 + 30 * open} L42 ${50 + 30 * open} L0 ${96 + 50 * open} Z`} fill={C.orange} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      </>
    ) : null}
    <path d={`M-58 ${4 - 12 * open} Q0 ${-14 - 12 * open} 58 ${4 - 12 * open} L0 ${62 - 10 * open} Z`} fill={C.yellow} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
    <Highlight d={`M-34 ${2 - 12 * open} Q-10 ${-6 - 12 * open} 14 ${-2 - 12 * open}`} w={7} color="#FFF3B0" />
  </g>
);

const Jago: React.FC<{ f: number; p: JagoPose; id: string }> = ({ f, p, id }) => {
  const sway = Math.sin(f / 9) * 6;
  const neck = -70 * p.crow;
  return (
    <g filter="url(#brush)">
      {/* ekor: tiga bulu lancip berbentuk daun, mengipas di belakang punggung kanan */}
      {[C.green, C.blue, C.red].map((c, i) => (
        <path key={c} transform={`translate(110 400) rotate(${30 + i * 22 + sway * 0.6})`} d="M0 0 Q70 -170 0 -330 Q-70 -170 0 0 Z" fill={c} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      ))}
      <Legs mode="stand" hips={[-60, 60, 470]} len={190} color={C.orange} palm={C.yellow} w={28} ow={44} />
      {/* badan krem, bayangan rata kanan */}
      <path d={BODY} fill={C.cream} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <clipPath id={`jb${id}`}><path d={BODY} /></clipPath>
      <g clipPath={`url(#jb${id})`}>
        <path d="M90 120 Q260 330 110 560 L300 560 L300 120 Z" fill="#E6D3AE" />
      </g>
      <path d={BODY} fill="none" stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      {/* sisik bulu dada: garis bergelombang, bukan lengkung tunggal (jangan sampai terbaca sebagai wajah) */}
      {[290, 360, 430].map((y, i) => (
        <path key={y} d={`M${-100 + i * 10} ${y} Q${-75 + i * 10} ${y + 22} ${-50 + i * 10} ${y} Q${-25 + i * 10} ${y + 22} 0 ${y} Q${25 - i * 10} ${y + 22} ${50 - i * 10} ${y} Q${75 - i * 10} ${y + 22} ${100 - i * 10} ${y}`} fill="none" stroke="#C9B48C" strokeWidth={7} strokeLinecap="round" />
      ))}
      {/* kepala: jengger di belakang, lalu kepala, gelambir, wajah */}
      <g transform={`translate(0 ${neck}) rotate(${-8 * p.crow})`}>
        <path d="M-90 -150 Q-110 -260 -40 -230 Q-20 -300 30 -250 Q70 -300 100 -225 Q160 -230 110 -140 Z" fill={C.red} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
        <path d={HEAD} fill={C.cream} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
        <clipPath id={`jh${id}`}><path d={HEAD} /></clipPath>
        <g clipPath={`url(#jh${id})`}>
          <path d="M70 -200 Q200 -40 90 200 L220 200 L220 -200 Z" fill="#E6D3AE" />
        </g>
        <path d={HEAD} fill="none" stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
        <Highlight d="M-110 -80 Q-90 -140 -30 -150" w={12} color="#FFFFFF" />
        <path d={`M-30 ${100 + 40 * p.open} Q-50 ${170 + 40 * p.open} -10 ${175 + 40 * p.open} Q0 ${150 + 40 * p.open} 0 ${110 + 40 * p.open} Q10 ${150 + 40 * p.open} 20 ${170 + 40 * p.open} Q50 ${160 + 40 * p.open} 30 ${100 + 40 * p.open} Z`} fill={C.red} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        {[-1, 1].map((s) => (
          <Eye key={s} x={s * 62} y={-40} s={0.85 * p.eye} look={p.look} closed={p.blink || (s === 1 && p.wink)} />
        ))}
        {[-1, 1].map((s) => <Brow key={`b${s}`} side={s} brow={p.brow} y={-102} inner={28} outer={100} w={15} />)}
        <g transform="translate(0 20)">
          <Beak open={Math.max(p.open, p.crow)} />
        </g>
        {p.smile > 0.3 && p.open < 0.05 && p.crow < 0.05 ? (
          <>
            <path d="M-80 46 Q-70 60 -56 56" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
            <path d="M80 46 Q70 60 56 56" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          </>
        ) : null}
        <circle cx={-96} cy={34} r={20} fill={C.pink} opacity={0.8} />
        <circle cx={96} cy={34} r={20} fill={C.pink} opacity={0.8} />
      </g>
      {/* kuas di tangan kanan: digambar dulu, lalu sayap menutup gagangnya */}
      {p.brush ? (
        <g transform={`translate(${p.R.x} ${p.R.y}) rotate(${p.R.r ?? 0})`}>
          <Brush paint={C.yellow} />
        </g>
      ) : null}
      <Arm side={-1} h={p.L} color={C.cream} palm={C.yellow} shoulderX={140} shoulderY={230} w={44} ow={62} />
      <Arm side={1} h={{ ...p.R, r: p.brush ? 0 : p.R.r }} color={C.cream} palm={C.yellow} shoulderX={140} shoulderY={230} w={44} ow={62} />
    </g>
  );
};

/* ------------------------------------------------------------------ tokoh kedua: Tahu goreng (kecil) */

const Tahu: React.FC<{ f: number; open: number; id: string }> = ({ f, open, id }) => {
  const box = "M-110 -90 Q-118 -112 -90 -112 L90 -112 Q118 -112 110 -90 L114 96 Q118 118 90 116 L-90 116 Q-118 118 -114 96 Z";
  const sweat = ((f * 3) % 60) / 60;
  return (
    <g filter="url(#brush)">
      <Arm side={-1} h={{ x: -170, y: -40 + 8 * Math.sin(f * 0.6), k: "open" }} color={C.orangeHi} palm={C.cream} shoulderX={100} shoulderY={20} w={26} ow={40} hs={0.55} bend={30} />
      <path d={box} fill={C.orangeHi} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <clipPath id={`tb${id}`}><path d={box} /></clipPath>
      <g clipPath={`url(#tb${id})`}>
        <path d="M50 -130 Q150 0 60 140 L150 140 L150 -130 Z" fill={C.orange} />
      </g>
      <path d={box} fill="none" stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      {[[-70, 70], [40, -80], [70, 60], [-60, -70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={C.orangeDk} />)}
      <Eye x={-42} y={-24} s={0.6} look={[0, -10]} />
      <Eye x={42} y={-24} s={0.6} look={[0, -10]} />
      <Brow side={-1} brow={-0.9} y={-70} inner={18} outer={68} w={11} />
      <Brow side={1} brow={-0.9} y={-70} inner={18} outer={68} w={11} />
      <ellipse cx={0} cy={50} rx={26} ry={8 + 22 * open} fill={C.red2} stroke={C.ink} strokeWidth={6} />
      {/* keringat panik */}
      <path transform={`translate(${108} ${-100 + sweat * 50})`} d="M0 -26 Q18 0 0 12 Q-18 0 0 -26 Z" fill="#9FD8FF" stroke={C.ink} strokeWidth={5} opacity={1 - sweat} />
      <Arm side={1} h={{ x: 120, y: -175, k: "point", r: -80 }} color={C.orangeHi} palm={C.cream} shoulderX={100} shoulderY={20} w={26} ow={40} hs={0.55} bend={30} />
    </g>
  );
};

/* ------------------------------------------------------------------ pose jago per frame */

// Jago: kepala di layar (540, 1050), skala 0.72. Titik lokal = (layar - pusat) / 0.72.
const JX = 540;
const JY = 1050;
const JS = 0.72;
const CAN: [number, number] = [850, 1450]; // dasar kaleng cat (layar)
const CAN_GRIP: [number, number] = [(CAN[0] - JX) / JS, (CAN[1] - 150 - JY) / JS];

function jagoPose(f: number): JagoPose {
  const open = talk(f, TALK_JAGO);
  const base: JagoPose = {
    crow: 0, open, smile: 0, brow: 0, eye: 1, look: [0, 0], blink: f % 89 > 85, wink: false,
    L: { x: -190, y: 330, k: "fist" }, R: { x: 190, y: 330, k: "fist" }, brush: false,
  };
  if (f < 48) {
    // HOOK: berkokok, sayap terbentang mengepak
    const c = ramp(f, 0, 4) * (1 - ramp(f, 40, 48));
    const flap = Math.sin(f * 0.9) * 40;
    return { ...base, crow: c, open: 0, blink: true, brow: -0.3, L: { x: -330, y: -40 + flap, k: "open" }, R: { x: 330, y: -40 - flap, k: "open" } };
  }
  if (f < 92) {
    // puas, lalu "eh, bentar": mendongak, menunjuk ke papan di atas
    const up = ramp(f, 58, 68);
    return { ...base, smile: f < 58 ? 0.8 : 0, look: [0, -14 * up], eye: 1 + 0.1 * up, brow: 0.2, R: up > 0.5 ? { x: 270, y: -130, k: "point", r: -70 } : base.R };
  }
  if (f < 150) {
    // kaget membaca: sayap menutup pipi
    return { ...base, eye: 1.25, brow: -0.7, look: [0, -12], L: { x: -175, y: 40, k: "open" }, R: { x: 175, y: 40, k: "open" } };
  }
  if (f < 200) {
    // ambil kuas dari kaleng di lukisan, lalu angkat ke papan
    const reach = ramp(f, 150, 166);
    const lift = ramp(f, 172, 196, Easing.inOut(Easing.cubic));
    const rx = interpolate(lift, [0, 1], [interpolate(reach, [0, 1], [190, CAN_GRIP[0]]), 330]);
    const ry = interpolate(lift, [0, 1], [interpolate(reach, [0, 1], [330, CAN_GRIP[1]]), -400]);
    return { ...base, brow: 1, look: lift > 0.3 ? [8, -12] : [10, 10], L: { x: -200, y: 300, k: "fist" }, R: { x: rx, y: ry, k: "fist" }, brush: f >= 166 };
  }
  if (f < 238) {
    // mengecat ulang slogan: kuas menyapu bolak-balik
    return { ...base, brow: 0.8, eye: 1.05, look: [10, -14], L: { x: -200, y: 300, k: "fist" }, R: { x: 320 + 70 * Math.sin((f - 200) * 0.35), y: -400 + 14 * Math.sin((f - 200) * 0.7), k: "fist" }, brush: true };
  }
  if (f < 258) {
    // bangga: mata terpejam senyum, kuas turun
    const down = ramp(f, 238, 250);
    return { ...base, smile: 1, blink: true, brow: -0.2, L: { x: -200, y: 300, k: "fist" }, R: { x: interpolate(down, [0, 1], [320, 250]), y: interpolate(down, [0, 1], [-400, 260]), k: "fist" }, brush: true };
  }
  if (f < 308) {
    // tahu muncul: jago melirik canggung
    return { ...base, smile: 0.6, brow: -0.6, eye: 1.1, look: [-12, 10], L: { x: -200, y: 300, k: "fist" }, R: { x: 250, y: 260, k: "fist" }, brush: true };
  }
  // jempol + kedip
  const th = ramp(f, 308, 316, Easing.out(Easing.back(1.8)));
  return { ...base, smile: open > 0 ? 0 : 1, brow: 0.2, wink: true, blink: false, look: [0, 0], L: { x: -260, y: interpolate(th, [0, 1], [300, 40]), k: "thumb" }, R: { x: 250, y: 260, k: "fist" }, brush: true };
}

/* ------------------------------------------------------------------ latar warung */

const Awning: React.FC<{ f: number }> = ({ f }) => (
  <g filter="url(#brush)">
    <rect x={-40} y={380} width={1160} height={100} fill={C.cream} stroke={C.ink} strokeWidth={OUT} />
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={-40 + i * 120} y={380} width={60} height={100} fill={C.red} />)}
    <path d={`M-40 480 ${Array.from({ length: 10 }).map((_, i) => `Q${-10 + i * 120} ${530 + 4 * Math.sin(f / 10 + i)} ${20 + i * 120} 480 Q${50 + i * 120} ${530 + 4 * Math.sin(f / 10 + i + 1)} ${80 + i * 120} 480`).join(" ")} L1120 480`} fill={C.red} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
    <rect x={-40} y={372} width={1160} height={20} fill={C.ink} />
    <Grain x={-40} y={380} w={1160} h={160} opacity={0.4} />
  </g>
);

const Counter: React.FC = () => (
  <g>
    <rect x={-40} y={1620} width={1160} height={340} fill={C.green} stroke={C.ink} strokeWidth={OUT} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={-40 + i * 170} x2={-40 + i * 170} y1={1640} y2={1960} stroke={C.green2} strokeWidth={8} />)}
    <rect x={-40} y={1610} width={1160} height={40} rx={8} fill={C.wood} stroke={C.ink} strokeWidth={OUT} />
    <Letter t="BUKA SAMPAI HABIS" x={540} y={1790} size={78} fill={C.cream} outline={C.ink} shadow={C.red2} />
    {/* toples kerupuk */}
    {[180, 900].map((x) => (
      <g key={x} transform={`translate(${x} 1610)`} filter="url(#brush)">
        <rect x={-80} y={-170} width={160} height={170} rx={20} fill="#BFE3F2" stroke={C.ink} strokeWidth={OUT} opacity={0.95} />
        {[[-40, -50], [20, -40], [-10, -100], [40, -110], [-45, -130]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={28} fill={C.cream} stroke={C.ink} strokeWidth={4} />)}
        <rect x={-90} y={-196} width={180} height={34} rx={10} fill={C.red} stroke={C.ink} strokeWidth={7} />
        <path d="M-56 -150 L-56 -40" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
      </g>
    ))}
    <Grain x={-40} y={1610} w={1160} h={350} opacity={0.45} />
  </g>
);

/* ------------------------------------------------------------------ main */

export const UjiPapanWarung: React.FC = () => {
  const f = useCurrentFrame();
  const jp = jagoPose(f);
  const glow = f < 10 ? (Math.floor(f / 2) % 2 ? 1 : 0.2) : 1;

  // kamera: dorong pelan + getar saat kokok dan saat tahu muncul
  const s = interpolate(f, [0, 330], [1, 1.07]) * (f < 8 ? 1.05 - 0.05 * ramp(f, 0, 8) : 1);
  const [shx, shy] = shake(f, (f < 16 ? 10 * (1 - ramp(f, 2, 16)) : 0) + (between(f, 250, 262) ? 7 : 0));
  const cy = interpolate(f, [0, 330], [1000, 1040]);

  const tahuUp = ramp(f, 248, 262, Easing.out(Easing.back(1.8)));
  const board = { x: 60, y: 560, w: 960, h: 1060 };

  return (
    <AbsoluteFill style={{ background: "#1B1A3A" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Defs />
        <g transform={`translate(${540 + shx} ${960 + shy}) scale(${s}) translate(-540 ${-cy})`}>
          <BandSky x={-200} y={-200} w={1480} h={620} colors={["#141433", "#1B1A3A", "#232250", "#2B2A63"]} />
          {[[120, 120], [300, 60], [760, 90], [960, 170], [640, 200]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={0.25 + 0.05 * Math.sin(f / 6 + i)} fill={C.cream} />)}
          <PaintedBoard
            id="uji"
            f={f}
            box={board}
            panel={(a) => (
              <g>
                <Landscape f={f} id="uji" x={a.x} y={a.y} w={a.w} h={a.h} />
                {/* kaleng cat yang dilukis di sawah; kuasnya berdiri di dalam sampai diambil */}
                <g transform={`translate(${CAN[0]} ${CAN[1]})`} filter="url(#brush)">
                  {!jp.brush && f < 166 ? <g transform="translate(-6 -150) rotate(8)"><Brush paint={C.yellow} /></g> : null}
                  <PaintCan paint={C.yellow} />
                </g>
              </g>
            )}
            inner={
              <g>
                <clipPath id="ujiClip"><rect x={-600} y={0} width={2400} height={1490} /></clipPath>
                <g clipPath="url(#ujiClip)">
                  <g transform={`translate(${250} ${1560 - 230 * tahuUp}) rotate(${-6 * Math.sin(f * 0.5) * (f > 262 ? 1 : 0)}) scale(0.8)`}>
                    {f >= 248 ? <Tahu f={f} open={talk(f, TALK_TAHU)} id="t" /> : null}
                  </g>
                  <g transform={`translate(${JX} ${JY + Math.sin(f / 9) * 4}) rotate(${Math.sin(f / 23) * 2}) scale(${JS})`}>
                    <Jago f={f} p={jp} id="j" />
                  </g>
                </g>
                {f < 14 ? <Sparkle x={540} y={760} s={0.8 + ramp(f, 2, 12)} /> : null}
                {between(f, 212, 236) ? <Sparkle x={760 + 60 * Math.sin(f)} y={660} s={0.5 + 0.2 * Math.sin(f * 1.3)} /> : null}
              </g>
            }
            top={<SwapLetter from="AYAM GORENG" to="TAHU GORENG" t0={200} f={f} x={540} y={705} size={112} fill={C.yellow} outline={C.red2} wob={Math.sin(f / 7) * 2} />}
            bottom={<ScriptWipe from="enak, murah, kenyang" to="ayamnya cuti dulu" t0={236} t1={258} f={f} id="uji" y={1585} size={56} sizeTo={56} x0={120} x1={960} />}
          />
          <Awning f={f} />
          <g transform="translate(540 486)"><Bulb glow={glow} len={10} /></g>
          <Counter />
        </g>
      </svg>
      <SignCaption f={f} caps={CAPS} />
      <CornerTag text="TypeMotion" />
    </AbsoluteFill>
  );
};
