/**
 * Kamera & transisi kartun. Gaya ini memakai POTONG KERAS + "pop" (adegan baru masuk dengan skala 1.06 -> 1),
 * zoom cepat ke detail (punch-in), getar untuk benturan, iris (lingkaran menutup), sapuan warna, dan efek
 * "putar mundur" untuk kilas balik.
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { BIG, C, H, W } from "./palette";

/** Transform kamera: titik dunia (x,y) ditaruh di tengah layar (cx,cy) dengan zoom z. */
export const cam = (x: number, y: number, z: number, cx = 540, cy = 1000) => `translate(${cx} ${cy}) scale(${z}) translate(${-x} ${-y})`;

/** Interpolasi kamera antar kunci [frame, x, y, zoom] dengan easing inOut. */
export const camKeys = (f: number, keys: [number, number, number, number][], cx = 540, cy = 1000) => {
  const fr = keys.map((k) => k[0]);
  const o = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const, easing: Easing.inOut(Easing.cubic) };
  if (keys.length === 1) return cam(keys[0][1], keys[0][2], keys[0][3], cx, cy);
  const seg = (i: number) => {
    let k = 0;
    while (k < keys.length - 2 && f > keys[k + 1][0]) k++;
    return interpolate(f, [keys[k][0], keys[k + 1][0]], [keys[k][i], keys[k + 1][i]], o);
  };
  void fr;
  return cam(seg(1), seg(2), seg(3), cx, cy);
};

/** Getar (benturan): amplitudo turun dalam `len` frame setelah `at`. Pakai sebagai translate tambahan. */
export const shake = (f: number, at: number, amp = 14, len = 10) => {
  if (f < at || f > at + len) return "";
  const k = 1 - (f - at) / len;
  return `translate(${Math.sin(f * 2.7) * amp * k} ${Math.cos(f * 3.3) * amp * k})`;
};

/** Pop masuk adegan: skala 1.06 -> 1 di 6 frame pertama. Bungkus seluruh adegan. */
export const popIn = (f: number, from: number) => {
  const s = interpolate(f, [from, from + 6], [1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  return `translate(540 960) scale(${s}) translate(-540 -960)`;
};

/** Iris: lingkaran tinta menutup ke titik (x,y) di [a,b], lalu membuka di [b, b+open] (opsional).
 *  `minR` = jari-jari terkecil (mis. 110) supaya benda tetap terlihat dan tidak ada frame hitam kosong;
 *  sambung dua adegan dengan Iris menutup (adegan lama) + Iris a=b membuka (adegan baru) memakai minR yang sama. */
export const Iris: React.FC<{ f: number; a: number; b: number; x?: number; y?: number; open?: number; minR?: number }> = ({ f, a, b, x = 540, y = 960, open = 0, minR = 0 }) => {
  if (f < a || f > b + open) return null;
  const R = 1300;
  const r =
    f <= b
      ? b <= a
        ? minR
        : interpolate(f, [a, b], [R, minR], { easing: Easing.in(Easing.cubic) })
      : interpolate(f, [b, b + open], [minR, R], { easing: Easing.out(Easing.cubic) });
  return <path d={`M0,0 H${W} V${H} H0 Z M${x - r},${y} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0 Z`} fill={C.ink} fillRule="evenodd" />;
};

/** Sapuan warna diagonal (ganti tempat/topik): pita melintas di [a, a+len]; potong adegan di tengahnya. */
export const Swipe: React.FC<{ f: number; a: number; len?: number; color?: string }> = ({ f, a, len = 10, color = C.red }) => {
  if (f < a || f > a + len) return null;
  const t = interpolate(f, [a, a + len], [-1.4, 1.4], { easing: Easing.inOut(Easing.cubic) });
  const x = t * W;
  return (
    <g transform={`translate(${x} 0) skewX(-14)`}>
      <rect x={-60} y={-200} width={W + 120} height={H + 400} fill={color} stroke={C.ink} strokeWidth={10} />
      <rect x={W * 0.2} y={-200} width={60} height={H + 400} fill={C.yellow} />
    </g>
  );
};

/** Efek "putar mundur": garis-garis horizontal bergeser + ikon ◀◀ + penghitung tahun berputar balik. */
export const Rewind: React.FC<{ f: number; a: number; b: number; from?: string; to?: string }> = ({ f, a, b, from, to }) => {
  if (f < a || f > b) return null;
  const t = (f - a) / Math.max(1, b - a);
  return (
    <g>
      <rect width={W} height={H} fill={C.ink} opacity={0.25} />
      {Array.from({ length: 14 }, (_, i) => {
        const y = ((i * 150 + f * 70) % (H + 200)) - 100;
        return <rect key={i} x={0} y={y} width={W} height={10 + (i % 3) * 6} fill={C.white} opacity={0.35} />;
      })}
      <g transform={`translate(540 1000) scale(${1 + Math.sin(f * 0.8) * 0.05})`}>
        <circle r={120} fill={C.white} stroke={C.ink} strokeWidth={8} />
        <path d="M-10,-50 L-80,0 L-10,50 Z M70,-50 L0,0 L70,50 Z" fill={C.red} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      </g>
      {from && to ? (
        <text x={540} y={1250} textAnchor="middle" fontFamily={BIG} fontWeight={800} fontSize={90} fill={C.white} stroke={C.ink} strokeWidth={8} paintOrder="stroke">
          {t < 0.5 ? from : to}
        </text>
      ) : null}
    </g>
  );
};

/** Kilat putih singkat (kejutan / foto). */
export const Flash: React.FC<{ f: number; at: number; len?: number }> = ({ f, at, len = 6 }) => {
  if (f < at || f > at + len) return null;
  return <rect width={W} height={H} fill={C.white} opacity={1 - (f - at) / len} />;
};

/** Garis kejut memancar dari titik (x,y) — untuk "!" dan penemuan. */
export const Burst: React.FC<{ f: number; from: number; x: number; y: number; r?: number; n?: number; color?: string }> = ({ f, from, x, y, r = 140, n = 12, color = C.ink }) => {
  if (f < from || f > from + 14) return null;
  const t = (f - from) / 14;
  return (
    <g transform={`translate(${x} ${y})`} opacity={1 - t}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r0 = r * (0.5 + t * 0.6);
        const r1 = r0 + 40;
        return <path key={i} d={`M${Math.cos(a) * r0},${Math.sin(a) * r0} L${Math.cos(a) * r1},${Math.sin(a) * r1}`} stroke={color} strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
};

/**
 * Kamera ruang tetap: dorong `z` kali dan turunkan supaya meja & tokoh mengisi bagian bawah layar
 * (titik dunia (540, 1100) jatuh di layar (540, 1150)). `rx/ry` mengubah titik dunia ke layar — pakai untuk
 * papan nama, balon, dan iris yang digambar DI LUAR transform kamera.
 */
export const roomCam = (z = 1.22) => ({
  t: `translate(540 1150) scale(${z}) translate(-540 -1100)`,
  rx: (x: number) => 540 + (x - 540) * z,
  ry: (y: number) => 1150 + (y - 1100) * z,
});
