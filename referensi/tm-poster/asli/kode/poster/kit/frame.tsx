/**
 * Bingkai poster + kamera.
 * - <Frame>: satu <svg> 1080x1920 dengan Defs, lalu isi lapisanmu, lalu cahaya hangat, debu, vinyet, grain (urutan tetap).
 * - camT / layerCam: dorong kamera paralaks. k = kedalaman (0.3 langit ... 1.4 latar depan), dy = geser vertikal.
 * - zoomThrough + <ZoomStage>: transisi antar poster (poster lama melesat maju 5 f, poster baru mundur 6 f, kilat cahaya).
 */
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { Dust } from "./atmosphere";
import { Defs } from "./defs";
import { H, W } from "./palette";

/** Transform paralaks: skala di sekitar (540, cy) sebesar 1 + push*0.1*k, lalu geser push*dy. push 0..1. */
export const camT = (push: number, k: number, dy: number, cy = 1150) =>
  `translate(540 ${cy}) scale(${1 + push * 0.1 * k}) translate(-540 -${cy}) translate(0 ${push * dy})`;

/** Getar kamera (benturan air/api). amp px, makin besar k makin kuat. */
export const shakeT = (f: number, amp: number, k = 1) => `translate(${Math.sin(f * 2.3) * amp * k} ${Math.cos(f * 2.9) * amp * 0.6 * k})`;

/** Bingkai SVG bersama: langit (id "sky" dari 6 warna), isi, cahaya hangat (wash), debu, vinyet, grain. */
export const Frame: React.FC<{ f: number; sky: string[]; wash?: number; dust?: boolean; children: React.ReactNode }> = ({ f, sky, wash = 0, dust = true, children }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
    <Defs f={f} sky={sky} />
    {children}
    <rect width={W} height={H} fill="#FFB98A" opacity={0.1 * wash} style={{ mixBlendMode: "screen" }} />
    {dust && <Dust f={f} />}
    <rect width={W} height={H} fill="url(#vignette)" />
    <rect width={W} height={H} filter="url(#grain)" opacity={0.09} style={{ mixBlendMode: "overlay" }} />
  </svg>
);

/** Lapisan langit penuh (pakai di dalam Frame, paling belakang). */
export const SkyFill: React.FC = () => <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />;

/**
 * Nilai transisi zoom-through untuk daftar frame potong `cuts`.
 * scale/blur dipasang ke lapisan gambar, dip = kilat cahaya (<= 0.22) di atas semuanya.
 */
export const zoomThrough = (f: number, cuts: number[]) => {
  let scale = 1;
  let blur = 0;
  let dip = 0;
  for (const c of cuts) {
    if (f >= c - 5 && f < c) {
      const t = ramp(f, c - 5, c, Easing.in(Easing.quad));
      scale = 1 + 0.28 * t;
      blur = 7 * t;
    }
    if (f >= c && f < c + 6) {
      const t = 1 - ramp(f, c, c + 6, Easing.out(Easing.quad));
      scale = 1 + 0.16 * t;
      blur = 6 * t;
    }
    if (f >= c - 2 && f < c + 4) dip = Math.max(dip, 0.22 * (1 - Math.abs(f - c + 0.5) / 3.5));
  }
  return { scale, blur, dip };
};

/**
 * Panggung transisi: `scene` (gambar) ikut zoom penuh, `titles` ikut setengahnya, lalu kilat cahaya.
 * `over` = lapisan di atas judul yang tidak ikut zoom (CTA, kotak chat); `top` = di atas kilat (nama merek).
 */
export const ZoomStage: React.FC<{ f: number; cuts: number[]; scene: React.ReactNode; titles?: React.ReactNode; over?: React.ReactNode; top?: React.ReactNode; bg?: string }> = ({
  f,
  cuts,
  scene,
  titles,
  over,
  top,
  bg = "#1A0D24",
}) => {
  const { scale, blur, dip } = zoomThrough(f, cuts);
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, filter: blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : undefined }}>{scene}</AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${1 + (scale - 1) * 0.5})`, filter: blur > 0.1 ? `blur(${(blur * 0.5).toFixed(2)}px)` : undefined }}>{titles}</AbsoluteFill>
      {over}
      <AbsoluteFill style={{ backgroundColor: "#FFF4E2", opacity: dip, mixBlendMode: "screen" }} />
      {top}
    </AbsoluteFill>
  );
};
