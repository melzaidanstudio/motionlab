import React from "react";
import { Bead, beadD, beads, ellipse, polyD, Pt } from "./geom";
import { KREM, KULIT, MALAM, NILA, SOGA, TEMBAGA } from "./palette";

/**
 * Tangan perajin, digambar dengan bahasa batik: bidang kulit warna soga, garis tepi krem seperti
 * garis malam yang sudah dilorod (manik-manik canting), lipatan jari dengan soga tua,
 * lengan baju kebaya nila dengan isen cecek. Satu perempuan, dua tangan: kiri dan kanan.
 */

/** Kurva Catmull-Rom halus melewati titik-titik (untuk menggambar bentuk dengan mudah). */
export const smooth = (pts: Pt[], closed = true, n = 10): Pt[] => {
  const out: Pt[] = [];
  const L = pts.length;
  const get = (i: number) => (closed ? pts[(i + L) % L] : pts[Math.max(0, Math.min(L - 1, i))]);
  const segs = closed ? L : L - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(closed ? out[0] : pts[L - 1]);
  return out;
};

type Part = { fill: string; poly: string; line: string; lineColor: string; opacity?: number };
const cache = new Map<string, Part[]>();

/** Satu bidang: isi + garis tepi bermanik. */
const part = (pts: Pt[], fill: string, seed: string, lineR = 2.6, lineColor = KREM, closed = true): Part => {
  const sm = smooth(pts, closed);
  const bs: Bead[] = beads(sm, lineR, seed, 2.6);
  return { fill, poly: closed ? polyD(sm) : "", line: beadD(bs), lineColor };
};
const crease = (pts: Pt[], seed: string, color: string = KULIT.deep, r = 2): Part => {
  const sm = smooth(pts, false);
  return { fill: "none", poly: "", line: beadD(beads(sm, r, seed, 2.4)), lineColor: color };
};
const dots = (pts: Pt[], r: number, color: string): Part => ({
  fill: "none",
  poly: "",
  line: beadD(pts.map((p) => ({ x: p[0], y: p[1], r }))),
  lineColor: color,
});

/** Lengan baju kebaya: nila, cecek krem, manset bergaris miring. */
const sleeve = (poly: Pt[], cuff: Pt[], seed: string, box: [number, number, number, number]): Part[] => {
  const [x0, y0, x1, y1] = box;
  const ds: Pt[] = [];
  for (let x = x0; x < x1; x += 22) for (let y = y0; y < y1; y += 22) ds.push([x + ((y / 22) % 2) * 11, y]);
  const inside = (p: Pt) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  return [part(poly, NILA.mid, seed + "s", 2.8), dots(ds.filter(inside), 2.6, KREM), part(cuff, SOGA.mid, seed + "c", 2.6)];
};

export type Tool = "pensil" | "canting" | "kayu";
const GRIP: Record<Tool, number> = { pensil: 70, canting: 150, kayu: 170 };

const toolParts = (tool: Tool): Part[] => {
  if (tool === "pensil") {
    return [
      part([[34, -9], [380, -9], [386, 0], [380, 9], [34, 9]], NILA.mid, "pb", 2.2),
      dots([[80, 0], [130, 0], [180, 0], [230, 0], [280, 0], [330, 0], [366, 0]], 2.4, KREM),
      part([[5, -2], [34, -9], [34, 9], [5, 2]], MALAM.wax, "pw", 1.8),
      part([[-1, 0], [9, -3], [9, 3]], "#2b2622", "pg", 1.2, "#2b2622"),
    ];
  }
  if (tool === "canting") {
    return [
      part([[104, -14], [470, -10], [476, -1], [470, 8], [104, 5]], SOGA.light, "cg", 2.2),
      dots([[175, -3], [250, -2], [330, -1], [420, -1]], 2.4, SOGA.deep),
      crease([[380, -11], [380, 7]], "cr3", SOGA.deep, 1.8),
      crease([[214, -11], [214, 6]], "cr1", SOGA.deep, 1.8),
      crease([[290, -10], [290, 7]], "cr2", SOGA.deep, 1.8),
      part([[-3, -1], [18, -12], [40, -24], [46, -17], [22, -4], [3, 4]], TEMBAGA.base, "cc", 1.8, TEMBAGA.light),
      part(ellipse(76, -28, 40, 27, -0.08, 34).slice(0, 34), TEMBAGA.base, "cb", 2.6, TEMBAGA.light),
      part(ellipse(72, -38, 24, 9, -0.1, 24).slice(0, 24), MALAM.waxDeep, "cm", 1.6, MALAM.gloss),
      crease([[48, -18], [62, -8], [96, -6], [112, -16]], "cbl", TEMBAGA.dark, 1.6),
    ];
  }
  return [part([[0, -7], [440, -9], [446, 0], [440, 9], [0, 7], [-4, 0]], SOGA.mid, "kb", 2.2)];
};

/** Tangan kanan yang memegang alat seperti pena. Titik (0,0) = ujung alat. */
const toolHandParts = (tool: Tool): Part[] => {
  const key = "T" + tool;
  const hit = cache.get(key);
  if (hit) return hit;
  const G = GRIP[tool];
  const g = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [x + G, y]);
  const el = (x: number, y: number, rx: number, ry: number, rot: number) => ellipse(x + G, y, rx, ry, rot, 22).slice(0, 22);
  const parts: Part[] = [
    ...sleeve(g([[300, -80], [760, -70], [780, 200], [300, 150]]), g([[300, -80], [340, -80], [340, 152], [300, 150]]), "tsl", [G + 300, -90, G + 790, 210]),
    part(g([[230, -60], [310, -78], [312, 140], [236, 90]]), KULIT.base, "tfa", 2.6),
    // punggung tangan
    part(g([[98, -62], [170, -86], [252, -62], [290, 0], [270, 62], [214, 96], [156, 104], [112, 84], [94, 30], [90, -22]]), KULIT.base, "tbh", 2.8),
    crease(g([[120, -54], [128, -40]]), "tkn1"),
    crease(g([[146, -66], [154, -50]]), "tkn2"),
    crease(g([[170, -70], [196, -40], [206, -4]]), "tk1"),
    crease(g([[230, -54], [248, -16]]), "tk2"),
    // jari tengah, manis, kelingking menekuk di bawah
    part(el(76, 66, 28, 18, 0.55), KULIT.base, "tc1", 2.4),
    part(el(108, 90, 25, 16, 0.6), KULIT.base, "tc2", 2.4),
    part(el(138, 106, 21, 14, 0.65), KULIT.base, "tc3", 2.4),
    ...toolParts(tool),
    // ibu jari di sisi bawah alat
    part(g([[-2, 22], [12, 12], [56, 18], [114, 26], [134, 52], [118, 76], [62, 62], [14, 44]]), KULIT.base, "tth", 2.6),
    part(el(14, 26, 12, 8, 0.3), KREM, "tthn", 1.5, KULIT.deep),
    crease(g([[58, 24], [66, 48]]), "tth1"),
    // telunjuk di atas alat
    part(g([[-18, -10], [4, -30], [58, -46], [118, -70], [138, -36], [124, -16], [62, -6], [12, 2], [-10, 4]]), KULIT.base, "tix", 2.6),
    part(el(-2, -12, 13, 8, -0.3), KREM, "tixn", 1.5, KULIT.deep),
    crease(g([[34, -36], [40, -4]]), "tix1"),
    crease(g([[80, -52], [88, -12]]), "tix2"),
  ];
  cache.set(key, parts);
  return parts;
};

/** Tangan kiri memegang tepi kain: jari di depan kain, ibu jari di belakang. Titik (0,0) = tepi kain. */
const holdHandParts = (): Part[] => {
  const key = "H";
  const hit = cache.get(key);
  if (hit) return hit;
  const fingers: [number, number][] = [[-36, 24], [-12, 36], [12, 33], [35, 22]];
  const parts: Part[] = [
    ...sleeve([[-210, -60], [-560, -40], [-560, 150], [-200, 90]], [[-210, -60], [-250, -58], [-245, 96], [-200, 90]], "hsl", [-570, -70, -190, 160]),
    part([[-110, -48], [-230, -60], [-220, 92], [-110, 58]], KULIT.base, "hfa", 2.6),
    part([[-20, -56], [-90, -66], [-140, -40], [-150, 18], [-118, 62], [-50, 60], [-22, 46]], KULIT.base, "hbh", 2.8),
    crease([[-70, -48], [-66, -20]], "hk1"),
    crease([[-80, 6], [-74, 34]], "hk2"),
  ];
  fingers.forEach(([y, x2], i) => {
    parts.push(part([[-34, y - 11], [x2 - 8, y - 12], [x2 + 4, y - 5], [x2 + 4, y + 5], [x2 - 8, y + 11], [-34, y + 11]], KULIT.base, "hf" + i, 2.3));
    parts.push(part(ellipse(x2 - 7, y, 7, 6, 0, 18).slice(0, 18), KREM, "hn" + i, 1.3, KULIT.deep));
    parts.push(crease([[x2 - 26, y - 9], [x2 - 24, y + 9]], "hc" + i, KULIT.deep, 1.6));
  });
  cache.set(key, parts);
  return parts;
};

const PartsSvg: React.FC<{ parts: Part[] }> = ({ parts }) => (
  <>
    {parts.map((p, i) => (
      <g key={i}>
        {p.poly ? <path d={p.poly} fill={p.fill} /> : null}
        {p.line ? <path d={p.line} fill={p.lineColor} /> : null}
      </g>
    ))}
  </>
);

/** Tangan kanan dengan alat. x,y = ujung alat (koordinat induk), angle = derajat arah lengan. */
export const ToolHand: React.FC<{ tool: Tool; x: number; y: number; angle?: number; scale?: number; steam?: number; frame?: number }> = ({
  tool,
  x,
  y,
  angle = 38,
  scale = 0.78,
  steam = 0,
  frame = 0,
}) => (
  <>
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
    <g transform="translate(5 9)" opacity={0.3}>
      {toolHandParts(tool).map((p, i) => (p.poly ? <path key={i} d={p.poly} fill="#1a0a02" /> : null))}
    </g>
    <PartsSvg parts={toolHandParts(tool)} />
  </g>
  {tool === "canting" && steam > 0 ? (() => {
    const a = (angle * Math.PI) / 180;
    const bx = 74 * scale, by = -50 * scale;
    return <Steam x={x + bx * Math.cos(a) - by * Math.sin(a)} y={y + bx * Math.sin(a) + by * Math.cos(a)} frame={frame} amount={steam} />;
  })() : null}
  </>
);

/** Uap dari malam panas: garis krem bergelombang naik (digambar seperti garis canting). */
export const Steam: React.FC<{ x: number; y: number; frame: number; amount: number; n?: number; h?: number }> = ({ x, y, frame, amount, n = 3, h = 90 }) => (
  <g opacity={amount}>
    {Array.from({ length: n }, (_, k) => {
      const ph = (frame * 0.022 + k / n) % 1;
      const pts: Pt[] = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        pts.push([x + (k - (n - 1) / 2) * 16 + Math.sin(t * 6 + frame * 0.12 + k) * 7, y - t * h - ph * 30]);
      }
      return (
        <path key={k} d={beadD(beads(pts, 2.2, "st" + k, 4))} fill={KREM} opacity={Math.sin(ph * Math.PI) * 0.8} />
      );
    })}
  </g>
);

/** Tangan memegang tepi kain. side L = tangan kiri di tepi kiri; R = tangan kanan (cermin). */
export const HoldHand: React.FC<{ side: "L" | "R"; x: number; y: number; tilt?: number; scale?: number }> = ({ side, x, y, tilt = 0, scale = 0.9 }) => (
  <g transform={`translate(${x} ${y}) scale(${side === "L" ? scale : -scale} ${scale}) rotate(${tilt})`}>
    <g transform="translate(4 10)" opacity={0.3}>
      {holdHandParts().map((p, i) => (p.poly ? <path key={i} d={p.poly} fill="#1a0a02" /> : null))}
    </g>
    <PartsSvg parts={holdHandParts()} />
  </g>
);
