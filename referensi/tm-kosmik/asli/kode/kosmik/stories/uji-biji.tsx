/**
 * CERITA UJI (11 dtk, 330 frame, tanpa audio): "Yang keluar duluan dari biji ternyata akar".
 * Dibuat hanya dari SKILL.md + kit. Beat: 1 tetes air jatuh, biji di dalam tanah membengkak (hook, frame 0 bergerak)
 * -> 2 zoomIn ke biji: kulit retak, AKAR keluar duluan ke bawah (twist) -> 3 zoomOut: tunas naik menembus tanah,
 * dua daun membuka, Bulet bersorak.
 * Fakta (kualitatif, dua sumber): pada perkecambahan, bakal akar (radikula) keluar lebih dulu, baru tunas
 * (Britannica "germination"; materi biologi perkecambahan, mis. Khan Academy / buku biologi SMP).
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { Burst, Glow } from "../kit/bodies";
import { Bulet, autoBlink } from "../kit/bulet";
import { Scenes, Stage, camOf, camPath } from "../kit/camera";
import { SkyGrad } from "../kit/land";
import { K, hash } from "../kit/palette";
import { BigText, Brand, Tag, w } from "../kit/text";

export const UJI_FRAMES = 330;
const S1 = 110;
const S2 = 220;
const GROUND = 980; // permukaan tanah
const SEED: [number, number] = [540, 1330];

/* ---- set baru: tanah potong-lintang (pola Pantai: langit -> tanah jauh -> tanah dekat -> tokoh) */
const Kebun: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <SkyGrad id="kb" c={[K.day0, K.day1, K.day2]} y0={-200} y1={GROUND} />
    <circle cx={880} cy={560} r={260} fill="url(#k-glow-warm)" opacity={0.6} />
    <path d={`M-300 ${GROUND - 70} Q200 ${GROUND - 170} 600 ${GROUND - 90} Q900 ${GROUND - 40} 1400 ${GROUND - 120} L1400 ${GROUND} L-300 ${GROUND}Z`} fill="#7FD49A" />
    <rect x={-400} y={GROUND} width={1900} height={1400} fill="#8A5A3C" />
    <rect x={-400} y={GROUND} width={1900} height={40} fill="#5FBF6B" />
    <rect x={-400} y={GROUND + 260} width={1900} height={1200} fill="#7A4C33" />
    <rect x={-400} y={GROUND + 640} width={1900} height={900} fill="#6A402C" />
    {Array.from({ length: 30 }, (_, i) => (
      <ellipse key={i} cx={hash(i * 3.1) * 1300 - 100} cy={GROUND + 80 + hash(i * 7.3) * 1000} rx={10 + hash(i) * 22} ry={7 + hash(i * 2) * 12} fill="#A8775A" opacity={0.6} />
    ))}
    {Array.from({ length: 16 }, (_, i) => (
      <path key={`g${i}`} d={`M${i * 80 - 40} ${GROUND + 4} q6 -34 ${14 + Math.sin(f * 0.08 + i) * 4} -44 q-2 24 6 44Z`} fill="#4FB860" />
    ))}
    {children}
  </g>
);

/** Biji kacang hijau (pola Planet: gradasi 3 warna + kilau). crack 0..1 = kulit retak. */
const Biji: React.FC<{ x: number; y: number; r: number; swell: number; crack: number; id: string }> = ({ x, y, r, swell, crack, id }) => (
  <g transform={`translate(${x} ${y}) scale(${1 + swell * 0.18} ${1 + swell * 0.12}) rotate(-12)`}>
    <defs>
      <radialGradient id={`bj-${id}`} cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#C8F27A" />
        <stop offset="0.6" stopColor="#6CC24A" />
        <stop offset="1" stopColor="#3C8A35" />
      </radialGradient>
    </defs>
    <ellipse rx={r * 1.25} ry={r} fill={`url(#bj-${id})`} />
    <ellipse cx={-r * 0.1} cy={r * 0.15} rx={r * 0.35} ry={r * 0.12} fill="#F4F7E0" opacity={0.9} />
    <path d={`M${-r * 0.9} ${-r * 0.35} A${r * 1.1} ${r * 0.9} 0 0 1 ${-r * 0.2} ${-r * 0.9}`} stroke="#FFFFFF" strokeWidth={r * 0.08} strokeLinecap="round" fill="none" opacity={0.7} />
    {crack > 0 && (
      <path d={`M${r * 0.2} ${r * 0.95} l${r * 0.12} ${-r * 0.4 * crack} l${-r * 0.15} ${-r * 0.3 * crack} l${r * 0.1} ${-r * 0.35 * crack}`} stroke="#2E5E22" strokeWidth={r * 0.07} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    )}
  </g>
);

/** Akar putih melengkung tumbuh ke bawah, len 0..1. */
const Akar: React.FC<{ x: number; y: number; len: number; s?: number; f: number }> = ({ x, y, len, s = 1, f }) => {
  if (len <= 0) return null;
  const L = 520 * len;
  const pts: string[] = [];
  for (let d = 0; d <= L; d += 8) pts.push(`${Math.sin(d * 0.012 + 0.5) * 40 * (d / 520)},${d}`);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <polyline points={pts.join(" ")} fill="none" stroke="#FFF6E6" strokeWidth={22} strokeLinecap="round" />
      <polyline points={pts.join(" ")} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
      {len > 0.5 &&
        [0.45, 0.65, 0.85].map((t, i) => {
          const d = L * t;
          const bx = Math.sin(d * 0.012 + 0.5) * 40 * (d / 520);
          const g = ramp(len, 0.5 + i * 0.1, 0.8 + i * 0.07);
          return <path key={i} d={`M${bx} ${d} q${(i % 2 ? -1 : 1) * 40 * g} ${20 * g} ${(i % 2 ? -1 : 1) * 70 * g} ${60 * g}`} stroke="#FFF6E6" strokeWidth={8} fill="none" strokeLinecap="round" />;
        })}
      <circle cx={Math.sin(L * 0.012 + 0.5) * 40 * (L / 520)} cy={L} r={30} fill="url(#k-glow-white)" opacity={0.5 + 0.3 * Math.sin(f * 0.3)} />
    </g>
  );
};

/** Tunas: batang hijau naik dari biji ke atas tanah, dua daun membuka (open 0..1). */
const Tunas: React.FC<{ x: number; y: number; h: number; open: number; f: number }> = ({ x, y, h, open, f }) => {
  if (h <= 0) return null;
  const top = y - h;
  const sway = Math.sin(f * 0.07) * 6 * open;
  return (
    <g>
      <path d={`M${x} ${y} Q${x - 30} ${y - h * 0.5} ${x + sway} ${top}`} stroke="#5DBB4A" strokeWidth={18} fill="none" strokeLinecap="round" />
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${x + sway} ${top}) rotate(${sd * lerp(10, 70, open)}) scale(${0.3 + 0.7 * open})`}>
          <path d={`M0 0 Q${sd * 30} -90 ${sd * 110} -70 Q${sd * 80} -10 0 0Z`} fill={sd > 0 ? "#7FDB5A" : "#5DBB4A"} />
          <path d={`M0 0 Q${sd * 50} -55 ${sd * 100} -66`} stroke="#C8F27A" strokeWidth={4} fill="none" />
        </g>
      ))}
    </g>
  );
};

/** Gembor (alat siram) kecil di tangan Bulet (pola properti: bentuk rata + sisi gelap + kilau). */
const Gembor: React.FC<{ tilt: number }> = ({ tilt }) => (
  <g transform={`rotate(${tilt})`}>
    <rect x={-10} y={-34} width={64} height={46} rx={12} fill={K.coral} />
    <rect x={-10} y={0} width={64} height={12} rx={6} fill="#D9534A" />
    <path d="M52 -20 L96 -44 L100 -36 L56 -8Z" fill={K.coral} />
    <path d="M-6 -30 l18 0" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
  </g>
);

/* ---- adegan 1: tetes air + biji membengkak */
const Adegan1: React.FC<{ f: number }> = ({ f }) => {
  const k = camPath(f, [
    { f: 0, x: 540, y: 1150, z: 1.0 },
    { f: S1, x: 540, y: 1250, z: 1.12 },
  ]);
  const swell = ramp(f, 30, 95, Easing.out(Easing.back(2)));
  const tilt = 30 + Math.sin(f * 0.2) * 6;
  return (
    <Stage>
      <g transform={camOf(k, [540, 1150])}>
        <Kebun f={f}>
          {/* tetes air berjatuhan menembus tanah */}
          {Array.from({ length: 7 }, (_, i) => {
            const t = ((f + i * 14) % 60) / 60;
            const x = 470 + i * 22;
            const y = lerp(840, SEED[1] - 60, t);
            return <path key={i} transform={`translate(${x} ${y})`} d="M0 -22 Q14 0 0 10 Q-14 0 0 -22Z" fill="#7FD8FF" opacity={y > GROUND ? 0.55 : 0.95} />;
          })}
          <circle cx={SEED[0]} cy={SEED[1]} r={220} fill="url(#k-glow-mint)" opacity={0.25 + 0.2 * swell} />
          <Biji x={SEED[0]} y={SEED[1]} r={90} swell={swell} crack={0} id="a1" />
          <Bulet f={f} x={360} y={GROUND - 4} s={1.0} color="madu" id="u1" mood="senang" armL={30} armR={95} hold={<Gembor tilt={tilt} />} look={[1, 0.6]} blink={autoBlink(f)} />
        </Kebun>
      </g>
    </Stage>
  );
};

/* ---- adegan 2: zoom ke biji, akar keluar duluan */
const Adegan2: React.FC<{ f: number }> = ({ f }) => {
  const z = lerp(1.6, 1.72, ramp(f, S1, S2, Easing.linear));
  const crack = ramp(f, S1 + 6, S1 + 24);
  const root = ramp(f, S1 + 22, S2, Easing.out(Easing.cubic));
  const pop = ramp(f, S1 + 22, S1 + 40);
  return (
    <>
      <Stage>
        <g transform={camOf({ f, x: SEED[0], y: SEED[1] + 60, z }, [540, 1100])}>
          <Kebun f={f}>
            <Glow x={SEED[0]} y={SEED[1]} r={200} kind="mint" o={0.4} />
            <Akar x={SEED[0] + 20} y={SEED[1] + 70} len={root} s={0.75} f={f} />
            <Biji x={SEED[0]} y={SEED[1]} r={90} swell={1} crack={crack} id="a2" />
            <Burst x={SEED[0] + 20} y={SEED[1] + 80} t={pop} n={10} dist={140} color={K.mint} />
          </Kebun>
        </g>
      </Stage>
      <Tag text="akar" x={720} y={1520} size={48} bg={K.mint} pop={0.6 + 0.4 * ramp(f, S1 + 34, S1 + 44, Easing.out(Easing.back(2)))} o={ramp(f, S1 + 34, S1 + 38)} />
    </>
  );
};

/* ---- adegan 3: tunas naik, daun membuka */
const Adegan3: React.FC<{ f: number }> = ({ f }) => {
  const k = camPath(f, [
    { f: S2, x: 540, y: 1150, z: 1.15 },
    { f: UJI_FRAMES, x: 540, y: 1080, z: 1.0 },
  ]);
  const h = lerp(60, 520, ramp(f, S2, S2 + 60, Easing.out(Easing.cubic)));
  const open = ramp(f, S2 + 45, S2 + 75, Easing.out(Easing.back(1.6)));
  const cheer = f >= S2 + 50;
  const hop = cheer ? Math.max(0, Math.sin((f - S2 - 50) * 0.3)) : 0;
  return (
    <Stage>
      <g transform={camOf(k, [540, 1150])}>
        <Kebun f={f}>
          <Akar x={SEED[0] + 20} y={SEED[1] + 70} len={1} s={0.75} f={f} />
          <Tunas x={SEED[0]} y={SEED[1] - 60} h={h} open={open} f={f} />
          <Biji x={SEED[0]} y={SEED[1]} r={90} swell={1} crack={1} id="a3" />
          {open > 0.2 && <Burst x={SEED[0]} y={SEED[1] - 60 - h} t={ramp(f, S2 + 45, S2 + 75)} n={12} dist={200} color={K.honey} />}
          <Bulet
            f={f}
            x={330}
            y={GROUND - 4 - hop * 40}
            s={1.0}
            color="madu"
            id="u3"
            mood={cheer ? "kagum" : "kaget"}
            armL={cheer ? 160 : 40}
            armR={cheer ? 160 : 95}
            hold={cheer ? undefined : <Gembor tilt={10} />}
            look={[1, -0.4]}
            blink={0}
            squash={-hop * 0.3}
          />
          <Bulet f={f} x={800} y={GROUND - 4} s={0.85} color="langit" id="u3b" mood={cheer ? "senang" : "bingung"} armL={cheer ? 150 : 20} armR={40} look={[-1, -0.3]} blink={autoBlink(f, 4)} flip />
        </Kebun>
      </g>
    </Stage>
  );
};

export const UjiBiji: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: K.space0 }}>
      <Scenes
        f={f}
        list={[
          { from: 0, to: S1, el: (g) => <Adegan1 f={g} />, out: "zoomIn", focus: [540, 1330] },
          { from: S1, to: S2, el: (g) => <Adegan2 f={g} />, out: "zoomOut" },
          { from: S2, to: UJI_FRAMES, el: (g) => <Adegan3 f={g} /> },
        ]}
      />
      <BigText f={f} from={0} to={S1} ghost={0.35} words={w("Biji disiram... yang keluar *duluan* apa?", [0, 14, 40, 52, 70, 84])} />
      <BigText f={f} from={S1} to={S2} words={w("Ternyata bukan daun, tapi *AKAR!*", [S1 + 4, S1 + 16, S1 + 26, S1 + 34, S1 + 40])} />
      <BigText f={f} from={S2} to={UJI_FRAMES + 1} words={w("Baru setelah itu, *tunas* naik cari *cahaya.*", [S2 + 4, S2 + 12, S2 + 20, S2 + 30, S2 + 44, S2 + 52, S2 + 60])} />
      <Brand />
    </AbsoluteFill>
  );
};
