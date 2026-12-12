import type { Painter } from "./set";

/**
 * Painted surfaces for exteriors. All of them tile, and all are near white with the detail
 * in value only, so the part's own colour decides what the surface is: the same earth paints
 * a yellow road or a grey one. Everything comes from a fixed seed, so a render is exact.
 */

type Ctx = CanvasRenderingContext2D;

const seeded = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

/** Draws one mark at every place it shows on a tile, so the pattern has no seam. */
const wrapped = (w: number, h: number, x: number, y: number, r: number, draw: (x: number, y: number) => void) => {
  for (const dx of x < r ? [0, w] : x > w - r ? [0, -w] : [0]) {
    for (const dy of y < r ? [0, h] : y > h - r ? [0, -h] : [0]) draw(x + dx, y + dy);
  }
};

const blotches = (ctx: Ctx, w: number, h: number, r: () => number, count: number, size: readonly [number, number], tones: readonly string[], alpha: readonly [number, number]) => {
  for (let i = 0; i < count; i++) {
    const rad = w * (size[0] + r() * (size[1] - size[0]));
    const tone = tones[Math.floor(r() * tones.length)];
    const a = alpha[0] + r() * (alpha[1] - alpha[0]);
    wrapped(w, h, r() * w, r() * h, rad, (x, y) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(${tone},${a})`);
      g.addColorStop(0.6, `rgba(${tone},${a * 0.6})`);
      g.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    });
  }
};

/** Small hard marks, the grain you see up close. */
const grit = (ctx: Ctx, w: number, h: number, r: () => number, count: number, size: readonly [number, number], tones: readonly string[], alpha: readonly [number, number]) => {
  for (let i = 0; i < count; i++) {
    const rx = size[0] + r() * (size[1] - size[0]);
    const ry = rx * (0.55 + r() * 0.45);
    const turn = r() * Math.PI;
    const tone = tones[Math.floor(r() * tones.length)];
    ctx.fillStyle = `rgba(${tone},${alpha[0] + r() * (alpha[1] - alpha[0])})`;
    wrapped(w, h, r() * w, r() * h, rx, (x, y) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
      ctx.fill();
    });
  }
};

/** A thin wandering line, for cracks and joins. */
const crack = (ctx: Ctx, r: () => number, x0: number, y0: number, steps: number, stride: number, tone: string, width: number) => {
  let x = x0;
  let y = y0;
  let heading = r() * Math.PI * 2;
  ctx.strokeStyle = tone;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 0; i < steps; i++) {
    heading += (r() - 0.5) * 1.1;
    x += Math.cos(heading) * stride;
    y += Math.sin(heading) * stride;
    ctx.lineTo(x, y);
  }
  ctx.stroke();
};

/** Packed earth: soft patches of damp and dust, then grit in two sizes. */
export const paintGround: Painter = (ctx, w, h) => {
  const r = seeded(19);
  ctx.fillStyle = "#EAE6DF";
  ctx.fillRect(0, 0, w, h);
  blotches(ctx, w, h, r, 34, [0.1, 0.24], ["112,92,70", "255,250,238"], [0.08, 0.2]);
  blotches(ctx, w, h, r, 60, [0.03, 0.08], ["112,92,70", "255,250,238"], [0.08, 0.2]);
  grit(ctx, w, h, r, 2600, [0.5, 1.5], ["70,56,42", "255,250,240"], [0.1, 0.34]);
  grit(ctx, w, h, r, 360, [1.8, 4.2], ["88,70,52", "255,248,232"], [0.12, 0.34]);
  for (let i = 0; i < 16; i++) crack(ctx, r, r() * w, r() * h, 7 + Math.floor(r() * 9), 9 + r() * 10, "rgba(70,54,40,0.28)", 0.9 + r() * 1.1);
};

/** Old concrete or tarmac, by the part's colour: aggregate, darker damp patches and hairline cracks. Calm, because a caption sits on it. */
export const paintRoad: Painter = (ctx, w, h) => {
  const r = seeded(31);
  ctx.fillStyle = "#DEDDDE";
  ctx.fillRect(0, 0, w, h);
  blotches(ctx, w, h, r, 22, [0.1, 0.26], ["70,70,78", "255,255,255"], [0.06, 0.14]);
  grit(ctx, w, h, r, 4200, [0.5, 1.4], ["58,58,66", "255,255,255"], [0.1, 0.32]);
  grit(ctx, w, h, r, 380, [1.6, 3.4], ["72,72,80", "250,248,244"], [0.1, 0.26]);
  for (let i = 0; i < 7; i++) crack(ctx, r, r() * w, r() * h, 6 + Math.floor(r() * 8), 10 + r() * 12, "rgba(50,48,50,0.2)", 0.6 + r() * 0.7);
};

/** Clay tiles in staggered courses, each a shade of its own. Colour comes from the part. */
export const paintRoofTiles: Painter = (ctx, w, h) => {
  const r = seeded(57);
  const rows = 8;
  const cols = 8;
  const tw = w / cols;
  const th = h / rows;
  ctx.fillStyle = "#594A42";
  ctx.fillRect(0, 0, w, h);
  for (let row = 0; row < rows; row++) {
    for (let col = -1; col <= cols; col++) {
      const x = (col + (row % 2) * 0.5) * tw;
      const y = row * th;
      const v = 205 + Math.floor(r() * 50);
      const moss = r();
      const tone = moss > 0.84 ? `${v - 26},${v - 8},${v - 46}` : moss < 0.1 ? `${v - 32},${v - 34},${v - 36}` : `${v},${v},${v}`;
      const g = ctx.createLinearGradient(x, y, x, y + th);
      g.addColorStop(0, `rgb(${tone})`);
      g.addColorStop(0.75, `rgb(${tone})`);
      g.addColorStop(1, "rgba(120,100,92,1)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + 1.5, y);
      ctx.lineTo(x + tw - 1.5, y);
      ctx.lineTo(x + tw - 1.5, y + th * 0.82);
      ctx.quadraticCurveTo(x + tw / 2, y + th * 1.08, x + 1.5, y + th * 0.82);
      ctx.closePath();
      ctx.fill();
    }
  }
};

/** Soft heaped clouds in white, grey underneath, on a clear canvas. v runs up from the horizon, u repeats twice round the sky. */
export const paintClouds: Painter = (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  const r = seeded(83);
  const cloud = (cx: number, base: number, width: number, height: number) => {
    const puffs = 14 + Math.floor(r() * 10);
    for (let i = 0; i < puffs; i++) {
      const t = (i + 0.5) / puffs;
      const hump = Math.sin(t * Math.PI);
      const rad = height * (0.26 + 0.42 * hump) * (0.75 + r() * 0.5);
      const x = cx + (t - 0.5) * width + (r() - 0.5) * width * 0.06;
      const y = base - rad * 0.55 - hump * height * r() * 0.5;
      wrapped(w, h, x, 0, rad, (px) => {
        const g = ctx.createRadialGradient(px, y, rad * 0.2, px, y, rad);
        g.addColorStop(0, "rgba(255,255,255,0.96)");
        g.addColorStop(0.7, "rgba(255,255,255,0.8)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, y, rad, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  };
  const bands: readonly (readonly [number, number, number, number, number])[] = [
    // How many, base from the top as a share, width and height in canvas pixels, and the spread of width.
    [7, 0.88, 120, 26, 90],
    [5, 0.68, 190, 44, 120],
    [4, 0.44, 250, 54, 130],
  ];
  const layout: { x: number; base: number; wd: number; ht: number }[] = [];
  for (const [count, base, wd, ht, spread] of bands) {
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.2 + r() * 0.6) / count) * w;
      const wide = wd + (r() - 0.5) * spread;
      layout.push({ x, base: h * (base + (r() - 0.5) * 0.09), wd: wide, ht: ht * (0.75 + r() * 0.5) });
    }
  }
  for (const c of layout) cloud(c.x, c.base, c.wd, c.ht);
  // Bellies: only over what is already there, so the edges stay soft.
  ctx.globalCompositeOperation = "source-atop";
  for (const c of layout) {
    const g = ctx.createLinearGradient(0, c.base - c.ht * 0.7, 0, c.base + c.ht * 0.25);
    g.addColorStop(0, "rgba(120,120,120,0)");
    g.addColorStop(1, "rgba(120,120,120,0.85)");
    ctx.fillStyle = g;
    for (const offset of [0, w, -w]) ctx.fillRect(c.x - c.wd + offset, c.base - c.ht * 1.4, c.wd * 2, c.ht * 2.4);
  }
  ctx.globalCompositeOperation = "source-over";
};
