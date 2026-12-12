/**
 * Pembuat path SVG. SEMUA memakai perintah absolut M, L, C, Q, Z saja, supaya kotak batas (bbox)
 * bisa dihitung dari angka path (dipakai titik raster). Jangan menulis path dengan a/h/v/huruf kecil
 * kalau path itu dipakai di <Ink> dengan tone.
 */
export type Pt = readonly [number, number];

const f = (n: number) => Math.round(n * 10) / 10;

export const ell = (cx: number, cy: number, rx: number, ry: number): string => {
  const k = 0.5523;
  return (
    `M ${f(cx - rx)} ${f(cy)} C ${f(cx - rx)} ${f(cy - ry * k)} ${f(cx - rx * k)} ${f(cy - ry)} ${f(cx)} ${f(cy - ry)} ` +
    `C ${f(cx + rx * k)} ${f(cy - ry)} ${f(cx + rx)} ${f(cy - ry * k)} ${f(cx + rx)} ${f(cy)} ` +
    `C ${f(cx + rx)} ${f(cy + ry * k)} ${f(cx + rx * k)} ${f(cy + ry)} ${f(cx)} ${f(cy + ry)} ` +
    `C ${f(cx - rx * k)} ${f(cy + ry)} ${f(cx - rx)} ${f(cy + ry * k)} ${f(cx - rx)} ${f(cy)} Z`
  );
};

export const rect = (x: number, y: number, w: number, h: number): string =>
  `M ${f(x)} ${f(y)} L ${f(x + w)} ${f(y)} L ${f(x + w)} ${f(y + h)} L ${f(x)} ${f(y + h)} Z`;

export const rr = (x: number, y: number, w: number, h: number, r: number): string =>
  `M ${f(x + r)} ${f(y)} L ${f(x + w - r)} ${f(y)} Q ${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)} ` +
  `L ${f(x + w)} ${f(y + h - r)} Q ${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)} ` +
  `L ${f(x + r)} ${f(y + h)} Q ${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)} L ${f(x)} ${f(y + r)} Q ${f(x)} ${f(y)} ${f(x + r)} ${f(y)} Z`;

export const poly = (pts: readonly Pt[], close = true): string =>
  pts.map((p, i) => `${i ? "L" : "M"} ${f(p[0])} ${f(p[1])}`).join(" ") + (close ? " Z" : "");

/** Kurva halus tertutup melewati semua titik (Catmull-Rom jadi kubik). */
export const blob = (pts: readonly Pt[], close = true, tension = 1): string => {
  const n = pts.length;
  const at = (i: number) => (close ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const t = tension / 6;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += ` C ${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + (close ? " Z" : "");
};

/** Kapsul (segmen lengan/kaki) dari a ke b, tebal w, ujung bulat. */
export const capsule = (a: Pt, b: Pt, w: number, wb = w): string => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  const nx = -uy, ny = ux;
  const ra = w / 2, rb = wb / 2, k = 0.5523;
  const A1: Pt = [a[0] + nx * ra, a[1] + ny * ra], A2: Pt = [a[0] - nx * ra, a[1] - ny * ra];
  const B1: Pt = [b[0] + nx * rb, b[1] + ny * rb], B2: Pt = [b[0] - nx * rb, b[1] - ny * rb];
  const Bt: Pt = [b[0] + ux * rb, b[1] + uy * rb], At: Pt = [a[0] - ux * ra, a[1] - uy * ra];
  return (
    `M ${f(A1[0])} ${f(A1[1])} L ${f(B1[0])} ${f(B1[1])} ` +
    `C ${f(B1[0] + ux * rb * k)} ${f(B1[1] + uy * rb * k)} ${f(Bt[0] + nx * rb * k)} ${f(Bt[1] + ny * rb * k)} ${f(Bt[0])} ${f(Bt[1])} ` +
    `C ${f(Bt[0] - nx * rb * k)} ${f(Bt[1] - ny * rb * k)} ${f(B2[0] + ux * rb * k)} ${f(B2[1] + uy * rb * k)} ${f(B2[0])} ${f(B2[1])} ` +
    `L ${f(A2[0])} ${f(A2[1])} ` +
    `C ${f(A2[0] - ux * ra * k)} ${f(A2[1] - uy * ra * k)} ${f(At[0] - nx * ra * k)} ${f(At[1] - ny * ra * k)} ${f(At[0])} ${f(At[1])} ` +
    `C ${f(At[0] + nx * ra * k)} ${f(At[1] + ny * ra * k)} ${f(A1[0] - ux * ra * k)} ${f(A1[1] - uy * ra * k)} ${f(A1[0])} ${f(A1[1])} Z`
  );
};

/** Kotak batas dari angka path (hanya benar untuk path absolut tanpa A/H/V). */
export const bboxOf = (d: string): [number, number, number, number] => {
  const nums = (d.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? []).map(Number);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i + 1 < nums.length; i += 2) {
    x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]);
    y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]);
  }
  return [x0, y0, x1 - x0, y1 - y0];
};

/** Arah dari derajat: 0 = ke bawah, 90 = ke kanan, 180 = ke atas, -90 = ke kiri. */
export const dir = (deg: number, len: number): Pt => {
  const r = (deg * Math.PI) / 180;
  return [Math.sin(r) * len, Math.cos(r) * len];
};
export const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
