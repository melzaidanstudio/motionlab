import { noise2D } from "@remotion/noise";
import { random } from "remotion";

/** Texture painters for the rich sets. Each one is deterministic. */

type Ctx = CanvasRenderingContext2D;
const r = (s: string) => random(`rich-${s}`);

/** Long fibres and a few knots. Grey: the part's own colour multiplies it. */
export const paintWood = (ctx: Ctx, w: number, h: number) => {
  ctx.fillStyle = "#c9c3ba";
  ctx.fillRect(0, 0, w, h);
  // Slow tonal drift along the board, from organic noise.
  for (let y = 0; y < h; y += 4) {
    const v = noise2D("wood-tone", y * 0.012, 0);
    ctx.fillStyle = v > 0 ? `rgba(255,235,205,${v * 0.22})` : `rgba(55,35,20,${-v * 0.26})`;
    ctx.fillRect(0, y, w, 4);
  }
  // Broad bands of darker wood.
  for (let i = 0; i < 26; i++) {
    const y = r(`wb${i}`) * h;
    const t = 4 + r(`wbt${i}`) * 26;
    const a = 0.05 + r(`wba${i}`) * 0.15;
    ctx.fillStyle = `rgba(70,45,30,${a})`;
    ctx.fillRect(0, y, w, t);
  }
  // Grain: one smooth displacement moves neighbouring lines together, so they run side by side
  // and never tangle. A knot pushes them apart around itself.
  const knots = Array.from({ length: 3 }, (_, i) => ({ x: r(`wk${i}`) * w, y: r(`wky${i}`) * h, R: 9 + r(`wkr${i}`) * 13 }));
  const grainBend = (x: number, y: number) => {
    let d = noise2D("wood-wave", x * 0.004, y * 0.006) * 16 + noise2D("wood-ripple", x * 0.014, y * 0.022) * 4;
    for (const k of knots) {
      const ax = (x - k.x) / (k.R * 3.2);
      const ay = (y - k.y) / (k.R * 1.5);
      d += (y < k.y ? -1 : 1) * k.R * 1.15 * Math.exp(-(ax * ax + ay * ay));
    }
    return d;
  };
  const LINES = 210;
  for (let i = 0; i < LINES; i++) {
    const y0 = ((i + r(`wlj${i}`) * 0.7) / LINES) * h;
    // Bands of closer, darker grain, the second scale of the board.
    const band = 0.5 + 0.5 * noise2D("wood-band", y0 * 0.05, 3.1);
    const a = (0.06 + band * band * 0.36) * (0.7 + r(`wlo${i}`) * 0.6);
    ctx.strokeStyle = `rgba(50,30,20,${a})`;
    ctx.lineWidth = 0.55 + r(`wlw${i}`) * (0.7 + band);
    ctx.beginPath();
    for (let x = 0; x <= w; x += 6) {
      const y = y0 + grainBend(x, y0);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Knots: a dark eye and a few close rings, no more than a board really has.
  knots.forEach((k, i) => {
    ctx.fillStyle = `rgba(36,20,12,${0.55 + r(`wkf${i}`) * 0.2})`;
    ctx.beginPath();
    ctx.ellipse(k.x, k.y, k.R * 0.42, k.R * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let q = 1; q <= 3; q++) {
      ctx.strokeStyle = `rgba(40,22,14,${0.42 - 0.1 * q})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(k.x, k.y, k.R * (0.42 + q * 0.3), k.R * (0.22 + q * 0.16), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  // Lighter worn streaks.
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = `rgba(255,240,210,${0.03 + r(`ws${i}`) * 0.1})`;
    ctx.lineWidth = 2 + r(`wsw${i}`) * 10;
    ctx.beginPath();
    const y = r(`wsy${i}`) * h;
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + (r(`wsd${i}`) - 0.5) * 30);
    ctx.stroke();
  }
  // Short marks: pores, nicks and scuffs, so a small crop of board holds separate strokes.
  ctx.lineCap = "round";
  for (let i = 0; i < 520; i++) {
    const x = r(`wm${i}`) * w;
    const y = r(`wmy${i}`) * h;
    const len = 5 + r(`wml${i}`) * 26;
    const dark = r(`wmd${i}`) > 0.3;
    ctx.strokeStyle = dark ? `rgba(36,22,14,${0.3 + r(`wma${i}`) * 0.4})` : `rgba(255,240,210,${0.14 + r(`wma${i}`) * 0.24})`;
    ctx.lineWidth = 0.7 + r(`wmw${i}`) * 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (r(`wmt${i}`) - 0.5) * 3);
    ctx.stroke();
  }
};

/** Old lime-washed plaster: water stains, patches, soot toward the top. */
export const paintPlaster = (ctx: Ctx, w: number, h: number) => {
  ctx.fillStyle = "#ece6d8";
  ctx.fillRect(0, 0, w, h);
  // Broad tonal variation: organic noise, painted in soft 8 px cells.
  for (let y = 0; y < h; y += 8) {
    for (let x = 0; x < w; x += 8) {
      const a = 0.5 + 0.5 * noise2D("plaster-a", x * 0.006, y * 0.006);
      const b = 0.5 + 0.5 * noise2D("plaster-b", x * 0.03, y * 0.03);
      const v = a * 0.6 + b * 0.4;
      ctx.fillStyle = v > 0.5 ? `rgba(255,250,235,${(v - 0.5) * 0.36})` : `rgba(80,65,45,${(0.5 - v) * 0.4})`;
      ctx.fillRect(x, y, 8, 8);
    }
  }
  // Big soft cloud patches.
  for (let i = 0; i < 90; i++) {
    const x = r(`pc${i}`) * w;
    const y = r(`pcy${i}`) * h;
    const R = 30 + r(`pcr${i}`) * 140;
    const dark = r(`pcd${i}`) > 0.45;
    const g = ctx.createRadialGradient(x, y, 2, x, y, R);
    const col = dark ? "90,75,50" : "255,250,235";
    g.addColorStop(0, `rgba(${col},${0.05 + r(`pca${i}`) * 0.17})`);
    g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - R, y - R, R * 2, R * 2);
  }
  // Water stains running down from a seep.
  for (let i = 0; i < 9; i++) {
    const x = r(`ps${i}`) * w;
    const y0 = r(`psy${i}`) * h * 0.3;
    const len = 80 + r(`psl${i}`) * 300;
    const wid = 8 + r(`psw${i}`) * 34;
    const g = ctx.createLinearGradient(x, y0, x, y0 + len);
    g.addColorStop(0, "rgba(80,60,40,0.16)");
    g.addColorStop(0.7, "rgba(80,60,40,0.06)");
    g.addColorStop(1, "rgba(80,60,40,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - wid / 2, y0);
    ctx.bezierCurveTo(x - wid, y0 + len * 0.4, x + wid * 0.3, y0 + len * 0.7, x, y0 + len);
    ctx.bezierCurveTo(x + wid * 0.5, y0 + len * 0.6, x + wid, y0 + len * 0.3, x + wid / 2, y0);
    ctx.fill();
  }
  // Hairline cracks.
  ctx.lineCap = "round";
  for (let i = 0; i < 14; i++) {
    ctx.strokeStyle = `rgba(40,30,25,${0.18 + r(`cr${i}`) * 0.3})`;
    ctx.lineWidth = 0.8 + r(`crw${i}`) * 0.9;
    let x = r(`crx${i}`) * w;
    let y = r(`cry${i}`) * h;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 12; k++) {
      x += (r(`crdx${i}-${k}`) - 0.5) * 26;
      y += r(`crdy${i}-${k}`) * 24;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Grit.
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(60,50,40,${0.05 + r(`pg${i}`) * 0.15})`;
    const s = 1 + r(`pgs${i}`) * 2.2;
    ctx.fillRect(r(`pgx${i}`) * w, r(`pgy${i}`) * h, s, s);
  }
};

export type TileColours = {
  readonly ground: string;
  readonly corner: string;
  readonly petal: string;
  readonly diamond: string;
  readonly heart: string;
  /** What the fade lays over everything, as "r,g,b". */
  readonly dust: string;
};

const CEMENT_TILE: TileColours = { ground: "#E8D6B2", corner: "#B5412F", petal: "#2D7B74", diamond: "#5A3A2A", heart: "#E5B04A", dust: "186,152,124" };

/**
 * One patterned cement tile, drawn once, re-used and turned by the kit. `fade` is how much of
 * the pattern's contrast is already gone: a floor with a high fade stays quiet under a caption.
 */
export const paintFloorTile = (ctx: Ctx, w: number, colours: TileColours = CEMENT_TILE, fade = 0.4) => {
  const c = colours.ground;
  const red = colours.corner;
  const teal = colours.petal;
  const dark = colours.diamond;
  ctx.fillStyle = c;
  ctx.fillRect(0, 0, w, w);
  ctx.save();
  ctx.translate(w / 2, w / 2);
  // Corner quarter-flowers, so the pattern joins across four tiles.
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.translate(-w / 2, -w / 2);
    ctx.fillStyle = red;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.34, 0);
    ctx.quadraticCurveTo(w * 0.3, w * 0.3, 0, w * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.19, 0);
    ctx.quadraticCurveTo(w * 0.17, w * 0.17, 0, w * 0.19);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Centre diamond and petals.
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(0, -w * 0.28);
  ctx.lineTo(w * 0.28, 0);
  ctx.lineTo(0, w * 0.28);
  ctx.lineTo(-w * 0.28, 0);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = teal;
    ctx.beginPath();
    ctx.ellipse(0, -w * 0.13, w * 0.05, w * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = colours.heart;
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Wear: pale patches, chips at the rim, a dirty edge.
  for (let i = 0; i < 60; i++) {
    const x = r(`tgw${i}`) * w;
    const y = r(`tgwy${i}`) * w;
    const R = 4 + r(`tgwr${i}`) * 28;
    const g = ctx.createRadialGradient(x, y, 1, x, y, R);
    g.addColorStop(0, `rgba(240,225,195,${0.05 + r(`tgwa${i}`) * 0.18})`);
    g.addColorStop(1, "rgba(240,225,195,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - R, y - R, R * 2, R * 2);
  }
  const edge = ctx.createRadialGradient(w / 2, w / 2, w * 0.35, w / 2, w / 2, w * 0.78);
  edge.addColorStop(0, "rgba(50,35,25,0)");
  edge.addColorStop(1, "rgba(50,35,25,0.34)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, w, w);
  // The pattern is old cement dye, not paint: part of its contrast goes everywhere.
  ctx.fillStyle = `rgba(${colours.dust},${fade})`;
  ctx.fillRect(0, 0, w, w);
};

export const paintGlaze = (ctx: Ctx, w: number, h: number) => {
  ctx.fillStyle = "#EAE3D2";
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "rgba(255,255,255,0.28)");
  g.addColorStop(0.5, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(60,50,40,0.15)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(90,75,60,${0.05 + r(`gs${i}`) * 0.12})`;
    ctx.fillRect(r(`gsx${i}`) * w, r(`gsy${i}`) * h, 1 + r(`gsw${i}`) * 4, 1 + r(`gsh${i}`) * 3);
  }
};

export const paintMetal = (ctx: Ctx, w: number, h: number) => {
  ctx.fillStyle = "#cfcfd3";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 120; i++) {
    ctx.strokeStyle = `rgba(40,40,50,${0.03 + r(`ms${i}`) * 0.1})`;
    ctx.lineWidth = 1 + r(`msw${i}`) * 3;
    const y = r(`msy${i}`) * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + (r(`msd${i}`) - 0.5) * 14);
    ctx.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const x = r(`mr${i}`) * w;
    const y = r(`mry${i}`) * h;
    const R = 8 + r(`mrr${i}`) * 26;
    const g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, `rgba(95,50,20,${0.1 + r(`mra${i}`) * 0.25})`);
    g.addColorStop(1, "rgba(95,50,20,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  }
};

export const paintPlastic = (ctx: Ctx, w: number, h: number) => {
  ctx.fillStyle = "#e8e4dc";
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(255,255,255,0.3)");
  g.addColorStop(1, "rgba(40,30,30,0.22)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 80; i++) {
    ctx.fillStyle = `rgba(50,40,40,${0.05 + r(`pl${i}`) * 0.12})`;
    ctx.fillRect(r(`plx${i}`) * w, r(`ply${i}`) * h, 2 + r(`plw${i}`) * 5, 1 + r(`plh${i}`) * 2);
  }
};

/** Red and white checked plastic cloth, gone soft with years of wiping. */
export const paintCloth = (ctx: Ctx, w: number, h: number) => {
  const n = 10;
  const s = w / n;
  // Quiet check: a dull pink-red on a greyed cream, so the cloth stays below the faces.
  ctx.fillStyle = "#CDBCA6";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(182,62,58,0.56)";
  for (let i = 0; i < n; i += 2) {
    ctx.fillRect(i * s, 0, s, h);
    ctx.fillRect(0, i * s, w, s);
  }
  // Creases and tired shine.
  for (let i = 0; i < 12; i++) {
    const y = r(`cly${i}`) * h;
    const g = ctx.createLinearGradient(0, y - 16, 0, y + 16);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, `rgba(255,255,255,${0.1 + r(`cla${i}`) * 0.18})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, y - 16, w, 32);
  }
  for (let i = 0; i < 18; i++) {
    const x = r(`clsx${i}`) * w;
    const y = r(`clsy${i}`) * h;
    const R = 8 + r(`clsr${i}`) * 34;
    const g = ctx.createRadialGradient(x, y, 1, x, y, R);
    g.addColorStop(0, `rgba(100,60,30,${0.08 + r(`clsa${i}`) * 0.18})`);
    g.addColorStop(1, "rgba(100,60,30,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - R, y - R, R * 2, R * 2);
  }
};

/** Thin flowered curtain cloth. */
export const paintCurtain = (ctx: Ctx, w: number, h: number) => {
  ctx.fillStyle = "#E9C9A0";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    const x = (i % 6) * (w / 6) + (Math.floor(i / 6) % 2 ? w / 12 : 0) + w / 12;
    const y = Math.floor(i / 6) * (h / 5) + h / 10;
    ctx.fillStyle = "rgba(190,80,70,0.55)";
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(90,120,70,0.5)";
    ctx.fillRect(x - 1, y + 8, 2, 16);
  }
  const g = ctx.createLinearGradient(0, 0, w, 0);
  for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, i % 2 ? "rgba(50,20,10,0.22)" : "rgba(255,240,220,0.14)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
};

/** A wall calendar. `shop` and `line` are the printed header: leave them blank unless the story needs them. */
export const paintCalendar = (ctx: Ctx, w: number, h: number, shop = "", line = "", month = "NOVEMBER") => {
  ctx.fillStyle = "#F4EEDD";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#C3302F";
  ctx.fillRect(0, 0, w, h * 0.26);
  ctx.fillStyle = "#FFF7E6";
  ctx.textAlign = "center";
  ctx.font = `800 ${h * 0.082}px "Barlow"`;
  ctx.fillText(shop, w / 2, h * 0.12);
  ctx.font = `600 ${h * 0.05}px "Barlow"`;
  ctx.fillText(line, w / 2, h * 0.2);
  ctx.fillStyle = "#221A2A";
  ctx.font = `800 ${h * 0.085}px "Barlow"`;
  ctx.fillText(month, w / 2, h * 0.36);
  ctx.font = `600 ${h * 0.05}px "Barlow"`;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 7; col++) {
      const d = row * 7 + col + 1;
      if (d > 30) continue;
      ctx.fillStyle = col === 0 ? "#C3302F" : "#221A2A";
      ctx.fillText(String(d), w * (0.12 + col * 0.127), h * (0.48 + row * 0.1));
    }
  }
  // Worn paper.
  for (let i = 0; i < 16; i++) {
    const R = 10 + r(`cad${i}`) * 60;
    const x = r(`cax${i}`) * w;
    const y = r(`cay${i}`) * h;
    const g = ctx.createRadialGradient(x, y, 1, x, y, R);
    g.addColorStop(0, `rgba(120,90,50,${0.06 + r(`caa${i}`) * 0.12})`);
    g.addColorStop(1, "rgba(120,90,50,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  }
};

/** An old framed photo, too dim to read. A plain figure shape only. */
export const paintPhoto = (ctx: Ctx, w: number, h: number) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#8D7A64");
  g.addColorStop(1, "#534434");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#332A24";
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.36, w * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(w * 0.2, h * 0.6, w * 0.6, h * 0.5);
  ctx.strokeStyle = "rgba(240,225,200,0.5)";
  ctx.lineWidth = h * 0.02;
  ctx.strokeRect(w * 0.06, h * 0.05, w * 0.88, h * 0.9);
};

/** A faded shop poster. Its words have long since gone: only the picture of a bottle is left. */
export const paintPoster = (ctx: Ctx, w: number, h: number) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#D9A63C");
  g.addColorStop(1, "#B5692C");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // A pale band where the brand name was, sun-bleached to nothing.
  ctx.fillStyle = "rgba(255,244,220,0.55)";
  ctx.fillRect(w * 0.1, h * 0.16, w * 0.8, h * 0.05);
  ctx.fillRect(w * 0.1, h * 0.25, w * 0.62, h * 0.05);
  // The bottle, the only thing that still reads.
  ctx.fillStyle = "#2C5C3C";
  ctx.beginPath();
  ctx.moveTo(w * 0.44, h * 0.42);
  ctx.lineTo(w * 0.56, h * 0.42);
  ctx.lineTo(w * 0.56, h * 0.5);
  ctx.quadraticCurveTo(w * 0.66, h * 0.54, w * 0.66, h * 0.62);
  ctx.lineTo(w * 0.66, h * 0.92);
  ctx.lineTo(w * 0.34, h * 0.92);
  ctx.lineTo(w * 0.34, h * 0.62);
  ctx.quadraticCurveTo(w * 0.34, h * 0.54, w * 0.44, h * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,244,220,0.5)";
  ctx.fillRect(w * 0.38, h * 0.66, w * 0.24, h * 0.13);
  for (let i = 0; i < 26; i++) {
    const R = 14 + r(`pod${i}`) * 90;
    const x = r(`pox${i}`) * w;
    const y = r(`poy${i}`) * h;
    const c = ctx.createRadialGradient(x, y, 1, x, y, R);
    c.addColorStop(0, `rgba(80,60,40,${0.1 + r(`poa${i}`) * 0.2})`);
    c.addColorStop(1, "rgba(80,60,40,0)");
    ctx.fillStyle = c;
    ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  }
};

/** A bird, drawn around the side of a bowl. An optional ware painter. */
export const paintBowl = (ctx: Ctx, w: number, h: number) => {
  ctx.fillStyle = "#F7F0E0";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#3C6E8F";
  ctx.fillRect(0, h * 0.02, w, h * 0.04);
  ctx.fillRect(0, h * 0.92, w, h * 0.03);
  for (const cx of [0.12, 0.37, 0.62, 0.87]) {
    ctx.save();
    ctx.translate(w * cx, h * 0.5);
    const s = h / 110;
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "#2A1A2A";
    ctx.fillStyle = "#2E7F6A";
    ctx.beginPath();
    ctx.moveTo(-8, 4);
    ctx.quadraticCurveTo(-30, -6, -24, -24);
    ctx.quadraticCurveTo(-14, -14, -4, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#D63031";
    ctx.beginPath();
    ctx.moveTo(-12, 2);
    ctx.quadraticCurveTo(-6, 24, 12, 16);
    ctx.quadraticCurveTo(24, 8, 18, -10);
    ctx.quadraticCurveTo(10, -6, 4, -2);
    ctx.quadraticCurveTo(-4, -8, -12, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(19, -13, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#E9A23C";
    ctx.beginPath();
    ctx.moveTo(22, -8);
    ctx.lineTo(30, -6);
    ctx.lineTo(22, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
};

/**
 * The world outside the window, in grey: a soft ramp, one bright patch, a neighbour's roof
 * and a palm lost in the haze. The rig tints and brightens it, so one card serves any hour.
 */
export const paintSky = (ctx: Ctx, w: number, h: number) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#8E8E8E");
  g.addColorStop(0.55, "#FFFFFF");
  g.addColorStop(1, "#FFFFFF");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // A soft bright patch, far up and to one side.
  const patch = ctx.createRadialGradient(w * 0.62, h * 0.22, 2, w * 0.62, h * 0.22, h * 0.38);
  patch.addColorStop(0, "rgba(255,255,255,0.95)");
  patch.addColorStop(0.3, "rgba(255,255,255,0.45)");
  patch.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = patch;
  ctx.fillRect(0, 0, w, h);
  // Roof and palm, lost in the haze.
  ctx.fillStyle = "#6E6E6E";
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.68);
  ctx.lineTo(w * 0.33, h * 0.5);
  ctx.lineTo(w * 0.62, h * 0.66);
  ctx.lineTo(w, h * 0.6);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#626262";
  ctx.lineWidth = w * 0.02;
  ctx.beginPath();
  ctx.moveTo(w * 0.8, h);
  ctx.quadraticCurveTo(w * 0.82, h * 0.6, w * 0.74, h * 0.34);
  ctx.stroke();
  ctx.fillStyle = "#626262";
  for (let i = 0; i < 7; i++) {
    const a = -0.4 + i * 0.42 + Math.PI * (i % 2 ? 0 : 0.08);
    ctx.save();
    ctx.translate(w * 0.74, h * 0.34);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(w * 0.14, 0, w * 0.16, h * 0.022, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
};

/**
 * A clear day outside the window: blue overhead, pale at the horizon, a line of trees and
 * the ground. Fades in with the rig's skyDay, and skyCard sets how bright it is.
 */
export const paintDaySky = (ctx: Ctx, w: number, h: number) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  sky.addColorStop(0, "#5B98D6");
  sky.addColorStop(0.62, "#94C3EA");
  sky.addColorStop(1, "#D2E6F1");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  // A few flat clouds.
  for (const [x, y, rx, ry] of [
    [0.24, 0.14, 0.2, 0.026],
    [0.7, 0.24, 0.28, 0.032],
    [0.36, 0.4, 0.18, 0.02],
    [0.86, 0.46, 0.16, 0.018],
  ]) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.6, "rgba(255,255,255,0.6)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.save();
    ctx.translate(w * x, h * y);
    ctx.scale(w * rx, h * ry);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Far hills, then a line of trees, each a cluster of round crowns.
  ctx.fillStyle = "#8DAFA0";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.66);
  ctx.quadraticCurveTo(w * 0.3, h * 0.6, w * 0.55, h * 0.645);
  ctx.quadraticCurveTo(w * 0.8, h * 0.62, w, h * 0.655);
  ctx.lineTo(w, h * 0.72);
  ctx.lineTo(0, h * 0.72);
  ctx.closePath();
  ctx.fill();
  let n = 11;
  const rnd = () => {
    n = (n * 9301 + 49297) % 233280;
    return n / 233280;
  };
  for (const [colour, base, size] of [
    ["#5F9463", 0.69, 0.05],
    ["#4A8251", 0.715, 0.062],
  ] as const) {
    ctx.fillStyle = colour;
    for (let x = -0.05; x < 1.08; x += 0.045 + rnd() * 0.05) {
      const r = size * (0.7 + rnd() * 0.6);
      ctx.beginPath();
      ctx.ellipse(w * x, h * (base - r * 0.32), w * r * 1.25, h * r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillRect(0, h * base - 2, w, h * 0.03);
  }
  // Packed ground, in two bands.
  const ground = ctx.createLinearGradient(0, h * 0.73, 0, h);
  ground.addColorStop(0, "#C2AB80");
  ground.addColorStop(1, "#A58D66");
  ctx.fillStyle = ground;
  ctx.fillRect(0, h * 0.73, w, h * 0.27);
};

/** A plain speckled terrazzo floor, one tile per texture. Nothing to compete with a caption. */
export const paintFloorTerrazzo = (ctx: Ctx, w: number, ground = "#B8B0A0") => {
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, w, w);
  let n = 7;
  const rnd = () => {
    n = (n * 9301 + 49297) % 233280;
    return n / 233280;
  };
  const chips = ["#D7D0C2", "#8F8778", "#6E675B", "#E6E0D2", "#A69A83"];
  for (let i = 0; i < 520; i++) {
    ctx.fillStyle = chips[Math.floor(rnd() * chips.length)];
    ctx.beginPath();
    ctx.ellipse(rnd() * w, rnd() * w, 1.2 + rnd() * w * 0.008, 1 + rnd() * w * 0.006, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
};

/** Bare boards running one way, two scales of grain. Use with floor(..., { tile: 0.3 }) or wider. */
export const paintFloorBoards = (ctx: Ctx, w: number, ground = "#8F6E4A") => {
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, w, w);
  let n = 3;
  const rnd = () => {
    n = (n * 9301 + 49297) % 233280;
    return n / 233280;
  };
  ctx.lineCap = "round";
  for (let i = 0; i < 90; i++) {
    const x = rnd() * w;
    ctx.strokeStyle = `rgba(${rnd() > 0.5 ? "62,42,24" : "176,142,98"},${0.16 + rnd() * 0.28})`;
    ctx.lineWidth = 0.8 + rnd() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (rnd() - 0.5) * 18, w * 0.33, x + (rnd() - 0.5) * 18, w * 0.66, x + (rnd() - 0.5) * 8, w);
    ctx.stroke();
  }
};
