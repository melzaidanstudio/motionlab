/**
 * Tekstur prosedural (canvas 2D), dibuat sekali lalu disimpan di cache. Tanpa gambar dari internet.
 * Semua acak memakai random(seed) Remotion supaya tiap render sama persis.
 *
 * - strataTex: muka potongan tanah (humus berakar, lempung, pasir-kerikil, batuan dasar, lapisan
 *   lumpur di dasar sungai) mengikuti profil permukaan tanah.
 * - soilTex, backfillTex: dinding lubang galian dan tanah urug.
 * - concreteTex, brickTex, plankTex, floorTex, bambooTex, zincTex, grassTex: bahan bangunan & permukaan.
 */
import { random } from "remotion";
import * as THREE from "three";
import { PAL } from "./palette";

const cache = new Map<string, THREE.Texture>();

const make = (
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat = true,
) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  }
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  cache.set(key, t);
  return t;
};

export const shade = (hex: string, k: number): string => {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, k);
  return `#${c.getHexString()}`;
};

const rnd = (s: string) => random(s);

/** Bintik halus di seluruh kanvas (butir tanah / semen). */
const speckle = (g: CanvasRenderingContext2D, w: number, h: number, seed: string, n: number, dark = 0.18, light = 0.1, size = 2.2) => {
  for (let i = 0; i < n; i++) {
    const x = rnd(`${seed}x${i}`) * w;
    const y = rnd(`${seed}y${i}`) * h;
    const d = rnd(`${seed}d${i}`) < 0.6;
    g.fillStyle = d ? `rgba(0,0,0,${dark * rnd(`${seed}a${i}`)})` : `rgba(255,240,220,${light * rnd(`${seed}a${i}`)})`;
    const r = 0.6 + rnd(`${seed}r${i}`) * size;
    g.fillRect(x, y, r, r);
  }
};

/** Garis batas lapisan yang bergelombang alami (jumlah sinus dengan fase acak). */
export const wave = (seed: string, x: number, amp: number) =>
  amp *
  (Math.sin(x * 1.3 + rnd(`${seed}p1`) * 6.28) * 0.5 +
    Math.sin(x * 3.1 + rnd(`${seed}p2`) * 6.28) * 0.3 +
    Math.sin(x * 7.7 + rnd(`${seed}p3`) * 6.28) * 0.2);

export type Profile = [number, number][];

/** Tinggi permukaan tanah di x (interpolasi linear profil). */
export const terrainAt = (p: Profile, x: number) => {
  if (x <= p[0][0]) return p[0][1];
  for (let i = 0; i < p.length - 1; i++) {
    const [x0, y0] = p[i];
    const [x1, y1] = p[i + 1];
    if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / Math.max(1e-6, x1 - x0);
  }
  return p[p.length - 1][1];
};

/**
 * Muka potongan tanah. Kanvas menutupi persegi [x0, x0+w] x [-h, 0] (meter).
 * `profile` = permukaan tanah (titik x,y). Tanah di bawah y < terrain - 0.02 diberi lapisan.
 */
export const strataTex = (seed: string, x0: number, w: number, h: number, profile: Profile) =>
  make(`strata-${seed}-${x0}-${w}-${h}`, Math.min(4096, Math.round(w * 240)), Math.round((Math.min(4096, Math.round(w * 240)) * h) / w), (g, cw, ch) => {
    const X = (x: number) => ((x - x0) / w) * cw;
    const Y = (y: number) => (-y / h) * ch;
    const ppm = cw / w; // piksel per meter
    const cols = 512;
    const band = (top: (x: number) => number, bot: (x: number) => number, color: string) => {
      g.fillStyle = color;
      g.beginPath();
      for (let i = 0; i <= cols; i++) {
        const x = x0 + (w * i) / cols;
        const px = X(x);
        if (i === 0) g.moveTo(px, Y(top(x)));
        else g.lineTo(px, Y(top(x)));
      }
      for (let i = cols; i >= 0; i--) {
        const x = x0 + (w * i) / cols;
        g.lineTo(X(x), Y(bot(x)));
      }
      g.closePath();
      g.fill();
    };
    const surf = (x: number) => terrainAt(profile, x);
    const minSurf = Math.min(...profile.map((p) => p[1]));
    const channel = (x: number) => surf(x) < -0.25; // dasar/tebing sungai
    const topsoilBot = (x: number) => (channel(x) ? surf(x) - 0.16 : surf(x) - 0.42 + wave(`${seed}ts`, x, 0.06));
    const clayBot = (x: number) => Math.min(-1.75 + wave(`${seed}cl`, x, 0.12), minSurf - 0.3);
    const sandBot = (x: number) => -2.55 + wave(`${seed}sd`, x, 0.16);

    // dasar: batu
    g.fillStyle = PAL.rock;
    g.fillRect(0, 0, cw, ch);
    // pasir-kerikil
    band((x) => clayBot(x), sandBot, PAL.sand);
    // lempung
    band((x) => topsoilBot(x), clayBot, PAL.clay);
    // humus / lumpur dasar sungai
    band(
      (x) => surf(x),
      topsoilBot,
      PAL.topsoil,
    );
    // lumpur abu di dasar sungai (ditimpa di atas humus)
    band(
      (x) => (channel(x) ? surf(x) : surf(x) - 0.001),
      (x) => (channel(x) ? surf(x) - 0.16 : surf(x) - 0.001),
      "#5A5650",
    );

    // gradasi tiap lapisan: atas sedikit terang, bawah gelap
    const grad = g.createLinearGradient(0, 0, 0, ch);
    grad.addColorStop(0, "rgba(255,230,200,0.05)");
    grad.addColorStop(1, "rgba(0,0,0,0.22)");
    g.fillStyle = grad;
    g.fillRect(0, 0, cw, ch);

    // guratan lempung (laminasi tipis)
    for (let i = 0; i < 140; i++) {
      const x = x0 + rnd(`${seed}lx${i}`) * w;
      const y = topsoilBot(x) - 0.08 - rnd(`${seed}ly${i}`) * (topsoilBot(x) - clayBot(x) - 0.12);
      const len = (0.3 + rnd(`${seed}ll${i}`) * 1.2) * ppm;
      g.strokeStyle = rnd(`${seed}lc${i}`) < 0.5 ? "rgba(70,30,15,0.18)" : "rgba(230,170,120,0.16)";
      g.lineWidth = 1.5 + rnd(`${seed}lw${i}`) * 2;
      g.beginPath();
      g.moveTo(X(x), Y(y));
      g.quadraticCurveTo(X(x) + len / 2, Y(y) + (rnd(`${seed}lq${i}`) - 0.5) * 8, X(x) + len, Y(y) + (rnd(`${seed}le${i}`) - 0.5) * 6);
      g.stroke();
    }
    // bongkah lempung kecil
    for (let i = 0; i < 70; i++) {
      const x = x0 + rnd(`${seed}bx${i}`) * w;
      const y = clayBot(x) + 0.08 + rnd(`${seed}by${i}`) * Math.max(0.05, topsoilBot(x) - clayBot(x) - 0.16);
      const r = (0.015 + rnd(`${seed}br${i}`) * 0.035) * ppm;
      g.fillStyle = shade(PAL.clay, (rnd(`${seed}bc${i}`) - 0.5) * 0.18);
      g.beginPath();
      g.ellipse(X(x), Y(y), r * 1.4, r, rnd(`${seed}bo${i}`) * 3, 0, Math.PI * 2);
      g.fill();
    }
    // kerikil membulat dengan kilap
    for (let i = 0; i < 900; i++) {
      const x = x0 + rnd(`${seed}gx${i}`) * w;
      const top = clayBot(x);
      const bot = sandBot(x);
      const y = bot + rnd(`${seed}gy${i}`) * (top - bot);
      const r = (0.012 + Math.pow(rnd(`${seed}gr${i}`), 2) * 0.06) * ppm;
      const base = rnd(`${seed}gk${i}`);
      g.fillStyle = base < 0.33 ? "#8D857A" : base < 0.66 ? "#A39A8C" : "#6F6A64";
      g.beginPath();
      g.ellipse(X(x), Y(y), r * (1 + rnd(`${seed}ge${i}`) * 0.6), r, rnd(`${seed}go${i}`) * 3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(255,250,235,0.35)";
      g.beginPath();
      g.ellipse(X(x) - r * 0.3, Y(y) - r * 0.35, r * 0.35, r * 0.22, -0.4, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "rgba(40,30,20,0.35)";
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(X(x), Y(y), r * (1 + rnd(`${seed}ge${i}`) * 0.6), r, rnd(`${seed}go${i}`) * 3, 0, Math.PI * 2);
      g.stroke();
    }
    // batuan dasar: bongkah bersudut dengan retakan
    for (let i = 0; i < 46; i++) {
      const cx = x0 + rnd(`${seed}rx${i}`) * w;
      const cy = sandBot(cx) - 0.25 - rnd(`${seed}ry${i}`) * (h + sandBot(cx) - 0.2);
      const rr = (0.18 + rnd(`${seed}rr${i}`) * 0.3) * ppm;
      const n = 6 + Math.floor(rnd(`${seed}rn${i}`) * 3);
      g.fillStyle = shade(PAL.rock, (rnd(`${seed}rc${i}`) - 0.5) * 0.14);
      g.strokeStyle = "rgba(25,25,30,0.55)";
      g.lineWidth = 3;
      g.beginPath();
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const rk = rr * (0.7 + rnd(`${seed}rk${i}-${k}`) * 0.5);
        const px = X(cx) + Math.cos(a) * rk * 1.3;
        const py = Y(cy) + Math.sin(a) * rk * 0.8;
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = "rgba(255,255,255,0.06)";
      g.fillRect(X(cx) - rr * 0.6, Y(cy) - rr * 0.5, rr * 0.8, rr * 0.25);
    }
    // akar di humus (bercabang ke bawah), hanya di darat
    for (let i = 0; i < 70; i++) {
      const x = x0 + rnd(`${seed}ax${i}`) * w;
      if (channel(x)) continue;
      let px = X(x);
      let py = Y(surf(x)) + 2;
      const depth = (0.25 + rnd(`${seed}ad${i}`) * 0.55) * ppm;
      g.strokeStyle = `rgba(214,178,132,${0.45 + rnd(`${seed}aa${i}`) * 0.35})`;
      g.lineWidth = 1.2 + rnd(`${seed}aw${i}`) * 2.4;
      g.beginPath();
      g.moveTo(px, py);
      const steps = 7;
      for (let k = 0; k < steps; k++) {
        px += (rnd(`${seed}as${i}-${k}`) - 0.5) * 18;
        py += depth / steps;
        g.lineTo(px, py);
        if (rnd(`${seed}ab${i}-${k}`) < 0.35) {
          g.moveTo(px, py);
          g.lineTo(px + (rnd(`${seed}ac${i}-${k}`) - 0.5) * 40, py + 14 + rnd(`${seed}ae${i}-${k}`) * 16);
          g.moveTo(px, py);
        }
      }
      g.stroke();
    }
    // garis batas lapisan sedikit gelap supaya terbaca di layar HP
    const edge = (fn: (x: number) => number, a: number) => {
      g.strokeStyle = `rgba(20,10,5,${a})`;
      g.lineWidth = 4;
      g.beginPath();
      for (let i = 0; i <= cols; i++) {
        const x = x0 + (w * i) / cols;
        if (i === 0) g.moveTo(X(x), Y(fn(x)));
        else g.lineTo(X(x), Y(fn(x)));
      }
      g.stroke();
    };
    edge(topsoilBot, 0.25);
    edge(clayBot, 0.28);
    edge(sandBot, 0.32);
    speckle(g, cw, ch, `${seed}sp`, 26000, 0.3, 0.14, 2.6);
    // rumput tipis di tepi atas darat
    for (let i = 0; i < 600; i++) {
      const x = x0 + rnd(`${seed}hx${i}`) * w;
      if (channel(x)) continue;
      const py = Y(surf(x));
      g.strokeStyle = rnd(`${seed}hc${i}`) < 0.5 ? PAL.grass : PAL.grassDry;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(X(x), py + 6);
      g.lineTo(X(x) + (rnd(`${seed}hl${i}`) - 0.5) * 6, py);
      g.stroke();
    }
  }, false);

/** Dinding lubang galian: lempung dan humus bercampur, berbutir. 1 tekstur = 1 m. */
export const soilTex = () =>
  make("soil", 512, 512, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, PAL.topsoil2);
    grad.addColorStop(0.35, PAL.clay);
    grad.addColorStop(1, shade(PAL.clay, -0.08));
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      g.strokeStyle = "rgba(40,20,10,0.25)";
      g.lineWidth = 1 + rnd(`sw${i}`) * 2;
      const x = rnd(`sx${i}`) * w;
      const y = rnd(`sy${i}`) * h;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rnd(`sl${i}`) - 0.5) * 20, y + 20 + rnd(`sm${i}`) * 30);
      g.stroke();
    }
    speckle(g, w, h, "soil", 9000, 0.35, 0.15, 3);
  });

/** Tanah urug (gembur, gumpalan). 1 tekstur = 1 m. */
export const backfillTex = () =>
  make("backfill", 512, 512, (g, w, h) => {
    g.fillStyle = PAL.backfill;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = rnd(`fx${i}`) * w;
      const y = rnd(`fy${i}`) * h;
      const r = 4 + rnd(`fr${i}`) * 14;
      g.fillStyle = shade(PAL.backfill, (rnd(`fc${i}`) - 0.5) * 0.2);
      g.beginPath();
      g.ellipse(x, y, r * 1.3, r, rnd(`fo${i}`) * 3, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "rgba(20,10,5,0.3)";
      g.stroke();
    }
    speckle(g, w, h, "fill", 6000, 0.3, 0.12, 2);
  });

/** Beton cor: abu hangat, agregat, bekas bekisting. 1 tekstur = 1 m. */
export const concreteTex = () =>
  make("concrete", 512, 512, (g, w, h) => {
    g.fillStyle = PAL.concrete;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(${rnd(`cq${i}`) < 0.5 ? "60,55,50" : "255,250,240"},${0.04 + rnd(`ca${i}`) * 0.05})`;
      g.beginPath();
      g.ellipse(rnd(`cx${i}`) * w, rnd(`cy${i}`) * h, 30 + rnd(`cr${i}`) * 90, 20 + rnd(`cs${i}`) * 60, 0, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 700; i++) {
      const r = 1 + rnd(`ag${i}`) * 4;
      g.fillStyle = rnd(`ak${i}`) < 0.5 ? "#7D776E" : "#9C958A";
      g.beginPath();
      g.arc(rnd(`ax${i}`) * w, rnd(`ay${i}`) * h, r, 0, Math.PI * 2);
      g.fill();
    }
    speckle(g, w, h, "conc", 9000, 0.22, 0.2, 1.8);
    g.fillStyle = "rgba(0,0,0,0.08)";
    for (let k = 1; k < 4; k++) g.fillRect(0, (k * h) / 4, w, 2);
  });

/** Bata merah pasangan setengah bata. 1 tekstur = 1 m x 1 m (bata 0.23 x 0.07). */
export const brickTex = () =>
  make("brick", 512, 512, (g, w, h) => {
    g.fillStyle = PAL.mortar;
    g.fillRect(0, 0, w, h);
    const rows = 14;
    const bh = h / rows;
    const bw = w / 4.3;
    for (let r = 0; r < rows; r++) {
      const off = r % 2 ? -bw / 2 : 0;
      for (let c = -1; c < 6; c++) {
        const x = off + c * bw;
        g.fillStyle = shade(PAL.brick, (rnd(`kb${r}-${c}`) - 0.5) * 0.16);
        g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6);
        g.fillStyle = "rgba(255,200,170,0.1)";
        g.fillRect(x + 3, r * bh + 3, bw - 6, 3);
      }
    }
    speckle(g, w, h, "brick", 5000, 0.25, 0.1, 2);
  });

/** Papan kayu dinding horizontal, tumpang (lap siding). 1 tekstur = 1 m x 1 m, papan 0.2 m. */
export const plankTex = (tone = PAL.wood, key = "plank") =>
  make(key, 512, 512, (g, w, h) => {
    const rows = 5;
    const ph = h / rows;
    for (let r = 0; r < rows; r++) {
      const base = shade(tone, (rnd(`${key}pc${r}`) - 0.5) * 0.12);
      g.fillStyle = base;
      g.fillRect(0, r * ph, w, ph);
      for (let k = 0; k < 18; k++) {
        const y = r * ph + rnd(`${key}py${r}-${k}`) * ph;
        g.strokeStyle = `rgba(70,40,15,${0.08 + rnd(`${key}pa${r}-${k}`) * 0.12})`;
        g.lineWidth = 1 + rnd(`${key}pw${r}-${k}`) * 2;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y + 4, w * 0.6, y - 4, w, y);
        g.stroke();
      }
      // mata kayu
      if (rnd(`${key}pk${r}`) < 0.6) {
        const x = rnd(`${key}px${r}`) * w;
        const y = r * ph + ph * 0.5;
        g.strokeStyle = "rgba(60,30,10,0.4)";
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(x, y, 10, 5, 0, 0, Math.PI * 2);
        g.stroke();
      }
      // bayangan tumpang di bawah tiap papan
      const gr = g.createLinearGradient(0, r * ph + ph - 12, 0, r * ph + ph);
      gr.addColorStop(0, "rgba(0,0,0,0)");
      gr.addColorStop(1, "rgba(30,15,5,0.55)");
      g.fillStyle = gr;
      g.fillRect(0, r * ph + ph - 12, w, 12);
      g.fillStyle = "rgba(255,230,190,0.18)";
      g.fillRect(0, r * ph, w, 3);
    }
    speckle(g, w, h, key, 2500, 0.15, 0.08, 1.5);
  });

/** Lantai papan (papan memanjang ke arah u). 1 tekstur = 1 m, papan 0.15 m. */
export const floorTex = () =>
  make("floor", 512, 512, (g, w, h) => {
    const rows = 7;
    const ph = h / rows;
    for (let r = 0; r < rows; r++) {
      g.fillStyle = shade(PAL.woodLight, (rnd(`fl${r}`) - 0.5) * 0.12);
      g.fillRect(0, r * ph, w, ph);
      for (let k = 0; k < 12; k++) {
        const y = r * ph + rnd(`fy${r}-${k}`) * ph;
        g.strokeStyle = `rgba(90,50,20,${0.06 + rnd(`fa${r}-${k}`) * 0.1})`;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y + 3, w * 0.7, y - 3, w, y);
        g.stroke();
      }
      g.fillStyle = "rgba(40,20,5,0.45)";
      g.fillRect(0, r * ph + ph - 3, w, 3);
      // paku
      g.fillStyle = "rgba(40,40,40,0.6)";
      g.fillRect(w * 0.1, r * ph + ph * 0.3, 4, 4);
      g.fillRect(w * 0.6, r * ph + ph * 0.6, 4, 4);
    }
  });

/** Anyaman bambu (gedek): bilah diagonal saling silang. 1 tekstur = 1 m. */
export const bambooTex = () =>
  make("gedek", 512, 512, (g, w, h) => {
    g.fillStyle = PAL.bambooDark;
    g.fillRect(0, 0, w, h);
    const n = 16;
    const s = w / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const over = (i + j) % 2 === 0;
        const c = shade(PAL.bamboo, (rnd(`bb${i}-${j}`) - 0.5) * 0.1 + (over ? 0.03 : -0.04));
        g.fillStyle = c;
        if (over) g.fillRect(i * s + 1, j * s + 3, s - 2, s - 6);
        else g.fillRect(i * s + 3, j * s + 1, s - 6, s - 2);
        g.fillStyle = "rgba(255,240,200,0.18)";
        if (over) g.fillRect(i * s + 1, j * s + 3, s - 2, 3);
        else g.fillRect(i * s + 3, j * s + 1, 3, s - 2);
      }
    speckle(g, w, h, "gedek", 2000, 0.15, 0.08, 1.5);
  });

/** Seng gelombang: garis terang-gelap mengikuti gelombang + bercak karat. 1 tekstur = 1 m. */
export const zincTex = () =>
  make("zinc", 512, 512, (g, w, h) => {
    const n = 13;
    for (let i = 0; i < w; i++) {
      const t = Math.sin((i / w) * n * Math.PI * 2);
      const v = Math.round(160 + t * 38);
      g.fillStyle = `rgb(${v},${v + 6},${v + 10})`;
      g.fillRect(i, 0, 1, h);
    }
    for (let i = 0; i < 26; i++) {
      const x = rnd(`zx${i}`) * w;
      const y = rnd(`zy${i}`) * h;
      const r = 10 + rnd(`zr${i}`) * 40;
      const gr = g.createRadialGradient(x, y, 1, x, y, r);
      gr.addColorStop(0, "rgba(150,80,40,0.55)");
      gr.addColorStop(1, "rgba(150,80,40,0)");
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = "rgba(120,70,40,0.25)";
      g.lineWidth = 2;
      const x = rnd(`zl${i}`) * w;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + (rnd(`zm${i}`) - 0.5) * 6, h * (0.2 + rnd(`zn${i}`) * 0.5));
      g.stroke();
    }
  });

/** Rumput dengan petak tanah becek. 1 tekstur = 2 m. */
export const grassTex = () =>
  make("grass", 512, 512, (g, w, h) => {
    g.fillStyle = PAL.grass;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      const x = rnd(`gx${i}`) * w;
      const y = rnd(`gy${i}`) * h;
      const r = 30 + rnd(`gr${i}`) * 70;
      const gr = g.createRadialGradient(x, y, 1, x, y, r);
      gr.addColorStop(0, rnd(`gk${i}`) < 0.4 ? "rgba(110,80,50,0.55)" : "rgba(150,170,80,0.35)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 5000; i++) {
      const x = rnd(`bx${i}`) * w;
      const y = rnd(`by${i}`) * h;
      g.strokeStyle = rnd(`bc${i}`) < 0.5 ? "rgba(60,90,30,0.7)" : "rgba(170,190,90,0.6)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rnd(`bd${i}`) - 0.5) * 6, y - 5 - rnd(`be${i}`) * 6);
      g.stroke();
    }
  });

/** Tanah becek terbuka (lokasi kerja). 1 tekstur = 2 m. */
export const dirtTex = () =>
  make("dirt", 512, 512, (g, w, h) => {
    g.fillStyle = "#7A5638";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      const x = rnd(`dx${i}`) * w;
      const y = rnd(`dy${i}`) * h;
      const r = 10 + rnd(`dr${i}`) * 40;
      g.fillStyle = `rgba(${rnd(`dk${i}`) < 0.5 ? "50,30,15" : "160,120,80"},0.25)`;
      g.beginPath();
      g.ellipse(x, y, r * 1.5, r, rnd(`do${i}`) * 3, 0, Math.PI * 2);
      g.fill();
    }
    speckle(g, w, h, "dirt", 8000, 0.3, 0.15, 2.5);
  });

/** Kain kotak-kotak (sarung, baju anak). */
export const checkTex = (a: string, b: string, key: string) =>
  make(key, 128, 128, (g, w, h) => {
    g.fillStyle = a;
    g.fillRect(0, 0, w, h);
    g.fillStyle = b;
    for (let i = 0; i < 4; i++) {
      g.globalAlpha = 0.55;
      g.fillRect(i * 32, 0, 12, h);
      g.fillRect(0, i * 32, w, 12);
    }
    g.globalAlpha = 1;
  });

/** Kayu balok/tiang: serat memanjang vertikal (v), tanpa sambungan papan. 1 tekstur = 0.5 x 2 m. */
export const postTex = () =>
  make("tiangkayu", 256, 512, (g, w, h) => {
    g.fillStyle = PAL.wood;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = rnd(`tx${i}`) * w;
      g.strokeStyle = `rgba(${rnd(`tk${i}`) < 0.5 ? "70,40,15" : "230,190,140"},${0.1 + rnd(`ta${i}`) * 0.15})`;
      g.lineWidth = 1 + rnd(`tw${i}`) * 3;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.6, x + (rnd(`te${i}`) - 0.5) * 8, h);
      g.stroke();
    }
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = "rgba(60,30,10,0.45)";
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(rnd(`to${i}`) * w, rnd(`tp${i}`) * h, 6, 14, 0, 0, Math.PI * 2);
      g.stroke();
    }
    speckle(g, w, h, "tiang", 1500, 0.15, 0.08, 1.5);
  });
