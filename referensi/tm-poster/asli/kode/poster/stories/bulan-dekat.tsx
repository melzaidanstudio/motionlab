/**
 * CERITA CONTOH: "Gimana kalau Bulan dua kali lebih dekat?" (32 detik, 966 frame, VO terpisah).
 * Poster: 1 hook kota + Bulan raksasa (sudah bergerak di frame 0) -> 2 layar terbelah -> 3 pelabuhan, air memanjat
 * tiang ukur, ombak pecah -> 4 dinding air menelan plaza -> 5 Bumi purba -> 6 diagram jarak -> 7 penggaris 3,8 cm +
 * kuku -> 8 kota dengan Bulan kecil + kotak chat + CTA.
 * Waktu judul (`at`) = onset kata di VO. Ganti VO? Geser `at` dan CUTS saja.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { CloudBands, Stars, Streaks } from "../kit/atmosphere";
import { Earth, Moon } from "../kit/celestial";
import { ChatBox, CloseShade, Cta } from "../kit/closing";
import { Frame, ZoomStage, camT } from "../kit/frame";
import { CityPoster } from "../kit/kota";
import { Embers, ForeRocks, Sea, Volcano } from "../kit/landscape";
import { H, SANS, SERIF, SKY, W, hash, skyOf } from "../kit/palette";
import { Boat, Crane, Ruler, RulerDefs } from "../kit/props";
import { SplitScreen } from "../kit/split";
import { Billing, GoldText, Label, Titles, type TitleBlock } from "../kit/text";
import { crestPts, wavyEdge } from "../kit/water";

export const CERITA_FRAMES = 966;
// pergantian shot (zoom-through): split, pelabuhan, kota banjir, Bumi purba, diagram jarak, penggaris+kuku, kota akhir
const CUTS = [108, 194, 326, 400, 532, 606, 762];
const NAIL = 709; // dorong kamera ke kuku
const CHAT = 806; // kotak chat: prompt diketik
const CTA = 856; // ajakan

/* ------------------------------------------------ poster 2: split SEKARANG vs 2X LEBIH DEKAT (bulan raksasa mendominasi) */

const SPLIT_BOT = 28; // % lebar di bawah

const SplitPoster: React.FC<{ f: number }> = ({ f }) => {
  const S = CUTS[0];
  const grow = ramp(f, 146, 178, Easing.bezier(0.3, 0, 0.2, 1));
  const push = ramp(f, S, CUTS[1] + 4, Easing.linear);
  const lbl = ramp(f, S + 4, S + 14);
  const x2 = (SPLIT_BOT / 100) * W;
  return (
    <SplitScreen
      topPct={36}
      botPct={SPLIT_BOT}
      right={<CityPoster f={f} mr={lerp(400, 480, grow) + Math.sin(f * 0.08) * 2} mx={650} my={1000} bright={0.15 + 0.3 * grow} dark={0} push={push} flare={0} />}
      left={<CityPoster f={f + 200} mr={58} mx={170} my={840} bright={0} dark={0.35} push={push} flare={0} />}
    >
      {/* label di tanah gelap, jauh dari Bulan dan monumen */}
      <Label text="SEKARANG" x={0} y={1730} w={x2 - 10} o={lbl} />
      <div style={{ position: "absolute", left: x2 + 40, right: 0, top: 1720, textAlign: "center", opacity: lbl }}>
        <GoldText text="2X LEBIH DEKAT" size={64} scale={1 + 0.12 * (1 - ramp(f, 146, 160, Easing.out(Easing.cubic)))} />
      </div>
    </SplitScreen>
  );
};

/* ------------------------------------------------ twist (a): Bumi purba, Bulan raksasa di atas laut vulkanik */

const PrimevalPoster: React.FC<{ f: number }> = ({ f }) => {
  const S = CUTS[3];
  const push = ramp(f, S, CUTS[4] + 4, Easing.linear);
  const cam = (k: number, dy: number) => camT(push, k, dy, 1250);
  const PH = 1290; // horizon
  return (
    <Frame f={f} sky={SKY.ember}>
      <defs>
        <linearGradient id="primSea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A2E46" />
          <stop offset="0.35" stopColor="#3A1430" />
          <stop offset="1" stopColor="#12050F" />
        </linearGradient>
      </defs>
      <g transform={cam(0.3, 10)}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
        <Stars f={f} o={0.6} />
      </g>
      <g transform={cam(0.6, 6)}>
        <Moon f={f} cx={540} cy={1140} r={500} bright={0.5} />
      </g>
      <g transform={cam(0.85, 2)}>
        <Volcano f={f} x={170} w={320} h={300} seed={3} fill="#2A0C22" horizon={PH} />
        <Volcano f={f} x={930} w={260} h={230} seed={9} fill="#240A1E" horizon={PH} />
        <Volcano f={f} x={620} w={160} h={120} seed={17} fill="#33102A" horizon={PH} />
      </g>
      <g transform={cam(1.0, 0)}>
        <Sea f={f} top={PH} reflW={560} fill="url(#primSea)" />
      </g>
      <g transform={cam(1.3, -6)}>
        <ForeRocks />
      </g>
      <Embers f={f} />
    </Frame>
  );
};

/* ------------------------------------------------ twist (b): diagram jarak Bumi-Bulan yang merenggang */

const DiagramPoster: React.FC<{ f: number }> = ({ f }) => {
  const S = CUTS[4];
  const go = ramp(f, S + 8, CUTS[5] + 2, Easing.inOut(Easing.cubic));
  const ex = 220;
  const ey = 1180;
  const er = 150;
  const d = lerp(330, 700, go);
  const mx = ex + d;
  const mr = lerp(70, 54, go);
  const y = ey;
  return (
    <Frame f={f} sky={skyOf(0, 1)}>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#sky)" />
      <Stars f={f} o={1} />
      <g transform={`translate(0 ${-200}) scale(1)`}>
        {Array.from({ length: 50 }, (_, i) => (
          <circle key={i} cx={hash(i * 11.3) * W} cy={900 + hash(i * 6.1) * 900} r={0.8 + hash(i) * 1.6} fill="#FFF3F6" opacity={0.3 + 0.5 * hash(i * 2.2)} />
        ))}
      </g>
      {/* orbit ring growing with the distance */}
      <ellipse cx={ex} cy={y} rx={d} ry={d * 0.22} fill="none" stroke="#C9A0D8" strokeWidth={2.5} strokeDasharray="10 12" opacity={0.45} />
      {/* earth */}
      <Earth f={f} cx={ex} cy={ey} r={er} />
      <Moon f={f} cx={mx} cy={y} r={mr} bright={0.2} />
      {/* distance arrow */}
      <g opacity={ramp(f, S + 4, S + 12)}>
        <line x1={ex + er + 16} y1={y + 210} x2={mx - 10} y2={y + 210} stroke="#F8D98E" strokeWidth={5} />
        <polygon points={`${ex + er + 6},${y + 210} ${ex + er + 30},${y + 198} ${ex + er + 30},${y + 222}`} fill="#F8D98E" />
        <polygon points={`${mx},${y + 210} ${mx - 24},${y + 198} ${mx - 24},${y + 222}`} fill="#F8D98E" />
        <line x1={ex + er + 6} y1={y + 180} x2={ex + er + 6} y2={y + 240} stroke="#F8D98E" strokeWidth={3} opacity={0.7} />
        <line x1={mx} y1={y + 180} x2={mx} y2={y + 240} stroke="#F8D98E" strokeWidth={3} opacity={0.7} />
        <text x={(ex + er + mx) / 2} y={y + 290} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={40} letterSpacing="0.2em" fill="#FFEBD0">
          JARAK
        </text>
      </g>
      <text x={ex} y={ey + er + 110} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={34} letterSpacing="0.15em" fill="#BFD8FF" opacity={0.9}>
        BUMI
      </text>
      <text x={mx} y={y - 110} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={34} letterSpacing="0.15em" fill="#FFEBD0" opacity={0.9}>
        BULAN
      </text>
    </Frame>
  );
};

/* ------------------------------------------------ twist (c): kuku di samping penggaris, 3,8 cm */

const RulerPoster: React.FC<{ f: number }> = ({ f }) => {
  const S = CUTS[5];
  const sweep = ramp(f, 628, 664, Easing.inOut(Easing.cubic));
  // push-in to the nail on "secepat kukumu tumbuh" (709)
  const zin = ramp(f, NAIL, NAIL + 16, Easing.inOut(Easing.cubic));
  const sc = 1 + 1.3 * zin + 0.04 * ramp(f, S, CUTS[6], Easing.linear);
  const fx = 820; // nail tip area
  const fy = 1080;
  const grow = ramp(f, NAIL + 10, CUTS[6], Easing.inOut(Easing.sin)) * 16;
  const ry = 1240;
  return (
    <Frame f={f} sky={skyOf(0, 0.8)}>
      <defs>
        <radialGradient id="spot" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#6A3C66" />
          <stop offset="1" stopColor="#1A0A20" />
        </radialGradient>
        <RulerDefs />
        <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2B9A6" />
          <stop offset="0.6" stopColor="#D88E80" />
          <stop offset="1" stopColor="#9A5662" />
        </linearGradient>
        <linearGradient id="nailG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F6C8C0" />
          <stop offset="1" stopColor="#FFE6E0" />
        </linearGradient>
      </defs>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#spot)" />
      <g transform={`translate(${fx} ${fy}) scale(${sc}) translate(${-fx} ${-fy})`}>
        {/* table sheen */}
        <ellipse cx={540} cy={1250} rx={700} ry={260} fill="#FFB98A" opacity={0.12} filter="url(#b40)" />
        {/* ruler */}
        <Ruler y={ry} mark={3.8} sweep={sweep} />
        {/* finger lying above the ruler, nail tip near the 3,8 mark */}
        <g>
          <path d={`M-120,${fy - 120} L${fx - 120},${fy - 120} Q${fx + 20},${fy - 118} ${fx + 30},${fy - 10} Q${fx + 20},${fy + 100} ${fx - 120},${fy + 104} L-120,${fy + 104} Z`} fill="url(#skin)" />
          {[300, 560].map((x) => (
            <path key={x} d={`M${x},${fy - 100} q-14,100 0,190`} stroke="#9A5662" strokeWidth={4} fill="none" opacity={0.45} />
          ))}
          {/* nail */}
          <path d={`M${fx - 190},${fy - 92} L${fx - 40},${fy - 92} Q${fx + 4 + grow},${fy - 80} ${fx + 8 + grow},${fy - 10} Q${fx + 4 + grow},${fy + 60} ${fx - 40},${fy + 72} L${fx - 190},${fy + 72} Q${fx - 214},${fy - 10} ${fx - 190},${fy - 92} Z`} fill="url(#nailG)" />
          <path d={`M${fx - 190},${fy - 92} Q${fx - 214},${fy - 10} ${fx - 190},${fy + 72} Q${fx - 160},${fy - 10} ${fx - 190},${fy - 92} Z`} fill="#FFFFFF" opacity={0.6} />
          {/* white free edge, grows */}
          <path d={`M${fx - 40},${fy - 92} Q${fx + 4 + grow},${fy - 80} ${fx + 8 + grow},${fy - 10} Q${fx + 4 + grow},${fy + 60} ${fx - 40},${fy + 72} Q${fx - 4},${fy - 10} ${fx - 40},${fy - 92} Z`} fill="#FFFDF8" />
          <path d={`M${fx - 150},${fy - 70} Q${fx - 60},${fy - 76} ${fx - 30},${fy - 50}`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.6} />
          {/* growth glow */}
          <ellipse cx={fx + grow} cy={fy - 10} rx={40} ry={90} fill="#F8D98E" opacity={0.35 * zin} filter="url(#b18)" />
        </g>
      </g>
      <rect width={W} height={H} fill="url(#vignette)" />
    </Frame>
  );
};

/* ------------------------------------------------ poster 3: pasang naik, air merayap ke pelabuhan */

const HZ = 1150;
const EDGE = 1500;

const HarbourPoster: React.FC<{ f: number }> = ({ f }) => {
  const S = CUTS[1];
  const E = CUTS[2];
  const push = ramp(f, S, E + 4, Easing.linear);
  const rise = ramp(f, S + 4, 298, Easing.inOut(Easing.sin)); // tarikan 8x: air memanjat tiang ukur
  const crest = Math.sin(Math.min(1, Math.max(0, (f - 296) / 56)) * Math.PI); // dinding ombak naik lalu pecah
  const creep = ramp(f, 312, E, Easing.out(Easing.cubic)); // air menerjang dermaga sampai ke kamera
  const surge = Math.max(crest, Math.sin(Math.min(1, Math.max(0, (f - 308) / 30)) * Math.PI));
  const shake = surge * 7;
  const sx = Math.sin(f * 2.1) * shake;
  const sy = Math.cos(f * 2.7) * shake * 0.7;
  const cam = (k: number, dy: number) => `translate(${sx * k} ${sy * k}) ${camT(push, k, dy, 1300)}`;
  const mr = 360;
  const my = 960;
  const creepY = EDGE + creep * 480;
  // tiang dermaga kayu kanan; tiang paling depan punya tanda ukur
  const piles = [
    { x: 760, top: 1300, bot: 1440, w: 14 },
    { x: 860, top: 1320, bot: 1470, w: 18 },
  ];
  const wl = (p: { top: number; bot: number }) => p.bot - rise * (p.bot - p.top) * 0.55 + Math.sin(f * 0.1 + p.top) * 2;
  const gauge = { x: 940, top: 1170, bot: 1500, w: 46 };
  const gaugeW = gauge.bot - 12 - rise * 250 - creep * 60 + Math.sin(f * 0.12) * (4 + 10 * rise);
  return (
    <Frame f={f} sky={skyOf(0.35)} wash={0.3}>
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A85A86" />
          <stop offset="0.3" stopColor="#5A3360" />
          <stop offset="1" stopColor="#1C0F26" />
        </linearGradient>
        <linearGradient id="quay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A5878" />
          <stop offset="0.35" stopColor="#4A3050" />
          <stop offset="1" stopColor="#1A0D22" />
        </linearGradient>
        <linearGradient id="sheet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C07AA6" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#7A4682" stopOpacity="0.93" />
          <stop offset="1" stopColor="#3A1E4E" stopOpacity="0.92" />
        </linearGradient>
      </defs>
      <g transform={cam(0.3, 10)}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
        <Stars f={f} o={0.7} />
        <ellipse cx={540} cy={HZ} rx={900} ry={260} fill="#FFB37A" opacity={0.5} filter="url(#b40)" />
      </g>
      <g transform={cam(0.5, 14)}>
        <Streaks f={f + 900} o={0.55} />
      </g>
      <g transform={cam(0.7, 6)}>
        <Moon f={f} cx={540} cy={my} r={mr} bright={0.4} />
        <CloudBands f={f + 300} y0={820} o={0.24} />
      </g>
      <g transform={cam(0.85, 3)}>
        {/* far shore: container stacks + cranes left, breakwater + lighthouse right */}
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={-20 + i * 34} y={HZ - 22 - (i % 3) * 14} width={32} height={22 + (i % 3) * 14} fill={i % 2 ? "#3A2048" : "#452656"} />
        ))}
        <Crane x={70} s={0.8} f={f} seed={1} />
        <Crane x={250} s={0.62} f={f} seed={2} />
        <rect x={700} y={HZ - 10} width={400} height={10} fill="#2B1638" />
        <g transform={`translate(960 ${HZ - 10})`}>
          <polygon points="-16,0 16,0 10,-120 -10,-120" fill="#EADBD8" />
          <polygon points="0,0 16,0 10,-120 0,-120" fill="#9B7896" />
          <rect x={-8} y={-78} width={16} height={10} fill="#C04A5A" />
          <rect x={-8} y={-40} width={16} height={10} fill="#C04A5A" />
          <rect x={-14} y={-140} width={28} height={20} fill="#3A2048" />
          <circle cx={0} cy={-130} r={8} fill="#FFF6DA" />
          <g style={{ mixBlendMode: "screen" }} opacity={0.5}>
            <polygon
              points={`0,-130 ${Math.cos(f * 0.05) * 700},${-130 - 40} ${Math.cos(f * 0.05) * 700},${-130 + 40}`}
              fill="#FFF1D2"
              opacity={0.35 * Math.abs(Math.cos(f * 0.05))}
              filter="url(#b6)"
            />
            <circle cx={0} cy={-130} r={40} fill="url(#glow)" />
          </g>
        </g>
      </g>
      <g transform={cam(1.0, 0)}>
        {/* the sea */}
        <rect x={-100} y={HZ} width={W + 200} height={EDGE - HZ + 20} fill="url(#sea)" />
        {Array.from({ length: 22 }, (_, i) => {
          const y = HZ + 4 + Math.pow(i / 22, 1.4) * (EDGE - HZ);
          const wv = mr * (1.1 - i * 0.02) * (0.6 + 0.4 * hash(i * 3 + Math.floor(f / 4)));
          return <rect key={i} x={540 - wv / 2 + Math.sin(f * 0.2 + i) * 12} y={y} width={wv} height={2.5 + i * 0.15} fill="#FFE7D2" opacity={0.6 - i * 0.02} />;
        })}
        {Array.from({ length: 8 }, (_, i) => {
          const ph = ((f * (1.2 + surge * 1.5) + i * 12) % 96) / 96;
          const y = HZ + Math.pow(ph, 1.6) * (EDGE - HZ);
          const o = Math.sin(ph * Math.PI) * (0.4 + 0.6 * rise);
          return <rect key={i} x={-20} y={y} width={W + 40} height={1.5 + 4 * ph} fill="#FFD7E6" opacity={o * 0.6} filter="url(#b2)" style={{ mixBlendMode: "screen" }} />;
        })}
        <Boat x={300} y={1330 - rise * 60 + Math.sin(f * 0.13) * 8 * rise} s={0.75} f={f} seed={1} />
        <Boat x={560} y={1410 - rise * 80 + Math.sin(f * 0.11 + 1) * 10 * rise} s={1.05} f={f} seed={4} />
        {/* wooden jetty with a tide gauge pile */}
        <polygon points="700,1290 1100,1290 1100,1345 700,1300" fill="#2A1636" />
        <rect x={700} y={1286} width={400} height={5} fill="#FFC9B8" opacity={0.45} />
        {piles.map((p, i) => {
          const y = wl(p);
          return (
            <g key={i}>
              <rect x={p.x - p.w / 2} y={p.top} width={p.w} height={Math.max(0, y - p.top)} fill="#3A2048" />
              <rect x={p.x - p.w / 2} y={p.top} width={p.w * 0.35} height={Math.max(0, y - p.top)} fill="#FFC9B8" opacity={0.3} />
              <ellipse cx={p.x} cy={y} rx={p.w * 1.6} ry={3} fill="#FFE0EA" opacity={0.7} />
            </g>
          );
        })}
      </g>
      <g transform={cam(1.15, -2)}>
        {/* tide gauge post: the water climbs its marks */}
        <rect x={gauge.x - gauge.w / 2} y={gauge.top} width={gauge.w} height={Math.max(0, gaugeW - gauge.top)} fill="#EADBD8" />
        <rect x={gauge.x} y={gauge.top} width={gauge.w / 2} height={Math.max(0, gaugeW - gauge.top)} fill="#9B7896" />
        <rect x={gauge.x - gauge.w / 2 - 6} y={gauge.top - 14} width={gauge.w + 12} height={16} fill="#3A2048" />
        {Array.from({ length: 13 }, (_, k) => {
          const y = gauge.top + 20 + k * 24;
          return y < gaugeW - 4 ? <rect key={k} x={gauge.x - gauge.w / 2} y={y} width={k % 2 ? gauge.w * 0.55 : gauge.w} height={7} fill={k % 4 === 0 ? "#C04A5A" : "#3A2048"} /> : null;
        })}
        <ellipse cx={gauge.x} cy={gaugeW} rx={gauge.w * 1.5} ry={5} fill="#FFE0EA" opacity={0.85} />
        <ellipse cx={gauge.x} cy={gaugeW + 3} rx={gauge.w * 2.6} ry={8} fill="none" stroke="#FFE0EA" strokeWidth={2} opacity={0.4 + 0.3 * Math.sin(f * 0.2)} />
      </g>
      <g transform={cam(1.3, -6)}>
        {/* the near quay: camera stands on it */}
        <rect x={-100} y={EDGE} width={W + 200} height={H} fill="url(#quay)" />
        <rect x={-100} y={EDGE - 2} width={W + 200} height={8} fill="#F3E0C8" opacity={0.75} />
        <g stroke="#8A6A8C" strokeOpacity={0.25} strokeWidth={2}>
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1={540 + (i - 5) * 120} y1={EDGE} x2={540 + (i - 5) * 420} y2={H} />
          ))}
          {[1560, 1650, 1780].map((y) => (
            <line key={y} x1={-100} y1={y} x2={W + 100} y2={y} />
          ))}
        </g>
        {/* bollards */}
        {[
          [200, 1560, 1],
          [860, 1590, 1.15],
        ].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x={-20} y={-40} width={40} height={44} rx={6} fill="#1E0F28" />
            <rect x={-28} y={-48} width={56} height={14} rx={6} fill="#2A1636" />
            <rect x={-28} y={-48} width={56} height={4} rx={2} fill="#FFC9B8" opacity={0.5} />
          </g>
        ))}
        {/* lamp posts */}
        {[60, 1020].map((x, i) => (
          <g key={i}>
            <rect x={x - 5} y={1290} width={10} height={360} fill="#1E0F28" />
            <rect x={x - 26} y={1282} width={52} height={10} rx={4} fill="#1E0F28" />
            <circle cx={x} cy={1296} r={70} fill="url(#glow)" opacity={0.8} />
            <ellipse cx={x} cy={1650} rx={120} ry={22} fill="url(#pool)" opacity={0.7} />
          </g>
        ))}
        {/* wall of water rising over the quay edge, then breaking toward camera */}
        {crest > 0.01 && (
          <g>
            <path d={`M-100,${EDGE + 10} L${W + 100},${EDGE + 10} ${crestPts(f, crest, EDGE)} Z`} fill="url(#sheet)" />
            <path d={`M${W + 100},${EDGE} ${crestPts(f, crest, EDGE)}`} fill="none" stroke="#FFF4F6" strokeWidth={14} opacity={0.9 * crest} filter="url(#b6)" />
          </g>
        )}
        {/* the water sheet sweeping over the quay */}
        {creep > 0.002 && (
          <g>
            <path d={`M-100,${EDGE} L${W + 100},${EDGE} ${wavyEdge(f, creepY)} Z`} fill="url(#sheet)" />
            <rect x={440} y={EDGE + 6} width={200} height={Math.max(0, creepY - EDGE - 10)} fill="#FFE7D2" opacity={0.35} filter="url(#b6)" />
            {Array.from({ length: 9 }, (_, k) => {
              const ph = ((f * 0.8 + k * 11) % 99) / 99;
              const y = EDGE + ph * (creepY - EDGE);
              return <rect key={k} x={-100} y={y} width={W + 200} height={2 + ph * 3} fill="#FFE6F0" opacity={0.35 * Math.sin(ph * Math.PI)} filter="url(#b2)" />;
            })}
            <path d={`M${W + 100},${creepY} ${wavyEdge(f, creepY)}`} fill="none" stroke="#FFF1F4" strokeWidth={5} opacity={0.85} filter="url(#b2)" />
          </g>
        )}
        {/* spray along the quay edge during the surge */}
        {surge > 0.01 &&
          Array.from({ length: 70 }, (_, i) => {
            const x = hash(i * 3.3) * W;
            const ph = ((f - 296) * 0.045 + hash(i * 7.1)) % 1;
            const base = lerp(EDGE, creepY, hash(i * 1.7) * 0.6);
            const y = base - crest * 220 * hash(i * 4.4) - Math.sin(ph * Math.PI) * (80 + hash(i) * 260) * surge;
            const r = 3 + hash(i * 2.2) * 9;
            return <circle key={i} cx={x} cy={y} r={r} fill="#FFF1F4" opacity={0.75 * surge} filter={r > 8 ? "url(#b2)" : undefined} />;
          })}
        <rect x={-100} y={-200} width={W + 200} height={H + 400} fill="#FFE6F0" opacity={0.12 * crest} style={{ mixBlendMode: "screen" }} />
      </g>
    </Frame>
  );
};

/** Judul per poster; `at` = frame onset kata di VO. */
const TITLES: TitleBlock[] = [
  {
    // judul kunci utuh dari frame 0
    from: 0,
    to: CUTS[0],
    lines: [
      { text: "BULAN 2X", at: -30, size: 170, grad: "gold" },
      { text: "LEBIH DEKAT?", at: -30, size: 120, grad: "gold" },
    ],
  },
  {
    from: CUTS[0],
    to: CUTS[1],
    lines: [
      { text: "BULAN AKAN TAMPAK", at: 113, size: 62, grad: "cream" },
      { text: "DUA KALI", at: 148, size: 150, grad: "gold" },
      { text: "LEBIH BESAR", at: 173, size: 112, grad: "gold" },
    ],
  },
  {
    from: CUTS[1],
    to: CUTS[2],
    lines: [
      { text: "TARIKAN PASANG SURUT", at: 199, size: 62, grad: "cream", spacing: 0.06 },
      { text: "±8X", at: 263, size: 190, grad: "gold", spacing: 0.03 },
      { text: "LEBIH KUAT", at: 302, size: 120, grad: "gold" },
    ],
  },
  {
    from: CUTS[2],
    to: CUTS[3],
    lines: [
      { text: "AIR LAUT MENERJANG", at: 332, size: 62, grad: "cream", spacing: 0.06 },
      { text: "MASUK KE KOTA", at: 356, size: 120, grad: "gold" },
    ],
  },
  {
    from: CUTS[3],
    to: 472,
    lines: [
      { text: "FAKTANYA,", at: 407, size: 80, grad: "cream" },
      { text: "DULU BULAN", at: 441, size: 150, grad: "gold" },
    ],
  },
  {
    from: 472,
    to: CUTS[4],
    lines: [
      { text: "JAUH LEBIH", at: 487, size: 130, grad: "gold" },
      { text: "DEKAT", at: 511, size: 190, grad: "gold" },
    ],
  },
  {
    from: CUTS[4],
    to: CUTS[5],
    lines: [
      { text: "DAN SEKARANG", at: 540, size: 66, grad: "cream" },
      { text: "PELAN-PELAN", at: 573, size: 112, grad: "gold" },
      { text: "PERGI", at: 590, size: 180, grad: "gold" },
    ],
  },
  {
    from: CUTS[5],
    to: NAIL,
    lines: [
      { text: "SEKITAR", at: 609, size: 70, grad: "cream" },
      { text: "3,8 CM", at: 634, size: 190, grad: "gold", spacing: 0.03 },
      { text: "SETIAP TAHUN", at: 676, size: 110, grad: "gold", spacing: 0.03 },
    ],
  },
  {
    from: NAIL,
    to: CHAT,
    lines: [
      { text: "SECEPAT", at: 713, size: 160, grad: "gold" },
      { text: "KUKUMU TUMBUH", at: 730, size: 110, grad: "gold", spacing: 0.02 },
    ],
  },
];

/* ------------------------------------------------ assembly */

const sceneAt = (f: number): React.ReactNode => {
  if (f < CUTS[0]) {
    // hook: moon already giant at frame 0 and still swelling
    const near = interpolate(f, [0, 105], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
    return (
      <CityPoster
        f={f}
        mr={lerp(440, 520, near)}
        my={lerp(960, 910, near)}
        bright={0}
        dark={0}
        push={ramp(f, 0, CUTS[0], Easing.out(Easing.quad))}
        flare={0.12 * (1 - ramp(f, 0, 10))}
      />
    );
  }
  if (f < CUTS[1]) return <SplitPoster f={f} />;
  if (f < CUTS[2]) return <HarbourPoster f={f} />;
  if (f < CUTS[3]) {
    // puncak visual: dinding air lebih tinggi dari gedung, pecah, menelan plaza dan kaki monumen
    const S = CUTS[2];
    const rise = ramp(f, S, S + 20, Easing.out(Easing.cubic));
    const fall = ramp(f, S + 20, S + 34, Easing.in(Easing.quad));
    const foam = Math.sin(Math.min(1, Math.max(0, (f - (S + 18)) / 22)) * Math.PI);
    const lvl = ramp(f, S + 22, S + 38, Easing.out(Easing.cubic));
    return (
      <CityPoster
        f={f}
        mr={480}
        my={930}
        bright={0.1}
        dark={0.05}
        push={0.4 + 0.6 * ramp(f, S, CUTS[3], Easing.linear)}
        flare={0}
        flood={1}
        floodY={lerp(1660, 1380, lvl) + Math.sin(f * 0.18) * 10}
        wall={rise * (1 - fall)}
        foam={0.85 * foam}
        shake={7 + 8 * foam}
      />
    );
  }
  if (f < CUTS[4]) return <PrimevalPoster f={f} />;
  if (f < CUTS[5]) return <DiagramPoster f={f} />;
  if (f < CUTS[6]) return <RulerPoster f={f} />;
  // kota lagi: Bulan kecil di kanan atas, terus menjauh pelan
  const away = ramp(f, CUTS[6], CERITA_FRAMES, Easing.linear);
  return <CityPoster f={f} mr={lerp(62, 46, away)} mx={900} my={lerp(640, 655, away)} bright={0} dark={1} push={lerp(0.5, 0, away)} flare={0} />;
};

/* ------------------------------------------------ rakitan */

export const BulanDekat: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ZoomStage
      f={f}
      cuts={CUTS}
      scene={sceneAt(f)}
      titles={<Titles f={f} blocks={TITLES} />}
      over={
        <>
          {/* bukti "1 ketikan" lalu ajakan, di atas kota dengan Bulan kecil */}
          <CloseShade f={f} start={CHAT} />
          {f >= CHAT && <ChatBox f={f} prompt="Bikin video poster sinematik: gimana kalau Bulan 2x lebih dekat?" start={CHAT} liftAt={CTA} />}
          <Cta
            f={f}
            at={CTA}
            ask="Mau bikin kayak gini?"
            pre="Komen "
            key_="MAU"
            post={
              <>
                , link aku
                <br />
                kirim ke DM
              </>
            }
            brand="TYPEMOTION"
          />
        </>
      }
      top={<Billing f={f} text="TYPEMOTION" hideFrom={CTA} />}
    />
  );
};

/* ------------------------------------------------ sampul 1080x1350 (thumbnail feed) */

/**
 * Sampul: poster hook (Bulan raksasa di atas kota) dipotong ke 1080x1350, judul emas besar, nama gaya.
 * Isi penting di y 120-1230 supaya aman di grid 3:4.
 */
export const BulanSampul: React.FC = () => {
  const f = 90;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1A0D24", overflow: "hidden" }}>
      <AbsoluteFill style={{ top: -190, height: H }}>
        <CityPoster f={f} mr={470} my={960} bright={0.1} dark={0} push={0.15} flare={0} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,4,24,0.55) 0%, rgba(14,4,24,0) 34%, rgba(14,4,24,0) 78%, rgba(14,4,24,0.8) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 64, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.42em", paddingLeft: "0.42em", color: "#FFEBD0", textShadow: "0 2px 10px rgba(20,0,20,0.95)" }}>
          TYPEMOTION
        </div>
        <div style={{ height: 18 }} />
        <GoldText text="BULAN 2X" size={176} spacing={0.05} />
        <GoldText text="LEBIH DEKAT?" size={124} spacing={0.04} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1218, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 44, letterSpacing: "0.24em", paddingLeft: "0.24em", color: "#F8D98E", textShadow: "0 2px 12px rgba(10,0,20,0.95)" }}>
        POSTER SINEMATIK
      </div>
    </AbsoluteFill>
  );
};
