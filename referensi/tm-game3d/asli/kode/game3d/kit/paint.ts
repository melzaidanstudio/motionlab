/**
 * Tekstur "dilukis tangan" gaya Karakter 3D Game, semua digambar kode di kanvas (tanpa foto):
 * - kepala: kulit dengan bayangan dicat (rongga mata, pipi, bawah dagu), rambut bergaris helai, wajah dicat
 *   per ekspresi (netral, kaget, teriak, ketawa, marah, malu, sombong) + versi kedip;
 * - baju: batik kawung, kotak-kotak flanel, singlet dengan sablon, kaos; lipatan kain dicat (garis gelap-terang);
 * - celana: jeans (serat twill, jahitan oranye, pudar di lutut), celana pendek olahraga, chino;
 * - tempat: tembok semen bertambal, cat tembok mengelupas, jalan cor retak, papan kayu, seng bergelombang,
 *   papan nama warung, renceng sachet, kaleng kerupuk, langit.
 * Semua acak lewat random(seed) supaya sama tiap render.
 */
import * as THREE from "three";
import { random } from "remotion";
import { SIGN } from "./fonts";

// ---------------------------------------------------------------- dasar
export const mk = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

export const toTex = (c: HTMLCanvasElement, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  return t;
};

const R = (s: string, i = 0) => random(`${s}-${i}`);

/** Bintik/serat halus supaya permukaan terasa dicat, bukan warna polos. */
export const speckle = (g: CanvasRenderingContext2D, w: number, h: number, n: number, colors: string[], size: [number, number], alpha: [number, number], seed: string) => {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha[0] + R(seed + "a", i) * (alpha[1] - alpha[0]);
    g.fillStyle = colors[Math.floor(R(seed + "c", i) * colors.length)];
    const s = size[0] + R(seed + "s", i) * (size[1] - size[0]);
    g.fillRect(R(seed + "x", i) * w, R(seed + "y", i) * h, s, s * (0.6 + R(seed + "r", i) * 0.8));
  }
  g.globalAlpha = 1;
};

const blob = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string, alpha: number) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
  gr.addColorStop(0, color);
  gr.addColorStop(1, "rgba(0,0,0,0)");
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
  g.translate(-x, -y);
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, Math.max(rx, ry), 0, Math.PI * 2);
  g.fill();
  g.restore();
};

/** Lipatan kain dicat: goresan gelap dengan sisi terang di sebelahnya. */
export const folds = (g: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, n: number, seed: string, strength = 1, vertical = false) => {
  g.save();
  g.beginPath();
  g.rect(x0, y0, w, h);
  g.clip();
  for (let i = 0; i < n; i++) {
    const x = x0 + R(seed + "fx", i) * w;
    const y = y0 + R(seed + "fy", i) * h;
    const len = (0.15 + R(seed + "fl", i) * 0.3) * (vertical ? h : w);
    const ang = vertical ? Math.PI / 2 + (R(seed + "fa", i) - 0.5) * 0.7 : (R(seed + "fa", i) - 0.5) * 0.9;
    const bend = (R(seed + "fb", i) - 0.5) * len * 0.5;
    const dx = Math.cos(ang) * len;
    const dy = Math.sin(ang) * len;
    for (const [off, col, a, lw] of [
      [0, "rgba(20,10,5,1)", 0.22, 7],
      [5, "rgba(255,250,235,1)", 0.13, 5],
    ] as const) {
      g.globalAlpha = a * strength;
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x + off, y + off * 0.5);
      g.quadraticCurveTo(x + dx / 2 - dy * 0.2 + bend + off, y + dy / 2 + dx * 0.2 + off * 0.5, x + dx + off, y + dy + off * 0.5);
      g.stroke();
    }
  }
  g.restore();
  g.globalAlpha = 1;
};

/** Bayangan menyatu (ambient occlusion dicat) di atas/bawah tekstur. */
const edgeShade = (g: CanvasRenderingContext2D, w: number, h: number, top: number, bottom: number) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, `rgba(25,12,5,${top})`);
  gr.addColorStop(0.2, "rgba(25,12,5,0)");
  gr.addColorStop(0.8, "rgba(25,12,5,0)");
  gr.addColorStop(1, `rgba(25,12,5,${bottom})`);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
};

// ---------------------------------------------------------------- pola kain
export type Fabric =
  | { kind: "batik"; base: string; ink: string; accent: string }
  | { kind: "plaid"; base: string; stripe: string; thin: string }
  | { kind: "jersey"; base: string; print?: string; printColor?: string }
  | { kind: "denim"; base: string }
  | { kind: "chino"; base: string }
  | { kind: "shorts"; base: string; stripe: string };

const shade = (hex: string, k: number) => {
  const c = new THREE.Color(hex);
  if (k < 0) c.lerp(new THREE.Color("#000000"), -k);
  else c.lerp(new THREE.Color("#ffffff"), k);
  return `#${c.getHexString()}`;
};

/** Isi persegi dengan pola kain. `scale` = ukuran motif dalam px. */
export const fillFabric = (g: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, fab: Fabric, seed: string, scale = 1) => {
  g.save();
  g.beginPath();
  g.rect(x0, y0, w, h);
  g.clip();
  g.fillStyle = fab.base;
  g.fillRect(x0, y0, w, h);
  if (fab.kind === "batik") {
    // kawung: empat elips mengelilingi titik, garis malam pecah-pecah
    const s = 64 * scale;
    for (let y = y0 - s; y < y0 + h + s; y += s) {
      for (let x = x0 - s; x < x0 + w + s; x += s) {
        const cx = x + s / 2;
        const cy = y + s / 2;
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2 + Math.PI / 4;
          g.save();
          g.translate(cx + Math.cos(a) * s * 0.26, cy + Math.sin(a) * s * 0.26);
          g.rotate(a);
          g.fillStyle = fab.ink;
          g.beginPath();
          g.ellipse(0, 0, s * 0.27, s * 0.15, 0, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = fab.accent;
          g.beginPath();
          g.ellipse(0, 0, s * 0.18, s * 0.08, 0, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = fab.ink;
          g.beginPath();
          g.arc(s * 0.02, 0, s * 0.03, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
        g.fillStyle = fab.accent;
        g.beginPath();
        g.arc(cx, cy, s * 0.06, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = fab.ink;
        g.beginPath();
        g.arc(x, y, s * 0.05, 0, Math.PI * 2);
        g.fill();
      }
    }
    // retak malam (garis rambut tipis)
    g.strokeStyle = fab.ink;
    for (let i = 0; i < 60; i++) {
      g.globalAlpha = 0.25;
      g.lineWidth = 1;
      g.beginPath();
      let x = x0 + R(seed + "cx", i) * w;
      let y = y0 + R(seed + "cy", i) * h;
      g.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        x += (R(seed + "dx" + k, i) - 0.5) * 30;
        y += (R(seed + "dy" + k, i) - 0.5) * 30;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
  } else if (fab.kind === "plaid") {
    const s = 72 * scale;
    g.globalAlpha = 0.55;
    g.fillStyle = fab.stripe;
    for (let x = x0; x < x0 + w; x += s) g.fillRect(x, y0, s * 0.42, h);
    for (let y = y0; y < y0 + h; y += s) g.fillRect(x0, y, w, s * 0.42);
    g.globalAlpha = 0.8;
    g.fillStyle = fab.thin;
    for (let x = x0 + s * 0.7; x < x0 + w; x += s) g.fillRect(x, y0, 3 * scale, h);
    for (let y = y0 + s * 0.7; y < y0 + h; y += s) g.fillRect(x0, y, w, 3 * scale);
    g.globalAlpha = 1;
    speckle(g, w, h, 900, [shade(fab.base, -0.3), shade(fab.base, 0.2)], [1, 2], [0.15, 0.3], seed + "pl");
  } else if (fab.kind === "jersey") {
    speckle(g, w, h, 1400, [shade(fab.base, -0.2), shade(fab.base, 0.15)], [1, 2], [0.12, 0.25], seed + "je");
  } else if (fab.kind === "denim") {
    // twill diagonal + benang putih, pudar acak
    g.strokeStyle = shade(fab.base, 0.25);
    g.lineWidth = 1.2;
    for (let i = -h; i < w; i += 4) {
      g.globalAlpha = 0.35 + R(seed + "tw", i) * 0.2;
      g.beginPath();
      g.moveTo(x0 + i, y0);
      g.lineTo(x0 + i + h * 0.6, y0 + h);
      g.stroke();
    }
    g.globalAlpha = 1;
    speckle(g, w, h, 1600, ["#e8eef6", shade(fab.base, -0.35)], [1, 2.5], [0.12, 0.35], seed + "dn");
    for (let i = 0; i < 6; i++) blob(g, x0 + R(seed + "fx", i) * w, y0 + R(seed + "fy", i) * h, 50, 80, "rgba(200,215,235,1)", 0.18);
  } else if (fab.kind === "chino") {
    speckle(g, w, h, 1500, [shade(fab.base, -0.2), shade(fab.base, 0.18)], [1, 2], [0.15, 0.3], seed + "ch");
  } else if (fab.kind === "shorts") {
    speckle(g, w, h, 1200, [shade(fab.base, -0.25), shade(fab.base, 0.2)], [1, 2], [0.15, 0.3], seed + "sh");
  }
  g.restore();
};

// ---------------------------------------------------------------- wajah
export type Expr = "netral" | "cium" | "senyum" | "kaget" | "takut" | "teriak" | "ketawa" | "marah" | "malu" | "sombong";
export const EXPRS: Expr[] = ["netral", "cium", "senyum", "kaget", "takut", "teriak", "ketawa", "marah", "malu", "sombong"];

export type SkinTone = { base: string; shade: string; light: string; blush: string; lip: string };
export const SKIN = {
  sawo: { base: "#b97a52", shade: "#7d4a2c", light: "#d39a6e", blush: "#c0614a", lip: "#8c4636" } as SkinTone,
  kuning: { base: "#d8a27a", shade: "#a26e4c", light: "#ecc19b", blush: "#d77c66", lip: "#a8574a" } as SkinTone,
  gelap: { base: "#9a6040", shade: "#5f3520", light: "#b97c55", blush: "#a64c38", lip: "#6e3427" } as SkinTone,
};

export type HairStyle = "cepak" | "poni" | "peci" | "klimis";
export type HeadSpec = { skin: SkinTone; hair: string; hairStyle: HairStyle; mustache?: boolean; stubble?: boolean; seed: string };

type FaceP = {
  open: number; // 0 tutup, 1 biasa, 1.45 melotot
  happy?: boolean; // mata melengkung ^^
  pupil: number;
  look: [number, number];
  browIn: number; // + turun (marah), - naik
  browOut: number;
  browAsym?: number; // alis kiri penonton naik (sombong)
  mouth: "flat" | "smile" | "smirk" | "O" | "scream" | "laugh" | "frown" | "wavy";
  blush: number;
  lid?: number; // kelopak atas turun (0..1), mata malas/sombong
};

const FACE: Record<Expr, FaceP> = {
  netral: { open: 1, pupil: 1, look: [0, 0], browIn: 0, browOut: 0, mouth: "flat", blush: 0 },
  cium: { open: 0, pupil: 1, look: [0, 0], browIn: -8, browOut: 2, mouth: "O", blush: 0.35 },
  senyum: { open: 0.95, pupil: 1, look: [0, 0], browIn: -4, browOut: 0, mouth: "smile", blush: 0.15 },
  takut: { open: 1.3, pupil: 0.6, look: [0, 2], browIn: -22, browOut: 8, mouth: "frown", blush: 0 },
  kaget: { open: 1.5, pupil: 0.62, look: [0, -1], browIn: -18, browOut: -14, mouth: "O", blush: 0 },
  teriak: { open: 1.55, pupil: 0.55, look: [0, -1], browIn: -24, browOut: -6, mouth: "scream", blush: 0.15 },
  ketawa: { open: 0, happy: true, pupil: 1, look: [0, 0], browIn: -8, browOut: -4, mouth: "laugh", blush: 0.35 },
  marah: { open: 0.85, pupil: 0.85, look: [0, 0], browIn: 14, browOut: -6, mouth: "frown", blush: 0.2 },
  malu: { open: 0.75, pupil: 0.9, look: [-6, 5], browIn: -12, browOut: 4, mouth: "wavy", blush: 1, lid: 0.25 },
  sombong: { open: 0.9, pupil: 0.9, look: [3, 0], browIn: 2, browOut: -2, browAsym: -16, mouth: "smirk", blush: 0, lid: 0.45 },
};

const HW = 1024;
const HH = 512;
const CX = HW / 2; // tengah wajah (depan kepala)
const EYE_Y = 262;
const EYE_DX = 52;
const BROW_Y = 222;
const MOUTH_Y = 402;

/** Garis rambut: y kanvas (dari atas) per sudut dari depan (radian, 0 = depan, pi = belakang). */
const hairline = (a: number, style: HairStyle) => {
  const pts: [number, number][] =
    style === "poni"
      ? [[0, 150], [0.35, 160], [0.75, 170], [1.15, 182], [1.42, 278], [1.7, 220], [2.3, 320], [Math.PI, 345]]
      : style === "peci"
        ? [[0, 120], [0.8, 150], [1.15, 182], [1.42, 270], [1.7, 215], [2.3, 312], [Math.PI, 330]]
        : style === "klimis"
          ? [[0, 108], [0.6, 116], [0.95, 160], [1.2, 178], [1.42, 270], [1.7, 210], [2.3, 312], [Math.PI, 335]]
          : [[0, 112], [0.6, 120], [0.95, 165], [1.2, 182], [1.42, 262], [1.7, 210], [2.3, 300], [Math.PI, 318]];
  for (let i = 1; i < pts.length; i++) {
    if (a <= pts[i][0]) {
      const t = (a - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
      return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t;
    }
  }
  return pts[pts.length - 1][1];
};

const drawHair = (g: CanvasRenderingContext2D, spec: HeadSpec) => {
  const dark = shade(spec.hair, -0.35);
  const lite = shade(spec.hair, 0.25);
  // isi area rambut di atas garis rambut, tepi sedikit bergerigi (helai)
  g.fillStyle = spec.hair;
  g.beginPath();
  g.moveTo(0, 0);
  for (let x = 0; x <= HW; x += 4) {
    const a = Math.abs(((x - CX) / HW) * Math.PI * 2);
    const jag = spec.hairStyle === "poni" && a < 1.1 ? Math.abs(Math.sin(x * 0.21)) * 16 : Math.sin(x * 0.7) * 2;
    g.lineTo(x, hairline(a, spec.hairStyle) + jag);
  }
  g.lineTo(HW, 0);
  g.closePath();
  g.fill();
  // cepak: tepi dipudarkan (fade) seperti cukuran mesin
  if (spec.hairStyle === "cepak") {
    for (let x = 0; x <= HW; x += 2) {
      const a = Math.abs(((x - CX) / HW) * Math.PI * 2);
      const y = hairline(a, "cepak");
      const gr = g.createLinearGradient(0, y - 30, 0, y + 6);
      gr.addColorStop(0, "rgba(0,0,0,0)");
      gr.addColorStop(1, spec.skin.base);
      g.globalAlpha = a > 1.2 ? 0.55 : 0.2;
      g.fillStyle = gr;
      g.fillRect(x, y - 30, 2, 36);
    }
    g.globalAlpha = 1;
  }
  // helai: goresan gelap dan terang mengikuti arah sisir
  for (let i = 0; i < 900; i++) {
    const x = R(spec.seed + "hx", i) * HW;
    const a = Math.abs(((x - CX) / HW) * Math.PI * 2);
    const top = hairline(a, spec.hairStyle);
    const y = R(spec.seed + "hy", i) * top;
    g.globalAlpha = 0.25 + R(spec.seed + "ha", i) * 0.35;
    g.strokeStyle = R(spec.seed + "hc", i) > 0.6 ? lite : dark;
    g.lineWidth = 1 + R(spec.seed + "hw", i) * 2.5;
    const dir = x < CX ? -1 : 1;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + dir * 8, y + 12, x + dir * 4 + (R(spec.seed + "hd", i) - 0.5) * 10, y + 22 + R(spec.seed + "hl", i) * 24);
    g.stroke();
  }
  g.globalAlpha = 1;
};

const almond = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  g.beginPath();
  g.moveTo(x - w, y + 1);
  g.bezierCurveTo(x - w * 0.5, y - h * 1.25, x + w * 0.5, y - h * 1.25, x + w, y - 1);
  g.bezierCurveTo(x + w * 0.5, y + h * 1.0, x - w * 0.5, y + h * 1.0, x - w, y + 1);
  g.closePath();
};

const drawEye = (g: CanvasRenderingContext2D, x: number, side: number, p: FaceP, spec: HeadSpec) => {
  const y = EYE_Y;
  const w = 27;
  // rongga mata gelap (dicat)
  blob(g, x, y - 4, 42, 24, spec.skin.shade, 0.22);
  if (p.happy) {
    g.strokeStyle = "#2a160c";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x - w, y + 5);
    g.quadraticCurveTo(x, y - 14, x + w, y + 5);
    g.stroke();
    // garis tawa di ujung mata
    g.lineWidth = 2;
    g.globalAlpha = 0.5;
    g.beginPath();
    g.moveTo(x + side * (w + 4), y + 2);
    g.lineTo(x + side * (w + 13), y + 9);
    g.moveTo(x + side * (w + 4), y + 7);
    g.lineTo(x + side * (w + 12), y + 15);
    g.stroke();
    g.globalAlpha = 1;
    return;
  }
  if (p.open <= 0.05) {
    g.strokeStyle = "#2a160c";
    g.lineWidth = 5;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x, y + 7, x + w, y);
    g.stroke();
    return;
  }
  const h = 11.5 * p.open;
  g.save();
  almond(g, x, y, w, h);
  g.fillStyle = "#efe6d8";
  g.fill();
  g.clip();
  // bayangan kelopak di bagian atas bola mata
  const gr = g.createLinearGradient(0, y - h * 1.2, 0, y + h);
  gr.addColorStop(0, "rgba(90,50,30,0.55)");
  gr.addColorStop(0.5, "rgba(90,50,30,0)");
  g.fillStyle = gr;
  g.fillRect(x - w - 4, y - h * 1.4, w * 2 + 8, h * 2.6);
  const ix = x + p.look[0];
  const iy = y + p.look[1] + 1;
  const ir = 11.5 * Math.min(1.05, 0.75 + 0.25 * p.pupil);
  g.fillStyle = "#4a2a16";
  g.beginPath();
  g.arc(ix, iy, ir, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#24130a";
  g.beginPath();
  g.arc(ix, iy, ir * 0.55 * p.pupil, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.95)";
  g.beginPath();
  g.arc(ix - 3, iy - 3.5, 2.6, 0, Math.PI * 2);
  g.fill();
  // kelopak turun (malas / sombong)
  if (p.lid) {
    g.fillStyle = spec.skin.base;
    g.fillRect(x - w - 2, y - h * 1.4, w * 2 + 4, h * 2.2 * p.lid + 1);
  }
  g.restore();
  // garis kelopak atas tebal (bulu mata) + garis lipatan
  const lidY = p.lid ? y - h * 1.4 + h * 2.2 * p.lid : 0;
  g.strokeStyle = "#1e0f07";
  g.lineWidth = 6.5;
  g.lineCap = "round";
  g.beginPath();
  if (p.lid) {
    g.moveTo(x - w - 1, y);
    g.quadraticCurveTo(x, lidY - 2, x + w + 2, y - 2);
  } else {
    g.moveTo(x - w - 1, y + 1);
    g.bezierCurveTo(x - w * 0.5, y - h * 1.25, x + w * 0.5, y - h * 1.25, x + w + 2, y - 2);
  }
  g.stroke();
  g.globalAlpha = 0.35;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x - w * 0.7, y - h - 6);
  g.quadraticCurveTo(x, y - h - 12, x + w * 0.8, y - h - 5);
  g.stroke();
  g.beginPath();
  g.moveTo(x - w * 0.6, y + h * 0.9 + 3);
  g.quadraticCurveTo(x, y + h + 6, x + w * 0.7, y + h * 0.8 + 2);
  g.stroke();
  g.globalAlpha = 1;
};

const drawBrow = (g: CanvasRenderingContext2D, x: number, side: number, p: FaceP, spec: HeadSpec) => {
  const inn = BROW_Y + p.browIn + (side < 0 ? p.browAsym ?? 0 : 0);
  const out = BROW_Y + 4 + p.browOut + (side < 0 ? p.browAsym ?? 0 : 0);
  const xi = x - side * 22;
  const xo = x + side * 34;
  g.fillStyle = shade(spec.hair, -0.2);
  g.beginPath();
  g.moveTo(xi, inn + 6);
  g.quadraticCurveTo((xi + xo) / 2, (inn + out) / 2 - 13, xo, out + 1);
  g.quadraticCurveTo((xi + xo) / 2, (inn + out) / 2 + 2, xi, inn - 7);
  g.closePath();
  g.fill();
  // helai alis
  g.strokeStyle = shade(spec.hair, -0.45);
  g.lineWidth = 1.5;
  for (let k = 0; k < 9; k++) {
    const t = k / 8;
    const bx = xi + (xo - xi) * t;
    const by = inn + (out - inn) * t - 2;
    g.beginPath();
    g.moveTo(bx, by + 3);
    g.lineTo(bx + side * 5, by - 3);
    g.stroke();
  }
};

const drawMouth = (g: CanvasRenderingContext2D, p: FaceP, spec: HeadSpec) => {
  const x = CX;
  const y = MOUTH_Y;
  const lip = spec.skin.lip;
  const dark = "#3a1410";
  g.lineCap = "round";
  g.lineJoin = "round";
  const line = (pts: [number, number][], lw = 5, col = dark) => {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    else for (const q of pts.slice(1)) g.lineTo(q[0], q[1]);
    g.stroke();
  };
  // bibir bawah (bidang lembut) untuk mulut tertutup
  const lowerLip = (w: number, dy = 0) => {
    blob(g, x, y + 9 + dy, w, 8, lip, 0.55);
    blob(g, x, y + 8 + dy, w * 0.5, 3, "rgba(255,230,210,1)", 0.25);
  };
  switch (p.mouth) {
    case "flat":
      lowerLip(22);
      line([[x - 26, y + 1], [x, y + 4], [x + 26, y]], 6);
      break;
    case "smile":
      lowerLip(24);
      line([[x - 30, y - 4], [x, y + 9], [x + 30, y - 4]], 6.5);
      break;
    case "smirk":
      lowerLip(20, 1);
      line([[x - 24, y + 4], [x + 6, y + 6], [x + 32, y - 8]], 6.5);
      g.globalAlpha = 0.45;
      line([[x + 30, y - 9], [x + 36, y - 3]], 2.5);
      g.globalAlpha = 1;
      break;
    case "wavy":
      lowerLip(16, 2);
      g.strokeStyle = dark;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x - 22, y + 4);
      for (let k = 1; k <= 8; k++) g.lineTo(x - 22 + k * 5.5, y + 4 + (k % 2 ? -4 : 3));
      g.stroke();
      break;
    case "frown":
      g.fillStyle = dark;
      g.beginPath();
      g.moveTo(x - 30, y + 8);
      g.quadraticCurveTo(x, y - 8, x + 30, y + 8);
      g.quadraticCurveTo(x, y + 14, x - 30, y + 8);
      g.fill();
      g.fillStyle = "#f2ece0";
      g.fillRect(x - 22, y + 1, 44, 7);
      g.strokeStyle = "#7a6a5a";
      g.lineWidth = 1.2;
      for (let k = -2; k <= 2; k++) {
        g.beginPath();
        g.moveTo(x + k * 9, y + 1);
        g.lineTo(x + k * 9, y + 8);
        g.stroke();
      }
      break;
    case "O": {
      g.fillStyle = lip;
      g.beginPath();
      g.ellipse(x, y + 8, 17, 22, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = dark;
      g.beginPath();
      g.ellipse(x, y + 8, 11, 16, 0, 0, Math.PI * 2);
      g.fill();
      blob(g, x, y + 18, 8, 5, "#a04848", 0.7);
      break;
    }
    case "scream": {
      g.fillStyle = lip;
      g.beginPath();
      g.ellipse(x, y + 16, 40, 38, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = dark;
      g.beginPath();
      g.ellipse(x, y + 16, 33, 32, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#f3ede2";
      g.beginPath();
      g.ellipse(x, y - 10, 26, 8, 0, 0, Math.PI);
      g.fill();
      g.fillStyle = "#c25a5a";
      g.beginPath();
      g.ellipse(x, y + 38, 20, 10, 0, 0, Math.PI * 2);
      g.fill();
      // uvula
      g.fillStyle = "#8c2e2e";
      g.beginPath();
      g.ellipse(x, y + 2, 4, 6, 0, 0, Math.PI * 2);
      g.fill();
      break;
    }
    case "laugh": {
      g.fillStyle = dark;
      g.beginPath();
      g.moveTo(x - 40, y - 6);
      g.quadraticCurveTo(x, y - 12, x + 40, y - 6);
      g.quadraticCurveTo(x + 30, y + 42, x, y + 44);
      g.quadraticCurveTo(x - 30, y + 42, x - 40, y - 6);
      g.fill();
      g.fillStyle = "#f3ede2";
      g.beginPath();
      g.moveTo(x - 34, y - 5);
      g.quadraticCurveTo(x, y - 10, x + 34, y - 5);
      g.lineTo(x + 30, y + 5);
      g.quadraticCurveTo(x, y + 2, x - 30, y + 5);
      g.fill();
      g.fillStyle = "#c95d5a";
      g.beginPath();
      g.ellipse(x, y + 32, 22, 10, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = lip;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x - 40, y - 6);
      g.quadraticCurveTo(x + 0, y + 54, x + 40, y - 6);
      g.stroke();
      // lipatan pipi tertawa
      g.globalAlpha = 0.3;
      line([[x - 52, y - 30], [x - 56, y - 5], [x - 46, y + 18]], 3, spec.skin.shade);
      line([[x + 52, y - 30], [x + 56, y - 5], [x + 46, y + 18]], 3, spec.skin.shade);
      g.globalAlpha = 1;
      break;
    }
  }
};

/** Kanvas kepala lengkap (1024x512): kulit + bayangan dicat + wajah + rambut. Depan kepala di tengah (u 0.5). */
export const paintHead = (spec: HeadSpec, expr: Expr, blink: boolean): HTMLCanvasElement => {
  const c = mk(HW, HH);
  const g = c.getContext("2d")!;
  const p0 = FACE[expr];
  const p: FaceP = blink && !p0.happy ? { ...p0, open: 0, lid: 0 } : p0;
  const sk = spec.skin;
  g.fillStyle = sk.base;
  g.fillRect(0, 0, HW, HH);
  // bayangan dicat: dahi terang, dagu & leher gelap, sisi kepala sedikit gelap
  const v = g.createLinearGradient(0, 0, 0, HH);
  v.addColorStop(0, "rgba(255,240,220,0.0)");
  v.addColorStop(0.35, "rgba(255,235,210,0.18)");
  v.addColorStop(0.75, "rgba(60,30,15,0.0)");
  v.addColorStop(1, "rgba(60,30,15,0.45)");
  g.fillStyle = v;
  g.fillRect(0, 0, HW, HH);
  blob(g, CX, 215, 120, 50, sk.light, 0.35);
  blob(g, CX, 300, 18, 46, sk.light, 0.35); // batang hidung
  for (const s of [-1, 1]) {
    blob(g, CX + s * 92, 335, 44, 30, sk.blush, 0.08 + p.blush * 0.38);
    blob(g, CX + s * 255, 300, 70, 90, sk.shade, 0.3); // telinga / sisi
  }
  blob(g, CX, 352, 30, 14, sk.shade, 0.35); // bawah hidung
  blob(g, CX, 455, 40, 18, sk.light, 0.22); // dagu terang
  // garis senyum (nasolabial)
  g.strokeStyle = sk.shade;
  g.globalAlpha = 0.28;
  g.lineWidth = 3;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(CX + s * 24, 340);
    g.quadraticCurveTo(CX + s * 44, 370, CX + s * 40, 396);
    g.stroke();
  }
  g.globalAlpha = 1;
  if (spec.stubble) {
    for (let i = 0; i < 1600; i++) {
      const a = R(spec.seed + "sa", i) * Math.PI * 2;
      const r = R(spec.seed + "sr", i);
      const x = CX + Math.cos(a) * 110 * r;
      const y = 430 + Math.sin(a) * 70 * r;
      if (y < 370) continue;
      g.globalAlpha = 0.25;
      g.fillStyle = shade(spec.hair, 0.1);
      g.fillRect(x, y, 1.6, 1.6);
    }
    g.globalAlpha = 1;
  }
  speckle(g, HW, HH, 2500, [sk.shade, sk.light], [1, 3], [0.05, 0.12], spec.seed + "skin");
  drawEye(g, CX - EYE_DX, -1, p, spec);
  drawEye(g, CX + EYE_DX, 1, p, spec);
  drawBrow(g, CX - EYE_DX, -1, p, spec);
  drawBrow(g, CX + EYE_DX, 1, p, spec);
  drawMouth(g, p, spec);
  if (spec.mustache) {
    g.fillStyle = shade(spec.hair, -0.1);
    g.beginPath();
    g.moveTo(CX - 40, MOUTH_Y - 4);
    g.quadraticCurveTo(CX - 30, MOUTH_Y - 26, CX, MOUTH_Y - 20);
    g.quadraticCurveTo(CX + 30, MOUTH_Y - 26, CX + 40, MOUTH_Y - 4);
    g.quadraticCurveTo(CX + 20, MOUTH_Y - 12, CX, MOUTH_Y - 10);
    g.quadraticCurveTo(CX - 20, MOUTH_Y - 12, CX - 40, MOUTH_Y - 4);
    g.fill();
  }
  drawHair(g, spec);
  return c;
};

// ---------------------------------------------------------------- baju & badan
export type ShirtSpec = { fabric: Fabric; style: "singlet" | "kemeja" | "kaos"; print?: string; printColor?: string };

/** Badan (512x512): u 0.5 = depan, v bawah = pinggang. Bahu dan lengan atas yang terbuka diwarnai kulit. */
export const paintTorso = (shirt: ShirtSpec, skin: SkinTone, seed: string) => {
  const c = mk(512, 512);
  const g = c.getContext("2d")!;
  fillFabric(g, 0, 0, 512, 512, shirt.fabric, seed, 0.8);
  folds(g, 0, 300, 512, 212, 16, seed + "lo", 1.1);
  folds(g, 0, 60, 512, 200, 8, seed + "hi", 0.7);
  if (shirt.style === "kemeja") {
    // kerah, plaket kancing, saku dada
    g.fillStyle = shade(shirt.fabric.base, -0.25);
    g.fillRect(247, 0, 18, 512);
    g.fillStyle = "#ede3cf";
    for (let y = 60; y < 512; y += 78) {
      g.beginPath();
      g.arc(256, y, 5, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = shade(shirt.fabric.base, -0.1);
    g.beginPath();
    g.moveTo(256, 70);
    g.lineTo(200, 0);
    g.lineTo(312, 0);
    g.closePath();
    g.fill();
    g.fillStyle = skin.base;
    g.beginPath();
    g.moveTo(256, 50);
    g.lineTo(226, 0);
    g.lineTo(286, 0);
    g.closePath();
    g.fill();
    g.strokeStyle = shade(shirt.fabric.base, -0.4);
    g.lineWidth = 3;
    g.strokeRect(290, 130, 52, 58);
  }
  if (shirt.print) {
    g.save();
    g.translate(256, 185);
    g.fillStyle = shirt.printColor ?? "#f3ecd8";
    g.globalAlpha = 0.9;
    g.font = `700 54px ${SIGN}`;
    g.textAlign = "center";
    g.fillText(shirt.print, 0, 0);
    // halter kecil di bawah tulisan
    g.fillRect(-42, 20, 84, 8);
    g.fillRect(-56, 10, 14, 28);
    g.fillRect(42, 10, 14, 28);
    g.restore();
    for (let i = 0; i < 160; i++) {
      g.globalAlpha = 0.5;
      g.fillStyle = shirt.fabric.base;
      g.fillRect(256 - 90 + R(seed + "cx", i) * 180, 130 + R(seed + "cy", i) * 100, 2 + R(seed + "cw", i) * 3, 2);
    }
    g.globalAlpha = 1;
  }
  edgeShade(g, 512, 512, 0.0, 0.25);
  return c;
};

/** Anggota tubuh (256x256): bagian atas (v tinggi) bisa tertutup kain sampai `cover` (0..1 dari atas). */
export const paintLimb = (skin: SkinTone, fabric: Fabric | null, cover: number, seed: string, hem = true) => {
  const c = mk(256, 256);
  const g = c.getContext("2d")!;
  g.fillStyle = skin.base;
  g.fillRect(0, 0, 256, 256);
  // otot dan bayangan dicat sepanjang anggota tubuh
  blob(g, 128, 120, 70, 90, skin.light, 0.3);
  blob(g, 0, 128, 50, 128, skin.shade, 0.3);
  blob(g, 256, 128, 50, 128, skin.shade, 0.3);
  speckle(g, 256, 256, 300, [skin.shade, skin.light], [1, 2], [0.03, 0.07], seed + "sk");
  if (fabric && cover > 0) {
    const h = 256 * cover;
    fillFabric(g, 0, 0, 256, h, fabric, seed, 0.6);
    folds(g, 0, 0, 256, h, 5, seed + "lf", 1.1, false);
    if (hem) {
      g.fillStyle = "rgba(20,10,5,0.35)";
      g.fillRect(0, h - 8, 256, 8);
      blob(g, 128, h + 6, 200, 10, skin.shade, 0.45);
    }
    if (fabric.kind === "denim") {
      g.strokeStyle = "#d8913a";
      g.setLineDash([6, 5]);
      g.lineWidth = 2;
      for (const x of [62, 194]) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, h);
        g.stroke();
      }
      g.setLineDash([]);
    }
  }
  return c;
};

/** Pinggul/celana (512x256): ikat pinggang, ritsleting, saku. */
export const paintHips = (fabric: Fabric, seed: string) => {
  const c = mk(512, 256);
  const g = c.getContext("2d")!;
  fillFabric(g, 0, 0, 512, 256, fabric, seed, 0.7);
  folds(g, 0, 100, 512, 156, 10, seed + "hp", 1);
  if (fabric.kind === "denim" || fabric.kind === "chino") {
    g.fillStyle = "#2a1a10";
    g.fillRect(0, 0, 512, 22);
    g.fillStyle = "#b9a06a";
    g.fillRect(244, 2, 24, 18);
    g.strokeStyle = fabric.kind === "denim" ? "#d8913a" : shade(fabric.base, -0.35);
    g.setLineDash([6, 5]);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(266, 26);
    g.quadraticCurveTo(268, 120, 252, 140);
    g.stroke();
    for (const x of [150, 362]) {
      g.beginPath();
      g.moveTo(x - 40, 26);
      g.quadraticCurveTo(x, 80, x + 40, 70);
      g.stroke();
    }
    g.setLineDash([]);
  } else if (fabric.kind === "shorts") {
    g.fillStyle = shade(fabric.base, -0.3);
    g.fillRect(0, 0, 512, 26);
    g.strokeStyle = "#e8e2d4";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(250, 26);
    g.lineTo(244, 70);
    g.moveTo(262, 26);
    g.lineTo(268, 70);
    g.stroke();
  }
  if (fabric.kind === "shorts") {
    g.fillStyle = fabric.stripe;
    g.fillRect(118, 0, 14, 256);
    g.fillRect(380, 0, 14, 256);
  }
  edgeShade(g, 512, 256, 0.25, 0.3);
  return c;
};

// ---------------------------------------------------------------- tempat
/** Tembok semen: plester abu kekuningan, tambalan, retak, noda air; bawah bisa dicat. */
export const paintWall = (seed: string, paint?: string, paintTo = 0.45, w = 1024, h = 512) => {
  const c = mk(w, h);
  const g = c.getContext("2d")!;
  g.fillStyle = "#b9b09e";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) blob(g, R(seed + "bx", i) * w, R(seed + "by", i) * h, 40 + R(seed + "br", i) * 110, 30 + R(seed + "bq", i) * 70, R(seed + "bc", i) > 0.5 ? "#d2c9b4" : "#9c917c", 0.35);
  speckle(g, w, h, 9000, ["#8b8270", "#d8d0bd", "#a69c87"], [1, 3], [0.15, 0.35], seed + "sp");
  // noda air menetes dari atas
  for (let i = 0; i < 14; i++) {
    const x = R(seed + "dx", i) * w;
    const gr = g.createLinearGradient(0, 0, 0, h * 0.7);
    gr.addColorStop(0, "rgba(70,62,48,0.35)");
    gr.addColorStop(1, "rgba(70,62,48,0)");
    g.fillStyle = gr;
    g.fillRect(x, 0, 6 + R(seed + "dw", i) * 26, h * (0.3 + R(seed + "dh", i) * 0.5));
  }
  // retak
  g.strokeStyle = "rgba(55,48,38,0.6)";
  g.lineWidth = 1.5;
  for (let i = 0; i < 8; i++) {
    let x = R(seed + "kx", i) * w;
    let y = R(seed + "ky", i) * h;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 9; k++) {
      x += (R(seed + "kdx" + k, i) - 0.5) * 34;
      y += R(seed + "kdy" + k, i) * 20;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  if (paint) {
    const top = h * (1 - paintTo);
    g.fillStyle = paint;
    g.fillRect(0, top, w, h - top);
    speckle(g, w, h - top, 2500, [shade(paint, -0.15), shade(paint, 0.12)], [1, 3], [0.15, 0.3], seed + "pt");
    // cat mengelupas: semen terlihat
    for (let i = 0; i < 22; i++) {
      const x = R(seed + "px", i) * w;
      const y = top + R(seed + "py", i) * (h - top);
      g.fillStyle = "#b5ab97";
      g.beginPath();
      g.ellipse(x, y, 6 + R(seed + "pw", i) * 26, 4 + R(seed + "ph", i) * 12, R(seed + "pr", i), 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = shade(paint, -0.3);
    g.fillRect(0, top - 5, w, 7);
    const gr = g.createLinearGradient(0, h - 50, 0, h);
    gr.addColorStop(0, "rgba(60,45,30,0)");
    gr.addColorStop(1, "rgba(60,45,30,0.5)");
    g.fillStyle = gr;
    g.fillRect(0, h - 50, w, 50);
  }
  return c;
};

/** Jalan cor gang: retak, tambalan, pasir, noda oli, garis sambungan. */
export const paintGround = (seed: string) => {
  const w = 1024;
  const c = mk(w, w);
  const g = c.getContext("2d")!;
  g.fillStyle = "#a59e90";
  g.fillRect(0, 0, w, w);
  for (let i = 0; i < 50; i++) blob(g, R(seed + "x", i) * w, R(seed + "y", i) * w, 60 + R(seed + "r", i) * 140, 40 + R(seed + "q", i) * 90, R(seed + "c", i) > 0.5 ? "#bdb5a5" : "#8a8273", 0.35);
  speckle(g, w, w, 16000, ["#6f685c", "#c8c0b0", "#938a7b", "#b2a48a"], [1, 3.5], [0.2, 0.45], seed + "gr");
  g.strokeStyle = "rgba(60,55,45,0.55)";
  g.lineWidth = 3;
  for (const y of [256, 768]) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y + 6);
    g.stroke();
  }
  for (let i = 0; i < 4; i++) blob(g, R(seed + "ox", i) * w, R(seed + "oy", i) * w, 60, 40, "#3c3630", 0.3);
  g.lineWidth = 1.4;
  for (let i = 0; i < 12; i++) {
    let x = R(seed + "kx", i) * w;
    let y = R(seed + "ky", i) * w;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 10; k++) {
      x += (R(seed + "kdx" + k, i) - 0.5) * 40;
      y += (R(seed + "kdy" + k, i) - 0.5) * 40;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  return c;
};

/** Papan kayu kasar bercat yang sudah pudar. */
export const paintPlanks = (seed: string, base = "#8a5a35", n = 4, w = 512, h = 512) => {
  const c = mk(w, h);
  const g = c.getContext("2d")!;
  const ph = h / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = shade(base, (R(seed + "pb", i) - 0.5) * 0.25);
    g.fillRect(0, i * ph, w, ph);
    g.strokeStyle = shade(base, -0.35);
    for (let k = 0; k < 18; k++) {
      g.globalAlpha = 0.25;
      g.lineWidth = 1 + R(seed + "lw" + i, k) * 2;
      const y = i * ph + R(seed + "ly" + i, k) * ph;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + (R(seed + "a" + i, k) - 0.5) * 10, w * 0.6, y + (R(seed + "b" + i, k) - 0.5) * 10, w, y);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = "rgba(25,12,5,0.55)";
    g.fillRect(0, i * ph, w, 3);
  }
  speckle(g, w, h, 2500, [shade(base, -0.4), shade(base, 0.3)], [1, 3], [0.1, 0.25], seed + "pk");
  return c;
};

/** Seng gelombang berkarat. */
export const paintZinc = (seed: string) => {
  const c = mk(512, 512);
  const g = c.getContext("2d")!;
  for (let x = 0; x < 512; x += 16) {
    const gr = g.createLinearGradient(x, 0, x + 16, 0);
    gr.addColorStop(0, "#8e9496");
    gr.addColorStop(0.5, "#c9cdcc");
    gr.addColorStop(1, "#7d8385");
    g.fillStyle = gr;
    g.fillRect(x, 0, 16, 512);
  }
  for (let i = 0; i < 26; i++) blob(g, R(seed + "x", i) * 512, R(seed + "y", i) * 512, 20 + R(seed + "r", i) * 60, 40 + R(seed + "q", i) * 90, "#8a4f25", 0.45);
  speckle(g, 512, 512, 3000, ["#6b3a1c", "#a8622c", "#5d6062"], [1, 3], [0.2, 0.5], seed + "zn");
  return c;
};

/** Papan nama dicat tangan (huruf Oswald, cat tidak rata). */
export const paintSign = (lines: { text: string; size: number; color: string }[], bg: string, w = 1024, h = 256) => {
  const c = mk(w, h);
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  speckle(g, w, h, 4000, [shade(bg, -0.2), shade(bg, 0.15)], [1, 4], [0.15, 0.35], "sign" + lines[0].text);
  g.strokeStyle = shade(bg, -0.4);
  g.lineWidth = 10;
  g.strokeRect(8, 8, w - 16, h - 16);
  let y = 0;
  const total = lines.reduce((s, l) => s + l.size * 1.05, 0);
  y = (h - total) / 2;
  g.textAlign = "center";
  g.textBaseline = "top";
  for (const l of lines) {
    g.font = `700 ${l.size}px ${SIGN}`;
    g.fillStyle = "rgba(0,0,0,0.3)";
    g.fillText(l.text, w / 2 + 4, y + 4);
    g.fillStyle = l.color;
    g.fillText(l.text, w / 2, y);
    y += l.size * 1.05;
  }
  for (let i = 0; i < 30; i++) blob(g, R("sg" + i) * w, R("sh" + i) * h, 30, 20, "rgba(80,60,40,1)", 0.12);
  return c;
};

/** Renceng sachet (kopi/susu fiktif): strip warna-warni bergaris. */
export const paintSachets = (seed: string) => {
  const c = mk(512, 512);
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 512, 512);
  const cols = ["#c8342b", "#f2c230", "#2f6db5", "#3a8f4a", "#7a3e1d", "#e7e2d6", "#e07a1f"];
  const labels = ["KOPI", "SUSU", "JAHE", "TEH", "COKLAT", "MIX", "KOPI"];
  const sw = 512 / 7;
  for (let i = 0; i < 7; i++) {
    for (let k = 0; k < 6; k++) {
      const x = i * sw + 3;
      const y = k * 85 + 3;
      g.fillStyle = cols[i];
      g.fillRect(x, y, sw - 6, 80);
      g.fillStyle = "rgba(255,255,255,0.35)";
      g.fillRect(x, y, sw - 6, 8);
      g.fillStyle = i === 5 ? "#7a3e1d" : "#fff6e0";
      g.font = `700 17px ${SIGN}`;
      g.textAlign = "center";
      g.fillText(labels[i], x + (sw - 6) / 2, y + 48);
      g.fillStyle = "rgba(0,0,0,0.25)";
      g.fillRect(x, y + 72, sw - 6, 3);
    }
  }
  return c;
};

/** Kaleng kerupuk: sisi bercat merah/biru dengan tulisan, muka kaca di atas. */
export const paintTin = () => {
  const c = mk(256, 256);
  const g = c.getContext("2d")!;
  g.fillStyle = "#d4d7d2";
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#c6332a";
  g.fillRect(0, 40, 256, 140);
  g.fillStyle = "#1f4f9a";
  g.fillRect(0, 70, 256, 80);
  g.fillStyle = "#fff4d8";
  g.font = `700 46px ${SIGN}`;
  g.textAlign = "center";
  g.fillText("KERUPUK", 128, 128);
  speckle(g, 256, 256, 600, ["#7c4a22", "#9aa09a"], [1, 4], [0.2, 0.5], "tin");
  return c;
};

/** Langit siang tropis: biru di atas, putih kabur di cakrawala, awan tipis. */
export const paintSky = () => {
  const c = mk(512, 512);
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#5d9fe0");
  gr.addColorStop(0.45, "#a9d1f2");
  gr.addColorStop(0.5, "#f1ead8");
  gr.addColorStop(1, "#d8c9a8");
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18; i++) blob(g, R("cl" + i) * 512, 80 + R("cy" + i) * 140, 40 + R("cr" + i) * 70, 12 + R("cq" + i) * 18, "#ffffff", 0.55);
  return c;
};

/** Bulu kucing oranye belang (tabby). */
export const paintCatFur = (seed: string) => {
  const c = mk(512, 256);
  const g = c.getContext("2d")!;
  g.fillStyle = "#e39a4a";
  g.fillRect(0, 0, 512, 256);
  // belang melintang
  g.fillStyle = "#b8662a";
  for (let i = 0; i < 12; i++) {
    const x = i * 44 + R(seed + "s", i) * 10;
    g.beginPath();
    g.moveTo(x, 0);
    g.quadraticCurveTo(x + 18, 64, x + 6, 128);
    g.quadraticCurveTo(x - 6, 64, x - 12, 0);
    g.fill();
  }
  // perut krem
  const gr = g.createLinearGradient(0, 120, 0, 256);
  gr.addColorStop(0, "rgba(250,232,205,0)");
  gr.addColorStop(0.5, "rgba(250,232,205,1)");
  g.fillStyle = gr;
  g.fillRect(0, 120, 512, 136);
  speckle(g, 512, 256, 3000, ["#f6c88a", "#9c5220", "#fff0d6"], [1, 4], [0.2, 0.45], seed + "fur");
  return c;
};

/** Wajah kucing (256x128, depan di tengah): mata besar hijau, hidung pink, mulut (tutup / mengeong). */
export const paintCatFace = (meow: boolean, blink: boolean) => {
  const c = mk(512, 256);
  const g = c.getContext("2d")!;
  g.drawImage(paintCatFur("catface"), 0, 0);
  const cx = 256;
  blob(g, cx, 150, 60, 50, "#fff3df", 0.9);
  // belang dahi
  g.fillStyle = "#a95a22";
  for (const dx of [-14, 0, 14]) {
    g.beginPath();
    g.moveTo(cx + dx - 4, 40);
    g.lineTo(cx + dx * 1.2, 92);
    g.lineTo(cx + dx + 4, 40);
    g.fill();
  }
  for (const s of [-1, 1]) {
    const x = cx + s * 30;
    const y = 112;
    if (blink) {
      g.strokeStyle = "#2a1508";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x - 13, y);
      g.quadraticCurveTo(x, y + 6, x + 13, y);
      g.stroke();
    } else {
      g.fillStyle = "#1c1a10";
      g.beginPath();
      g.ellipse(x, y, 15, 16, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#8fbf3a";
      g.beginPath();
      g.ellipse(x, y, 13, 14, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#151208";
      g.beginPath();
      g.ellipse(x, y, 6, 12, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(x - 4, y - 5, 3.5, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.fillStyle = "#e58a8a";
  g.beginPath();
  g.moveTo(cx - 8, 140);
  g.lineTo(cx + 8, 140);
  g.lineTo(cx, 150);
  g.fill();
  g.strokeStyle = "#5a2a18";
  g.lineWidth = 3;
  if (meow) {
    g.fillStyle = "#5a1d1d";
    g.beginPath();
    g.ellipse(cx, 166, 14, 15, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#e07a7a";
    g.beginPath();
    g.ellipse(cx, 174, 8, 5, 0, 0, Math.PI * 2);
    g.fill();
  } else {
    g.beginPath();
    g.moveTo(cx, 150);
    g.lineTo(cx, 156);
    g.quadraticCurveTo(cx - 6, 163, cx - 12, 158);
    g.moveTo(cx, 156);
    g.quadraticCurveTo(cx + 6, 163, cx + 12, 158);
    g.stroke();
  }
  // kumis
  g.strokeStyle = "rgba(255,255,255,0.85)";
  g.lineWidth = 1.5;
  for (const s of [-1, 1]) {
    for (const k of [-6, 0, 6]) {
      g.beginPath();
      g.moveTo(cx + s * 20, 152 + k * 0.5);
      g.lineTo(cx + s * 70, 146 + k * 2);
      g.stroke();
    }
  }
  return c;
};

/** Kerupuk: kuning pucat bergelembung, tepi kecoklatan. */
export const paintKerupuk = () => {
  const c = mk(256, 256);
  const g = c.getContext("2d")!;
  g.fillStyle = "#f2e2b4";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) {
    const x = R("kx", i) * 256;
    const y = R("ky", i) * 256;
    const r = 3 + R("kr", i) * 11;
    blob(g, x, y, r, r, "#fffaf0", 0.7);
    g.strokeStyle = "rgba(170,120,60,0.35)";
    g.lineWidth = 1;
    g.beginPath();
    g.arc(x + 1, y + 1, r * 0.8, 0.3, 2.2);
    g.stroke();
  }
  const gr = g.createRadialGradient(128, 128, 60, 128, 128, 128);
  gr.addColorStop(0, "rgba(200,140,60,0)");
  gr.addColorStop(1, "rgba(200,140,60,0.5)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  return c;
};

/** Iklan sablon cat semprot di tembok (huruf hitam, cat meleleh). Latar transparan. */
export const paintStencil = (lines: string[]) => {
  const c = mk(512, 256);
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 512, 256);
  g.fillStyle = "#1c1a18";
  g.textAlign = "center";
  g.textBaseline = "top";
  g.font = `700 104px ${SIGN}`;
  g.fillText(lines[0], 256, 18);
  g.font = `700 58px ${SIGN}`;
  if (lines[1]) g.fillText(lines[1], 256, 140);
  // lelehan cat
  for (let i = 0; i < 14; i++) {
    const x = 60 + R("drip", i) * 390;
    g.fillRect(x, 120 + R("dy", i) * 10, 3, 10 + R("dl", i) * 26);
  }
  g.globalCompositeOperation = "destination-out";
  speckle(g, 512, 256, 1400, ["#000"], [1, 3], [0.3, 0.8], "stencilwear");
  g.globalCompositeOperation = "source-over";
  return c;
};

// ---------------------------------------------------------------- tambahan pass polish
/** Kain polos per pola (ujung lengan baju, lipatan celana, kerah, bola sendi bercelana). */
export const paintFabricSwatch = (fab: Fabric, seed: string) => {
  const c = mk(256, 256);
  const g = c.getContext("2d")!;
  fillFabric(g, 0, 0, 256, 256, fab, seed, 0.6);
  folds(g, 0, 0, 256, 256, 4, seed + "sw", 0.8);
  return c;
};

/** Badan telanjang (di bawah singlet): kulit dengan dada, belahan dada, punggung dicat. u 0.5 = depan. */
export const paintSkinTorso = (skin: SkinTone, seed: string) => {
  const c = mk(512, 512);
  const g = c.getContext("2d")!;
  g.fillStyle = skin.base;
  g.fillRect(0, 0, 512, 512);
  for (const s of [-1, 1]) {
    blob(g, 256 + s * 52, 150, 58, 40, skin.light, 0.35);
    blob(g, 256 + s * 52, 190, 60, 16, skin.shade, 0.35);
    blob(g, 256 + s * 128, 160, 50, 120, skin.shade, 0.25);
    blob(g, s < 0 ? 40 : 472, 200, 60, 140, skin.light, 0.18);
  }
  blob(g, 256, 150, 10, 60, skin.shade, 0.35);
  blob(g, 0, 200, 14, 200, skin.shade, 0.25);
  blob(g, 512, 200, 14, 200, skin.shade, 0.25);
  speckle(g, 512, 512, 900, [skin.shade, skin.light], [1, 2], [0.03, 0.07], seed + "st");
  return c;
};

/**
 * Singlet: kain + sablon, lubang lengan, leher U, dan punggung racerback dipotong lewat alpha (alphaTest),
 * jadi tepinya rapi dari segala arah. Dipasang sebagai lathe sedikit lebih besar dari badan.
 * Kanvas: x = u (0 = punggung, 0.5 = depan), y = 1 - v (atas = leher).
 */
export const paintSinglet = (shirt: ShirtSpec, seed: string) => {
  const W = 512;
  const H = 512;
  const c = mk(W, H);
  const g = c.getContext("2d")!;
  fillFabric(g, 0, 0, W, H, shirt.fabric, seed, 0.8);
  folds(g, 0, 300, W, 212, 16, seed + "lo", 1.1);
  folds(g, 0, 120, W, 160, 6, seed + "hi", 0.6);
  if (shirt.print) {
    g.save();
    g.translate(256, 215);
    g.fillStyle = shirt.printColor ?? "#f3ecd8";
    g.globalAlpha = 0.9;
    g.font = `700 50px ${SIGN}`;
    g.textAlign = "center";
    g.fillText(shirt.print, 0, 0);
    g.fillRect(-42, 18, 84, 8);
    g.fillRect(-56, 8, 14, 28);
    g.fillRect(42, 8, 14, 28);
    g.restore();
  }
  edgeShade(g, W, H, 0.0, 0.25);
  const dist = (u: number, a: number) => {
    const d = Math.abs(u - a);
    return Math.min(d, 1 - d);
  };
  // kain dipertahankan bila v < L(u)
  const L = (u: number) => {
    const arm = (cu: number, frontSide: number) => {
      const w = Math.sign(u - cu) === frontSide ? 0.115 : 0.15; // lebih lebar ke arah punggung
      return 0.6 + 0.5 * (dist(u, cu) / w) ** 2;
    };
    const front = 0.79 + 0.42 * (dist(u, 0.5) / 0.09) ** 2;
    const back = 0.86 + 0.5 * (dist(u, 0) / 0.06) ** 2;
    return Math.min(arm(0.25, 1), arm(0.75, -1), front, back);
  };
  const img = g.getImageData(0, 0, W, H);
  for (let x = 0; x < W; x++) {
    const lim = L(x / W);
    for (let y = 0; y < H; y++) {
      const v = 1 - y / H;
      const k = (y * W + x) * 4;
      if (v > lim) img.data[k + 3] = 0;
      else if (v > lim - 0.018) {
        img.data[k] *= 0.62;
        img.data[k + 1] *= 0.62;
        img.data[k + 2] *= 0.62;
      }
    }
  }
  g.putImageData(img, 0, 0);
  return c;
};

/** Bulu badan kucing untuk lathe: u 0.5 = perut (krem), belang melingkar sepanjang badan. */
export const paintCatBody = (seed: string) => {
  const c = mk(256, 256);
  const g = c.getContext("2d")!;
  g.fillStyle = "#e39a4a";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9; i++) {
    const y = 20 + i * 26 + R(seed + "by", i) * 6;
    g.fillStyle = "#b25f25";
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 4);
    for (let x = 256; x >= 0; x -= 16) g.lineTo(x, y + 9 + Math.sin(x * 0.05 + i) * 3);
    g.fill();
  }
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0.25, "rgba(250,232,205,0)");
  gr.addColorStop(0.42, "rgba(250,232,205,1)");
  gr.addColorStop(0.58, "rgba(250,232,205,1)");
  gr.addColorStop(0.75, "rgba(250,232,205,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  blob(g, 0, 128, 30, 140, "#9a4f1c", 0.35);
  blob(g, 256, 128, 30, 140, "#9a4f1c", 0.35);
  speckle(g, 256, 256, 1500, ["#f6c88a", "#9c5220", "#fff0d6"], [1, 3], [0.2, 0.45], seed + "f");
  return c;
};

/** Bayangan kontak / AO: lingkaran gelap lembut, transparan di tepi. */
export const paintBlob = () => {
  const c = mk(128, 128);
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(0,0,0,0.75)");
  gr.addColorStop(0.45, "rgba(0,0,0,0.4)");
  gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return c;
};

/** Pita AO di kaki dinding: gelap di sisi dinding (atas kanvas), memudar. */
export const paintAOStrip = () => {
  const c = mk(16, 128);
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, "rgba(0,0,0,0.6)");
  gr.addColorStop(0.35, "rgba(0,0,0,0.25)");
  gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 16, 128);
  return c;
};

/** Muka unit AC luar: pelat abu, kipas berjeruji, kisi, noda karat. */
export const paintACUnit = () => {
  const c = mk(256, 192);
  const g = c.getContext("2d")!;
  g.fillStyle = "#d9dad5";
  g.fillRect(0, 0, 256, 192);
  g.fillStyle = "#2c2f30";
  g.beginPath();
  g.arc(100, 96, 70, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#a8aba7";
  g.lineWidth = 3;
  for (let r = 14; r < 70; r += 12) {
    g.beginPath();
    g.arc(100, 96, r, 0, Math.PI * 2);
    g.stroke();
  }
  for (let a = 0; a < 8; a++) {
    g.beginPath();
    g.moveTo(100, 96);
    g.lineTo(100 + Math.cos(a * 0.785) * 70, 96 + Math.sin(a * 0.785) * 70);
    g.stroke();
  }
  g.fillStyle = "#b9bbb6";
  for (let y = 20; y < 180; y += 10) g.fillRect(190, y, 50, 4);
  for (let i = 0; i < 8; i++) blob(g, R("acx", i) * 256, 150 + R("acy", i) * 40, 20, 30, "#8a5a2a", 0.3);
  return c;
};

/** Poster tempel pudar dan sobek (teks fiktif). */
export const paintPoster = (title: string, sub: string, bg: string, ink: string) => {
  const c = mk(256, 360);
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 360);
  g.fillStyle = ink;
  g.font = `700 56px ${SIGN}`;
  g.textAlign = "center";
  g.fillText(title, 128, 90);
  g.font = `700 30px ${SIGN}`;
  g.fillText(sub, 128, 140);
  g.fillRect(40, 170, 176, 110);
  g.fillStyle = bg;
  g.font = `700 28px ${SIGN}`;
  g.fillText("HUB. RT 05", 128, 235);
  speckle(g, 256, 360, 1500, ["#ffffff", "#9a8f7a"], [1, 4], [0.15, 0.4], "poster" + title);
  g.globalCompositeOperation = "destination-out";
  g.beginPath();
  g.moveTo(256, 300);
  g.lineTo(200, 360);
  g.lineTo(256, 360);
  g.fill();
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(40, 0);
  g.lineTo(0, 30);
  g.fill();
  g.globalCompositeOperation = "source-over";
  return c;
};
