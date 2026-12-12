/**
 * Properti berukir: meja, teko, gelas, warung + daun pintu, gunungan, uap, aliran kopi.
 * Semua adalah lembaran kulit di atas gapit, kecuali gelas (tanduk tembus pandang) dan uap (bayangan murni).
 */
import React from "react";
import { BANDS, Gapit, Part, PAL, Pt, R, ap, chain, T, Mat, mstr } from "./kit";

const circ = (x: number, y: number, r: number) => `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 `;
const rect = (x: number, y: number, w: number, h: number) => `M${x},${y} h${w} v${h} h${-w} Z `;

// ===================== MEJA =====================
export const Meja: React.FC<{ x: number; top: number; ground: number; half?: number }> = ({ x, top, ground, half = 230 }) => {
  const H = ground - top;
  const legX = half - 40;
  const leg = (sx: number) =>
    `M${sx - 13},26 L${sx + 13},26 L${sx + 10},${H - 10} L${sx + 16},${H} L${sx - 16},${H} L${sx - 10},${H - 10} Z`;
  return (
    <g transform={`translate(${x},${top})`}>
      <Gapit top={{ x: 0, y: 40 }} bottom={{ x: 10, y: H + 700 }} w={8} />
      <Part
        name="mj-leg"
        d={leg(-legX) + leg(legX) + rect(-legX, H * 0.72, legX * 2, 14)}
        fill={PAL.woodDeep}
        bands={BANDS.wood}
        bandW={1.6}
        perfs={[{ d: `M${-legX + 16},${H * 0.72 + 7} L${legX - 16},${H * 0.72 + 7}`, k: "dot", w: 4, gap: 12 }]}
      />
      <Part
        name="mj-apron"
        lace={{ d: `M${-half + 40},32 L${half - 40},32 L${half - 46},56 L${-half + 46},56 Z`, fine: true }}
        d={`M${-half + 14},24 L${half - 14},24 L${half - 26},64 C${half * 0.4},76 ${-half * 0.4},76 ${-half + 26},64 Z`}
        fill={PAL.wood}
        bands={BANDS.wood}
        bandW={1.8}
        perfs={[
          { d: `M${-half + 40},44 C${-half * 0.4},56 ${half * 0.4},56 ${half - 40},44`, k: "slit", w: 3, len: 8, gap: 7 },
        ]}
        holes={circ(-half * 0.5, 46, 6) + circ(0, 52, 7) + circ(half * 0.5, 46, 6)}
      />
      <Part
        name="mj-top"
        d={`M${-half},2 C${-half + 4},-4 ${half - 4},-4 ${half},2 L${half + 10},14 L${half + 6},26 L${-half - 6},26 L${-half - 10},14 Z`}
        fill={PAL.wood}
        bands={BANDS.wood}
        bandW={1.8}
        perfs={[{ d: `M${-half + 6},15 L${half - 6},15`, k: "dot", w: 3.4, gap: 10 }]}
      />
    </g>
  );
};

// ===================== TEKO =====================
/** titik-titik penting teko (koordinat lokal, alas tengah = 0,0) */
export const KETTLE = {
  grip: { x: -81, y: -52 },
  spout: { x: 105, y: -92 },
  knob: { x: 0, y: -120 },
};
export const kettleMat = (pos: Pt, tilt: number): Mat => chain(T(pos.x, pos.y), R(tilt));
export const kettlePoint = (pos: Pt, tilt: number, local: Pt): Pt => ap(kettleMat(pos, tilt), local.x, local.y);

export const Teko: React.FC<{ pos: Pt; tilt: number }> = ({ pos, tilt }) => (
  <g transform={mstr(kettleMat(pos, tilt))}>
    <Part
      name="tk-handle"
      d="M-44,-84 C-72,-88 -90,-76 -90,-52 C-90,-30 -74,-20 -48,-22 L-48,-34 C-66,-34 -78,-40 -78,-52 C-78,-68 -68,-74 -44,-72 Z"
      fill="#1d3a33"
      bands={["#9fc4a8", "#2c5a4c"]}
      bandW={1.4}
    />
    <Part
      name="tk-spout"
      d="M42,-42 C64,-48 80,-64 92,-88 L104,-98 L108,-89 C98,-80 86,-58 72,-36 C64,-26 56,-22 46,-20 Z"
      fill="url(#wy-blirik)"
      bands={BANDS.green}
      bandW={1.6}
    />
    <Part
      name="tk-body"
      d="M-52,0 C-62,-30 -62,-72 -40,-92 L40,-92 C62,-72 62,-30 52,0 C30,4 -30,4 -52,0 Z"
      fill="url(#wy-blirik)"
      bands={BANDS.green}
      bandW={2.2}
      perfs={[
        { d: "M-46,-12 C-20,-8 20,-8 46,-12", k: "dot", w: 4, gap: 10 },
        { d: "M-40,-80 L40,-80", k: "slit", w: 2.6, len: 6, gap: 6 },
      ]}
      holes={
        [0, 60, 120, 180, 240, 300]
          .map((a) => {
            const r = (a * Math.PI) / 180;
            return circ(Math.cos(r) * 14, -46 + Math.sin(r) * 14, 4.4);
          })
          .join("") + circ(0, -46, 4)
      }
    />
    <Part
      name="tk-lid"
      d="M-36,-90 C-32,-106 32,-106 36,-90 Z M-7,-102 L-5,-116 C-5,-123 5,-123 5,-116 L7,-102 Z"
      fill="#e8f0e0"
      bands={["#2c5a4c"]}
      bandW={1.5}
    />
  </g>
);

// ===================== GELAS =====================
/** level 0..1 isi kopi */
export const Gelas: React.FC<{ x: number; y: number; level: number; ripple: number }> = ({ x, y, level, ripple }) => {
  const h = 112;
  const lv = level * (h - 14);
  const wAt = (yy: number) => 27 + (yy / h) * 7; // dinding melebar ke atas
  const top = -lv - 6;
  return (
    <g transform={`translate(${x},${y})`}>
      {/* lepek */}
      <path d="M-58,4 C-40,-6 40,-6 58,4 C40,12 -40,12 -58,4 Z" fill="url(#wy-gold)" stroke={PAL.ink} strokeWidth={2.4} />
      <g>
        {level > 0.01 ? (
          <g>
            <path
              d={`M${-wAt(6)},-6 L${-wAt(-top)},${top} C${-10},${top - 3 - ripple} ${10},${top + 3 + ripple} ${wAt(-top)},${top} L${wAt(6)},-6 Z`}
              fill="url(#wy-coffee)"
              opacity={0.92}
            />
            <path d={`M${-wAt(-top) + 2},${top} C-10,${top - 3 - ripple} 10,${top + 3 + ripple} ${wAt(-top) - 2},${top}`} fill="none" stroke="#c88a4a" strokeWidth={3} opacity={0.9} />
          </g>
        ) : null}
        <path d={`M-30,0 L-37,${-h} L37,${-h} L30,0 Z`} fill="url(#wy-glass)" stroke="#3a2412" strokeWidth={2.6} strokeLinejoin="round" />
        <path d={`M-24,-10 L-29,${-h + 10}`} stroke="#fffaf0" strokeWidth={4} opacity={0.7} strokeLinecap="round" />
        <path d={`M-37,${-h} L37,${-h}`} stroke="#fff6e0" strokeWidth={3} opacity={0.85} />
      </g>
    </g>
  );
};

// ===================== ALIRAN KOPI =====================
export const AliranKopi: React.FC<{ from: Pt; to: Pt; dir: Pt; f: number; amount: number }> = ({ from, to, dir, f, amount }) => {
  if (amount <= 0.01) return null;
  const c = { x: from.x + dir.x * 22, y: from.y + dir.y * 22 + 16 };
  const q = (t: number): Pt => ({
    x: (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * c.x + t * t * to.x,
    y: (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * c.y + t * t * to.y,
  });
  // pita cairan: lebar menipis ke bawah, sedikit bergoyang
  const N = 16;
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const p = q(t);
    const p2 = q(Math.min(1, t + 0.01));
    const p1 = q(Math.max(0, t - 0.01));
    const tx = p2.x - p1.x;
    const ty = p2.y - p1.y;
    const l = Math.hypot(tx, ty) || 1;
    const w = (6.5 - t * 2.8) * (0.5 + amount * 0.5) + Math.sin(f * 0.9 - t * 9) * 0.8;
    left.push({ x: p.x + (-ty / l) * w, y: p.y + (tx / l) * w });
    right.push({ x: p.x - (-ty / l) * w, y: p.y - (tx / l) * w });
  }
  const ribbon = `M${left.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" L")} L${right
    .reverse()
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" L")} Z`;
  const core = `M${from.x},${from.y} Q${c.x},${c.y} ${to.x},${to.y}`;
  return (
    <g opacity={Math.min(1, amount * 1.6)}>
      <path d={ribbon} fill="#4a200a" opacity={0.88} stroke="#2a1004" strokeWidth={1.2} />
      <path d={core} fill="none" stroke="#b8642a" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} transform="translate(-1.6,0)" />
      {[0, 1, 2].map((i) => {
        const t = ((f * 0.07 + i / 3) % 1) * 0.9;
        const p = q(t);
        return <ellipse key={i} cx={p.x - 1.5} cy={p.y} rx={1.6} ry={4} fill="#ffd9a0" opacity={0.85} />;
      })}
      {/* buih kecil di permukaan */}
      <ellipse cx={to.x} cy={to.y + 2} rx={11 + Math.sin(f * 0.9) * 2} ry={3.4} fill="#d89a5a" opacity={0.8} />
    </g>
  );
};

// ===================== UAP =====================
/** asap uap sebagai bayangan lembut di kelir, naik berkelok */
export const Uap: React.FC<{ x: number; y: number; f: number; strength: number }> = ({ x, y, f, strength }) => {
  if (strength <= 0.01) return null;
  const wisps = [0, 1, 2].map((i) => {
    const t = ((f * 0.9 + i * 34) % 100) / 100; // siklus naik
    const ox = (i - 1) * 12;
    const h = 150;
    const yy = y - t * 70;
    const sway = Math.sin(f * 0.07 + i * 2) * 14;
    const d = `M${x + ox},${yy} C${x + ox - 18 + sway},${yy - h * 0.3} ${x + ox + 22 + sway},${yy - h * 0.55} ${x + ox + sway * 1.4},${yy - h * 0.8} S${x + ox - 10 + sway},${yy - h * 1.05} ${x + ox + 6 + sway * 1.8},${yy - h * 1.2}`;
    const op = Math.sin(t * Math.PI) * strength;
    return { d, op, i };
  });
  return (
    <g filter="url(#wy-blur6)">
      {wisps.map((w) => (
        <g key={w.i} opacity={w.op}>
          <path d={w.d} fill="none" stroke="#2a1a10" strokeWidth={13} strokeLinecap="round" opacity={0.42} />
          <path d={w.d} fill="none" stroke="#fff3d6" strokeWidth={4} strokeLinecap="round" opacity={0.55} transform="translate(-3,2)" />
        </g>
      ))}
    </g>
  );
};

// ===================== WARUNG + PINTU =====================
export const DOOR = { left: 626, right: 896, top: 850, bottom: 1342 };

export const WarungDinding: React.FC = () => {
  const lattice: string[] = [];
  for (let yy = 820; yy < 1330; yy += 26) lattice.push(`M${1000},${yy} L${1026},${yy + 14}`);
  return (
    <g>
      <Gapit top={{ x: 960, y: 760 }} bottom={{ x: 940, y: 2100 }} w={9} />
      <Part
        name="wr-wall"
        d={rect(590, 790, 446, 560)}
        fill="#6a4020"
        bands={BANDS.wood}
        bandW={2}
        holes={rect(DOOR.left, DOOR.top, DOOR.right - DOOR.left, DOOR.bottom - DOOR.top + 20) + rect(928, 900, 76, 120)}
        perfs={[
          // anyaman gedek: sayatan diagonal
          ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((i) => ({
            d: `M592,${800 + i * 30} L${626},${816 + i * 30}`,
            k: "slit" as const,
            w: 2.6,
            len: 7,
            gap: 6,
          })),
          ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => ({
            d: `M912,${1050 + i * 28} L1030,${1064 + i * 28}`,
            k: "slit" as const,
            w: 2.6,
            len: 8,
            gap: 7,
          })),
          { d: "M930,880 L1006,880", k: "dot", w: 4, gap: 10 },
        ]}
        over={
          <g>
            {/* kusen jendela dengan teralis */}
            <path d="M928,900 h76 v120 h-76 Z" fill="none" stroke="url(#wy-gold)" strokeWidth={6} />
            <path d="M953,900 v120 M979,900 v120 M928,960 h76" stroke="#3a2010" strokeWidth={5} />
            <path d={`M${DOOR.left - 6},${DOOR.top - 6} h${DOOR.right - DOOR.left + 12} M${DOOR.left - 6},${DOOR.top - 6} v${DOOR.bottom - DOOR.top + 12} M${DOOR.right + 6},${DOOR.top - 6} v${DOOR.bottom - DOOR.top + 12}`} stroke="url(#wy-gold)" strokeWidth={6} fill="none" />
          </g>
        }
      />
      {/* bangku lincak di depan */}
    </g>
  );
};

export const WarungAtap: React.FC = () => (
  <g>
    <Part
      name="wr-roof"
      d="M548,806 L640,708 L700,646 L896,646 L956,708 L1070,806 C960,816 660,816 548,806 Z"
      fill="#7a2a18"
      lace={{ d: "M700,668 L896,668 L930,700 L666,700 Z", fine: true }}
      bands={BANDS.red}
      bandW={2.4}
      scallop={9}
      perfs={[
        { d: "M600,786 L1020,786", k: "slit", w: 3, len: 10, gap: 8 },
        { d: "M640,752 L980,752", k: "slit", w: 3, len: 10, gap: 8 },
        { d: "M680,716 L940,716", k: "slit", w: 3, len: 10, gap: 8 },
        { d: "M712,680 L884,680", k: "dot", w: 4.2, gap: 12 },
      ]}
      over={<path d="M700,646 L896,646" stroke="url(#wy-gold)" strokeWidth={8} />}
    />
    {/* mustaka di puncak */}
    <Part
      name="wr-mustaka"
      d="M786,650 C780,630 790,612 798,600 C806,612 816,630 810,650 Z M760,650 C766,638 776,636 784,644 L784,650 Z M836,650 C830,638 820,636 812,644 L812,650 Z"
      fill="url(#wy-gold)"
      bands={["#fff3c0"]}
      bandW={1.2}
    />
    {/* papan nama */}
    <Part
      name="wr-sign"
      d={rect(646, 810, 236, 46)}
      fill="#2a160a"
      bands={["#e9b84f", "#7a4a1a"]}
      bandW={1.6}
      over={
        <text x={764} y={842} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={700} fontSize={21} letterSpacing={2} fill="#f2cf6a">
          WARUNG KOPI
        </text>
      }
    />
  </g>
);

/** daun pintu berengsel di kanan; open 0..1 menyempit ke engsel (berputar ke dalam) */
export const DaunPintu: React.FC<{ open: number }> = ({ open }) => {
  const sx = 1 - open * 0.86;
  const W = DOOR.right - DOOR.left;
  const H = DOOR.bottom - DOOR.top;
  const skew = open * 0.08; // tepi bebas sedikit memendek: kesan berputar menjauh
  const shade = open * 0.55;
  return (
    <g transform={`translate(${DOOR.right},${DOOR.top}) matrix(${sx},${-skew},0,1,0,0) translate(${-W},0)`}>
      <Part
        name="wr-door"
        d={rect(0, 0, W, H)}
        lace={{ d: rect(26, H * 0.62, W - 52, H * 0.3), fine: true }}
        fill="#8a5428"
        bands={BANDS.wood}
        bandW={2.2}
        perfs={[
          { d: `M14,${H * 0.42} L${W - 14},${H * 0.42}`, k: "dot", w: 4, gap: 11 },
          { d: `M${W / 2},${H * 0.5} L${W / 2},${H - 20}`, k: "slit", w: 3, len: 10, gap: 8 },
          { d: `M${W * 0.25},${H * 0.5} L${W * 0.25},${H - 20}`, k: "slit", w: 3, len: 10, gap: 8 },
          { d: `M${W * 0.75},${H * 0.5} L${W * 0.75},${H - 20}`, k: "slit", w: 3, len: 10, gap: 8 },
        ]}
        holes={
          // panel atas: bunga teratai berlubang
          [0, 45, 90, 135, 180, 225, 270, 315]
            .map((a) => {
              const r = (a * Math.PI) / 180;
              return circ(W / 2 + Math.cos(r) * 46, H * 0.2 + Math.sin(r) * 46, 9);
            })
            .join("") + circ(W / 2, H * 0.2, 14)
        }
        over={
          <g>
            <circle cx={W / 2} cy={H * 0.2} r={70} fill="none" stroke="url(#wy-gold)" strokeWidth={5} />
            <rect x={10} y={10} width={W - 20} height={H - 20} fill="none" stroke="#3a2010" strokeWidth={4} />
            <circle cx={30} cy={H * 0.32} r={11} fill="none" stroke="url(#wy-brass)" strokeWidth={5} />
            <rect width={W} height={H} fill="#1a0c04" opacity={shade} />
          </g>
        }
      />
    </g>
  );
};

/** ujung bebas daun pintu (tempat tangan mendorong) */
export const doorEdge = (open: number, y: number): Pt => {
  const sx = 1 - open * 0.86;
  const W = DOOR.right - DOOR.left;
  return { x: DOOR.right - W * sx, y: y + open * 0.08 * W * sx };
};

// ===================== LATAR JAUH (bayangan kabur) =====================
export const LatarDesa: React.FC = () => (
  <g fill="#1d1410">
    {/* pohon kelapa */}
    <path d="M120,1352 C126,1200 140,1020 190,860 L204,864 C158,1020 144,1200 142,1352 Z" />
    {[
      [-168, 1],
      [-140, 1],
      [-100, 1],
      [-12, -1],
      [-40, -1],
      [-75, -1],
    ].map(([a, m], i) => (
      <path
        key={i}
        d="M0,0 C50,-34 130,-34 200,30 C206,40 200,52 194,44 C140,-4 70,-10 0,12 Z"
        transform={`translate(198,862) rotate(${a}) scale(1,${m})`}
      />
    ))}
    {/* rumah jauh */}
    <path d="M0,1352 L0,1180 L60,1120 L150,1120 L210,1180 L210,1352 Z" />
    <path d="M300,1352 L300,1220 L350,1172 L430,1172 L480,1220 L480,1352 Z" />
    <path d="M440,1352 C460,1300 500,1280 540,1290 C560,1250 600,1250 610,1300 L610,1352 Z" />
  </g>
);
