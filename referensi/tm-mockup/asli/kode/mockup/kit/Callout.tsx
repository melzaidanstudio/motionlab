/**
 * Callout dan TapRipple: elemen di lapisan "pop" PhoneStage, melayang di atas kaca dalam ruang 3D yang sama
 * dengan layar. Karena ikut matrix3d layar, saat HP miring elemen yang terangkat bergeser paralaks sungguhan.
 *
 * Callout: salinan elemen UI diangkat keluar layar (translateZ) dan sedikit membesar, dengan bayangan jatuh di
 * kaca. Sembunyikan elemen aslinya di layar selama terangkat supaya tidak dobel.
 * TapRipple: ujung jari bulat yang melayang, turun saat menekan, gelombang cincin menyebar dari titik tap.
 */
import React from "react";
import { Easing, interpolate, random } from "remotion";
import { SANS, SCREEN_ZOOM, THEME } from "./tokens";

const Z = SCREEN_ZOOM;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type CalloutProps = {
  rect: { x: number; y: number; w: number; h: number };
  /** 0 = rata di layar, 1 = terangkat penuh */
  lift: number;
  /** tinggi angkat dalam px logis */
  height?: number;
  scale?: number;
  /** label kecil (kanan) di atas atau bawah elemen yang terangkat */
  tagAt?: "top" | "bottom";
  tag?: string;
  /** geser horizontal/vertikal saat terangkat (px logis), misal supaya tidak keluar bingkai video */
  shift?: { x: number; y: number };
  children: React.ReactNode;
};

export const Callout: React.FC<CalloutProps> = ({ rect, lift, height = 70, scale = 1.25, tag, tagAt = "bottom", shift = { x: 0, y: 0 }, children }) => {
  if (lift <= 0.001) return null;
  const l = Math.max(0, Math.min(1, lift));
  const s = 1 + (scale - 1) * l;
  return (
    <>
      {/* bayangan di kaca */}
      <div
        style={{
          position: "absolute",
          left: (rect.x + 6) * Z,
          top: (rect.y + 10 + 14 * l) * Z,
          width: (rect.w - 12) * Z,
          height: (rect.h - 6) * Z,
          borderRadius: 26 * Z,
          background: "rgba(16,6,22,0.55)",
          filter: `blur(${(8 + 14 * l) * Z}px)`,
          opacity: 0.85 * l,
          transform: "translateZ(1px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: rect.x * Z,
          top: rect.y * Z,
          width: rect.w * Z,
          height: rect.h * Z,
          transform: `translate3d(${shift.x * l * Z}px, ${shift.y * l * Z}px, ${height * l * Z}px) scale(${s})`,
          transformOrigin: "50% 50%",
        }}
      >
        <div style={{ zoom: Z, width: rect.w, height: rect.h, filter: `drop-shadow(0 ${10 * l}px ${16 * l}px rgba(20,6,28,${0.35 * l}))` }}>{children}</div>
        {tag ? (
          <div
            style={{
              position: "absolute",
              right: 0,
              top: tagAt === "top" ? -44 : rect.h + 12,
              zoom: Z,
              padding: "6px 14px",
              borderRadius: 16,
              background: THEME.accent,
              color: THEME.accentInk,
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 15,
              opacity: interpolate(l, [0.5, 1], [0, 1], clamp),
              transform: `translateY(${(1 - l) * 10}px)`,
              whiteSpace: "nowrap",
            }}
          >
            {tag}
          </div>
        ) : null}
      </div>
    </>
  );
};

/** Jalur jari: [frame, x, y] (px logis layar). Jari tampil dari kunci pertama sampai terakhir. */
export type FingerKey = [number, number, number];

/** baseZ: tinggi permukaan yang ditekan (px logis), mis. tinggi Callout saat jari menekan elemen terangkat. */
type TapProps = { frame: number; path: FingerKey[]; taps: number[]; color?: string; baseZ?: number };

const ease = Easing.inOut(Easing.cubic);

export const TapRipple: React.FC<TapProps> = ({ frame, path, taps, color = "#ffffff", baseZ = 0 }) => {
  const f0 = path[0][0];
  const f1 = path[path.length - 1][0];
  if (frame < f0 - 1 || frame > f1 + 20) return null;
  let x = path[0][1];
  let y = path[0][2];
  for (let i = 0; i < path.length - 1; i++) {
    const [fa, xa, ya] = path[i];
    const [fb, xb, yb] = path[i + 1];
    if (frame >= fa && frame <= fb) {
      const t = interpolate(frame, [fa, fb], [0, 1], { easing: ease });
      x = xa + (xb - xa) * t;
      y = ya + (yb - ya) * t;
    } else if (frame > fb) {
      x = xb;
      y = yb;
    }
  }
  const appear = interpolate(frame, [f0, f0 + 8], [0, 1], clamp) * interpolate(frame, [f1, f1 + 10], [1, 0], clamp);
  // tekan: turun cepat lalu naik
  let press = 0;
  for (const tf of taps) press = Math.max(press, interpolate(frame, [tf - 5, tf, tf + 7], [0, 1, 0], clamp));
  const hover = 34 * (1 - press) + 3;
  const size = 46;
  return (
    <>
      {taps.map((tf) => {
        const k = interpolate(frame, [tf, tf + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        if (frame < tf || k >= 1) return null;
        return (
          <React.Fragment key={tf}>
            <div style={{ position: "absolute", left: (x - 70 * k) * Z, top: (y - 70 * k) * Z, width: 140 * k * Z, height: 140 * k * Z, borderRadius: "50%", border: `${3 * Z}px solid ${color}`, opacity: 0.9 * (1 - k), transform: `translateZ(${(baseZ + 1) * Z}px)`, boxSizing: "border-box" }} />
            <div style={{ position: "absolute", left: (x - 40 * k) * Z, top: (y - 40 * k) * Z, width: 80 * k * Z, height: 80 * k * Z, borderRadius: "50%", background: color, opacity: 0.35 * (1 - k), transform: `translateZ(${(baseZ + 1) * Z}px)` }} />
          </React.Fragment>
        );
      })}
      {/* bayangan jari di kaca: makin jauh dan kabur saat jari terangkat */}
      <div style={{ position: "absolute", left: (x - size / 2 + hover * 0.25) * Z, top: (y - size / 2 + hover * 0.45) * Z, width: size * Z, height: size * Z, borderRadius: "50%", background: "rgba(20,6,28,0.5)", filter: `blur(${(4 + hover * 0.25) * Z}px)`, opacity: appear * 0.8, transform: `translateZ(${(baseZ + 0.5) * Z}px)` }} />
      <div
        style={{
          position: "absolute",
          left: (x - size / 2) * Z,
          top: (y - size / 2) * Z,
          width: size * Z,
          height: size * Z,
          borderRadius: "50%",
          background: "radial-gradient(circle at 38% 32%, rgba(255,255,255,0.98), rgba(240,230,246,0.92) 55%, rgba(200,180,214,0.9))",
          border: `${2.5 * Z}px solid rgba(75,35,87,0.55)`,
          boxSizing: "border-box",
          opacity: appear,
          transform: `translateZ(${(baseZ + hover) * Z}px) scale(${1 - press * 0.16})`,
        }}
      />
    </>
  );
};

/**
 * Burst: letupan perayaan yang keluar DARI layar ke arah penonton (lapisan pop, translateZ sungguhan).
 * Potongan berbentuk bulatan benang/pil kecil, warna dari `colors`, deterministik lewat random(seed).
 */
export const Burst: React.FC<{ frame: number; at: number; x: number; y: number; colors: string[]; count?: number; seed?: string }> = ({ frame, at, x, y, colors, count = 26, seed = "burst" }) => {
  const t = (frame - at) / 34;
  if (t <= 0 || t >= 1) return null;
  const e = 1 - Math.pow(1 - t, 3);
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const a = random(`${seed}-a-${i}`) * Math.PI * 2;
        const d = 90 + random(`${seed}-d-${i}`) * 120;
        const zz = 60 + random(`${seed}-z-${i}`) * 220;
        const px = x + Math.cos(a) * d * e;
        const py = y + Math.sin(a) * d * e + 120 * t * t;
        const s = 7 + random(`${seed}-s-${i}`) * 9;
        const pill = random(`${seed}-p-${i}`) > 0.5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (px - s / 2) * Z,
              top: (py - s / 2) * Z,
              width: s * (pill ? 2.2 : 1) * Z,
              height: s * Z,
              borderRadius: s * Z,
              background: colors[i % colors.length],
              opacity: 1 - Math.max(0, (t - 0.6) / 0.4),
              transform: `translateZ(${zz * e * Z}px) rotate(${a * 57 + t * 200}deg)`,
              boxShadow: "0 4px 10px rgba(0,0,0,0.25)",
            }}
          />
        );
      })}
    </>
  );
};
