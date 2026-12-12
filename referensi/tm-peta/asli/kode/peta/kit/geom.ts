/** Geometri 2D sederhana di koordinat dunia peta (satuan bebas, mis. 250 = 1 km). */
export type P = { x: number; y: number };

export const dist = (a: P, b: P) => Math.hypot(b.x - a.x, b.y - a.y);

/** Panjang kumulatif tiap titik garis. */
export const cumLengths = (pts: P[]): number[] => {
  const out = [0];
  for (let i = 1; i < pts.length; i++) out.push(out[i - 1] + dist(pts[i - 1], pts[i]));
  return out;
};

/** Titik dan arah pada jarak s sepanjang garis. */
export const pointAtLen = (pts: P[], s: number): P & { dx: number; dy: number } => {
  const L = cumLengths(pts);
  const total = L[L.length - 1];
  const t = Math.max(0, Math.min(total, s));
  for (let i = 1; i < pts.length; i++) {
    if (t <= L[i] || i === pts.length - 1) {
      const seg = L[i] - L[i - 1] || 1;
      const u = (t - L[i - 1]) / seg;
      const a = pts[i - 1];
      const b = pts[i];
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, dx: (b.x - a.x) / seg, dy: (b.y - a.y) / seg };
    }
  }
  return { ...pts[0], dx: 1, dy: 0 };
};

/** Potongan awal garis sampai jarak s (untuk rute yang tergambar). */
export const slicePolyline = (pts: P[], s: number): P[] => {
  const L = cumLengths(pts);
  const out: P[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (L[i] <= s) out.push(pts[i]);
    else {
      const p = pointAtLen(pts, s);
      out.push({ x: p.x, y: p.y });
      break;
    }
  }
  return out;
};

/** Haluskan garis (Catmull-Rom), untuk sungai dan jalan lengkung. */
export const smooth = (pts: P[], steps = 10): P[] => {
  if (pts.length < 3) return pts;
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};

/** Garis bertebal w menjadi poligon (sambungan miter, dibatasi). */
export const strokeToPolygon = (pts: P[], w: number): P[] => {
  const n = pts.length;
  const left: P[] = [];
  const right: P[] = [];
  const segN = (i: number) => {
    const a = pts[i];
    const b = pts[i + 1];
    const l = dist(a, b) || 1;
    return { x: -(b.y - a.y) / l, y: (b.x - a.x) / l };
  };
  for (let i = 0; i < n; i++) {
    const n0 = segN(Math.max(0, i - 1));
    const n1 = segN(Math.min(n - 2, i));
    let mx = n0.x + n1.x;
    let my = n0.y + n1.y;
    const ml = Math.hypot(mx, my) || 1;
    mx /= ml;
    my /= ml;
    const dot = mx * n1.x + my * n1.y || 1;
    const len = Math.min((w / 2) / dot, w * 1.5);
    left.push({ x: pts[i].x + mx * len, y: pts[i].y + my * len });
    right.push({ x: pts[i].x - mx * len, y: pts[i].y - my * len });
  }
  return [...left, ...right.reverse()];
};

/** Persegi panjang bersudut bulat sebagai poligon. */
export const roundRect = (x: number, y: number, w: number, h: number, r: number, seg = 4): P[] => {
  const rr = Math.min(r, w / 2, h / 2);
  const out: P[] = [];
  const corners = [
    { cx: x + w - rr, cy: y + rr, a0: -Math.PI / 2 },
    { cx: x + w - rr, cy: y + h - rr, a0: 0 },
    { cx: x + rr, cy: y + h - rr, a0: Math.PI / 2 },
    { cx: x + rr, cy: y + rr, a0: Math.PI },
  ];
  for (const c of corners) {
    for (let s = 0; s <= seg; s++) {
      const a = c.a0 + (s / seg) * (Math.PI / 2);
      out.push({ x: c.cx + Math.cos(a) * rr, y: c.cy + Math.sin(a) * rr });
    }
  }
  return out;
};

export const circlePts = (c: P, r: number, seg = 72): P[] =>
  Array.from({ length: seg }, (_, i) => {
    const a = (i / seg) * Math.PI * 2;
    return { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r };
  });

/** Jarak titik ke garis (untuk menyingkirkan blok yang kena sungai). */
export const distToPolyline = (p: P, pts: P[]): number => {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
    best = Math.min(best, Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t)));
  }
  return best;
};
