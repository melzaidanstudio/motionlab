/**
 * Tokoh manusia buku cerita, siap dipakai ulang: anak atau dewasa, ukuran dari `Build`.
 *
 * - Semua sendi dihitung di `joints()` dari Pose: titik tanah, condong badan, sasaran telapak tangan
 *   dan telapak kaki. Lengan & kaki = IK dua tulang, jadi tangan tepat di benda yang dipegang.
 * - Lengan PENDEK dan berbentuk: lengan atas meruncing ke siku yang bulat, lengan bawah meruncing ke
 *   pergelangan, lalu telapak. Siku jatuh kira-kira setinggi pinggang saat lengan tergantung.
 * - Tepat dua lengan dan dua kaki. Untuk pelukan, lengan bisa disembunyikan (hideArm) lalu digambar
 *   sendiri di lapisan lain dengan <PersonArm> memakai sendi yang sama, tidak pernah dobel.
 */
import React from "react";
import { INK, Ink, Part, Wash, type Pt } from "./paint";
import { add, angOf, dist, hash, ik, polar, rot, sub } from "./motion";

export type Build = {
  /** semua ukuran relatif ke titik tanah (y negatif = ke atas) */
  headY: number;
  headRx: number;
  headRy: number;
  shoulderY: number;
  shoulderW: number;
  hipY: number;
  hipW: number;
  upper: number;
  fore: number;
  hand: number;
  armW: number;
  elbowW: number;
  wristW: number;
  thigh: number;
  shin: number;
  legW: number;
  kneeW: number;
  ankleW: number;
  foot: number;
  skin: string;
  cheek: string;
  hair: string;
  /** "hijab": `hair` dipakai sebagai warna kerudung */
  hairStyle: "pigtails" | "short" | "hijab";
  top: string;
  /** panjang lengan baju, pecahan lengan atas (0 = tanpa lengan, 1 = sampai siku) */
  sleeve: number;
  bottom: string;
  bottomStyle: "skirt" | "trousers";
  sock?: string;
  shoe: string;
  /** dasi/kerah warna */
  accent?: string;
  mustache?: boolean;
  /** setengah lebar leher (default headRx * 0.17) */
  neckW?: number;
};

export type Eyes = "open" | "wide" | "sad" | "happy" | "closed" | "determined";
export type Mouth = "calm" | "smile" | "grin" | "frown" | "wobble" | "o" | "set";
export type HandShape = "open" | "fist" | "spread";

export type Pose = {
  /** titik tanah di antara kaki */
  x: number;
  y: number;
  /** naik-turun pinggul (negatif = naik) */
  bob?: number;
  /** condong badan (derajat, + = ke kanan layar) */
  lean?: number;
  /** -1 menghadap kiri .. 0 depan .. 1 kanan (wajah & sepatu bergeser) */
  facing?: number;
  tilt?: number;
  look?: Pt;
  eyes: Eyes;
  mouth: Mouth;
  /** alis: + naik */
  brow?: number;
  /** telapak tangan di dunia: [lengan kiri layar, lengan kanan layar] */
  hands: [Pt, Pt];
  /** arah telapak (derajat) bila ingin ditentukan; default searah lengan bawah */
  handAng?: [number | null, number | null];
  shapes?: [HandShape, HandShape];
  /** arah siku yang disukai */
  elbow?: [Pt, Pt];
  /** telapak kaki di tanah (titik di bawah pergelangan) */
  feet: [Pt, Pt];
  /** sudut sepatu (derajat), mis. jinjit saat berlari */
  footAng?: [number, number];
  knee?: [Pt, Pt];
  armBehind?: [boolean, boolean];
  hideArm?: [boolean, boolean];
  /** basah kuyup 0..1: noda gelap di baju, rambut lepek, tetes air */
  wet?: number;
  /** ayunan kuncir (derajat) */
  swing?: number;
  /** rok berkibar (-1..1) */
  flutter?: number;
  /** air mata 0..1 */
  tear?: number;
  /** nomor frame untuk tetes air */
  f?: number;
};

export type Joints = {
  hip: Pt;
  neck: Pt;
  head: Pt;
  sh: [Pt, Pt];
  arms: { s: Pt; e: Pt; w: Pt; ha: number }[];
  legs: { h: Pt; k: Pt; a: Pt; sole: Pt }[];
};

export const joints = (b: Build, p: Pose): Joints => {
  const lean = p.lean ?? 0;
  const facing = p.facing ?? 0;
  const hip = { x: p.x, y: p.y + b.hipY + (p.bob ?? 0) };
  /* dilihat dari samping, pinggul menyempit supaya kaki tidak menyilang */
  const hipW = b.hipW * (1 - Math.min(1, Math.abs(facing)) * 0.75);
  const W = (lx: number, ly: number) => add(hip, rot({ x: lx, y: ly }, lean));
  const shy = b.shoulderY - b.hipY;
  const sh: [Pt, Pt] = [W(-b.shoulderW / 2, shy), W(b.shoulderW / 2, shy)];
  const neck = W(0, shy - 4);
  const head = W(0, b.headY - b.hipY);
  const arms = [0, 1].map((i) => {
    const s = sh[i];
    const t = p.hands[i];
    const side = i === 0 ? -1 : 1;
    const given = p.handAng?.[i];
    const pre = given != null ? (given * Math.PI) / 180 : angOf(s, t);
    const wt = polar(t, pre + Math.PI, b.hand * 0.5);
    const e = ik(s, wt, b.upper, b.fore, p.elbow?.[i] ?? { x: side * 0.6, y: 1 });
    const fa = angOf(e, wt);
    const w = polar(e, fa, Math.min(b.fore, dist(e, wt)));
    const ha = given != null ? pre : fa;
    return { s, e, w, ha };
  });
  const hips: [Pt, Pt] = [W(-hipW / 2, 0), W(hipW / 2, 0)];
  const legs = [0, 1].map((i) => {
    const h = hips[i];
    const sole = p.feet[i];
    const a = { x: sole.x, y: sole.y - b.foot * 0.45 };
    const k = ik(h, a, b.thigh, b.shin, p.knee?.[i] ?? { x: facing * 0.8 + (i === 0 ? -0.15 : 0.15), y: -0.1 });
    const aa = polar(k, angOf(k, a), Math.min(b.shin, dist(k, a)));
    return { h, k, a: aa, sole: { x: aa.x, y: aa.y + b.foot * 0.45 } };
  });
  return { hip, neck, head, sh, arms, legs };
};

/** Bentuk meruncing berujung bulat dari a (setengah lebar wa) ke b (wb). */
export const limb = (a: Pt, b: Pt, wa: number, wb: number): string => {
  const L = dist(a, b) || 1;
  const nx = -(b.y - a.y) / L;
  const ny = (b.x - a.x) / L;
  return `M ${a.x + nx * wa} ${a.y + ny * wa} L ${b.x + nx * wb} ${b.y + ny * wb} A ${wb} ${wb} 0 0 0 ${b.x - nx * wb} ${b.y - ny * wb} L ${a.x - nx * wa} ${a.y - ny * wa} A ${wa} ${wa} 0 0 0 ${a.x + nx * wa} ${a.y + ny * wa} Z`;
};

/** Lengan bawah sedikit menggembung di dekat siku: dua ruas meruncing. */
const forearm = (e: Pt, w: Pt, we: number, ww: number): string => {
  const m = { x: e.x + (w.x - e.x) * 0.3, y: e.y + (w.y - e.y) * 0.3 };
  return `${limb(e, m, we, we * 1.06)} ${limb(m, w, we * 1.06, ww)}`;
};

// ------------------------------------------------------------------ tangan
const Hand: React.FC<{ b: Build; at: Pt; ang: number; shape: HandShape; side: number }> = ({ b, at, ang, shape, side }) => {
  const L = b.hand;
  const hw = b.wristW * 1.15;
  const deg = (ang * 180) / Math.PI;
  let body: React.ReactNode;
  let lines: string[] = [];
  if (shape === "fist") {
    body = <ellipse cx={L * 0.42} cy={0} rx={L * 0.5} ry={hw * 1.15} />;
    lines = [`M ${L * 0.7} ${-hw * 0.5} q ${-L * 0.12} ${hw * 0.5} 0 ${hw * 0.9}`];
  } else if (shape === "spread") {
    body = (
      <>
        <ellipse cx={L * 0.34} cy={0} rx={L * 0.38} ry={hw * 1.05} />
        {[-0.75, -0.25, 0.25, 0.7].map((k, i) => (
          <path key={i} d={limb({ x: L * 0.5, y: hw * k * 0.8 }, { x: L * (i === 3 ? 0.98 : 1.12), y: hw * k * 1.7 }, hw * 0.3, hw * 0.24)} />
        ))}
      </>
    );
  } else {
    body = (
      <path
        d={`M 0 ${-hw} C ${L * 0.45} ${-hw * 1.3} ${L * 1.02} ${-hw * 1.05} ${L * 1.04} 0 C ${L * 1.02} ${hw * 1.05} ${L * 0.45} ${hw * 1.3} 0 ${hw} Z`}
      />
    );
    lines = [
      `M ${L * 0.62} ${-hw * 0.38} L ${L * 0.98} ${-hw * 0.32}`,
      `M ${L * 0.62} ${hw * 0.3} L ${L * 0.98} ${hw * 0.3}`,
    ];
  }
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${deg}) scale(1 ${side})`}>
      <Part k="wb" thin>
        <g fill={b.skin}>
          {body}
          {/* ibu jari */}
          <ellipse cx={L * 0.32} cy={-hw * 1.02} rx={L * 0.26} ry={hw * 0.42} transform={`rotate(-32 ${L * 0.32} ${-hw * 1.02})`} />
        </g>
      </Part>
      {lines.length ? <Ink w={1.3} o={0.75} d={lines} /> : null}
    </g>
  );
};

/** Satu lengan dari sendi yang sudah dihitung. Pakai juga untuk menggambar lengan di lapisan lain. */
export const PersonArm: React.FC<{ b: Build; j: Joints; i: 0 | 1; p: Pose }> = ({ b, j, i, p }) => {
  const { s, e, w, ha } = j.arms[i];
  const shape = p.shapes?.[i] ?? "open";
  const side = i === 0 ? -1 : 1;
  const sl = { x: s.x + (e.x - s.x) * b.sleeve, y: s.y + (e.y - s.y) * b.sleeve };
  return (
    <g>
      <Part k="wb">
        <path d={`${limb(s, e, b.armW, b.elbowW)} ${forearm(e, w, b.elbowW * 0.95, b.wristW)}`} fill={b.skin} />
      </Part>
      {/* siku: lipatan kecil */}
      <Ink w={1.2} o={0.5} d={`M ${e.x - b.elbowW * 0.5} ${e.y + 1} q ${b.elbowW * 0.5} ${b.elbowW * 0.4} ${b.elbowW} 0`} />
      {b.sleeve > 0 ? (
        <Part k="wb">
          <path d={limb({ x: s.x, y: s.y - 2 }, sl, b.armW * 1.1, b.armW * 1.04)} fill={b.top} />
        </Part>
      ) : null}
      {p.wet ? (
        <Wash k="ws" o={0.5 * p.wet}>
          <path d={limb(s, sl, b.armW * 0.9, b.armW * 0.7)} fill="#2E3A5A" />
        </Wash>
      ) : null}
      <Hand b={b} at={w} ang={ha} shape={shape} side={side * -1} />
    </g>
  );
};

// ------------------------------------------------------------------ kaki
const Leg: React.FC<{ b: Build; j: Joints; i: 0 | 1; p: Pose }> = ({ b, j, i, p }) => {
  const { h, k, a, sole } = j.legs[i];
  const facing = p.facing ?? 0;
  const dir = Math.abs(facing) > 0.2 ? Math.sign(facing) : i === 0 ? -0.4 : 0.4;
  const fa = p.footAng?.[i] ?? 0;
  const trouser = b.bottomStyle === "trousers";
  const col = trouser ? b.bottom : b.skin;
  const sockTop = { x: a.x + (k.x - a.x) * 0.35, y: a.y + (k.y - a.y) * 0.35 };
  return (
    <g>
      <Part k="wb">
        <path d={`${limb(h, k, b.legW, b.kneeW)} ${limb(k, a, b.kneeW, b.ankleW)}`} fill={col} />
      </Part>
      {b.sock ? (
        <Part k="wb" thin>
          <path d={limb(sockTop, a, b.ankleW * 1.12, b.ankleW * 1.08)} fill={b.sock} />
        </Part>
      ) : null}
      {/* sepatu */}
      <g transform={`rotate(${fa} ${sole.x} ${sole.y})`}>
        <Part k="wb" thin>
          <path
            d={`M ${sole.x - dir * b.foot * 0.35} ${sole.y} C ${sole.x - dir * b.foot * 0.45} ${sole.y - b.foot * 0.62} ${sole.x + dir * b.foot * 0.3} ${sole.y - b.foot * 0.7} ${sole.x + dir * b.foot * 0.75} ${sole.y - b.foot * 0.25} C ${sole.x + dir * b.foot * 0.95} ${sole.y - b.foot * 0.08} ${sole.x + dir * b.foot * 0.85} ${sole.y + 2} ${sole.x + dir * b.foot * 0.6} ${sole.y + 2} Z`}
            fill={b.shoe}
          />
        </Part>
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ wajah
const Face: React.FC<{ b: Build; p: Pose }> = ({ b, p }) => {
  const rx = b.headRx;
  const ry = b.headRy;
  const fx = (p.facing ?? 0) * rx * 0.22;
  const lk = p.look ?? { x: 0, y: 0 };
  const ey = ry * 0.1;
  const ex = rx * 0.36;
  const er = rx * 0.105;
  const E = [
    { x: fx - ex + lk.x, y: ey + lk.y },
    { x: fx + ex + lk.x, y: ey + lk.y },
  ];
  const brow = p.brow ?? 0;
  // alis: tinggi dalam & luar menurut ekspresi
  const inner = p.eyes === "sad" ? 7 : p.eyes === "determined" ? -6 : p.eyes === "wide" ? 4 : 0;
  const by = ey - er * 2.6 - brow;
  const brows = E.map((e, i) => {
    const s = i === 0 ? -1 : 1;
    const ox = e.x + s * er * 1.4;
    const ix = e.x - s * er * 1.1;
    return `M ${ox} ${by + 2} Q ${(ox + ix) / 2} ${by - 3 - inner * 0.3} ${ix} ${by - inner}`;
  });
  let eyes: React.ReactNode = null;
  let lids: string[] = [];
  if (p.eyes === "open" || p.eyes === "sad" || p.eyes === "determined") {
    const ryE = p.eyes === "sad" ? er * 1.15 : er * 1.35;
    const oy = p.eyes === "sad" ? er * 0.4 : 0;
    eyes = E.map((e, i) => (
      <g key={i}>
        <ellipse cx={e.x} cy={e.y + oy} rx={er} ry={ryE} fill={INK} />
        <circle cx={e.x + er * 0.35} cy={e.y + oy - er * 0.45} r={er * 0.34} fill="#FFFFFF" />
      </g>
    ));
    if (p.eyes === "sad")
      lids = E.map((e, i) => {
        const s = i === 0 ? -1 : 1;
        return `M ${e.x + s * er * 1.5} ${e.y - er * 0.5} Q ${e.x} ${e.y - er * 1.2} ${e.x - s * er * 1.4} ${e.y - er * 1.5}`;
      });
    if (p.eyes === "determined")
      lids = E.map((e, i) => {
        const s = i === 0 ? -1 : 1;
        return `M ${e.x + s * er * 1.5} ${e.y - er * 1.5} L ${e.x - s * er * 1.4} ${e.y - er * 0.7}`;
      });
  } else if (p.eyes === "wide") {
    eyes = E.map((e, i) => (
      <g key={i}>
        <ellipse cx={e.x} cy={e.y - er * 0.2} rx={er * 1.7} ry={er * 2} fill="#FFFFFF" stroke={INK} strokeWidth={er * 0.35} />
        <circle cx={e.x + lk.x * 0.3} cy={e.y - er * 0.1 + lk.y * 0.3} r={er * 0.85} fill={INK} />
      </g>
    ));
  } else if (p.eyes === "happy") {
    lids = E.map((e) => `M ${e.x - er * 1.6} ${e.y + er * 0.5} Q ${e.x} ${e.y - er * 1.6} ${e.x + er * 1.6} ${e.y + er * 0.5}`);
  } else {
    lids = E.map((e) => `M ${e.x - er * 1.6} ${e.y - er * 0.2} Q ${e.x} ${e.y + er * 1.3} ${e.x + er * 1.6} ${e.y - er * 0.2}`);
  }
  const my = ry * 0.5;
  const mw = rx * 0.25;
  const mx = fx * 1.05;
  let mouth: React.ReactNode;
  if (p.mouth === "grin" || p.mouth === "o") {
    const d =
      p.mouth === "grin"
        ? `M ${mx - mw * 1.2} ${my - 3} Q ${mx} ${my + 1} ${mx + mw * 1.2} ${my - 3} Q ${mx + mw} ${my + mw * 1.2} ${mx} ${my + mw * 1.2} Q ${mx - mw} ${my + mw * 1.2} ${mx - mw * 1.2} ${my - 3} Z`
        : `M ${mx - mw * 0.45} ${my + 2} A ${mw * 0.45} ${mw * 0.6} 0 1 0 ${mx + mw * 0.45} ${my + 2} A ${mw * 0.45} ${mw * 0.6} 0 1 0 ${mx - mw * 0.45} ${my + 2}`;
    mouth = (
      <g>
        <path d={d} fill="#6A2A28" />
        {p.mouth === "grin" ? (
          <path d={`M ${mx - mw * 0.55} ${my + mw * 1.0} Q ${mx} ${my + mw * 0.5} ${mx + mw * 0.55} ${my + mw * 1.0} Q ${mx} ${my + mw * 1.2} ${mx - mw * 0.55} ${my + mw * 1.0} Z`} fill="#E07A70" />
        ) : null}
        <Ink w={1.8} d={d} />
      </g>
    );
  } else {
    const paths: Record<string, string> = {
      calm: `M ${mx - mw * 0.6} ${my} Q ${mx} ${my + 2} ${mx + mw * 0.6} ${my}`,
      smile: `M ${mx - mw} ${my - 3} Q ${mx} ${my + mw * 0.75} ${mx + mw} ${my - 3}`,
      frown: `M ${mx - mw * 0.8} ${my + 5} Q ${mx} ${my - mw * 0.45} ${mx + mw * 0.8} ${my + 5}`,
      wobble: `M ${mx - mw * 0.85} ${my + 5} Q ${mx - mw * 0.45} ${my - 2} ${mx} ${my + 2} Q ${mx + mw * 0.45} ${my + 6} ${mx + mw * 0.85} ${my + 3}`,
      set: `M ${mx - mw * 0.7} ${my + 2} L ${mx + mw * 0.7} ${my + 1}`,
    };
    mouth = <Ink w={2.6} d={paths[p.mouth]} />;
  }
  const tear = p.tear ?? 0;
  return (
    <g>
      {/* pipi */}
      <Wash k="ws" o={0.8}>
        <ellipse cx={fx - rx * 0.56} cy={ry * 0.36} rx={rx * 0.2} ry={rx * 0.13} fill={b.cheek} />
        <ellipse cx={fx + rx * 0.56} cy={ry * 0.36} rx={rx * 0.2} ry={rx * 0.13} fill={b.cheek} />
      </Wash>
      {eyes}
      {lids.length ? <Ink w={2.5} d={lids} /> : null}
      <Ink w={2.1} d={brows} />
      {/* hidung */}
      <Ink w={1.7} o={0.75} d={`M ${fx + (p.facing ?? 0) * 3 + 1} ${ry * 0.22} q ${3 + (p.facing ?? 0) * 3} ${ry * 0.1} -1 ${ry * 0.13}`} />
      {b.mustache ? (
        <Ink w={1} fill={b.hair}
          d={`M ${mx - mw * 1.05} ${my - 4} Q ${mx} ${my - 15} ${mx + mw * 1.05} ${my - 4} Q ${mx} ${my - 8} ${mx - mw * 1.05} ${my - 4} Z`}
        />
      ) : null}
      {mouth}
      {tear > 0 ? (
        <Wash k="wb" o={0.85 * Math.min(1, tear * 2)}>
          <path
            d={`M ${E[1].x + er * 1.2} ${ey + er + tear * ry * 0.35} q ${-er * 0.8} ${er * 1.6} 0 ${er * 2} q ${er * 0.8} ${-er * 0.4} 0 ${-er * 2} Z`}
            fill="#9CC2E6"
          />
        </Wash>
      ) : null}
    </g>
  );
};

const Head: React.FC<{ b: Build; p: Pose; j: Joints }> = ({ b, p, j }) => {
  const rx = b.headRx;
  const ry = b.headRy;
  const fx = (p.facing ?? 0) * rx * 0.12;
  const wet = p.wet ?? 0;
  const sw = p.swing ?? 0;
  const neckTop = { x: j.head.x, y: j.head.y + ry * 0.7 };
  return (
    <g transform={`rotate(${p.tilt ?? 0} ${j.neck.x} ${j.neck.y})`}>
      {/* leher */}
      <Part k="wb" thin>
        <path d={limb(j.neck, neckTop, b.neckW ?? rx * 0.17, (b.neckW ?? rx * 0.17) * 1.1)} fill={b.skin} />
      </Part>
      <g transform={`translate(${j.head.x} ${j.head.y})`}>
        {b.hairStyle === "pigtails" ? (
          <Part k="wb">
            <g fill={b.hair}>
              {[-1, 1].map((s) => (
                <ellipse
                  key={s}
                  cx={s * (rx + 10)}
                  cy={ry * 0.05}
                  rx={rx * 0.24}
                  ry={rx * 0.42 * (1 - wet * 0.15)}
                  transform={`rotate(${s * (24 - wet * 14) + sw} ${s * (rx - 4)} ${-ry * 0.25})`}
                />
              ))}
            </g>
          </Part>
        ) : null}
        {b.hairStyle === "hijab" ? (
          <Part k="wb">
            <path
              d={`M ${-rx * 1.12} -6 C ${-rx * 1.2} ${-ry * 1.45} ${rx * 1.2} ${-ry * 1.45} ${rx * 1.12} -6 C ${rx * 1.2} ${ry * 0.6} ${rx * 1.5} ${ry * 1.3} ${rx * 1.6} ${ry * 1.9} Q 0 ${ry * 2.3} ${-rx * 1.6} ${ry * 1.9} C ${-rx * 1.5} ${ry * 1.3} ${-rx * 1.2} ${ry * 0.6} ${-rx * 1.12} -6 Z`}
              fill={b.hair}
            />
          </Part>
        ) : (
          <Part k="wb" thin>
            <g fill={b.skin}>
              <ellipse cx={-rx * 0.97 + fx} cy={ry * 0.12} rx={rx * 0.13} ry={rx * 0.19} />
              <ellipse cx={rx * 0.97 + fx} cy={ry * 0.12} rx={rx * 0.13} ry={rx * 0.19} />
            </g>
          </Part>
        )}
        <Part k="wb">
          <ellipse cx={0} cy={0} rx={rx} ry={ry} fill={b.skin} />
        </Part>
        <Face b={b} p={p} />
        {/* rambut */}
        <Part k="wb">
          {b.hairStyle === "pigtails" ? (
            <path
              d={`M ${-rx - 4} 8 C ${-rx - 8} ${-ry * 1.25} ${rx + 8} ${-ry * 1.25} ${rx + 4} 8 C ${rx - 2} -10 ${rx * 0.75 + fx} ${-ry * 0.3} ${rx * 0.5 + fx} ${-ry * 0.36} Q ${rx * 0.25 + fx} ${-ry * 0.16} ${fx} ${-ry * 0.34} Q ${-rx * 0.25 + fx} ${-ry * 0.16} ${-rx * 0.5 + fx} ${-ry * 0.36} C ${-rx * 0.75 + fx} ${-ry * 0.3} ${-rx + 2} -10 ${-rx - 4} 8 Z`}
              fill={b.hair}
            />
          ) : b.hairStyle === "hijab" ? (
            <path
              d={`M ${-rx * 1.05} ${-ry * 0.2} C ${-rx * 0.95} ${-ry * 0.98} ${rx * 0.95} ${-ry * 0.98} ${rx * 1.05} ${-ry * 0.2} C ${rx * 0.75} ${-ry * 0.6} ${-rx * 0.75} ${-ry * 0.6} ${-rx * 1.05} ${-ry * 0.2} Z`}
              fill={b.hair}
            />
          ) : (
            <path
              d={`M ${-rx - 3} ${-ry * 0.05} C ${-rx - 6} ${-ry * 1.3} ${rx + 6} ${-ry * 1.3} ${rx + 3} ${-ry * 0.05} C ${rx - 4} ${-ry * 0.4} ${rx * 0.6 + fx} ${-ry * 0.5} ${rx * 0.3 + fx} ${-ry * 0.55} Q ${fx} ${-ry * (0.48 - wet * 0.12)} ${-rx * 0.35 + fx} ${-ry * 0.58} C ${-rx * 0.7 + fx} ${-ry * 0.55} ${-rx + 4} ${-ry * 0.4} ${-rx - 3} ${-ry * 0.05} Z`}
              fill={b.hair}
            />
          )}
        </Part>
        {b.hairStyle === "pigtails" ? (
          <Part k="wb" thin>
            <g fill={b.accent ?? "#C8463E"}>
              <circle cx={-rx + 2} cy={-ry * 0.22} r={rx * 0.1} />
              <circle cx={rx - 2} cy={-ry * 0.22} r={rx * 0.1} />
            </g>
          </Part>
        ) : null}
        <Ink w={1.6} o={0.6} d={`M ${-rx * 0.5 + fx} ${-ry * 0.82} Q ${fx} ${-ry * 1.0} ${rx * 0.5 + fx} ${-ry * 0.82}`} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ badan
const Torso: React.FC<{ b: Build; p: Pose; j: Joints }> = ({ b, p, j }) => {
  const hs = b.shoulderW / 2;
  const sh = b.hipY - b.shoulderY;
  const lean = p.lean ?? 0;
  const fl = (p.flutter ?? 0) * 8;
  const wet = p.wet ?? 0;
  const shirtBottom = b.bottomStyle === "skirt" ? -sh * 0.12 : sh * 0.08;
  const top = `M ${-hs * 0.55} ${-sh - 4} L ${hs * 0.55} ${-sh - 4} Q ${hs + 4} ${-sh} ${hs} ${-sh + 26} L ${hs * 0.84} ${shirtBottom} Q 0 ${shirtBottom + 6} ${-hs * 0.84} ${shirtBottom} L ${-hs} ${-sh + 26} Q ${-hs - 4} ${-sh} ${-hs * 0.55} ${-sh - 4} Z`;
  return (
    <g transform={`translate(${j.hip.x} ${j.hip.y}) rotate(${lean})`}>
      {b.bottomStyle === "trousers" ? (
        <Part k="wb">
          <path d={`M ${-b.hipW / 2 - b.legW} ${-sh * 0.15} L ${b.hipW / 2 + b.legW} ${-sh * 0.15} L ${b.hipW / 2 + b.legW} ${b.legW * 0.8} Q 0 ${b.legW * 1.4} ${-b.hipW / 2 - b.legW} ${b.legW * 0.8} Z`} fill={b.bottom} />
        </Part>
      ) : null}
      <Part k="wb">
        <path d={top} fill={b.top} />
      </Part>
      {/* kerah */}
      <Ink w={1.8} o={0.85} d={[`M ${-hs * 0.32} ${-sh - 3} L 0 ${-sh + 16} L ${hs * 0.32} ${-sh - 3}`]} />
      {b.bottomStyle === "trousers" ? (
        <Ink w={1.6} o={0.6} d={[`M 0 ${-sh + 16} L 0 ${shirtBottom}`]} dash="2 9" />
      ) : null}
      {b.accent && b.bottomStyle === "skirt" ? (
        <Part k="wb" thin>
          <path d={`M -6 ${-sh + 8} L 6 ${-sh + 8} L 4 ${-sh + 34} L 0 ${-sh + 40} L -4 ${-sh + 34} Z`} fill={b.accent} />
        </Part>
      ) : null}
      {/* saku */}
      <Ink w={1.4} o={0.55} d={`M ${hs * 0.25} ${-sh * 0.6} l ${hs * 0.38} 0 l 0 ${hs * 0.3}`} />
      {wet > 0 ? (
        <Wash k="wa" o={0.55 * wet} blend="multiply">
          <path d={`M ${-hs} ${-sh + 10} Q 0 ${-sh - 10} ${hs} ${-sh + 10} L ${hs * 0.9} ${-sh * 0.62} Q ${hs * 0.2} ${-sh * 0.5} ${-hs * 0.1} ${-sh * 0.68} Q ${-hs * 0.5} ${-sh * 0.5} ${-hs * 0.9} ${-sh * 0.6} Z`} fill="#56607E" />
        </Wash>
      ) : null}
      {b.bottomStyle === "skirt" ? (
        <>
          <Part k="wb">
            <path d={`M ${-hs * 0.82} ${-sh * 0.2} L ${hs * 0.82} ${-sh * 0.2} L ${hs * 1.1 + fl} ${b.thigh * 0.62} Q ${fl * 0.5} ${b.thigh * 0.7} ${-hs * 1.1 + fl} ${b.thigh * 0.62} Z`} fill={b.bottom} />
          </Part>
          <Ink
            w={1.5}
            o={0.6}
            d={[-0.5, 0, 0.5].map((k) => `M ${hs * k * 0.7} ${-sh * 0.1} L ${hs * k * 1.0 + fl * 0.8} ${b.thigh * 0.6}`)}
          />
        </>
      ) : null}
    </g>
  );
};

/** Tetes air jatuh dari tokoh basah (dari rambut, siku, ujung baju). */
const Drips: React.FC<{ pts: Pt[]; f: number; o: number }> = ({ pts, f, o }) => (
  <Wash k="wb" o={o}>
    {pts.map((q, i) => {
      const t = ((f * 0.06 + hash(i + 3)) % 1 + 1) % 1;
      return <ellipse key={i} cx={q.x} cy={q.y + t * t * 70} rx={2.6} ry={4} fill="#A9C1DE" opacity={1 - t} />;
    })}
  </Wash>
);

/**
 * Tokoh lengkap. `held` digambar sesudah kepala dan sebelum lengan depan (payung, tas di atas kepala),
 * jadi tangan selalu di atas benda yang dipegang.
 */
export const Person: React.FC<{
  b: Build;
  p: Pose;
  /** sesudah kepala, sebelum lengan depan: benda yang dipegang */
  held?: React.ReactNode;
  /** paling belakang */
  behind?: React.ReactNode;
  /** sesudah badan, sebelum kepala: mis. lengan tokoh lain yang memeluk punggung */
  overBody?: React.ReactNode;
}> = ({ b, p, held, behind, overBody }) => {
  const j = joints(b, p);
  const back = p.armBehind ?? [false, false];
  const hide = p.hideArm ?? [false, false];
  const arm = (i: 0 | 1) => (hide[i] ? null : <PersonArm key={i} b={b} j={j} i={i} p={p} />);
  const wet = p.wet ?? 0;
  return (
    <g>
      {behind}
      {back[0] ? arm(0) : null}
      {back[1] ? arm(1) : null}
      <Leg b={b} j={j} i={0} p={p} />
      <Leg b={b} j={j} i={1} p={p} />
      <Torso b={b} p={p} j={j} />
      {overBody}
      <Head b={b} p={p} j={j} />
      {held}
      {!back[0] ? arm(0) : null}
      {!back[1] ? arm(1) : null}
      {wet > 0 && p.f != null ? (
        <Drips
          f={p.f}
          o={wet}
          pts={[
            { x: j.head.x - b.headRx * 0.8, y: j.head.y + b.headRy * 0.6 },
            { x: j.head.x + b.headRx * 0.7, y: j.head.y + b.headRy * 0.7 },
            j.arms[0].e,
            j.arms[1].e,
            add(j.hip, { x: -b.hipW, y: 10 }),
            add(j.hip, sub({ x: b.hipW * 0.8, y: 14 }, { x: 0, y: 0 })),
          ]}
        />
      ) : null}
    </g>
  );
};

const mixN = (a: number | undefined, b: number | undefined, t: number) => (a ?? 0) + ((b ?? 0) - (a ?? 0)) * t;
const mixP = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** Campur dua pose (angka & titik); ekspresi dan bentuk tangan ikut pose yang lebih dekat. */
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const n = t < 0.5 ? a : b;
  return {
    ...n,
    x: mixN(a.x, b.x, t),
    y: mixN(a.y, b.y, t),
    bob: mixN(a.bob, b.bob, t),
    lean: mixN(a.lean, b.lean, t),
    facing: mixN(a.facing, b.facing, t),
    tilt: mixN(a.tilt, b.tilt, t),
    look: mixP(a.look ?? { x: 0, y: 0 }, b.look ?? { x: 0, y: 0 }, t),
    brow: mixN(a.brow, b.brow, t),
    hands: [mixP(a.hands[0], b.hands[0], t), mixP(a.hands[1], b.hands[1], t)],
    feet: [mixP(a.feet[0], b.feet[0], t), mixP(a.feet[1], b.feet[1], t)],
    footAng: [mixN(a.footAng?.[0], b.footAng?.[0], t), mixN(a.footAng?.[1], b.footAng?.[1], t)],
    swing: mixN(a.swing, b.swing, t),
    flutter: mixN(a.flutter, b.flutter, t),
    wet: mixN(a.wet, b.wet, t),
    tear: mixN(a.tear, b.tear, t),
  };
};

/**
 * Siklus langkah (jalan/lari) sebagai pose kaki & ayunan. ph = fase (radian), dir = arah (+1 kanan).
 * Kaki yang terangkat berjinjit; pinggul terendah saat kaki terbuka lebar.
 */
export const stepCycle = (b: Build, x: number, gy: number, ph: number, dir: number, stride: number, lift: number) => {
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  const feet: [Pt, Pt] = [
    { x: x + dir * stride * s, y: gy - Math.max(0, c) * lift },
    { x: x - dir * stride * s, y: gy - Math.max(0, -c) * lift },
  ];
  const footAng: [number, number] = [dir * Math.max(0, c) * 28, dir * Math.max(0, -c) * 28];
  const bob = -Math.abs(c) * lift * 0.18 + Math.abs(s) * 4;
  /** ayunan lengan berlawanan dengan kaki */
  const swing = -s;
  return { feet, footAng, bob, swing };
};

/** Tangan tergantung santai di sisi badan, berayun `swing` (-1..1). */
export const hangHands = (b: Build, x: number, gy: number, bob: number, swing: number, dir: number): [Pt, Pt] => {
  const y = gy + b.hipY + b.hand * 0.3 + bob;
  const a = b.upper * 0.45;
  return [
    { x: x - b.shoulderW / 2 - b.armW * 0.6 + dir * a * swing, y: y - Math.abs(swing) * a * 0.2 },
    { x: x + b.shoulderW / 2 + b.armW * 0.6 - dir * a * swing, y: y - Math.abs(swing) * a * 0.2 },
  ];
};
