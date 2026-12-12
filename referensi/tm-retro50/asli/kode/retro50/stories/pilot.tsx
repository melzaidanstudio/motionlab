import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { loadFont as loadLimelight } from "@remotion/google-fonts/Limelight";
import { loadFont as loadJosefin } from "@remotion/google-fonts/JosefinSans";
import { lerp, ramp, stepped } from "../../../core/ease";

/**
 * Kartun Retro 50an — pilot "Tukang bakso dan kucing" (9 detik).
 * Gaya: kartun datar mid-century, tokoh tinggi kurus geometris, palet gouache kering
 * (oker, teal, karat, krem, navy), tekstur kuas kering lewat feTurbulence + displacement,
 * animasi terbatas: tokoh bergerak "on twos" (stepped), pose ditahan.
 * Semua digambar dengan SVG, semua gerak dari useCurrentFrame.
 */
export const PILOT_FRAMES = 270;

const TITLE = loadLimelight("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const SMALL = loadJosefin("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;

// ---------------- palet gouache ----------------
const K = {
  skyTop: "#264f78",
  skyMid: "#3f6f97",
  skyLow: "#9db8bf",
  cream: "#e6d6ae",
  creamLt: "#efe3c3",
  creamDk: "#cdb68a",
  creamShade: "#b9a073",
  ochre: "#c8933f",
  ochreLt: "#d9b26b",
  ochreDk: "#a7742f",
  sand: "#d4ab62",
  sandDk: "#b98a45",
  teal: "#2f6f6b",
  tealDk: "#21504e",
  tealLt: "#4d8c86",
  rust: "#a8492a",
  rustDk: "#76321d",
  navy: "#1c2130",
  navy2: "#2a3245",
  navy3: "#3a4459",
  skin: "#c58a5c",
  skinDk: "#9d6741",
  alu: "#cbc6b2",
  aluDk: "#9e9a87",
  meat: "#6a4630",
  meatLt: "#8c6244",
  ginger: "#c66a2e",
  gingerDk: "#8f4420",
  gingerFar: "#a3531f",
  mouth: "#4a1c13",
  glass: "#a9c4bb",
  coat: "#243142",
  coatDk: "#161d2a",
  coatLt: "#3a4d63",
  leather: "#8f5a32",
  leatherDk: "#6a4024",
};

const GROUND = 1700; // garis kaki
const ANKLE = GROUND - 12;
const D = 180 / Math.PI;

type Limb = [number, number];
type Pt = [number, number];

const kf = (t: number, ks: [number, number][], ease = Easing.inOut(Easing.quad)): number =>
  interpolate(
    t,
    ks.map((k) => k[0]),
    ks.map((k) => k[1]),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease },
  );

/** IK dua ruas. Hasil: rotasi SVG ruas atas (0 = lurus ke bawah) dan rotasi relatif ruas bawah. */
const ik = (dx: number, dy: number, l1: number, l2: number, bend: 1 | -1): Limb => {
  const d0 = Math.hypot(dx, dy);
  const d = Math.max(Math.abs(l1 - l2) + 1, Math.min(l1 + l2 - 0.5, d0));
  const base = Math.atan2(dy, dx);
  const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const al = Math.acos(Math.max(-1, Math.min(1, c)));
  const a1 = base + bend * al;
  const ex = l1 * Math.cos(a1);
  const ey = l1 * Math.sin(a1);
  const a2 = Math.atan2(d * Math.sin(base) - ey, d * Math.cos(base) - ex);
  return [a1 * D - 90, (a2 - a1) * D];
};

/** Ruas meruncing dari (0,0) ke (0,L), ujung bulat. */
const Seg: React.FC<{ L: number; w1: number; w2: number; fill: string }> = ({ L, w1, w2, fill }) => (
  <path
    d={`M ${-w1 / 2} 0 L ${-w2 / 2} ${L} A ${w2 / 2} ${w2 / 2} 0 0 0 ${w2 / 2} ${L} L ${w1 / 2} 0 A ${w1 / 2} ${w1 / 2} 0 0 0 ${-w1 / 2} 0 Z`}
    fill={fill}
  />
);

// ================= TOKOH MANUSIA =================
type Kind = "vendor" | "kid";
type Cfg = {
  kind: Kind;
  torso: number;
  upArm: number;
  loArm: number;
  thigh: number;
  shin: number;
  sw: number; // setengah lebar bahu
  ww: number; // setengah lebar pinggang
  armW: [number, number];
  legW: [number, number];
};

const VENDOR: Cfg = { kind: "vendor", torso: 430, upArm: 262, loArm: 250, thigh: 345, shin: 335, sw: 62, ww: 44, armW: [40, 30], legW: [64, 50] };
const KID: Cfg = { kind: "kid", torso: 215, upArm: 140, loArm: 128, thigh: 172, shin: 168, sw: 46, ww: 40, armW: [30, 24], legW: [40, 30] };

type Hold = "open" | "fist" | "wave" | "lid" | "bowl" | "point" | "flat" | "visor";
type Expr = "proud" | "happy" | "look" | "take" | "angry" | "search" | "gasp" | "laugh";

type Pose = {
  x: number;
  y: number;
  flip: 1 | -1;
  sx: number;
  sy: number;
  lean: number;
  head: number;
  nA: Limb;
  fA: Limb;
  nL: Limb;
  fL: Limb;
  nH: Hold;
  fH: Hold;
  face: Expr;
  talk: number;
  hat: number;
  hatRot: number;
  farOver?: boolean;
  rider?: React.ReactNode;
};

const shoulderOf = (c: Cfg, lean: number): Pt => {
  const r = lean / D;
  return [(c.torso - 18) * Math.sin(r), -(c.torso - 18) * Math.cos(r)];
};
const neckOf = (c: Cfg, lean: number): Pt => {
  const r = lean / D;
  return [c.torso * Math.sin(r), -c.torso * Math.cos(r)];
};

/** Titik di bingkai kepala (pangkal leher) -> koordinat dunia. */
const headPoint = (c: Cfg, p: Pose, px: number, py: number): Pt => {
  const [nx, ny] = neckOf(c, p.lean);
  const a = (p.lean + p.head) / D;
  const lx = nx + px * Math.cos(a) - py * Math.sin(a);
  const ly = ny + px * Math.sin(a) + py * Math.cos(a);
  return [p.x + p.flip * p.sx * lx, GROUND + (p.y + ly - GROUND) * p.sy];
};

const armIK = (c: Cfg, p: { x: number; y: number; flip: 1 | -1; lean: number }, tx: number, ty: number, bend: 1 | -1 = 1): Limb => {
  const [sx, sy] = shoulderOf(c, p.lean);
  return ik((tx - p.x) * p.flip - (sx + 6), ty - p.y - sy, c.upArm, c.loArm, bend);
};
const legIK = (c: Cfg, x: number, y: number, flip: 1 | -1, fx: number, fy: number, near: boolean): Limb =>
  ik((fx - x) * flip - (near ? 8 : -8), fy - y, c.thigh, c.shin, -1);

// ---------- tangan ----------
const Lid: React.FC = () => (
  <g>
    <rect x={-9} y={-10} width={18} height={22} rx={5} fill={K.navy2} />
    <path d="M -84 48 Q -80 8 0 6 Q 80 8 84 48 Z" fill={K.alu} />
    <path d="M 10 7 Q 80 10 84 48 L 34 48 Q 40 20 10 7 Z" fill={K.aluDk} />
    <path d="M -64 36 Q -56 16 -22 12" stroke={K.creamLt} strokeWidth={5} fill="none" strokeLinecap="round" />
    <rect x={-90} y={45} width={180} height={10} rx={5} fill={K.aluDk} />
  </g>
);

const Bowl: React.FC<{ w?: number; balls?: number }> = ({ w = 1, balls = 0 }) => (
  <g transform={`scale(${w})`}>
    {balls >= 1 && <circle cx={-22} cy={-8} r={16} fill={K.meat} />}
    {balls >= 3 && <circle cx={22} cy={-8} r={16} fill={K.meat} />}
    {balls >= 2 && <circle cx={2} cy={-16} r={17} fill={K.meatLt} />}
    {balls >= 1 && <circle cx={-26} cy={-13} r={4} fill={K.ochreLt} opacity={0.6} />}
    <path d="M -46 -2 Q -42 34 0 34 Q 42 34 46 -2 Z" fill={K.creamLt} />
    <path d="M -44 8 L 44 8 L 42 16 L -42 16 Z" fill={K.teal} />
    <path d="M 10 -2 L 46 -2 Q 42 34 0 34 Q 30 22 10 -2 Z" fill={K.creamDk} opacity={0.7} />
    <rect x={-48} y={-5} width={96} height={6} rx={3} fill={K.creamDk} />
  </g>
);

const Hand: React.FC<{ kind: Hold; abs: number; skin: string; skinDk: string }> = ({ kind, abs, skin, skinDk }) => {
  switch (kind) {
    case "fist":
      return (
        <g>
          <circle cx={0} cy={16} r={17} fill={skin} />
          <ellipse cx={11} cy={8} rx={6} ry={9} fill={skinDk} />
        </g>
      );
    case "lid":
      return (
        <g>
          <g transform={`translate(0 18) rotate(${-abs})`}>
            <Lid />
          </g>
          <circle cx={0} cy={16} r={18} fill={skin} />
          <ellipse cx={-10} cy={10} rx={6} ry={9} fill={skinDk} />
        </g>
      );
    case "bowl":
      return (
        <g>
          <g transform={`translate(0 10) rotate(${-abs}) translate(0 -18)`}>
            <Bowl w={0.85} />
          </g>
          <circle cx={0} cy={14} r={14} fill={skin} />
        </g>
      );
    case "point":
      return (
        <g>
          <circle cx={0} cy={14} r={15} fill={skin} />
          <rect x={-5} y={18} width={10} height={36} rx={5} fill={skin} />
          <ellipse cx={10} cy={6} rx={5} ry={8} fill={skinDk} />
        </g>
      );
    case "wave":
      return (
        <g>
          {[-34, -12, 10, 32].map((a) => (
            <g key={a} transform={`translate(0 22) rotate(${a})`}>
              <rect x={-5} y={0} width={10} height={34} rx={5} fill={skin} />
            </g>
          ))}
          <ellipse cx={0} cy={20} rx={18} ry={17} fill={skin} />
          <ellipse cx={-18} cy={12} rx={6} ry={12} fill={skin} transform="rotate(30 -18 12)" />
        </g>
      );
    case "visor":
      return (
        <g>
          <circle cx={0} cy={6} r={12} fill={skin} />
          <g transform={`translate(0 6) rotate(${-abs})`}>
            <path d="M -6 -10 Q 30 -16 66 -6 Q 70 4 62 8 Q 30 6 -6 10 Z" fill={skin} />
            <path d="M 4 -12 Q 18 -24 30 -12" stroke={skinDk} strokeWidth={8} fill="none" strokeLinecap="round" />
          </g>
        </g>
      );
    case "flat":
      return (
        <g>
          <ellipse cx={0} cy={28} rx={13} ry={32} fill={skin} />
          <ellipse cx={-12} cy={16} rx={5} ry={12} fill={skinDk} transform="rotate(25 -12 16)" />
        </g>
      );
    default:
      return (
        <g>
          <ellipse cx={0} cy={24} rx={15} ry={24} fill={skin} />
          <ellipse cx={13} cy={12} rx={6} ry={12} fill={skinDk} transform="rotate(-25 13 12)" />
        </g>
      );
  }
};

const Arm: React.FC<{ c: Cfg; at: Pt; l: Limb; hold: Hold; far?: boolean }> = ({ c, at, l, hold, far }) => {
  const v = c.kind === "vendor";
  const skin = far ? K.skinDk : K.skin;
  const skinDk = far ? "#7f5133" : K.skinDk;
  const sleeve = v ? (far ? K.coatDk : K.coat) : far ? K.creamDk : K.creamLt;
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${l[0]})`}>
      {v ? (
        <Seg L={c.upArm} w1={c.armW[0]} w2={c.armW[1] + 4} fill={sleeve} />
      ) : (
        <>
          <Seg L={c.upArm} w1={c.armW[1]} w2={c.armW[1] - 2} fill={skin} />
          <Seg L={c.upArm * 0.42} w1={c.armW[0] + 4} w2={c.armW[0]} fill={sleeve} />
        </>
      )}
      <g transform={`translate(0 ${c.upArm}) rotate(${l[1]})`}>
        <Seg L={c.loArm} w1={c.armW[1]} w2={c.armW[1] * 0.75} fill={skin} />
        {v && <rect x={-c.armW[1] / 2 - 3} y={-6} width={c.armW[1] + 6} height={30} rx={8} fill={far ? K.coatDk : K.coatLt} />}
        <g transform={`translate(0 ${c.loArm - 4})`}>
          <Hand kind={hold} abs={l[0] + l[1]} skin={skin} skinDk={skinDk} />
        </g>
      </g>
    </g>
  );
};

const Shoe: React.FC<{ v: boolean; far?: boolean }> = ({ v, far }) =>
  v ? (
    <g>
      <path d="M -24 -22 L 20 -22 Q 34 -8 66 -2 Q 82 4 74 12 L -26 12 Q -30 -6 -24 -22 Z" fill={far ? K.rustDk : K.rust} />
      <path d="M -26 6 L 76 6 L 74 12 L -26 12 Z" fill={K.navy} opacity={0.55} />
    </g>
  ) : (
    <g>
      <path d="M -16 -6 L 14 -6 Q 40 -2 44 8 L -18 10 Z" fill={far ? K.skinDk : K.skin} />
      <rect x={-20} y={6} width={66} height={7} rx={3} fill={far ? K.tealDk : K.teal} />
    </g>
  );

const Leg: React.FC<{ c: Cfg; at: Pt; l: Limb; far?: boolean }> = ({ c, at, l, far }) => {
  const v = c.kind === "vendor";
  const pants = v ? (far ? "#141823" : K.navy) : far ? K.rustDk : K.rust;
  const skin = far ? K.skinDk : K.skin;
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${l[0]})`}>
      {v ? (
        <Seg L={c.thigh + 12} w1={c.legW[0]} w2={c.legW[1] + 6} fill={pants} />
      ) : (
        <>
          <Seg L={c.thigh} w1={c.legW[1]} w2={c.legW[1] - 4} fill={skin} />
          <Seg L={c.thigh * 0.55} w1={c.legW[0] + 10} w2={c.legW[0] + 6} fill={pants} />
        </>
      )}
      <g transform={`translate(0 ${c.thigh}) rotate(${l[1]})`}>
        <Seg L={c.shin} w1={v ? c.legW[1] + 4 : c.legW[1] - 4} w2={v ? c.legW[1] : c.legW[1] - 10} fill={v ? pants : skin} />
        <g transform={`translate(0 ${c.shin}) rotate(${-(l[0] + l[1])})`}>
          <Shoe v={v} far={far} />
        </g>
      </g>
    </g>
  );
};

const Torso: React.FC<{ c: Cfg }> = ({ c }) => {
  const T = c.torso;
  const { sw, ww } = c;
  if (c.kind === "vendor") {
    return (
      <g>
        {/* kemeja panjang navy tua: siluet gelap seperti referensi */}
        <path d={`M ${-ww} 24 L ${-sw} ${-T + 34} Q ${-sw} ${-T} ${-sw + 30} ${-T} L ${sw - 26} ${-T} Q ${sw} ${-T} ${sw} ${-T + 34} L ${ww + 6} 24 Z`} fill={K.coat} />
        <path d={`M ${-ww} 24 L ${-sw} ${-T + 34} Q ${-sw} ${-T} ${-sw + 30} ${-T} L ${-sw + 34} ${-T} Q ${-sw + 18} ${-T + 140} ${-ww + 26} 24 Z`} fill={K.coatDk} />
        <path d={`M ${sw - 22} ${-T + 60} Q ${sw - 30} ${-T + 200} ${ww - 6} -40`} stroke={K.coatLt} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={`M 4 ${-T + 40} L 8 -30`} stroke={K.coatLt} strokeWidth={3} fill="none" />
        {/* celemek kulit cokelat panjang */}
        <path d={`M ${ww - 30} ${-T * 0.5} L ${ww + 12} ${-T * 0.5} L ${ww + 40} 330 L ${ww - 42} 330 Z`} fill={K.leather} />
        <path d={`M ${ww + 12} ${-T * 0.5} L ${ww + 40} 330 L ${ww + 18} 330 L ${ww - 4} ${-T * 0.5} Z`} fill={K.leatherDk} />
        <path d={`M ${ww - 40} 306 L ${ww + 38} 306 L ${ww + 40} 318 L ${ww - 42} 318 Z`} fill={K.creamLt} />
        <path d={`M ${ww - 24} ${-T * 0.5} L ${sw - 30} ${-T + 4}`} stroke={K.leather} strokeWidth={6} />
        <rect x={-ww - 2} y={-18} width={ww * 2 + 10} height={20} fill={K.coatDk} />
        <rect x={ww - 8} y={-20} width={16} height={24} fill={K.ochre} />
        {/* handuk kecil di bahu belakang */}
        <path d={`M ${-sw + 6} ${-T - 4} L ${-sw + 46} ${-T - 4} L ${-sw + 38} ${-T + 150} L ${-sw - 6} ${-T + 140} Z`} fill={K.creamLt} />
        <path d={`M ${-sw} ${-T + 110} L ${-sw + 40} ${-T + 116} L ${-sw + 39} ${-T + 128} L ${-sw - 2} ${-T + 122} Z`} fill={K.rust} />
        {/* syal teal */}
        <path d={`M ${sw - 50} ${-T - 8} L ${sw + 8} ${-T - 8} L ${sw - 10} ${-T + 70} L ${sw - 24} ${-T + 30} Z`} fill={K.teal} />
        <path d={`M ${sw - 12} ${-T - 8} L ${sw + 8} ${-T - 8} L ${sw - 10} ${-T + 70} Z`} fill={K.tealDk} />
      </g>
    );
  }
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

// ---------- kepala ----------
const VendorFace: React.FC<{ e: Expr; talk: number }> = ({ e, talk }) => {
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
          <ellipse cx={42} cy={-62} rx={24} ry={46} fill={K.skin} />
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

const VendorHead: React.FC<{ p: Pose }> = ({ p }) => (
  <g>
    <rect x={-13} y={-74} width={28} height={84} fill={K.skin} />
    <rect x={-13} y={-74} width={11} height={84} fill={K.skinDk} />
    <g transform="rotate(-6 6 -125)">
      <ellipse cx={6} cy={-124} rx={37} ry={60} fill={K.skin} />
      <path d="M -6 -183 Q -38 -150 -31 -110 Q -27 -80 -4 -66 Q -18 -112 -6 -183 Z" fill={K.skinDk} />
      <ellipse cx={-8} cy={-120} rx={8} ry={13} fill={K.skinDk} />
      {/* rambut cambang */}
      <path d="M -30 -160 L -10 -166 L -14 -128 L -28 -130 Z" fill={K.navy} />
      {/* hidung panjang */}
      <path d="M 36 -142 Q 66 -120 78 -104 Q 60 -98 40 -104 Z" fill={K.skin} />
      <path d="M 52 -112 Q 66 -108 78 -104 Q 60 -98 42 -104 Z" fill={K.skinDk} />
      {p.face !== "take" && <path d="M 38 -101 Q 58 -98 70 -86 Q 52 -88 34 -92 Z" fill={K.navy} />}
      <VendorFace e={p.face} talk={p.talk} />
    </g>
    {/* peci */}
    <g transform={`translate(0 ${-p.hat}) rotate(${p.hatRot} 6 -196)`}>
      <path d="M -34 -166 L -29 -214 Q 6 -221 41 -214 L 46 -166 Q 6 -158 -34 -166 Z" fill={K.navy} />
      <path d="M -31 -204 Q 6 -211 43 -204 L 43 -198 Q 6 -205 -31 -198 Z" fill={K.navy3} />
      {p.rider && <g transform="translate(6 -216)">{p.rider}</g>}
    </g>
  </g>
);

const KidFace: React.FC<{ e: Expr; talk: number }> = ({ e, talk }) => {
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

const KidHead: React.FC<{ p: Pose }> = ({ p }) => (
  <g>
    <rect x={-10} y={-36} width={22} height={44} fill={K.skin} />
    <ellipse cx={8} cy={-78} rx={44} ry={50} fill={K.skin} />
    <path d="M -10 -126 Q -42 -110 -36 -70 Q -30 -42 -6 -32 Q -22 -80 -10 -126 Z" fill={K.skinDk} />
    <path d="M 48 -84 Q 64 -74 52 -66 Z" fill={K.skinDk} />
    <ellipse cx={-6} cy={-76} rx={8} ry={12} fill={K.skinDk} />
    <path d="M -40 -64 Q -50 -132 8 -134 Q 58 -134 56 -98 L 22 -102 L 12 -96 L 0 -104 Q -22 -96 -24 -58 Z" fill={K.navy} />
    <KidFace e={p.face} talk={p.talk} />
  </g>
);

const Person: React.FC<{ c: Cfg; p: Pose }> = ({ c, p }) => {
  const sh = shoulderOf(c, p.lean);
  const nk = neckOf(c, p.lean);
  const far = <Arm c={c} at={[sh[0] - 10, sh[1] + 4]} l={p.fA} hold={p.fH} far />;
  return (
    <g transform={`translate(${p.x} ${GROUND}) scale(${p.flip * p.sx} ${p.sy}) translate(0 ${p.y - GROUND})`}>
      {!p.farOver && far}
      <Leg c={c} at={[-8, 0]} l={p.fL} far />
      <Leg c={c} at={[8, 0]} l={p.nL} />
      <g transform={`rotate(${p.lean})`}>
        <Torso c={c} />
      </g>
      <g transform={`translate(${nk[0]} ${nk[1]}) rotate(${p.lean + p.head})`}>{c.kind === "vendor" ? <VendorHead p={p} /> : <KidHead p={p} />}</g>
      {p.farOver && far}
      <Arm c={c} at={[sh[0] + 6, sh[1]]} l={p.nA} hold={p.nH} />
    </g>
  );
};

// ================= KUCING =================
type CatPose = {
  x: number;
  y: number;
  face: 1 | -1;
  rise: number;
  tilt: number;
  len: number;
  feet: [Pt, Pt, Pt, Pt]; // belakang-jauh, depan-jauh, belakang-dekat, depan-dekat (koordinat lokal kucing, y=0 tanah)
  head: [number, number, number];
  tail: [number, number, number];
  eye: "n" | "wide" | "smug" | "shut";
  meat: boolean;
  chew: number;
};

const CAT_H = 64;
const CL1 = 46;
const CL2 = 46;

const CatLeg: React.FC<{ at: Pt; target: Pt; front: boolean; far: boolean; tilt: number }> = ({ at, target, front, far, tilt }) => {
  const l = ik(target[0] - at[0], target[1] - at[1], CL1, CL2, front ? 1 : -1);
  const col = far ? K.gingerFar : K.ginger;
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${l[0]})`}>
      <Seg L={CL1} w1={front ? 24 : 34} w2={17} fill={col} />
      <g transform={`translate(0 ${CL1}) rotate(${l[1]})`}>
        <Seg L={CL2} w1={17} w2={13} fill={col} />
        <g transform={`translate(0 ${CL2}) rotate(${-(l[0] + l[1] + tilt)})`}>
          <ellipse cx={6} cy={2} rx={14} ry={8} fill={far ? K.gingerFar : K.creamLt} />
        </g>
      </g>
    </g>
  );
};

const Cat: React.FC<{ p: CatPose }> = ({ p }) => {
  const L = p.len;
  const H = CAT_H;
  // tanah lokal -> bingkai badan (dibalik dari translate(0,-rise) rotate(tilt))
  const toBody = (q: Pt): Pt => {
    const a = -p.tilt / D;
    const x = q[0];
    const y = q[1] + p.rise;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  };
  const hind: Pt = [-L / 2 + 30, 8];
  const front: Pt = [L / 2 - 30, 8];
  const tailSeg = (i: number, w1: number, w2: number, child?: React.ReactNode) => (
    <g transform={`rotate(${p.tail[i]})`}>
      <Seg L={40} w1={w1} w2={w2} fill={K.ginger} />
      {i === 2 && <circle cx={0} cy={40} r={w2 / 2 + 1} fill={K.gingerDk} />}
      <g transform="translate(0 38)">{child}</g>
    </g>
  );
  const [hx, hy, hr] = p.head;
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${p.face} 1)`}>
      <g transform={`translate(0 ${-p.rise}) rotate(${p.tilt})`}>
        <g transform={`translate(${-L / 2 + 10} ${-14})`}>{tailSeg(0, 18, 15, tailSeg(1, 15, 12, tailSeg(2, 12, 9)))}</g>
        <CatLeg at={[hind[0] - 6, hind[1]]} target={toBody(p.feet[0])} front={false} far tilt={p.tilt} />
        <CatLeg at={[front[0] - 6, front[1]]} target={toBody(p.feet[1])} front far tilt={p.tilt} />
        <rect x={-L / 2} y={-H / 2} width={L} height={H} rx={H / 2} fill={K.ginger} />
        <path d={`M ${-L / 2 + 10} ${H / 2 - 18} Q 0 ${H / 2 + 6} ${L / 2 - 10} ${H / 2 - 18} L ${L / 2 - 20} ${H / 2 - 4} Q 0 ${H / 2 + 4} ${-L / 2 + 20} ${H / 2 - 4} Z`} fill={K.gingerDk} opacity={0.55} />
        {[-0.3, -0.1, 0.1].map((k) => (
          <path key={k} d={`M ${k * L} ${-H / 2} L ${k * L + 14} ${-H / 2 + 26} L ${k * L + 26} ${-H / 2}`} fill={K.gingerDk} />
        ))}
        <CatLeg at={hind} target={toBody(p.feet[2])} front={false} far={false} tilt={p.tilt} />
        <CatLeg at={front} target={toBody(p.feet[3])} front far={false} tilt={p.tilt} />
        <g transform={`translate(${L / 2 - 14 + hx} ${-H * 0.3 + hy}) rotate(${hr})`}>
          <ellipse cx={-10} cy={8} rx={24} ry={26} fill={K.ginger} />
          <path d="M -8 -24 L 0 -64 L 18 -30 Z" fill={K.gingerFar} />
          <ellipse cx={14} cy={-6} rx={33} ry={27} fill={K.ginger} />
          <path d="M 12 -28 L 28 -68 L 42 -24 Z" fill={K.ginger} />
          <path d="M 20 -32 L 28 -56 L 35 -30 Z" fill={K.gingerDk} />
          <ellipse cx={42} cy={6} rx={19} ry={13} fill={K.creamLt} />
          <path d="M 54 -6 L 64 -4 L 58 4 Z" fill={K.rustDk} />
          {p.eye === "wide" ? (
            <g>
              <circle cx={28} cy={-12} r={14} fill={K.creamLt} />
              <circle cx={32} cy={-12} r={5} fill={K.navy} />
            </g>
          ) : p.eye === "shut" ? (
            <path d="M 18 -12 Q 28 -4 38 -12" stroke={K.navy} strokeWidth={4} fill="none" strokeLinecap="round" />
          ) : (
            <g>
              <ellipse cx={29} cy={-12} rx={9} ry={7} fill="#e2b23c" />
              <rect x={28} y={-18} width={3.5} height={12} rx={1.5} fill={K.navy} />
              {p.eye === "smug" && <path d="M 18 -14 L 40 -16 L 40 -21 L 18 -21 Z" fill={K.ginger} />}
            </g>
          )}
          <path d="M 50 8 L 82 2 M 50 12 L 84 14" stroke={K.navy} strokeWidth={2} />
          {p.meat && (
            <g transform={`translate(0 ${p.chew * 4})`}>
              <circle cx={62} cy={14} r={15} fill={K.meat} />
              <circle cx={57} cy={9} r={4} fill={K.ochreLt} opacity={0.6} />
              <path d="M 40 14 Q 52 22 50 26" stroke={K.ginger} strokeWidth={8} fill="none" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/** Pose dasar kucing: berjalan/mengendap. */
const catWalk = (x: number, y: number, face: 1 | -1, ph: number, low: number): CatPose => {
  const s = (o: number) => Math.sin(ph + o);
  const lift = (o: number) => Math.max(0, Math.cos(ph + o)) * 18;
  const L = 190;
  return {
    x,
    y,
    face,
    rise: 92 - low * 26 + Math.abs(s(0)) * 3,
    tilt: 0,
    len: L,
    feet: [
      [-L / 2 + 24 + s(0) * 26, -lift(0)],
      [L / 2 - 30 + s(Math.PI) * 26, -lift(Math.PI)],
      [-L / 2 + 30 + s(Math.PI) * 26, -lift(Math.PI)],
      [L / 2 - 24 + s(0) * 26, -lift(0)],
    ],
    head: [0, low * 22, low * 8],
    tail: [130 + s(0) * 10, -30 + s(1) * 20, -30 + s(2) * 25],
    eye: "n",
    meat: false,
    chew: 0,
  };
};

// ================= SET: JALAN RETRO =================
const Sky: React.FC = () => (
  <g>
    <rect x={-1400} y={-400} width={3800} height={1900} fill="url(#sky)" />
    {/* awan lonjong khas 50an */}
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
    {/* kabel listrik */}
    <path d="M -1400 470 Q -900 560 -440 500 Q 400 620 1500 470 Q 2000 520 2400 480" stroke={K.navy} strokeWidth={4} fill="none" opacity={0.75} />
    <path d="M -1400 500 Q -900 600 -440 530 Q 400 660 1500 505" stroke={K.navy} strokeWidth={3} fill="none" opacity={0.6} />
  </g>
);

const Palm: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -10 0 Q 10 -250 60 -480 L 76 -478 Q 30 -250 14 0 Z" fill={K.ochreDk} />
    {[-160, -120, -70, -20, 30, 70, 120].map((a, i) => (
      <path
        key={i}
        transform={`translate(68 -480) rotate(${a})`}
        d="M 0 0 Q 70 -30 190 10 Q 100 0 0 14 Z"
        fill={i % 2 ? K.tealDk : K.teal}
      />
    ))}
  </g>
);

const Buildings: React.FC = () => (
  <g>
    <Palm x={1240} y={1080} s={1.2} />
    <Palm x={-980} y={1000} s={1} />
    {/* B0: warung kopi teal di kiri */}
    <path d="M -1300 1400 L -1300 780 L -760 780 L -760 740 L -500 740 L -500 780 L -120 780 L -120 1400 Z" fill="#6f8f88" />
    <path d="M -1300 780 L -120 780 L -120 840 L -1300 840 Z" fill="#587670" />
    <rect x={-1310} y={770} width={1200} height={22} fill={K.navy2} />
    <text x={-630} y={940} textAnchor="middle" fontFamily={TITLE} fontSize={82} fill={K.creamLt}>
      WARUNG
    </text>
    <rect x={-880} y={1080} width={210} height={320} fill={K.navy2} />
    <rect x={-880} y={1080} width={210} height={320} fill="none" stroke={K.ochre} strokeWidth={14} />
    {/* tenda bergaris */}
    <g>
      {Array.from({ length: 7 }).map((_, i) => (
        <path key={i} d={`M ${-920 + i * 44} 1000 L ${-876 + i * 44} 1000 L ${-876 + i * 44} 1056 Q ${-898 + i * 44} 1074 ${-920 + i * 44} 1056 Z`} fill={i % 2 ? K.creamLt : K.rust} />
      ))}
    </g>
    <rect x={-560} y={1010} width={300} height={190} fill={K.navy3} />
    <path d="M -560 1010 L -260 1010 L -560 1200 Z" fill="#2c3549" />
    <rect x={-560} y={1010} width={300} height={190} fill="none" stroke={K.creamLt} strokeWidth={10} />
    {/* tiang listrik */}
    <rect x={-462} y={420} width={16} height={980} fill={K.navy} />
    <rect x={-510} y={470} width={112} height={12} fill={K.navy} />

    {/* B1: rumah jengki krem (bangunan utama) */}
    <path d="M -120 1400 L -120 650 L 300 556 L 800 706 L 800 1400 Z" fill="url(#wall)" />
    {/* bayangan lis atap di dinding */}
    <path d="M -120 650 L 300 556 L 800 706 L 800 830 L 300 690 L -120 790 Z" fill={K.creamShade} opacity={0.55} />
    <path d="M -168 646 L 300 538 L 846 702 L 846 728 L 300 566 L -168 674 Z" fill={K.rustDk} />
    {/* pasak kayu (seperti viga) */}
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
    {/* pintu */}
    <rect x={96} y={1036} width={210} height={364} fill={K.ochreDk} />
    <rect x={112} y={1052} width={178} height={348} fill="#3b2f26" />
    <path d="M 112 1052 L 290 1052 L 290 1400 L 230 1400 Z" fill="#2c231c" />
    {/* jendela roster */}
    <rect x={420} y={880} width={250} height={210} fill={K.rust} />
    <rect x={434} y={894} width={222} height={182} fill={K.navy2} />
    {Array.from({ length: 4 }).map((_, i) => (
      <rect key={i} x={434} y={906 + i * 44} width={222} height={16} fill={K.tealDk} />
    ))}
    {/* lantai teras / plint */}
    <rect x={-120} y={1350} width={920} height={50} fill={K.creamShade} />
    <rect x={-120} y={1392} width={920} height={10} fill={K.ochreDk} opacity={0.7} />

    {/* B2: pagar tembok + rumah teal di belakang */}
    <path d="M 860 1060 L 860 760 L 1140 680 L 1700 820 L 1700 1060 Z" fill="#7d9792" />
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
    {/* lubang angin bulat pada pagar */}
    {[960, 1040, 1300, 1380].map((x) => (
      <circle key={x} cx={x} cy={1160} r={22} fill={K.creamShade} />
    ))}
    <rect x={800} y={1360} width={900} height={40} fill={K.creamShade} />
  </g>
);

const Ground: React.FC = () => (
  <g>
    <rect x={-1400} y={1396} width={3800} height={800} fill="url(#ground)" />
    <rect x={-1400} y={1396} width={3800} height={24} fill={K.ochreDk} opacity={0.55} />
    {/* sapuan kuas kering */}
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
    {/* kerikil & rumput kering */}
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

// ---------- gerobak bakso ----------
const Wheel: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 1610)`}>
    <circle r={90} fill="none" stroke={K.navy} strokeWidth={18} />
    <circle r={80} fill="none" stroke={K.rustDk} strokeWidth={4} />
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d="M 0 0 L 0 -82" stroke={K.navy2} strokeWidth={4} transform={`rotate(${i * 22.5})`} />
    ))}
    <circle r={16} fill={K.ochre} />
  </g>
);

const Steam: React.FC<{ t: number; amt: number }> = ({ t, amt }) => {
  if (amt <= 0) return null;
  return (
    <g opacity={amt} stroke={K.creamLt} strokeLinecap="round" fill="none">
      {[0, 1, 2].map((i) => {
        const cyc = ((t * 3 + i * 70) % 210) / 210;
        const y0 = 1060 - cyc * 300;
        const x0 = 715 + i * 36;
        const w = 18 - cyc * 10;
        const sw = Math.sin(t * 0.12 + i * 2) * 16;
        return (
          <path
            key={i}
            d={`M ${x0} ${y0} q ${18 + sw} -30 0 -60 q ${-18 - sw} -30 0 -60 q ${14} -24 ${6} -44`}
            strokeWidth={w}
            opacity={1 - cyc * 0.8}
          />
        );
      })}
    </g>
  );
};

const Cart: React.FC<{ balls: number; lidOff: boolean; t: number }> = ({ balls, lidOff, t }) => (
  <g>
    <ellipse cx={900} cy={GROUND + 4} rx={330} ry={22} fill={K.navy} opacity={0.35} />
    {/* gagang dorong */}
    <rect x={560} y={1290} width={100} height={14} rx={7} fill={K.ochreDk} />
    {/* penyangga */}
    <rect x={670} y={1500} width={18} height={200} fill={K.navy} />
    <rect x={1110} y={1500} width={18} height={200} fill={K.navy} />
    {/* badan */}
    <rect x={650} y={1250} width={490} height={270} fill={K.teal} />
    <rect x={650} y={1250} width={490} height={20} fill={K.ochre} />
    <rect x={650} y={1496} width={490} height={24} fill={K.ochre} />
    <rect x={1060} y={1270} width={80} height={226} fill={K.tealDk} />
    <rect x={676} y={1290} width={370} height={190} fill="none" stroke={K.tealLt} strokeWidth={6} />
    <text x={860} y={1410} textAnchor="middle" fontFamily={TITLE} fontSize={100} fill={K.creamLt}>
      BAKSO
    </text>
    <text x={860} y={1462} textAnchor="middle" fontFamily={SMALL} fontWeight={700} fontSize={30} letterSpacing={8} fill={K.ochreLt}>
      MAS DARTO
    </text>
    <Wheel x={790} />
    <Wheel x={1010} />
    {/* papan meja */}
    <rect x={638} y={1234} width={514} height={18} fill={K.ochreDk} />
    {/* dandang */}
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
    {/* mangkuk di meja */}
    <g transform="translate(895 1206)">
      <Bowl balls={balls} />
    </g>
    {/* lemari kaca */}
    <rect x={968} y={1140} width={170} height={14} fill={K.ochre} />
    <rect x={976} y={1154} width={156} height={82} fill={K.glass} opacity={0.85} />
    <path d="M 990 1222 q 10 -14 20 0 q 10 -14 20 0 q 10 -14 20 0" stroke={K.ochreLt} strokeWidth={8} fill="none" />
    <ellipse cx={1090} cy={1214} rx={30} ry={14} fill={K.tealLt} />
    <path d="M 990 1162 L 1010 1162 L 1000 1230 Z" fill={K.creamLt} opacity={0.5} />
    <rect x={968} y={1154} width={10} height={82} fill={K.tealDk} />
    <rect x={1130} y={1154} width={10} height={82} fill={K.tealDk} />
  </g>
);

const Shadow: React.FC<{ x: number; w: number; o?: number }> = ({ x, w, o = 0.45 }) => (
  <g>
    <ellipse cx={x} cy={GROUND + 6} rx={w} ry={w * 0.13} fill={K.navy} opacity={o} />
    <path d={`M ${x - w * 0.6} ${GROUND + 2} L ${x + w * 0.7} ${GROUND - 4} L ${x + w * 2.2} ${GROUND - 40} L ${x + w * 1.6} ${GROUND - 44} Z`} fill={K.navy} opacity={o * 0.35} />
  </g>
);

const Dust: React.FC<{ x: number; y: number; age: number }> = ({ x, y, age }) => {
  if (age < 0 || age > 16) return null;
  const k = age / 16;
  return (
    <g opacity={1 - k}>
      <circle cx={x} cy={y - 20 - k * 30} r={18 + k * 30} fill={K.ochreLt} />
      <circle cx={x + 30 + k * 30} cy={y - 10 - k * 20} r={12 + k * 20} fill={K.ochreLt} />
    </g>
  );
};

// ================= KOREOGRAFI =================
const vendorPose = (t: number): Pose => {
  const c = VENDOR;
  const base: Pose = {
    x: 500,
    y: 1014,
    flip: 1,
    sx: 1,
    sy: 1,
    lean: 0,
    head: 0,
    nA: [0, 0],
    fA: [0, 0],
    nL: [0, 0],
    fL: [0, 0],
    nH: "lid",
    fH: "fist",
    face: "proud",
    talk: 0,
    hat: 0,
    hatRot: 0,
  };
  const stand = (p: Pose, fn: number, ff: number) => {
    p.nL = legIK(c, p.x, p.y, p.flip, p.x + p.flip * fn, ANKLE, true);
    p.fL = legIK(c, p.x, p.y, p.flip, p.x + p.flip * ff, ANKLE, false);
    return p;
  };

  // 0-50: angkat tutup dandang dengan bangga
  if (t < 50) {
    const p = { ...base };
    const up = ramp(t, 0, 20, Easing.out(Easing.cubic));
    p.lean = lerp(-2, -7, up);
    p.head = lerp(0, -10, up);
    p.y = 1014 - Math.abs(Math.sin(t * 0.25)) * 4 * up;
    const tx = lerp(746, 790, up);
    const ty = lerp(1000, 820, up);
    p.nA = armIK(c, p, tx, ty, 1);
    p.fA = [28, -78];
    p.face = t < 8 ? "happy" : "proud";
    return stand(p, 70, -60);
  }
  // 50-140: berbalik, melambai ke anak
  if (t < 140) {
    const p = { ...base, flip: -1 as const };
    const k = ramp(t, 50, 58);
    p.sx = t < 54 ? 0.82 : 1;
    p.lean = 4;
    p.head = 6 + Math.sin(t * 0.3) * 3;
    p.y = 1016 - Math.abs(Math.sin(t * 0.2)) * 6;
    // tutup dibawa di samping badan
    p.nA = [lerp(-150, -12, k), lerp(0, -70, k)];
    // lambaian
    const w = Math.sin((t - 50) * 0.42);
    p.fA = [lerp(10, 158, k) + w * 6, lerp(0, -12, k) + w * 32];
    p.fH = "wave";
    p.face = "happy";
    p.talk = (Math.sin(t * 0.7) + 1) / 2;
    p.farOver = false;
    return stand(p, 60, -70);
  }
  // 140-186: double take
  if (t < 186) {
    const p = { ...base };
    if (t < 146) {
      // lirik santai ke gerobak
      p.flip = 1;
      p.face = "look";
      p.nA = [-14, -70];
      p.fA = [150, -10];
      p.fH = "wave";
      return stand(p, 60, -70);
    }
    if (t < 154) {
      // balik lagi ke anak, masih senyum
      p.flip = -1;
      p.face = "happy";
      p.talk = 0.6;
      p.nA = [-12, -70];
      p.fA = [156, -18];
      p.fH = "wave";
      p.head = 8;
      return stand(p, 60, -70);
    }
    // TAKE besar: badan memanjang, mata melotot, peci terlempar
    p.flip = 1;
    const snap = ramp(t, 154, 160, Easing.out(Easing.back(2)));
    p.sy = lerp(0.9, 1.1, snap);
    p.sx = lerp(1.08, 0.94, snap);
    p.lean = -6;
    p.head = -8;
    p.face = "take";
    const jit = t < 178 ? Math.sin(t * 2.1) * 1.5 : 0;
    p.x = 500 + jit;
    p.nA = [lerp(-60, -140, snap), lerp(0, -25, snap)];
    p.fA = [lerp(40, 140, snap), lerp(0, 20, snap)];
    p.fH = "open";
    p.hat = kf(t, [
      [154, 0],
      [162, 150],
      [176, 170],
      [184, 0],
    ]);
    p.hatRot = kf(t, [
      [154, 0],
      [170, -30],
      [184, 0],
    ]);
    return stand(p, 70, -70);
  }
  // 186-204: berbalik ke kiri, ancang-ancang (kucing lewat di antara kaki)
  if (t < 204) {
    const p = { ...base, flip: -1 as const };
    const k = ramp(t, 186, 196);
    p.y = 1014 + k * 50;
    p.lean = lerp(0, 18, k);
    p.head = -6;
    p.face = "angry";
    p.talk = 1;
    p.nA = [lerp(-30, 170, k), 20];
    p.fA = [lerp(10, 50, k), -60];
    p.fH = "fist";
    // kaki mengangkang lebar, kucing lewat di bawah
    return stand(p, 150, -150);
  }
  // 204-234: lari mengejar ke kiri
  if (t < 234) {
    const p = { ...base, flip: -1 as const };
    const u = (t - 204) / 30;
    p.x = lerp(500, -150, Easing.inOut(Easing.sin)(u));
    const ph = (t - 204) * 0.5;
    p.y = 1034 - Math.abs(Math.sin(ph)) * 24;
    p.lean = 16;
    p.head = -6;
    p.face = "angry";
    p.talk = (Math.sin(t) + 1) / 2;
    p.nA = [165 + Math.sin(ph) * 14, 20];
    p.fA = [-Math.sin(ph) * 50 + 10, -70];
    p.fH = "fist";
    const foot = (o: number): Pt => {
      const a = ph + o;
      const lx = -170 * Math.cos(a);
      const ly = ANKLE - 90 * Math.max(0, Math.sin(a));
      return [p.x + p.flip * lx, ly];
    };
    const fn = foot(0);
    const ff = foot(Math.PI);
    p.nL = legIK(c, p.x, p.y, p.flip, fn[0], fn[1], true);
    p.fL = legIK(c, p.x, p.y, p.flip, ff[0], ff[1], false);
    return p;
  }
  // 234-242: rem mendadak
  if (t < 242) {
    const p = { ...base, flip: -1 as const };
    const k = ramp(t, 234, 240, Easing.out(Easing.cubic));
    p.x = lerp(-150, -175, k);
    p.y = 1050;
    p.lean = lerp(16, -12, k);
    p.head = -4;
    p.face = "look";
    p.nA = [lerp(165, 140, k), 30];
    p.fA = [lerp(-30, 40, k), lerp(-60, -40, k)];
    p.fH = "open";
    return stand(p, 230, -50);
  }
  // 242-270: celingukan, tangan di dahi, tutup siap memukul — kucing di atas peci
  const p = { ...base, flip: -1 as const };
  p.x = -175;
  p.y = 1040;
  const sway = stepped(t, 6) >= 254 ? 1 : 0;
  p.lean = 12;
  p.head = sway ? -10 : -2;
  p.face = "search";
  // tutup ditarik ke belakang kepala, siap "memukul" — padahal kucingnya di atas
  p.nA = [142, 40];
  p.fH = "fist";
  p.fA = [30, -80];
  return stand(p, 150, -80);
};

const kidPose = (t: number): Pose => {
  const c = KID;
  const hipY = ANKLE - (c.thigh + c.shin - 8);
  const p: Pose = {
    x: 170,
    y: hipY,
    flip: 1,
    sx: 1,
    sy: 1,
    lean: 4,
    head: -4,
    nA: [0, 0],
    fA: [-70, -40],
    nL: [0, 0],
    fL: [0, 0],
    nH: "wave",
    fH: "bowl",
    face: "happy",
    talk: 0,
    hat: 0,
    hatRot: 0,
  };
  let fn: Pt = [p.x + 30, ANKLE];
  let ff: Pt = [p.x - 30, ANKLE];
  if (t < 108) {
    const w = Math.sin(t * 0.45);
    p.y = hipY - Math.abs(Math.sin(t * 0.22)) * 10;
    p.nA = [-160 + w * 10, -20 + w * 30];
    p.talk = (Math.sin(t * 0.8) + 1) / 2;
  } else if (t < 196) {
    p.face = "gasp";
    p.nH = "point";
    p.lean = 8;
    p.nA = [-112 + Math.sin(t * 0.5) * 3, -8];
    p.fA = [-50, -60];
    p.y = hipY + 6;
  } else if (t < 220) {
    // loncat kaget saat kucing lewat
    const k = Math.sin(((t - 198) / 18) * Math.PI);
    const up = t >= 198 && t <= 216 ? Math.max(0, k) * 80 : 0;
    p.y = hipY - up;
    p.face = "gasp";
    p.nH = "open";
    p.nA = [-170, -20];
    p.fA = [-150, -30];
    fn = [p.x + 30, ANKLE - up * 1.1];
    ff = [p.x - 30, ANKLE - up * 1.1];
  } else {
    // berbalik, menunjuk ke kepala si abang sambil tertawa
    p.flip = -1;
    p.face = "laugh";
    p.talk = (Math.sin(t * 0.9) + 1) / 2;
    p.y = hipY - Math.abs(Math.sin(t * 0.35)) * 12;
    p.lean = -6;
    p.head = -14;
    p.nH = "point";
    p.nA = [-150, -10];
    p.fA = [-30, -100];
    fn = [p.x - 30, ANKLE];
    ff = [p.x + 30, ANKLE];
  }
  p.nL = legIK(c, p.x, p.y, p.flip, fn[0], fn[1], true);
  p.fL = legIK(c, p.x, p.y, p.flip, ff[0], ff[1], false);
  return p;
};

const catPose = (t: number, vendorAt240: Pose): CatPose | null => {
  const L = 190;
  if (t < 70) {
    return catWalk(lerp(1170, 1030, t / 70), GROUND, -1, t * 0.35, 0.8);
  }
  if (t < 108) {
    const p = catWalk(1030, GROUND, -1, 0, 1);
    const wig = stepped(t, 4) % 8 === 0 ? 1 : 0;
    p.rise = 54;
    p.tilt = -6;
    p.feet = [
      [-L / 2 + 34, 0],
      [L / 2 - 10, 0],
      [-L / 2 + 44, 0],
      [L / 2 + 2, 0],
    ];
    p.tail = [120 + wig * 18, -20 - wig * 20, -40 + wig * 30];
    p.head = [8, 14, -12];
    p.x = 1030 + wig * 4;
    return p;
  }
  if (t < 122) {
    // lompat ke atas lemari kaca
    const u = (t - 108) / 14;
    const x = lerp(1030, 1062, u);
    const y = lerp(GROUND, 1140, u) - Math.sin(u * Math.PI) * 140;
    const p = catWalk(x, y, -1, 0, 0);
    p.tilt = lerp(-28, 18, u);
    p.len = 220;
    p.rise = 80;
    p.feet = [
      [-150, 20],
      [130, -40],
      [-130, 30],
      [150, -30],
    ];
    p.tail = [100, -10, -10];
    p.head = [6, -4, 10];
    return p;
  }
  if (t < 140) {
    // menjulur ke mangkuk dan menyambar satu bakso
    const p = catWalk(1062, 1140, -1, 0, 0.4);
    const reach = kf(t, [
      [122, 0],
      [128, 1],
      [134, 1],
      [140, 0],
    ]);
    p.tilt = lerp(0, 22, reach);
    p.rise = lerp(80, 70, reach);
    p.feet = [
      [-L / 2 + 28, 0],
      [L / 2 - 34, 0],
      [-L / 2 + 36, 0],
      [L / 2 - 26, 0],
    ];
    p.head = [lerp(0, 40, reach), lerp(0, 50, reach), lerp(0, 34, reach)];
    p.meat = t >= 132;
    p.tail = [140, -20, -30 + Math.sin(t) * 10];
    return p;
  }
  if (t < 188) {
    // membeku dengan bakso di mulut
    const p = catWalk(1062, 1140, -1, 0, 0);
    const startle = t >= 154 ? ramp(t, 154, 158) : 0;
    p.rise = 92 + startle * 22;
    p.feet = [
      [-L / 2 + 28, 0],
      [L / 2 - 34, 0],
      [-L / 2 + 36, 0],
      [L / 2 - 26, 0],
    ];
    p.head = [4, -8, -8];
    p.eye = t >= 154 ? "wide" : "n";
    p.meat = true;
    p.tail = t >= 154 ? [178, 0, 0] : [140, -20, -20];
    if (t >= 182) {
      p.rise = 60;
      p.tilt = 10;
    }
    return p;
  }
  if (t < 196) {
    // loncat turun
    const u = (t - 188) / 8;
    const p = catWalk(lerp(1062, 820, u), lerp(1140, GROUND, u) - Math.sin(u * Math.PI) * 60, -1, 0, 0);
    p.tilt = 22;
    p.len = 220;
    p.feet = [
      [-150, -30],
      [140, 20],
      [-130, -20],
      [160, 30],
    ];
    p.meat = true;
    p.tail = [100, -10, -10];
    return p;
  }
  if (t < 226) {
    // lari kencang ke kiri, lewat di antara kaki si abang
    const u = (t - 196) / 30;
    const p = catWalk(lerp(820, -280, u), GROUND, -1, 0, 0.5);
    const g = Math.floor(t / 2) % 2;
    p.len = g ? 230 : 180;
    p.rise = g ? 74 : 84;
    p.feet = g
      ? [
          [-170, -10],
          [150, -6],
          [-150, -20],
          [170, -16],
        ]
      : [
          [-20, 0],
          [10, 0],
          [-6, 0],
          [26, 0],
        ];
    p.meat = true;
    p.tail = [100, 0, 0];
    p.head = [4, 8, 0];
    return p;
  }
  if (t < 240) {
    // putar balik dan meloncat ke atas peci
    const u = ramp(t, 226, 240, Easing.inOut(Easing.sin));
    const [hx, hy] = headPoint(VENDOR, vendorAt240, 6, -216);
    const x = lerp(-280, hx, u);
    const y = lerp(GROUND, hy, u) - Math.sin(u * Math.PI) * 260;
    const p = catWalk(x, y, 1, 0, 0);
    p.tilt = lerp(-30, 10, u);
    p.len = 220;
    p.feet = [
      [-150, 20],
      [130, -40],
      [-130, 30],
      [150, -30],
    ];
    p.meat = true;
    p.tail = [100, -10, -10];
    return p;
  }
  return null; // sesudah 240 kucing duduk di peci (digambar di kepala si abang)
};

/** Kucing duduk di atas peci sambil mengunyah (bingkai peci, sudah terbalik ikut si abang). */
const catRider = (t: number): CatPose => {
  const chew = Math.floor(t / 4) % 2;
  return {
    x: 0,
    y: 4,
    face: -1,
    rise: 70,
    tilt: -40,
    len: 170,
    feet: [
      [-40, 0],
      [44, 0],
      [-30, 0],
      [56, 0],
    ],
    head: [-6, -10, 34],
    tail: [40 + Math.sin(t * 0.25) * 25, 30 + Math.sin(t * 0.25 + 1) * 20, 20],
    eye: chew ? "smug" : "shut",
    meat: true,
    chew,
  };
};

// ---------- kamera ----------
const camera = (f: number) => {
  if (f < 108) return { cx: 540, cy: 960, s: lerp(1, 1.04, f / 108) };
  if (f < 142) return { cx: 940, cy: 1300, s: 1.72 + 0.04 * ((f - 108) / 34) };
  if (f < 186) return f >= 154 ? { cx: 740, cy: 900, s: 1.05 } : { cx: 560, cy: 960, s: 1 };
  const pan = ramp(f, 192, 238, Easing.inOut(Easing.sin));
  const push = ramp(f, 242, 270, Easing.out(Easing.quad));
  return { cx: lerp(lerp(560, 0, pan), 0, push), cy: lerp(960, 920, push), s: lerp(1, 1.05, push) };
};

// ---------- efek take ----------
const ShockLines: React.FC<{ x: number; y: number; on: boolean; t: number }> = ({ x, y, on, t }) => {
  if (!on) return null;
  const g = Math.floor(t / 2) % 2;
  return (
    <g stroke={K.navy} strokeWidth={8} strokeLinecap="round">
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (-160 + i * 20 + g * 6) / D;
        const r1 = 150 + g * 10;
        const r2 = 210 + g * 18;
        return <path key={i} d={`M ${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1} L ${x + Math.cos(a) * r2} ${y + Math.sin(a) * r2}`} />;
      })}
    </g>
  );
};

const SpeedLines: React.FC<{ x: number; y: number; on: boolean }> = ({ x, y, on }) =>
  on ? (
    <g stroke={K.creamLt} strokeWidth={6} strokeLinecap="round" opacity={0.85}>
      <path d={`M ${x + 140} ${y - 90} L ${x + 300} ${y - 90}`} />
      <path d={`M ${x + 170} ${y - 50} L ${x + 380} ${y - 50}`} />
      <path d={`M ${x + 150} ${y - 130} L ${x + 260} ${y - 130}`} />
    </g>
  ) : null;

// ================= KOMPOSISI =================
export const Pilot: React.FC = () => {
  const frame = useCurrentFrame();
  const t = stepped(frame, 2); // animasi tokoh "on twos"
  const cam = camera(frame);

  const vend = vendorPose(t);
  const vendAt240 = vendorPose(242);
  const kid = kidPose(t);
  const cat = catPose(t, vendAt240);
  if (t >= 240) vend.rider = <Cat p={catRider(t)} />;

  const balls = t >= 132 ? 2 : 3;
  const lidOff = true;
  const showTitle = frame >= 244;
  const titleIn = ramp(stepped(frame, 2), 244, 254, Easing.out(Easing.back(1.6)));
  const shockHead = headPoint(VENDOR, vend, 20, -130);

  return (
    <AbsoluteFill style={{ backgroundColor: K.cream }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={K.skyTop} />
            <stop offset="0.55" stopColor={K.skyMid} />
            <stop offset="1" stopColor={K.skyLow} />
          </linearGradient>
          <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0" stopColor={K.creamLt} />
            <stop offset="0.6" stopColor={K.cream} />
            <stop offset="1" stopColor={K.creamDk} />
          </linearGradient>
          <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={K.ochreLt} />
            <stop offset="0.4" stopColor={K.sand} />
            <stop offset="1" stopColor={K.sandDk} />
          </linearGradient>
          <filter id="gouache" x="-2%" y="-2%" width="104%" height="104%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={7} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={8} xChannelSelector="R" yChannelSelector="G" result="d1" />
            <feTurbulence type="fractalNoise" baseFrequency="0.22 0.5" numOctaves={2} seed={2} result="n2" />
            <feDisplacementMap in="d1" in2="n2" scale={3.5} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <filter id="speck" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves={1} seed={9} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.11  0 0 0 0 0.06  -2.4 0 0 0 1.25" />
          </filter>
          <filter id="brush" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.12" numOctaves={3} seed={11} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <filter id="mottle" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves={3} seed={5} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0.6" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#1c1408" stopOpacity={0.35} />
          </radialGradient>
        </defs>

        <g filter="url(#gouache)">
          <g transform={`translate(540 960) scale(${cam.s}) translate(${-cam.cx} ${-cam.cy})`}>
            <Sky />
            <Buildings />
            <Ground />
            <Cart balls={balls} lidOff={lidOff} t={t} />
            <Shadow x={kid.x} w={90} />
            <Person c={KID} p={kid} />
            <Shadow x={vend.x} w={150} />
            <Person c={VENDOR} p={vend} />
            {cat && <Shadow x={cat.x} w={110} o={cat.y >= GROUND - 1 ? 0.4 : 0.15} />}
            {cat && <Cat p={cat} />}
            {cat && <SpeedLines x={cat.x} y={cat.y} on={t >= 198 && t < 226} />}
            <Dust x={vend.x + 60} y={GROUND} age={t - 234} />
            <Dust x={vend.x + 20} y={GROUND} age={t - 206} />
            <Dust x={vend.x + 20} y={GROUND} age={t - 220} />
            <ShockLines x={shockHead[0]} y={shockHead[1]} on={t >= 156 && t < 178} t={t} />
          </g>
        </g>

        {/* tekstur gouache kering */}
        <rect width={1080} height={1920} filter="url(#mottle)" opacity={0.45} style={{ mixBlendMode: "overlay" }} />
        <rect width={1080} height={1920} filter="url(#brush)" opacity={0.32} style={{ mixBlendMode: "overlay" }} />
        <rect width={1080} height={1920} filter="url(#grain)" opacity={0.4} style={{ mixBlendMode: "overlay" }} />
        <rect width={1080} height={1920} filter="url(#speck)" opacity={0.35} />
        <rect width={1080} height={1920} fill="url(#vig)" />

        {/* label kecil ala referensi */}
        <text x={40} y={64} fontFamily={SMALL} fontWeight={600} fontSize={30} fill={K.creamLt} opacity={0.85} letterSpacing={1}>
          TypeMotion · kartun retro 50an
        </text>

        {showTitle && (
          <g transform={`translate(790 230) scale(${titleIn * 0.55})`}>
            <path d="M -400 -90 L 400 -90 L 440 0 L 400 90 L -400 90 L -440 0 Z" fill={K.rust} />
            <path d="M -384 -76 L 384 -76 L 420 0 L 384 76 L -384 76 L -420 0 Z" fill="none" stroke={K.creamLt} strokeWidth={5} />
            <text x={0} y={-4} textAnchor="middle" fontFamily={TITLE} fontSize={78} fill={K.creamLt}>
              Tukang Bakso
            </text>
            <text x={0} y={52} textAnchor="middle" fontFamily={SMALL} fontWeight={700} fontSize={36} letterSpacing={10} fill={K.ochreLt}>
              VS. SI KUCING
            </text>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
