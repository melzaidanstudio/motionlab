/**
 * Geometri produk dan bahan, semua dari kode:
 * - botol kaca dari LatheGeometry (dinding luar + dalam, jadi kaca punya tebal),
 * - isi sambal, tutup ulir bergerigi,
 * - cabai (lathe yang dibengkokkan), siung bawang putih, bawang merah,
 * - latar seamless (cyclorama): lantai melengkung naik jadi dinding tanpa sudut.
 * Ukuran: 1 satuan kira-kira 7 cm. Botol tinggi 2.24 dari alasnya.
 */
import * as THREE from "three";

// ---------------- botol ----------------
export const BOTTLE = {
  r: 0.62, // jari-jari badan
  wall: 0.035, // tebal kaca
  shoulder: [1.2, 1.62] as const, // bahu mulai / selesai
  neckR: 0.37,
  neckTop: 1.95,
  capTop: 2.24,
  labelY: [0.3, 1.1] as const, // label menempel di badan lurus
  fill: 1.46, // tinggi isi sambal
};

/** Jari-jari luar botol pada tinggi y. */
export const rOuter = (y: number): number => {
  const B = BOTTLE;
  if (y < 0.08) return 0.54 + Math.sqrt(Math.max(0, 0.08 ** 2 - (0.08 - y) ** 2));
  if (y <= B.shoulder[0]) return B.r;
  if (y <= B.shoulder[1]) {
    const t = (y - B.shoulder[0]) / (B.shoulder[1] - B.shoulder[0]);
    return B.r - (B.r - B.neckR) * (1 - Math.cos(Math.PI * t)) * 0.5;
  }
  return B.neckR;
};

const SEG = 128;

const outerProfile = (): THREE.Vector2[] => {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0)];
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2);
    pts.push(new THREE.Vector2(0.54 + 0.08 * Math.cos(a), 0.08 + 0.08 * Math.sin(a)));
  }
  pts.push(new THREE.Vector2(BOTTLE.r, 0.5), new THREE.Vector2(BOTTLE.r, BOTTLE.shoulder[0]));
  for (let i = 1; i <= 16; i++) {
    const y = BOTTLE.shoulder[0] + (i / 16) * (BOTTLE.shoulder[1] - BOTTLE.shoulder[0]);
    pts.push(new THREE.Vector2(rOuter(y), y));
  }
  pts.push(new THREE.Vector2(BOTTLE.neckR, BOTTLE.neckTop));
  return pts;
};

/** Kaca: profil luar naik, bibir, profil dalam turun. Tertutup, jadi transmisi punya tebal. */
export const makeGlassGeometry = (): THREE.LatheGeometry => {
  const out = outerProfile();
  const w = BOTTLE.wall;
  const inner: THREE.Vector2[] = [];
  inner.push(new THREE.Vector2(BOTTLE.neckR - w, BOTTLE.neckTop));
  for (let i = 16; i >= 0; i--) {
    const y = BOTTLE.shoulder[0] + (i / 16) * (BOTTLE.shoulder[1] - BOTTLE.shoulder[0]);
    inner.push(new THREE.Vector2(rOuter(y) - w, y));
  }
  inner.push(new THREE.Vector2(BOTTLE.r - w, 0.16), new THREE.Vector2(BOTTLE.r - w - 0.06, 0.09), new THREE.Vector2(0, 0.085));
  const lip = [new THREE.Vector2(BOTTLE.neckR + 0.015, BOTTLE.neckTop + 0.01), new THREE.Vector2(BOTTLE.neckR - w * 0.5, BOTTLE.neckTop + 0.03)];
  return new THREE.LatheGeometry([...out, ...lip, ...inner], SEG);
};

/** Isi sambal sampai `level`, sedikit lebih kecil dari dinding dalam. */
export const makeSauceGeometry = (level = BOTTLE.fill): THREE.LatheGeometry => {
  const w = BOTTLE.wall + 0.006;
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0.09), new THREE.Vector2(BOTTLE.r - w - 0.06, 0.095), new THREE.Vector2(BOTTLE.r - w, 0.17)];
  const n = 24;
  for (let i = 1; i <= n; i++) {
    const y = 0.17 + (i / n) * (level - 0.17);
    pts.push(new THREE.Vector2(rOuter(y) - w, y));
  }
  // permukaan atas sedikit cekung (meniskus)
  const top = rOuter(level) - w;
  pts.push(new THREE.Vector2(top * 0.6, level - 0.015), new THREE.Vector2(0, level - 0.02));
  return new THREE.LatheGeometry(pts, 96);
};

/** Tutup logam dengan gerigi (knurl) di sisinya. */
export const makeCapGeometry = (): THREE.BufferGeometry => {
  const b = BOTTLE.neckTop - 0.06;
  const t = BOTTLE.capTop;
  const R = BOTTLE.neckR + 0.04;
  const pts = [
    new THREE.Vector2(0, b + 0.02),
    new THREE.Vector2(R - 0.02, b),
    new THREE.Vector2(R, b + 0.02),
    new THREE.Vector2(R, b + 0.05),
    new THREE.Vector2(R, t - 0.05),
    new THREE.Vector2(R, t - 0.035),
    new THREE.Vector2(R - 0.025, t - 0.005),
    new THREE.Vector2(R - 0.06, t),
    new THREE.Vector2(0, t),
  ];
  const g = new THREE.LatheGeometry(pts, 240);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const r = Math.hypot(x, z);
    if (y > b + 0.04 && y < t - 0.04 && r > R - 0.005) {
      const a = Math.atan2(x, z);
      const k = r + 0.007 * Math.cos(a * 72);
      p.setXYZ(i, (x / r) * k, y, (z / r) * k);
    }
  }
  g.computeVertexNormals();
  return g;
};

// ---------------- bahan ----------------
/** Badan cabai: panjang ~1.08 di sumbu Y (ujung lancip di y=0), dibengkokkan ke X. */
export const makeChiliGeometry = (curl = 0.28, fat = 0.11): THREE.BufferGeometry => {
  const pts: THREE.Vector2[] = [];
  const n = 36;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const cap = t > 0.86 ? Math.sqrt(Math.max(0, 1 - ((t - 0.86) / 0.14) ** 2)) : 1;
    pts.push(new THREE.Vector2(Math.max(0.002, fat * Math.pow(t, 0.55) * cap), t * 1.08));
  }
  pts[0].x = 0;
  pts[n].x = 0;
  const g = new THREE.LatheGeometry(pts, 40);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const a = Math.atan2(x, z);
    const wr = 1 + 0.05 * Math.sin(a * 4 + y * 6); // kulit sedikit berkerut
    p.setXYZ(i, x * wr + curl * (1 - y / 1.08) ** 2, y, z * wr);
  }
  g.computeVertexNormals();
  return g;
};

/** Kelopak hijau di pangkal cabai. */
export const makeCalyxGeometry = (): THREE.BufferGeometry => {
  // kubah kecil yang memeluk bahu cabai, tepinya lima kelopak menjuntai
  const pts: THREE.Vector2[] = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const t = i / n; // 0 = tepi bawah, 1 = puncak
    pts.push(new THREE.Vector2(0.004 + 0.112 * Math.cos((t * Math.PI) / 2) ** 0.8, -0.05 + 0.09 * Math.sin((t * Math.PI) / 2)));
  }
  const g = new THREE.LatheGeometry(pts, 60);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const a = Math.atan2(x, z);
    const low = Math.max(0, (0.0 - y) / 0.05); // 0 di atas, 1 di tepi
    const lobe = Math.pow(Math.abs(Math.cos(a * 2.5)), 3);
    const k = 1 + 0.08 * low * lobe;
    p.setXYZ(i, x * k, y - 0.045 * low * lobe, z * k);
  }
  g.computeVertexNormals();
  return g;
};

export const makeStemGeometry = (): THREE.TubeGeometry => {
  const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.02, 0.1, 0), new THREE.Vector3(0.08, 0.18, 0.02)]);
  return new THREE.TubeGeometry(c, 12, 0.024, 8, false);
};

/** Siung bawang putih: tetes air, satu sisi pipih, ujung meruncing. */
export const makeCloveGeometry = (): THREE.BufferGeometry => {
  const pts: THREE.Vector2[] = [];
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push(new THREE.Vector2(0.17 * Math.pow(Math.sin(Math.PI * t), 0.8) * (1 - 0.55 * t), t * 0.48));
  }
  const g = new THREE.LatheGeometry(pts, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    p.setXYZ(i, x * 0.8 + 0.06 * (y / 0.48) ** 2, y, z < 0 ? z * 0.45 : z);
  }
  g.computeVertexNormals();
  return g;
};

/** Bawang merah: bulat lonjong dengan ujung lancip. */
export const makeShallotGeometry = (): THREE.BufferGeometry => {
  const pts: THREE.Vector2[] = [];
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    // umbi bulat di bawah, leher meruncing panjang ke atas
    const r = t < 0.45 ? 0.2 * Math.pow(Math.sin((Math.PI * t) / 0.9), 0.7) : 0.2 * Math.pow(Math.max(0, 1 - (t - 0.45) / 0.55), 1.6);
    pts.push(new THREE.Vector2(r, t * 0.66));
  }
  pts[0].x = 0;
  pts[n].x = 0;
  const g = new THREE.LatheGeometry(pts, 40);
  g.computeVertexNormals();
  return g;
};

// ---------------- latar seamless ----------------
/** Cyclorama: lantai (z depan) melengkung naik jadi dinding (z belakang) tanpa garis sudut. */
export const makeCycloramaGeometry = (width = 40, wallZ = -5, curveR = 3.5): THREE.BufferGeometry => {
  const prof: [number, number][] = [
    [14, 0],
    [wallZ + curveR, 0],
  ];
  for (let i = 1; i <= 28; i++) {
    const a = (i / 28) * (Math.PI / 2);
    prof.push([wallZ + curveR - curveR * Math.sin(a), curveR - curveR * Math.cos(a)]);
  }
  prof.push([wallZ, 30]);
  const pos: number[] = [];
  const idx: number[] = [];
  prof.forEach(([z, y]) => {
    pos.push(-width / 2, y, z, width / 2, y, z);
  });
  for (let i = 0; i < prof.length - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
