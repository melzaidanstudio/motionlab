import { random } from "remotion";
import * as THREE from "three";

/**
 * Painted surface detail: near-white pictures that multiply over a surface's
 * own colour, so the same wood works on a door, a shelf and a table leg. They
 * tile, and marks stay sparse. All marks come from seeded random, so every
 * render tab paints the identical picture.
 */

export type Surface = "plaster" | "wood" | "concrete" | "ceramic" | "roof" | "asphalt";

type Ctx = CanvasRenderingContext2D;

/** Draws fn at each wrap offset, so a mark crossing an edge carries on at the other side. */
const wrapped = (w: number, h: number, fn: (dx: number, dy: number) => void) => {
  for (const dx of [-w, 0, w]) {
    for (const dy of [-h, 0, h]) fn(dx, dy);
  }
};

const blob = (ctx: Ctx, x: number, y: number, r: number, color: string, alpha: number) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace("A", String(alpha)));
  g.addColorStop(1, color.replace("A", "0"));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
};

const plaster = (ctx: Ctx, w: number, h: number) => {
  ctx.fillStyle = "#F7F7F7";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) {
    const x = random(`pl-x${i}`) * w;
    const y = random(`pl-y${i}`) * h;
    const r = 60 + random(`pl-r${i}`) * 210;
    const dark = random(`pl-d${i}`) > 0.42;
    wrapped(w, h, (dx, dy) =>
      blob(ctx, x + dx, y + dy, r, dark ? "rgba(112,98,92,A)" : "rgba(255,255,255,A)", dark ? 0.15 : 0.32),
    );
  }
  // Roller marks: faint long strokes in the paint.
  ctx.lineCap = "round";
  for (let i = 0; i < 90; i++) {
    const x = random(`pl-sx${i}`) * w;
    const y = random(`pl-sy${i}`) * h;
    ctx.strokeStyle = `rgba(90,80,80,${0.012 + random(`pl-sa${i}`) * 0.02})`;
    ctx.lineWidth = 6 + random(`pl-sw${i}`) * 16;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (random(`pl-sd${i}`) - 0.5) * 40, y + 120 + random(`pl-sl${i}`) * 200);
    ctx.stroke();
  }
  // Damp streaks running down from above.
  for (let i = 0; i < 9; i++) {
    const x = random(`pl-dx${i}`) * w;
    const y = random(`pl-dy${i}`) * h * 0.5;
    const len = 180 + random(`pl-dl${i}`) * 340;
    const g = ctx.createLinearGradient(0, y, 0, y + len);
    g.addColorStop(0, "rgba(84,72,70,0.13)");
    g.addColorStop(1, "rgba(84,72,70,0)");
    ctx.strokeStyle = g;
    ctx.lineWidth = 7 + random(`pl-dw${i}`) * 18;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (random(`pl-dd${i}`) - 0.5) * 18, y + len);
    ctx.stroke();
  }
  // A couple of hairline cracks.
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    let x = random(`pl-cx${i}`) * w;
    let y = random(`pl-cy${i}`) * h;
    ctx.strokeStyle = "rgba(70,60,62,0.34)";
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 11; k++) {
      x += (random(`pl-c${i}x${k}`) - 0.5) * 46;
      y += 8 + random(`pl-c${i}y${k}`) * 26;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};

const wood = (ctx: Ctx, w: number, h: number) => {
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, w, h);
  const planks = 4;
  const ph = h / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * ph;
    const tone = 0.78 + random(`wd-t${p}`) * 0.22;
    const c = Math.round(255 * tone);
    ctx.fillStyle = `rgb(${c},${Math.round(c * 0.97)},${Math.round(c * 0.93)})`;
    ctx.fillRect(0, y0, w, ph);
    // Wide soft bands of colour along the board.
    for (let i = 0; i < 7; i++) {
      const y = y0 + random(`wd-b${p}${i}`) * ph;
      const bh = 12 + random(`wd-bh${p}${i}`) * 44;
      const g = ctx.createLinearGradient(0, y - bh, 0, y + bh);
      g.addColorStop(0, "rgba(80,48,30,0)");
      g.addColorStop(0.5, "rgba(80,48,30,0.13)");
      g.addColorStop(1, "rgba(80,48,30,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, y - bh, w, bh * 2);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y0, w, ph);
    ctx.clip();
    const knotX = random(`wd-kx${p}`) * w;
    const knotY = y0 + ph * (0.3 + random(`wd-ky${p}`) * 0.4);
    const hasKnot = random(`wd-k${p}`) > 0.25;
    // Grain lines, bending around the knot and closing on themselves at the wrap.
    const lines = 18;
    for (let i = 0; i < lines; i++) {
      const base = y0 + ((i + 0.5) / lines) * ph;
      const a = 3 + random(`wd-ga${p}${i}`) * 5;
      const k = 1 + Math.floor(random(`wd-gk${p}${i}`) * 3);
      const ph0 = random(`wd-gp${p}${i}`) * 6.28;
      ctx.strokeStyle = `rgba(70,40,24,${0.09 + random(`wd-go${p}${i}`) * 0.16})`;
      ctx.lineWidth = 1 + random(`wd-gw${p}${i}`) * 1.6;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 12) {
        let y = base + Math.sin((x / w) * Math.PI * 2 * k + ph0) * a;
        if (hasKnot) {
          const dx = (x - knotX) / 90;
          const push = Math.exp(-dx * dx) * 24;
          y += (y >= knotY ? 1 : -1) * push * Math.exp(-Math.abs(y - knotY) / 34);
        }
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    if (hasKnot) {
      for (let r = 4; r > 0; r--) {
        ctx.strokeStyle = `rgba(62,34,20,${0.14 + (4 - r) * 0.07})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(knotX, knotY, r * 6.5, r * 3.6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(58,32,20,0.45)";
      ctx.beginPath();
      ctx.ellipse(knotX, knotY, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Seam in the wood's own dark hue, not in ink.
    ctx.fillStyle = "rgba(92,50,28,0.62)";
    ctx.fillRect(0, y0, w, 2.5);
  }
};

const speckle = (ctx: Ctx, w: number, h: number, seed: string, n: number, alpha: number) => {
  for (let i = 0; i < n; i++) {
    const x = random(`${seed}-x${i}`) * w;
    const y = random(`${seed}-y${i}`) * h;
    const s = 1 + random(`${seed}-s${i}`) * 2.6;
    const v = random(`${seed}-v${i}`) > 0.5 ? 255 : 40;
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha})`;
    ctx.fillRect(x, y, s, s);
  }
};

const concrete = (ctx: Ctx, w: number, h: number) => {
  ctx.fillStyle = "#EDEDED";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    const x = random(`cn-x${i}`) * w;
    const y = random(`cn-y${i}`) * h;
    const r = 40 + random(`cn-r${i}`) * 130;
    const dark = random(`cn-d${i}`) > 0.5;
    wrapped(w, h, (dx, dy) =>
      blob(ctx, x + dx, y + dy, r, dark ? "rgba(70,70,80,A)" : "rgba(255,255,255,A)", dark ? 0.2 : 0.34),
    );
  }
  speckle(ctx, w, h, "cn", 1500, 0.09);
};

const asphalt = (ctx: Ctx, w: number, h: number) => {
  concrete(ctx, w, h);
  speckle(ctx, w, h, "as", 2400, 0.13);
  // Patched strip and a few cracks.
  ctx.fillStyle = "rgba(40,40,60,0.1)";
  ctx.fillRect(w * 0.12, 0, w * 0.18, h);
  ctx.strokeStyle = "rgba(20,20,40,0.32)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    let x = random(`as-cx${i}`) * w;
    let y = random(`as-cy${i}`) * h;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 8; k++) {
      x += (random(`as-c${i}x${k}`) - 0.3) * 54;
      y += (random(`as-c${i}y${k}`) - 0.5) * 42;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};

const ceramic = (ctx: Ctx, w: number, h: number) => {
  const n = 8;
  const s = w / n;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const v = 226 + Math.round(random(`ce-${r}-${c}`) * 29);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(c * s, r * s, s, s);
      // Glaze: a soft highlight across each tile.
      const g = ctx.createLinearGradient(c * s, r * s, (c + 1) * s, (r + 1) * s);
      g.addColorStop(0, "rgba(255,255,255,0.3)");
      g.addColorStop(1, "rgba(120,120,130,0.12)");
      ctx.fillStyle = g;
      ctx.fillRect(c * s, r * s, s, s);
    }
  }
  ctx.strokeStyle = "rgba(96,92,92,0.6)";
  ctx.lineWidth = 2.5;
  for (let i = 0; i <= n; i++) {
    ctx.beginPath();
    ctx.moveTo(i * s, 0);
    ctx.lineTo(i * s, h);
    ctx.moveTo(0, i * s);
    ctx.lineTo(w, i * s);
    ctx.stroke();
  }
};

const roof = (ctx: Ctx, w: number, h: number) => {
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, w, h);
  const rows = 6;
  const cols = 8;
  const rh = h / rows;
  const cw = w / cols;
  for (let r = rows; r >= 0; r--) {
    for (let c = -1; c <= cols; c++) {
      const x = (c + (r % 2) * 0.5) * cw;
      const y = r * rh;
      const v = 190 + Math.round(random(`rf-${r}-${(c + cols) % cols}`) * 65);
      const g = ctx.createLinearGradient(0, y, 0, y + rh * 1.2);
      g.addColorStop(0, `rgb(${v},${v},${v})`);
      g.addColorStop(1, `rgb(${v - 66},${v - 72},${v - 66})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + cw, y);
      ctx.lineTo(x + cw, y + rh * 0.92);
      ctx.quadraticCurveTo(x + cw / 2, y + rh * 1.26, x, y + rh * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(70,30,26,0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
};

const PAINTERS: Record<Surface, { size: number; paint: (ctx: Ctx, w: number, h: number) => void }> = {
  plaster: { size: 1024, paint: plaster },
  wood: { size: 1024, paint: wood },
  concrete: { size: 512, paint: concrete },
  asphalt: { size: 1024, paint: asphalt },
  ceramic: { size: 512, paint: ceramic },
  roof: { size: 512, paint: roof },
};

/** How much world each picture covers, in units. */
export const SURFACE_SPAN: Record<Surface, number> = {
  plaster: 5.5,
  wood: 2.2,
  concrete: 3.5,
  asphalt: 7,
  ceramic: 2,
  roof: 2.6,
};

const cache = new Map<Surface, THREE.Texture>();

/** One texture per surface for the whole page, painted the first time it is asked for. */
export const surfaceTexture = (surface: Surface) => {
  const hit = cache.get(surface);
  if (hit) return hit;
  const { size, paint } = PAINTERS[surface];
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  paint(canvas.getContext("2d") as Ctx, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  cache.set(surface, texture);
  return texture;
};

let blank: THREE.DataTexture | null = null;

export const blankTexture = () => {
  if (!blank) {
    blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
    blank.needsUpdate = true;
  }
  return blank;
};
