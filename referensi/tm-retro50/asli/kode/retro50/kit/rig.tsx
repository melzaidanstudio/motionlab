import React from "react";
import { Easing, interpolate } from "remotion";
import { K } from "./palette";
import { Hand, Hold } from "./hands";

/**
 * RIG TOKOH: manusia tinggi kurus bersendi (bahu-siku-tangan, pinggul-lutut-kaki) dalam SVG datar.
 *
 * Koordinat dunia: kaki berdiri di y = GROUND (1700). Titik pose (x, y) = PINGGUL.
 * Tubuh dibangun dari ruas `Seg` (meruncing, ujung bulat) tanpa garis tepi: siluet rata khas 50an.
 * Lengan/kaki dihitung dengan IK dua ruas (`armIK` ke titik tangan, `legIK`/`plant` ke titik kaki),
 * jadi tangan benar-benar sampai di benda dan kaki benar-benar menapak.
 *
 * Tokoh baru = Cfg baru (ukuran + `look`). Lihat VENDOR/KID/PEGAWAI di people.tsx untuk pola.
 */

export const D = 180 / Math.PI;
export const GROUND = 1700; // garis telapak kaki
export const ANKLE = GROUND - 12;

export type Limb = [number, number];
export type Pt = [number, number];

/** Keyframe angka: kf(t, [[frame, nilai], ...]). Di luar rentang ditahan (pose ditahan = ciri gaya). */
export const kf = (t: number, ks: [number, number][], ease = Easing.inOut(Easing.quad)): number =>
  interpolate(
    t,
    ks.map((k) => k[0]),
    ks.map((k) => k[1]),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease },
  );

/** Titik pada lengkung lompatan dari a ke b (u 0..1), tinggi puncak h. */
export const arc = (a: Pt, b: Pt, u: number, h: number): Pt => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * h];

/** IK dua ruas. Hasil: rotasi SVG ruas atas (0 = lurus ke bawah) dan rotasi relatif ruas bawah. */
export const ik = (dx: number, dy: number, l1: number, l2: number, bend: 1 | -1): Limb => {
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

/** Ruas meruncing dari (0,0) ke (0,L), ujung bulat. Bahan semua anggota tubuh. */
export const Seg: React.FC<{ L: number; w1: number; w2: number; fill: string }> = ({ L, w1, w2, fill }) => (
  <path
    d={`M ${-w1 / 2} 0 L ${-w2 / 2} ${L} A ${w2 / 2} ${w2 / 2} 0 0 0 ${w2 / 2} ${L} L ${w1 / 2} 0 A ${w1 / 2} ${w1 / 2} 0 0 0 ${-w1 / 2} 0 Z`}
    fill={fill}
  />
);

// ================= Cfg + Look =================
export type SkinTone = { near: string; dk: string; far: string; farDk: string };
export const SKIN: SkinTone = { near: K.skin, dk: K.skinDk, far: K.skinDk, farDk: K.skinFar };

export type Look = {
  skin: SkinTone;
  /** long = lengan panjang sampai pergelangan (+ manset `cuff`), short = lengan pendek, kulit kelihatan */
  sleeve: { kind: "long" | "short"; near: string; far: string; cuffNear?: string; cuffFar?: string };
  /** long = celana panjang, short = celana pendek (paha bawah kulit), skirt = rok/kain sampai betis */
  pants: { kind: "long" | "short" | "skirt"; near: string; far: string };
  /** shoe = sepatu lancip, sandal = kaki telanjang + tali */
  shoe: { kind: "shoe" | "sandal"; near: string; far: string };
  /** Badan (bingkai pinggul, badan naik ke -torso). */
  Torso: React.FC<{ c: Cfg }>;
  /** Kepala (bingkai pangkal leher, kepala naik ke y negatif). */
  Head: React.FC<{ c: Cfg; p: Pose }>;
};

export type Cfg = {
  torso: number;
  upArm: number;
  loArm: number;
  thigh: number;
  shin: number;
  sw: number; // setengah lebar bahu
  ww: number; // setengah lebar pinggang
  armW: [number, number];
  legW: [number, number];
  look: Look;
};

// ================= Pose =================
export type Pose = {
  x: number;
  /** y pinggul (dunia). Berdiri tegak: standHip(c). */
  y: number;
  /** 1 = menghadap kanan, -1 = kiri */
  flip: 1 | -1;
  /** squash & stretch (pusat di tanah) */
  sx: number;
  sy: number;
  /** condong badan (derajat, + = ke depan) */
  lean: number;
  /** tengok kepala relatif badan */
  head: number;
  /** lengan dekat / jauh: [rotasi bahu, rotasi siku] (pakai armIK) */
  nA: Limb;
  fA: Limb;
  /** kaki dekat / jauh (pakai plant / runLegs / legIK) */
  nL: Limb;
  fL: Limb;
  nH: Hold;
  fH: Hold;
  /** benda di tangan untuk Hold "grip" (digambar di bawah kepalan, tetap tegak di dunia) */
  nItem?: React.ReactNode;
  fItem?: React.ReactNode;
  face: string;
  /** 0..1 buka mulut saat bicara (talkAt) */
  talk: number;
  /** topi terangkat (px) dan miring (derajat): take kaget = topi melompat */
  hat: number;
  hatRot: number;
  /** lengan jauh digambar DI DEPAN badan (mis. memeluk, menekan dada) */
  farOver?: boolean;
  /** sesuatu yang duduk di atas topi (bingkai topi) */
  rider?: React.ReactNode;
  /** ganti topi bawaan dengan benda lain (bingkai kepala) */
  hatNode?: React.ReactNode;
  /** lapisan paling depan di bingkai badan (mis. kain menyelubungi) */
  cover?: React.ReactNode;
  /** rotasi seluruh badan di pinggul (terlempar, salto) */
  rot?: number;
};

/** Pose dasar: semua sendi lurus, berdiri. Timpa field yang perlu. */
export const basePose = (x: number, y: number, flip: 1 | -1, o: Partial<Pose> = {}): Pose => ({
  x,
  y,
  flip,
  sx: 1,
  sy: 1,
  lean: 0,
  head: 0,
  nA: [0, 0],
  fA: [0, 0],
  nL: [0, 0],
  fL: [0, 0],
  nH: "open",
  fH: "fist",
  face: "look",
  talk: 0,
  hat: 0,
  hatRot: 0,
  ...o,
});

/** y pinggul saat berdiri dengan lutut sedikit tertekuk. */
export const standHip = (c: Cfg) => ANKLE - (c.thigh + c.shin - 8);

export const shoulderOf = (c: Cfg, lean: number): Pt => {
  const r = lean / D;
  return [(c.torso - 18) * Math.sin(r), -(c.torso - 18) * Math.cos(r)];
};
export const neckOf = (c: Cfg, lean: number): Pt => {
  const r = lean / D;
  return [c.torso * Math.sin(r), -c.torso * Math.cos(r)];
};

/** Titik di bingkai kepala (pangkal leher) -> koordinat dunia. Untuk efek di kepala, benda jatuh ke kepala, dsb. */
export const headPoint = (c: Cfg, p: Pose, px: number, py: number): Pt => {
  const [nx, ny] = neckOf(c, p.lean);
  const a = (p.lean + p.head) / D;
  const lx = nx + px * Math.cos(a) - py * Math.sin(a);
  const ly = ny + px * Math.sin(a) + py * Math.cos(a);
  return [p.x + p.flip * p.sx * lx, GROUND + (p.y + ly - GROUND) * p.sy];
};

/**
 * Lengan ke titik dunia (tx, ty). bend 1 = siku ke bawah/belakang, -1 = sebaliknya.
 * Memperhitungkan squash/stretch: set p.sx/p.sy SEBELUM memanggil armIK supaya tangan tetap tepat di sasaran.
 */
export const armIK = (c: Cfg, p: { x: number; y: number; flip: 1 | -1; lean: number; sx?: number; sy?: number }, tx: number, ty: number, bend: 1 | -1 = 1): Limb => {
  const [shx, shy] = shoulderOf(c, p.lean);
  const lx = ((tx - p.x) * p.flip) / (p.sx ?? 1);
  const ly = (ty - GROUND) / (p.sy ?? 1) + GROUND - p.y;
  return ik(lx - (shx + 6), ly - shy, c.upArm, c.loArm, bend);
};
export const legIK = (c: Cfg, x: number, y: number, flip: 1 | -1, fx: number, fy: number, near: boolean): Limb =>
  ik((fx - x) * flip - (near ? 8 : -8), fy - y, c.thigh, c.shin, -1);

/** Kedua kaki menapak di tanah, fn/ff = jarak kaki dekat/jauh dari pinggul (searah hadap). */
export const plant = (c: Cfg, p: Pose, fn: number, ff: number, gy = ANKLE): Pose => {
  p.nL = legIK(c, p.x, p.y, p.flip, p.x + p.flip * fn, gy, true);
  p.fL = legIK(c, p.x, p.y, p.flip, p.x + p.flip * ff, gy, false);
  return p;
};

/** Siklus lari/jalan: ph = fase (naik terus), stride = panjang langkah, lift = angkat kaki. */
export const runLegs = (c: Cfg, p: Pose, ph: number, stride = 170, lift = 90): Pose => {
  const foot = (o: number): Pt => {
    const a = ph + o;
    return [p.x + p.flip * (-stride * Math.cos(a)), ANKLE - lift * Math.max(0, Math.sin(a))];
  };
  const fn = foot(0);
  const ff = foot(Math.PI);
  p.nL = legIK(c, p.x, p.y, p.flip, fn[0], fn[1], true);
  p.fL = legIK(c, p.x, p.y, p.flip, ff[0], ff[1], false);
  return p;
};

/** Mulut bergerak di dalam rentang bicara [awal, akhir) (frame). Isi dari jadwal teks/VO. */
export const talkAt = (t: number, spans: [number, number][]) => {
  for (const [a, b] of spans) if (t >= a && t < b) return (Math.sin(t * 1.35) + 1) / 2;
  return 0;
};

// ================= anggota tubuh =================
export const Arm: React.FC<{ c: Cfg; at: Pt; l: Limb; hold: Hold; item?: React.ReactNode; far?: boolean }> = ({ c, at, l, hold, item, far }) => {
  const { skin: s, sleeve } = c.look;
  const skin = far ? s.far : s.near;
  const skinDk = far ? s.farDk : s.dk;
  const sl = far ? sleeve.far : sleeve.near;
  const long = sleeve.kind === "long";
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${l[0]})`}>
      {long ? (
        <Seg L={c.upArm} w1={c.armW[0]} w2={c.armW[1] + 4} fill={sl} />
      ) : (
        <>
          <Seg L={c.upArm} w1={c.armW[1]} w2={c.armW[1] - 2} fill={skin} />
          <Seg L={c.upArm * 0.42} w1={c.armW[0] + 4} w2={c.armW[0]} fill={sl} />
        </>
      )}
      <g transform={`translate(0 ${c.upArm}) rotate(${l[1]})`}>
        <Seg L={c.loArm} w1={c.armW[1]} w2={c.armW[1] * 0.75} fill={skin} />
        {long && <rect x={-c.armW[1] / 2 - 3} y={-6} width={c.armW[1] + 6} height={30} rx={8} fill={far ? sleeve.cuffFar ?? sl : sleeve.cuffNear ?? sl} />}
        <g transform={`translate(0 ${c.loArm - 4})`}>
          <Hand kind={hold} abs={l[0] + l[1]} skin={skin} skinDk={skinDk} item={item} />
        </g>
      </g>
    </g>
  );
};

const Shoe: React.FC<{ c: Cfg; far?: boolean }> = ({ c, far }) => {
  const { shoe, skin } = c.look;
  return shoe.kind === "shoe" ? (
    <g>
      <path d="M -24 -22 L 20 -22 Q 34 -8 66 -2 Q 82 4 74 12 L -26 12 Q -30 -6 -24 -22 Z" fill={far ? shoe.far : shoe.near} />
      <path d="M -26 6 L 76 6 L 74 12 L -26 12 Z" fill={K.navy} opacity={0.55} />
    </g>
  ) : (
    <g>
      <path d="M -16 -6 L 14 -6 Q 40 -2 44 8 L -18 10 Z" fill={far ? skin.far : skin.near} />
      <rect x={-20} y={6} width={66} height={7} rx={3} fill={far ? shoe.far : shoe.near} />
    </g>
  );
};

export const Leg: React.FC<{ c: Cfg; at: Pt; l: Limb; far?: boolean }> = ({ c, at, l, far }) => {
  const { pants: pc, skin: s } = c.look;
  const pants = far ? pc.far : pc.near;
  const skin = far ? s.far : s.near;
  const kind = pc.kind;
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${l[0]})`}>
      {kind === "short" ? (
        <>
          <Seg L={c.thigh} w1={c.legW[1]} w2={c.legW[1] - 4} fill={skin} />
          <Seg L={c.thigh * 0.55} w1={c.legW[0] + 10} w2={c.legW[0] + 6} fill={pants} />
        </>
      ) : (
        <Seg L={c.thigh + 12} w1={c.legW[0]} w2={c.legW[1] + 6} fill={pants} />
      )}
      <g transform={`translate(0 ${c.thigh}) rotate(${l[1]})`}>
        {kind === "long" ? (
          <Seg L={c.shin} w1={c.legW[1] + 4} w2={c.legW[1]} fill={pants} />
        ) : kind === "skirt" ? (
          <>
            <Seg L={c.shin} w1={c.legW[1] - 4} w2={c.legW[1] - 10} fill={skin} />
            <Seg L={c.shin * 0.55} w1={c.legW[1] + 8} w2={c.legW[1] + 2} fill={pants} />
          </>
        ) : (
          <Seg L={c.shin} w1={c.legW[1] - 4} w2={c.legW[1] - 10} fill={skin} />
        )}
        <g transform={`translate(0 ${c.shin}) rotate(${-(l[0] + l[1])})`}>
          <Shoe c={c} far={far} />
        </g>
      </g>
    </g>
  );
};

/**
 * Tokoh lengkap. Urutan gambar (belakang -> depan): lengan jauh, kaki jauh, kaki dekat, badan, kepala,
 * (lengan jauh bila farOver), lengan dekat, cover. Jadi tiap tokoh SELALU dua lengan + dua kaki.
 */
export const Person: React.FC<{ c: Cfg; p: Pose }> = ({ c, p }) => {
  const sh = shoulderOf(c, p.lean);
  const nk = neckOf(c, p.lean);
  const { Torso, Head } = c.look;
  const far = <Arm c={c} at={[sh[0] - 10, sh[1] + 4]} l={p.fA} hold={p.fH} item={p.fItem} far />;
  return (
    <g transform={`translate(${p.x} ${GROUND}) scale(${p.flip * p.sx} ${p.sy}) translate(0 ${p.y - GROUND}) rotate(${p.rot ?? 0})`}>
      {!p.farOver && far}
      <Leg c={c} at={[-8, 0]} l={p.fL} far />
      <Leg c={c} at={[8, 0]} l={p.nL} />
      <g transform={`rotate(${p.lean})`}>
        <Torso c={c} />
      </g>
      <g transform={`translate(${nk[0]} ${nk[1]}) rotate(${p.lean + p.head})`}>
        <Head c={c} p={p} />
      </g>
      {p.farOver && far}
      <Arm c={c} at={[sh[0] + 6, sh[1]]} l={p.nA} hold={p.nH} item={p.nItem} />
      {p.cover}
    </g>
  );
};
