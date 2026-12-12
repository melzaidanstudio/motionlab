/**
 * Tekstur kanvas buatan kode: label botol (merek fiktif), isi sambal bertekstur, bayangan kontak.
 * Label digambar SESUDAH font siap (delayRender), supaya huruf di render tidak jatuh ke font cadangan.
 */
import { useEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender, random } from "remotion";
import * as THREE from "three";
import { fontsReady, SANS, SERIF } from "./fonts";

export type LabelSpec = {
  kind: string; // "SAMBAL BAWANG"
  brand: string; // "Mbok Rah"
  tagline: string; // "Ulek tangan · Pedas nampol"
  netto: string; // "200 g"
  ingredients: string[]; // baris komposisi
  level: number; // 1-5 cabai menyala
  paper: string;
  ink: string;
  band: string;
  gold: string;
};

const mk = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

/** Ikon cabai kecil (dipakai label dan layar). */
export const drawChiliIcon = (g: CanvasRenderingContext2D, x: number, y: number, s: number, on: boolean, red: string) => {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.beginPath();
  g.moveTo(-10, -18);
  g.bezierCurveTo(12, -20, 16, 6, 4, 22);
  g.bezierCurveTo(0, 28, -6, 30, -12, 34);
  g.bezierCurveTo(-4, 20, -18, 6, -10, -18);
  g.fillStyle = on ? red : "rgba(0,0,0,0.12)";
  g.fill();
  g.beginPath();
  g.moveTo(-8, -18);
  g.quadraticCurveTo(-2, -30, 6, -32);
  g.lineWidth = 5;
  g.strokeStyle = on ? "#2f7a2a" : "rgba(0,0,0,0.15)";
  g.lineCap = "round";
  g.stroke();
  g.restore();
};

const drawLabel = (c: HTMLCanvasElement, L: LabelSpec) => {
  const g = c.getContext("2d");
  if (!g) return;
  const w = c.width;
  const h = c.height;
  // kertas + serat halus
  g.fillStyle = L.paper;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    const x = random(`px${i}`) * w;
    const y = random(`py${i}`) * h;
    g.fillStyle = random(`pc${i}`) > 0.5 ? "rgba(120,80,40,0.05)" : "rgba(255,255,255,0.18)";
    g.fillRect(x, y, 2 + random(`pw${i}`) * 6, 1);
  }
  // pita atas & bawah
  const bandH = 52;
  g.fillStyle = L.band;
  g.fillRect(0, 0, w, bandH);
  g.fillRect(0, h - bandH, w, bandH);
  g.fillStyle = L.gold;
  g.fillRect(0, bandH, w, 6);
  g.fillRect(0, h - bandH - 6, w, 6);
  // motif titik di pita
  g.fillStyle = "rgba(255,230,180,0.45)";
  for (let x = 20; x < w; x += 40) {
    g.beginPath();
    g.arc(x, bandH / 2, 5, 0, Math.PI * 2);
    g.arc(x + 20, h - bandH / 2, 5, 0, Math.PI * 2);
    g.fill();
  }

  const cx = w / 2;
  // panel tengah: medali
  g.save();
  g.beginPath();
  g.ellipse(cx, h / 2 + 4, 360, 196, 0, 0, Math.PI * 2);
  g.fillStyle = "rgba(255,250,238,0.95)";
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = L.gold;
  g.stroke();
  g.beginPath();
  g.ellipse(cx, h / 2 + 4, 344, 180, 0, 0, Math.PI * 2);
  g.lineWidth = 2;
  g.strokeStyle = L.band;
  g.stroke();
  g.restore();

  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillStyle = L.band;
  g.font = `800 34px ${SANS}`;
  g.letterSpacing = "10px";
  g.fillText(L.kind, cx + 5, 182);
  g.letterSpacing = "0px";
  g.fillStyle = L.ink;
  g.font = `400 150px ${SERIF}`;
  g.fillText(L.brand, cx, 318);
  // cabai melintang di bawah nama
  g.save();
  g.translate(cx - 150, 362);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(90, -26, 220, -22, 300, 6);
  g.bezierCurveTo(240, 4, 120, 18, 0, 10);
  g.closePath();
  g.fillStyle = L.band;
  g.fill();
  g.beginPath();
  g.moveTo(296, 6);
  g.quadraticCurveTo(318, -6, 330, -22);
  g.lineWidth = 7;
  g.lineCap = "round";
  g.strokeStyle = "#2f7a2a";
  g.stroke();
  g.restore();
  g.fillStyle = L.ink;
  g.font = `700 30px ${SANS}`;
  g.fillText(L.tagline, cx, 430);

  // panel kiri: komposisi
  g.textAlign = "left";
  const lx = 150;
  g.fillStyle = L.band;
  g.font = `800 30px ${SANS}`;
  g.letterSpacing = "6px";
  g.fillText("KOMPOSISI", lx, 150);
  g.letterSpacing = "0px";
  g.fillStyle = L.ink;
  g.font = `500 30px ${SANS}`;
  L.ingredients.forEach((line, i) => g.fillText(line, lx, 205 + i * 44));
  g.font = `700 26px ${SANS}`;
  g.fillStyle = L.band;
  g.fillText("Simpan di tempat sejuk.", lx, 205 + L.ingredients.length * 44 + 26);

  // panel kanan: level pedas, netto, kode batang
  const rx = 1440;
  g.fillStyle = L.band;
  g.font = `800 30px ${SANS}`;
  g.letterSpacing = "6px";
  g.fillText("LEVEL PEDAS", rx, 150);
  g.letterSpacing = "0px";
  for (let i = 0; i < 5; i++) drawChiliIcon(g, rx + 30 + i * 74, 214, 1.25, i < L.level, L.band);
  g.fillStyle = L.ink;
  g.font = `400 70px ${SERIF}`;
  g.fillText(`Netto ${L.netto}`, rx, 352);
  for (let i = 0; i < 46; i++) {
    const bw = 2 + Math.floor(random(`bc${i}`) * 3) * 2;
    if (random(`bs${i}`) > 0.35) {
      g.fillStyle = L.ink;
      g.fillRect(rx + i * 9, 388, bw, 70);
    }
  }
};

const labelCache = new Map<string, THREE.CanvasTexture>();

/** Tekstur label. Mengunci render sampai font siap dan label sudah digambar. */
export const useLabelTexture = (spec: LabelSpec): THREE.CanvasTexture => {
  const key = JSON.stringify(spec);
  const tex = useMemo(() => {
    const hit = labelCache.get(key);
    if (hit) return hit;
    const t = new THREE.CanvasTexture(mk(2048, 576));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    labelCache.set(key, t);
    return t;
  }, [key]);
  const [handle] = useState(() => delayRender("label botol"));
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    let alive = true;
    fontsReady().then(() => {
      if (!alive) return;
      drawLabel(tex.image as HTMLCanvasElement, spec);
      tex.needsUpdate = true;
      advance(performance.now());
      continueRender(handle);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tex, handle, key, advance]);
  return tex;
};

let sauceTex: THREE.CanvasTexture | null = null;
/** Isi sambal: merah tua dengan serpih cabai, biji, dan bintik minyak. */
export const getSauceTexture = (): THREE.CanvasTexture => {
  if (sauceTex) return sauceTex;
  const c = mk(1024, 1024);
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#7a0c05";
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 900; i++) {
      const x = random(`sx${i}`) * 1024;
      const y = random(`sy${i}`) * 1024;
      const r = 4 + random(`sr${i}`) * 22;
      const k = random(`sk${i}`);
      g.fillStyle = k < 0.45 ? "#b4200c" : k < 0.7 ? "#d9481a" : k < 0.85 ? "#4a0603" : "#e8692a";
      g.beginPath();
      g.ellipse(x, y, r, r * (0.3 + random(`se${i}`) * 0.5), random(`sa${i}`) * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 520; i++) {
      const x = random(`bx${i}`) * 1024;
      const y = random(`by${i}`) * 1024;
      g.fillStyle = "#f2d58e";
      g.beginPath();
      g.ellipse(x, y, 5, 3, random(`ba${i}`) * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  }
  sauceTex = new THREE.CanvasTexture(c);
  sauceTex.colorSpace = THREE.SRGBColorSpace;
  sauceTex.wrapS = THREE.RepeatWrapping;
  sauceTex.wrapT = THREE.RepeatWrapping;
  sauceTex.repeat.set(3, 1.5);
  return sauceTex;
};

let shadowTex: THREE.CanvasTexture | null = null;
/** Bayangan kontak lembut (gradasi radial) di bawah benda, melengkapi bayangan tajam lampu kunci. */
export const getContactShadow = (): THREE.CanvasTexture => {
  if (shadowTex) return shadowTex;
  const c = mk(256, 256);
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, "rgba(0,0,0,0.85)");
    grad.addColorStop(0.45, "rgba(0,0,0,0.45)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  }
  shadowTex = new THREE.CanvasTexture(c);
  return shadowTex;
};

