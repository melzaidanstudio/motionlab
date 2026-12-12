// Bentuk dasar sebagai string path SVG. Koordinat dunia (lembar), y ke bawah.
export type Pt = [number, number];

export const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;

export const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}` +
  `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

/** Lingkaran sebagai path (mulai dari kiri, searah jarum jam) supaya bisa tergambar. */
export const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}A${r} ${r} 0 1 1 ${cx + r} ${cy}A${r} ${r} 0 1 1 ${cx - r} ${cy}Z`;

export const poly = (pts: Pt[], close = true) =>
  pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("") + (close ? "Z" : "");

export const line = (a: Pt, b: Pt) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;

/** Busur dari sudut a0 ke a1 (derajat, 0 = kanan, 90 = bawah). */
export const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number): Pt => [cx + Math.cos((a * Math.PI) / 180) * r, cy + Math.sin((a * Math.PI) / 180) * r];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = a1 > a0 ? 1 : 0;
  return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${large} ${sweep} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};

/** Pegas ulir: zig-zag vertikal dari y0 ke y1 dengan `coils` lilitan. */
export const spring = (cx: number, y0: number, y1: number, w: number, coils = 7) => {
  const pts: Pt[] = [[cx, y0]];
  const n = coils * 2;
  for (let i = 0; i <= n; i++) {
    const y = y0 + ((y1 - y0) * (i + 0.5)) / (n + 1);
    pts.push([cx + (i % 2 ? w / 2 : -w / 2), y]);
  }
  pts.push([cx, y1]);
  return poly(pts, false);
};

/** Gagang gembok (huruf U) sebagai satu garis tepi: kaki kiri sampai yl, kaki kanan sampai yr. */
export const shackle = (ro: number, ri: number, cy: number, yl: number, yr: number) =>
  `M${-ro} ${yl}V${cy}A${ro} ${ro} 0 0 1 ${ro} ${cy}V${yr}H${ri}V${cy}A${ri} ${ri} 0 0 0 ${-ri} ${cy}V${yl}Z`;
