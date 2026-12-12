/**
 * Semua bahan gaya Mainan Kayu, dibuat dengan kode di kanvas (tanpa foto):
 * - serat kayu memanjang (beech pucat, walnut hangat, oak meja) dengan garis serat, pita terang-gelap, bintik;
 * - serat ujung (cincin tahun) untuk muka roda;
 * - cat mengilap dengan bekas kuas dan cat terkelupas (kayu terlihat di bawahnya), plus peta bump;
 * - muka balok angka: kayu + angka dicat + bingkai, cat terkelupas di tepi.
 * Semua tekstur dibuat sekali (cache modul) sesudah font siap, lewat `useWoodKit()`.
 */
import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender, random } from "remotion";
import * as THREE from "three";
import { fontsReady, ROUND } from "./fonts";

export type Species = { base: string; light: string; dark: string; line: string };

export const BEECH: Species = { base: "#ecc99a", light: "#f6ddb7", dark: "#d4a571", line: "#b47d48" };
export const WALNUT: Species = { base: "#7c4a2b", light: "#9b6640", dark: "#5a3219", line: "#3a1d0d" };
export const OAK: Species = { base: "#d7a468", light: "#e6bb84", dark: "#bb8448", line: "#94602f" };
export const CHERRY: Species = { base: "#c07a4d", light: "#d4946a", dark: "#a1603a", line: "#7a3f22" };

/** Warna cat angka 1-5 (juga warna syal anak bebek). */
export const NUM_COLORS = ["#e2453a", "#f2961c", "#3aa65a", "#2f84d4", "#8a59cf"];
export const NUM_WORDS = ["Satu", "Dua", "Tiga", "Empat", "Lima"];

const mk = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

const rnd = (seed: string, i: number) => random(`${seed}-${i}`);

/** Serat kayu memanjang ke arah v (atas-bawah kanvas). */
const drawGrain = (g: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, sp: Species, seed: string, density = 1) => {
  g.save();
  g.beginPath();
  g.rect(x0, y0, w, h);
  g.clip();
  g.fillStyle = sp.base;
  g.fillRect(x0, y0, w, h);
  // pita lebar terang-gelap
  const bands = Math.round(10 * density);
  for (let i = 0; i < bands; i++) {
    const bx = x0 + rnd(seed + "b", i) * w;
    const bw = (0.04 + rnd(seed + "bw", i) * 0.12) * w;
    g.globalAlpha = 0.18 + rnd(seed + "ba", i) * 0.25;
    g.fillStyle = rnd(seed + "bc", i) > 0.5 ? sp.light : sp.dark;
    g.fillRect(bx, y0, bw, h);
  }
  // garis serat yang bergelombang
  const lines = Math.round(70 * density);
  for (let i = 0; i < lines; i++) {
    const lx = x0 + rnd(seed + "l", i) * w;
    const amp = 2 + rnd(seed + "la", i) * 9;
    const fr = 0.004 + rnd(seed + "lf", i) * 0.012;
    const ph = rnd(seed + "lp", i) * 6.28;
    g.globalAlpha = 0.12 + rnd(seed + "lo", i) * 0.38;
    g.strokeStyle = rnd(seed + "lk", i) > 0.25 ? sp.line : sp.dark;
    g.lineWidth = 0.6 + rnd(seed + "lw", i) * 2.2;
    g.beginPath();
    for (let y = 0; y <= h; y += 8) {
      const x = lx + Math.sin((y0 + y) * fr + ph) * amp + Math.sin((y0 + y) * 0.0013 + ph * 2) * amp * 2.5;
      if (y === 0) g.moveTo(x, y0 + y);
      else g.lineTo(x, y0 + y);
    }
    g.stroke();
  }
  // bintik pori dan kilau serat
  const flecks = Math.round(260 * density);
  for (let i = 0; i < flecks; i++) {
    g.globalAlpha = 0.08 + rnd(seed + "fo", i) * 0.18;
    g.fillStyle = rnd(seed + "fc", i) > 0.5 ? sp.line : sp.light;
    g.fillRect(x0 + rnd(seed + "fx", i) * w, y0 + rnd(seed + "fy", i) * h, 1 + rnd(seed + "fw", i) * 2, 4 + rnd(seed + "fh", i) * 14);
  }
  g.restore();
  g.globalAlpha = 1;
};

/** Cincin tahun (serat ujung) untuk muka roda. */
const drawEndGrain = (g: CanvasRenderingContext2D, s: number, sp: Species, seed: string) => {
  g.fillStyle = sp.base;
  g.fillRect(0, 0, s, s);
  const cx = s * (0.42 + rnd(seed, 1) * 0.16);
  const cy = s * (0.42 + rnd(seed, 2) * 0.16);
  for (let r = 3; r < s * 0.8; r += 5 + rnd(seed + "r", r) * 9) {
    g.globalAlpha = 0.2 + rnd(seed + "ra", r) * 0.35;
    g.strokeStyle = rnd(seed + "rc", r) > 0.3 ? sp.line : sp.dark;
    g.lineWidth = 1 + rnd(seed + "rw", r) * 2.5;
    g.beginPath();
    for (let a = 0; a <= 64; a++) {
      const t = (a / 64) * Math.PI * 2;
      const rr = r * (1 + 0.05 * Math.sin(t * 3 + r * 0.05) + 0.03 * Math.sin(t * 7 + r));
      const x = cx + Math.cos(t) * rr;
      const y = cy + Math.sin(t) * rr;
      if (a === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  // retak halus dari pusat
  for (let i = 0; i < 18; i++) {
    const t = rnd(seed + "k", i) * Math.PI * 2;
    g.globalAlpha = 0.1;
    g.strokeStyle = sp.line;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(t) * s * 0.6, cy + Math.sin(t) * s * 0.6);
    g.stroke();
  }
  g.globalAlpha = 1;
};

/** Bercak terkelupas tak beraturan. */
const chipPath = (g: CanvasRenderingContext2D, x: number, y: number, r: number, seed: string) => {
  g.beginPath();
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const rr = r * (0.55 + rnd(seed, i % n) * 0.7);
    const px = x + Math.cos(t) * rr * 1.25;
    const py = y + Math.sin(t) * rr * 0.8;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
};

const tex = (c: HTMLCanvasElement, srgb = true, repeat: [number, number] = [1, 1]) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};

/** Peta bump dari kanvas warna: serat gelap = cekung. */
const bumpFrom = (c: HTMLCanvasElement) => {
  const b = mk(c.width, c.height);
  const g = b.getContext("2d")!;
  g.filter = "grayscale(1) contrast(1.6) brightness(1.1)";
  g.drawImage(c, 0, 0);
  return b;
};

export const woodCanvas = (sp: Species, seed: string, w = 512, h = 512, density = 1) => {
  const c = mk(w, h);
  drawGrain(c.getContext("2d")!, 0, 0, w, h, sp, seed, density);
  return c;
};

/** Meja papan: beberapa papan oak berjajar dengan celah. */
const planksCanvas = () => {
  const c = mk(1024, 1024);
  const g = c.getContext("2d")!;
  const n = 4;
  for (let i = 0; i < n; i++) {
    const sp = i % 2 ? OAK : { ...OAK, base: "#d09c60" };
    drawGrain(g, (i * 1024) / n, 0, 1024 / n, 1024, sp, `plank${i}`, 0.6);
    g.fillStyle = "rgba(70,40,15,0.55)";
    g.fillRect((i * 1024) / n, 0, 3, 1024);
  }
  return c;
};

/** Cat mengilap dengan bekas kuas dan cat terkelupas. `rawBottom` = bagian bawah kanvas kayu polos. */
const paintCanvas = (color: string, seed: string, chips = 14, rawBottom = 0) => {
  const w = 512;
  const h = 256;
  const c = mk(w, h);
  const g = c.getContext("2d")!;
  drawGrain(g, 0, 0, w, h, BEECH, seed + "w", 0.5);
  const p = mk(w, h);
  const pg = p.getContext("2d")!;
  pg.fillStyle = color;
  pg.fillRect(0, 0, w, h * (1 - rawBottom));
  // bekas kuas
  for (let i = 0; i < 60; i++) {
    pg.globalAlpha = 0.05 + rnd(seed + "s", i) * 0.07;
    pg.fillStyle = rnd(seed + "sc", i) > 0.5 ? "#ffffff" : "#000000";
    pg.fillRect(rnd(seed + "sx", i) * w, rnd(seed + "sy", i) * h * (1 - rawBottom), 40 + rnd(seed + "sw", i) * 160, 1 + rnd(seed + "sh", i) * 2);
  }
  pg.globalAlpha = 1;
  // terkelupas: lebih banyak dekat tepi atas dan bawah cat
  pg.globalCompositeOperation = "destination-out";
  for (let i = 0; i < chips; i++) {
    const edge = rnd(seed + "ce", i) > 0.45;
    const y = edge ? (rnd(seed + "cy2", i) > 0.5 ? 4 + rnd(seed + "cy", i) * 14 : h * (1 - rawBottom) - 4 - rnd(seed + "cy", i) * 14) : rnd(seed + "cy3", i) * h;
    chipPath(pg, rnd(seed + "cx", i) * w, y, 3 + rnd(seed + "cr", i) * 9, seed + "cp" + i);
    pg.fill();
  }
  pg.globalCompositeOperation = "source-over";
  // tepi cat sedikit gelap (tebal cat)
  g.shadowColor = "rgba(60,30,10,0.55)";
  g.shadowBlur = 3;
  g.drawImage(p, 0, 0);
  g.shadowBlur = 0;
  const bump = mk(w, h);
  const bg = bump.getContext("2d")!;
  bg.fillStyle = "#5a5a5a";
  bg.fillRect(0, 0, w, h);
  bg.filter = "brightness(0) invert(1)";
  bg.drawImage(p, 0, 0);
  return { map: c, bump };
};

/** Muka balok angka: kayu beech, bingkai cat, angka besar dicat, terkelupas. */
const numberFaceCanvas = (n: number, seed: string) => {
  const s = 512;
  const color = NUM_COLORS[n - 1];
  const c = mk(s, s);
  const g = c.getContext("2d")!;
  drawGrain(g, 0, 0, s, s, BEECH, seed + "w", 0.8);
  const p = mk(s, s);
  const pg = p.getContext("2d")!;
  pg.strokeStyle = color;
  pg.lineWidth = 18;
  pg.beginPath();
  pg.roundRect(52, 52, s - 104, s - 104, 46);
  pg.stroke();
  pg.fillStyle = color;
  pg.font = `700 340px ${ROUND}`;
  pg.textAlign = "center";
  pg.textBaseline = "middle";
  pg.fillText(String(n), s / 2, s / 2 + 22);
  pg.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 22; i++) {
    chipPath(pg, 60 + rnd(seed + "x", i) * (s - 120), 60 + rnd(seed + "y", i) * (s - 120), 3 + rnd(seed + "r", i) * 8, seed + "c" + i);
    pg.fill();
  }
  pg.globalCompositeOperation = "source-over";
  g.shadowColor = "rgba(70,35,10,0.6)";
  g.shadowBlur = 4;
  g.shadowOffsetY = 2;
  g.drawImage(p, 0, 0);
  const bump = mk(s, s);
  const bg = bump.getContext("2d")!;
  bg.drawImage(bumpFrom(c), 0, 0);
  bg.globalAlpha = 0.8;
  bg.filter = "brightness(0) invert(1)";
  bg.drawImage(p, 0, 0);
  return { map: c, bump };
};

export type WoodKit = {
  beech: THREE.MeshPhysicalMaterial;
  beechPale: THREE.MeshPhysicalMaterial;
  walnut: THREE.MeshPhysicalMaterial;
  cherry: THREE.MeshPhysicalMaterial;
  table: THREE.MeshPhysicalMaterial;
  endBeech: THREE.MeshPhysicalMaterial;
  endWalnut: THREE.MeshPhysicalMaterial;
  paint: (color: string) => THREE.MeshPhysicalMaterial;
  paintBody: (color: string, rawBottom: number) => THREE.MeshPhysicalMaterial;
  numberFaces: THREE.MeshPhysicalMaterial[][]; // [n-1][6 sisi]
  gloss: (color: string) => THREE.MeshPhysicalMaterial;
};

const woodMat = (c: HTMLCanvasElement, repeat: [number, number] = [1, 1], sheen = 0.25) =>
  new THREE.MeshPhysicalMaterial({
    map: tex(c, true, repeat),
    bumpMap: tex(bumpFrom(c), false, repeat),
    bumpScale: 1.2,
    roughness: 0.58,
    clearcoat: sheen,
    clearcoatRoughness: 0.45,
  });

let cache: WoodKit | null = null;

const build = (): WoodKit => {
  const paintCache = new Map<string, THREE.MeshPhysicalMaterial>();
  const paint = (color: string) => paintBody(color, 0);
  const paintBody = (color: string, rawBottom: number) => {
    const key = `${color}-${rawBottom}`;
    const hit = paintCache.get(key);
    if (hit) return hit;
    const { map, bump } = paintCanvas(color, key, 16, rawBottom);
    const m = new THREE.MeshPhysicalMaterial({
      map: tex(map),
      bumpMap: tex(bump, false),
      bumpScale: 2.2,
      roughness: 0.32,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    paintCache.set(key, m);
    return m;
  };
  const glossCache = new Map<string, THREE.MeshPhysicalMaterial>();
  const gloss = (color: string) => {
    let m = glossCache.get(color);
    if (!m) {
      m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
      glossCache.set(color, m);
    }
    return m;
  };
  const beechSide = woodCanvas(BEECH, "beech");
  const numberFaces = [1, 2, 3, 4, 5].map((n) => {
    const { map, bump } = numberFaceCanvas(n, `num${n}`);
    const face = new THREE.MeshPhysicalMaterial({
      map: tex(map),
      bumpMap: tex(bump, false),
      bumpScale: 1.6,
      roughness: 0.5,
      clearcoat: 0.45,
      clearcoatRoughness: 0.3,
    });
    const top = woodMat(woodCanvas(BEECH, `numtop${n}`), [1, 1]);
    // urutan sisi RoundedBox: +x, -x, +y, -y, +z, -z
    return [face, face, top, top, face, face];
  });
  const endB = mk(256, 256);
  drawEndGrain(endB.getContext("2d")!, 256, BEECH, "endb");
  const endW = mk(256, 256);
  drawEndGrain(endW.getContext("2d")!, 256, WALNUT, "endw");
  return {
    beech: woodMat(beechSide),
    beechPale: woodMat(woodCanvas({ ...BEECH, base: "#f1d6ad" }, "pale")),
    walnut: woodMat(woodCanvas(WALNUT, "walnut"), [1, 1], 0.4),
    cherry: woodMat(woodCanvas(CHERRY, "cherry")),
    table: woodMat(planksCanvas(), [3, 3], 0.35),
    endBeech: woodMat(endB, [1, 1], 0.3),
    endWalnut: woodMat(endW, [1, 1], 0.45),
    paint,
    paintBody,
    numberFaces,
    gloss,
  };
};

/**
 * Bahan siap pakai. Mengembalikan null sampai font siap, lalu menggambar ulang adegan
 * (advance) sebelum render diizinkan lanjut. Panggil sekali di akar adegan 3D.
 */
export const useWoodKit = (): WoodKit | null => {
  const [kit, setKit] = useState<WoodKit | null>(cache);
  const [handle] = useState(() => (cache ? null : delayRender("tekstur kayu")));
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    if (kit) return;
    let alive = true;
    fontsReady().then(() => {
      if (!alive) return;
      cache = cache ?? build();
      setKit(cache);
    });
    return () => {
      alive = false;
    };
  }, [kit]);
  useEffect(() => {
    if (!kit || handle === null) return;
    advance(performance.now());
    requestAnimationFrame(() => {
      advance(performance.now());
      continueRender(handle);
    });
  }, [kit, handle, advance]);
  return kit;
};
