/**
 * Buaya sebagai wayang kewan: badan panjang bersisik sayat, punggung bergerigi prada, rahang bawah
 * berengsel paku (bisa menganga & mengatup), ekor dua ruas melengkung, satu gapit.
 * Lokal: (0,0) = permukaan air di bawah tengah badan, menghadap kanan. `sink` menenggelamkan:
 * 0 punggung timbul, 1 tinggal mata dan moncong, 2 hilang di bawah air.
 */
import React from "react";
import { Gapit, Part, Pt, Rivet, ap, chain, R, S, T, clamp, rot } from "./core";
import { limbSeg } from "./arm";
import { circ, polyPath, quadPts, slitGrid } from "./carve";

export type BuayaPose = {
  x: number;
  y: number;
  face: number;
  s: number;
  sink: number;
  /** badan miring (derajat, - = moncong naik) */
  rot: number;
  /** kepala: - mendongak */
  head: number;
  /** 0..1 rahang menganga */
  jaw: number;
  /** 0 biasa, 1 terbelalak */
  eye: number;
  /** -1 mengantuk/kesal (kelopak turun), 0 biasa, 1 marah (alis menukik) */
  mood: number;
  /** -1..1 lirikan (ke belakang .. ke depan) */
  look: number;
  /** fase & besar kibasan ekor */
  tail: number;
  tailAmp: number;
};

export type BuayaColor = { fill: string; deep: string; bands: string[]; belly: string };
export const BUAYA_COLORS: BuayaColor[] = [
  { fill: "#3f6b3c", deep: "#24401f", bands: ["#f0dc8a", "#86b070", "#2a4a26"], belly: "#d8d49a" },
  { fill: "#4a6a2e", deep: "#2c3f16", bands: ["#f2d27a", "#9ab060", "#34481a"], belly: "#e0d496" },
  { fill: "#2f6458", deep: "#173a32", bands: ["#e8d690", "#6fae98", "#1f4a40"], belly: "#cfd8a8" },
  { fill: "#56602e", deep: "#333a14", bands: ["#f4d47e", "#a8a660", "#3c4216"], belly: "#e2d39a" },
  { fill: "#35583a", deep: "#1c3320", bands: ["#ecd88a", "#7aa46e", "#244226"], belly: "#d6d6a0" },
];

const HEAD_PIV: Pt = { x: 118, y: -40 };
const BODY = "M-170,10 C-178,-22 -152,-52 -92,-60 C-30,-68 40,-68 92,-60 C118,-56 134,-46 142,-34 L146,12 Z";
const SKULL =
  "M0,-22 C14,-42 48,-48 84,-40 C122,-32 160,-20 192,-15 C200,-20 210,-20 214,-13 C218,-6 214,0 206,1 L0,6 Z";
const BUMP = "M14,-24 C12,-48 48,-54 56,-28 Z";
const JAW = "M0,-2 L198,-2 C206,0 206,7 198,9 C150,13 80,20 0,20 Z";

const teeth = (x0: number, x1: number, y: number, dir: 1 | -1, n: number) => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * i) / (n - 1);
    d += `M${x - 4},${y} L${x},${y + dir * 9} L${x + 4},${y} Z `;
  }
  return d;
};

/** titik moncong di dunia (untuk target gigitan / percikan) */
export const buayaSnout = (p: BuayaPose): Pt => {
  const m = chain(T(p.x, p.y + p.sink * 50), S(p.face * p.s, p.s), R(p.rot), T(HEAD_PIV.x, HEAD_PIV.y), R(p.head));
  return ap(m, 214, -8);
};
/** titik punggung (tempat kancil mendarat) di dunia */
export const buayaBack = (p: BuayaPose, along = 0): Pt => {
  const m = chain(T(p.x, p.y + p.sink * 50), S(p.face * p.s, p.s), R(p.rot));
  return ap(m, along, -66);
};

export const Buaya: React.FC<{ p: BuayaPose; id: string; c?: BuayaColor }> = ({ p, id, c = BUAYA_COLORS[0] }) => {
  if (p.sink >= 2.2) return null;
  const sx = Math.abs(p.face) < 0.04 ? 0.04 * Math.sign(p.face || 1) : p.face;
  const ridge = quadPts({ x: -160, y: -46 }, { x: -20, y: -78 }, { x: 116, y: -56 }, 16);
  let ridgeD = `M${ridge[0].x},${ridge[0].y}`;
  for (let i = 1; i < ridge.length; i++) {
    const a = ridge[i - 1];
    const q = ridge[i];
    const tall = 13 + (i % 2) * 5 - Math.abs(i - 8) * 0.6;
    ridgeD += ` L${((a.x + q.x) / 2).toFixed(1)},${((a.y + q.y) / 2 - tall).toFixed(1)} L${q.x.toFixed(1)},${q.y.toFixed(1)}`;
  }
  for (let i = ridge.length - 1; i >= 0; i--) ridgeD += ` L${ridge[i].x.toFixed(1)},${(ridge[i].y + 10).toFixed(1)}`;
  ridgeD += " Z";
  const t1 = 182 + Math.sin(p.tail) * 12 * p.tailAmp;
  const t2 = Math.sin(p.tail - 1.1) * 22 * p.tailAmp;
  const seg1 = limbSeg(170, 30, 19, 0, 0.05);
  const seg2 = limbSeg(150, 18, 3, 0, 0.05);
  const jawA = p.jaw * 30;
  const jawTip = rot({ x: 196, y: 8 }, jawA);
  const ap2 = clamp((0.85 + p.eye * 0.5) * (1 - Math.max(0, -p.mood) * 0.55), 0.15, 1.4);
  const ex = 36;
  const ey = -36;
  return (
    <g transform={`translate(${p.x},${p.y + p.sink * 50}) scale(${sx * p.s},${p.s})`}>
      <g transform={`rotate(${p.rot})`}>
        {/* ekor dua ruas */}
        <g transform={`translate(-150,-26) rotate(${t1})`}>
          <g transform={`translate(160,0) rotate(${t2})`}>
            <Part name={`${id}-t2`} d={seg2.d} fill={c.fill} bands={c.bands} bandW={1.6} perfs={[{ d: polyPath(seg2.spinePts.slice(2, -4)), k: "slit", w: 2.6, len: 6, gap: 6 }]} />
          </g>
          <Part
            name={`${id}-t1`}
            d={seg1.d}
            fill={c.fill}
            bands={c.bands}
            bandW={1.8}
            scallop={5}
            perfs={[{ d: polyPath(seg1.spinePts.slice(2, -2)), k: "dot", w: 4, gap: 11 }, ...slitGrid(14, -12, 160, 12, 3, 2.2, 6, 6)]}
          />
          <Rivet x={160} y={0} r={3.4} />
        </g>
        {/* kaki (sebagian besar di bawah air) */}
        {[
          { x: 84, y: -16, a: 70 + Math.sin(p.tail * 1.3) * 18 * p.tailAmp },
          { x: -118, y: -18, a: 112 - Math.sin(p.tail * 1.3) * 18 * p.tailAmp },
        ].map((l, i) => {
          const sg = limbSeg(46, 9, 6, 3, 0.1);
          return (
            <g key={i} transform={`translate(${l.x},${l.y}) rotate(${l.a})`}>
              <Part name={`${id}-lg${i}`} d={sg.d} fill={c.deep} bands={[c.bands[1]]} bandW={1.2} />
            </g>
          );
        })}
        {/* badan */}
        <Part
          name={`${id}-body`}
          d={BODY}
          fill={c.fill}
          bands={c.bands}
          bandW={2.4}
          lace={{ d: "M-120,-30 C-60,-44 40,-46 100,-36 L100,-22 C40,-30 -60,-28 -120,-18 Z", fine: true }}
          perfs={[...slitGrid(-150, -54, 120, -6, 4, 2.6, 8, 6).slice(0, 1), ...slitGrid(-150, -16, 130, 4, 1, 2.6, 8, 6), { d: "M-140,-38 C-60,-56 40,-58 120,-44", k: "dot", w: 4.2, gap: 11 }]}
          holes={circ(-60, -46, 3) + circ(0, -50, 3) + circ(60, -48, 3)}
          over={<path d="M-160,-4 C-80,-12 40,-12 140,-6" fill="none" stroke={c.belly} strokeWidth={9} opacity={0.75} />}
        />
        {/* gerigi punggung prada */}
        <Part name={`${id}-ridge`} d={ridgeD} fill="url(#wy-gold)" bands={["#fff3c0"]} bandW={1} outline="#2a1608" />
        <Gapit top={{ x: -10, y: -58 }} bottom={{ x: 8, y: 1000 }} w={7} />
        {/* kepala */}
        <g transform={`translate(${HEAD_PIV.x},${HEAD_PIV.y}) rotate(${p.head})`}>
          {/* rongga mulut */}
          {p.jaw > 0.04 ? <path d={`M8,4 L214,-2 L${jawTip.x + 6},${jawTip.y} L10,14 Z`} fill="#6a120a" /> : null}
          {p.jaw > 0.25 ? <path d={`M30,10 C80,${10 + jawA * 0.9} 140,${14 + jawA * 1.6} ${jawTip.x - 20},${jawTip.y - 4}`} fill="none" stroke="#c4505a" strokeWidth={9} strokeLinecap="round" opacity={0.85} /> : null}
          <g transform={`translate(6,2) rotate(${jawA})`}>
            <path d={teeth(40, 186, -2, -1, 9)} fill="#fff4d8" stroke="#2a1608" strokeWidth={1.4} />
            <Part name={`${id}-jaw`} d={JAW} fill={c.fill} bands={c.bands} bandW={1.4} perfs={[{ d: "M20,8 L180,8", k: "slit", w: 2.2, len: 6, gap: 6 }]} over={<path d="M10,13 C70,19 140,17 196,12" fill="none" stroke={c.belly} strokeWidth={5} opacity={0.7} />} />
          </g>
          <path d={teeth(46, 196, 2, 1, 9)} fill="#fff4d8" stroke="#2a1608" strokeWidth={1.4} />
          <Part
            name={`${id}-skull`}
            d={SKULL}
            fill={c.fill}
            bands={c.bands}
            bandW={1.8}
            perfs={[
              { d: "M60,-26 C110,-26 160,-20 196,-14", k: "dot", w: 3.6, gap: 10 },
              { d: "M64,-14 L190,-8", k: "slit", w: 2.2, len: 6, gap: 6 },
            ]}
            holes={circ(206, -14, 3.2)}
            over={<path d="M0,-12 C20,-28 50,-34 92,-30" fill="none" stroke="url(#wy-gold)" strokeWidth={4} />}
          />
          <Part
            name={`${id}-bump`}
            d={BUMP}
            fill={c.fill}
            bands={c.bands}
            bandW={1.4}
            over={
              <g>
                <path
                  d={`M${ex - 11},${ey} C${ex - 5},${ey - 9 * ap2} ${ex + 5},${ey - 9 * ap2} ${ex + 11},${ey} C${ex + 5},${ey + 6 * ap2} ${ex - 5},${ey + 6 * ap2} ${ex - 11},${ey} Z`}
                  fill="#f2e27a"
                  stroke="#1c0f08"
                  strokeWidth={2}
                />
                <ellipse cx={ex + p.look * 4} cy={ey} rx={1.8} ry={Math.max(0.6, 5.2 * ap2 - p.eye * 1.5)} fill="#1c0f08" />
                {/* alis/kelopak: marah menukik ke moncong, kesal datar turun */}
                <path
                  d={`M${ex - 13},${ey - 9 - p.eye * 5 + Math.max(0, -p.mood) * 5} L${ex + 13},${ey - 9 - p.eye * 5 + Math.max(0, p.mood) * 7 + Math.max(0, -p.mood) * 5}`}
                  stroke="#1c0f08"
                  strokeWidth={3.4}
                  strokeLinecap="round"
                />
              </g>
            }
          />
          <Rivet x={6} y={2} r={4} />
        </g>
      </g>
    </g>
  );
};
