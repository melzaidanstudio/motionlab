import React from "react";
import { AbsoluteFill } from "remotion";
import { C, H, W, WATER } from "./tokens";
import { Cam, MapContext, Proj, makeProject, polyStr, spriteScale } from "./camera";
import { Building, Landmark, MapData, ROAD_W, RoadClass, Tree } from "./mapdata";
import { P, cumLengths, distToPolyline, pointAtLen, roundRect, smooth, strokeToPolygon } from "./geom";
import { Roads, RoadName } from "./Road";
import { backOut, mix } from "./color";
import { LANDMARK_COLOR, LandmarkGlyph } from "./Icons";

/** Arah cahaya (dunia): dari barat laut. Dipakai untuk warna dinding dan bayangan gedung. */
const LIGHT = { x: -0.55, y: -0.83 };
const SHADOW_DIR = { x: 0.62, y: 0.42 }; // bayangan jatuh ke tenggara

type Pop = { origin: P; start: number; speed?: number; maxDelay?: number };

/** Ruas jalan di atas sungai, dihitung sekali per data peta. */
const bridgeCache = new WeakMap<MapData, { cls: RoadClass; pts: P[] }[]>();
const bridgeRuns = (data: MapData) => {
  const hit = bridgeCache.get(data);
  if (hit) return hit;
  const out: { cls: RoadClass; pts: P[] }[] = [];
  const riverLines = data.rivers.map((r) => ({ pts: smooth(r.pts, 8), w: r.width }));
  for (const road of data.roads) {
    const L = cumLengths(road.pts);
    let run: P[] = [];
    const flush = () => {
      if (run.length > 1) out.push({ cls: road.cls, pts: [run[0], run[run.length - 1]] });
      run = [];
    };
    for (let s = 0; s <= L[L.length - 1]; s += 8) {
      const p = pointAtLen(road.pts, s);
      if (riverLines.some((rl) => distToPolyline(p, rl.pts) < rl.w / 2 + 14)) run.push({ x: p.x, y: p.y });
      else flush();
    }
    flush();
  }
  bridgeCache.set(data, out);
  return out;
};

const popT = (pop: Pop | undefined, frame: number, x: number, y: number) => {
  if (!pop) return 1;
  const d = Math.hypot(x - pop.origin.x, y - pop.origin.y);
  const delay = Math.min(d / (pop.speed ?? 22), pop.maxDelay ?? 60);
  return backOut((frame - pop.start - delay) / 14, 2.2);
};

const onScreen = (q: Proj, m = 220) => q.x > -m && q.x < W + m && q.y > 60 && q.y < H + m;

/** Gedung kotak yang menonjol dari tanah: sisi yang menghadap kamera saja yang digambar. */
const BuildingShape: React.FC<{ b: Building; hgt: number; project: ReturnType<typeof makeProject> }> = ({ b, hgt, project }) => {
  const base = [
    { x: b.x, y: b.y },
    { x: b.x + b.w, y: b.y },
    { x: b.x + b.w, y: b.y + b.h },
    { x: b.x, y: b.y + b.h },
  ];
  const normals = [
    { x: 0, y: -1 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
  ];
  const pb = base.map((p) => project(p.x, p.y, 0));
  const pt = base.map((p) => project(p.x, p.y, hgt));
  const wall = C.walls[b.tint];
  const faces: React.ReactNode[] = [];
  if (hgt > 1) {
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const q = [pb[i], pb[j], pt[j], pt[i]];
      let area = 0;
      for (let m = 0; m < 4; m++) {
        const a = q[m];
        const c = q[(m + 1) % 4];
        area += a.x * c.y - c.x * a.y;
      }
      if (area <= 0) continue;
      const lit = -(normals[i].x * LIGHT.x + normals[i].y * LIGHT.y); // 1 = kena cahaya penuh
      const col = mix(wall, C.ink, 0.1 + (1 - lit) * 0.12);
      faces.push(<polygon key={i} points={q.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")} fill={col} />);
      // garis jendela per lantai (putus-putus), murah tapi terasa gedung
      const floors = Math.floor(hgt / 24);
      for (let f = 1; f <= floors; f++) {
        const t = (f - 0.45) / (hgt / 24);
        const a = { x: pb[i].x + (pt[i].x - pb[i].x) * t, y: pb[i].y + (pt[i].y - pb[i].y) * t };
        const c = { x: pb[j].x + (pt[j].x - pb[j].x) * t, y: pb[j].y + (pt[j].y - pb[j].y) * t };
        const len = Math.hypot(c.x - a.x, c.y - a.y);
        if (len < 34) continue;
        const dash = Math.max(3, len / 9);
        faces.push(
          <line
            key={`w${i}-${f}`}
            x1={a.x + (c.x - a.x) * 0.12}
            y1={a.y + (c.y - a.y) * 0.12}
            x2={a.x + (c.x - a.x) * 0.88}
            y2={a.y + (c.y - a.y) * 0.88}
            stroke={mix(C.roofs[b.tint], C.white, 0.3)}
            strokeOpacity={0.85}
            strokeWidth={Math.max(1.8, Math.min(5, 4 * pb[i].k * Math.min(1, len / 60)))}
            strokeDasharray={`${dash.toFixed(1)} ${(dash * 0.9).toFixed(1)}`}
          />,
        );
      }
    }
  }
  return (
    <g>
      {faces}
      <polygon
        points={pt.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}
        fill={C.roofs[b.tint]}
        stroke={mix(wall, C.ink, 0.15)}
        strokeWidth={1.5}
      />
    </g>
  );
};

const TreeShape: React.FC<{ t: Tree; q: Proj; s: number; frame: number }> = ({ t, q, s, frame }) => {
  const sway = Math.sin(frame * 0.06 + t.x * 0.01) * 1.5;
  const r = 15 * t.size * s;
  return (
    <g transform={`translate(${q.x} ${q.y})`}>
      <rect x={-2.5 * s} y={-r * 1.3} width={5 * s} height={r * 1.3} rx={2 * s} fill={C.trunk} />
      <g transform={`rotate(${sway} 0 0)`}>
        <circle cx={0} cy={-r * 1.7} r={r} fill={C.tree} />
        <circle cx={-r * 0.35} cy={-r * 1.95} r={r * 0.45} fill={mix(C.tree, C.white, 0.25)} />
        <path d={`M ${r * 0.2} ${-r * 0.9} a ${r} ${r} 0 0 0 ${r * 0.75} ${-r * 0.95}`} fill="none" stroke={C.treeDark} strokeWidth={2 * s} opacity={0.6} />
      </g>
    </g>
  );
};

const LandmarkShape: React.FC<{ l: Landmark; project: ReturnType<typeof makeProject>; cam: Cam; showName: boolean; pop: number }> = ({
  l,
  project,
  cam,
  showName,
  pop,
}) => {
  const g = project(l.x, l.y, 0);
  const s = spriteScale(cam, g.k) * pop;
  if (s <= 0.01) return null;
  const top = { x: g.x, y: g.y - 54 * s };
  const col = LANDMARK_COLOR[l.icon];
  return (
    <g>
      <ellipse cx={g.x} cy={g.y} rx={14 * s} ry={6 * s} fill={C.shadow} />
      <line x1={g.x} y1={g.y} x2={top.x} y2={top.y} stroke={mix(col, C.ink, 0.25)} strokeWidth={4 * s} strokeLinecap="round" />
      <g transform={`translate(${top.x} ${top.y}) scale(${s})`}>
        <circle r={26} fill={C.white} />
        <circle r={21} fill={col} />
        <g transform="scale(0.85)">
          <LandmarkGlyph icon={l.icon} />
        </g>
      </g>
      {showName ? (
        <text
          x={top.x}
          y={top.y - 36 * s}
          textAnchor="middle"
          fontFamily={WATER}
          fontWeight={700}
          fontSize={Math.max(16, 21 * s)}
          fill={mix(col, C.ink, 0.35)}
          stroke={C.white}
          strokeWidth={6}
          paintOrder="stroke"
        >
          {l.name}
        </text>
      ) : null}
    </g>
  );
};

/**
 * MapView: kanvas peta 2.5D. `ground` digambar di tanah (di bawah gedung, mis. lingkaran radius),
 * `children` digambar di atas (rute, pin, motor, label). Semua anak bisa memakai useMap().
 */
export const MapView: React.FC<{
  data: MapData;
  cam: Cam;
  frame: number;
  pop?: Pop;
  ground?: React.ReactNode;
  children?: React.ReactNode;
  roadNames?: { id: string; at: number }[];
  showLandmarkNames?: boolean;
  /** tinggi kabut di atas layar (px), menyamarkan cakrawala */
  haze?: number;
  /** 0..1 meredupkan peta (fokus ke kartu) */
  dim?: number;
}> = ({ data, cam, frame, pop, ground, children, roadNames = [], showLandmarkNames = true, dim = 0, haze = 760 }) => {
  const project = makeProject(cam);
  const ctx = { cam, project, frame };

  // Gedung, pohon, landmark diurutkan dari yang terjauh agar tumpukannya benar.
  type Item = { d: number; node: React.ReactNode; shadow?: React.ReactNode };
  const items: Item[] = [];
  data.buildings.forEach((b, i) => {
    const c = project(b.x + b.w / 2, b.y + b.h / 2);
    if (!onScreen(c)) return;
    const hgt = b.height * Math.max(0, popT(pop, frame, b.x, b.y));
    const sh = hgt * 0.55;
    const shadowPts = [
      { x: b.x, y: b.y },
      { x: b.x + b.w, y: b.y },
      { x: b.x + b.w + SHADOW_DIR.x * sh, y: b.y + SHADOW_DIR.y * sh },
      { x: b.x + b.w + SHADOW_DIR.x * sh, y: b.y + b.h + SHADOW_DIR.y * sh },
      { x: b.x + SHADOW_DIR.x * sh, y: b.y + b.h + SHADOW_DIR.y * sh },
      { x: b.x, y: b.y + b.h },
    ];
    items.push({
      d: c.d,
      node: <BuildingShape key={`b${i}`} b={b} hgt={hgt} project={project} />,
      shadow: hgt > 2 ? <polygon key={`bs${i}`} points={polyStr(project, shadowPts)} fill={C.shadow} /> : null,
    });
  });
  data.trees.forEach((t, i) => {
    const q = project(t.x, t.y);
    if (!onScreen(q)) return;
    const p = Math.max(0, popT(pop, frame, t.x, t.y));
    const s = spriteScale(cam, q.k, 0.35, 1.3) * p;
    if (s < 0.02) return;
    items.push({
      d: q.d,
      node: <TreeShape key={`t${i}`} t={t} q={q} s={s} frame={frame} />,
      shadow: <ellipse key={`ts${i}`} cx={q.x + 6 * s} cy={q.y + 2 * s} rx={15 * t.size * s} ry={6 * t.size * s} fill={C.shadow} />,
    });
  });
  data.landmarks.forEach((l, i) => {
    const q = project(l.x, l.y);
    if (!onScreen(q)) return;
    const p = Math.max(0, popT(pop, frame, l.x, l.y));
    items.push({ d: q.d - 1, node: <LandmarkShape key={`l${i}`} l={l} project={project} cam={cam} showName={showLandmarkNames} pop={p} /> });
  });
  items.sort((a, b) => b.d - a.d);

  // Gelombang kecil di sungai yang mengalir pelan.
  const waves: React.ReactNode[] = [];
  data.rivers.forEach((r, ri) => {
    const pts = smooth(r.pts, 8);
    const L = cumLengths(pts);
    const total = L[L.length - 1];
    for (let s = (frame * 0.9) % 90; s < total; s += 90) {
      const p = pointAtLen(pts, s);
      const side = (Math.floor(s / 90) % 3) - 1;
      const nx = -p.dy * side * r.width * 0.22;
      const ny = p.dx * side * r.width * 0.22;
      const a = project(p.x + nx - p.dx * 12, p.y + ny - p.dy * 12);
      const m = project(p.x + nx + p.dy * 4, p.y + ny - p.dx * 4);
      const b = project(p.x + nx + p.dx * 12, p.y + ny + p.dy * 12);
      if (!onScreen(m)) continue;
      waves.push(
        <path
          key={`wv${ri}-${s.toFixed(0)}`}
          d={`M${a.x} ${a.y} Q${m.x} ${m.y} ${b.x} ${b.y}`}
          fill="none"
          stroke={C.white}
          strokeOpacity={0.7}
          strokeWidth={2.5 * m.k * Math.max(0.6, cam.zoom)}
          strokeLinecap="round"
        />,
      );
    }
  });

  // Jembatan: bagian jalan yang melintas di atas sungai diberi dek lebih lebar dan pagar putih.
  const bridges = bridgeRuns(data).map((br, i) => {
    const w = ROAD_W[br.cls];
    const n = br.pts.length;
    const rail = strokeToPolygon(br.pts, w + 12);
    return {
      deck: <polygon key={`bd${i}`} points={polyStr(project, strokeToPolygon(br.pts, w + 22))} fill={C.bridge} />,
      rails: (
        <g key={`br${i}`}>
          {[rail.slice(0, n), rail.slice(n)].map((side, k) => (
            <polyline key={k} points={polyStr(project, side)} fill="none" stroke={C.white} strokeWidth={3.5} strokeDasharray="2 7" strokeLinecap="round" />
          ))}
        </g>
      ),
    };
  });

  const riverName = data.rivers[0]?.name;
  let riverLabel: React.ReactNode = null;
  if (riverName) {
    const pts = smooth(data.rivers[0].pts, 8);
    // titik sungai yang paling dekat ke tengah layar bawah, supaya namanya kelihatan
    let best = { s: 0, score: Infinity };
    const L = cumLengths(pts);
    for (let s = 0; s < L[L.length - 1]; s += 30) {
      const p = pointAtLen(pts, s);
      const q = project(p.x, p.y);
      const score = Math.abs(q.x - W * 0.3) + Math.abs(q.y - H * 0.62) * 0.8;
      if (score < best.score) best = { s, score };
    }
    const p = pointAtLen(pts, best.s);
    const a = project(p.x, p.y);
    const b = project(p.x + p.dx * 20, p.y + p.dy * 20);
    let ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    if (ang > 90) ang -= 180;
    if (ang < -90) ang += 180;
    riverLabel = (
      <text
        x={a.x}
        y={a.y}
        transform={`rotate(${ang} ${a.x} ${a.y})`}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily={WATER}
        fontWeight={700}
        fontSize={Math.max(18, 26 * a.k * cam.zoom)}
        letterSpacing={4}
        fill="#4E8FB0"
      >
        {riverName}
      </text>
    );
  }

  return (
    <MapContext.Provider value={ctx}>
      <AbsoluteFill style={{ backgroundColor: C.paper }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="peta-haze" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C.paper} stopOpacity={1} />
              <stop offset="0.55" stopColor={C.paper} stopOpacity={0.75} />
              <stop offset="1" stopColor={C.paper} stopOpacity={0} />
            </linearGradient>
            <radialGradient id="peta-vig" cx="0.5" cy="0.52" r="0.75">
              <stop offset="0.6" stopColor="#6B5A44" stopOpacity={0} />
              <stop offset="1" stopColor="#6B5A44" stopOpacity={0.18} />
            </radialGradient>
            <filter id="peta-grain" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} />
              <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.18  0 0 0 0.5 0" />
            </filter>
          </defs>
          <rect width={W} height={H} fill={C.paperDeep} />
          {/* kavling dan taman */}
          {data.blocks.map((b, i) => {
            const c = project(b.x + b.w / 2, b.y + b.h / 2);
            if (!onScreen(c, 500)) return null;
            return (
              <polygon
                key={`k${i}`}
                points={polyStr(project, roundRect(b.x, b.y, b.w, b.h, 16))}
                fill={b.park ? C.park : C.blocks[b.tint]}
                stroke={b.park ? C.parkDeep : mix(C.blocks[b.tint], C.ink, 0.1)}
                strokeWidth={1.5}
              />
            );
          })}
          {/* sungai: tepi hijau, air, kilau */}
          {data.rivers.map((r, i) => {
            const pts = smooth(r.pts, 8);
            return (
              <g key={`r${i}`}>
                <polygon points={polyStr(project, strokeToPolygon(pts, r.width + 26))} fill={C.bank} />
                <polygon points={polyStr(project, strokeToPolygon(pts, r.width))} fill={C.water} stroke={C.waterDeep} strokeWidth={3} />
              </g>
            );
          })}
          {waves}
          {bridges.map((br) => br.deck)}
          <Roads roads={data.roads} />
          {bridges.map((br) => br.rails)}
          {riverLabel}
          {roadNames.map((rn) => {
            const road = data.roads.find((r) => r.id === rn.id);
            return road ? <RoadName key={rn.id} road={road} at={rn.at} /> : null;
          })}
          {ground}
          {items.map((it) => it.shadow)}
          {items.map((it) => it.node)}
          <rect width={W} height={haze} fill="url(#peta-haze)" />
          {children}
          <rect width={W} height={H} fill="url(#peta-vig)" />
          <rect width={W} height={H} filter="url(#peta-grain)" opacity={0.1} />
          {dim > 0 ? <rect width={W} height={H} fill={C.paper} opacity={dim} /> : null}
        </svg>
      </AbsoluteFill>
    </MapContext.Provider>
  );
};
