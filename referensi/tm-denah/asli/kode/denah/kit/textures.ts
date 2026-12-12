/**
 * Tekstur buatan kode (canvas), tidak ada gambar dari internet. Dibuat sekali lalu disimpan.
 * Semua acak memakai random(seed) Remotion, jadi tiap render sama persis.
 */
import { random } from "remotion";
import * as THREE from "three";
import { PAL } from "./palette";

const cache = new Map<string, THREE.Texture>();

const make = (key: string, size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, repeat = true, srgb = true) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d")!;
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  }
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  cache.set(key, t);
  return t;
};

const shade = (hex: string, k: number): string => {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, k);
  return `#${c.getHexString()}`;
};

/** Lantai kayu terang (oak): 1 tekstur = 2 x 2 m, papan 0.2 m. */
export const woodTex = () =>
  make("kayu", 1024, (g, s) => {
    const rows = 10;
    const ph = s / rows;
    for (let r = 0; r < rows; r++) {
      let x = -random(`kx${r}`) * s * 0.6;
      let i = 0;
      while (x < s) {
        const len = s * (0.45 + random(`kl${r}-${i}`) * 0.4);
        const base = shade(PAL.wood, (random(`kc${r}-${i}`) - 0.5) * 0.07);
        g.fillStyle = base;
        g.fillRect(x, r * ph, len, ph);
        // serat
        for (let k = 0; k < 14; k++) {
          const y = r * ph + random(`ky${r}-${i}-${k}`) * ph;
          g.strokeStyle = `rgba(120,80,40,${0.04 + random(`ka${r}-${i}-${k}`) * 0.06})`;
          g.lineWidth = 1 + random(`kw${r}-${i}-${k}`) * 1.5;
          g.beginPath();
          g.moveTo(x, y);
          g.bezierCurveTo(x + len * 0.3, y + 3, x + len * 0.6, y - 3, x + len, y + 1);
          g.stroke();
        }
        g.fillStyle = "rgba(90,60,30,0.22)";
        g.fillRect(x, r * ph, 2, ph);
        x += len;
        i++;
      }
      g.fillStyle = "rgba(90,60,30,0.2)";
      g.fillRect(0, r * ph, s, 2);
    }
  });

/** Keramik kamar mandi 30 x 30 cm: 1 tekstur = 1.2 m. */
export const tileTex = () =>
  make("keramik", 512, (g, s) => {
    g.fillStyle = "#c9c6c0";
    g.fillRect(0, 0, s, s);
    const n = 4;
    const c = s / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        g.fillStyle = shade(PAL.tile, (random(`t${i}${j}`) - 0.5) * 0.03);
        g.fillRect(i * c + 2, j * c + 2, c - 4, c - 4);
      }
  });

/** Lantai teras/keramik besar 60 x 60: 1 tekstur = 2.4 m. */
export const terraceTex = () =>
  make("teras", 512, (g, s) => {
    g.fillStyle = "#bdb6ab";
    g.fillRect(0, 0, s, s);
    const n = 4;
    const c = s / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        g.fillStyle = shade("#e6e0d6", (random(`tr${i}${j}`) - 0.5) * 0.03);
        g.fillRect(i * c + 1.5, j * c + 1.5, c - 3, c - 3);
      }
  });

/** Paving carport, pola bata: 1 tekstur = 2 m. */
export const pavingTex = () =>
  make("paving", 512, (g, s) => {
    g.fillStyle = "#9d9890";
    g.fillRect(0, 0, s, s);
    const rows = 10;
    const h = s / rows;
    for (let r = 0; r < rows; r++) {
      const off = r % 2 ? h : 0;
      for (let x = -off; x < s; x += h * 2) {
        g.fillStyle = shade(PAL.paving, (random(`p${r}-${x}`) - 0.5) * 0.06);
        g.fillRect(x + 1.5, r * h + 1.5, h * 2 - 3, h - 3);
      }
    }
  });

/** Rumput halus: 1 tekstur = 3 m. */
export const grassTex = () =>
  make("rumput", 512, (g, s) => {
    g.fillStyle = PAL.grass;
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 2600; i++) {
      const x = random(`gx${i}`) * s;
      const y = random(`gy${i}`) * s;
      g.fillStyle = shade(PAL.grass, (random(`gc${i}`) - 0.5) * 0.12);
      g.fillRect(x, y, 2, 5);
    }
  });

/** Kertas denah dengan grid 0.5 m dan garis tebal tiap 1 m (1 tekstur = 1 m). */
export const paperTex = () =>
  make("kertas", 256, (g, s) => {
    g.fillStyle = PAL.paper;
    g.fillRect(0, 0, s, s);
    g.strokeStyle = "rgba(60,70,80,0.06)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(s / 2, 0);
    g.lineTo(s / 2, s);
    g.moveTo(0, s / 2);
    g.lineTo(s, s / 2);
    g.stroke();
    g.strokeStyle = "rgba(60,70,80,0.13)";
    g.lineWidth = 3;
    g.strokeRect(0, 0, s, s);
  });

/** Gradasi gelap -> bening, untuk "ambient occlusion" palsu di kaki dinding. */
export const aoTex = () =>
  make(
    "ao",
    128,
    (g, s) => {
      const gr = g.createLinearGradient(0, 0, 0, s);
      gr.addColorStop(0, "rgba(0,0,0,1)");
      gr.addColorStop(0.35, "rgba(0,0,0,0.45)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, s, s);
    },
    false,
    false,
  );

/** Bayangan kontak bulat di bawah perabot. */
export const blobTex = () =>
  make(
    "blob",
    128,
    (g, s) => {
      const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      gr.addColorStop(0, "rgba(0,0,0,1)");
      gr.addColorStop(0.55, "rgba(0,0,0,0.55)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, s, s);
    },
    false,
    false,
  );

/** Langit siang lembut (atas biru muda, cakrawala putih hangat). */
export const skyTex = () =>
  make(
    "langit",
    256,
    (g, s) => {
      const gr = g.createLinearGradient(0, 0, 0, s);
      gr.addColorStop(0, PAL.skyTop);
      gr.addColorStop(0.45, PAL.skyMid);
      gr.addColorStop(0.5, PAL.horizon);
      gr.addColorStop(1, PAL.ground);
      g.fillStyle = gr;
      g.fillRect(0, 0, s, s);
    },
    false,
  );

/** Genteng: baris-baris dengan bayangan bawah. 1 tekstur = 2 m. */
export const roofTex = (color: string) =>
  make(`atap${color}`, 512, (g, s) => {
    g.fillStyle = color;
    g.fillRect(0, 0, s, s);
    const rows = 7;
    const h = s / rows;
    for (let r = 0; r < rows; r++) {
      const gr = g.createLinearGradient(0, r * h, 0, (r + 1) * h);
      gr.addColorStop(0, "rgba(255,255,255,0.10)");
      gr.addColorStop(0.8, "rgba(0,0,0,0.05)");
      gr.addColorStop(1, "rgba(0,0,0,0.35)");
      g.fillStyle = gr;
      g.fillRect(0, r * h, s, h);
      for (let x = (r % 2) * 18; x < s; x += 36) {
        g.fillStyle = "rgba(0,0,0,0.12)";
        g.fillRect(x, r * h, 2, h);
      }
    }
  });
