/**
 * Pembuat dunia kotak: semuanya FUNGSI yang mengembalikan `Vox[]` (dibuat sekali dengan useMemo, digambar
 * dengan `<Voxels>`). Tanah, pohon, semak, bunga, awan, rumah, kubah (bukit), kerucut (gunung), air.
 *
 * Pola tempat baru: tulis fungsi `(x,z) -> tinggi` dan `(x,y,z) -> warna`, lalu `terrain()`.
 * Satuan: 1 kubus. Permukaan tanah datar di y = 0 (pusat kubus teratas di y = -0,5).
 */
import { C } from "./palette";
import { box, hash, type V3, type Vox } from "./voxel";

// ---------------- tanah ----------------
export type TerrainOpts = {
  /** setengah lebar (kubus). 24 -> 48x48. */
  half: number;
  /** tinggi kolom (bilangan bulat, 0 = datar). */
  height?: (x: number, z: number) => number;
  /** warna kubus teratas. null = lubang (mis. untuk air, digambar terpisah). */
  top?: (x: number, z: number, h: number) => string | null;
  /** kedalaman kubus di bawah permukaan yang ikut digambar di tepi naik-turun. */
  sideColor?: string;
};

/** Tanah kolom: hanya kubus yang kelihatan (teratas + sisi yang terbuka) supaya ringan. */
export const terrain = ({ half, height = () => 0, top, sideColor = C.dirt }: TerrainOpts): Vox[] => {
  const out: Vox[] = [];
  for (let x = -half; x < half; x++)
    for (let z = -half; z < half; z++) {
      const h = height(x, z);
      const c = top ? top(x, z, h) : hash(x, z) > 0.85 ? C.grassLight : hash(x + 3, z) > 0.8 ? C.grassDark : C.grass;
      if (!c) continue;
      out.push({ p: [x, h - 0.5, z], c });
      const lowest = Math.min(height(x + 1, z), height(x - 1, z), height(x, z + 1), height(x, z - 1));
      for (let y = h - 1; y >= lowest; y--) out.push({ p: [x, y - 0.5, z], c: sideColor });
    }
  return out;
};

/** Air: lapis kubus biru tipis (gambar dengan opacity ~0,85). */
export const water = (cells: readonly [number, number][], y = -0.75): Vox[] =>
  cells.map(([x, z]) => ({ p: [x, y, z], c: hash(x, z, 7) > 0.7 ? C.waterDeep : C.water }));

// ---------------- tumbuhan ----------------
/** Pohon: batang 1x1 + mahkota daun bertingkat. */
export const tree = (at: V3, trunk = 3, seed = 0): Vox[] => {
  const [x0, y0, z0] = at;
  const out: Vox[] = [];
  for (let y = 0; y < trunk; y++) out.push({ p: [x0, y0 + y + 0.5, z0], c: C.trunk });
  const r = 1 + (hash(seed, 2) > 0.5 ? 1 : 0);
  for (let y = 0; y < 3; y++) {
    const rr = y === 2 ? r - 1 : r;
    for (let x = -rr; x <= rr; x++)
      for (let z = -rr; z <= rr; z++) {
        if (Math.abs(x) === rr && Math.abs(z) === rr && hash(x + seed, z, y) > 0.35) continue;
        const k = hash(x + seed, y, z);
        out.push({ p: [x0 + x, y0 + trunk + y + 0.5, z0 + z], c: k > 0.75 ? C.leafLight : k < 0.25 ? C.leafDark : C.leaf });
      }
  }
  return out;
};

/** Semak bulat dari kubus daun. size = setengah lebar. */
export const bush = (at: V3, size = 1, seed = 0): Vox[] => {
  const [x0, y0, z0] = at;
  const out: Vox[] = [];
  for (let y = 0; y <= size; y++)
    for (let x = -size; x <= size; x++)
      for (let z = -size; z <= size; z++) {
        const d = Math.hypot(x, (y - 0.3) * 1.3, z);
        if (d > size + 0.45) continue;
        const k = hash(x + seed, y, z + seed);
        out.push({ p: [x0 + x, y0 + y + 0.5, z0 + z], c: k > 0.7 ? C.leafLight : k < 0.3 ? C.leafDark : C.leaf });
      }
  return out;
};

/** Bunga kecil tersebar (kubus 0,3). */
export const flowers = (cells: readonly [number, number][], y = 0): Vox[] =>
  cells.map(([x, z], i) => ({ p: [x + (hash(i, 1) - 0.5) * 0.5, y + 0.15, z + (hash(i, 2) - 0.5) * 0.5], c: i % 2 ? C.flowerA : C.flowerB, s: 0.3 }));

/** Awan datar dari kubus putih besar (s = 2). */
export const cloud = (at: V3, len = 4, seed = 0): Vox[] => {
  const out: Vox[] = [];
  for (let i = 0; i < len; i++) {
    out.push({ p: [at[0] + i * 2, at[1], at[2] + (hash(i, seed) > 0.5 ? 2 : 0)], c: "#ffffff", s: 2 });
    if (i > 0 && i < len - 1) out.push({ p: [at[0] + i * 2, at[1] + 1.6, at[2] + 1], c: "#ffffff", s: 2 });
  }
  return out;
};

// ---------------- bentuk besar ----------------
/**
 * Kubah (bukit, cangkang, kepala raksasa): kolom setinggi `h(r)` di dalam lingkaran jari-jari R.
 * flat = jari-jari puncak datar. Hanya kubus permukaan yang dibuat.
 */
export const dome = (R: number, Hgt: number, flat: number, color: (x: number, y: number, z: number, isTop: boolean) => string): Vox[] => {
  const hAt = (x: number, z: number) => {
    const r = Math.hypot(x, z);
    if (r > R) return 0;
    if (r <= flat) return Hgt;
    const t = (r - flat) / (R - flat);
    return Math.max(1, Math.round(Hgt * Math.sqrt(1 - t * t)));
  };
  const out: Vox[] = [];
  const n = Math.ceil(R);
  for (let x = -n; x <= n; x++)
    for (let z = -n; z <= n; z++) {
      const h = hAt(x, z);
      if (!h) continue;
      const low = Math.min(hAt(x + 1, z), hAt(x - 1, z), hAt(x, z + 1), hAt(x, z - 1));
      for (let y = h - 1; y >= Math.min(low, h - 1); y--) out.push({ p: [x, y + 0.5, z], c: color(x, y, z, y === h - 1) });
    }
  return out;
};

/** Kerucut bertingkat (gunung, gunung api). crater = jari-jari lubang di puncak (0 = runcing). */
export const cone = (R: number, Hgt: number, crater: number, color: (x: number, y: number, z: number, isTop: boolean) => string | null): Vox[] => {
  const hAt = (x: number, z: number) => {
    const r = Math.hypot(x, z);
    if (r > R || r < crater) return r < crater ? -1 : 0;
    return Math.max(1, Math.round(Hgt * (1 - (r - crater) / (R - crater + 0.5))));
  };
  const out: Vox[] = [];
  const n = Math.ceil(R);
  for (let x = -n; x <= n; x++)
    for (let z = -n; z <= n; z++) {
      const h = hAt(x, z);
      if (h <= 0) continue;
      const nb = [hAt(x + 1, z), hAt(x - 1, z), hAt(x, z + 1), hAt(x, z - 1)].map((v) => (v < 0 ? 0 : v));
      const low = Math.min(...nb);
      for (let y = h - 1; y >= Math.min(low, h - 1); y--) {
        const c = color(x, y, z, y === h - 1);
        if (c) out.push({ p: [x, y + 0.5, z], c });
      }
    }
  return out;
};

// ---------------- rumah ----------------
export type HouseParts = { floor: Vox[]; walls: Vox[]; roof: Vox[]; door: Vox[]; lights: Vox[] };

/**
 * Rumah kayu 5x5 (asal = tengah lantai, permukaan lantai y = 0). Pintu di depan (+z), dua jendela depan,
 * satu jendela di tiap sisi. `lights` = kubus kaca menyala (tampilkan saat lampu nyala).
 */
export const house = (): HouseParts => {
  const floor = box([-2, -0.5, -2], [2, -0.5, 2], (x, _y, z) => ((x + z) % 2 === 0 ? C.plank : C.plankDark)).map((v) => ({ ...v, p: [v.p[0], -0.5, v.p[2]] as V3 }));
  const walls: Vox[] = [];
  const door: Vox[] = [];
  const lights: Vox[] = [];
  for (let y = 0; y < 3; y++)
    for (let x = -2; x <= 2; x++)
      for (let z = -2; z <= 2; z++) {
        const edge = Math.abs(x) === 2 || Math.abs(z) === 2;
        if (!edge) continue;
        const p: V3 = [x, y + 0.5, z];
        const corner = Math.abs(x) === 2 && Math.abs(z) === 2;
        if (z === 2 && x === 0 && y < 2) {
          door.push({ p, c: y === 1 ? C.plankDark : C.trunk });
          continue;
        }
        const win = y === 1 && !corner && ((z === 2 && Math.abs(x) === 1) || (Math.abs(x) === 2 && z === 0) || (z === -2 && x === 0));
        if (win) {
          lights.push({ p, c: C.lamp, glow: true, s: 0.9 });
          continue;
        }
        walls.push({ p, c: corner ? C.trunk : y === 2 ? C.plankDark : C.plank });
      }
  const roof: Vox[] = [];
  for (let k = 0; k < 4; k++) {
    const r = 3 - k;
    for (let x = -r; x <= r; x++)
      for (let z = -r; z <= r; z++) {
        if (k < 3 && Math.abs(x) < r && Math.abs(z) < r && k > 0) continue;
        roof.push({ p: [x, 3.5 + k, z], c: (Math.abs(x) + Math.abs(z) + k) % 2 ? C.roof : C.roofDark });
      }
  }
  return { floor, walls, roof, door, lights };
};
