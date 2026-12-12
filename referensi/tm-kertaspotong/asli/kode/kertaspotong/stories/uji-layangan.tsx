/**
 * Cerita uji "Layangan Sari" (11 dtk, 330 frame) — dibuat hanya dari kit, untuk membuktikan gaya dipakai di darat.
 * Beat:
 *  1 (0-1,3 dtk)  HOOK: Sari berlari di pematang menarik layangan yang menyentak angin; tali PUTUS.
 *  2 (1,3-5 dtk)  Layangan kabur berputar ke arah gunung; kamera mundur memperlihatkan sawah bertingkat.
 *  3 (5-8 dtk)    Sawah bawah: layangan jatuh dan nyangkut di tanduk kerbau yang sedang merumput; kerbau kaget.
 *                 Sari berlari masuk, terpaku.
 *  4 (8-11 dtk)   Kerbau melangkah dan menundukkan kepala; Sari meraih layangan, tersenyum; kerbau mendengus.
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { LAND, W, H } from "../kit/palette";
import { hash, mixP, P, pulse } from "../kit/util";
import { Paper, PaperTheme, Region } from "../kit/paper";
import { Kid, Look, Pose, RAKA, runCycle } from "../kit/kid";
import { Kite } from "../kit/props";
import { Kerbau, HORN_TIP, kerbauToWorld } from "../kit/kerbau";
import { Bird, Cloud, Dike, mountain, Palm, RiceRows, SunDisc, Terrace, WindStreaks } from "../kit/land";
import { Cam, focusCam, PaperStage } from "../kit/camera";
import { Caption, Label, words } from "../kit/text";

export const UJI_FRAMES = 330;

const SARI: Look = { ...RAKA, shirt: "#D9674E", shirtBack: "#B5503D", pants: "#3F5E66", pantsBack: "#324C53", hair: "#2E2420", hairStyle: "long" };
const BIG: Region = { x: -500, y: -500, w: W + 1000, h: H + 1000 };
const KS = 2.0; // skala Sari

/** Ubah titik dunia ke koordinat lokal Sari (dia di translate(x y) scale(KS), tanpa rotasi). */
const toSari = (p: P, at: P): P => ({ x: (p.x - at.x) / KS, y: (p.y - at.y) / KS });

const Sky: React.FC<{ f: number; cam: Cam; sun: P }> = ({ f, cam, sun }) => (
  <g transform={cam(0)}>
    <defs>
      <linearGradient id="lsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={LAND.sky0} />
        <stop offset="1" stopColor={LAND.sky1} />
      </linearGradient>
    </defs>
    <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill="url(#lsky)" />
    <Paper id={`sun${sun.x}`} seed={3} rough={5} shadow={6} shadowOp={0.12} edge={0.5} region={BIG}>
      <SunDisc x={sun.x} y={sun.y} r={104} />
    </Paper>
    <Paper id={`cl${sun.x}`} seed={4} rough={6} shadow={7} shadowOp={0.14} region={BIG}>
      <Cloud x={-60 + f * 0.3} y={420} w={420} />
      <Cloud x={620 - f * 0.2} y={300} w={360} />
    </Paper>
  </g>
);

// =====================================================================
// Shot 1 — pematang atas: tali putus, layangan kabur (0-164)
// =====================================================================
const DIKE1 = 1640;
const SNAP = 40;
const kite1 = (f: number): { p: P; s: number; r: number } => {
  if (f < SNAP) return { p: { x: 760 + Math.sin(f * 0.3) * 18, y: 900 + Math.sin(f * 0.23) * 22 }, s: 1, r: 18 + Math.sin(f * 0.4) * 12 };
  const t = ramp(f, SNAP, 164, Easing.out(Easing.quad));
  return {
    p: { x: lerp(760, 700, t) + Math.sin(f * 0.12) * 40 * (1 - t), y: lerp(900, 760, t) - Math.sin(Math.PI * t) * 110 },
    s: lerp(1, 0.42, t),
    r: 18 + (f - SNAP) * 7,
  };
};
const sariX1 = (f: number) => (f < SNAP ? lerp(240, 470, f / SNAP) : f < 64 ? 470 + ramp(f, SNAP, 50) * 18 : 488 + (f - 64) * 4.2);

const Shot1: React.FC<{ f: number }> = ({ f }) => {
  const out = ramp(f, 56, 150, Easing.inOut(Easing.cubic));
  const sx = sariX1(f);
  const camSpec = {
    q: { x: lerp(sx + 170, 540, out), y: lerp(1330, 960, out) },
    s: { x: 540, y: lerp(1060, 960, out) },
    zoom: lerp(1.32, 1.0, out),
  };
  const cam = focusCam(camSpec);
  const k = kite1(f);

  // Sari: lari -> tersentak ke belakang saat tali putus -> lari lagi mengejar
  const run = runCycle(f * 0.42);
  const hipY = DIKE1 - 64 * KS;
  const at = { x: sx, y: hipY + (f < SNAP || f >= 64 ? run.bob * KS : 0) };
  const handW: P = { x: at.x + 40 * KS, y: at.y - 150 * KS };
  let pose: Pose;
  if (f < SNAP) {
    // berlari sambil menarik tali ke atas-belakang
    pose = { ...run.pose, hN: { x: 34, y: -146 }, expr: "talk", talk: 0.5 + 0.5 * Math.sin(f * 0.5), head: -22 };
  } else if (f < 64) {
    const jolt = ramp(f, SNAP, SNAP + 6, Easing.out(Easing.quad)) * (1 - ramp(f, 54, 64));
    pose = {
      lean: -22 * jolt,
      head: -30,
      hN: mixP({ x: 34, y: -146 }, { x: 46, y: -160 }, jolt),
      hF: mixP({ x: 20, y: -24 }, { x: -30, y: -150 }, jolt),
      fN: { x: 26, y: 62 },
      fF: { x: -22, y: 62 },
      expr: "scared",
      hairSwing: Math.sin(f * 0.6),
    };
  } else {
    pose = { ...run.pose, hN: { x: 46, y: -150 }, expr: "scared", head: -26 };
  }

  // tali: tegang ke layangan sebelum putus; sesudahnya dua potong yang jatuh lemas
  const snapAge = f - SNAP;
  const stringTaut = `M ${handW.x} ${handW.y} Q ${(handW.x + k.p.x) / 2 + 30} ${(handW.y + k.p.y) / 2 + 20} ${k.p.x} ${k.p.y}`;
  const limp = ramp(snapAge, 0, 18);
  const handPiece = `M ${handW.x} ${handW.y} Q ${handW.x + lerp(110, 30, limp)} ${handW.y - lerp(120, -60, limp)} ${handW.x + lerp(170, 60, limp)} ${handW.y + lerp(-200, 120, limp)}`;

  return (
    <g>
      <Sky f={f} cam={cam} sun={{ x: 770, y: 860 }} />
      <g transform={cam(0.08)}>
        <Paper id="m1far" seed={10} rough={8} shadow={8} shadowOp={0.14} haze={0.25} region={BIG}>
          <path d={mountain(720, 1040, 1250, 470, 2)} fill={LAND.mtFar} />
        </Paper>
        <Paper id="m1mid" seed={11} rough={8} shadow={9} shadowOp={0.18} haze={0.15} region={BIG}>
          <path d={mountain(150, 1080, 900, 300, 7)} fill={LAND.mtMid} />
        </Paper>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${(200 + i * 90 + f * 1.1).toFixed(1)} ${(640 + i * 40 + Math.sin(f * 0.05 + i) * 8).toFixed(1)})`}>
            <Bird f={f} ph={i * 2} s={0.8 - i * 0.15} />
          </g>
        ))}
      </g>
      {[
        { y: 1060, c: LAND.terr0, d: 0.2, b: 24 },
        { y: 1160, c: LAND.terr1, d: 0.3, b: -20 },
        { y: 1280, c: LAND.terr2, d: 0.42, b: 30 },
        { y: 1410, c: LAND.terr3, d: 0.56, b: -26 },
        { y: 1530, c: LAND.terr4, d: 0.7, b: 18 },
      ].map((t, i) => (
        <g key={i} transform={cam(t.d)}>
          <Paper id={`t1-${i}`} seed={20 + i} rough={6} shadow={6 + i * 2} shadowOp={0.16 + i * 0.04} haze={0.22 - i * 0.05} region={BIG}>
            <Terrace y={t.y} bend={t.b} seed={i * 3 + 1} color={t.c} water={LAND.water} rice={i % 2 ? LAND.riceDark : LAND.rice} f={f} riceSize={0.6 + i * 0.15} />
            {i === 2 && <Palm x={140} base={1290} h={300} f={f} seed={4} />}
            {i === 1 && <Palm x={880} base={1170} h={220} f={f} seed={8} lean={-0.15} />}
          </Paper>
        </g>
      ))}
      <g transform={cam(0.85)}>
        <Paper id="d1" seed={30} rough={4} shadow={12} shadowOp={0.32} region={BIG}>
          <Dike y={DIKE1} thick={90} />
        </Paper>
        {/* layangan + tali */}
        <g transform={`translate(${k.p.x.toFixed(1)} ${k.p.y.toFixed(1)}) rotate(${k.r.toFixed(1)}) scale(${k.s.toFixed(3)})`}>
          <Paper id="kite1" seed={31} rough={2} shadow={8} shadowOp={0.3} region={{ x: -150, y: -150, w: 300, h: 420 }}>
            <Kite f={f} tail={100} sway={f < SNAP ? 1 : 2} />
          </Paper>
        </g>
        {f < SNAP ? (
          <path d={stringTaut} stroke="#FFF4E2" strokeWidth={3} fill="none" opacity={0.9} />
        ) : (
          <g>
            <path d={handPiece} stroke="#FFF4E2" strokeWidth={3} fill="none" opacity={0.9 * (1 - ramp(f, 64, 80))} />
            {/* potongan tali di layangan, ikut terbang */}
            <path d={`M ${k.p.x} ${k.p.y} q ${-40 * k.s} ${60 * k.s} ${-20 * k.s} ${140 * k.s}`} stroke="#FFF4E2" strokeWidth={3} fill="none" opacity={0.8} />
          </g>
        )}
        {/* percikan kertas saat tali putus */}
        {snapAge >= 0 && snapAge < 16 && (
          <Paper id="snap1" seed={32} rough={2} shadow={4} shadowOp={0.25} edge={0.8} region={BIG}>
            {Array.from({ length: 9 }).map((_, i) => {
              const a = snapAge / 16;
              const ang = (i / 9) * Math.PI * 2;
              const c = { x: lerp(handW.x, k.p.x, 0.55), y: lerp(handW.y, k.p.y, 0.55) };
              return (
                <path
                  key={i}
                  transform={`translate(${(c.x + Math.cos(ang) * 120 * a).toFixed(1)} ${(c.y + Math.sin(ang) * 120 * a).toFixed(1)}) rotate(${(ang * 57).toFixed(0)})`}
                  d="M -14 0 L 0 -5 L 14 0 L 0 5 Z"
                  fill={i % 2 ? "#FFF4E2" : LAND.kite2}
                  opacity={1 - a}
                />
              );
            })}
          </Paper>
        )}
        <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) scale(${KS})`}>
          <Paper id="sari1" seed={33} rough={3} shadow={7} shadowOp={0.32} region={{ x: -200, y: -260, w: 400, h: 400 }}>
            <Kid pose={pose} look={SARI} />
          </Paper>
        </g>
      </g>
      <g transform={cam(1)}>
        <Paper id="fg1" seed={34} rough={5} shadow={16} shadowOp={0.36} region={BIG}>
          <Terrace y={DIKE1 + 84} bend={0} seed={41} color={LAND.terr4} water={LAND.water} rice={LAND.riceDark} f={f} riceSize={1.5} />
          <RiceRows y={1930} f={f} color={LAND.terr5} size={2.4} rows={2} gap={40} wind={1.6} seed={9} />
        </Paper>
      </g>
      <g opacity={f < 70 ? 0.8 : 0.8 * (1 - ramp(f, 70, 100))}>
        <WindStreaks f={f} y0={700} y1={1500} n={8} />
      </g>
    </g>
  );
};

// =====================================================================
// Shot 2 — sawah bawah: kerbau, layangan nyangkut, diserahkan (148-330)
// =====================================================================
const WATER2 = 1395; // kaki kerbau
const DIKE2 = 1450; // kaki Sari
const LAND_AT = 204; // layangan menyentuh tanduk
const GIVE = 292; // layangan pindah ke tangan Sari
const BS = 1.5;

const buffalo = (f: number) => {
  const walkT = ramp(f, 240, 284, Easing.inOut(Easing.sin));
  const x = lerp(820, 730, walkT);
  const head =
    f < LAND_AT ? 36 + Math.sin(f * 0.15) * 3 : f < 240 ? lerp(36, -12, ramp(f, LAND_AT, LAND_AT + 8, Easing.out(Easing.back(2)))) : lerp(-12, 34, ramp(f, 250, 286));
  const walk = f >= 240 && f < 286 ? (f - 240) * 0.16 : 0;
  return { x, y: WATER2, s: BS, flip: -1, head, walk };
};
const sariX2 = (f: number) => lerp(-140, 330, ramp(f, 200, 240, Easing.out(Easing.quad)));

const Shot2: React.FC<{ f: number }> = ({ f }) => {
  const push = ramp(f, 150, 330, Easing.inOut(Easing.sin));
  const cam = focusCam({ q: { x: 560, y: 1150 }, s: { x: 540, y: 1150 }, zoom: 1 + 0.12 * push });
  const b = buffalo(f);
  const horn = kerbauToWorld(HORN_TIP, b);

  // layangan: jatuh berputar -> menggantung di tanduk -> dipegang Sari
  const fall = ramp(f, 150, LAND_AT, Easing.in(Easing.quad));
  const hang = { x: horn.x + Math.sin((f - LAND_AT) * 0.18) * 16 * (1 - ramp(f, LAND_AT, 300) * 0.6), y: horn.y + 60 };
  const sx = sariX2(f);
  const hipY = DIKE2 - 64 * KS;
  const running = f < 240;
  const run = runCycle(f * 0.42);
  const at = { x: sx, y: hipY + (running ? run.bob * KS : 0) };
  const reach = ramp(f, 262, GIVE - 2, Easing.inOut(Easing.cubic));
  const lift = ramp(f, GIVE, GIVE + 22, Easing.out(Easing.back(1.5)));
  const kiteGrab = { x: hang.x, y: hang.y + 70 }; // Sari memegang ujung bawah layangan
  const handHold = mixP(toSari(kiteGrab, at), { x: 40, y: -158 }, lift);
  let kp: P;
  let kr: number;
  if (f < LAND_AT) {
    kp = { x: lerp(260, horn.x, fall) + Math.sin(f * 0.2) * 60 * (1 - fall), y: lerp(240, hang.y, fall) };
    kr = (f - 150) * 9 * (1 - fall) + 4 * fall;
  } else if (f < GIVE) {
    kp = hang;
    kr = Math.sin((f - LAND_AT) * 0.18) * -8;
  } else {
    const hw = { x: at.x + handHold.x * KS, y: at.y + handHold.y * KS };
    kp = { x: hw.x, y: hw.y - 70 };
    kr = Math.sin(f * 0.2) * 4;
  }
  const pose: Pose = running
    ? { ...run.pose, expr: "scared", head: -18 }
    : f < 262
      ? { lean: -6, head: -24, hN: { x: 18, y: -88 }, hF: { x: 12, y: -84 }, fN: { x: 16, y: 63 }, fF: { x: -12, y: 63 }, expr: "awe" }
      : {
          lean: lerp(-4, 4, reach),
          head: lerp(-24, -14, lift),
          hN: f < GIVE ? mixP({ x: 18, y: -88 }, toSari(kiteGrab, at), reach) : handHold,
          hF: mixP({ x: 12, y: -84 }, { x: 22, y: -30 }, reach),
          fN: { x: 16, y: 63 },
          fF: { x: -12, y: 63 },
          expr: f < GIVE + 4 ? "awe" : "smile",
        };
  const snort = f - 304;

  return (
    <g>
      <Sky f={f} cam={cam} sun={{ x: 300, y: 760 }} />
      <g transform={cam(0.08)}>
        <Paper id="m2far" seed={40} rough={8} shadow={8} shadowOp={0.14} haze={0.25} region={BIG}>
          <path d={mountain(380, 960, 1300, 420, 5)} fill={LAND.mtFar} />
        </Paper>
        <Paper id="m2mid" seed={41} rough={8} shadow={9} shadowOp={0.18} haze={0.12} region={BIG}>
          <path d={mountain(980, 1000, 900, 260, 9)} fill={LAND.mtMid} />
        </Paper>
      </g>
      {[
        { y: 990, c: LAND.terr1, d: 0.25, b: 18 },
        { y: 1090, c: LAND.terr2, d: 0.4, b: -22 },
      ].map((t, i) => (
        <g key={i} transform={cam(t.d)}>
          <Paper id={`t2-${i}`} seed={50 + i} rough={6} shadow={8 + i * 2} shadowOp={0.2} haze={0.15 - i * 0.06} region={BIG}>
            <Terrace y={t.y} bend={t.b} seed={i * 5 + 2} color={t.c} water={LAND.water} rice={LAND.rice} f={f} riceSize={0.8 + i * 0.2} />
            {i === 0 && <Palm x={90} base={1000} h={330} f={f} seed={3} />}
          </Paper>
        </g>
      ))}
      {/* petak berair tempat kerbau */}
      <g transform={cam(0.6)}>
        <Paper id="paddy2" seed={55} rough={5} shadow={12} shadowOp={0.26} region={BIG}>
          <Terrace y={1200} bend={10} seed={13} color={LAND.terr3} f={f} />
          <path d={`M -400 1236 L ${W + 400} 1230 L ${W + 400} ${H + 300} L -400 ${H + 300} Z`} fill={LAND.water} opacity={0.85} />
          <RiceRows y={1268} f={f} color={LAND.rice} size={1.1} rows={2} gap={70} seed={4} />
        </Paper>
      </g>
      <g transform={cam(0.72)}>
        {/* kerbau (badan, kepala) */}
        <g transform={`translate(${b.x.toFixed(1)} ${b.y}) scale(${-BS} ${BS})`}>
          <Paper id="kerbau2" seed={56} rough={4} shadow={12} shadowOp={0.32} region={{ x: -320, y: -460, w: 720, h: 520 }}>
            <Kerbau walk={b.walk} head={b.head} blink={Math.max(pulse(f, LAND_AT + 2, 3), pulse(f, 300, 4))} ear={Math.sin(f * 0.3) * (f > LAND_AT && f < 230 ? 1 : 0.2)} tail={Math.sin(f * 0.07)} />
          </Paper>
        </g>
        {/* air menutup kuku kerbau: potongan jelas, bukan kaki melayang */}
        <Paper id="water2" seed={57} rough={4} shadow={6} shadowOp={0.2} edge={0.7} region={BIG}>
          <path d={`M -400 ${WATER2 - 26} Q ${W / 2} ${WATER2 - 34} ${W + 400} ${WATER2 - 26} L ${W + 400} ${WATER2 + 30} L -400 ${WATER2 + 30} Z`} fill="#E9D3BA" />
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={b.x - 210 + i * 110 + Math.sin(f * 0.1 + i) * 4} cy={WATER2 - 22} rx={34 + 6 * Math.sin(f * 0.12 + i)} ry={6} fill="#FFF3E2" opacity={0.8} />
          ))}
        </Paper>
        {/* mendengus: dua kepul dari hidung */}
        {snort >= 0 && snort < 24 && (
          <Paper id="snort2" seed={58} rough={3} shadow={4} shadowOp={0.15} edge={0.6} region={BIG}>
            {[0, 1].map((i) => {
              const nose = kerbauToWorld({ x: 98, y: 26 }, b);
              const a = snort / 24;
              return <circle key={i} cx={nose.x - 30 - a * 70 - i * 26} cy={nose.y + 10 + a * 30 + i * 12} r={10 + a * 18 - i * 4} fill="#FFF6EA" opacity={0.9 * (1 - a)} />;
            })}
          </Paper>
        )}
      </g>
      <g transform={cam(0.85)}>
        <Paper id="d2" seed={60} rough={4} shadow={12} shadowOp={0.32} region={BIG}>
          <Dike y={DIKE2} thick={110} />
        </Paper>
        {/* tali pendek tanduk -> layangan selama nyangkut */}
        {f >= LAND_AT && f < GIVE && (
          <path d={`M ${horn.x} ${horn.y} Q ${horn.x + 10} ${(horn.y + kp.y - 72) / 2} ${kp.x} ${kp.y - 72}`} stroke="#FFF4E2" strokeWidth={3} fill="none" />
        )}
        <g transform={`translate(${kp.x.toFixed(1)} ${kp.y.toFixed(1)}) rotate(${kr.toFixed(1)}) scale(0.95)`}>
          <Paper id="kite2" seed={61} rough={2} shadow={8} shadowOp={0.3} region={{ x: -150, y: -150, w: 300, h: 420 }}>
            <Kite f={f} tail={f < LAND_AT ? 80 : 95} sway={f < LAND_AT ? 2 : 0.7} />
          </Paper>
        </g>
        <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) scale(${KS})`}>
          <Paper id="sari2" seed={62} rough={3} shadow={7} shadowOp={0.32} region={{ x: -200, y: -260, w: 400, h: 400 }}>
            <Kid pose={pose} look={SARI} />
          </Paper>
        </g>
      </g>
      <g transform={cam(1)}>
        <Paper id="fg2" seed={63} rough={5} shadow={16} shadowOp={0.36} region={BIG}>
          <Terrace y={DIKE2 + 104} bend={0} seed={43} color={LAND.terr4} water={LAND.water} rice={LAND.riceDark} f={f} riceSize={1.5} />
          <RiceRows y={1910} f={f} color={LAND.terr5} size={2.6} rows={2} gap={40} wind={0.8} seed={11} />
        </Paper>
      </g>
      {/* daun-daun kecil terbang (partikel hangat) */}
      {Array.from({ length: 10 }).map((_, i) => {
        const x = ((hash(i) * 1300 + f * (2 + hash(i + 4) * 2)) % 1300) - 100;
        const y = 600 + hash(i + 7) * 900 + Math.sin(f * 0.06 + i) * 20;
        return <ellipse key={i} cx={x} cy={y} rx={7} ry={3} transform={`rotate(${(f * 3 + i * 40) % 360} ${x} ${y})`} fill="#FFF1DC" opacity={0.6} />;
      })}
    </g>
  );
};

const CAPS = [
  { from: -6, to: 58, y: 330, lines: [words("Talinya putus!", [-3, SNAP])] },
  { from: 64, to: 150, y: 380, lines: [words("Layangan Sari kabur", [66, 82, 98]), words("ke arah gunung...", [112, 120, 130])] },
  { from: 168, to: 242, y: 400, lines: [words("...lalu nyangkut", [170, 182]), words("di tanduk kerbau!", [LAND_AT - 2, LAND_AT + 6, LAND_AT + 14])] },
  { from: 248, to: 340, y: 400, lines: [words("Kerbau itu", [250, 262]), words("mengembalikannya.", [GIVE - 6])] },
];

export const UjiLayangan: React.FC = () => {
  const f = useCurrentFrame();
  const x2 = ramp(f, 148, 166);
  return (
    <AbsoluteFill style={{ backgroundColor: LAND.sky1 }}>
      <PaperStage bg={LAND.sky1}>
        <PaperTheme shadowColor={LAND.shadow} hazeColor={LAND.sky1}>
          {f < 167 && <Shot1 f={f} />}
          {f >= 148 && (
            <g opacity={x2}>
              <Shot2 f={f} />
            </g>
          )}
          {CAPS.map((c, i) => (
            <Caption key={i} f={f} from={c.from} to={c.to} y={c.y} lines={c.lines} />
          ))}
          <Label f={f} x={860} y={1440} />
        </PaperTheme>
      </PaperStage>
    </AbsoluteFill>
  );
};

