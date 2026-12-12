/**
 * CERITA CONTOH: "Gimana kalau Matahari tiba-tiba hilang?" (32,3 dtk, 969 frame, VO terpisah; revisi 2 padat).
 * Beat: 1 Matahari lenyap (hook) -> 2 di pantai tidak terjadi apa-apa -> 3 cahaya butuh 8 menit 20 detik ->
 * 4 kisi gravitasi: kabar hilangnya merambat secepat cahaya, Bumi tetap mengorbit -> 5 lalu gelap ->
 * 6 Bumi melesat lurus ~30 km/detik -> 7 TWIST: putar balik, Matahari yang kamu lihat = Matahari 8 menit lalu -> CTA.
 * Fakta (dua sumber): cahaya Matahari ~8 mnt 20 dtk (Universe Today; Sky at Night: 490-507 dtk; jarak 149,6 juta km NASA);
 * gravitasi merambat secepat cahaya (C. Baird/WTAMU; Big Think, pengukuran gelombang gravitasi);
 * kecepatan orbit Bumi 29,78 km/dtk (NASA Earth Fact Sheet; Space.com).
 * Waktu kata (`w(..., [frame])`) = onset kata di VO. Ganti VO? Geser angka di V dan di w().
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { Burst, Earth, Glow, LightPacket, Orbit, Planet, ShockRing, SpeedLines, Sun } from "../kit/bodies";
import { Bulet, autoBlink, buletHand } from "../kit/bulet";
import { Scenes, Stage, cam, camOf, camPath, shake } from "../kit/camera";
import { Cta } from "../kit/closing";
import { FrontRing, WarpGrid, gridPt, well, type Plane } from "../kit/grid";
import { Pantai } from "../kit/land";
import { BODY, K, ROUND } from "../kit/palette";
import { BolaPantai, IstanaPasir, Kelapa, KursiPantai, Payung, SEAT_Y, Sekop, Stopwatch } from "../kit/props";
import { SpaceBg } from "../kit/space";
import { BigText, Brand, Source, Tag, w } from "../kit/text";
import { HookScene } from "./pilot-matahari";

export const CERITA_FRAMES = 969;
/** Frame mulai tiap baris VO. */
export const V = { hook: 0, aneh: 99, cahaya: 198, grav: 327, orbit: 420, gelap: 531, melesat: 582, tunggu: 723, lihat: 747, lalu: 822, cta: 930 };
const DARK = 564; // kata "gelap" (waktu internal adegan, lihat SH)
/** Jadwal TAYANG (revisi 2, padat): adegan sesudah kisi digambar dengan waktu internal lama V, digeser SH frame. */
const SH = 75;
export const N = { grav: 326, gelap: 456, melesat: 507, tunggu: 648, lihat: 672, lalu: 747, cta: 855 };

/* ---------------------------------------------------------------- pantai (dipakai 3x) */

const CHAIR: [number, number] = [640, 1720];
const CHAIR_S = 1.15;
const SUN_SKY: [number, number, number] = [820, 1000, 100];

type BeachMood = { day: number; persik: Partial<React.ComponentProps<typeof Bulet>>; mint: Partial<React.ComponentProps<typeof Bulet>>; kelapa?: "hand" | [number, number, number] };

const Beach: React.FC<{ f: number; m: BeachMood; id: string; children?: React.ReactNode }> = ({ f, m, id, children }) => {
  const seatY = CHAIR[1] - SEAT_Y * CHAIR_S;
  const pk = { x: CHAIR[0] - 34, y: seatY + 6, s: 1.3 };
  const armR = m.persik.armR ?? 115;
  const dig = Math.sin(f * 0.35);
  return (
    <Pantai f={f} day={m.day} sun={SUN_SKY} id={id}>
      <Payung x={820} y={1700} s={1.05} sway={Math.sin(f * 0.04) * 1.5} />
      <KursiPantai x={CHAIR[0]} y={CHAIR[1]} s={CHAIR_S} />
      <IstanaPasir x={420} y={1830} s={0.85} />
      <Bulet
        f={f}
        {...pk}
        color="persik"
        id={`${id}-pk`}
        armL={150}
        armR={armR}
        glasses
        hold={m.kelapa === "hand" || m.kelapa === undefined ? <Kelapa s={0.62} rot={-25} /> : undefined}
        blink={autoBlink(f)}
        mood="tenang"
        {...m.persik}
      />
      {Array.isArray(m.kelapa) && (
        <g transform={`translate(${m.kelapa[0]} ${m.kelapa[1]}) rotate(${m.kelapa[2]})`}>
          <Kelapa s={0.8} />
        </g>
      )}
      <Bulet f={f} x={240} y={1850} s={1.05} color="mint" id={`${id}-mt`} armL={40} armR={70 + dig * 25} hold={<Sekop s={0.9} />} look={[0.8, 0.4]} mood="senang" blink={autoBlink(f, 3)} squash={Math.max(0, dig) * 0.15} {...m.mint} />
      {children}
    </Pantai>
  );
};

const BONK = 164; // bola pantai mengenai kepala tepat di kata "nggak"

/** Bola pantai: masuk melengkung dari kiri, memantul di kepala Bulet persik, terlempar ke kanan atas. */
const ballAt = (f: number): [number, number, number] => {
  const head: [number, number] = [CHAIR[0] - 34, 1440];
  if (f <= BONK) {
    const t = ramp(f, 132, BONK, Easing.linear);
    return [lerp(-80, head[0], t), lerp(1250, head[1], t) - Math.sin(t * Math.PI) * 260, t * 400];
  }
  const t = ramp(f, BONK, BONK + 30, Easing.linear);
  return [lerp(head[0], 1200, t), head[1] - Math.sin(t * Math.PI * 0.75) * 420 + t * 60, 400 + t * 500];
};

const BeachAScene: React.FC<{ f: number }> = ({ f }) => {
  const z = lerp(1.0, 1.08, ramp(f, V.aneh, V.cahaya, Easing.linear));
  const sip = ramp(f, 104, 114) * (1 - ramp(f, 126, 134));
  const hit = f >= BONK && f < BONK + 8;
  const after = f >= BONK + 8;
  const squash = f >= BONK ? lerp(0.55, 0, ramp(f, BONK, BONK + 10, Easing.out(Easing.cubic))) : 0;
  const [bx, by, br] = ballAt(f);
  const laugh = f >= BONK + 4;
  return (
    <Stage>
      <g transform={`${hit ? shake(f, 4) : ""} ${cam([560, 1300], z, [540, 1300])}`}>
        <Beach
          f={f}
          id="ba"
          m={{
            day: 1,
            persik: {
              armR: lerp(115, 140, sip),
              armL: hit ? 170 : 150 + Math.sin(f * 0.1) * 6,
              mood: hit ? "kaget" : sip > 0.5 ? "senang" : "tenang",
              squash,
              drop: after ? 0.45 : 0,
            },
            mint: laugh ? { mood: "senang", squash: Math.max(0, Math.sin((f - BONK) * 0.6)) * 0.3, armL: 150, armR: 70 } : { look: [0.2, -0.6] },
          }}
        >
          {f >= 128 && f < BONK + 32 && <BolaPantai x={bx} y={by} r={50} rot={br} />}
          {f >= BONK && f < BONK + 12 && <Burst x={CHAIR[0] - 34} y={1440} t={ramp(f, BONK, BONK + 12)} n={8} dist={120} color="#FFFFFF" />}
        </Beach>
      </g>
    </Stage>
  );
};

/* ---------------------------------------------------------------- cahaya 8 menit 20 detik */

const SPOT: [number, number] = [190, 980];
const EARTH_C: [number, number] = [790, 1590];

const LightScene: React.FC<{ f: number }> = ({ f }) => {
  const t = ramp(f, 226, 286, Easing.inOut(Easing.quad));
  const secs = Math.round(t * 500);
  const label = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  const arrive = ramp(f, 286, 294);
  const z = lerp(1, 1.05, ramp(f, V.cahaya, V.grav, Easing.linear));
  return (
    <Stage>
      <g transform={cam([540, 1200], z, [540, 1200])}>
        <SpaceBg f={f} drift={f * 0.4} seed={2} />
        <Planet f={f} x={960} y={880} r={40} c={BODY.madu} id="lc-pl" lightAng={2.8} ring />
        <circle cx={SPOT[0]} cy={SPOT[1]} r={120} fill="none" stroke="#FFE7A8" strokeWidth={6} strokeDasharray="6 22" strokeLinecap="round" opacity={0.6} transform={`rotate(${f * 0.4} ${SPOT[0]} ${SPOT[1]})`} />
        <Glow x={SPOT[0]} y={SPOT[1]} r={260} o={0.25} />
        <Stopwatch x={300} y={1210} s={0.85} t={t} label={label} sub="menit : detik" />
        <LightPacket f={f} a={[SPOT[0] + 90, SPOT[1] + 80]} b={[EARTH_C[0] - 80, EARTH_C[1] - 130]} t={t} len={300} />
        <Glow x={EARTH_C[0]} y={EARTH_C[1] - 60} r={420} o={arrive * 0.6} />
        <Earth f={f} x={EARTH_C[0]} y={EARTH_C[1]} r={150} lightAng={-2.3} id="lc" />
        <Bulet f={f} x={EARTH_C[0] + 6} y={EARTH_C[1] - 146} s={0.8} color="persik" id="lc-pk" glasses armL={arrive > 0.5 ? 150 : 30} armR={130 + Math.sin(f * 0.45) * 25} blink={autoBlink(f)} squash={arrive * Math.sin((f - 286) * 0.6) * 0.3 * (1 - ramp(f, 300, 320))} mood={arrive > 0.5 ? "kagum" : "senang"} />
      </g>
    </Stage>
  );
};

/* ---------------------------------------------------------------- kisi gravitasi */

const POP2 = 334; // Matahari di kisi lenyap (awal "Gravitasinya")
const ORB_R = 0.62;
const SANTAI = 435; // kata "santai"

/** Kisi gravitasi versi padat (4,3 dtk): kabar hilangnya merambat; Bumi + Bulet berputar santai sampai cincin tiba. */
const GridScene: React.FC<{ f: number }> = ({ f }) => {
  const R = ORB_R * ramp(f, POP2, N.gelap - 2, Easing.linear) + 0.001;
  const base = well(300, 0.3);
  const flat = (u: number, v: number) => {
    if (f < POP2) return base(u, v);
    const r = Math.hypot(u, v);
    const s = Math.max(0, Math.min(1, (r - (R - 0.12)) / 0.14));
    const k = s * s * (3 - 2 * s);
    return base(u, v) * k;
  };
  const p: Plane = { cx: 540, cy: 1150, hw: 540, tilt: 0.42, dip: flat };
  const th = -0.7 + (f - N.grav) * 0.02; // berakhir di depan (bawah) supaya tidak menabrak teks
  const [ex, ey] = gridPt(p, Math.cos(th) * ORB_R, Math.sin(th) * ORB_R);
  const [sx, sy] = gridPt(p, 0, 0);
  const sunR = f < POP2 ? 105 * lerp(1, 0.1, ramp(f, POP2 - 6, POP2, Easing.in(Easing.cubic))) : 0;
  const [rx, ry] = gridPt(p, 0, -R);
  const z = lerp(1.0, 1.08, ramp(f, N.grav, N.gelap, Easing.linear));
  const hit = ramp(f, N.gelap - 8, N.gelap);
  const ER = 88;
  const lounge = f >= SANTAI;
  const shocked = f >= N.gelap - 8;
  const whee = Math.sin(f * 0.35);
  return (
    <>
      <Stage>
        <g transform={`${f > N.gelap - 6 ? shake(f, 6 * hit) : ""} ${cam([540, 1200], z, [540, 1200])}`}>
          <SpaceBg f={f} drift={f * 0.3} seed={3} />
          <WarpGrid p={p} color="#9CC4FF" o={0.85} />
          <Orbit x={sx} y={p.cy + 40} rx={ORB_R * p.hw} ry={ORB_R * p.hw * p.tilt} o={0.35} dashOff={-f * 2} />
          {f < POP2 + 1 && <Sun f={f} x={sx} y={sy - 70} r={sunR} />}
          {f >= POP2 && f < POP2 + 18 && <Glow x={sx} y={sy - 70} r={lerp(200, 500, ramp(f, POP2, POP2 + 18))} kind="white" o={1 - ramp(f, POP2, POP2 + 18)} />}
          <Burst x={sx} y={sy - 70} t={ramp(f, POP2, POP2 + 22)} n={14} dist={260} />
          {f >= POP2 && <circle cx={sx} cy={sy - 70} r={100} fill="none" stroke="#FFE7A8" strokeWidth={5} strokeDasharray="6 20" opacity={0.5} />}
          {f >= POP2 && <FrontRing p={p} R={R} o={1} />}
          <Glow x={ex} y={ey - ER} r={hit * 420} kind="white" o={hit} />
          <Earth f={f} x={ex} y={ey - ER} r={ER} lightAng={Math.atan2(sy - ey, sx - ex)} id="gr" clouds={false} />
          <Bulet
            f={f}
            x={ex + 2}
            y={ey - ER * 2 + 8}
            s={0.66}
            color="persik"
            id="gr-pk"
            glasses={lounge && !shocked}
            mood={shocked ? "kaget" : lounge ? "tenang" : "senang"}
            armL={shocked ? 160 : lounge ? 165 : 150 + whee * 15}
            armR={shocked ? 160 : lounge ? 165 : 150 - whee * 15}
            look={shocked ? [-0.8, -0.5] : [0.6, -0.4]}
            blink={shocked ? 0 : autoBlink(f)}
            squash={shocked ? lerp(0.5, 0, ramp(f, N.gelap - 8, N.gelap)) : lounge ? 0.1 : Math.max(0, whee) * 0.2}
          />
        </g>
      </Stage>
      {f >= POP2 + 6 && <Tag text="kabar hilangnya" x={540 + (rx - 540) * z} y={1200 + (ry - 1200) * z - 14} size={36} o={ramp(f, POP2 + 6, POP2 + 12) * (1 - ramp(f, N.gelap - 24, N.gelap - 14))} />}
    </>
  );
};

/* ---------------------------------------------------------------- lalu gelap */

const DarkScene: React.FC<{ f: number }> = ({ f }) => {
  const day = 1 - ramp(f, DARK - 1, DARK + 2);
  const after = f >= DARK;
  const seatY = CHAIR[1] - SEAT_Y * CHAIR_S;
  const hand = buletHand({ x: CHAIR[0] - 34, y: seatY + 6, s: 1.3 }, 115, 1);
  const fall = ramp(f, DARK + 2, DARK + 14, Easing.in(Easing.quad));
  const z = lerp(1.25, 1.32, ramp(f, V.gelap, V.melesat, Easing.linear));
  return (
    <Stage>
      <g transform={`${after && f < DARK + 10 ? shake(f, 6) : ""} ${cam([600, 1450], z, [540, 1330])}`}>
        <Beach
          f={f}
          id="bd"
          m={{
            day,
            kelapa: after ? [hand[0] + 20 * fall, lerp(hand[1], 1745, fall), 100 * fall] : "hand",
            persik: after
              ? { mood: "kaget", shiver: ramp(f, DARK + 6, DARK + 14), armL: 160, armR: 160, drop: ramp(f, DARK, DARK + 8), dark: 0.5, squash: lerp(0.5, 0, ramp(f, DARK, DARK + 8)), blink: 0, look: [0, -0.6] }
              : { mood: "tenang", armR: 115 },
            mint: after ? { mood: "kaget", shiver: 1, armL: 150, armR: 150, dark: 0.5, blink: 0, look: [0.4, -0.6] } : {},
          }}
        />
      </g>
    </Stage>
  );
};

/* ---------------------------------------------------------------- Bumi melesat */

const ORB_C: [number, number] = [0, 0];
const ORB_RAD = 900;
const TH0 = 2.2;
const REL = 600;
const SPD = 13;
const DIR: [number, number] = [Math.sin(TH0), -Math.cos(TH0)];

const earthAt = (f: number): [number, number] => {
  if (f < REL) {
    const th = TH0 + (REL - f) * 0.0145;
    return [ORB_C[0] + Math.cos(th) * ORB_RAD, ORB_C[1] + Math.sin(th) * ORB_RAD];
  }
  const d = (f - REL) * SPD;
  return [ORB_C[0] + Math.cos(TH0) * ORB_RAD + DIR[0] * d, ORB_C[1] + Math.sin(TH0) * ORB_RAD + DIR[1] * d];
};

const FlyScene: React.FC<{ f: number; rewind?: number }> = ({ f, rewind = 0 }) => {
  const E = earthAt(f);
  const z = lerp(0.62, 0.95, ramp(f, V.melesat, 680));
  const scr: [number, number] = [lerp(600, 560, ramp(f, V.melesat, 680)), 1200];
  const go = ramp(f, REL, REL + 10);
  const ang = (Math.atan2(DIR[1], DIR[0]) * 180) / Math.PI;
  return (
    <Stage>
      <SpaceBg f={f} drift={Math.max(0, f - REL) * 9} seed={5} />
      <g transform={cam(E, z, scr)}>
        <Orbit x={ORB_C[0]} y={ORB_C[1]} rx={ORB_RAD} ry={ORB_RAD} o={0.5} />
        <circle cx={ORB_C[0]} cy={ORB_C[1]} r={150} fill="none" stroke="#FFE7A8" strokeWidth={8} strokeDasharray="6 26" opacity={0.5} />
        {/* jejak lurus */}
        <line x1={Math.cos(TH0) * ORB_RAD} y1={Math.sin(TH0) * ORB_RAD} x2={E[0]} y2={E[1]} stroke={K.mint} strokeWidth={8} strokeDasharray="2 22" strokeLinecap="round" opacity={0.8 * go} />
        <SpeedLines f={f} x={E[0]} y={E[1]} ang={ang} o={go} len={460} />
        <Earth f={f} x={E[0]} y={E[1]} r={150} night={0.75} lights={1} id="fl" />
        <Bulet f={f} x={E[0] - 10} y={E[1] - 140} s={0.85} color="persik" id="fl-pk" mood="kaget" shiver={0.8} armL={70 - go * 30} armR={70 - go * 30} look={[-0.6, -0.4]} blink={0} dark={0.4} squash={-0.15 * go} />
      </g>
      {rewind > 0 && (
        <g opacity={rewind}>
          <rect x={0} y={0} width={1080} height={1920} fill="#3D2A9A" opacity={0.35} style={{ mixBlendMode: "screen" }} />
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={0} y={((i * 150 + f * 40) % 2000) - 40} width={1080} height={6} fill="#FFFFFF" opacity={0.12} />
          ))}
          <g transform="translate(540 820)">
            <circle r={110} fill={K.ink} opacity={0.55} />
            <path d="M-10 -50 L-70 0 L-10 50Z M60 -50 L0 0 L60 50Z" fill="#FFFFFF" />
          </g>
        </g>
      )}
    </Stage>
  );
};

const RewindScene: React.FC<{ f: number }> = ({ f }) => {
  const back = V.tunggu - (f - V.tunggu) * 6;
  return <FlyScene f={Math.max(V.melesat, back)} rewind={ramp(f, V.tunggu, V.tunggu + 4)} />;
};

/* ---------------------------------------------------------------- twist: Matahari 8 menit lalu */

const LookScene: React.FC<{ f: number }> = ({ f }) => {
  const k = camPath(f, [
    { f: V.lihat, x: 630, y: 1330, z: 1.14 },
    { f: 810, x: 650, y: 1260, z: 1.02 },
    { f: V.cta, x: 660, y: 1230, z: 1.07 },
  ]);
  const drop = ramp(f, 836, 850, Easing.out(Easing.cubic));
  const wow = f >= 869;
  const pop = ramp(f, 869, 880, Easing.out(Easing.back(2)));
  const sunScr: [number, number] = [540 + (SUN_SKY[0] - k.x) * k.z, 1200 + (SUN_SKY[1] - k.y) * k.z];
  const seatY = CHAIR[1] - SEAT_Y * CHAIR_S;
  const eye: [number, number] = [CHAIR[0] - 34, seatY - 100];
  const beamT = ((f - V.lalu) / 40) % 1;
  return (
    <>
    <Stage>
      <g transform={camOf(k, [540, 1200])}>
        <Beach
          f={f}
          id="bl"
          m={{
            day: 1,
            persik: { look: [0.6, -1], mood: wow ? "kagum" : "tenang", drop, armL: wow ? 160 : 150, squash: wow ? lerp(0.4, 0, pop) : 0, blink: 0 },
            mint: wow ? { look: [0.8, -1], mood: "kaget", armR: 150, armL: 30, squash: lerp(0.4, 0, pop) } : { look: [0.8, -1], mood: "bingung", armR: 70 },
          }}
        >
          {f >= V.lalu && (
            <g opacity={ramp(f, V.lalu, V.lalu + 10)}>
              <line x1={SUN_SKY[0]} y1={SUN_SKY[1]} x2={eye[0]} y2={eye[1]} stroke={K.honey} strokeWidth={5} strokeDasharray="2 18" strokeLinecap="round" />
              {f >= V.lalu + 2 && <LightPacket f={f} a={[SUN_SKY[0] - 40, SUN_SKY[1] + 70]} b={[eye[0] + 40, eye[1] - 30]} t={beamT} len={160} />}
            </g>
          )}
        </Beach>
      </g>
    </Stage>
      {wow && (
        <Tag text="dikirim 8 menit lalu" x={sunScr[0] - 60} y={sunScr[1] + 170 * k.z + 40} size={42} pop={0.6 + 0.4 * pop} o={ramp(f, 869, 873)} bg={K.mint} />
      )}
    </>
  );
};

/* ---------------------------------------------------------------- penutup */

const EndScene: React.FC<{ f: number }> = ({ f }) => {
  const th = (f - V.cta) * 0.035 + 0.6;
  const ex = 540 + Math.cos(th) * 380;
  const ey = 1330 + Math.sin(th) * 120;
  const front = Math.sin(th) > 0;
  const earth = (
    <g>
      <Earth f={f} x={ex} y={ey} r={62} lightAng={Math.atan2(1330 - ey, 540 - ex)} id="end" clouds={false} />
      <Bulet f={f} x={ex} y={ey - 60} s={0.4} color="persik" id="end-pk" mood="senang" armL={30} armR={140 + Math.sin(f * 0.5) * 25} blink={autoBlink(f)} />
    </g>
  );
  return (
    <Stage>
      <SpaceBg f={f} drift={f * 0.4} seed={6} warm={0.6} glowAt={[540, 1330]} />
      <Orbit x={540} y={1330} rx={380} ry={120} o={0.5} dashOff={-f} />
      {!front && earth}
      <Sun f={f} x={540} y={1330} r={130} />
      {front && earth}
      <Bulet f={f} x={190} y={1700} s={0.9} color="mint" id="end-mt" mood="senang" armL={150 + Math.sin(f * 0.4) * 15} armR={30} blink={autoBlink(f, 2)} squash={Math.max(0, Math.sin(f * 0.3)) * 0.2} />
      <Bulet f={f} x={900} y={1720} s={0.85} color="lila" id="end-li" mood="kagum" armL={30} armR={150 + Math.sin(f * 0.4 + 1) * 15} blink={autoBlink(f, 5)} flip />
    </Stage>
  );
};

/* ---------------------------------------------------------------- rakit */

const HOOK_FOCUS: [number, number] = [240, 1530];

export const MatahariHilang: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: K.space0 }}>
      <Scenes
        f={f}
        list={[
          { from: 0, to: V.aneh, el: (g) => <HookScene f={g} />, out: "zoomIn", focus: HOOK_FOCUS },
          { from: V.aneh, to: V.cahaya, el: (g) => <BeachAScene f={g} />, out: "zoomOut" },
          { from: V.cahaya, to: N.grav, el: (g) => <LightScene f={g} />, out: "zoomOut" },
          { from: N.grav, to: N.gelap, el: (g) => <GridScene f={g} />, out: "zoomIn", focus: [540, 1150] },
          // adegan berikut memakai waktu internal lama (V), jadi digeser SH frame
          { from: N.gelap, to: N.melesat, el: (g) => <DarkScene f={g + SH} />, out: "zoomOut" },
          { from: N.melesat, to: N.tunggu, el: (g) => <FlyScene f={g + SH} />, out: "cut" },
          { from: N.tunggu, to: N.lihat, el: (g) => <RewindScene f={g + SH} />, out: "zoomIn", focus: [560, 1150] },
          { from: N.lihat, to: N.cta, el: (g) => <LookScene f={g + SH} />, out: "zoomOut" },
          { from: N.cta, to: CERITA_FRAMES, el: (g) => <EndScene f={g + SH} /> },
        ]}
      />
      <BigText f={f} from={0} to={V.aneh} size={126} words={w("Gimana kalau *Matahari* *hilang?*", [-10, -10, -10, -10])} />
      <BigText f={f} from={V.aneh} to={V.cahaya} words={w("Anehnya, di *Bumi...* *nggak* terjadi apa-apa.", [104, 134, 139, 164, 171, 182])} />
      <BigText f={f} from={V.cahaya} to={N.grav} size={96} words={w("Cahaya Matahari butuh *8_menit* *20_detik* buat sampai ke sini.", [200, 210, 230, 248, 268, 292, 299, 311, 314])} />
      <BigText f={f} from={N.grav} to={N.gelap} size={96} words={w("*Gravitasinya* juga telat *8_menit,* jadi Bumi masih muter *santai.*", [328, 350, 357, 371, 394, 412, 420, 426, 435])} />
      <BigText f={f} from={N.gelap} to={N.melesat} size={120} words={w("Lalu... *GELAP.*", [534 - SH, 564 - SH])} />
      <BigText f={f} from={N.melesat} to={N.tunggu} words={w("Bumi lepas, melesat *lurus,* sekitar *30_km* per *detik.*", [586, 595, 619, 633, 655, 670, 703, 708].map((x) => x - SH))} />
      <BigText f={f} from={N.tunggu} to={N.lihat} size={120} words={w("Tapi *tunggu.*", [727 - SH, 735 - SH])} />
      <BigText f={f} from={N.lihat} to={N.lalu} words={w("*Matahari* yang kamu lihat *sekarang...*", [752, 777, 782, 791, 800].map((x) => x - SH))} />
      <BigText f={f} from={N.lalu} to={N.cta} words={w("sebenarnya Matahari *8_menit* *yang_lalu.*", [826, 853, 869, 888].map((x) => x - SH))} />
      <Source f={f} from={V.cahaya + 20} to={N.grav} top={1790} text="Jarak rata-rata 149,6 juta km (NASA). Cahaya: ±8 menit 20 detik." />
      <Source f={f} from={N.grav + 10} to={N.gelap} top={1790} text="Perubahan gravitasi merambat secepat cahaya (fisika relativitas umum)." />
      <Source f={f} from={N.melesat + 60} to={N.tunggu} text="Kecepatan orbit Bumi rata-rata 29,78 km/detik (NASA Earth Fact Sheet)" />
      <Cta f={f} at={N.cta} />
      <Brand />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- sampul 1080x1350 */

export const MatahariSampul: React.FC = () => {
  const f = 46;
  return (
    <AbsoluteFill style={{ background: K.space0 }}>
      <svg width={1080} height={1350} viewBox="0 0 1080 1350" style={{ position: "absolute", inset: 0 }}>
        <g>
          <rect width={1080} height={1350} fill="url(#k-space)" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 0, top: -300, width: 1080, height: 1920 }}>
        <Stage>
          <g transform="translate(0 -40)">
            <SpaceBg f={f} seed={1} warm={1} glowAt={[600, 1090]} />
            <Planet f={f} x={140} y={1240} r={52} c={BODY.lila} ring id="sp-pl" lightAng={-0.3} />
            <Glow x={600} y={1090} r={340} kind="white" o={0.55} />
            <Sun f={f} x={600} y={1090} r={170} glow={1.3} />
            <ShockRing x={600} y={1090} t={0.32} r1={800} />
            <Burst x={600} y={1090} t={0.3} n={18} dist={420} />
            <LightPacket f={f} a={[480, 1220]} b={[360, 1420]} t={0.9} len={220} />
            <Earth f={f} x={250} y={1570} r={140} lightAng={-0.9} id="sp" />
            <Bulet f={f} x={256} y={1434} s={0.85} color="persik" id="sp-pk" mood="kaget" armL={150} armR={150} look={[0.8, -0.6]} />
          </g>
        </Stage>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 60, textAlign: "center", fontFamily: ROUND, fontWeight: 800, fontSize: 112, lineHeight: 1.02, color: "#FFFFFF", textShadow: `0 7px 0 ${K.ink}, 0 -3px 0 ${K.ink}, 4px 0 0 ${K.ink}, -4px 0 0 ${K.ink}, 0 16px 30px rgba(10,5,40,0.6)` }}>
        Kalau <span style={{ color: K.honey }}>Matahari</span> hilang, kamu baru tahu <span style={{ color: K.mint }}>8 menit</span> kemudian
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "12px 34px", borderRadius: 40, background: "rgba(20,12,60,0.7)", border: "2px solid rgba(255,255,255,0.3)", fontFamily: ROUND, fontWeight: 800, fontSize: 40, color: "#FFFFFF" }}>
          Explainer Datar Kosmik <span style={{ color: K.honey }}>· TypeMotion</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
