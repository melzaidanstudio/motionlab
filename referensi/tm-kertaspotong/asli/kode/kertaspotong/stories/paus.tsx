/**
 * Cerita contoh "Nelayan kecil dan paus" (34,7 dtk, 1040 frame). Badai malam -> perahu terbalik -> Raka tenggelam ->
 * mata paus terbuka -> paus mengangkatnya -> fajar -> bekas luka jaring di sirip -> kilas balik sepia
 * (Raka kecil memotong jaring anak paus) -> reuni -> penutup. Semua komponen dari ../kit.
 * Pola adegan: tiap Sx menerima frame global f, menghitung gerak dengan ramp()/lerp(), dan menyusun lapis
 * dari jauh ke dekat di dalam <g transform={cam(d)}>.
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { C, H, HAND, W } from "../kit/palette";
import { hash, mixC, mixP, P, pulse, rot } from "../kit/util";
import { Paper, TALL, WIDE } from "../kit/paper";
import { cliff, cloudBank, waveStrip, ridge } from "../kit/shapes";
import { Fish, Jelly, Kelp, SeaFan } from "../kit/sea";
import { Whale, WhaleEye } from "../kit/whale";
import { Caping, Hull } from "../kit/props";
import { Kid, Pose } from "../kit/kid";
import { Caption, Label, Word, words } from "../kit/text";
import { Defs, Particles } from "../kit/atmosphere";
import { DawnBack } from "../kit/sets";
import { PaperWipe, TornFrame } from "../kit/camera";

export const CERITA_FRAMES = 1040;

// =====================================================================
// S1 — badai malam (0-192)
// =====================================================================
const WL1 = 1180;
const boatT1 = (f: number) => {
  const ride = ramp(f, 40, 108);
  let x = 500 + Math.sin(f * 0.04) * 10 - ride * 30;
  let y = WL1 - 14 + Math.sin(f * 0.13) * 12 - ride * 70;
  let r = Math.sin(f * 0.11) * 8 - ride * 16;
  const cap = ramp(f, 110, 150, Easing.inOut(Easing.quad));
  x -= cap * 160;
  y += cap * 150;
  r += cap * -150;
  if (f > 150) {
    y += Math.sin(f * 0.12) * 8;
    r += Math.sin(f * 0.1) * 4;
  }
  return { x, y, r, s: 1.15 };
};
const KID1_HIP: P = { x: -20, y: -84 };
const KID1_S = 0.95;
const boatToWorld = (f: number, p: P): P => {
  const b = boatT1(f);
  const q = rot({ x: p.x * b.s, y: p.y * b.s }, { x: 0, y: 0 }, b.r);
  return { x: b.x + q.x, y: b.y + q.y };
};

const bigWave = (cx: number, cy: number, curl: number) => {
  const L = 80 + curl * 200;
  return `M ${W + 400} ${H + 400} L ${W + 400} ${cy + 70} C ${cx + 380} ${cy + 10} ${cx + 200} ${cy - 40} ${cx} ${cy - 30}
   C ${cx - 120} ${cy - 24} ${cx - L} ${cy + 10} ${cx - L - 10} ${cy + 92}
   C ${cx - L + 30} ${cy + 62} ${cx - L + 80} ${cy + 62} ${cx - L + 112} ${cy + 92}
   C ${cx - 60} ${cy + 160} ${cx - 40} ${cy + 400} ${cx - 200} ${cy + (WL1 - cy) * 0.72}
   C ${cx - 280} ${WL1 - 30} ${cx - 360} ${WL1} ${cx - 430} ${WL1 + 20} L -400 ${WL1 + 36} L -400 ${H + 400} Z`;
};
const waveFace = (cx: number, cy: number, curl: number) => {
  const L = 80 + curl * 200;
  return `M ${cx - L + 112} ${cy + 92} C ${cx - 60} ${cy + 160} ${cx - 40} ${cy + 400} ${cx - 200} ${cy + (WL1 - cy) * 0.72}
   C ${cx - 280} ${WL1 - 30} ${cx - 360} ${WL1} ${cx - 430} ${WL1 + 20} L ${cx + 160} ${WL1 + 60}
   C ${cx + 140} ${cy + 320} ${cx + 70} ${cy + 140} ${cx - L + 112} ${cy + 92} Z`;
};

const S1: React.FC<{ f: number }> = ({ f }) => {
  const dive = ramp(f, 150, 192, Easing.inOut(Easing.cubic));
  const hitShake = f > 108 && f < 140 ? Math.sin(f * 2.3) * 12 * (1 - ramp(f, 108, 140)) : 0;
  const shake0 = f < 10 ? Math.sin(f * 2.7) * 8 * (1 - f / 10) : 0;
  const sx = hitShake + shake0;
  const cam = (d: number) => `translate(${(sx * (0.4 + 0.6 * d)).toFixed(2)} ${(-dive * 900 * (d === 0 ? 0.55 : 1) + Math.sin(f * 0.07) * 5 * d).toFixed(2)})`;

  // kilat
  const flashAt = (a: number) => (f >= a && f < a + 9 ? (1 - (f - a) / 9) * (0.7 + 0.3 * Math.sin((f - a) * 3.1)) : 0);
  const flash = Math.max(flashAt(0), flashAt(96));
  const bolt2 = f >= 96;

  // ombak raksasa
  const rise = ramp(f, 0, 100, Easing.out(Easing.quad));
  const crash = ramp(f, 100, 124, Easing.in(Easing.quad));
  const sub = ramp(f, 124, 165);
  let cx = lerp(860, 720, rise) - crash * 300;
  let cy = lerp(640, 400, rise) + crash * 620 + sub * 500;
  const curl = Math.min(1.25, rise + crash * 0.4);
  cx += Math.sin(f * 0.09) * 6;
  cy += Math.sin(f * 0.11) * 8;

  const b = boatT1(f);
  const thrown = f >= 112;
  // lintasan Raka terlempar
  const start = boatToWorld(112, KID1_HIP);
  const tt = ramp(f, 112, 142, Easing.linear);
  const sinkT = ramp(f, 142, 192, Easing.out(Easing.quad));
  const splashX = start.x - 190;
  let kx = lerp(start.x, splashX, tt);
  let ky = lerp(start.y, WL1 + 40, tt) - Math.sin(Math.PI * tt) * 150;
  let kr = -20 - tt * 200;
  if (f >= 142) {
    kx = lerp(splashX, 470, sinkT);
    ky = lerp(WL1 + 40, WL1 + 390, sinkT);
    kr = lerp(-220, -350, sinkT);
  }
  const flail = Math.sin(f * 0.6);
  const thrownPose: Pose =
    f < 142
      ? {
          lean: 0,
          head: -10,
          hN: { x: 60 + flail * 10, y: -140 },
          hF: { x: -54, y: -136 - flail * 10 },
          fN: { x: 30, y: 58 },
          fF: { x: -28, y: 56 },
          expr: "scared",
          hat: false,
        }
      : {
          lean: 0,
          head: lerp(-10, -20, sinkT),
          hN: mixP({ x: 60, y: -140 }, { x: 34, y: -150 }, sinkT),
          hF: mixP({ x: -54, y: -136 }, { x: -30, y: -146 }, sinkT),
          fN: { x: 14, y: 64 },
          fF: { x: -10, y: 62 },
          expr: "scared",
          hat: false,
          wet: true,
        };
  // caping terbang
  const hatT = ramp(f, 112, 160, Easing.linear);
  const hatStart = boatToWorld(112, { x: KID1_HIP.x + 4 * KID1_S, y: KID1_HIP.y - 120 * KID1_S });

  const tremble = f > 60 && f < 110 ? Math.sin(f * 1.7) * 3 : 0;
  const inBoat: Pose = {
    lean: 30 + tremble,
    head: -58 + Math.sin(f * 0.2) * 4,
    hN: { x: 52, y: 36 },
    hF: { x: 30, y: 40 },
    fN: { x: 10, y: 52 },
    fF: { x: -10, y: 54 },
    expr: "scared",
    hat: true,
  };

  const splashAge = f - 142;
  const crashAge = f - 112;

  return (
    <g>
      {/* langit malam + laut gelap */}
      <g transform={cam(0)}>
        <rect x={-300} y={-300} width={W + 600} height={WL1 + 360} fill="url(#nsky)" />
        <rect x={-300} y={WL1 - 20} width={W + 600} height={H + 1400} fill="url(#nsea)" />
        <rect x={-300} y={-300} width={W + 600} height={WL1 + 360} fill="#DCE8F0" opacity={flash * 0.45} />
      </g>
      {/* awan badai */}
      <g transform={cam(0.1)}>
        <Paper id="s1cl1" seed={51} rough={9} shadow={12} shadowOp={0.35} region={WIDE}>
          <path d={cloudBank(330, 90, 3, f * 1.2)} fill="#2E4352" />
        </Paper>
        {flash > 0.15 && (
          <Paper id="s1bolt" seed={52} rough={3} shadow={4} shadowOp={0.2} edge={0.8}>
            {bolt2 ? (
              <path d="M 330 120 L 300 330 L 370 320 L 300 560 L 410 380 L 340 390 L 400 150 Z" fill="#FFF3D2" opacity={flash} />
            ) : (
              <path d="M 760 120 L 700 360 L 780 350 L 660 690 L 830 400 L 750 410 L 840 150 Z" fill="#FFF3D2" opacity={flash} />
            )}
          </Paper>
        )}
        <Paper id="s1cl2" seed={53} rough={9} shadow={12} shadowOp={0.38} region={WIDE}>
          <path d={cloudBank(200, 110, 9, -f * 1.8)} fill="#3B5262" />
        </Paper>
      </g>
      {/* gelombang jauh */}
      <g transform={cam(0.3)}>
        <Paper id="s1far" seed={54} rough={6} shadow={10} shadowOp={0.3} region={TALL}>
          <path d={waveStrip(WL1 - 90, 260, 34, 0.008, 0.4, f, 0.07)} fill="#2D4A59" />
        </Paper>
        <Paper id="s1mid" seed={55} rough={6} shadow={12} shadowOp={0.34} region={TALL}>
          <path d={waveStrip(WL1 - 40, 240, 28, 0.011, 2.1, f, 0.1)} fill="#355869" />
        </Paper>
      </g>
      {/* ombak raksasa */}
      <g transform={cam(0.5)}>
        <Paper id="s1big" seed={56} rough={8} shadow={20} shadowOp={0.45} region={TALL}>
          <path d={bigWave(cx + 40, cy - 30, curl)} fill="#2F5262" />
        </Paper>
        <Paper id="s1big2" seed={57} rough={7} shadow={16} shadowOp={0.4} region={TALL}>
          <path d={bigWave(cx, cy, curl)} fill="#3F6878" />
          <path d={waveFace(cx, cy, curl)} fill="#5A8696" />
        </Paper>
        <Paper id="s1foam" seed={58} rough={5} shadow={8} shadowOp={0.3} edge={0.7} region={TALL}>
          {Array.from({ length: 11 }).map((_, i) => {
            const L = 80 + curl * 200;
            const t = i / 10;
            const px = lerp(cx + 220, cx - L - 6, t) + Math.sin(f * 0.3 + i) * 4;
            const py = cy - 28 + Math.sin(t * Math.PI) * -10 + t * t * 100 + Math.cos(f * 0.25 + i) * 4;
            return <circle key={i} cx={px} cy={py} r={20 + 14 * hash(i + 3)} fill="#E3EDEA" />;
          })}
          {Array.from({ length: 14 }).map((_, i) => {
            const a = (f * 2.2 + i * 17) % 60;
            const px = cx - 120 + i * 30 + a * (hash(i) - 0.7) * 3;
            const py = cy - 40 - a * 2 + a * a * 0.05;
            return <circle key={`s${i}`} cx={px} cy={py} r={4 + 6 * hash(i + 9)} fill="#E3EDEA" opacity={1 - a / 60} />;
          })}
        </Paper>
      </g>
      {/* perahu + Raka */}
      <g transform={cam(0.6)}>
        <g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.r.toFixed(2)}) scale(${b.s})`}>
          <Paper id="s1boat" seed={59} rough={3} shadow={8} shadowOp={0.35} region={{ x: -320, y: -360, w: 640, h: 520 }}>
            {!thrown && (
              <g transform={`translate(${KID1_HIP.x} ${KID1_HIP.y}) scale(${KID1_S})`}>
                <Kid pose={inBoat} part="legs" />
              </g>
            )}
            <Hull />
            {!thrown && (
              <g transform={`translate(${KID1_HIP.x} ${KID1_HIP.y}) scale(${KID1_S})`}>
                <Kid pose={inBoat} part="body" />
              </g>
            )}
          </Paper>
        </g>
        {thrown && (
          <g transform={`translate(${kx.toFixed(1)} ${ky.toFixed(1)}) rotate(${kr.toFixed(1)}) scale(${KID1_S * 1.15})`}>
            <Paper id="s1kid" seed={60} rough={3} shadow={7} shadowOp={0.35} region={{ x: -200, y: -260, w: 400, h: 400 }}>
              <Kid pose={thrownPose} />
            </Paper>
          </g>
        )}
        {f >= 112 && f < 175 && (
          <g
            transform={`translate(${(hatStart.x - hatT * 260).toFixed(1)} ${(hatStart.y - Math.sin(Math.PI * Math.min(1, hatT * 1.3)) * 200 + hatT * 160).toFixed(1)}) rotate(${(-hatT * 540).toFixed(1)}) scale(1.1)`}
          >
            <Paper id="s1hat" seed={61} rough={2} shadow={5} shadowOp={0.3} region={{ x: -80, y: -80, w: 160, h: 120 }}>
              <Caping />
            </Paper>
          </g>
        )}
        {/* gelembung dari Raka di bawah air */}
        {f > 146 &&
          Array.from({ length: 8 }).map((_, i) => {
            const age = (f - 146 - i * 5 + 200) % 40;
            const bx = kx + 20 + Math.sin(age * 0.2 + i) * 8;
            const by = ky - 110 - age * 3;
            if (by < WL1 + 70) return null;
            return <circle key={i} cx={bx} cy={by} r={4 + hash(i) * 6} fill="none" stroke="#CFE3E6" strokeWidth={2.5} opacity={0.7} />;
          })}
      </g>
      {/* hempasan ombak ke perahu */}
      {crashAge >= 0 && crashAge < 40 && (
        <g transform={cam(0.7)}>
          <Paper id="s1burst" seed={62} rough={7} shadow={10} shadowOp={0.3} edge={0.7} region={TALL}>
            {Array.from({ length: 16 }).map((_, i) => {
              const a = crashAge / 40;
              const ang = -Math.PI * (0.1 + 0.8 * hash(i + 20));
              const sp = 260 + 260 * hash(i + 40);
              const px = 470 + Math.cos(ang) * sp * a;
              const py = WL1 - 60 + Math.sin(ang) * sp * a + 500 * a * a;
              return <circle key={i} cx={px} cy={py} r={(18 + 22 * hash(i + 5)) * (1 - a * 0.6)} fill="#E3EDEA" opacity={1 - a} />;
            })}
          </Paper>
        </g>
      )}
      {/* percikan saat Raka jatuh */}
      {splashAge >= 0 && splashAge < 34 && (
        <g transform={cam(0.7)}>
          <Paper id="s1splash" seed={63} rough={4} shadow={6} shadowOp={0.3} edge={0.7} region={TALL}>
            {Array.from({ length: 12 }).map((_, i) => {
              const a = splashAge / 34;
              const ang = -Math.PI * (0.15 + 0.7 * (i / 11));
              const sp = 120 + 90 * hash(i + 70);
              const px = splashX + Math.cos(ang) * sp * a;
              const py = WL1 + 10 + Math.sin(ang) * sp * a * 1.6 + 260 * a * a;
              return <ellipse key={i} cx={px} cy={py} rx={9} ry={14} fill="#E3EDEA" opacity={1 - a} />;
            })}
          </Paper>
        </g>
      )}
      {/* ombak depan */}
      <g transform={cam(0.8)}>
        <Paper id="s1front" seed={64} rough={6} shadow={14} shadowOp={0.4} edge={0.5} region={TALL}>
          <path d={waveStrip(WL1 + 20, 110, 30, 0.0095, 1.3, f, 0.12)} fill="#24434F" />
          {Array.from({ length: 9 }).map((_, i) => {
            const x = ((i * 150 + f * 3) % 1350) - 130;
            const y = WL1 + 20 + 30 * Math.sin(x * 0.0095 + 1.3 + f * 0.12) - 6;
            return <ellipse key={i} cx={x} cy={y} rx={40} ry={9} fill="#C9D9D7" opacity={0.85} />;
          })}
        </Paper>
        <Paper id="s1front2" seed={65} rough={6} shadow={14} shadowOp={0.4} region={TALL}>
          <path d={waveStrip(WL1 + 110, 60, 22, 0.012, 3.1, f, 0.15)} fill="#1C3843" />
        </Paper>
      </g>
      {/* hujan */}
      <g opacity={0.4 * (1 - dive)}>
        {Array.from({ length: 70 }).map((_, i) => {
          const x = ((hash(i) * 1500 + f * 16) % 1500) - 200;
          const y = ((hash(i + 50) * 2100 + f * 62) % 2100) - 120;
          return <path key={i} d={`M ${x.toFixed(1)} ${y.toFixed(1)} l -16 62`} stroke="#B8CDD3" strokeWidth={2.5} strokeLinecap="round" />;
        })}
      </g>
      <rect x={0} y={0} width={W} height={H} fill="#EAF2F6" opacity={flash * 0.22} />
    </g>
  );
};

// =====================================================================
// S2 — tenggelam, mata terbuka (178-360)
// =====================================================================
const S2_WHALE = { x: -22, y: 1470, r: -8, s: 2.6 };
const S2: React.FC<{ f: number }> = ({ f }) => {
  const t = f - 178;
  const D = t * 2.0;
  const surfY = 280 - D * 1.1;
  const kx = 470 + Math.sin(t * 0.03) * 14 + t * 0.15;
  const ky = 670 + t * 1.2;
  const kr = -350 + 360 + Math.sin(t * 0.035) * 6 + t * 0.08;
  const closedEyes = t > 50;
  const pose: Pose = {
    lean: 0,
    head: -20 + Math.sin(t * 0.04) * 5,
    hN: { x: 34 + Math.sin(t * 0.05) * 6, y: -150 },
    hF: { x: -30 + Math.sin(t * 0.05 + 1) * 6, y: -146 },
    fN: { x: 16 + Math.sin(t * 0.04) * 4, y: 62 },
    fF: { x: -10, y: 63 },
    expr: closedEyes ? "closed" : "scared",
    wet: true,
  };
  const wake = ramp(f, 300, 322);
  const blink = 1 - ramp(f, 314, 322);
  const wUp = ramp(f, 326, 360, Easing.in(Easing.quad)) * 140;
  const wTr = `translate(${S2_WHALE.x} ${S2_WHALE.y - wUp}) rotate(${S2_WHALE.r + Math.sin(f * 0.03) * 0.6}) scale(${S2_WHALE.s})`;
  const dark = ramp(f, 178, 300);
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="url(#deep)" />
      {/* permukaan dari bawah */}
      {surfY > -300 && (
        <g>
          <Paper id="s2surf" seed={70} rough={6} shadow={12} shadowOp={0.3} edge={0.5} region={WIDE}>
            <path d={waveStrip(surfY - 400, 400, 14, 0.012, 0.7, f, 0.1)} fill="#4F7F8F" />
          </Paper>
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M ${150 + i * 240} ${surfY} L ${230 + i * 240} ${surfY} L ${330 + i * 240} ${surfY + 900} L ${190 + i * 240} ${surfY + 900} Z`}
              fill="url(#ray)"
              opacity={(0.35 + 0.2 * Math.sin(f * 0.05 + i)) * (1 - dark)}
            />
          ))}
        </g>
      )}
      {/* lapis jauh */}
      <g transform={`translate(0 ${(-D * 0.35).toFixed(1)})`}>
        <Paper id="s2far" seed={71} rough={8} shadow={10} shadowOp={0.25} haze={0.35} hazeColor="#123040" region={TALL}>
          <path d={cliff(-1, 900, 150, 3, H + 600)} fill="#1F4150" />
          <path d={cliff(1, 820, 170, 6, H + 600)} fill="#1F4150" />
          {[160, 420, 700, 930].map((x, i) => (
            <Kelp key={i} x={x} base={2050} h={520 + hash(i + 5) * 200} w={18} sway={Math.sin(f * 0.03 + i) * 22} color="#1B3A48" seed={i + 50} leaves={8} />
          ))}
        </Paper>
      </g>
      {/* paus raksasa dalam gelap */}
      <g transform={wTr}>
        <Paper id="s2whale" seed={72} rough={6} shadow={14} shadowOp={0.3} haze={lerp(0.93, 0.72, wake)} hazeColor="#0A1A22" region={{ x: -620, y: -220, w: 1080, h: 480 }}>
          <Whale id="s2w" f={f} look={1} blink={1} />
        </Paper>
        {wake > 0 && <WhaleEye look={1} blink={blink} glow={wake} />}
      </g>
      {/* lapis tengah */}
      <g transform={`translate(0 ${(-D * 0.7 + 200).toFixed(1)})`}>
        <Paper id="s2mid" seed={73} rough={9} shadow={14} shadowOp={0.32} haze={0.15} hazeColor="#0B1E28" region={TALL}>
          <path d={cliff(-1, 1250, 120, 8, H + 900)} fill="#163242" />
          <path d={cliff(1, 1150, 110, 11, H + 900)} fill="#163242" />
        </Paper>
      </g>
      {/* Raka tenggelam */}
      <g transform={`translate(${kx.toFixed(1)} ${ky.toFixed(1)}) rotate(${kr.toFixed(1)}) scale(${KID1_S * 1.15})`}>
        <Paper id="s2kid" seed={74} rough={3} shadow={8} shadowOp={0.4} haze={dark * 0.3} hazeColor="#0B1E28" region={{ x: -200, y: -260, w: 400, h: 400 }}>
          <Kid pose={pose} />
        </Paper>
      </g>
      {Array.from({ length: 9 }).map((_, i) => {
        const cyc = 46;
        const age = (t - i * 6 + cyc * 10) % cyc;
        if (t > 120 && age < 30) return null;
        const head = { x: kx + 20, y: ky - 105 };
        const by = head.y - age * 3.4;
        const bx = head.x + Math.sin(age * 0.2 + i) * 9;
        return <circle key={i} cx={bx} cy={by} r={3 + hash(i + 2) * 7} fill="none" stroke="#B9D6DB" strokeWidth={2.5} opacity={0.65 * (1 - age / cyc)} />;
      })}
      {/* rumput laut dekat */}
      <g transform={`translate(0 ${(-D * 1.3 + 380).toFixed(1)})`}>
        <Paper id="s2near" seed={75} rough={5} shadow={18} shadowOp={0.45} region={TALL}>
          <Kelp x={60} base={2300} h={760} w={36} sway={Math.sin(f * 0.03) * 40} color="#0D232D" seed={1} leaves={9} />
          <SeaFan x={180} base={2300} h={420} sway={Math.sin(f * 0.035 + 1) * 12} color="#0B1E27" seed={12} />
          <Kelp x={1010} base={2300} h={820} w={36} sway={Math.sin(f * 0.03 + 2) * 40} color="#0D232D" seed={2} leaves={9} />
        </Paper>
      </g>
      <Particles f={f} y0={0} y1={H} n={40} color="#BFD6DA" dir={-1} speed={1.6} op={0.7} />
      <rect x={0} y={0} width={W} height={H} fill="url(#vigDark)" opacity={0.5 + dark * 0.5} />
      {/* sorot mata menembus gelap (di atas vinyet) */}
      {wake > 0 && (
        <g transform={wTr}>
          <WhaleEye look={1} blink={blink} glow={wake} />
        </g>
      )}
    </g>
  );
};

// =====================================================================
// S3 — paus mengangkat Raka naik (345-474)
// =====================================================================
const RIDE_POSE: Pose = {
  lean: 0,
  head: -12,
  hN: { x: 26, y: -150 },
  hF: { x: 14, y: -152 },
  fN: { x: 10, y: 64 },
  fF: { x: -4, y: 64 },
  expr: "closed",
  wet: true,
};
const S3: React.FC<{ f: number }> = ({ f }) => {
  const u = ramp(f, 345, 468, Easing.inOut(Easing.sin));
  const R = (f - 345) * 4;
  const top = mixC("#1F3E4C", "#CFE6E3", u);
  const bot = mixC("#0A1820", "#6FA0AA", u);
  const lay = (a: string, b: string) => mixC(a, b, u);
  const m = ramp(f, 345, 470, Easing.inOut(Easing.cubic));
  const wx = lerp(300, 610, m);
  const wy = lerp(1780, 760, m);
  const wr = lerp(-34, -14, m) + Math.sin(f * 0.07) * 1.5;
  const ws = 1.25;
  const surf = ramp(f, 415, 466, Easing.out(Easing.quad));
  const surfY = lerp(-260, 300, surf);
  const eyesOpen = f > 420;
  const pose: Pose = { ...RIDE_POSE, expr: eyesOpen ? "awe" : "closed", head: eyesOpen ? -30 : -12 };
  const flash = ramp(f, 452, 468);
  return (
    <g>
      <defs>
        <linearGradient id="s3bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bot} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#s3bg)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M ${120 + i * 210} -100 L ${200 + i * 210} -100 L ${380 + i * 210} 1700 L ${220 + i * 210} 1700 Z`}
          fill="url(#ray)"
          opacity={(0.2 + 0.25 * Math.sin(f * 0.05 + i)) * u}
        />
      ))}
      <g transform={`translate(0 ${(R * 0.35).toFixed(1)})`}>
        <Paper id="s3far" seed={80} rough={8} shadow={10} shadowOp={0.2} haze={0.3} hazeColor={lay("#123040", C.water0)} region={TALL}>
          <path d={cliff(-1, 100, 150, 3, 1500)} fill={lay("#1F4150", C.far)} />
          <path d={cliff(1, 0, 170, 6, 1500)} fill={lay("#1F4150", C.far)} />
        </Paper>
      </g>
      {/* ubur-ubur lewat */}
      <g transform={`translate(${830 + Math.sin(f * 0.03) * 10} ${(-200 + R * 0.95).toFixed(1)})`}>
        <Paper id="s3j1" seed={81} rough={4} shadow={10} shadowOp={0.24} haze={0.1} region={{ x: -200, y: -200, w: 400, h: 700 }}>
          <Jelly f={f} r={84} ph={0.4} />
        </Paper>
      </g>
      <g transform={`translate(${200 + Math.sin(f * 0.03 + 2) * 10} ${(-520 + R * 1.1).toFixed(1)})`}>
        <Paper id="s3j2" seed={82} rough={3} shadow={8} shadowOp={0.2} haze={0.15} region={{ x: -150, y: -150, w: 300, h: 520 }}>
          <Jelly f={f} r={56} ph={1.7} />
        </Paper>
      </g>
      {/* paus + Raka */}
      <g transform={`translate(${wx.toFixed(1)} ${wy.toFixed(1)}) rotate(${wr.toFixed(2)}) scale(${ws})`}>
        <Paper id="s3whale" seed={83} rough={6} shadow={14} shadowOp={0.3} haze={lerp(0.55, 0.04, u)} hazeColor={lay("#0E2430", C.water1)} region={{ x: -620, y: -260, w: 1080, h: 520 }}>
          <Whale id="s3w" f={f * 1.6} look={1} blink={0} />
        </Paper>
        <g transform="translate(110 -127) rotate(90) scale(1.0)">
          <Paper id="s3kid" seed={84} rough={3} shadow={6} shadowOp={0.35} haze={lerp(0.4, 0, u)} hazeColor="#0E2430" region={{ x: -200, y: -260, w: 400, h: 400 }}>
            <Kid pose={pose} />
          </Paper>
        </g>
      </g>
      {/* gelembung jejak */}
      {Array.from({ length: 16 }).map((_, i) => {
        const age = (f * 1.0 + i * 9) % 70;
        const p = rot({ x: -260, y: -10 }, { x: 0, y: 0 }, wr);
        const bx = wx + p.x * ws + (hash(i) - 0.5) * 120 + Math.sin(age * 0.2 + i) * 8;
        const by = wy + p.y * ws + age * 6;
        return <circle key={i} cx={bx} cy={by} r={4 + hash(i + 4) * 8} fill="none" stroke="#EAF5F3" strokeWidth={3} opacity={0.7 * (1 - age / 70)} />;
      })}
      {/* kawanan ikan menyingkir */}
      <Paper id="s3fish" seed={85} rough={2} shadow={6} shadowOp={0.22}>
        {Array.from({ length: 9 }).map((_, i) => {
          const side = i % 2 ? 1 : -1;
          const spread = ramp(f, 380, 430) * 260;
          const x = 540 + side * (120 + (i % 4) * 40 + spread);
          const y = 900 + (i % 3) * 40 + R * 0.6 - 300;
          return (
            <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
              <Fish f={f} s={1.1} ph={i} color={i % 3 === 0 ? C.fish2 : C.fish} dir={side} />
            </g>
          );
        })}
      </Paper>
      <g transform={`translate(0 ${(R * 1.4 - 300).toFixed(1)})`}>
        <Paper id="s3near" seed={86} rough={5} shadow={18} shadowOp={0.35} region={TALL}>
          <Kelp x={60} base={1500} h={700} w={34} sway={Math.sin(f * 0.03) * 40} color={lay("#0D232D", C.fg)} seed={1} leaves={9} />
          <Kelp x={1010} base={1500} h={760} w={34} sway={Math.sin(f * 0.03 + 2) * 40} color={lay("#0D232D", C.fg)} seed={2} leaves={9} />
        </Paper>
      </g>
      {/* permukaan mendekat */}
      {surf > 0 && (
        <g>
          <Paper id="s3surf" seed={87} rough={6} shadow={12} shadowOp={0.25} edge={0.6} region={WIDE}>
            <path d={waveStrip(surfY - 500, 500, 16, 0.012, 0.7, f, 0.1)} fill="#E4F1EE" />
          </Paper>
        </g>
      )}
      <Particles f={f} y0={0} y1={H} n={36} color="#EAF5F3" dir={-1} speed={-5} op={0.8} />
      <rect x={0} y={0} width={W} height={H} fill="url(#vigDark)" opacity={0.8 * (1 - u)} />
      <rect x={0} y={0} width={W} height={H} fill="#FFFDF7" opacity={flash} />
    </g>
  );
};

// =====================================================================
// Latar fajar bersama (S4, S6)
// =====================================================================
// =====================================================================
// S4 — fajar, sirip berbekas jaring (466-662)
// =====================================================================
const WL4 = 960;
const S4_W = { x: 500, y: WL4 + 50, r: -3, s: 1.3 };
const S4_KID: P = { x: -70, y: -112 };
const S4: React.FC<{ f: number }> = ({ f }) => {
  const zoom = ramp(f, 572, 640, Easing.inOut(Easing.cubic));
  const finLift = ramp(f, 548, 586, Easing.inOut(Easing.cubic)) * 96;
  const wy = S4_W.y + Math.sin(f * 0.06) * 6;
  const wr = S4_W.r + Math.sin(f * 0.045) * 1;
  // titik bekas luka (koordinat lokal paus) -> dunia, untuk fokus kamera
  const finAng = Math.sin(f * 0.05 + 1) * 8 + 4 + finLift;
  const scarL = rot({ x: 60, y: 160 }, { x: 150, y: 50 }, finAng);
  const scarW = (() => {
    const q = rot({ x: scarL.x * S4_W.s, y: scarL.y * S4_W.s }, { x: 0, y: 0 }, wr);
    return { x: S4_W.x + q.x, y: wy + q.y };
  })();
  const Z = 1 + 0.75 * zoom;
  const FX = scarW.x;
  const FY = scarW.y;
  const tgt = { x: lerp(FX, 560, zoom), y: lerp(FY, 1000, zoom) };
  const cam = (d: number) => {
    const z = 1 + (Z - 1) * (0.25 + 0.75 * d) + d * 0.03 * ramp(f, 466, 640);
    return `translate(${tgt.x.toFixed(2)} ${tgt.y.toFixed(2)}) scale(${z.toFixed(4)}) translate(${(-FX).toFixed(2)} ${(-FY).toFixed(2)})`;
  };
  // Raka: batuk -> duduk tegak -> meraih sirip
  const cough = f < 506;
  const shakeC = cough ? Math.sin(f * 1.3) * 4 * (pulse(f, 476, 10) + pulse(f, 492, 10)) : 0;
  const upT = ramp(f, 500, 530);
  const reach = ramp(f, 588, 622, Easing.inOut(Easing.cubic));
  const touch = mixP({ x: 92, y: 36 }, { x: 128, y: 14 }, 0);
  void touch;
  // target tangan dalam koordinat Raka (skala 1.05, tanpa rotasi): dari titik sirip di lokal paus
  const handTgtWhale = rot({ x: 70, y: 170 }, { x: 150, y: 50 }, finAng);
  const handTgt = { x: (handTgtWhale.x - S4_KID.x) / 1.05, y: (handTgtWhale.y - S4_KID.y) / 1.05 };
  const pose: Pose = {
    lean: lerp(lerp(28, 0, upT) + shakeC, 30, reach),
    head: lerp(lerp(18, -22, upT), 20, reach),
    hN: mixP(mixP({ x: 34, y: 6 }, { x: 40, y: 2 }, upT), handTgt, reach),
    hF: mixP({ x: 18, y: 8 }, { x: -24, y: 10 }, upT),
    fN: { x: 40, y: 50 },
    fF: { x: 26, y: 54 },
    expr: cough ? "cough" : f < 560 ? (f < 530 ? "closed" : "smile") : "awe",
    wet: true,
  };
  const drops = f - 466;
  const flash = 1 - ramp(f, 466, 484);
  const scar = ramp(f, 560, 590);
  return (
    <g>
      <DawnBack f={f} wl={WL4} cam={cam} sun={{ x: 830, y: WL4 - 300 }} id="s4" />
      <g transform={cam(0.4)}>
        <Paper id="s4wb" seed={18} rough={5} shadow={8} shadowOp={0.2} region={WIDE}>
          <path d={waveStrip(WL4 - 12, 84, 9, 0.014, 1.2, f, 0.06, -400, W + 400)} fill="url(#wback)" />
        </Paper>
      </g>
      <g transform={cam(0.5)}>
        <g transform={`translate(${S4_W.x} ${wy.toFixed(1)}) rotate(${wr.toFixed(2)}) scale(${S4_W.s})`}>
          <Paper id="s4whale" seed={12} rough={6} shadow={14} shadowOp={0.3} region={{ x: -620, y: -260, w: 1080, h: 520 }}>
            <Whale id="s4w" f={f} look={ramp(f, 520, 560)} blink={pulse(f, 540, 4)} finLift={finLift} scar={scar} />
          </Paper>
          <g transform={`translate(${S4_KID.x} ${S4_KID.y}) scale(1.05)`}>
            <Paper id="s4kid" seed={19} rough={3} shadow={7} shadowOp={0.3} region={{ x: -220, y: -260, w: 440, h: 420 }}>
              <Kid pose={pose} />
            </Paper>
          </g>
        </g>
        {/* air menetes dari tubuh paus */}
        {drops < 60 &&
          Array.from({ length: 14 }).map((_, i) => {
            const a = Math.max(0, drops - i * 2);
            const x = 200 + i * 52 + (hash(i) - 0.5) * 30;
            const y = WL4 - 160 - 40 * hash(i + 3) + a * a * 0.35;
            if (y > WL4 + 10) return null;
            return <ellipse key={i} cx={x} cy={y} rx={6} ry={10} fill="#F2FAF8" opacity={0.85} />;
          })}
      </g>
      {/* air tembus pandang di depan bagian paus yang terendam */}
      <g transform={cam(0.55)}>
        <rect x={-400} y={WL4 + 40} width={W + 800} height={H} fill={C.water1} opacity={0.42} />
        <Paper id="s4wfr" seed={20} rough={5} shadow={10} shadowOp={0.26} edge={0.5} region={WIDE}>
          <path d={waveStrip(WL4 + 8, 64, 10, 0.011, 2.4, f, 0.075, -400, W + 400)} fill="url(#wfront)" />
        </Paper>
      </g>
      <g transform={cam(0.62)}>
        <g transform={`translate(${250 + Math.sin(f * 0.025) * 12} ${1300 - (f - 466) * 0.25})`}>
          <Paper id="s4j" seed={15} rough={4} shadow={10} shadowOp={0.24} region={{ x: -200, y: -200, w: 400, h: 700 }}>
            <Jelly f={f} r={70} ph={0} />
          </Paper>
        </g>
        <Paper id="s4fish" seed={17} rough={2} shadow={6} shadowOp={0.22} region={WIDE}>
          {Array.from({ length: 7 }).map((_, i) => {
            const x = 1200 - (f - 466) * 3 - (i % 4) * 46 - hash(i + 3) * 30;
            const y = 1420 + (i % 3) * 34 + Math.sin(f * 0.08 + i) * 10;
            return (
              <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                <Fish f={f} s={1.1} ph={i * 1.3} color={i % 3 === 0 ? C.fish2 : C.fish} dir={-1} />
              </g>
            );
          })}
        </Paper>
      </g>
      <g transform={cam(0.78)}>
        <Paper id="s4nc" seed={21} rough={10} shadow={16} shadowOp={0.32} region={WIDE}>
          <path d={cliff(-1, 1500, 110, 11)} fill={C.near} />
          <path d={cliff(1, 1440, 120, 13)} fill={C.near} />
          <path d={ridge(1900, 70, 46, 12)} fill={C.near2} />
        </Paper>
      </g>
      <g transform={cam(1)}>
        <Paper id="s4fg" seed={22} rough={5} shadow={18} shadowOp={0.35} region={WIDE}>
          <Kelp x={40} base={2000} h={420} w={30} sway={Math.sin(f * 0.03) * 40} color={C.fg} seed={1} leaves={8} />
          <Kelp x={1030} base={2000} h={460} w={30} sway={Math.sin(f * 0.03 + 2) * 40} color={C.fg} seed={2} leaves={8} />
        </Paper>
      </g>
      <Particles f={f} y0={WL4 + 60} y1={H} n={34} />
      <rect x={0} y={0} width={W} height={H} fill="#FFFDF7" opacity={flash} />
    </g>
  );
};

// =====================================================================
// S5 — kilas balik sepia: Raka kecil memotong jaring (640-812)
// =====================================================================
const WL5 = 1120;
const S5: React.FC<{ f: number }> = ({ f }) => {
  const cut = 706;
  const free = ramp(f, cut + 4, cut + 70, Easing.inOut(Easing.quad));
  const saw = f < cut ? Math.sin(f * 0.9) * 9 : 0;
  // anak paus
  const bx = lerp(865, 1230, free) + (f < cut ? Math.sin(f * 0.25) * 6 : 0);
  const by = WL5 + 6 + Math.sin(f * 0.08) * 5 - Math.sin(Math.PI * free) * 60;
  const br = (f < cut ? Math.sin(f * 0.3) * 5 : 0) - Math.sin(Math.PI * free) * 14;
  const boat = { x: 380, y: WL5 - 8 + Math.sin(f * 0.07) * 5, r: Math.sin(f * 0.06) * 2, s: 1.25 };
  const KH: P = { x: 116, y: -66 };
  const KS = 0.82;
  // tangan pisau ke titik potong jaring (dunia -> lokal Raka)
  const toKid = (p: P): P => {
    const q = rot({ x: p.x - boat.x, y: p.y - boat.y }, { x: 0, y: 0 }, -boat.r);
    return { x: (q.x / boat.s - KH.x) / KS, y: (q.y / boat.s - KH.y) / KS };
  };
  const cutPt: P = { x: 636, y: 1088 };
  const after = ramp(f, cut + 6, cut + 30);
  const knifeHand = toKid({ x: cutPt.x + saw * 0.7, y: cutPt.y - saw * 0.5 });
  const raised = { x: 40, y: -40 };
  const pose: Pose = {
    lean: lerp(58, 20, after),
    head: lerp(-6, -18, after),
    hN: mixP(knifeHand, raised, after),
    hF: mixP(toKid({ x: 602, y: 1068 }), { x: 30, y: 30 }, after),
    fN: { x: 30, y: 30 },
    fF: { x: 16, y: 34 },
    expr: f < cut + 8 ? "calm" : "smile",
    hat: true,
    knife: true,
  };
  const netA = ramp(f, cut, cut + 50);
  return (
    <g>
      <g filter="url(#sepia)"><g transform="translate(540 1000) scale(1.35) translate(-620 -1080)">
        <rect x={-100} y={-100} width={W + 200} height={WL5 + 100} fill="url(#sky)" />
        <rect x={-100} y={WL5 - 10} width={W + 200} height={H} fill="url(#sea)" />
        <Paper id="s5sun" seed={90} rough={5} shadow={6} shadowOp={0.12} edge={0.5}>
          <circle cx={260} cy={WL5 - 520} r={120} fill={C.sunHalo} opacity={0.7} />
          <circle cx={260} cy={WL5 - 520} r={86} fill={C.sun} />
        </Paper>
        <Paper id="s5cl" seed={91} rough={6} shadow={8} shadowOp={0.15}>
          <path d={`M ${600 - (f - 640) * 0.2} ${WL5 - 640} C 680 ${WL5 - 680} 760 ${WL5 - 670} 810 ${WL5 - 684} C 880 ${WL5 - 700} 960 ${WL5 - 676} 1020 ${WL5 - 646} Z`} fill={C.cloud} />
        </Paper>
        <Paper id="s5isl" seed={92} rough={6} shadow={6} shadowOp={0.16}>
          <path d={`M 560 ${WL5 - 4} C 610 ${WL5 - 80} 680 ${WL5 - 110} 750 ${WL5 - 100} C 810 ${WL5 - 92} 850 ${WL5 - 50} 900 ${WL5 - 4} Z`} fill={C.island} />
        </Paper>
        <Paper id="s5wb" seed={93} rough={5} shadow={8} shadowOp={0.2}>
          <path d={waveStrip(WL5 - 12, 84, 8, 0.014, 1.2, f, 0.06)} fill="url(#wback)" />
        </Paper>
        <Paper id="s5ridge" seed={94} rough={8} shadow={12} shadowOp={0.2} haze={0.15} hazeColor={C.water0}>
          <path d={ridge(1800, 120, 54, 5)} fill={C.far2} />
        </Paper>
        {/* anak paus terjerat */}
        <g transform={`translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${br.toFixed(2)}) scale(0.45)`}>
          <Paper id="s5whale" seed={95} rough={6} shadow={12} shadowOp={0.3} region={{ x: -620, y: -260, w: 1080, h: 520 }}>
            <Whale id="s5w" f={f * 2} look={0.6} blink={pulse(f, 690, 4)} />
          </Paper>
        </g>
        {/* jaring: utuh lalu terbelah dan tenggelam */}
        <g opacity={1 - netA}>
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${700 + side * netA * 60} ${1090 + netA * 140}) rotate(${side * netA * 25})`}>
              <Paper id={`s5net${side}`} seed={96 + side} rough={2} shadow={4} shadowOp={0.25} region={{ x: -200, y: -150, w: 400, h: 300 }}>
                <path
                  d={side < 0 ? "M -70 -66 C -110 -40 -110 40 -70 66 L 0 60 L 0 -60 Z" : "M 0 -60 L 70 -66 C 110 -40 110 40 70 66 L 0 60 Z"}
                  fill="url(#netpat2)"
                />
                <path d={side < 0 ? "M -70 -66 C -110 -40 -110 40 -70 66" : "M 70 -66 C 110 -40 110 40 70 66"} stroke="#7A5A38" strokeWidth={6} fill="none" />
              </Paper>
            </g>
          ))}
          {f < cut + 2 && <path d={`M 630 1060 C 650 1080 640 1100 632 1120`} stroke="#7A5A38" strokeWidth={6} fill="none" />}
        </g>
        <g transform={`translate(${boat.x} ${boat.y.toFixed(1)}) rotate(${boat.r.toFixed(2)}) scale(${boat.s})`}>
          <Paper id="s5boat" seed={97} rough={3} shadow={8} shadowOp={0.28} region={{ x: -320, y: -360, w: 700, h: 520 }}>
            <g transform={`translate(${KH.x} ${KH.y}) scale(${KS})`}>
              <Kid pose={pose} part="legs" />
            </g>
            <Hull />
            <g transform={`translate(${KH.x} ${KH.y}) scale(${KS})`}>
              <Kid pose={pose} part="body" />
            </g>
          </Paper>
        </g>
        {/* percik anak paus pergi */}
        {f > 740 && f < 780 && (
          <Paper id="s5spl" seed={98} rough={4} shadow={6} shadowOp={0.25} edge={0.6}>
            {Array.from({ length: 10 }).map((_, i) => {
              const a = (f - 740) / 40;
              const ang = -Math.PI * (0.2 + 0.6 * (i / 9));
              const sp = 90 + 60 * hash(i + 8);
              return <ellipse key={i} cx={1000 + Math.cos(ang) * sp * a} cy={WL5 + Math.sin(ang) * sp * a * 1.6 + 200 * a * a} rx={8} ry={12} fill="#F4FAF8" opacity={1 - a} />;
            })}
          </Paper>
        )}
        <Paper id="s5wf" seed={99} rough={5} shadow={10} shadowOp={0.26} edge={0.5}>
          <path d={waveStrip(WL5 + 8, 64, 10, 0.011, 2.4, f, 0.075)} fill="url(#wfront)" />
        </Paper>
        <Paper id="s5fg" seed={100} rough={5} shadow={18} shadowOp={0.35}>
          <Kelp x={60} base={1990} h={460} w={30} sway={Math.sin(f * 0.03) * 40} color={C.fg} seed={1} leaves={8} />
          <SeaFan x={950} base={1990} h={300} sway={Math.sin(f * 0.035 + 2.6) * 12} color={C.fg2} seed={21} />
        </Paper>
        <Particles f={f} y0={WL5 + 60} y1={H} n={26} />
      </g></g>
      {/* bingkai kenangan: kertas sobek */}
      <TornFrame id="s5frame" />
    </g>
  );
};

// =====================================================================
// S6 — reuni (795-982)
// =====================================================================
const WL6 = 1250;
const S6: React.FC<{ f: number }> = ({ f }) => {
  const out = ramp(f, 898, 972, Easing.inOut(Easing.cubic));
  const Z = 1 - 0.45 * out;
  const PX = 600;
  const PY = WL6;
  const zoomT = `translate(${PX} ${PY + out * 60}) scale(${Z.toFixed(4)}) translate(${-PX} ${-PY})`;
  const camBack = (d: number) => `translate(${(Math.sin(f * 0.02) * 4 * d).toFixed(2)} ${(out * 40 * d).toFixed(2)})`;
  const wy = WL6 - 88 + Math.sin(f * 0.05) * 5;
  const wr = -2 + Math.sin(f * 0.04) * 0.8;
  // bicara: mulut mengikuti kata
  const speak = (a: number, b: number) => (f >= a && f <= b ? 0.35 + 0.65 * Math.abs(Math.sin((f - a) * 0.55)) : 0);
  const talk = Math.max(speak(809, 826), speak(836, 874));
  const blinkW = pulse(f, 882, 7);
  const kidPose: Pose = {
    lean: lerp(28, 18, out) + Math.sin(f * 0.06) * 1.5,
    head: f < 880 ? 16 : lerp(16, 4, ramp(f, 880, 900)),
    hN: { x: 82, y: 40 },
    hF: { x: 40, y: 18 },
    fN: { x: 40, y: 50 },
    fF: { x: 26, y: 54 },
    expr: f < 806 ? "awe" : f < 878 ? "talk" : "smile",
    talk,
    wet: true,
    tear: f > 850,
  };
  const spoutA = f - 890;
  const boatIn = ramp(f, 900, 972);
  return (
    <g>
      <DawnBack f={f} wl={WL6} cam={camBack} sun={{ x: 250, y: WL6 - 230 }} id="s6" />
      <g transform={zoomT}>
        <Paper id="s6wb" seed={110} rough={5} shadow={8} shadowOp={0.2} region={{ x: -1200, y: 0, w: W + 2400, h: H + 600 }}>
          <path d={waveStrip(WL6 - 12, 84, 9, 0.014, 1.2, f, 0.06, -1200, W + 1200)} fill="url(#wback)" />
        </Paper>
        {/* perahu Raka, sudah tegak lagi, hanyut mendekat */}
        <g transform={`translate(${lerp(1420, 1240, boatIn).toFixed(1)} ${(WL6 - 14 + Math.sin(f * 0.08) * 6).toFixed(1)}) rotate(${(Math.sin(f * 0.07) * 3).toFixed(2)}) scale(1.6)`}>
          <Paper id="s6boat" seed={111} rough={3} shadow={8} shadowOp={0.28} region={{ x: -300, y: -200, w: 600, h: 300 }}>
            <Hull />
          </Paper>
        </g>
        <g transform={`translate(244 ${wy.toFixed(1)}) rotate(${wr.toFixed(2)}) scale(2.2)`}>
          <Paper id="s6whale" seed={112} rough={6} shadow={14} shadowOp={0.3} region={{ x: -620, y: -260, w: 1080, h: 520 }}>
            <Whale id="s6w" f={f} look={1} blink={blinkW} scar={1} mouth={ramp(f, 884, 896) * (1 - ramp(f, 930, 950))} />
          </Paper>
          <g transform="translate(120 -112) scale(1.1)">
            <Paper id="s6kid" seed={113} rough={3} shadow={7} shadowOp={0.3} region={{ x: -220, y: -260, w: 440, h: 420 }}>
              <Kid pose={kidPose} />
            </Paper>
          </g>
          {/* semburan napas paus */}
          {spoutA > 0 && spoutA < 60 && (
            <g transform="translate(30 -110)">
              <Paper id="s6spout" seed={114} rough={4} shadow={6} shadowOp={0.2} edge={0.7} region={{ x: -300, y: -500, w: 600, h: 560 }}>
                {Array.from({ length: 16 }).map((_, i) => {
                  const a = Math.max(0, spoutA - i * 1.2) / 60;
                  const ang = -Math.PI / 2 + (hash(i + 30) - 0.5) * 0.9;
                  const sp = 340 + 120 * hash(i + 31);
                  const x = Math.cos(ang) * sp * a;
                  const y = Math.sin(ang) * sp * a + 380 * a * a;
                  return <ellipse key={i} cx={x} cy={y} rx={10} ry={16} fill="#F7FBF9" opacity={a > 0 ? 1 - a : 0} />;
                })}
                <path
                  d={`M -14 0 C -30 ${-100 * ramp(spoutA, 0, 14)} -90 ${-180 * ramp(spoutA, 0, 14)} -110 ${-250 * ramp(spoutA, 0, 14)} C -60 ${-230 * ramp(spoutA, 0, 14)} -30 ${-260 * ramp(spoutA, 0, 14)} 0 ${-280 * ramp(spoutA, 0, 14)} C 30 ${-260 * ramp(spoutA, 0, 14)} 60 ${-230 * ramp(spoutA, 0, 14)} 110 ${-250 * ramp(spoutA, 0, 14)} C 90 ${-180 * ramp(spoutA, 0, 14)} 30 ${-100 * ramp(spoutA, 0, 14)} 14 0 Z`}
                  fill="#F2F8F6"
                  opacity={1 - ramp(spoutA, 20, 40)}
                />
              </Paper>
            </g>
          )}
        </g>
      </g>
      {/* air di depan */}
      <g>
        <rect x={-100} y={WL6 + 40} width={W + 200} height={H} fill={C.water1} opacity={0.42} />
        <Paper id="s6wfr" seed={115} rough={5} shadow={10} shadowOp={0.26} edge={0.5}>
          <path d={waveStrip(WL6 + 8, 64, 10, 0.011, 2.4, f, 0.075)} fill="url(#wfront)" />
        </Paper>
        <Paper id="s6fg" seed={116} rough={5} shadow={18} shadowOp={0.35}>
          <Kelp x={40} base={2000} h={380} w={30} sway={Math.sin(f * 0.03) * 40} color={C.fg} seed={1} leaves={8} />
          <Kelp x={1030} base={2000} h={420} w={30} sway={Math.sin(f * 0.03 + 2) * 40} color={C.fg} seed={2} leaves={8} />
        </Paper>
        <Particles f={f} y0={WL6 + 60} y1={H} n={26} />
      </g>
    </g>
  );
};

// =====================================================================
// S7 — penutup (976-1040)
// =====================================================================
const S7: React.FC<{ f: number }> = ({ f }) => {
  const t = f - 976;
  const a = (d: number) => ramp(t, d, d + 10, Easing.out(Easing.back(1.4)));
  const wl = 1250;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="url(#sky)" />
      <rect x={0} y={wl} width={W} height={H} fill="url(#sea)" />
      <Paper id="s7sun" seed={120} rough={5} shadow={6} shadowOp={0.12} edge={0.5}>
        <circle cx={540} cy={wl - 40} r={170} fill={C.sunHalo} opacity={0.7} />
        <circle cx={540} cy={wl - 40} r={110} fill={C.sun} />
      </Paper>
      <g transform={`translate(${520 + t * 0.6} ${wl + 40}) scale(0.32)`}>
        <Paper id="s7whale" seed={121} rough={6} shadow={10} shadowOp={0.25} haze={0.15} region={{ x: -620, y: -260, w: 1080, h: 520 }}>
          <Whale id="s7w" f={f} look={0} blink={0} />
        </Paper>
      </g>
      {[0, 1, 2].map((i) => (
        <Paper key={i} id={`s7w${i}`} seed={122 + i} rough={5} shadow={10} shadowOp={0.25} edge={0.5}>
          <path d={waveStrip(wl + 30 + i * 160, 200, 10 + i * 3, 0.011 + i * 0.002, i * 1.3, f, 0.07)} fill={[C.wave1, C.wave2, C.near][i]} />
        </Paper>
      ))}
      <g opacity={Math.min(1, a(0) * 1.3)} transform={`translate(540 520) rotate(-1.2) scale(${0.85 + 0.15 * a(0)})`}>
        <Paper id="s7c1" seed={130} rough={6} shadow={8} shadowOp={0.35} edge={0.6} region={{ x: -560, y: -200, w: 1120, h: 400 }}>
          <rect x={-490} y={-120} width={980} height={240} rx={6} fill={C.card} />
        </Paper>
        <text x={0} y={-14} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={90} fill={C.cardInk}>
          Mau bikin video kayak gini
        </text>
        <text x={0} y={76} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={90} fill={C.cardInk}>
          dari ketikan?
        </text>
      </g>
      <g opacity={Math.min(1, a(8) * 1.3)} transform={`translate(540 820) rotate(1) scale(${0.85 + 0.15 * a(8)})`}>
        <Paper id="s7c2" seed={131} rough={6} shadow={8} shadowOp={0.35} edge={0.6} region={{ x: -560, y: -200, w: 1120, h: 400 }}>
          <rect x={-470} y={-62} width={940} height={124} rx={6} fill="#F7D7B4" />
        </Paper>
        <text x={0} y={22} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={74} fill={C.cardInk}>
          Komen MAU, link aku kirim ke DM
        </text>
      </g>
      <g opacity={Math.min(1, a(14) * 1.3)} transform={`translate(540 1010) scale(${0.85 + 0.15 * a(14)})`}>
        <Paper id="s7c3" seed={132} rough={5} shadow={6} shadowOp={0.3} edge={0.6} region={{ x: -560, y: -200, w: 1120, h: 400 }}>
          <rect x={-420} y={-44} width={840} height={88} rx={6} fill={C.card} />
        </Paper>
        <text x={0} y={16} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={54} fill={C.cardInk}>
          Dibuat dari 1 cerita yang diketik ·{" "}
          <tspan fill="#B8613A" fontSize={60}>
            TypeMotion
          </tspan>
        </text>
      </g>
    </g>
  );
};

// =====================================================================
// Teks besar per kalimat VO
// =====================================================================
const CAPS: { from: number; to: number; lines: Word[][]; tone?: "card" | "kid" }[] = [
  { from: 0, to: 76, lines: [words("Malam itu,", [3, 14]), words("laut marah besar.", [38, 52, 63])] },
  { from: 77, to: 165, lines: [words("Ombak setinggi rumah", [78, 89, 100]), words("menghantam perahu Raka.", [111, 130, 138])] },
  { from: 168, to: 253, lines: [words("Raka tenggelam...", [171, 183]), words("makin dalam.", [218, 232])] },
  { from: 258, to: 345, lines: [words("Lalu...", [260]), words("sesuatu membuka mata.", [285, 307, 319])] },
  { from: 350, to: 455, lines: [words("Seekor paus raksasa", [353, 367, 376]), words("mengangkatnya naik.", [397, 418])] },
  { from: 486, to: 563, lines: [words("Fajar.", [489]), words("Raka masih bernapas.", [517, 526, 533])] },
  { from: 566, to: 648, lines: [words("Di siripnya, ada", [569, 573, 605]), words("bekas luka jaring.", [611, 620, 628])] },
  { from: 654, to: 730, lines: [words("Dulu, Raka kecil", [656, 680, 689]), words("memotong jaring", [706, 721])] },
  { from: 731, to: 800, lines: [words("yang menjerat", [734, 737]), words("seekor anak paus.", [750, 763, 771])] },
  { from: 806, to: 890, lines: [words("\"Kamu... paus kecil", [809, 836, 847]), words("yang dulu?\"", [858, 865])], tone: "kid" },
  { from: 900, to: 975, lines: [words("Laut tidak", [903, 923]), words("pernah lupa.", [936, 956])] },
];

// =====================================================================
export const KertasPotongCerita: React.FC = () => {
  const f = useCurrentFrame();
  const vis = (a: number, b: number) => f >= a && f < b;
  const s2op = ramp(f, 178, 194);
  const s3op = ramp(f, 345, 360);
  const s5in = ramp(f, 640, 664, Easing.inOut(Easing.cubic));
  const s6op = ramp(f, 795, 812);
  const s7op = ramp(f, 976, 988);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0C1E28" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        {vis(0, 195) && <S1 f={f} />}
        {vis(178, 361) && (
          <g opacity={s2op}>
            <S2 f={f} />
          </g>
        )}
        {vis(345, 467) && (
          <g opacity={s3op}>
            <S3 f={f} />
          </g>
        )}
        {vis(466, 665) && <S4 f={f} />}
        {vis(640, 813) && (
          <PaperWipe p={s5in} id="s5wipe">
            <S5 f={f} />
          </PaperWipe>
        )}
        {vis(795, 983) && (
          <g opacity={s6op}>
            <S6 f={f} />
          </g>
        )}
        {vis(976, 1041) && (
          <g opacity={s7op}>
            <S7 f={f} />
          </g>
        )}
        {CAPS.map((c, i) => (
          <Caption key={i} f={f} from={c.from} to={c.to} lines={c.lines} tone={c.tone} />
        ))}
        {f < 976 && <Label f={f} />}
        <rect x={0} y={0} width={W} height={H} fill="url(#vig)" />
        <rect x={0} y={0} width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

// =====================================================================
// Sampul 1080x1350: adegan reuni + judul besar + nama gaya
// =====================================================================
export const PausSampul: React.FC = () => {
  const f = 896;
  return (
    <AbsoluteFill style={{ backgroundColor: C.sky0 }}>
      <svg width={W} height={1350} viewBox={`0 0 ${W} 1350`}>
        <Defs />
        <g transform="translate(0 -300)">
          <S6 f={f} />
        </g>
        <g transform="translate(540 170) rotate(-1.5)">
          <Paper id="cov-title" seed={150} rough={6} shadow={10} shadowOp={0.38} edge={0.6} region={{ x: -560, y: -260, w: 1120, h: 520 }}>
            <rect x={-440} y={-128} width={880} height={256} rx={8} fill={C.card} />
          </Paper>
          <text x={0} y={-18} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={112} fill={C.cardInk}>
            Nelayan Kecil
          </text>
          <text x={0} y={90} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={112} fill={C.cardInk}>
            dan Paus
          </text>
        </g>
        <g transform="translate(540 1200) rotate(1)">
          <Paper id="cov-style" seed={151} rough={5} shadow={7} shadowOp={0.32} edge={0.6} region={{ x: -460, y: -120, w: 920, h: 240 }}>
            <rect x={-380} y={-50} width={760} height={100} rx={6} fill="#F7D7B4" />
          </Paper>
          <text x={0} y={22} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={66} fill={C.cardInk}>
            Gaya Kertas Potong Berlapis
          </text>
        </g>
        <rect x={0} y={0} width={W} height={1350} fill="url(#vig)" />
        <rect x={0} y={0} width={W} height={1350} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};
