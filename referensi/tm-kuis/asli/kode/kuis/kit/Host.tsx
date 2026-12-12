/**
 * Host: maskot pembawa acara "Kiko", bulat oranye dengan antena berbentuk tanda tanya dan lampu di ujungnya.
 * Satu tubuh, dua lengan (dua ruas: bahu-siku-tangan), dua kaki. Tangan kiri (sisi kiri layar) SELALU memegang mikrofon;
 * tangan kanan yang beraksi: melambai, menunjuk, mengelus dagu, mengepal.
 *
 * Pose diatur dengan daftar kunci `keys`: [{ at: frame, pose: "think" }, ...]. Pose berpindah halus 8 frame.
 * Gerak hidup otomatis: napas, kedip, antena memantul, kaki mengetuk saat berpikir.
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { C } from "./tokens";

export type PoseName = "idle" | "wave" | "present" | "pointRight" | "pointDown" | "think" | "nervous" | "cheer" | "wow";

type Pose = {
  /** sudut mutlak lengan atas dan lengan bawah, derajat (0 = kanan, 90 = bawah). */
  r1: number;
  r2: number;
  l1: number;
  l2: number;
  hand: "open" | "point" | "fist";
  eyeX: number;
  eyeY: number;
  /** 0 mata biasa, 1 mata senang (^ ^). */
  happy: number;
  /** -1 alis cemas, 0 biasa, 1 alis naik. */
  brow: number;
  mouthOpen: number;
  smile: number;
  lean: number;
  hop: number;
  bulb: number;
  sweat: number;
  /** 0..1 kaki mengetuk. */
  tap: number;
  /** goyangan lengan kanan (melambai). */
  wave: number;
};

const P: Record<PoseName, Pose> = {
  idle: { r1: 75, r2: 105, l1: 112, l2: -38, hand: "open", eyeX: 0, eyeY: 0, happy: 0, brow: 0.2, mouthOpen: 0.15, smile: 0.7, lean: 0, hop: 0, bulb: 0.2, sweat: 0, tap: 0, wave: 0 },
  wave: { r1: -35, r2: -95, l1: 112, l2: -38, hand: "open", eyeX: 0, eyeY: 0, happy: 1, brow: 0.6, mouthOpen: 0.7, smile: 1, lean: -4, hop: 0, bulb: 0.7, sweat: 0, tap: 0, wave: 1 },
  present: { r1: -40, r2: -62, l1: 112, l2: -42, hand: "point", eyeX: 0.6, eyeY: -0.9, happy: 0, brow: 0.8, mouthOpen: 0.55, smile: 0.8, lean: -3, hop: 0, bulb: 0.4, sweat: 0, tap: 0, wave: 0 },
  pointRight: { r1: -12, r2: -6, l1: 112, l2: -42, hand: "point", eyeX: 1, eyeY: 0, happy: 0, brow: 0.6, mouthOpen: 0.4, smile: 0.8, lean: 4, hop: 0, bulb: 0.4, sweat: 0, tap: 0, wave: 0 },
  pointDown: { r1: 28, r2: 48, l1: 112, l2: -42, hand: "point", eyeX: 0.9, eyeY: 0.9, happy: 0, brow: 0.9, mouthOpen: 0.75, smile: 0.9, lean: 5, hop: 0, bulb: 0.9, sweat: 0, tap: 0, wave: 0 },
  think: { r1: 112, r2: -122, l1: 140, l2: -95, hand: "fist", eyeX: 0.7, eyeY: -1, happy: 0, brow: 0.9, mouthOpen: 0.08, smile: -0.1, lean: 3, hop: 0, bulb: 0.15, sweat: 0, tap: 1, wave: 0 },
  nervous: { r1: 112, r2: -122, l1: 140, l2: -95, hand: "fist", eyeX: 0.9, eyeY: 0.2, happy: 0, brow: -1, mouthOpen: 0.25, smile: -0.8, lean: 2, hop: 0, bulb: 0.05, sweat: 1, tap: 1, wave: 0 },
  cheer: { r1: -62, r2: -88, l1: -118, l2: -92, hand: "fist", eyeX: 0, eyeY: -0.2, happy: 1, brow: 1, mouthOpen: 1, smile: 1, lean: 0, hop: 1, bulb: 1, sweat: 0, tap: 0, wave: 0 },
  wow: { r1: -20, r2: -70, l1: 112, l2: -42, hand: "open", eyeX: 0.3, eyeY: 0.6, happy: 0, brow: 1, mouthOpen: 0.9, smile: 0.3, lean: -2, hop: 0.3, bulb: 1, sweat: 0, tap: 0, wave: 0 },
};

export type HostKey = { at: number; pose: PoseName };

const BLEND = 8;
const ease = Easing.inOut(Easing.cubic);

/** Pose pada frame `f` dari daftar kunci (diurutkan menurut `at`). */
export const poseAt = (f: number, keys: HostKey[]): Pose => {
  let cur = 0;
  for (let i = 0; i < keys.length; i++) if (keys[i].at <= f) cur = i;
  const k = keys[cur];
  const from = cur > 0 ? P[keys[cur - 1].pose] : P[k.pose];
  const to = P[k.pose];
  const t = interpolate(f, [k.at, k.at + BLEND], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const out = { ...to } as Pose;
  (Object.keys(to) as (keyof Pose)[]).forEach((key) => {
    if (key === "hand") return;
    const a = from[key] as number;
    const b = to[key] as number;
    // sudut lewat jalur terpendek
    let d = b - a;
    if (key === "r1" || key === "r2" || key === "l1" || key === "l2") d = ((((d + 180) % 360) + 360) % 360) - 180;
    (out[key] as number) = a + d * t;
  });
  out.hand = t < 0.5 ? from.hand : to.hand;
  return out;
};

const rad = (d: number) => (d * Math.PI) / 180;
const L1 = 58;
const L2 = 62;

type Pt = { x: number; y: number };
const step = (p: Pt, ang: number, len: number): Pt => ({ x: p.x + Math.cos(rad(ang)) * len, y: p.y + Math.sin(rad(ang)) * len });

const Arm: React.FC<{ s: Pt; a1: number; a2: number }> = ({ s, a1, a2 }) => {
  const e = step(s, a1, L1);
  const h = step(e, a2, L2);
  // Q dengan titik kendali di siku = lengan "mi" yang melengkung halus, tidak patah
  const e2 = { x: 2 * e.x - (s.x + h.x) / 2, y: 2 * e.y - (s.y + h.y) / 2 };
  const d2 = `M ${s.x} ${s.y} Q ${e2.x} ${e2.y} ${h.x} ${h.y}`;
  return (
    <g>
      <path d={d2} stroke={C.outline} strokeWidth={30} strokeLinecap="round" fill="none" />
      <path d={d2} stroke={C.hostBody} strokeWidth={18} strokeLinecap="round" fill="none" />
    </g>
  );
};

const handPos = (s: Pt, a1: number, a2: number) => step(step(s, a1, L1), a2, L2);

const Glove: React.FC<{ at: Pt; dir: number; kind: Pose["hand"] }> = ({ at, dir, kind }) => {
  const f = (len: number, spread: number) => step(at, dir + spread, len);
  return (
    <g>
      {kind === "point" && (
        <line x1={at.x} y1={at.y} x2={f(34, 0).x} y2={f(34, 0).y} stroke={C.outline} strokeWidth={19} strokeLinecap="round" />
      )}
      {kind === "point" && <line x1={at.x} y1={at.y} x2={f(34, 0).x} y2={f(34, 0).y} stroke={C.glove} strokeWidth={10} strokeLinecap="round" />}
      {kind === "open" &&
        [-38, 0, 38].map((sp) => {
          const t = f(24, sp);
          return <circle key={sp} cx={t.x} cy={t.y} r={9} fill={C.glove} stroke={C.outline} strokeWidth={4} />;
        })}
      <circle cx={at.x} cy={at.y} r={kind === "fist" ? 19 : 18} fill={C.glove} stroke={C.outline} strokeWidth={5} />
      {kind === "fist" && <path d={`M ${at.x - 8} ${at.y - 4} q 8 6 16 0`} stroke={C.outline} strokeWidth={3} fill="none" />}
      {/* manset */}
      {(() => {
        const c = step(at, dir + 180, 16);
        const n = rad(dir + 90);
        return (
          <line x1={c.x + Math.cos(n) * 13} y1={c.y + Math.sin(n) * 13} x2={c.x - Math.cos(n) * 13} y2={c.y - Math.sin(n) * 13}
            stroke={C.outline} strokeWidth={13} strokeLinecap="round" />
        );
      })()}
      {(() => {
        const c = step(at, dir + 180, 16);
        const n = rad(dir + 90);
        return (
          <line x1={c.x + Math.cos(n) * 12} y1={c.y + Math.sin(n) * 12} x2={c.x - Math.cos(n) * 12} y2={c.y - Math.sin(n) * 12}
            stroke={C.glove} strokeWidth={6} strokeLinecap="round" />
        );
      })()}
    </g>
  );
};

/** Mikrofon dipegang: gagang keluar dari kepalan ke arah `dir`, kepala bulat bergaris. Tangan digambar SESUDAH ini. */
const Mic: React.FC<{ at: Pt; dir: number }> = ({ at, dir }) => {
  const a = step(at, dir, -14);
  const b = step(at, dir, 34);
  const head = step(at, dir, 50);
  return (
    <g>
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.outline} strokeWidth={17} strokeLinecap="round" />
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#3B3B5C" strokeWidth={9} strokeLinecap="round" />
      <circle cx={head.x} cy={head.y} r={19} fill="#C9CCE0" stroke={C.outline} strokeWidth={5} />
      <path d={`M ${head.x - 12} ${head.y - 4} L ${head.x + 12} ${head.y - 4} M ${head.x - 12} ${head.y + 5} L ${head.x + 12} ${head.y + 5}`} stroke="#7B7FA5" strokeWidth={3} />
      <circle cx={head.x - 6} cy={head.y - 9} r={4} fill="#FFFFFF" opacity={0.8} />
    </g>
  );
};

type HostProps = {
  frame: number;
  keys: HostKey[];
  /** kiri atas kotak host (px kanvas). */
  x: number;
  /** y telapak kaki (px kanvas). */
  feetY: number;
  scale?: number;
  podium?: boolean;
};

const VB_W = 360;
const VB_H = 400;

export const Host: React.FC<HostProps> = ({ frame, keys, x, feetY, scale = 1, podium = true }) => {
  const p = poseAt(frame, keys);
  const breathe = Math.sin(frame * 0.13);
  // lompat: busur berulang tiap 14 frame saat hop > 0
  const hopPhase = Math.abs(Math.sin((frame * Math.PI) / 14));
  const hopY = -p.hop * hopPhase * 34;
  const squash = 1 - p.hop * (1 - hopPhase) * 0.08 + breathe * 0.012;
  const blinkF = frame % 76;
  const blink = p.happy > 0.5 ? 1 : blinkF < 4 ? 0.12 : 1;

  const wave = p.wave * Math.sin(frame * 0.45) * 26;
  const shoulderR = { x: 282, y: 248 };
  const shoulderL = { x: 78, y: 248 };
  const r2 = p.r2 + wave;
  const rHand = handPos(shoulderR, p.r1, r2);
  const lHand = handPos(shoulderL, p.l1, p.l2);
  const tapAng = p.tap * Math.max(0, Math.sin(frame * 0.5)) * -16;

  const eye = (cx: number) => {
    if (p.happy > 0.5) {
      return <path d={`M ${cx - 22} ${186} Q ${cx} ${158} ${cx + 22} ${186}`} stroke={C.outline} strokeWidth={9} strokeLinecap="round" fill="none" />;
    }
    return (
      <g transform={`translate(${cx} 182) scale(1 ${blink}) translate(${-cx} -182)`}>
        <ellipse cx={cx} cy={182} rx={27} ry={31} fill="#FFFFFF" stroke={C.outline} strokeWidth={5} />
        <circle cx={cx + p.eyeX * 9} cy={184 + p.eyeY * 11} r={13.5} fill={C.outline} />
        <circle cx={cx + p.eyeX * 9 + 5} cy={184 + p.eyeY * 11 - 5} r={4.5} fill="#FFFFFF" />
      </g>
    );
  };
  const brow = (cx: number, side: -1 | 1) => {
    const lift = p.brow > 0 ? -p.brow * 8 : 0;
    const y0 = 140 + lift;
    // alis cemas (brow < 0): ujung dalam NAIK, ujung luar turun sedikit
    const yi = y0 + (p.brow < 0 ? p.brow * 16 : 0);
    const yo = y0 + (p.brow < 0 ? -p.brow * 5 : 0);
    const xi = cx - side * 16;
    const xo = cx + side * 18;
    return <path d={`M ${xi} ${yi} L ${xo} ${yo}`} stroke={C.outline} strokeWidth={8} strokeLinecap="round" />;
  };
  const mouthW = 30;
  const mc = { x: 180, y: 236 };
  const top = mc.y - p.smile * 4;
  const corners = mc.y - p.smile * 10;
  const bottom = mc.y + p.smile * 12 + p.mouthOpen * 46;
  const mouthPath = `M ${mc.x - mouthW} ${corners} Q ${mc.x} ${top + (p.mouthOpen > 0.15 ? 2 : p.smile * 14)} ${mc.x + mouthW} ${corners} Q ${mc.x} ${bottom} ${mc.x - mouthW} ${corners} Z`;
  const bulbGlow = p.bulb;
  const antennaSway = Math.sin(frame * 0.2) * 5 + p.hop * hopPhase * 8;

  return (
    <div style={{ position: "absolute", left: x, top: feetY - VB_H * scale, width: VB_W * scale, height: VB_H * scale + (podium ? 60 * scale : 0) }}>
      <svg width={VB_W * scale} height={(VB_H + (podium ? 60 : 0)) * scale} viewBox={`0 0 ${VB_W} ${VB_H + (podium ? 60 : 0)}`} style={{ overflow: "visible" }}>
        {podium && (
          <g>
            <ellipse cx={180} cy={436} rx={168} ry={22} fill="#05071F" opacity={0.6} />
            <path d="M 20 400 L 20 432 Q 180 466 340 432 L 340 400 Z" fill="#2A2C9A" stroke={C.outline} strokeWidth={5} />
            <ellipse cx={180} cy={400} rx={160} ry={24} fill="#4A4CD6" stroke={C.outline} strokeWidth={5} />
            <ellipse cx={180} cy={400} rx={120} ry={15} fill="none" stroke={C.ledA} strokeWidth={3} opacity={0.6 + 0.4 * Math.sin(frame * 0.3)} />
            {Array.from({ length: 9 }, (_, i) => {
              const xx = 40 + i * 35;
              const on = (Math.floor(frame / 4) + i) % 3 === 0;
              return <circle key={i} cx={xx} cy={424 + Math.sin((xx - 180) / 160) * 0 + (1 - Math.cos(((xx - 180) / 160) * 1.2)) * -10 + 8} r={5} fill={on ? C.gold : "#6C6EE8"} />;
            })}
          </g>
        )}
        <ellipse cx={180} cy={398} rx={98 - p.hop * hopPhase * 26} ry={12} fill="#05071F" opacity={0.45} />
        <g transform={`translate(0 ${hopY}) translate(180 400) rotate(${p.lean}) scale(${2 - squash} ${squash}) translate(-180 -400)`}>
          {/* kaki */}
          <path d="M 146 330 L 144 382" stroke={C.outline} strokeWidth={30} strokeLinecap="round" />
          <path d="M 146 330 L 144 382" stroke={C.hostShade} strokeWidth={18} strokeLinecap="round" />
          <g transform={`rotate(${tapAng} 236 392)`}>
            <path d="M 214 330 L 216 382" stroke={C.outline} strokeWidth={30} strokeLinecap="round" />
            <path d="M 214 330 L 216 382" stroke={C.hostShade} strokeWidth={18} strokeLinecap="round" />
            <ellipse cx={226} cy={388} rx={34} ry={15} fill={C.shoe} stroke={C.outline} strokeWidth={5} />
            <path d="M 196 393 L 256 393" stroke="#FFFFFF" strokeWidth={4} />
          </g>
          <ellipse cx={134} cy={388} rx={34} ry={15} fill={C.shoe} stroke={C.outline} strokeWidth={5} />
          <path d="M 104 393 L 164 393" stroke="#FFFFFF" strokeWidth={4} />

          {/* antena tanda tanya */}
          <g transform={`rotate(${antennaSway} 182 112)`}>
            <path d="M 182 116 L 182 96 C 182 82 206 80 206 60 C 206 40 186 32 170 42" stroke={C.outline} strokeWidth={14} strokeLinecap="round" fill="none" />
            <path d="M 182 116 L 182 96 C 182 82 206 80 206 60 C 206 40 186 32 170 42" stroke={C.gold} strokeWidth={6} strokeLinecap="round" fill="none" />
            <circle cx={166} cy={44} r={14 + bulbGlow * 12} fill={C.goldLight} opacity={bulbGlow * 0.5} />
            <circle cx={166} cy={44} r={11} fill={bulbGlow > 0.5 ? C.goldLight : "#FFF4C8"} stroke={C.outline} strokeWidth={5} />
          </g>

          {/* badan */}
          <path d="M 180 108 C 266 108 300 190 298 262 C 296 322 258 348 180 348 C 102 348 62 322 62 262 C 60 190 94 108 180 108 Z" fill={C.hostBody} stroke={C.outline} strokeWidth={7} />
          <path d="M 262 150 C 292 190 296 250 286 296 C 272 330 236 344 200 346 C 250 320 276 260 262 150 Z" fill={C.hostShade} opacity={0.55} />
          <path d="M 110 140 C 126 124 150 116 170 116" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.45} fill="none" />
          <ellipse cx={180} cy={306} rx={74} ry={36} fill={C.hostBelly} />
          {/* dasi kupu-kupu */}
          <path d="M 180 270 L 148 254 L 148 288 Z M 180 270 L 212 254 L 212 288 Z" fill={C.hostTie} stroke={C.outline} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={180} cy={270} r={9} fill={C.hostTie} stroke={C.outline} strokeWidth={5} />

          {/* wajah */}
          <ellipse cx={106} cy={222} rx={17} ry={10} fill="#FF4F7B" opacity={0.45} />
          <ellipse cx={254} cy={222} rx={17} ry={10} fill="#FF4F7B" opacity={0.45} />
          {eye(140)}
          {eye(220)}
          {brow(140, -1)}
          {brow(220, 1)}
          {p.mouthOpen > 0.12 ? (
            <g>
              <path d={mouthPath} fill="#5A1530" stroke={C.outline} strokeWidth={6} strokeLinejoin="round" />
              <ellipse cx={180} cy={(top + bottom) / 2 + p.mouthOpen * 10} rx={14} ry={Math.max(2, p.mouthOpen * 9)} fill="#FF6F8E" />
            </g>
          ) : (
            <path d={`M ${mc.x - 22} ${corners + 2} Q ${mc.x} ${mc.y + p.smile * 14} ${mc.x + 22} ${corners + 2}`} stroke={C.outline} strokeWidth={7} strokeLinecap="round" fill="none" />
          )}
          {p.sweat > 0.05 && (
            <path d={`M 276 ${150 + (frame % 24)} q -10 16 0 22 q 10 -6 0 -22 Z`} fill="#8FE3FF" stroke={C.outline} strokeWidth={3} opacity={p.sweat} />
          )}

          {/* lengan: kiri pegang mikrofon */}
          <Arm s={shoulderL} a1={p.l1} a2={p.l2} />
          <Mic at={lHand} dir={p.l2} />
          <Glove at={lHand} dir={p.l2} kind="fist" />
          <Arm s={shoulderR} a1={p.r1} a2={r2} />
          <Glove at={rHand} dir={r2} kind={p.hand} />
        </g>
      </svg>
    </div>
  );
};
