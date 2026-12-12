// PILOT (versi awal gaya, 9 detik tanpa suara). Disimpan sebagai rujukan gerak; label kecil di sini di bawah 40 px,
// jadi JANGAN ditiru untuk cerita baru. Cerita baru: salin stories/uji-selat-sunda.tsx atau stories/pulau-run.tsx.
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { loadFont as loadFell } from "@remotion/google-fonts/IMFellEnglish";
import { loadFont as loadFellSC } from "@remotion/google-fonts/IMFellEnglishSC";
import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as loadPinyon } from "@remotion/google-fonts/PinyonScript";
import { ramp } from "../../../core/ease";
import { atLen, Compass, FOX, INK, INK2, P, PAPER, PAPER_LT, partialPath, RED, Seal, Serpent, Ship, tornEdge } from "../kit";
import { NUSANTARA as R, NUSANTARA_DOTS, NUSANTARA_HILLS, SPICE_BRANCH_LL, SPICE_MAIN_LL } from "../kit/regions/nusantara";

// Nama lama dipetakan ke kit.
const K = R.k;
const proj = R.proj;
const MALUKU = R.focus;
const LANDS = R.lands.map((l) => ({ ...l, g: l.g === "utama" ? "nusa" : l.g === "sorot" ? "maluku" : "tetangga" }));
const DOTS = NUSANTARA_DOTS.map((d) => ({ ...d, spice: !!d.red }));
const HILLS = NUSANTARA_HILLS;
const MAIN_LINE = R.line(SPICE_MAIN_LL);
const BRANCH_LINE = R.line(SPICE_BRANCH_LL);
const ROUTE = MAIN_LINE.pts;
const ROUTE_C = MAIN_LINE.c;
const BRANCH = BRANCH_LINE.pts;
const BRANCH_C = BRANCH_LINE.c;

const FELL = loadFell("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const FELL_SC = loadFellSC("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const CINZEL = loadCinzel("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const SCRIPT = loadPinyon("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

export const PILOT_FRAMES = 270;
const W = 1080;
const H = 1920;

// Neatline (bingkai peta)
const NL = { x0: 34, y0: 140, x1: 1046, y1: 1780 };
const IN = 13;

// ---------------------------------------------------------------------------
// Kamera: Catmull-Rom berwaktu, jadi tidak pernah berhenti.
type Key = { f: number; x: number; y: number; s: number };
const KEYS: Key[] = [
  { f: -40, x: 840, y: 950, s: 2.7 },
  { f: 0, x: 798, y: 985, s: 2.5 },
  { f: 50, x: 718, y: 1030, s: 2.15 },
  { f: 105, x: 520, y: 1010, s: 1.6 },
  { f: 160, x: 455, y: 945, s: 1.12 },
  { f: 215, x: 538, y: 958, s: 0.965 },
  { f: 270, x: 544, y: 955, s: 0.93 },
  { f: 330, x: 548, y: 952, s: 0.9 },
];
const camAt = (f: number) => {
  let i = 1;
  while (i < KEYS.length - 2 && f > KEYS[i + 1].f) i++;
  const k0 = KEYS[i - 1];
  const k1 = KEYS[i];
  const k2 = KEYS[i + 1];
  const k3 = KEYS[Math.min(KEYS.length - 1, i + 2)];
  const t = Math.max(0, Math.min(1, (f - k1.f) / (k2.f - k1.f)));
  const h = (a: number, b: number, c: number, d: number, fa: number, fb: number, fc: number, fd: number) => {
    const dt = fc - fb;
    const m1 = ((c - a) / (fc - fa)) * dt;
    const m2 = ((d - b) / (fd - fb)) * dt;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c + (t3 - t2) * m2;
  };
  const g = (sel: (k: Key) => number) => h(sel(k0), sel(k1), sel(k2), sel(k3), k0.f, k1.f, k2.f, k3.f);
  return { x: g((k) => k.x), y: g((k) => k.y), s: Math.exp(g((k) => Math.log(k.s))) };
};

// ---------------------------------------------------------------------------
// Tulisan tangan yang menulis sendiri (topeng gradien bergeser).
const Write: React.FC<{
  id: string;
  frame: number;
  start: number;
  dur: number;
  at: P;
  text: string;
  size: number;
  font: string;
  color?: string;
  rot?: number;
  spacing?: number;
  w: number;
  anchor?: "middle" | "start";
}> = ({ id, frame, start, dur, at, text, size, font, color = INK, rot = 0, spacing = 0, w, anchor = "middle" }) => {
  const p = ramp(frame, start, start + dur, Easing.inOut(Easing.sin));
  if (p <= 0) return null;
  const x0 = anchor === "middle" ? -w / 2 - 10 : -10;
  const span = w + 20;
  const edge = x0 + span * p * 1.12;
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${rot})`}>
      <defs>
        <linearGradient id={`g-${id}`} gradientUnits="userSpaceOnUse" x1={edge - span * 0.12} y1={0} x2={edge} y2={0}>
          <stop offset={0} stopColor="#fff" />
          <stop offset={1} stopColor="#000" />
        </linearGradient>
        <mask id={`m-${id}`} maskUnits="userSpaceOnUse" x={x0 - 40} y={-size * 2} width={span + 80} height={size * 4}>
          <rect x={x0 - 40} y={-size * 2} width={span + 80} height={size * 4} fill={`url(#g-${id})`} />
        </mask>
      </defs>
      <text
        mask={`url(#m-${id})`}
        x={0}
        y={0}
        textAnchor={anchor}
        dominantBaseline="middle"
        fontFamily={font}
        fontSize={size}
        letterSpacing={spacing}
        fill={color}
        stroke="#f1e3bf"
        strokeWidth={size * 0.16}
        strokeLinejoin="round"
        paintOrder="stroke"
        opacity={0.94}
      >
        {text}
      </text>
    </g>
  );
};

// ---------------------------------------------------------------------------
const hillPath = (s: number) =>
  `M${-11 * s} 0 Q${-5 * s} ${-13 * s} ${0} ${-14 * s} Q${5 * s} ${-12 * s} ${11 * s} 0`;

// Garis laut bergelombang (statis, dihitung sekali)
const SEA_LINES = (() => {
  const out: string[] = [];
  for (let y = NL.y0 + 18, r = 0; y < NL.y1 - 10; y += 11, r++) {
    let d = "";
    for (let x = NL.x0; x <= NL.x1; x += 9) {
      const yy = y + Math.sin(x * 0.045 + r * 1.7) * 1.5 + Math.sin(x * 0.011 + r * 0.6) * 1.2;
      d += `${x === NL.x0 ? "M" : "L"}${x} ${yy.toFixed(1)}`;
    }
    out.push(d);
  }
  return out;
})();

const TORN = tornEdge(W, H);
const WASH: Record<string, string> = { nusa: "#b5502f", maluku: "#9a2414", tetangga: "#7f8a4a" };

// Lokasi
const CARTO = { x: 540, y: 420 };
const COMPASS = { x: 838, y: 1418 };
const SERPENT = { x: 290, y: 1430 };
const SEAL_AT = { x: 846, y: 525 };

export const Pilot: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camAt(frame);

  // gelombang tinta menyebar dari Maluku
  const rev = 270 + 1500 * ramp(frame, 0, 165, Easing.in(Easing.quad));
  const coastP = (dist: number) => Math.max(0, Math.min(1, (rev + 110 - dist) / 230));

  // rute
  const tR = Math.min(1, (frame + 6) / 178);
  const headL = ROUTE_C[ROUTE_C.length - 1] * (1 - Math.pow(1 - tR, 1.4));
  const brL = BRANCH_C[BRANCH_C.length - 1] * ramp(frame, 4, 70, Easing.out(Easing.quad));
  const head = atLen(ROUTE, ROUTE_C, headL).p;

  // kapal utama
  const shipT = Math.max(0, (frame - 8) / 260);
  const shipL = ROUTE_C[ROUTE_C.length - 1] * 0.72 * Math.pow(shipT, 0.95);
  const sp = atLen(ROUTE, ROUTE_C, shipL).p;
  const sp2 = atLen(ROUTE, ROUTE_C, shipL + 14).p;
  const goingRight = sp2.x - sp.x > 4;

  // penampakan elemen akhir
  const compP = ramp(frame, 140, 200, Easing.out(Easing.cubic));
  const rhumbP = ramp(frame, 130, 205);
  const serpP = ramp(frame, 120, 165);
  const cartP = ramp(frame, 176, 204, Easing.out(Easing.back(1.4)));
  const cartLine = ramp(frame, 176, 210);
  const sealT = frame - 234;
  const sealS = sealT < 0 ? 0 : sealT < 6 ? 1.9 - 0.9 * (sealT / 6) : 1 + Math.sin((sealT - 6) * 0.9) * 0.05 * Math.exp(-(sealT - 6) * 0.25);

  const maskEdge = 140;
  const revStop = Math.max(0.01, (rev - maskEdge) / rev);

  const nlInner = { x: NL.x0 + IN, y: NL.y0 + IN, w: NL.x1 - NL.x0 - 2 * IN, h: NL.y1 - NL.y0 - 2 * IN };

  return (
    <AbsoluteFill style={{ backgroundColor: "#1b110a", overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="pk-sheet">
            <polygon points={TORN} />
          </clipPath>
          <clipPath id="pk-map">
            <rect x={nlInner.x} y={nlInner.y} width={nlInner.w} height={nlInner.h} />
          </clipPath>
          <clipPath id="pk-land">
            {LANDS.map((l) => (
              <path key={l.id} d={l.d} />
            ))}
          </clipPath>
          <radialGradient id="pk-rev" gradientUnits="userSpaceOnUse" cx={MALUKU.x} cy={MALUKU.y} r={rev}>
            <stop offset={0} stopColor="#fff" />
            <stop offset={revStop} stopColor="#fff" />
            <stop offset={1} stopColor="#000" />
          </radialGradient>
          <mask id="pk-revmask" maskUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
            <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#pk-rev)" />
          </mask>
          <mask id="pk-seamask" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <g filter="url(#pk-blur34)">
              {LANDS.map((l) => (
                <path key={l.id} d={l.d} fill="#fff" stroke="#fff" strokeWidth={230} strokeLinejoin="round" />
              ))}
            </g>
            {LANDS.map((l) => (
              <path key={`b${l.id}`} d={l.d} fill="#000" stroke="#000" strokeWidth={42} strokeLinejoin="round" />
            ))}
            <rect x={CARTO.x - 380} y={CARTO.y - 130} width={760} height={270} fill="#000" />
            <circle cx={COMPASS.x} cy={COMPASS.y} r={118} fill="#000" />
          </mask>
          <filter id="pk-wobble" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={7} />
            <feDisplacementMap in="SourceGraphic" scale={3.2} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="pk-mottle" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
            <feTurbulence type="fractalNoise" baseFrequency="0.0042" numOctaves={4} seed={3} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.25  0 0 0 0 0.08  1.5 0 0 0 -0.62" />
          </filter>
          <filter id="pk-fibre" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
            <feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves={3} seed={11} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0 0.1  3.2 0 0 0 -1.95" />
          </filter>
          <filter id="pk-fibre2" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
            <feTurbulence type="fractalNoise" baseFrequency="0.25 0.012" numOctaves={2} seed={21} />
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.97  0 0 0 0 0.88  2.4 0 0 0 -1.45" />
          </filter>
          <filter id="pk-grain" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={5} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0.9 0 0 0 -0.35" />
          </filter>
          <filter id="pk-stain" x="-30%" y="-30%" width="160%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={3} seed={9} />
            <feDisplacementMap in="SourceGraphic" scale={18} xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation={1.2} />
          </filter>
          <filter id="pk-blur3"><feGaussianBlur stdDeviation={3} /></filter>
          <filter id="pk-blur14" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={14} /></filter>
          <filter id="pk-blur34" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={34} /></filter>
          <filter id="pk-blur2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={2} /></filter>
          <filter id="pk-wash" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={3.5} /></filter>
          <radialGradient id="pk-wax" cx="40%" cy="35%" r="70%">
            <stop offset={0} stopColor="#c23a24" />
            <stop offset={0.55} stopColor="#9b2414" />
            <stop offset={1} stopColor="#5e130a" />
          </radialGradient>
          <radialGradient id="pk-blotch">
            <stop offset={0} stopColor="#8a5a22" stopOpacity={0.22} />
            <stop offset={0.7} stopColor="#8a5a22" stopOpacity={0.1} />
            <stop offset={1} stopColor="#8a5a22" stopOpacity={0} />
          </radialGradient>
          <pattern id="pk-hatch" width={5} height={5} patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
            <line x1={0} y1={0} x2={0} y2={5} stroke={INK} strokeWidth={0.9} />
          </pattern>
        </defs>

        <g transform={`translate(${W / 2} ${H / 2}) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`}>
          {/* meja */}
          <rect x={-900} y={-900} width={W + 1800} height={H + 1800} fill="#1e130b" />
          <polygon points={TORN} fill="#000" opacity={0.55} transform="translate(10 16)" filter="url(#pk-blur14)" />

          <g clipPath="url(#pk-sheet)">
            {/* kertas dasar */}
            <rect x={0} y={0} width={W} height={H} fill={PAPER} />

            {/* ===== isi peta ===== */}
            <g clipPath="url(#pk-map)">
              <g mask="url(#pk-revmask)">
                {/* garis laut ukiran */}
                <g mask="url(#pk-seamask)" stroke={INK2} strokeWidth={0.8} fill="none" opacity={0.42}>
                  {SEA_LINES.map((d, i) => (
                    <path key={i} d={d} />
                  ))}
                </g>
                {/* garis graticule */}
                <g stroke={INK} strokeWidth={0.8} opacity={0.32} strokeDasharray="2 5">
                  {[100, 110, 120, 130, 140].map((lo) => {
                    const x = proj(lo, 0).x;
                    return <line key={lo} x1={x} y1={NL.y0} x2={x} y2={NL.y1} />;
                  })}
                  {[-20, -10, 10, 20, 30].map((la) => {
                    const y = proj(100, la).y;
                    return <line key={la} x1={NL.x0} y1={y} x2={NL.x1} y2={y} />;
                  })}
                </g>
                <g stroke={RED} opacity={0.5}>
                  <line x1={NL.x0} y1={proj(0, 0).y - 2} x2={NL.x1} y2={proj(0, 0).y - 2} strokeWidth={0.8} />
                  <line x1={NL.x0} y1={proj(0, 0).y + 2} x2={NL.x1} y2={proj(0, 0).y + 2} strokeWidth={0.8} />
                </g>
                {/* garis air di sepanjang pantai (cincin bertumpuk) */}
                {[34, 22, 12].map((w, i) => (
                  <g key={w} fill="none" strokeLinejoin="round">
                    {LANDS.map((l) => (
                      <path key={l.id} d={l.d} stroke={INK} strokeWidth={w + 1.7} opacity={1} />
                    ))}
                    {LANDS.map((l) => (
                      <path key={`e${l.id}`} d={l.d} stroke={PAPER} strokeWidth={w} />
                    ))}
                    {i === 0 ? null : null}
                  </g>
                ))}
                {/* daratan */}
                {LANDS.map((l) => (
                  <path key={l.id} d={l.d} fill={PAPER_LT} />
                ))}
                {/* sapuan cat air di tepi darat */}
                <g clipPath="url(#pk-land)" filter="url(#pk-wash)">
                  {LANDS.map((l) => (
                    <path key={l.id} d={l.d} fill={WASH[l.g]} fillOpacity={l.g === "tetangga" ? 0.08 : 0.17} stroke={WASH[l.g]} strokeWidth={14} strokeOpacity={l.g === "tetangga" ? 0.3 : 0.5} />
                  ))}
                </g>
                {/* arsir pantai */}
                <g clipPath="url(#pk-land)" fill="none">
                  {LANDS.map((l) => (
                    <path key={l.id} d={l.d} stroke={INK} strokeWidth={13} strokeDasharray="0.9 2.6" opacity={0.75} />
                  ))}
                </g>
                {/* gunung */}
                <g fill={PAPER_LT} stroke={INK} strokeWidth={1.1} strokeLinecap="round">
                  {HILLS.map(([lo, la, s], i) => {
                    const p = proj(lo, la);
                    return (
                      <g key={i} transform={`translate(${p.x} ${p.y})`}>
                        <path d={hillPath(s)} />
                        <path d={`M${1 * s} ${-12 * s} L${3 * s} ${-1 * s} M${4 * s} ${-10 * s} L${6.5 * s} ${-1 * s} M${7 * s} ${-6 * s} L${8.5 * s} ${-1 * s}`} strokeWidth={0.7} />
                      </g>
                    );
                  })}
                </g>
              </g>

              {/* garis rhumb dari mawar angin */}
              <g stroke={INK} strokeWidth={0.7} opacity={0.28}>
                {Array.from({ length: 16 }).map((_, i) => {
                  const a = (i / 16) * Math.PI * 2;
                  const L = 1500 * rhumbP;
                  return <line key={i} x1={COMPASS.x + Math.cos(a) * 112} y1={COMPASS.y + Math.sin(a) * 112} x2={COMPASS.x + Math.cos(a) * (112 + L)} y2={COMPASS.y + Math.sin(a) * (112 + L)} stroke={i % 2 ? INK : RED} />;
                })}
              </g>

              {/* garis pantai tinta (menggambar sendiri) */}
              <g filter="url(#pk-wobble)" fill="none" stroke={INK} strokeLinejoin="round" strokeLinecap="round">
                {LANDS.map((l) => {
                  const p = coastP(l.dist);
                  if (p <= 0) return null;
                  return <path key={l.id} d={l.d} strokeWidth={l.g === "tetangga" ? 1.7 : 2.1} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />;
                })}
                {DOTS.map((d) => {
                  const p = proj(d.ll[0], d.ll[1]);
                  const pr = coastP(Math.hypot(p.x - MALUKU.x, p.y - MALUKU.y));
                  if (pr <= 0) return null;
                  return <circle key={d.id} cx={p.x} cy={p.y} r={d.r} fill={d.spice ? RED : PAPER_LT} strokeWidth={1.2} opacity={pr} />;
                })}
              </g>

              {/* pulau rempah: lingkaran tinta merah berdenyut */}
              {[proj(127.37, 0.72), proj(129.8, -4.56)].map((p, i) => {
                const pulse = (frame * 0.035 + i * 0.5) % 1;
                return (
                  <g key={i}>
                    <circle cx={p.x} cy={p.y} r={8 + pulse * 22} fill="none" stroke={RED} strokeWidth={1.4} opacity={(1 - pulse) * 0.8} />
                    <circle cx={p.x} cy={p.y} r={9} fill="none" stroke={RED} strokeWidth={1.2} strokeDasharray="2 2.5" />
                  </g>
                );
              })}

              {/* rute rempah */}
              <g filter="url(#pk-wobble)" fill="none" strokeLinecap="round">
                <path d={partialPath(BRANCH, BRANCH_C, brL)} stroke={RED} strokeWidth={2.6} strokeDasharray="7 6" opacity={0.95} />
                <path d={partialPath(ROUTE, ROUTE_C, headL)} stroke={RED} strokeWidth={3} strokeDasharray="9 6" opacity={0.95} />
              </g>
              {headL < ROUTE_C[ROUTE_C.length - 1] - 1 ? (
                <g>
                  <circle cx={head.x} cy={head.y} r={9} fill={RED} opacity={0.18} />
                  <circle cx={head.x} cy={head.y} r={3.6} fill={RED} />
                </g>
              ) : (
                <path d={`M${head.x} ${head.y} l12 -2 l-5 9 Z`} fill={RED} transform={`rotate(-30 ${head.x} ${head.y})`} />
              )}

              {/* kapal lain */}
              <g transform={`translate(${proj(113.5, 11).x} ${proj(113.5, 11).y + Math.sin(frame * 0.1) * 1.5}) rotate(${Math.sin(frame * 0.13) * 2.5}) scale(0.62)`}>
                <Ship frame={frame} seed={2} flagRed={false} />
              </g>
              <g transform={`translate(${proj(110.5, -13.6).x} ${proj(110.5, -13.6).y + Math.sin(frame * 0.12 + 1) * 1.5}) rotate(${Math.sin(frame * 0.11 + 2) * 2.5}) scale(-0.7 0.7)`}>
                <Ship frame={frame} seed={4} flagRed={false} />
              </g>

              {/* ular laut */}
              <g transform={`translate(${SERPENT.x} ${SERPENT.y + (1 - serpP) * 30}) scale(1.45)`} opacity={serpP}>
                <Serpent frame={frame} />
              </g>

              {/* kapal rempah di rute */}
              <g transform={`translate(${sp.x} ${sp.y - 4 + Math.sin(frame * 0.17) * 1.4}) rotate(${Math.sin(frame * 0.14) * 3}) scale(${goingRight ? -0.78 : 0.78} 0.78)`}>
                <Ship frame={frame} />
              </g>

              {/* mawar angin */}
              <g transform={`translate(${COMPASS.x} ${COMPASS.y})`}>
                <Compass p={compP} />
              </g>

              {/* label tulisan tangan */}
              <Write id="maluku1" frame={frame} start={4} dur={20} at={proj(132.6, 4.1)} text="Kepulauan" size={30} font={FELL} w={128} rot={-6} />
              <Write id="maluku2" frame={frame} start={14} dur={20} at={proj(132.6, 2.45)} text="Maluku" size={40} font={FELL} w={118} rot={-6} />
              <Write id="spice" frame={frame} start={26} dur={28} at={proj(129.6, -6.55)} text="cengkih & pala" size={40} font={SCRIPT} color={RED} w={190} rot={-3} />
              <Write id="jawa" frame={frame} start={82} dur={22} at={proj(111.2, -4.45)} text="Laut Jawa" size={32} font={FELL} w={120} rot={-2} />
              <Write id="malaka" frame={frame} start={112} dur={26} at={proj(99.5, 4.3)} text="Selat Malaka" size={30} font={FELL} w={165} rot={36} />
              <Write id="hindia" frame={frame} start={148} dur={30} at={proj(106.5, -11.2)} text="SAMUDRA HINDIA" size={28} font={FELL_SC} w={290} spacing={5} color={INK2} />
              <Write id="maker" frame={frame} start={200} dur={30} at={{ x: 540, y: 1498 }} text="digambar oleh TypeMotion" size={26} font={FELL} w={260} color={INK2} />
            </g>

            {/* bingkai neatline dengan skala derajat */}
            <g fill="none" stroke={INK}>
              <rect x={NL.x0} y={NL.y0} width={NL.x1 - NL.x0} height={NL.y1 - NL.y0} strokeWidth={3} />
              <rect x={nlInner.x} y={nlInner.y} width={nlInner.w} height={nlInner.h} strokeWidth={1.2} />
              <rect x={NL.x0 + 5} y={NL.y0 + 5} width={NL.x1 - NL.x0 - 10} height={NL.y1 - NL.y0 - 10} strokeWidth={0.6} />
            </g>
            <g fill={INK}>
              {Array.from({ length: 48 }).map((_, i) => {
                const lo = 94 + i;
                const x = proj(lo, 0).x;
                if (i % 2 || x + K > NL.x1 - IN || x < NL.x0 + IN) return null;
                return (
                  <g key={i}>
                    <rect x={x} y={NL.y0 + 5} width={K} height={IN - 5} />
                    <rect x={x} y={NL.y1 - IN} width={K} height={IN - 5} />
                  </g>
                );
              })}
              {Array.from({ length: 80 }).map((_, i) => {
                const la = 34 - i;
                const y = proj(100, la).y;
                if (i % 2 || y + K > NL.y1 - IN || y < NL.y0 + IN) return null;
                return (
                  <g key={i}>
                    <rect x={NL.x0 + 5} y={y} width={IN - 5} height={K} />
                    <rect x={NL.x1 - IN} y={y} width={IN - 5} height={K} />
                  </g>
                );
              })}
            </g>

            {/* ===== kartus judul ===== */}
            <g transform={`translate(${CARTO.x} ${CARTO.y})`} opacity={Math.min(1, cartLine * 3)}>
              <g transform={`scale(${0.35 + 0.65 * cartP} ${0.6 + 0.4 * cartP})`}>
                <path d="M-330 -95 L330 -95 L330 95 L-330 95 Z" fill="#000" opacity={0.18} transform="translate(6 8)" filter="url(#pk-blur3)" />
                {/* gulungan kiri/kanan */}
                {[-1, 1].map((s) => (
                  <g key={s} transform={`scale(${s} 1)`}>
                    <path d="M330 -95 C372 -95 372 -55 350 -55 C336 -55 336 -75 350 -75 L350 75 C336 75 336 95 330 95 Z" fill={PAPER_LT} stroke={INK} strokeWidth={1.8} />
                    <path d="M350 -55 L350 75" stroke={INK} strokeWidth={1.2} />
                    <path d="M340 -50 L340 80 M345 -55 L345 80" stroke={INK} strokeWidth={0.6} opacity={0.6} />
                    <path d="M330 95 C350 95 366 85 356 70" fill="none" stroke={INK} strokeWidth={1.4} />
                  </g>
                ))}
                <rect x={-330} y={-95} width={660} height={190} fill={PAPER_LT} stroke={INK} strokeWidth={2.2} />
                <rect x={-318} y={-83} width={636} height={166} fill="none" stroke={INK} strokeWidth={1} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cartLine} />
                <rect x={-312} y={-77} width={624} height={154} fill="none" stroke={RED} strokeWidth={0.8} opacity={0.7} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cartLine} />
                {/* hiasan atas & bawah */}
                {[-1, 1].map((s) => (
                  <g key={`o${s}`} transform={`scale(1 ${s})`} fill="none" stroke={INK} strokeWidth={1.5} opacity={cartLine}>
                    <path d="M-60 -95 C-50 -125 -18 -128 -10 -110 C-4 -98 -22 -92 -26 -104 M60 -95 C50 -125 18 -128 10 -110 C4 -98 22 -92 26 -104" />
                    <path d="M0 -95 L0 -132 M-6 -126 L0 -138 L6 -126" />
                    <circle cx={0} cy={-142} r={4} fill={RED} stroke="none" />
                  </g>
                ))}
                {/* sudut */}
                {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
                  <g key={`c${i}`} transform={`translate(${sx * 296} ${sy * 61}) scale(${sx} ${sy})`} fill="none" stroke={INK} strokeWidth={1.2} opacity={cartLine}>
                    <path d="M-12 0 C-12 -8 -4 -12 2 -8 C6 -4 2 2 -2 0" />
                    <circle cx={8} cy={8} r={2} fill={INK} />
                  </g>
                ))}
              </g>
              <Write id="judul" frame={frame} start={190} dur={26} at={{ x: 0, y: -18 }} text="JALUR REMPAH" size={70} font={CINZEL} spacing={6} w={600} />
              <Write id="nus" frame={frame} start={210} dur={22} at={{ x: 0, y: 48 }} text="Nusantara" size={52} font={SCRIPT} color={RED} w={200} />
              <g opacity={ramp(frame, 214, 232)} stroke={INK} strokeWidth={1.2} fill="none">
                <path d="M-230 50 C-190 40 -160 58 -125 48 M230 50 C190 40 160 58 125 48" />
                <path d="M-125 48 l-8 -5 m8 5 l-8 5 M125 48 l8 -5 m-8 5 l8 5" />
              </g>
            </g>

            {/* ===== lapisan usia kertas (multiply) ===== */}
            <g style={{ mixBlendMode: "multiply" }}>
              <rect x={0} y={0} width={W} height={H} filter="url(#pk-mottle)" opacity={0.75} />
              <rect x={0} y={0} width={W} height={H} filter="url(#pk-fibre)" opacity={0.4} />
              <rect x={0} y={0} width={W} height={H} filter="url(#pk-grain)" opacity={0.35} />
              {/* noda besar */}
              <ellipse cx={180} cy={1180} rx={170} ry={120} fill="url(#pk-blotch)" />
              <ellipse cx={930} cy={300} rx={190} ry={140} fill="url(#pk-blotch)" />
              <ellipse cx={600} cy={1650} rx={260} ry={130} fill="url(#pk-blotch)" />
              <ellipse cx={700} cy={760} rx={120} ry={90} fill="url(#pk-blotch)" opacity={0.7} />
              {/* cincin kopi */}
              <g filter="url(#pk-stain)">
                <circle cx={918} cy={1640} r={92} fill="#7a4a1a" fillOpacity={0.07} stroke="#6b3d12" strokeWidth={5} strokeOpacity={0.32} />
                <circle cx={150} cy={330} r={64} fill="none" stroke="#6b3d12" strokeWidth={3.5} strokeOpacity={0.22} />
              </g>
              {/* foxing */}
              <g filter="url(#pk-blur2)">
                {FOX.map((f, i) => (
                  <circle key={i} cx={f.x} cy={f.y} r={f.r} fill="#8b5a26" opacity={f.o} />
                ))}
              </g>
              {/* tepi terbakar */}
              <polygon points={TORN} fill="none" stroke="#5a3210" strokeWidth={200} opacity={0.45} filter="url(#pk-blur34)" />
              <polygon points={TORN} fill="none" stroke="#3b1c06" strokeWidth={46} opacity={0.75} filter="url(#pk-blur14)" />
            </g>
            <g>
              <rect x={0} y={0} width={W} height={H} filter="url(#pk-fibre2)" opacity={0.2} />
            </g>
            <polygon points={TORN} fill="none" stroke="#1c0c03" strokeWidth={7} opacity={0.85} filter="url(#pk-blur2)" />
            {/* lipatan kertas */}
            <line x1={540} y1={0} x2={540} y2={H} stroke="#6b4720" strokeWidth={3} opacity={0.12} filter="url(#pk-blur2)" />
            <line x1={541} y1={0} x2={541} y2={H} stroke="#fff6dc" strokeWidth={1.5} opacity={0.18} />
            <line x1={0} y1={960} x2={W} y2={960} stroke="#6b4720" strokeWidth={3} opacity={0.1} filter="url(#pk-blur2)" />
          </g>

          {/* segel lilin */}
          {sealT >= 0 ? (
            <g transform={`translate(${SEAL_AT.x} ${SEAL_AT.y}) rotate(-12) scale(${sealS})`} opacity={Math.min(1, sealT / 3 + 0.2)}>
              <Seal />
            </g>
          ) : null}
        </g>

        {/* vinyet kamera */}
        <defs>
          <radialGradient id="pk-vig" cx="50%" cy="50%" r="75%">
            <stop offset={0.55} stopColor="#000" stopOpacity={0} />
            <stop offset={1} stopColor="#140a03" stopOpacity={0.5} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={W} height={H} fill="url(#pk-vig)" />
      </svg>
    </AbsoluteFill>
  );
};
