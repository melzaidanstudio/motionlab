/**
 * Bahan flanel: tekstur serat prosedural (kanvas), material berkilau lembut di sudut miring (sheen),
 * dan "lumpify" yang membuat bentuk sedikit menggembung tidak rata seperti boneka isi dakron.
 * Semua acak memakai `random(seed)` dari Remotion, jadi tiap render sama persis.
 */
import * as THREE from "three";
import { random } from "remotion";

const hasDom = typeof document !== "undefined";

/** Tekstur serat abu terang: dipakai sebagai map (dikali warna bahan) dan bumpMap. */
const makeFibre = (seed: string, size = 512, strokes = 14000): THREE.Texture | null => {
  if (!hasDom) return null;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (!g) return null;
  g.fillStyle = "#ececec";
  g.fillRect(0, 0, size, size);
  // bercak lembut (kepadatan flanel tidak rata)
  for (let i = 0; i < 70; i++) {
    const x = random(`${seed}bx${i}`) * size;
    const y = random(`${seed}by${i}`) * size;
    const r = 20 + random(`${seed}br${i}`) * 60;
    const v = 215 + Math.floor(random(`${seed}bv${i}`) * 40);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${v},${v},${v},0.35)`);
    grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = grad;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      g.save();
      g.translate(ox, oy);
      g.fillRect(x - r, y - r, r * 2, r * 2);
      g.restore();
    }
  }
  // serat pendek melengkung ke segala arah
  g.lineCap = "round";
  for (let i = 0; i < strokes; i++) {
    const x = random(`${seed}x${i}`) * size;
    const y = random(`${seed}y${i}`) * size;
    const a = random(`${seed}a${i}`) * Math.PI * 2;
    const len = 3 + random(`${seed}l${i}`) * 11;
    const v = 150 + Math.floor(random(`${seed}v${i}`) * 105);
    g.strokeStyle = `rgba(${v},${v},${v},${0.25 + random(`${seed}o${i}`) * 0.35})`;
    g.lineWidth = 0.6 + random(`${seed}w${i}`) * 1.1;
    const bend = (random(`${seed}c${i}`) - 0.5) * 6;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * len * 0.5 - Math.sin(a) * bend, y + Math.sin(a) * len * 0.5 + Math.cos(a) * bend, x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

let FIBRE: THREE.Texture | null = null;
export const fibreTexture = (): THREE.Texture | null => {
  if (!FIBRE) FIBRE = makeFibre("felt");
  return FIBRE;
};

const matCache = new Map<string, THREE.MeshPhysicalMaterial>();

export type FeltOpts = {
  /** Ulang tekstur (makin besar makin halus seratnya). */
  repeat?: number;
  /** Kilau serat di sudut miring, 0..1. */
  sheen?: number;
  /** Kedalaman serat (bump). */
  bump?: number;
  emissive?: string;
  emissiveIntensity?: number;
  side?: THREE.Side;
};

/** Material flanel (dibagi pakai via cache). Warna = warna kain. */
export const felt = (color: string, o: FeltOpts = {}): THREE.MeshPhysicalMaterial => {
  const key = `${color}|${o.repeat ?? 2}|${o.sheen ?? 1}|${o.bump ?? 1}|${o.emissive ?? ""}|${o.emissiveIntensity ?? 0}|${o.side ?? 0}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const base = fibreTexture();
  let map: THREE.Texture | null = null;
  if (base) {
    map = base.clone();
    map.needsUpdate = true;
    map.repeat.set(o.repeat ?? 2, o.repeat ?? 2);
  }
  const col = new THREE.Color(color);
  const sheenCol = col.clone().lerp(new THREE.Color("#ffffff"), 0.55);
  const m = new THREE.MeshPhysicalMaterial({
    color: col,
    map,
    bumpMap: map,
    bumpScale: 2.2 * (o.bump ?? 1),
    roughness: 0.96,
    metalness: 0,
    sheen: o.sheen ?? 1,
    sheenColor: sheenCol,
    sheenRoughness: 0.55,
    emissive: new THREE.Color(o.emissive ?? "#000000"),
    emissiveIntensity: o.emissiveIntensity ?? 0,
    side: o.side ?? THREE.FrontSide,
  });
  matCache.set(key, m);
  return m;
};

/** Benang jahit: sedikit mengilap dibanding flanel. */
export const thread = (color: string): THREE.MeshStandardMaterial => {
  const key = `thread|${color}`;
  const hit = matCache.get(key);
  if (hit) return hit as unknown as THREE.MeshStandardMaterial;
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: 0.3 });
  matCache.set(key, m);
  return m;
};

/** Kancing plastik: mengilap. */
export const button = (color: string): THREE.MeshStandardMaterial => {
  const key = `button|${color}`;
  const hit = matCache.get(key);
  if (hit) return hit as unknown as THREE.MeshStandardMaterial;
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 });
  matCache.set(key, m);
  return m;
};

/** Derau halus dari jumlah gelombang sinus (deterministik, cukup untuk benjol kain). */
const noise3 = (x: number, y: number, z: number, seed: number): number => {
  let s = 0;
  for (let i = 0; i < 4; i++) {
    const r1 = random(`n${seed}-${i}a`) * 2 - 1;
    const r2 = random(`n${seed}-${i}b`) * 2 - 1;
    const r3 = random(`n${seed}-${i}c`) * 2 - 1;
    const ph = random(`n${seed}-${i}p`) * 6.28;
    const fr = 1 + i * 0.9;
    s += Math.sin((x * r1 + y * r2 + z * r3) * fr * 3 + ph) / (1 + i * 0.6);
  }
  return s / 2.4;
};

/**
 * Buat geometri sedikit benjol: tiap titik didorong sepanjang normalnya oleh derau.
 * `amp` dalam satuan dunia (0.01-0.04 cocok), `freq` kerapatan benjol.
 */
export const lumpify = <G extends THREE.BufferGeometry>(geo: G, amp = 0.02, freq = 1.4, seed = 1): G => {
  geo.computeVertexNormals();
  const p = geo.attributes.position as THREE.BufferAttribute;
  const n = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const d = noise3(x * freq, y * freq, z * freq, seed) * amp;
    p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
};
