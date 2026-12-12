import React from "react";
import { K } from "./palette";
import { Cfg, Look, neckOf, Pose, SKIN } from "./rig";

/**
 * TOKOH SIAP PAKAI + POLA UNTUK TOKOH BARU.
 *
 * Ciri tokoh 50an: kepala lonjong miring, hidung panjang segitiga, mata titik, alis tebal yang berakting,
 * badan trapesium (bahu lebar, pinggang sempit), kaki dan lengan sangat panjang, tanpa garis tepi.
 * Sisi badan yang jauh dari cahaya (kiri) = satu bidang Dk.
 *
 * Tokoh baru (salin pola):
 *   const BU_GURU: Cfg = { ...VENDOR, torso: 400, look: { ...VENDOR.look, Torso: BajuKurung, Head: longHead({ hair: "sanggul", hat: "none", lips: true }) } };
 * Ganti warna lewat look.sleeve / pants / shoe, bentuk badan lewat komponen Torso, kepala lewat longHead()/RoundHead.
 */

// ---------------- ekspresi ----------------
/**
 * Ekspresi kepala lonjong: proud | happy | look | take | angry | soft | sly | dazed | search | pant | (lain = mata titik).
 * take = "double take" kartun: mata melotot bulat + rahang jatuh. Pakai untuk kaget besar.
 * Ekspresi kepala bulat (anak): gasp | laugh | (lain = senyum).
 */
export type Expr = "proud" | "happy" | "look" | "take" | "angry" | "search" | "pant" | "gasp" | "laugh" | "soft" | "sly" | "dazed";

const LongFace: React.FC<{ e: string; talk: number; skin: string }> = ({ e, talk, skin }) => {
  const ink = K.navy;
  switch (e) {
    case "proud":
      return (
        <g>
          <path d="M 14 -140 Q 25 -150 36 -140" stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M 12 -162 Q 26 -172 40 -162" stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M 32 -84 Q 46 -72 58 -88" stroke={K.mouth} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    case "happy":
      return (
        <g>
          <ellipse cx={27} cy={-141} rx={5} ry={7} fill={ink} />
          <path d="M 12 -162 Q 26 -170 40 -162" stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={`M 32 -88 Q 46 ${-70 + talk * 8} 60 -88 Z`} fill={K.mouth} />
        </g>
      );
    case "look":
      return (
        <g>
          <ellipse cx={31} cy={-141} rx={5} ry={7} fill={ink} />
          <path d="M 14 -158 L 40 -160" stroke={ink} strokeWidth={6} strokeLinecap="round" />
          <path d="M 38 -82 L 54 -82" stroke={K.mouth} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case "take":
      return (
        <g>
          <ellipse cx={42} cy={-62} rx={24} ry={46} fill={skin} />
          <ellipse cx={48} cy={-58} rx={13} ry={34} fill={K.mouth} />
          <circle cx={34} cy={-144} r={27} fill={K.creamLt} />
          <circle cx={34} cy={-144} r={27} fill="none" stroke={ink} strokeWidth={3} />
          <circle cx={44} cy={-144} r={8} fill={ink} />
          <path d="M 10 -190 Q 30 -206 54 -192" stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      );
    case "angry":
      return (
        <g>
          <ellipse cx={30} cy={-140} rx={5} ry={6} fill={ink} />
          <path d="M 12 -166 L 42 -150" stroke={ink} strokeWidth={7} strokeLinecap="round" />
          <ellipse cx={48} cy={-80} rx={11} ry={13 + talk * 4} fill={K.mouth} />
        </g>
      );
    case "soft":
      return (
        <g>
          <path d="M 16 -138 Q 27 -148 38 -138" stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M 12 -158 Q 22 -168 42 -170" stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={`M 34 -86 Q 46 ${-78 + talk * 6} 58 -88`} stroke={K.mouth} strokeWidth={5} fill="none" strokeLinecap="round" />
          <ellipse cx={8} cy={-112} rx={10} ry={6} fill={K.rust} opacity={0.45} />
        </g>
      );
    case "sly":
      return (
        <g>
          <path d="M 16 -142 L 40 -140" stroke={ink} strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={30} cy={-136} rx={5} ry={4} fill={ink} />
          <path d="M 12 -150 L 42 -160" stroke={ink} strokeWidth={6} strokeLinecap="round" />
          <path d="M 30 -90 Q 48 -76 62 -94" stroke={K.mouth} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    case "dazed":
      return (
        <g>
          <path d="M 18 -150 L 36 -134 M 36 -150 L 18 -134" stroke={ink} strokeWidth={5} strokeLinecap="round" />
          <path d="M 34 -84 Q 42 -92 48 -84 Q 54 -76 60 -84" stroke={K.mouth} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    case "pant":
      // ngos-ngosan: kelopak turun, alis turun ke luar, mulut terbuka besar naik-turun (isi talk terus)
      return (
        <g>
          <ellipse cx={28} cy={-139} rx={6} ry={7} fill={ink} />
          <path d="M 16 -146 L 42 -144" stroke={skin} strokeWidth={9} strokeLinecap="round" />
          <path d="M 14 -150 L 42 -146" stroke={ink} strokeWidth={4} strokeLinecap="round" />
          <path d="M 10 -160 Q 26 -166 42 -170" stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" />
          <ellipse cx={46} cy={-78} rx={12} ry={10 + talk * 10} fill={K.mouth} />
        </g>
      );
    case "search":
      return (
        <g>
          <path d="M 16 -140 L 40 -137" stroke={ink} strokeWidth={6} strokeLinecap="round" />
          <path d="M 12 -160 L 42 -152" stroke={ink} strokeWidth={6} strokeLinecap="round" />
          <path d="M 40 -82 Q 47 -88 54 -82" stroke={K.mouth} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return <ellipse cx={28} cy={-141} rx={5} ry={7} fill={ink} />;
  }
};

/** Peci navy. Bingkai kepala. lift/rot dari Pose.hat/hatRot; rider = sesuatu yang duduk di atasnya. */
export const Peci: React.FC<{ lift: number; rot: number; rider?: React.ReactNode }> = ({ lift, rot, rider }) => (
  <g transform={`translate(0 ${-lift}) rotate(${rot} 6 -196)`}>
    <path d="M -34 -166 L -29 -214 Q 6 -221 41 -214 L 46 -166 Q 6 -158 -34 -166 Z" fill={K.navy} />
    <path d="M -31 -204 Q 6 -211 43 -204 L 43 -198 Q 6 -205 -31 -198 Z" fill={K.navy3} />
    {rider && <g transform="translate(6 -216)">{rider}</g>}
  </g>
);

/** Topi fedora (pegawai kantor 50an). Bingkai kepala. */
export const Fedora: React.FC<{ lift: number; rot: number; col?: string; band?: string }> = ({ lift, rot, col = K.navy2, band = K.rust }) => (
  <g transform={`translate(0 ${-lift}) rotate(${rot} 6 -196)`}>
    <path d="M -62 -166 Q 6 -184 78 -166 L 78 -158 Q 6 -172 -62 -158 Z" fill={col} />
    <path d="M -30 -168 L -24 -222 Q 4 -236 40 -222 L 46 -168 Z" fill={col} />
    <path d="M 0 -232 Q 6 -218 12 -232" stroke={K.navy} strokeWidth={6} fill="none" />
    <rect x={-30} y={-186} width={76} height={14} fill={band} />
    <path d="M 20 -222 L 46 -168 L 30 -168 Z" fill={K.navy} opacity={0.35} />
  </g>
);

/** Separuh semangka sebagai helm (lelucon jatuh ke lapak buah). Bingkai kepala. */
export const MelonHelmet: React.FC = () => (
  <g>
    <path d="M -44 -150 Q -44 -236 8 -238 Q 60 -236 60 -150 Z" fill={K.tealDk} />
    <path d="M -30 -200 Q -12 -228 8 -230 M 0 -232 Q 20 -226 40 -206" stroke={K.tealLt} strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M -50 -150 L 66 -150 L 66 -138 L -50 -138 Z" fill={K.creamLt} />
    <path d="M -48 -138 L 64 -138 Q 60 -120 8 -118 Q -44 -120 -48 -138 Z" fill={K.melonRed} />
    {[-24, 0, 24, 46].map((x) => (
      <ellipse key={x} cx={x} cy={-128} rx={3} ry={5} fill={K.navy} />
    ))}
  </g>
);

export type LongHeadOpts = {
  /** cambang = pendek di pelipis; klimis = rambut tersisir licin ke belakang; sanggul = rambut + konde di belakang */
  hair?: "cambang" | "klimis" | "sanggul";
  hairCol?: string;
  mustache?: boolean;
  /** topi bawaan; Pose.hatNode menimpanya */
  hat?: "peci" | "fedora" | "none";
  glasses?: boolean;
  /** pipi merah + bibir (tokoh perempuan) */
  lips?: boolean;
};

/**
 * Pabrik kepala lonjong (dewasa). Kepala menghadap kanan; Pose.flip membaliknya.
 * Semua kepala dewasa memakai kerangka yang sama, jadi semua ekspresi LongFace langsung berlaku.
 */
export const longHead = (o: LongHeadOpts = {}): React.FC<{ c: Cfg; p: Pose }> => {
  const hair = o.hair ?? "cambang";
  const hc = o.hairCol ?? K.navy;
  const Head: React.FC<{ c: Cfg; p: Pose }> = ({ c, p }) => {
    const s = c.look.skin;
    return (
      <g>
        <rect x={-13} y={-74} width={28} height={84} fill={s.near} />
        <rect x={-13} y={-74} width={11} height={84} fill={s.dk} />
        <g transform="rotate(-6 6 -125)">
          {hair === "sanggul" && (
            <g>
              <ellipse cx={-40} cy={-150} rx={30} ry={28} fill={hc} />
              <ellipse cx={-50} cy={-156} rx={10} ry={8} fill={K.navy3} />
            </g>
          )}
          <ellipse cx={6} cy={-124} rx={37} ry={60} fill={s.near} />
          <path d="M -6 -183 Q -38 -150 -31 -110 Q -27 -80 -4 -66 Q -18 -112 -6 -183 Z" fill={s.dk} />
          <ellipse cx={-8} cy={-120} rx={8} ry={13} fill={s.dk} />
          {hair === "cambang" && <path d="M -30 -160 L -10 -166 L -14 -128 L -28 -130 Z" fill={hc} />}
          {(hair === "klimis" || hair === "sanggul") && (
            <path d="M -34 -128 Q -40 -190 8 -186 Q 44 -184 42 -162 Q 10 -170 -6 -150 L -14 -126 Z" fill={hc} />
          )}
          {/* hidung panjang */}
          <path d="M 36 -142 Q 66 -120 78 -104 Q 60 -98 40 -104 Z" fill={s.near} />
          <path d="M 52 -112 Q 66 -108 78 -104 Q 60 -98 42 -104 Z" fill={s.dk} />
          {o.mustache && p.face !== "take" && <path d="M 38 -101 Q 58 -98 70 -86 Q 52 -88 34 -92 Z" fill={hc} />}
          {o.lips && <ellipse cx={8} cy={-112} rx={10} ry={6} fill={K.rust} opacity={0.4} />}
          <LongFace e={p.face} talk={p.talk} skin={s.near} />
          {o.glasses && p.face !== "take" && (
            <g fill="none" stroke={K.navy} strokeWidth={5}>
              <circle cx={30} cy={-141} r={17} />
              <path d="M 13 -144 L -18 -150" />
            </g>
          )}
        </g>
        {p.hatNode}
        {!p.hatNode && o.hat !== "none" && (o.hat === "fedora" ? <Fedora lift={p.hat} rot={p.hatRot} /> : <Peci lift={p.hat} rot={p.hatRot} rider={p.rider} />)}
      </g>
    );
  };
  return Head;
};

const KidFace: React.FC<{ e: string; talk: number }> = ({ e, talk }) => {
  const ink = K.navy;
  if (e === "gasp")
    return (
      <g>
        <circle cx={36} cy={-88} r={13} fill={K.creamLt} />
        <circle cx={40} cy={-88} r={5} fill={ink} />
        <ellipse cx={44} cy={-48} rx={8} ry={11} fill={K.mouth} />
      </g>
    );
  if (e === "laugh")
    return (
      <g>
        <path d="M 26 -88 Q 36 -98 46 -88" stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={`M 30 -58 Q 44 ${-34 + talk * 6} 58 -60 Z`} fill={K.mouth} />
      </g>
    );
  return (
    <g>
      <ellipse cx={36} cy={-88} rx={5} ry={7} fill={ink} />
      <path d={`M 32 -58 Q 44 ${-44 + talk * 6} 56 -60 Z`} fill={K.mouth} />
    </g>
  );
};

/** Kepala bulat anak (poni navy). */
export const RoundHead: React.FC<{ c: Cfg; p: Pose }> = ({ c, p }) => {
  const s = c.look.skin;
  return (
    <g>
      <rect x={-10} y={-36} width={22} height={44} fill={s.near} />
      <ellipse cx={8} cy={-78} rx={44} ry={50} fill={s.near} />
      <path d="M -10 -126 Q -42 -110 -36 -70 Q -30 -42 -6 -32 Q -22 -80 -10 -126 Z" fill={s.dk} />
      <path d="M 48 -84 Q 64 -74 52 -66 Z" fill={s.dk} />
      <ellipse cx={-6} cy={-76} rx={8} ry={12} fill={s.dk} />
      <path d="M -40 -64 Q -50 -132 8 -134 Q 58 -134 56 -98 L 22 -102 L 12 -96 L 0 -104 Q -22 -96 -24 -58 Z" fill={K.navy} />
      <KidFace e={p.face} talk={p.talk} />
    </g>
  );
};

// ---------------- badan ----------------
/** Kemeja panjang navy + celemek kulit + handuk di bahu + syal teal (pedagang). */
export const VendorTorso: React.FC<{ c: Cfg }> = ({ c }) => {
  const T = c.torso;
  const { sw, ww } = c;
  return (
    <g>
      <path d={`M ${-ww} 24 L ${-sw} ${-T + 34} Q ${-sw} ${-T} ${-sw + 30} ${-T} L ${sw - 26} ${-T} Q ${sw} ${-T} ${sw} ${-T + 34} L ${ww + 6} 24 Z`} fill={K.coat} />
      <path d={`M ${-ww} 24 L ${-sw} ${-T + 34} Q ${-sw} ${-T} ${-sw + 30} ${-T} L ${-sw + 34} ${-T} Q ${-sw + 18} ${-T + 140} ${-ww + 26} 24 Z`} fill={K.coatDk} />
      <path d={`M ${sw - 22} ${-T + 60} Q ${sw - 30} ${-T + 200} ${ww - 6} -40`} stroke={K.coatLt} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M 4 ${-T + 40} L 8 -30`} stroke={K.coatLt} strokeWidth={3} fill="none" />
      <path d={`M ${ww - 30} ${-T * 0.5} L ${ww + 12} ${-T * 0.5} L ${ww + 40} 330 L ${ww - 42} 330 Z`} fill={K.leather} />
      <path d={`M ${ww + 12} ${-T * 0.5} L ${ww + 40} 330 L ${ww + 18} 330 L ${ww - 4} ${-T * 0.5} Z`} fill={K.leatherDk} />
      <path d={`M ${ww - 40} 306 L ${ww + 38} 306 L ${ww + 40} 318 L ${ww - 42} 318 Z`} fill={K.creamLt} />
      <path d={`M ${ww - 24} ${-T * 0.5} L ${sw - 30} ${-T + 4}`} stroke={K.leather} strokeWidth={6} />
      <rect x={-ww - 2} y={-18} width={ww * 2 + 10} height={20} fill={K.coatDk} />
      <rect x={ww - 8} y={-20} width={16} height={24} fill={K.ochre} />
      <path d={`M ${-sw + 6} ${-T - 4} L ${-sw + 46} ${-T - 4} L ${-sw + 38} ${-T + 150} L ${-sw - 6} ${-T + 140} Z`} fill={K.creamLt} />
      <path d={`M ${-sw} ${-T + 110} L ${-sw + 40} ${-T + 116} L ${-sw + 39} ${-T + 128} L ${-sw - 2} ${-T + 122} Z`} fill={K.rust} />
      <path d={`M ${sw - 50} ${-T - 8} L ${sw + 8} ${-T - 8} L ${sw - 10} ${-T + 70} L ${sw - 24} ${-T + 30} Z`} fill={K.teal} />
      <path d={`M ${sw - 12} ${-T - 8} L ${sw + 8} ${-T - 8} L ${sw - 10} ${-T + 70} Z`} fill={K.tealDk} />
    </g>
  );
};

/** Kaus krem bergaris teal + celana pendek karat (anak). */
export const KidTorso: React.FC<{ c: Cfg }> = ({ c }) => {
  const T = c.torso;
  const { sw, ww } = c;
  return (
    <g>
      <path d={`M ${-ww} 16 L ${-sw} ${-T + 24} Q ${-sw} ${-T} ${-sw + 20} ${-T} L ${sw - 18} ${-T} Q ${sw} ${-T} ${sw} ${-T + 24} L ${ww + 4} 16 Z`} fill={K.creamLt} />
      <rect x={-sw} y={-T + 70} width={sw * 2} height={18} fill={K.teal} />
      <rect x={-sw + 2} y={-T + 120} width={sw * 2 - 4} height={18} fill={K.teal} />
      <path d={`M ${-ww} 16 L ${-sw} ${-T + 24} Q ${-sw} ${-T} ${-sw + 20} ${-T} L ${-sw + 26} ${-T} Q ${-sw + 10} ${-T + 100} ${-ww + 20} 16 Z`} fill={K.creamShade} opacity={0.75} />
      <path d={`M ${-ww - 2} -6 L ${ww + 6} -6 L ${ww + 12} 40 L ${-ww - 6} 40 Z`} fill={K.rust} />
    </g>
  );
};

/**
 * Jas kantor (pegawai): jas trapesium warna `col` + kemeja krem + dasi `tie`.
 * Pola untuk badan baru: bidang utama, satu bidang Dk di sisi kiri, detail kecil (kerah/kancing), sabuk.
 */
export const suitTorso = (col: string, colDk: string, tie: string): React.FC<{ c: Cfg }> => {
  const Suit: React.FC<{ c: Cfg }> = ({ c }) => {
    const T = c.torso;
    const { sw, ww } = c;
    return (
      <g>
        <path d={`M ${-ww} 24 L ${-sw} ${-T + 34} Q ${-sw} ${-T} ${-sw + 30} ${-T} L ${sw - 26} ${-T} Q ${sw} ${-T} ${sw} ${-T + 34} L ${ww + 6} 24 Z`} fill={col} />
        <path d={`M ${-ww} 24 L ${-sw} ${-T + 34} Q ${-sw} ${-T} ${-sw + 30} ${-T} L ${-sw + 34} ${-T} Q ${-sw + 18} ${-T + 140} ${-ww + 26} 24 Z`} fill={colDk} />
        {/* kemeja + kerah */}
        <path d={`M ${sw - 46} ${-T} L ${sw - 4} ${-T} L ${sw - 18} ${-T + 150} Z`} fill={K.creamLt} />
        <path d={`M ${sw - 40} ${-T} L ${sw - 18} ${-T + 150} L ${sw - 46} ${-T + 60} Z`} fill={colDk} opacity={0.6} />
        {/* dasi */}
        <path d={`M ${sw - 24} ${-T + 6} L ${sw - 12} ${-T + 6} L ${sw - 10} ${-T + 130} L ${sw - 20} ${-T + 150} L ${sw - 28} ${-T + 130} Z`} fill={tie} />
        {[0, 1].map((i) => (
          <circle key={i} cx={sw - 34} cy={-T + 200 + i * 70} r={6} fill={K.ochre} />
        ))}
        <rect x={-ww - 2} y={-18} width={ww * 2 + 10} height={20} fill={K.navy} />
        <rect x={ww - 8} y={-20} width={16} height={24} fill={K.ochre} />
      </g>
    );
  };
  return Suit;
};

/**
 * Blus + rok panjang (perempuan dewasa). Rok dari pinggang menyambung ke Leg pants.kind "skirt".
 */
export const blouseTorso = (col: string, colDk: string, skirt: string): React.FC<{ c: Cfg }> => {
  const Blouse: React.FC<{ c: Cfg }> = ({ c }) => {
    const T = c.torso;
    const { sw, ww } = c;
    return (
      <g>
        <path d={`M ${-ww - 30} 200 L ${-ww} -10 L ${ww + 6} -10 L ${ww + 40} 200 Z`} fill={skirt} />
        <path d={`M ${-ww} 24 L ${-sw} ${-T + 34} Q ${-sw} ${-T} ${-sw + 30} ${-T} L ${sw - 26} ${-T} Q ${sw} ${-T} ${sw} ${-T + 34} L ${ww + 6} 24 Z`} fill={col} />
        <path d={`M ${-ww} 24 L ${-sw} ${-T + 34} Q ${-sw} ${-T} ${-sw + 30} ${-T} L ${-sw + 34} ${-T} Q ${-sw + 18} ${-T + 140} ${-ww + 26} 24 Z`} fill={colDk} />
        <path d={`M ${sw - 50} ${-T - 4} Q ${sw - 24} ${-T + 40} ${sw + 2} ${-T - 4}`} fill={K.creamLt} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={sw - 26} cy={-T + 90 + i * 70} r={6} fill={K.creamLt} />
        ))}
        <rect x={-ww - 2} y={-18} width={ww * 2 + 10} height={18} fill={colDk} />
      </g>
    );
  };
  return Blouse;
};

// ---------------- tokoh siap pakai ----------------
const VENDOR_LOOK: Look = {
  skin: SKIN,
  sleeve: { kind: "long", near: K.coat, far: K.coatDk, cuffNear: K.coatLt, cuffFar: K.coatDk },
  pants: { kind: "long", near: K.navy, far: "#141823" },
  shoe: { kind: "shoe", near: K.rust, far: K.rustDk },
  Torso: VendorTorso,
  Head: longHead({ hair: "cambang", mustache: true, hat: "peci" }),
};

/** Pedagang dewasa tinggi kurus (contoh: Mas Darto). Tinggi berdiri ~1050 px. Pinggul berdiri y = 1014. */
export const VENDOR: Cfg = { torso: 430, upArm: 262, loArm: 250, thigh: 345, shin: 335, sw: 62, ww: 44, armW: [40, 30], legW: [64, 50], look: VENDOR_LOOK };

/** Anak (setengah tinggi dewasa). Pinggul berdiri = standHip(KID). */
export const KID: Cfg = {
  torso: 215,
  upArm: 140,
  loArm: 128,
  thigh: 172,
  shin: 168,
  sw: 46,
  ww: 40,
  armW: [30, 24],
  legW: [40, 30],
  look: {
    skin: SKIN,
    sleeve: { kind: "short", near: K.creamLt, far: K.creamDk },
    pants: { kind: "short", near: K.rust, far: K.rustDk },
    shoe: { kind: "sandal", near: K.teal, far: K.tealDk },
    Torso: KidTorso,
    Head: RoundHead,
  },
};

// ---------------- penutup badan ----------------
/** Kain jemuran yang menyelubungi kepala, badan atas dan lengan (seperti hantu). Pakai di Pose.cover. */
export const SheetGhost: React.FC<{ c: Cfg; lean: number; ph: number }> = ({ c, lean, ph }) => {
  const [nx, ny] = neckOf(c, lean);
  const top = ny - 250;
  const w = Math.sin(ph) * 16;
  return (
    <g>
      <path
        d={`M ${nx - 60} ${top + 30} Q ${nx + 10} ${top - 30} ${nx + 80} ${top + 30} Q ${nx + 150} ${top + 110} ${nx + 290 + w} ${ny + 110} Q ${nx + 320} ${ny + 160} ${nx + 260} ${ny + 190} Q ${nx + 150} ${ny + 210} 130 ${70 + w} Q 60 ${40 - w} 0 ${80 + w} Q -70 ${44 + w} -140 ${86 - w} Q -200 ${60} -230 ${70 + w} Q -150 ${ny + 220} ${nx - 120 - w} ${ny + 60} Q ${nx - 110} ${top + 80} ${nx - 60} ${top + 30} Z`}
        fill={K.creamLt}
      />
      <path d={`M ${nx - 90} ${ny + 70} Q -130 ${ny + 260} -190 60 L -120 70 Q -70 ${ny + 260} ${nx - 30} ${ny + 40} Z`} fill={K.creamDk} opacity={0.7} />
      <path d={`M ${nx - 30} ${top + 40} L ${nx - 70} ${ny + 200}`} stroke={K.rust} strokeWidth={12} opacity={0.75} />
      <path d={`M ${nx + 20} ${top + 30} L ${nx - 10} ${ny + 220}`} stroke={K.rust} strokeWidth={12} opacity={0.75} />
      <path d={`M ${nx + 70} ${top + 40} L ${nx + 60} ${ny + 210}`} stroke={K.rust} strokeWidth={12} opacity={0.75} />
    </g>
  );
};
