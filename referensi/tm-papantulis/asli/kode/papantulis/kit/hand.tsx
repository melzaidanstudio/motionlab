/**
 * Tangan kanan realistis (vektor berbayang) yang memegang spidol. Ujung spidol selalu tepat di titik (x, y) layar.
 *
 * Koordinat lokal: ujung spidol di (0,0), punggung tangan ke arah +x, sisi jempol ke +y. Seluruh tangan diputar
 * mengikuti arah bahu (di luar layar kanan bawah), jadi saat menggambar di kiri atas tangan lebih rebah dan di
 * kanan bawah lebih tegak, seperti lengan sungguhan. Penonton melihat punggung tangan: telunjuk menekan spidol dari
 * atas, jempol menjepit dari bawah, jari tengah-manis-kelingking menekuk, pangkal spidol keluar di sela jempol.
 *
 * Pakai lewat <PenHand> (otomatis dari daftar item) atau <MarkerHand> (posisi manual, mis. untuk sampul).
 */
import React from "react";
import { INK, MARKER_BODY, SKIN, Skin, SLEEVE } from "./palette";
import { Pt } from "./geom";

type SP = [number, number, number]; // x, y, lebar

/** Tabung halus lewat titik tulang dengan lebar per titik, ujung membulat. Untuk jari, jempol, lengan. */
const tube = (spine: SP[], capStart = true, capEnd = true): string => {
  // perhalus tulang (Catmull-Rom) supaya tidak bersudut
  const dense: SP[] = [];
  for (let i = 0; i < spine.length - 1; i++) {
    const p0 = spine[Math.max(0, i - 1)];
    const p1 = spine[i];
    const p2 = spine[i + 1];
    const p3 = spine[Math.min(spine.length - 1, i + 2)];
    const n = 8;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const f = (j: number) =>
        0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t * t * t);
      dense.push([f(0), f(1), p1[2] + (p2[2] - p1[2]) * t]);
    }
  }
  dense.push(spine[spine.length - 1]);
  const L: Pt[] = [];
  const R: Pt[] = [];
  const nrm = (i: number): Pt => {
    const a = dense[Math.max(0, i - 1)];
    const b = dense[Math.min(dense.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  dense.forEach((p, i) => {
    const n = nrm(i);
    L.push([p[0] + (n[0] * p[2]) / 2, p[1] + (n[1] * p[2]) / 2]);
    R.push([p[0] - (n[0] * p[2]) / 2, p[1] - (n[1] * p[2]) / 2]);
  });
  const f = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const e = dense[dense.length - 1];
  const s = dense[0];
  let d = `M${f(L[0])}`;
  for (let i = 1; i < L.length; i++) d += ` L${f(L[i])}`;
  d += capEnd ? ` A${(e[2] / 2).toFixed(1)} ${(e[2] / 2).toFixed(1)} 0 0 0 ${f(R[R.length - 1])}` : ` L${f(R[R.length - 1])}`;
  for (let i = R.length - 2; i >= 0; i--) d += ` L${f(R[i])}`;
  d += capStart ? ` A${(s[2] / 2).toFixed(1)} ${(s[2] / 2).toFixed(1)} 0 0 0 ${f(L[0])}Z` : " Z";
  return d;
};

/** Garis tengah tulang sebagai path (untuk bayangan/kilau lembut di dalam jari). */
const spineD = (spine: SP[], dx = 0, dy = 0) => "M" + spine.map((p) => `${(p[0] + dx).toFixed(1)} ${(p[1] + dy).toFixed(1)}`).join(" L");

/** Kurva tertutup halus lewat titik (untuk punggung tangan). */
const blob = (pts: Pt[]): string => {
  const n = pts.length;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const m = mid(a, b);
    if (i === 0) d = `M${mid(pts[n - 1], a)[0].toFixed(1)} ${mid(pts[n - 1], a)[1].toFixed(1)}`;
    d += ` Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return d + "Z";
};

// ---------------------------------------------------------------- bentuk tangan (lokal, tetap)

// Semua sepanjang sumbu spidol: x = jarak dari ujung, y = sisi (+y sisi jempol). Lebar = angka ketiga.
const MARKER_ANG = 15;
const PINKY: SP[] = [[214, -140, 29], [178, -134, 27], [168, -118, 24], [172, -104, 21]];
const RING: SP[] = [[208, -112, 34], [164, -106, 31], [152, -88, 28], [156, -74, 25]];
const MIDDLE: SP[] = [[198, -80, 37], [148, -72, 34], [136, -54, 31], [140, -40, 27]];
const INDEX: SP[] = [[182, -46, 37], [122, -21, 31], [80, -12, 28], [46, -8, 25]];
const THUMB: SP[] = [[262, 44, 56], [200, 52, 44], [142, 32, 35], [96, 17, 30]];
const BACK: Pt[] = [
  [174, -30],
  [186, -64],
  [198, -98],
  [208, -128],
  [222, -156],
  [272, -164],
  [334, -146],
  [384, -104],
  [398, -24],
  [350, 40],
  [290, 72],
  [236, 74],
  [200, 52],
  [180, 14],
];
const KNUCKLES: [number, number, number][] = [
  [180, -44, 18],
  [196, -80, 17],
  [206, -112, 15],
  [214, -140, 13],
];
const ARM: SP[] = [[372, -64, 170], [480, -44, 180], [700, 6, 196], [1200, 120, 214]];
const SLEEVE_SPINE: SP[] = [[640, -6, 214], [800, 30, 222], [1260, 136, 236]];

const D_PINKY = tube(PINKY);
const D_RING = tube(RING);
const D_MIDDLE = tube(MIDDLE);
const D_INDEX = tube(INDEX);
const D_THUMB = tube(THUMB);
const D_BACK = blob(BACK);
const D_ARM = tube(ARM, false, false);
const D_SLEEVE = tube(SLEEVE_SPINE, true, false);

/** Kuku di ruas ujung: pusat, arah sumbu jari (derajat), panjang, lebar. */
const Nail: React.FC<{ x: number; y: number; ang: number; l: number; w: number; skin: Skin }> = ({ x, y, ang, l, w, skin }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`}>
    <path d={`M${-l / 2} ${-w / 2} Q${l * 0.25} ${-w / 2 - 2} ${l / 2} ${-w * 0.3} Q${l / 2 + 4} 0 ${l / 2} ${w * 0.3} Q${l * 0.25} ${w / 2 + 2} ${-l / 2} ${w / 2} Q${-l / 2 - 5} 0 ${-l / 2} ${-w / 2}Z`} fill={skin.nail} stroke={skin.shade} strokeWidth={1.6} opacity={0.95} />
    <path d={`M${l * 0.28} ${-w * 0.36} Q${l / 2 + 2} 0 ${l * 0.28} ${w * 0.36}`} fill="none" stroke={skin.nailTip} strokeWidth={3} strokeLinecap="round" />
    <ellipse cx={-l * 0.05} cy={-w * 0.18} rx={l * 0.24} ry={w * 0.1} fill="#fff" opacity={0.55} />
  </g>
);

/** Satu jari bervolume: isi kulit + bayangan sisi bawah + kilau sisi atas + garis tepi + lipatan sendi. */
const Finger: React.FC<{ id: string; d: string; spine: SP[]; skin: Skin; creases?: number[]; tone?: number; drop?: boolean }> = ({ id, d, spine, skin, creases = [], tone = 0, drop }) => (
  <g>
    {drop ? <path d={d} fill={skin.deep} opacity={0.4} transform="translate(-3 7)" filter="url(#pt-blur4)" /> : null}
    <clipPath id={id}>
      <path d={d} />
    </clipPath>
    <path d={d} fill={skin.base} />
    <g clipPath={`url(#${id})`}>
      <path d={spineD(spine, 0, spine[0][2] * 0.42)} fill="none" stroke={skin.shade} strokeWidth={spine[0][2] * 0.55} strokeLinecap="round" filter="url(#pt-blur6)" opacity={0.75} />
      <path d={spineD(spine, 0, -spine[0][2] * 0.26)} fill="none" stroke={skin.light} strokeWidth={spine[0][2] * 0.28} strokeLinecap="round" filter="url(#pt-blur4)" opacity={0.85} />
      {tone > 0 ? <path d={d} fill={skin.deep} opacity={tone} /> : null}
      {creases.map((i) => {
        const a = spine[i - 1] ?? spine[i];
        const p = spine[i];
        const ang = Math.atan2(p[1] - a[1], p[0] - a[0]);
        const nx = -Math.sin(ang);
        const ny = Math.cos(ang);
        const r = p[2] * 0.36;
        return (
          <g key={i}>
            <path
              d={`M${p[0] - nx * r} ${p[1] - ny * r} Q${p[0] + Math.cos(ang) * 5} ${p[1] + Math.sin(ang) * 5} ${p[0] + nx * r * 0.6} ${p[1] + ny * r * 0.6}`}
              fill="none"
              stroke={skin.shade}
              strokeWidth={2.2}
              strokeLinecap="round"
              opacity={0.7}
            />
            <ellipse cx={p[0] - nx * r * 0.2 + Math.cos(ang) * 8} cy={p[1] - ny * r * 0.2 + Math.sin(ang) * 8} rx={8} ry={5} fill={skin.light} opacity={0.5} filter="url(#pt-blur4)" />
          </g>
        );
      })}
    </g>
    <path d={d} fill="none" stroke={skin.line} strokeWidth={2.2} opacity={0.55} />
  </g>
);

/** Spidol: ujung felt + kerucut + badan + tutup belakang berwarna tinta. Digambar lokal sepanjang +x. */
const Marker: React.FC<{ color: string }> = ({ color }) => (
  <g transform={`rotate(${MARKER_ANG})`}>
    <path d="M-1 -4 Q-4 0 -1 4 L16 7 L16 -7 Z" fill={color} />
    <path d="M16 -7 L50 -15 L50 15 L16 7 Z" fill="url(#pt-cone)" />
    <rect x={44} y={-15.5} width={14} height={31} fill={color} />
    <rect x={56} y={-16} width={250} height={32} rx={4} fill="url(#pt-barrel)" />
    <rect x={214} y={-16} width={60} height={32} fill={color} opacity={0.85} />
    <rect x={214} y={-16} width={60} height={32} fill="url(#pt-barrelShade)" />
    <rect x={300} y={-17} width={36} height={34} rx={9} fill={color} />
    <rect x={300} y={-17} width={36} height={34} rx={9} fill="url(#pt-barrelShade)" />
    <path d="M58 -13 L330 -13" stroke="#fff" strokeWidth={3} opacity={0.6} />
  </g>
);

/** Siluet seluruh tangan (untuk bayangan jatuh di papan). */
const Silhouette: React.FC = () => (
  <g fill="#000">
    <path d={D_ARM} />
    <path d={D_SLEEVE} />
    <g transform={`rotate(${MARKER_ANG})`}>
      <rect x={0} y={-15} width={336} height={32} rx={8} />
    </g>
    <path d={D_PINKY} />
    <path d={D_RING} />
    <path d={D_MIDDLE} />
    <path d={D_INDEX} />
    <path d={D_BACK} />
    <path d={D_THUMB} />
  </g>
);

/** Gradasi dan blur yang dipakai tangan. Sudah dipasang oleh <BoardStage>. */
export const HandDefs: React.FC = () => (
  <>
    <filter id="pt-blur4" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={4} />
    </filter>
    <filter id="pt-blur6" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={6} />
    </filter>
    <filter id="pt-blur14" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={14} />
    </filter>
    <filter id="pt-shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={16} />
    </filter>
    <linearGradient id="pt-barrel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={MARKER_BODY.light} />
      <stop offset="0.35" stopColor={MARKER_BODY.mid} />
      <stop offset="0.8" stopColor={MARKER_BODY.dark} />
      <stop offset="1" stopColor="#7C838B" />
    </linearGradient>
    <linearGradient id="pt-barrelShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity={0.45} />
      <stop offset="0.4" stopColor="#fff" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.4} />
    </linearGradient>
    <linearGradient id="pt-cone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F4F5F7" />
      <stop offset="0.5" stopColor={MARKER_BODY.cone} />
      <stop offset="1" stopColor="#8A9098" />
    </linearGradient>
    <radialGradient id="pt-backLight" cx="0.38" cy="0.32" r="0.7">
      <stop offset="0" stopColor="#fff" stopOpacity={0.35} />
      <stop offset="0.6" stopColor="#fff" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="pt-backShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#000" stopOpacity={0} />
      <stop offset="0.55" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#5A2E1E" stopOpacity={0.32} />
    </linearGradient>
    <linearGradient id="pt-armShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity={0.18} />
      <stop offset="0.45" stopColor="#fff" stopOpacity={0} />
      <stop offset="1" stopColor="#4A2416" stopOpacity={0.35} />
    </linearGradient>
  </>
);

/**
 * Tangan + spidol dengan ujung spidol di (x, y) layar.
 * angle = putaran tangan (derajat, default 50: lengan dari kanan bawah). lift 0..1 = spidol terangkat dari papan.
 * flex = gerak jari kecil saat menggambar (pakai nilai berubah tiap frame, mis. Math.sin(frame*0.9)).
 */
export const MarkerHand: React.FC<{ x: number; y: number; angle?: number; scale?: number; color?: string; lift?: number; flex?: number; skin?: Skin }> = ({
  x,
  y,
  angle = 50,
  scale = 1,
  color = INK.black,
  lift = 0,
  flex = 0,
  skin = SKIN,
}) => {
  const sOff = 16 + lift * 34;
  const ls = scale * (1 + lift * 0.035);
  return (
    <g>
      {/* bayangan jatuh di papan: makin terangkat makin jauh dan lembut */}
      <g transform={`translate(${x + sOff * 0.9} ${y + sOff * 1.3}) rotate(${angle}) scale(${ls})`} opacity={0.2 - lift * 0.06} filter="url(#pt-shadow)">
        <Silhouette />
      </g>
      <g transform={`translate(${x + lift * 6} ${y - lift * 14}) rotate(${angle + flex * 0.8}) scale(${ls})`}>
        {/* lengan bawah + lengan baju (keluar layar) */}
        <path d={D_ARM} fill={skin.base} />
        <path d={D_ARM} fill="url(#pt-armShade)" />
        <path d={spineD(ARM, 0, 40)} fill="none" stroke={skin.shade} strokeWidth={60} filter="url(#pt-blur14)" opacity={0.35} />
        <path d={spineD(ARM, -6, -52)} fill="none" stroke={skin.light} strokeWidth={22} filter="url(#pt-blur14)" opacity={0.55} />
        <path d={D_SLEEVE} fill={SLEEVE.base} />
        <path d={spineD(SLEEVE_SPINE, 0, -70)} fill="none" stroke={SLEEVE.light} strokeWidth={34} filter="url(#pt-blur14)" opacity={0.8} />
        <path d={spineD(SLEEVE_SPINE, 0, 80)} fill="none" stroke={SLEEVE.dark} strokeWidth={50} filter="url(#pt-blur14)" opacity={0.8} />
        <path d="M664 -108 Q640 0 618 108" fill="none" stroke={SLEEVE.dark} strokeWidth={6} opacity={0.75} />
        <path d="M700 -100 Q680 0 660 112" fill="none" stroke={SLEEVE.dark} strokeWidth={3} opacity={0.4} />
        {/* spidol di bawah jari */}
        <Marker color={color} />
        {/* jari menekuk (dari jauh ke dekat), tiap jari menjatuhkan bayangan kontak ke jari di bawahnya */}
        <g transform={`rotate(${flex * -0.6} 206 -110)`}>
          <Finger id="pt-f-pinky" d={D_PINKY} spine={PINKY} skin={skin} creases={[1]} tone={0.14} />
          <Finger id="pt-f-ring" d={D_RING} spine={RING} skin={skin} creases={[1]} tone={0.08} drop />
          <Finger id="pt-f-middle" d={D_MIDDLE} spine={MIDDLE} skin={skin} creases={[1]} tone={0.03} drop />
        </g>
        <g transform={`rotate(${flex * 0.5} 182 -46)`}>
          <Finger id="pt-f-index" d={D_INDEX} spine={INDEX} skin={skin} creases={[1, 2]} drop />
          <Nail x={57} y={-11} ang={194} l={27} w={18} skin={skin} />
        </g>
        {/* punggung tangan */}
        <clipPath id="pt-back-c">
          <path d={D_BACK} />
        </clipPath>
        <path d={D_BACK} fill={skin.deep} opacity={0.35} transform="translate(-4 8)" filter="url(#pt-blur6)" />
        <path d={D_BACK} fill={skin.base} />
        <g clipPath="url(#pt-back-c)">
          <path d={D_BACK} fill="url(#pt-backShade)" />
          <path d="M250 90 Q350 50 400 -30" fill="none" stroke={skin.shade} strokeWidth={46} filter="url(#pt-blur14)" opacity={0.55} />
          <path d={D_BACK} fill="url(#pt-backLight)" />
          {/* tendon samar dari buku jari ke pergelangan */}
          {KNUCKLES.map(([cx, cy], i) => (
            <path key={i} d={`M${cx + 18} ${cy + 2} Q${(cx + 360) / 2} ${(cy + (-70 + i * 4)) / 2 - 6} 360 ${-70 + i * 4 + (cy + 80) * 0.35}`} fill="none" stroke={skin.light} strokeWidth={6} filter="url(#pt-blur4)" opacity={0.6} />
          ))}
          {/* buku jari: tonjolan terang + lipatan */}
          {KNUCKLES.map(([cx, cy, r], i) => (
            <g key={"k" + i}>
              <ellipse cx={cx + 8} cy={cy - 2} rx={r} ry={r * 0.8} fill={skin.light} opacity={0.85} filter="url(#pt-blur4)" />
              <path d={`M${cx + 2} ${cy - r * 0.6} Q${cx - 4} ${cy} ${cx + 2} ${cy + r * 0.6}`} fill="none" stroke={skin.shade} strokeWidth={2} opacity={0.55} />
            </g>
          ))}
        </g>
        <path d={D_BACK} fill="none" stroke={skin.line} strokeWidth={2.2} opacity={0.45} />
        {/* jempol menjepit spidol dari sisi bawah */}
        <g transform={`rotate(${flex * -0.4} 262 44)`}>
          <Finger id="pt-f-thumb" d={D_THUMB} spine={THUMB} skin={skin} creases={[2]} drop />
          <Nail x={104} y={21} ang={200} l={28} w={19} skin={skin} />
        </g>
        {/* lipatan sela jempol-telunjuk */}
        <path d="M184 22 Q200 40 222 50" fill="none" stroke={skin.shade} strokeWidth={2.5} opacity={0.6} />
      </g>
    </g>
  );
};

/** Arah tangan dari posisi ujung: lengan berasal dari bahu di kanan bawah luar layar. */
export const handAngle = (x: number, y: number, shoulder: Pt = [1320, 2500]) => {
  const a = (Math.atan2(shoulder[1] - y, shoulder[0] - x) * 180) / Math.PI;
  return Math.max(34, Math.min(64, a - 12));
};
