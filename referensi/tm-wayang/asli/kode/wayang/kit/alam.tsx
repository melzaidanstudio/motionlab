/**
 * Tempat luar ruangan berukir: sungai (air belakang + air depan bergelombang), tepian, pohon kayon,
 * gelagah, latar hutan jauh (bayangan kabur), percikan air, dan medali angka prada.
 */
import React from "react";
import { BANDS, Gapit, Part, rot } from "./core";
import { circ, leaf, petals, rect } from "./carve";
import { CINZEL } from "./fonts";

const wavePath = (x0: number, x1: number, y: number, amp: number, len: number, phase: number, bottom: number) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1 + 1; x += 20) {
    const yy = y + Math.sin((x / len) * Math.PI * 2 + phase) * amp + Math.sin((x / (len * 0.43)) * Math.PI * 2 - phase * 1.3) * amp * 0.35;
    pts.push(`${x},${yy.toFixed(1)}`);
  }
  return `M${x0},${bottom} L${pts.join(" L")} L${x1},${bottom} Z`;
};

/** air di belakang buaya: pita gelap tipis yang bergelombang pelan */
export const AirBelakang: React.FC<{ x0: number; x1: number; y: number; f: number; id?: string }> = ({ x0, x1, y, f, id = "ab" }) => (
  <Part
    name={id}
    d={wavePath(x0, x1, y - 26, 6, 260, f * 0.05, y + 60)}
    fill="#2a6470"
    bands={["#9fd0c8", "#3f8a90"]}
    bandW={1.6}
    perfs={[{ d: `M${x0 + ((f * 0.6) % 40)},${y - 6} L${x1},${y - 6}`, k: "slit", w: 2.6, len: 18, gap: 22 }]}
  />
);

/**
 * air depan: menutup bagian bawah buaya. Tepi atas bergelombang, ombak keriting prada bergulir,
 * sayatan arus tembus cahaya.
 */
export const AirDepan: React.FC<{ x0: number; x1: number; y: number; f: number; depth?: number; id?: string }> = ({ x0, x1, y, f, depth = 900, id = "ad" }) => {
  const ph = f * 0.07;
  const curls: React.ReactNode[] = [];
  for (let x = x0 + 30; x < x1; x += 120) {
    const xx = x + ((f * 1.2) % 120);
    const yy = y + 34 + Math.sin(xx * 0.02 + ph) * 4;
    curls.push(<path key={x} d={`M${xx - 40},${yy + 6} C${xx - 20},${yy - 10} ${xx + 8},${yy - 12} ${xx + 12},${yy + 2} C${xx + 14},${yy + 10} ${xx + 2},${yy + 12} ${xx - 2},${yy + 4}`} fill="none" stroke="url(#wy-gold)" strokeWidth={4} strokeLinecap="round" />);
  }
  const rows = [70, 120, 180, 250].map((dy, i) => ({
    d: `M${x0 + ((f * (0.8 + i * 0.3)) % 60) - 60},${y + dy} L${x1},${y + dy}`,
    k: "slit" as const,
    w: 3,
    len: 26 + i * 6,
    gap: 30,
  }));
  return (
    <Part
      name={id}
      d={wavePath(x0, x1, y, 7, 320, ph, y + depth)}
      fill="#2f7a86"
      bands={["#d8f2e0", "#7cc4b8", "#3f8f98"]}
      bandW={2}
      perfs={rows}
      lace={{ d: rect(x0, y + 300, x1 - x0, 140), fine: true }}
      over={
        <g>
          {curls}
          <path d={`M${x0},${y + 290} L${x1},${y + 290} M${x0},${y + 450} L${x1},${y + 450}`} stroke="url(#wy-gold)" strokeWidth={5} />
        </g>
      }
    />
  );
};

/** tepian sungai: gundukan tanah berukir, rumput gerigi di atas. side -1 kiri (miring ke kanan), 1 kanan */
export const Tepian: React.FC<{ x: number; y: number; w: number; side: -1 | 1; id: string }> = ({ x, y, w, side, id }) => {
  // lokal: tepi air di x=0, daratan ke arah side
  const d = `M0,40 C${side * 40},10 ${side * 90},0 ${side * 160},-2 L${side * w},-4 L${side * w},700 L${-side * 70},700 Z`;
  const grass: string[] = [];
  for (let i = 0; i < 16; i++) {
    const gx = side * (120 + i * ((w - 140) / 16));
    grass.push(leaf(gx, 0, 26 + (i % 3) * 8, 5, -90 - side * (12 + (i % 2) * 14)));
  }
  return (
    <g transform={`translate(${x},${y})`}>
      <Part
        name={id}
        d={d}
        fill="#6a4020"
        bands={BANDS.wood}
        bandW={2}
        perfs={[
          { d: `M${side * 40},30 L${side * (w - 20)},30`, k: "dot", w: 4.4, gap: 12 },
          { d: `M${side * 60},60 L${side * (w - 20)},60`, k: "slit", w: 2.6, len: 9, gap: 8 },
          { d: `M${side * 80},90 L${side * (w - 20)},90`, k: "slit", w: 2.6, len: 9, gap: 8 },
        ]}
        holes={[0.35, 0.6, 0.85].map((t) => petals(side * w * t, 140, 11)).join("")}
        over={<path d={`M0,40 C${side * 40},10 ${side * 90},0 ${side * 160},-2 L${side * w},-4`} fill="none" stroke="url(#wy-gold)" strokeWidth={5} />}
      />
      <Part name={`${id}-g`} d={grass.join("")} fill="#3a6a3a" bands={["#cfe0a0"]} bandW={1.2} />
    </g>
  );
};

/** gumpalan bergerigi (awan, rumpun daun): satu siluet, tepi berupa busur-busur ke luar */
export const blob = (x: number, y: number, r: number, n = 10) => {
  const pts = Array.from({ length: n }).map((_, k) => rot({ x: r * 0.86, y: 0 }, (k / n) * 360 - 90));
  const br = r * 0.86 * Math.sin(Math.PI / n) * 1.25;
  return (
    `M${(x + pts[0].x).toFixed(1)},${(y + pts[0].y).toFixed(1)} ` +
    pts.map((_, k) => {
      const q = pts[(k + 1) % n];
      return `A${br.toFixed(1)},${br.toFixed(1)} 0 0 1 ${(x + q.x).toFixed(1)},${(y + q.y).toFixed(1)}`;
    }).join(" ") +
    " Z"
  );
};

/** pohon kayon kecil: batang meliuk, dahan melingkar, rumpun daun berlubang. sway derajat */
export const Pohon: React.FC<{ x: number; y: number; s?: number; sway?: number; id: string; flip?: boolean }> = ({ x, y, s = 1, sway = 0, id, flip }) => {
  const clumps = [
    { x: 0, y: -720, r: 150 },
    { x: -150, y: -560, r: 110 },
    { x: 140, y: -540, r: 115 },
    { x: -40, y: -470, r: 95 },
    { x: 60, y: -860, r: 90 },
  ];
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) rotate(${sway},0,0)`}>
      <Gapit top={{ x: 10, y: -700 }} bottom={{ x: 20, y: 900 }} w={9} />
      <Part
        name={`${id}-trunk`}
        d="M-34,0 C-30,-120 -10,-260 -24,-400 C-30,-470 -12,-560 4,-640 L22,-636 C10,-560 0,-470 10,-400 C24,-260 30,-120 40,0 Z M-12,-420 C-60,-460 -110,-480 -150,-540 L-140,-548 C-100,-500 -50,-480 -6,-446 Z M12,-430 C60,-460 100,-490 140,-530 L148,-520 C110,-476 70,-446 18,-410 Z"
        fill="#5a3418"
        bands={BANDS.wood}
        bandW={1.8}
        perfs={[
          { d: "M4,-20 C8,-140 18,-260 6,-400", k: "slit", w: 3, len: 10, gap: 9 },
          { d: "M-8,-60 L20,-60 M-8,-200 L22,-200", k: "dot", w: 4, gap: 10 },
        ]}
      />
      {clumps.map((c, i) => {
        const holes =
          Array.from({ length: 7 })
            .map((_, k) => {
              const p = rot({ x: c.r * 0.55, y: 0 }, k * 51 + i * 20);
              return leaf(c.x + p.x * 0.9, c.y + p.y * 0.9, c.r * 0.34, c.r * 0.09, k * 51 + i * 20 + 90);
            })
            .join("") + petals(c.x, c.y, c.r * 0.2);
        const d = blob(c.x, c.y, c.r, 11);
        return (
          <Part
            key={i}
            name={`${id}-c${i}`}
            d={d}
            fill={i % 2 ? "#2f6a4a" : "#3a7a42"}
            bands={BANDS.green}
            bandW={1.8}
            holes={holes}
            perfs={[{ d: circ(c.x, c.y, c.r * 0.62), k: "dot", w: 4, gap: 11 }]}
            over={<circle cx={c.x} cy={c.y} r={c.r * 0.88} fill="none" stroke="url(#wy-gold)" strokeWidth={3} opacity={0.8} />}
          />
        );
      })}
    </g>
  );
};

/** gelagah (ilalang tepi air), bergoyang */
export const Gelagah: React.FC<{ x: number; y: number; f: number; n?: number; id: string; s?: number }> = ({ x, y, f, n = 6, id, s = 1 }) => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = -90 + (i - n / 2) * 9 + Math.sin(f * 0.05 + i) * 4;
    const len = 150 + ((i * 37) % 60);
    d += leaf((i - n / 2) * 8, 0, len, 6, a);
  }
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Part name={id} d={d} fill="#4a6a2a" bands={["#e0d890", "#7a9a4a"]} bandW={1.2} />
    </g>
  );
};

/** latar hutan & bukit jauh: siluet polos, dipakai di bawah blur + opasitas rendah */
export const LatarHutan: React.FC<{ y: number; x0?: number; x1?: number }> = ({ y, x0 = -600, x1 = 2900 }) => {
  const trees: string[] = [];
  for (let x = x0; x < x1; x += 90) {
    const h = 140 + ((x * 7919) % 120);
    trees.push(`M${x},${y} C${x + 10},${y - h * 0.6} ${x + 30},${y - h} ${x + 45},${y - h} C${x + 60},${y - h} ${x + 80},${y - h * 0.6} ${x + 90},${y} Z`);
  }
  return (
    <g fill="#1d1410">
      <path d={`M${x0},${y + 40} C${x0 + 400},${y - 420} ${x0 + 900},${y - 380} ${x0 + 1300},${y - 120} C${x0 + 1700},${y - 460} ${x0 + 2300},${y - 420} ${x1},${y - 60} L${x1},${y + 40} Z`} opacity={0.6} />
      <path d={trees.join(" ")} />
    </g>
  );
};

/** percikan: tetes berukir terlempar parabola. t 0..1 */
export const Cipratan: React.FC<{ x: number; y: number; t: number; n?: number; seed?: number; spread?: number }> = ({ x, y, t, n = 7, seed = 1, spread = 1 }) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <g opacity={1 - t * t}>
      {Array.from({ length: n }).map((_, i) => {
        const a = -150 + (i / (n - 1)) * 120 + ((seed * 37 + i * 13) % 17) - 8;
        const v = (90 + ((seed * 53 + i * 29) % 70)) * spread;
        const r = (a * Math.PI) / 180;
        const px = x + Math.cos(r) * v * t;
        const py = y + Math.sin(r) * v * t + 260 * t * t;
        const sz = 6 + ((i * 7) % 6);
        return <path key={i} d={leaf(px, py, sz * 2.2, sz * 0.7, a + 180)} fill="#bfe6e0" stroke="#1d4a58" strokeWidth={2} />;
      })}
    </g>
  );
};

/** medali angka prada: muncul memantul (t 0..1) */
export const Angka: React.FC<{ x: number; y: number; n: string; t: number; id: string; r?: number }> = ({ x, y, n, t, id, r = 46 }) => {
  if (t <= 0) return null;
  const k = t < 0.6 ? (t / 0.6) * 1.15 : 1.15 - ((t - 0.6) / 0.4) * 0.15;
  return (
    <g transform={`translate(${x},${y - t * 16}) scale(${k})`}>
      <Part
        name={id}
        d={circ(0, 0, r) + `M${-r * 0.3},${-r * 0.92} L0,${-r * 1.35} L${r * 0.3},${-r * 0.92} Z`}
        fill="#7a1a10"
        bands={["#fff0b8", "#e9b84f", "#a8681c"]}
        bandW={2.6}
        scallop={6}
        perfs={[{ d: circ(0, 0, r * 0.78), k: "dot", w: 3.4, gap: 9 }]}
        over={
          <text x={0} y={r * 0.34} textAnchor="middle" fontFamily={CINZEL} fontWeight={700} fontSize={r * 1.02} fill="#ffe7a0" stroke="#3a1006" strokeWidth={1.5}>
            {n}
          </text>
        }
      />
    </g>
  );
};



/** awan mega mendung: gumpalan bergerigi dengan pita sunggingan berlapis ke dalam + ujung keriting prada */
export const Awan: React.FC<{ x: number; y: number; w: number; id: string; flip?: boolean }> = ({ x, y, w, id, flip }) => {
  const r = w * 0.5;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -1 : 1},0.5)`}>
      <Part
        name={id}
        d={blob(0, 0, r, 9)}
        fill="#f4f1e2"
        bands={["#d6e6ea", "#a4c4d6", "#6c94ba", "#34557f"]}
        bandW={w * 0.026}
        holes={petals(-r * 0.25, 0, r * 0.14) + circ(r * 0.3, -r * 0.05, r * 0.06)}
        perfs={[{ d: circ(0, 0, r * 0.42), k: "dot", w: 6, gap: 16 }]}
        over={<path d={`M${r * 0.55},${r * 0.25} c${r * 0.2},${-r * 0.05} ${r * 0.28},${-r * 0.3} ${r * 0.12},${-r * 0.4} c${-r * 0.12},${-r * 0.06} ${-r * 0.2},${r * 0.08} ${-r * 0.1},${r * 0.16}`} fill="none" stroke="url(#wy-gold)" strokeWidth={8} strokeLinecap="round" />}
      />
    </g>
  );
};

/** burung berukir terbang (sayap mengepak), menghadap kanan; flip untuk ke kiri */
export const Burung: React.FC<{ x: number; y: number; f: number; id: string; s?: number; flip?: boolean }> = ({ x, y, f, id, s = 1, flip }) => {
  const flap = Math.sin(f * 0.55) * 34;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <g transform={`rotate(${-flap - 10},-4,-6)`}>
        <Part name={`${id}-w2`} d="M-4,-6 C-20,-40 -50,-58 -76,-60 C-60,-44 -40,-20 -20,-2 Z" fill="#5a2a18" bands={["#c8783a"]} bandW={1.2} />
      </g>
      <Part
        name={`${id}-b`}
        d="M-46,-4 C-30,-16 0,-18 24,-12 C34,-18 46,-18 52,-10 L64,-8 L52,-4 C46,4 30,8 10,8 C-10,8 -30,6 -46,-4 Z M-46,-4 L-70,-14 L-64,0 L-72,10 Z"
        fill="#a0461e"
        bands={["#f6c46a", "#d8662c"]}
        bandW={1.3}
        perfs={[{ d: "M-30,-2 L20,-4", k: "dot", w: 3, gap: 8 }]}
        over={<circle cx={40} cy={-11} r={2.4} fill="#1c0f08" />}
      />
      <g transform={`rotate(${flap},0,-8)`}>
        <Part
          name={`${id}-w1`}
          d="M0,-8 C-14,-46 -44,-70 -80,-76 C-66,-56 -46,-28 -24,-4 Z"
          fill="#c4602a"
          bands={["#ffe0a0", "#e08a40"]}
          bandW={1.4}
          perfs={[{ d: "M-10,-14 C-24,-40 -44,-56 -64,-64", k: "slit", w: 2.2, len: 5, gap: 5 }]}
        />
      </g>
    </g>
  );
};
