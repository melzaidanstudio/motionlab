/**
 * Susunan halaman untuk cerita baru: daftar shot, tiap shot = satu kamera di dunianya sendiri.
 * Shot berikutnya muncul dengan cat merembes (BLEED frame) di atas shot sebelumnya, di dalam vinyet
 * setinggi layar. Glasir cahaya seluruh halaman (hujan, senja) lewat `grade`.
 */
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { PAPER, PaintCtx, PaintDefs, type Pt } from "./paint";
import { BleedMask, BleedRing, FULL_PAGE, PageFilters, PaperGrain, Splatter, VignetteMask, type Rect } from "./page";
import { ramp } from "./motion";

export type Cam = { cx: number; cy: number; z: number };
export type View = { x0: number; y0: number; x1: number; y1: number };
/** Pusat kamera di layar. */
export const SCX = 540;
export const SCY = 960;
export const BLEED = 24;

/** Area dunia yang terlihat kamera (untuk langit, hujan). */
export const viewOf = (c: Cam): View => ({
  x0: c.cx - SCX / c.z,
  x1: c.cx + (1080 - SCX) / c.z,
  y0: c.cy - SCY / c.z,
  y1: c.cy + (1920 - SCY) / c.z,
});

/** Dunia dilihat lewat satu kamera. sfx unik per shot supaya filter cat dibuat sesuai zoom. */
export const Camera: React.FC<{ cam: Cam; sfx: string; children: React.ReactNode }> = ({ cam, sfx, children }) => (
  <PaintCtx.Provider value={{ sfx, z: cam.z }}>
    <g transform={`translate(${SCX - cam.cx * cam.z} ${SCY - cam.cy * cam.z}) scale(${cam.z})`}>{children}</g>
  </PaintCtx.Provider>
);

export type ShotSpec = {
  id: string;
  /** frame mulai; shot sebelumnya tetap tampil sampai rembesan selesai (from + BLEED) */
  from: number;
  /** titik asal rembesan di layar */
  origin: Pt;
  /** warna cincin pigmen basah */
  ring: string;
  cam: (f: number) => Cam;
  render: (f: number, cam: Cam, view: View) => React.ReactNode;
};

export const Reel: React.FC<{
  frame: number;
  shots: ShotSpec[];
  vignette?: Rect;
  /** lapisan glasir di atas semua shot, di dalam vinyet (multiply/screen) */
  grade?: (f: number) => React.ReactNode;
  /** teks / caption di atas halaman */
  children?: React.ReactNode;
}> = ({ frame, shots, vignette = FULL_PAGE, grade, children }) => {
  const live = shots
    .map((s, i) => {
      const next = shots[i + 1];
      const end = next ? next.from + BLEED : Infinity;
      const t = i === 0 ? 1 : ramp(frame, s.from, s.from + BLEED, Easing.inOut(Easing.quad));
      return { s, t, on: frame >= s.from && frame < end };
    })
    .filter((x) => x.on);
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          {live.map(({ s }) => (
            <PaintDefs key={s.id} sfx={s.id} z={s.cam(frame).z} frame={frame} />
          ))}
          <PageFilters />
          <VignetteMask id="vig" v={vignette} />
          {live.map(({ s, t }) => (t < 1 ? <BleedMask key={s.id} id={`bl-${s.id}`} origin={s.origin} t={t} /> : null))}
        </defs>
        <rect width={1080} height={1920} fill={PAPER} />
        <Splatter />
        <g filter="url(#pagefx)">
          <g mask="url(#vig)">
            {live.map(({ s, t }) => {
              const cam = s.cam(frame);
              return (
                <g key={s.id} mask={t < 1 ? `url(#bl-${s.id})` : undefined}>
                  <Camera cam={cam} sfx={s.id}>
                    {s.render(frame, cam, viewOf(cam))}
                  </Camera>
                </g>
              );
            })}
            {grade ? grade(frame) : null}
          </g>
          {live.map(({ s, t }) => (t > 0 && t < 1 ? <BleedRing key={s.id} origin={s.origin} t={t} color={s.ring} vig="vig" /> : null))}
        </g>
      </svg>
      {children}
      <PaperGrain />
    </AbsoluteFill>
  );
};
