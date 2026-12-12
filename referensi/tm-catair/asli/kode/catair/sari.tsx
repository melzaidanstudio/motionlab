/**
 * Bu Sari: tokoh buku cerita. Kepala bulat dalam kerudung, badan trapesium berbaju, celemek.
 * Lengan = dua ruas (lengan atas, lengan bawah) dengan IK dua tulang, jadi telapak tangan selalu
 * tepat di titik sasaran: tepi papan, gagang teko, gelas, kepala kucing. Selalu tepat dua lengan.
 */
import React from "react";
import { INK, Ink, Part, Wash, type Pt } from "./paint";
import type { Eyes, HandShape, Mouth, SariPose } from "./timeline";
import { Kettle } from "./props";

export const SARI = {
  x: 540,
  shoulderY: 778,
  shoulderDx: 63,
  upper: 84,
  fore: 80,
  skin: "#E9B18B",
  cheek: "#E3806C",
  scarf: "#CF5A4E",
  scarfDark: "#9E4A45",
  blouse: "#2E7C86",
  apron: "#EBCB8A",
};

/** IK dua tulang: kembalikan siku. Pilih tekukan yang membuat siku keluar dan turun. */
export const ik = (s: Pt, t: Pt, l1: number, l2: number, outward: number, down = 1): Pt => {
  const dx = t.x - s.x;
  const dy = t.y - s.y;
  const d = Math.min(l1 + l2 - 0.5, Math.max(Math.abs(l1 - l2) + 0.5, Math.hypot(dx, dy)));
  const a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const base = Math.atan2(dy, dx);
  const cands = [base + a, base - a].map((ang) => ({ x: s.x + l1 * Math.cos(ang), y: s.y + l1 * Math.sin(ang) }));
  const score = (e: Pt) => (e.x - s.x) * outward * 0.6 + (e.y - s.y) * down;
  return score(cands[0]) > score(cands[1]) ? cands[0] : cands[1];
};

const headCenter = (p: SariPose): Pt => ({ x: SARI.x + p.hdx, y: 690 - p.lift * 0.45 + p.hdy });

// ------------------------------------------------------------------ wajah
const EyesInk: React.FC<{ eyes: Eyes; look: Pt; brow: number }> = ({ eyes, look, brow }) => {
  const L = { x: -16 + look.x, y: -2 + look.y };
  const R = { x: 16 + look.x, y: -2 + look.y };
  const both = (fn: (e: Pt, side: number) => string) => [fn(L, -1), fn(R, 1)];
  const brows = both((e, s) => `M ${e.x - 8} ${-15 - brow + s * 1} Q ${e.x} ${-20 - brow} ${e.x + 8} ${-15 - brow - s * 1}`);
  let lids: string[] = [];
  let dots: React.ReactNode = null;
  if (eyes === "open" || eyes === "down") {
    const ry = eyes === "down" ? 3.4 : 5.4;
    const oy = eyes === "down" ? 2 : 0;
    dots = (
      <>
        {[L, R].map((e, i) => (
          <g key={i}>
            <ellipse cx={e.x} cy={e.y + oy} rx={4.3} ry={ry} fill={INK} />
            <circle cx={e.x + 1.4} cy={e.y + oy - 1.6} r={1.3} fill="#FFFFFF" />
          </g>
        ))}
      </>
    );
    lids = eyes === "down" ? both((e) => `M ${e.x - 7} ${e.y} Q ${e.x} ${e.y - 3} ${e.x + 7} ${e.y}`) : [];
  } else if (eyes === "wide") {
    dots = (
      <>
        {[L, R].map((e, i) => (
          <g key={i}>
            <ellipse cx={e.x} cy={e.y - 1} rx={8} ry={9.5} fill="#FFFFFF" stroke={INK} strokeWidth={1.8} />
            <circle cx={e.x + look.x * 0.4} cy={e.y - 1} r={3.6} fill={INK} />
          </g>
        ))}
      </>
    );
  } else if (eyes === "bliss") {
    lids = both((e) => `M ${e.x - 7} ${e.y - 1} Q ${e.x} ${e.y + 5} ${e.x + 7} ${e.y - 1}`);
  } else if (eyes === "laugh") {
    lids = both((e) => `M ${e.x - 8} ${e.y + 2} Q ${e.x} ${e.y - 7} ${e.x + 8} ${e.y + 2}`);
  } else {
    // squint: menahan tenaga
    lids = both((e, s) => `M ${e.x - 7 * s} ${e.y - 4} L ${e.x + 3 * s} ${e.y} L ${e.x - 7 * s} ${e.y + 3}`);
  }
  return (
    <g>
      {dots}
      <Ink w={2.6} d={[...lids]} />
      <Ink w={2.2} d={brows} />
    </g>
  );
};

const MouthInk: React.FC<{ m: Mouth; laugh: number }> = ({ m, laugh }) => {
  const y = 23;
  if (m === "o")
    return (
      <g>
        <ellipse cx={0} cy={y + 1} rx={5} ry={6.5} fill="#5B2A26" />
        <Ink w={1.8} d={`M -5 ${y + 1} A 5 6.5 0 1 0 5 ${y + 1} A 5 6.5 0 1 0 -5 ${y + 1}`} />
      </g>
    );
  if (m === "laugh" || m === "grin") {
    const open = m === "laugh" ? 12 + laugh * 2 : 8;
    const d = `M -14 ${y - 2} Q 0 ${y + 1} 14 ${y - 2} Q 10 ${y + open} 0 ${y + open} Q -10 ${y + open} -14 ${y - 2} Z`;
    return (
      <g>
        <path d={d} fill="#6A2A28" />
        <path d={`M -7 ${y + open - 3} Q 0 ${y + open - 9} 7 ${y + open - 3} Q 0 ${y + open} -7 ${y + open - 3} Z`} fill="#E07A70" />
        <path d={`M -11 ${y - 1} Q 0 ${y + 2} 11 ${y - 1} L 10 ${y + 2} Q 0 ${y + 4} -10 ${y + 2} Z`} fill="#FFFFFF" />
        <Ink w={2} d={d} />
      </g>
    );
  }
  const paths: Record<string, string> = {
    calm: `M -7 ${y} Q 0 ${y + 2} 7 ${y}`,
    smile: `M -10 ${y - 2} Q 0 ${y + 7} 10 ${y - 2}`,
    press: `M -9 ${y + 1} Q -4 ${y - 1} 0 ${y + 1} Q 4 ${y + 3} 9 ${y}`,
  };
  return <Ink w={2.4} d={paths[m]} />;
};

/** Badan, celemek, kerudung, kepala. Digambar di belakang meja. */
export const SariBody: React.FC<{ p: SariPose }> = ({ p }) => {
  const sy = SARI.shoulderY - p.lift;
  const x = SARI.x;
  const h = headCenter(p);
  return (
    <g>
      {/* badan berbaju */}
      <Part k="wb">
        <path
          d={`M ${x - 80} ${sy + 34} Q ${x - 78} ${sy - 6} ${x - 44} ${sy - 14} L ${x + 44} ${sy - 14} Q ${x + 78} ${sy - 6} ${x + 80} ${sy + 34} L ${x + 74} 905 L ${x - 74} 905 Z`}
          fill={SARI.blouse}
        />
      </Part>
      {/* celemek */}
      <Part k="wb" thin>
        <path d={`M ${x - 36} ${sy + 34} L ${x + 36} ${sy + 34} L ${x + 44} 905 L ${x - 44} 905 Z`} fill={SARI.apron} />
      </Part>
      <Ink w={1.6} o={0.7} d={[`M ${x - 36} ${sy + 34} L ${x - 24} ${sy - 10}`, `M ${x + 36} ${sy + 34} L ${x + 24} ${sy - 10}`]} />
      <Wash k="wb" o={0.7}>
        <path d={`M ${x - 22} ${sy + 60} L ${x + 22} ${sy + 60} L ${x + 22} ${sy + 66} L ${x - 22} ${sy + 66} Z`} fill="#C9724F" />
      </Wash>
      {/* kepala + kerudung, miring di leher */}
      <g transform={`rotate(${p.tilt} ${h.x} ${h.y + 50})`}>
        <g transform={`translate(${h.x} ${h.y})`}>
          {/* kerudung menjuntai sampai bahu */}
          <Part k="wb">
            <path
              d={`M -57 -6 C -62 -76 62 -76 57 -6 C 62 36 84 ${70 + p.lift * 0.5} 88 ${112 + p.lift * 0.55} Q 0 ${142 + p.lift * 0.55} -88 ${112 + p.lift * 0.55} C -84 ${70 + p.lift * 0.5} -62 36 -57 -6 Z`}
              fill={SARI.scarf}
            />
          </Part>
          <Ink w={1.6} o={0.6} d={[`M -40 ${96 + p.lift * 0.5} Q -20 ${110 + p.lift * 0.5} -6 ${118 + p.lift * 0.5}`, `M 44 ${92 + p.lift * 0.5} Q 30 ${108 + p.lift * 0.5} 16 ${116 + p.lift * 0.5}`]} />
          {/* wajah */}
          <Part k="wb">
            <ellipse cx={0} cy={4} rx={39} ry={45} fill={SARI.skin} />
          </Part>
          {/* pinggir kerudung menutup dahi */}
          <Part k="wb" thin>
            <path d="M -42 -14 C -38 -50 38 -50 42 -14 C 30 -34 -30 -34 -42 -14 Z" fill={SARI.scarf} />
          </Part>
          {/* pipi merona */}
          <Wash k="ws" o={0.8}>
            <ellipse cx={-24} cy={14} rx={9} ry={6} fill={SARI.cheek} />
            <ellipse cx={24} cy={14} rx={9} ry={6} fill={SARI.cheek} />
          </Wash>
          <Ink w={1.8} o={0.8} d={`M ${2 + p.look.x * 0.3} 4 Q ${6 + p.look.x * 0.3} 12 ${1 + p.look.x * 0.3} 13`} />
          <EyesInk eyes={p.eyes} look={p.look} brow={p.brow} />
          <MouthInk m={p.mouth} laugh={p.laugh} />
          {/* lipatan kerudung di bawah dagu */}
          <Ink w={2} o={0.85} d="M -30 46 Q 0 62 30 46" />
        </g>
      </g>
      {/* garis kaget */}
      {p.eyes === "wide" && p.lift > 6 ? (
        <Ink w={2.4} d={[`M ${h.x - 66} ${h.y - 52} l -12 -12`, `M ${h.x - 72} ${h.y - 30} l -16 -4`, `M ${h.x + 66} ${h.y - 52} l 12 -12`, `M ${h.x + 72} ${h.y - 30} l 16 -4`]} />
      ) : null}
    </g>
  );
};

// ------------------------------------------------------------------ tangan
/** Tangan dalam ruang lokal: x+ searah lengan bawah, pergelangan di (0,0). */
const Hand: React.FC<{ at: Pt; ang: number; shape: HandShape; side: number }> = ({ at, ang, shape, side }) => {
  const deg = (ang * 180) / Math.PI;
  const flip = side; // ibu jari di sisi atas lengan untuk tangan kanan layar
  // telapak + empat jari (elips) + ibu jari; garis tinta memisahkan jari
  const fingers = (len: number, curl: number) =>
    [-7.4, -2.5, 2.5, 7.2].map((y, i) => {
      const l = len * [0.9, 1, 0.96, 0.8][i];
      const cx = 16 + l / 2;
      return <ellipse key={i} cx={cx} cy={y + curl * (i - 1.5) * 0.3} rx={l / 2 + 2} ry={3.3} fill={SARI.skin} transform={`rotate(${curl} 16 ${y})`} />;
    });
  let body: React.ReactNode;
  let lines: string[] = [];
  if (shape === "grip") {
    body = <path d={`M 2 -11 C 14 -15 26 -12 27 0 C 28 12 16 15 3 11 Z`} fill={SARI.skin} />;
    lines = ["M 22 -9 Q 17 -3 22 2", "M 16 -11 Q 11 -3 16 6"];
  } else {
    const len = shape === "rest" ? 16 : shape === "stroke" ? 18 : 17;
    const curl = shape === "stroke" ? 14 : shape === "rest" ? 6 : 0;
    body = (
      <>
        <ellipse cx={10} cy={0} rx={12} ry={10.5} fill={SARI.skin} />
        {fingers(len, curl)}
      </>
    );
    lines = ["M 18 -5 l 9 0.6", "M 18 0 l 10 0.4", "M 18 5 l 9 0.2"].map((l) => l);
  }
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${deg}) scale(1 ${flip})`}>
      <Part k="wb" thin>
        {body}
      </Part>
      <Ink w={1.4} o={0.8} d={lines} />
      {/* ibu jari (terselip di bawah telapak saat mengelus) */}
      {shape !== "stroke" ? (
        <Part k="wb" thin>
          <path d="M 7 -9 C 9 -16 16 -18 19 -14 C 19 -11 15 -10 13 -8 Z" fill={SARI.skin} />
        </Part>
      ) : null}
    </g>
  );
};

const Arm: React.FC<{ s: Pt; t: Pt; outward: number; shape: HandShape; side: number }> = ({ s, t, outward, shape, side }) => {
  let e: Pt;
  let w: Pt;
  let ha: number;
  if (shape === "stroke") {
    // mengelus: pergelangan menekuk, telapak rebah di atas kepala, jari ke depan-bawah
    ha = 0.32;
    const wt = { x: t.x - Math.cos(ha) * 14, y: t.y - Math.sin(ha) * 14 };
    e = ik(s, wt, SARI.upper, SARI.fore - 14, outward, 0.2);
    const fa = Math.atan2(wt.y - e.y, wt.x - e.x);
    const reach = Math.min(SARI.fore - 14, Math.hypot(wt.x - e.x, wt.y - e.y));
    w = { x: e.x + Math.cos(fa) * reach, y: e.y + Math.sin(fa) * reach };
  } else {
    e = ik(s, t, SARI.upper, SARI.fore, outward, 1);
    // pergelangan = ujung lengan bawah dikurangi panjang telapak
    const fa = Math.atan2(t.y - e.y, t.x - e.x);
    const reach = Math.min(SARI.fore, Math.hypot(t.x - e.x, t.y - e.y));
    w = { x: e.x + Math.cos(fa) * (reach - 14), y: e.y + Math.sin(fa) * (reach - 14) };
    ha = fa;
  }
  const sleeve = `M ${s.x} ${s.y} L ${e.x} ${e.y} L ${w.x} ${w.y}`;
  return (
    <g>
      <Part k="wb">
        <path d={sleeve} fill="none" stroke={SARI.blouse} strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" />
      </Part>
      <Ink w={1.4} o={0.55} d={`M ${e.x - 6} ${e.y - 4} q 6 4 12 0`} />
      <Hand at={w} ang={ha} shape={shape} side={side} />
    </g>
  );
};

/** Ujung jari yang melingkar ke sisi luar papan saat mendorong: terlihat dari jalan, di depan papan. */
export const FlapFingers: React.FC<{ ey: number; o: number }> = ({ ey, o }) => (
  <g opacity={o}>
    <Part k="wb" thin>
      {[474, 606].map((x) => (
        <g key={x}>
          {[-12, -4, 4, 12].map((dx) => (
            <ellipse key={dx} cx={x + dx * 1.2} cy={ey + 2} rx={5.4} ry={8} fill={SARI.skin} />
          ))}
        </g>
      ))}
    </Part>
  </g>
);

/** Dua lengan + teko di tangan kanan bila sedang dipegang. Digambar di depan meja. */
export const SariArms: React.FC<{ p: SariPose; kettle: { held: boolean; tilt: number } }> = ({ p, kettle }) => {
  const sy = SARI.shoulderY - p.lift;
  const sR = { x: SARI.x - SARI.shoulderDx, y: sy };
  const sL = { x: SARI.x + SARI.shoulderDx, y: sy };
  return (
    <g>
      {kettle.held ? <Kettle at={p.handR} tilt={kettle.tilt} /> : null}
      <Arm s={sR} t={p.handR} outward={-1} shape={p.shapeR} side={1} />
      <Arm s={sL} t={p.handL} outward={1} shape={p.shapeL} side={-1} />
    </g>
  );
};
