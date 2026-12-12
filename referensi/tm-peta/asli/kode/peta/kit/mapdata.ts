import { random } from "remotion";
import { C } from "./tokens";
import { P, distToPolyline, smooth } from "./geom";

/**
 * Data peta. Pembeli cukup menulis daftar jalan, sungai, taman, blok, dan landmark;
 * gedung di dalam blok dibuat otomatis (fillBlock) atau ditulis sendiri.
 */
export type RoadClass = "arterial" | "collector" | "lane";
export type Road = { id?: string; name?: string; cls: RoadClass; pts: P[] };
export type River = { name?: string; pts: P[]; width: number };
export type Block = { x: number; y: number; w: number; h: number; tint: number; park?: boolean };
export type Building = { x: number; y: number; w: number; h: number; height: number; tint: number };
export type Tree = { x: number; y: number; size: number };
export type LandmarkIcon = "sekolah" | "pasar" | "masjid" | "klinik" | "halte" | "taman";
export type Landmark = { x: number; y: number; icon: LandmarkIcon; name: string };
export type MapData = {
  roads: Road[];
  rivers: River[];
  blocks: Block[];
  buildings: Building[];
  trees: Tree[];
  landmarks: Landmark[];
};

export const ROAD_W: Record<RoadClass, number> = { arterial: 44, collector: 28, lane: 17 };

/** Isi satu blok dengan 2-6 gedung kecil berbeda tinggi (deterministik dari seed). */
export const fillBlock = (b: Block, seed: string, maxH = 70): Building[] => {
  const out: Building[] = [];
  const pad = 14;
  const cols = b.w > 150 ? 2 : 1;
  const rows = b.h > 150 ? 2 : 1;
  const cw = (b.w - pad * (cols + 1)) / cols;
  const ch = (b.h - pad * (rows + 1)) / rows;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const s = `${seed}-${i}-${j}`;
      if (random(s + "skip") < 0.12) continue;
      const shrinkW = 0.62 + random(s + "w") * 0.38;
      const shrinkH = 0.62 + random(s + "h") * 0.38;
      const w = cw * shrinkW;
      const h = ch * shrinkH;
      const x = b.x + pad + i * (cw + pad) + (cw - w) * random(s + "x");
      const y = b.y + pad + j * (ch + pad) + (ch - h) * random(s + "y");
      out.push({ x, y, w, h, height: 18 + random(s + "z") * maxH, tint: Math.floor(random(s + "t") * C.walls.length) });
    }
  }
  return out;
};

/** Pohon acak di dalam taman. */
export const fillPark = (b: Block, seed: string, n = 7): Tree[] =>
  Array.from({ length: n }, (_, i) => ({
    x: b.x + 22 + random(`${seed}tx${i}`) * (b.w - 44),
    y: b.y + 22 + random(`${seed}ty${i}`) * (b.h - 44),
    size: 0.75 + random(`${seed}ts${i}`) * 0.5,
  }));

/**
 * Kota grid: jalan tiap `pitch` satuan, blok di antaranya. Blok yang kena sungai jadi tepian hijau,
 * blok di `parks` jadi taman. Cara tercepat menggambar "kampung sendiri".
 */
export const gridCity = (opt: {
  xs: number[];
  ys: number[];
  roadClassX: (x: number) => RoadClass;
  roadClassY: (y: number) => RoadClass;
  rivers: River[];
  parks: P[];
  skip?: P[];
  seed: string;
}): Pick<MapData, "roads" | "blocks" | "buildings" | "trees"> => {
  const { xs, ys } = opt;
  const riverLines = opt.rivers.map((r) => ({ pts: smooth(r.pts, 8), w: r.width }));
  const all: Road[] = [
    ...xs.map((x) => ({ cls: opt.roadClassX(x), pts: [{ x, y: ys[0] - 200 }, { x, y: ys[ys.length - 1] + 200 }] })),
    ...ys.map((y) => ({ cls: opt.roadClassY(y), pts: [{ x: xs[0] - 200, y }, { x: xs[xs.length - 1] + 200, y }] })),
  ];
  // Gang (lane) berhenti di tepi sungai; hanya jalan besar yang punya jembatan.
  const roads: Road[] = [];
  for (const r of all) {
    if (r.cls !== "lane") {
      roads.push(r);
      continue;
    }
    const a = r.pts[0];
    const b = r.pts[1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    let run: P[] = [];
    for (let s = 0; s <= len; s += 10) {
      const p = { x: a.x + ((b.x - a.x) * s) / len, y: a.y + ((b.y - a.y) * s) / len };
      const wet = riverLines.some((rl) => distToPolyline(p, rl.pts) < rl.w / 2 + 16);
      if (!wet) run.push(p);
      else if (run.length) {
        if (run.length > 1) roads.push({ cls: "lane", pts: [run[0], run[run.length - 1]] });
        run = [];
      }
    }
    if (run.length > 1) roads.push({ cls: "lane", pts: [run[0], run[run.length - 1]] });
  }
  const blocks: Block[] = [];
  const buildings: Building[] = [];
  const trees: Tree[] = [];
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < ys.length - 1; j++) {
      const x0 = xs[i] + ROAD_W[opt.roadClassX(xs[i])] / 2 + 6;
      const x1 = xs[i + 1] - ROAD_W[opt.roadClassX(xs[i + 1])] / 2 - 6;
      const y0 = ys[j] + ROAD_W[opt.roadClassY(ys[j])] / 2 + 6;
      const y1 = ys[j + 1] - ROAD_W[opt.roadClassY(ys[j + 1])] / 2 - 6;
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      if (opt.skip?.some((p) => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1)) continue;
      // jarak ke sungai dari 5 titik (tengah + sudut)
      const probe = [
        { x: cx, y: cy },
        { x: x0, y: y0 },
        { x: x1, y: y0 },
        { x: x0, y: y1 },
        { x: x1, y: y1 },
      ];
      const nearRiver = riverLines.some((r) => probe.some((p) => distToPolyline(p, r.pts) < r.w / 2 + 26));
      const isPark = nearRiver || opt.parks.some((p) => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1);
      const b: Block = { x: x0, y: y0, w: x1 - x0, h: y1 - y0, tint: Math.floor(random(`${opt.seed}b${i}-${j}`) * C.blocks.length), park: isPark };
      blocks.push(b);
      if (isPark) {
        // pohon di tepian sungai jangan jatuh ke air
        trees.push(
          ...fillPark(b, `${opt.seed}p${i}-${j}`, nearRiver ? 6 : 8).filter((t) =>
            riverLines.every((r) => distToPolyline(t, r.pts) > r.w / 2 + 22),
          ),
        );
      } else {
        buildings.push(...fillBlock(b, `${opt.seed}g${i}-${j}`));
      }
    }
  }
  return { roads, blocks, buildings, trees };
};
