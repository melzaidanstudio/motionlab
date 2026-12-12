/**
 * Bahan gaya Origami, semuanya dibuat kode (tanpa foto):
 * - serat kertas (fibre): bercak lembut, serat pendek melengkung, bintik; dipakai sebagai map + bump;
 * - bekas lipatan (crease): garis gelap tipis + garis terang di sebelahnya, digambar di koordinat lembar;
 * - "kami": muka berwarna, punggung putih, tepi krem (tebal kertas terlihat);
 * - geometri lembar (slab) dari poligon: grup 0 = muka, 1 = punggung, 2 = tepi;
 * - geometri kerucut berlipit (pleat) untuk pohon, rok, gunung: lipatan gunung-lembah bergantian.
 */
import * as THREE from "three";
import { random } from "remotion";

export type P2 = [number, number];
export type UVBox = { x0: number; y0: number; w: number; h: number };

const mk = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};
const r = (seed: string, i: number) => random(`${seed}-${i}`);

/** Serat kertas di atas warna dasar `base` (default putih). Ditile tanpa sambungan (stroke diulang di tepi). */
export const drawFibres = (g: CanvasRenderingContext2D, W: number, H: number, seed: string, strength = 1) => {
  // bercak (kertas tidak pernah rata sempurna)
  for (let i = 0; i < 90; i++) {
    const x = r(seed + "bx", i) * W;
    const y = r(seed + "by", i) * H;
    const rad = (0.04 + r(seed + "br", i) * 0.16) * W;
    const light = r(seed + "bl", i) > 0.5;
    for (const [ox, oy] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, light ? `rgba(255,255,255,${0.07 * strength})` : `rgba(90,80,60,${0.045 * strength})`);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
    }
  }
  // serat pendek
  const n = Math.round((W * H) / 190);
  for (let i = 0; i < n; i++) {
    const x = r(seed + "fx", i) * W;
    const y = r(seed + "fy", i) * H;
    const a = r(seed + "fa", i) * Math.PI * 2;
    const l = 4 + r(seed + "fl", i) * 16;
    const bend = (r(seed + "fb", i) - 0.5) * 8;
    const light = r(seed + "fc", i) > 0.45;
    g.strokeStyle = light ? `rgba(255,255,255,${(0.18 + r(seed + "fo", i) * 0.3) * strength})` : `rgba(110,100,85,${(0.06 + r(seed + "fo", i) * 0.12) * strength})`;
    g.lineWidth = 0.5 + r(seed + "fw", i) * 1.1;
    for (const [ox, oy] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) {
      const x0 = x + ox;
      const y0 = y + oy;
      if (x0 < -30 || x0 > W + 30 || y0 < -30 || y0 > H + 30) continue;
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(x0 + Math.cos(a) * l * 0.5 - Math.sin(a) * bend, y0 + Math.sin(a) * l * 0.5 + Math.cos(a) * bend, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l);
      g.stroke();
    }
  }
  // bintik
  for (let i = 0; i < n / 5; i++) {
    g.fillStyle = r(seed + "sc", i) > 0.5 ? `rgba(255,255,255,${0.35 * strength})` : `rgba(100,90,70,${0.12 * strength})`;
    g.fillRect(r(seed + "sx", i) * W, r(seed + "sy", i) * H, 1 + r(seed + "ss", i) * 1.5, 1 + r(seed + "st", i) * 1.5);
  }
};

/** Garis lipatan: lembah gelap tipis + kilau terang di satu sisi. Koordinat dalam piksel kanvas. */
export const drawCrease = (g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, w = 1, alpha = 1) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  g.lineCap = "round";
  g.strokeStyle = `rgba(70,55,40,${0.2 * alpha})`;
  g.lineWidth = 2.2 * w;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  g.strokeStyle = `rgba(255,255,255,${0.55 * alpha})`;
  g.lineWidth = 1.6 * w;
  g.beginPath();
  g.moveTo(x1 + nx * 2.4 * w, y1 + ny * 2.4 * w);
  g.lineTo(x2 + nx * 2.4 * w, y2 + ny * 2.4 * w);
  g.stroke();
};

const texCache = new Map<string, THREE.CanvasTexture>();
const toTex = (c: HTMLCanvasElement, repeat = false) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  }
  return t;
};

/** Tekstur serat putih yang ditile (map + bump untuk semua kami polos). */
export const fibreTexture = () => {
  const k = "fibre";
  if (!texCache.has(k)) {
    const c = mk(512, 512);
    const g = c.getContext("2d")!;
    g.fillStyle = "#f3f3f1";
    g.fillRect(0, 0, 512, 512);
    drawFibres(g, 512, 512, "fib");
    // lipatan halus acak (kertas pernah dilipat-buka): sangat samar
    for (let i = 0; i < 3; i++) {
      const y = 60 + r("fc", i) * 400;
      drawCrease(g, -10, y, 522, y + (r("fd", i) - 0.5) * 60, 0.7, 0.35);
    }
    texCache.set(k, toTex(c, true));
  }
  return texCache.get(k)!;
};

/**
 * Lembar dengan bekas lipatan di koordinat lembar. `lines` dalam satuan lembar, `box` = batas lembar.
 * `paint` (opsional) menggambar warna/hiasan dulu (mis. pintu rumah); kalau tidak ada, dasar putih (warna dari material).
 */
export const creasedTexture = (
  key: string,
  box: UVBox,
  lines: [number, number, number, number][],
  size = 512,
  paint?: (g: CanvasRenderingContext2D, W: number, H: number, px: (x: number, y: number) => P2) => void,
  creaseAlpha = 1,
) => {
  if (!texCache.has(key)) {
    const ar = box.w / box.h;
    const W = ar >= 1 ? size : Math.max(64, Math.round(size * ar));
    const H = ar >= 1 ? Math.max(64, Math.round(size / ar)) : size;
    const c = mk(W, H);
    const g = c.getContext("2d")!;
    const px = (x: number, y: number): P2 => [((x - box.x0) / box.w) * W, (1 - (y - box.y0) / box.h) * H];
    g.fillStyle = "#f3f3f1";
    g.fillRect(0, 0, W, H);
    if (paint) paint(g, W, H, px);
    drawFibres(g, W, H, key, 0.9);
    const lw = Math.max(0.8, W / 512);
    for (const [x1, y1, x2, y2] of lines) {
      const a = px(x1, y1);
      const b = px(x2, y2);
      drawCrease(g, a[0], a[1], b[0], b[1], lw, creaseAlpha);
    }
    texCache.set(key, toTex(c));
  }
  return texCache.get(key)!;
};

/** Tekstur bebas (gambar sendiri) + serat. */
export const paintedTexture = (key: string, W: number, H: number, paint: (g: CanvasRenderingContext2D) => void, fibre = 0.8, repeat = false) => {
  if (!texCache.has(key)) {
    const c = mk(W, H);
    const g = c.getContext("2d")!;
    paint(g);
    if (fibre > 0) drawFibres(g, W, H, key, fibre);
    texCache.set(key, toTex(c, repeat));
  }
  return texCache.get(key)!;
};

// ---------------------------------------------------------------------------------------------
// Material

export type Paper = { front: THREE.Material; back: THREE.Material; edge: THREE.Material; arr: THREE.Material[] };

/** Palet kami (kertas origami): warna pekat-lembut, bukan pastel. */
export const KAMI = {
  vermilion: "#e0503a",
  coral: "#ec7a5c",
  mustard: "#e8b23a",
  sun: "#f2c94c",
  leaf: "#6fa75a",
  moss: "#4f8a4b",
  grass: "#a9c97f",
  teal: "#2f8f8a",
  river: "#3f86c6",
  indigo: "#34508f",
  plum: "#8a4f86",
  pink: "#e98aa0",
  sky: "#cfe4ef",
  skin: "#f0c49b",
  ink: "#2b2a33",
  kraft: "#b98a5a",
  cream: "#f6f1e6",
  white: "#f7f4ec",
};

export const BACK_WHITE = "#f8f5ee";
export const EDGE = "#ece4d3";

const matCache = new Map<string, THREE.MeshStandardMaterial>();
type MatOpt = { map?: THREE.Texture; rough?: number; glow?: number; side?: THREE.Side; bump?: number; opacity?: number; repeat?: number };

/** Satu permukaan kertas. `glow` = cahaya yang menembus kertas (translusen palsu). */
export const kamiMat = (color: string, o: MatOpt = {}) => {
  const key = `${color}|${o.map?.uuid ?? "f"}|${o.rough ?? 0.92}|${o.glow ?? 0.1}|${o.side ?? 0}|${o.bump ?? 1}|${o.opacity ?? 1}|${o.repeat ?? 1}`;
  if (!matCache.has(key)) {
    let map = o.map;
    if (!map) {
      map = fibreTexture();
      if (o.repeat && o.repeat !== 1) {
        map = map.clone();
        map.repeat.set(o.repeat, o.repeat);
        map.needsUpdate = true;
      }
    }
    const m = new THREE.MeshStandardMaterial({
      color,
      map,
      bumpMap: map,
      bumpScale: 0.9 * (o.bump ?? 1),
      roughness: o.rough ?? 0.92,
      metalness: 0,
      emissive: new THREE.Color(color).multiplyScalar(o.glow ?? 0.1),
      side: o.side ?? THREE.FrontSide,
      transparent: (o.opacity ?? 1) < 1,
      opacity: o.opacity ?? 1,
    });
    matCache.set(key, m);
  }
  return matCache.get(key)!;
};

const paperCache = new Map<string, Paper>();
/** Satu lembar kami: muka berwarna, punggung putih, tepi krem. `frontMap` untuk lembar bergambar/berlipat. */
export const paper = (color: string, frontMap?: THREE.Texture, backColor = BACK_WHITE, glow = 0.1, backSharesMap = true): Paper => {
  const key = `${color}|${frontMap?.uuid ?? "-"}|${backColor}|${glow}|${backSharesMap}`;
  if (!paperCache.has(key)) {
    const front = kamiMat(color, { map: frontMap, glow });
    const back = kamiMat(backColor, { map: backSharesMap ? frontMap : undefined, glow: 0.14 });
    const edge = kamiMat(EDGE, { rough: 1, glow: 0.12, bump: 0 });
    paperCache.set(key, { front, back, edge, arr: [front, back, edge] });
  }
  return paperCache.get(key)!;
};

// ---------------------------------------------------------------------------------------------
// Geometri

const geoCache = new Map<string, THREE.BufferGeometry>();

/**
 * Lembar kertas setebal `t` dari poligon di bidang XY (muka menghadap +z).
 * UV muka/punggung: dari `uv` (batas lembar) atau ditile per satuan dunia.
 */
export const slabGeometry = (poly: P2[], t: number, uv?: UVBox, tile = 0.7) => {
  const key = JSON.stringify([poly, t, uv, tile]);
  if (geoCache.has(key)) return geoCache.get(key)!;
  let pts = poly.map((p) => new THREE.Vector2(p[0], p[1]));
  if (THREE.ShapeUtils.isClockWise(pts)) pts = pts.reverse();
  const tris = THREE.ShapeUtils.triangulateShape(pts, []);
  const pos: number[] = [];
  const nor: number[] = [];
  const uvs: number[] = [];
  const U = (x: number, y: number) => (uv ? [(x - uv.x0) / uv.w, (y - uv.y0) / uv.h] : [x * tile, y * tile]);
  for (const [a, b, c] of tris)
    for (const i of [a, b, c]) {
      pos.push(pts[i].x, pts[i].y, t / 2);
      nor.push(0, 0, 1);
      uvs.push(...U(pts[i].x, pts[i].y));
    }
  const nf = tris.length * 3;
  for (const [a, b, c] of tris)
    for (const i of [a, c, b]) {
      pos.push(pts[i].x, pts[i].y, -t / 2);
      nor.push(0, 0, -1);
      uvs.push(...U(pts[i].x, pts[i].y));
    }
  let ns = 0;
  let run = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const L = Math.hypot(dx, dy) || 1;
    const nx = dy / L;
    const ny = -dx / L;
    const quad: [number, number, number, number][] = [
      [p.x, p.y, -t / 2, run],
      [q.x, q.y, -t / 2, run + L],
      [q.x, q.y, t / 2, run + L],
      [p.x, p.y, -t / 2, run],
      [q.x, q.y, t / 2, run + L],
      [p.x, p.y, t / 2, run],
    ];
    for (const [x, y, z, u] of quad) {
      pos.push(x, y, z);
      nor.push(nx, ny, 0);
      uvs.push(u * 2, z > 0 ? 0.02 : 0);
    }
    run += L;
    ns += 6;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.addGroup(0, nf, 0);
  g.addGroup(nf, nf, 1);
  g.addGroup(nf * 2, ns, 2);
  geoCache.set(key, g);
  return g;
};

export const rect = (w: number, h: number, cx = 0, cy = 0): P2[] => [
  [cx - w / 2, cy - h / 2],
  [cx + w / 2, cy - h / 2],
  [cx + w / 2, cy + h / 2],
  [cx - w / 2, cy + h / 2],
];

/**
 * Kerucut/frustum berlipit: `n` lipit, tiap lipit = punggung gunung (radius penuh) + lembah (radius*(1-depth)).
 * Normal datar per segi, jadi lipatan terbaca sebagai patahan tajam. rTop=0 => kerucut.
 */
export const pleatGeometry = (rBottom: number, rTop: number, h: number, n: number, depth = 0.18, twist = 0) => {
  const key = `pleat|${rBottom}|${rTop}|${h}|${n}|${depth}|${twist}`;
  if (geoCache.has(key)) return geoCache.get(key)!;
  const pos: number[] = [];
  const uvs: number[] = [];
  const m = n * 2;
  const ring = (rad: number, y: number, tw: number) =>
    Array.from({ length: m }, (_, i) => {
      const a = (i / m) * Math.PI * 2 + tw;
      const rr = i % 2 === 0 ? rad : rad * (1 - depth);
      return [Math.sin(a) * rr, y, Math.cos(a) * rr];
    });
  const bot = ring(rBottom, 0, 0);
  const top = rTop > 0 ? ring(rTop, h, twist) : null;
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % m;
    const u0 = i / m;
    const u1 = (i + 1) / m;
    if (top) {
      pos.push(...bot[i], ...bot[j], ...top[j], ...bot[i], ...top[j], ...top[i]);
      uvs.push(u0 * 3, 0, u1 * 3, 0, u1 * 3, 1, u0 * 3, 0, u1 * 3, 1, u0 * 3, 1);
    } else {
      pos.push(...bot[i], ...bot[j], 0, h, 0);
      uvs.push(u0 * 3, 0, u1 * 3, 0, (u0 + u1) * 1.5, 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  geoCache.set(key, g);
  return g;
};

/** Prisma segitiga berlipit (lengan, kaki, batang): kertas dilipat jadi tabung tiga sisi. */
export const prismGeometry = (r: number, len: number, sides = 3) => {
  const key = `prism|${r}|${len}|${sides}`;
  if (geoCache.has(key)) return geoCache.get(key)!;
  const g = new THREE.CylinderGeometry(r, r * 0.92, len, sides, 1, false).toNonIndexed();
  g.translate(0, -len / 2, 0);
  g.computeVertexNormals();
  geoCache.set(key, g);
  return g;
};
