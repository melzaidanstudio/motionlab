/**
 * Tanda-tanda pensil: garis, garis bantu (konstruksi), garis terhapus, arsiran, usapan jari, hapusan.
 * Gelap-terang gambar SELALU dibangun dari kepadatan arsiran (Tone), tidak pernah dari lapisan hitam.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { GRAPHITE, P, PAPER, PAPER_LIGHT, bbox, boilKey, rand, resample, safeId, smooth, sr, wobble } from "./pencil";

/* ------------------------------------------------------------------ defs bersama */

/** Filter blur untuk usapan jari dan hapusan. Pasang SEKALI per <svg>. */
export const MarkDefs: React.FC = () => (
  <defs>
    <filter id="smS" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
    <filter id="smM" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="16" />
    </filter>
    <filter id="smL" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="38" />
    </filter>
    <ToothMidFilter />
  </defs>
);

/**
 * Gigi kertas yang hanya muncul di nada tengah: bintik kertas pecah di arsiran sedang (seperti 2B di kertas kasar),
 * tetapi TIDAK di bidang paling gelap (tidak ada "salju") dan tidak mengotori kertas kosong.
 * Caranya: gambar ditaruh di atas warna kertas, diukur terangnya (diratakan), lalu bintik dijepit ke pita nada tengah.
 * Pasang di <g filter="url(#toothMid)"> di luar transform kamera (kertas tidak ikut kamera).
 */
export const ToothMidFilter: React.FC<{ id?: string; width?: number; height?: number }> = ({ id = "toothMid", width = 1080, height = 1920 }) => (
  <filter id={id} filterUnits="userSpaceOnUse" x={0} y={0} width={width} height={height} colorInterpolationFilters="sRGB">
    <feFlood floodColor={PAPER} result="bg" />
    <feComposite in="SourceGraphic" in2="bg" operator="over" result="img" />
    <feColorMatrix in="img" type="luminanceToAlpha" result="lum" />
    <feGaussianBlur in="lum" stdDeviation={5} result="lumB" />
    {/* terang 0..1 -> bobot bintik: nol di gelap pekat, puncak di nada tengah, kecil di kertas */}
    <feComponentTransfer in="lumB" result="mid">
      <feFuncA type="table" tableValues="0 0 0 0.15 0.55 0.7 0.35 0.08" />
    </feComponentTransfer>
    <feTurbulence type="fractalNoise" baseFrequency="1.5 1.1" numOctaves={2} seed={7} result="n" />
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.955  0 0 0 0 0.94  0 0 0 0 0.91  9 0 0 0 -5.4" result="speck" />
    <feComposite in="speck" in2="mid" operator="in" result="speckMid" />
    <feMerge>
      <feMergeNode in="SourceGraphic" />
      <feMergeNode in="speckMid" />
    </feMerge>
  </filter>
);

/* ------------------------------------------------------------------ garis */

type LineProps = {
  pts: readonly P[];
  seed: string;
  /** tebal garis utama (px) */
  w?: number;
  /** 0..1 kegelapan */
  dark?: number;
  closed?: boolean;
  /** besar goyangan tangan */
  amp?: number;
  /** jarak titik sebelum digoyang */
  step?: number;
  /** 0..1: bagian garis yang sudah tergambar (garis "tergambar sendiri") */
  draw?: number;
  /** ujung garis melewati titik akhir (gaya sketsa). Hanya untuk bentuk tertutup. */
  overshoot?: boolean;
};

/**
 * Garis pensil: satu sapuan utama + satu sapuan kedua yang lebih tipis dan sedikit meleset,
 * digambar ulang tiap 2 frame (boil). Bentuk tertutup dibiarkan sedikit "lewat" di ujungnya.
 */
export const Line: React.FC<LineProps> = ({ pts, seed, w = 3, dark = 0.85, closed = false, amp = 1.6, step = 26, draw = 1, overshoot = true }) => {
  const frame = useCurrentFrame();
  const b = boilKey(frame);
  let base = resample(pts, step, closed);
  if (closed && overshoot) {
    const extra = Math.max(2, Math.round(base.length * 0.08));
    base = [...base, ...base.slice(0, extra + 1)];
  }
  if (draw < 1) base = base.slice(0, Math.max(2, Math.ceil(base.length * Math.max(0, draw))));
  if (draw <= 0) return null;
  const a = wobble(base, `${seed}a${b}`, amp);
  const c = wobble(base, `${seed}c${b}`, amp * 1.8).map(([x, y]) => [x + sr(`${seed}ox${b}`, 1.6), y + sr(`${seed}oy${b}`, 1.6)] as P);
  return (
    <g fill="none" stroke={GRAPHITE} strokeLinecap="round" strokeLinejoin="round">
      <path d={smooth(a)} strokeWidth={w} strokeOpacity={dark} />
      <path d={smooth(c)} strokeWidth={w * 0.55} strokeOpacity={dark * 0.45} />
    </g>
  );
};

/** Garis bantu konstruksi: tipis, lurus, kelewat panjang, tidak ikut boil (sudah "lama" di kertas). */
export const Guide: React.FC<{ a: P; b: P; seed: string; dark?: number; w?: number }> = ({ a, b, seed, dark = 0.16, w = 1.6 }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const ext = 0.08 + rand(seed + "e") * 0.1;
  const p0: P = [a[0] - dx * ext, a[1] - dy * ext];
  const p1: P = [b[0] + dx * ext, b[1] + dy * ext];
  return <path d={`M${p0[0]} ${p0[1]} L${p1[0]} ${p1[1]}`} stroke={GRAPHITE} strokeWidth={w} strokeOpacity={dark} fill="none" strokeLinecap="round" />;
};

/** Elips bantu (lingkar kepala, sumbu wajah). */
export const GuideEllipse: React.FC<{ cx: number; cy: number; rx: number; ry: number; rot?: number; dark?: number }> = ({ cx, cy, rx, ry, rot = 0, dark = 0.13 }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${rot} ${cx} ${cy})`} stroke={GRAPHITE} strokeWidth={1.5} strokeOpacity={dark} fill="none" />
);

/**
 * Garis lama yang setengah terhapus: versi gambar sebelumnya, sedikit bergeser, terputus-putus, sangat pudar.
 * Membuat kertas terasa pernah dikerjakan ulang.
 */
export const Ghost: React.FC<{ pts: readonly P[]; seed: string; dx?: number; dy?: number; dark?: number; closed?: boolean }> = ({ pts, seed, dx = 8, dy = -5, dark = 0.12, closed = false }) => {
  const base = resample(pts, 22, closed).map(([x, y]) => [x + dx, y + dy] as P);
  const a = wobble(base, seed + "g", 2.4);
  // potong jadi beberapa ruas acak: penghapus tidak pernah rata
  const segs: P[][] = [];
  let cur: P[] = [];
  a.forEach((p, i) => {
    if (rand(`${seed}gap${i}`) < 0.22) {
      if (cur.length > 1) segs.push(cur);
      cur = [];
    } else cur.push(p);
  });
  if (cur.length > 1) segs.push(cur);
  return (
    <g fill="none" stroke={GRAPHITE} strokeLinecap="round" strokeOpacity={dark} strokeWidth={2.6}>
      {segs.map((s, i) => (
        <path key={i} d={smooth(s)} />
      ))}
    </g>
  );
};

/* ------------------------------------------------------------------ arsiran */

const hatchCache = new Map<string, string[]>();

/**
 * Membangkitkan satu lapis arsiran: goresan pendek sejajar (bukan garis penggaris panjang), baris-baris
 * yang ujungnya berselang-seling seperti tangan yang mengarsir petak demi petak.
 * Hasil: 3 path (tiga tingkat ketebalan tekanan pensil).
 */
const hatchLayer = (box: { x: number; y: number; w: number; h: number }, angleDeg: number, spacing: number, len: number, seed: string, off = 0): string[] => {
  const key = `${seed}|${off}|${box.x | 0},${box.y | 0},${box.w | 0},${box.h | 0}|${angleDeg}|${spacing}|${len}`;
  const hit = hatchCache.get(key);
  if (hit) return hit;
  const a = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const nx = -uy;
  const ny = ux;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const R = Math.hypot(box.w, box.h) / 2 + 20;
  const buckets = ["", "", ""];
  let row = 0;
  for (let o = -R + off * spacing; o <= R; o += spacing, row++) {
    const oo = o + sr(`${seed}r${row}`, spacing * 0.18);
    // offset awal tiap baris berbeda supaya ujung goresan tidak sejajar
    let t = -R - rand(`${seed}s${row}`) * len;
    let k = 0;
    while (t < R) {
      const L = len * (0.75 + rand(`${seed}l${row}_${k}`) * 0.5);
      const tilt = sr(`${seed}t${row}_${k}`, 0.02);
      const x0 = cx + nx * oo + ux * t;
      const y0 = cy + ny * oo + uy * t;
      const x1 = x0 + (ux + nx * tilt) * L;
      const y1 = y0 + (uy + ny * tilt) * L;
      // goresan sedikit melengkung (pergelangan tangan berputar)
      const bow = sr(`${seed}b${row}_${k}`, 1.6);
      const mx = (x0 + x1) / 2 + nx * bow;
      const my = (y0 + y1) / 2 + ny * bow;
      // tekanan pensil berkelompok: petak-petak sedikit lebih gelap/terang, bukan acak rata
      const pr = noise2D(seed, x0 / 260, y0 / 260) * 0.5 + 0.5 + (rand(`${seed}p${row}_${k}`) - 0.5) * 0.8;
      const bi = Math.max(0, Math.min(2, Math.floor(pr * 3)));
      buckets[bi] += `M${x0.toFixed(1)} ${y0.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      // jeda kecil / tumpang antar goresan
      t += L + sr(`${seed}g${row}_${k}`, len * 0.12);
      k++;
    }
  }
  hatchCache.set(key, buckets);
  return buckets;
};

type ToneProps = {
  /** bentuk tertutup tempat arsiran dijepit */
  shape: readonly P[];
  /** 0 = kertas, 1 = grafit paling pekat. Lapisan arsiran bertambah seiring naiknya nilai. */
  tone: number;
  seed: string;
  /** arah arsiran utama (derajat) */
  angle?: number;
  spacing?: number;
  /** panjang goresan */
  len?: number;
  /** pakai garis lurus (rect, poligon) atau kurva halus untuk tepi bentuk */
  curved?: boolean;
  /** ikut boil? Bidang besar sebaiknya tidak (terlalu ramai). */
  boil?: boolean;
  /** jalur lubang (evenodd): bagian yang dikecualikan dari arsiran, mis. berkas cahaya */
  holes?: readonly (readonly P[])[];
  /**
   * Bentuk benda yang membatasi arsiran. Pakai untuk "sisi bayangan": `shape` = setengah bidang gelap,
   * `within` = garis luar benda. Hasil: hanya sisi yang jauh dari cahaya yang diarsir.
   */
  within?: readonly P[];
};

/**
 * Urutan lapis arsiran: searah -> silang miring -> silang miring lawan -> searah lebih rapat -> tegak.
 * Sudut antar lapis tidak ekstrem supaya tetap terbaca sebagai arsiran tangan, bukan jaring.
 */
const LAYERS = [
  { th: 0.0, da: 0, sp: 1.0, op: 0.42, off: 0 },
  { th: 0.25, da: -48, sp: 1.05, op: 0.4, off: 0 },
  { th: 0.45, da: 42, sp: 1.0, op: 0.44, off: 0 },
  { th: 0.62, da: 0, sp: 1.0, op: 0.52, off: 0.5 },
  { th: 0.78, da: -90, sp: 0.9, op: 0.58, off: 0.25 },
  { th: 0.9, da: 20, sp: 0.8, op: 0.6, off: 0.6 },
];

/**
 * Bidang nada dari arsiran: lapis 1 searah, lapis 2 silang, lapis 3-5 makin rapat. Tiap lapis
 * masuk perlahan saat `tone` melewati ambangnya, jadi perubahan cahaya = perubahan kepadatan grafit.
 */
export const Tone: React.FC<ToneProps> = ({ shape, tone, seed, angle = 38, spacing = 8, len = 95, curved = true, boil = false, holes, within }) => {
  const frame = useCurrentFrame();
  if (tone <= 0.01) return null;
  const id = safeId(seed + "clip");
  const box = bbox(shape);
  const b = boil ? boilKey(frame, 2, 3) : 0;
  const d = (curved ? smooth(shape, true) : polyD(shape)) + (holes ? holes.map((h) => " " + (curved ? smooth(h, true) : polyD(h))).join("") : "");
  const wid = safeId(seed + "within");
  const body = (
    <g>
      <clipPath id={id}>
        <path d={d} clipRule="evenodd" />
      </clipPath>
      <g clipPath={`url(#${id})`} fill="none" stroke={GRAPHITE} strokeLinecap="round">
        {LAYERS.map((L, i) => {
          const amt = Math.max(0, Math.min(1, (tone - L.th) / (i === 0 ? 0.3 : 0.2)));
          if (amt <= 0) return null;
          const paths = hatchLayer(box, angle + L.da, spacing * L.sp, len * (i > 2 ? 0.8 : 1), `${seed}L${i}B${b}`, L.off);
          return (
            <g key={i} strokeOpacity={L.op * amt}>
              <path d={paths[0]} strokeWidth={1.2} />
              <path d={paths[1]} strokeWidth={1.7} />
              <path d={paths[2]} strokeWidth={2.3} strokeOpacity={0.85} />
            </g>
          );
        })}
      </g>
    </g>
  );
  if (!within) return body;
  return (
    <g>
      <clipPath id={wid}>
        <path d={smooth(within, true)} />
      </clipPath>
      <g clipPath={`url(#${wid})`}>{body}</g>
    </g>
  );
};

/* ------------------------------------------------------------------ arsiran mengikuti bentuk */

type FormHatchProps = {
  /** garis sumbu bentuk (lengan, jari, badan) */
  axis: readonly P[];
  /** setengah lebar bentuk pada posisi t (0 = awal sumbu, 1 = ujung) */
  width: (t: number) => number;
  /** 1 = sisi kiri sumbu (normal +90 derajat) yang gelap, -1 = sisi kanan */
  side: number;
  /** 0..1 seberapa jauh bayangan masuk dari tepi gelap (0.5 = sampai sumbu) */
  amount: number;
  seed: string;
  /** jarak antar goresan sepanjang sumbu */
  spacing?: number;
  /** tebal goresan */
  w?: number;
  dark?: number;
  /** lengkung goresan (penampang bulat): + melengkung ke arah ujung sumbu */
  bow?: number;
  /** bentuk penjepit (biasanya garis luar benda) */
  clip?: readonly P[];
};

/**
 * Arsiran lintas-kontur: goresan pendek melintang sumbu bentuk, melengkung seperti penampang tabung,
 * mulai dari tepi gelap dan menipis ke arah cahaya. Lapis kedua (lebih pendek) menebalkan tepi gelap.
 * Dipakai untuk lengan, jari, badan, kain: arsiran mengikuti bentuk, bukan diagonal rata.
 */
export const FormHatch: React.FC<FormHatchProps> = ({ axis, width, side, amount, seed, spacing = 9, w = 1.6, dark = 0.7, bow = 0.35, clip }) => {
  if (amount <= 0.02 || axis.length < 2) return null;
  const seg: number[] = [0];
  for (let i = 1; i < axis.length; i++) seg.push(seg[i - 1] + Math.hypot(axis[i][0] - axis[i - 1][0], axis[i][1] - axis[i - 1][1]));
  const total = seg[seg.length - 1] || 1;
  const at = (s: number): { p: P; tx: number; ty: number } => {
    let i = 1;
    while (i < seg.length - 1 && seg[i] < s) i++;
    const a = axis[i - 1];
    const b = axis[i];
    const L = seg[i] - seg[i - 1] || 1;
    const u = Math.max(0, Math.min(1, (s - seg[i - 1]) / L));
    return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], tx: (b[0] - a[0]) / L, ty: (b[1] - a[1]) / L };
  };
  const d1: string[] = [];
  const d2: string[] = [];
  let k = 0;
  for (let s = spacing * 0.5; s < total; s += spacing * (0.85 + rand(`${seed}sp${k}`) * 0.3), k++) {
    const { p, tx, ty } = at(s);
    const hw = width(s / total);
    const nx = -ty * side;
    const ny = tx * side;
    const reach = hw * 2 * amount * (0.8 + rand(`${seed}r${k}`) * 0.4);
    const ex = p[0] + nx * hw * 1.02;
    const ey = p[1] + ny * hw * 1.02;
    const ix = ex - nx * reach;
    const iy = ey - ny * reach;
    const b = bow * reach * 0.6;
    const cx = (ex + ix) / 2 + tx * b;
    const cy = (ey + iy) / 2 + ty * b;
    const bucket = rand(`${seed}b${k}`) < 0.5 ? d1 : d2;
    bucket.push(`M${ex.toFixed(1)} ${ey.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ix.toFixed(1)} ${iy.toFixed(1)}`);
    if (amount > 0.35) {
      // lapis kedua: lebih pendek, di sela goresan pertama, menebalkan tepi gelap
      const q = at(Math.min(total, s + spacing * 0.5));
      const qhw = width(Math.min(1, (s + spacing * 0.5) / total));
      const qnx = -q.ty * side;
      const qny = q.tx * side;
      const r2 = reach * (0.35 + amount * 0.3);
      const qx = q.p[0] + qnx * qhw * 1.02;
      const qy = q.p[1] + qny * qhw * 1.02;
      const jx = qx - qnx * r2;
      const jy = qy - qny * r2;
      d2.push(`M${qx.toFixed(1)} ${qy.toFixed(1)}Q${((qx + jx) / 2 + q.tx * bow * r2 * 0.6).toFixed(1)} ${((qy + jy) / 2 + q.ty * bow * r2 * 0.6).toFixed(1)} ${jx.toFixed(1)} ${jy.toFixed(1)}`);
    }
  }
  const id = safeId(seed + "fhclip");
  const body = (
    <g fill="none" stroke={GRAPHITE} strokeLinecap="round">
      <path d={d1.join("")} strokeWidth={w} strokeOpacity={dark * 0.75} />
      <path d={d2.join("")} strokeWidth={w * 0.8} strokeOpacity={dark * 0.95} />
    </g>
  );
  if (!clip) return body;
  return (
    <g>
      <clipPath id={id}>
        <path d={smooth(clip, true)} />
      </clipPath>
      <g clipPath={`url(#${id})`}>{body}</g>
    </g>
  );
};

const polyD = (pts: readonly P[]): string => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ") + " Z";

/** Usapan jari: grafit yang diratakan, lembut, tanpa garis. Dipakai untuk bayangan jatuh dan gradasi. */
export const Smudge: React.FC<{ shape: readonly P[]; dark?: number; blur?: "S" | "M" | "L"; curved?: boolean }> = ({ shape, dark = 0.25, blur = "M", curved = true }) => (
  <path d={curved ? smooth(shape, true) : polyD(shape)} fill={GRAPHITE} fillOpacity={dark} filter={`url(#sm${blur})`} />
);

/**
 * Hapusan penghapus: sapuan warna kertas di atas grafit. Untuk kilau mata, kilau kaca, tepi cahaya bulan,
 * dan "jari pucat" di cerita horor. `w` = lebar penghapus.
 */
export const Erase: React.FC<{ pts: readonly P[]; seed: string; w?: number; strength?: number; soft?: boolean }> = ({ pts, seed, w = 14, strength = 0.9, soft = true }) => {
  const frame = useCurrentFrame();
  const b = boilKey(frame, 2, 3);
  const a = wobble(resample(pts, 20), `${seed}e${b}`, 1.2);
  return (
    <path d={smooth(a)} stroke={PAPER_LIGHT} strokeOpacity={strength} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" filter={soft ? "url(#smS)" : undefined} />
  );
};

/** Isi bentuk dengan warna kertas (menutup arsiran latar di belakang benda). */
export const PaperFill: React.FC<{ shape: readonly P[]; curved?: boolean; opacity?: number }> = ({ shape, curved = true, opacity = 1 }) => (
  <path d={curved ? smooth(shape, true) : polyD(shape)} fill={PAPER} fillOpacity={opacity} />
);
