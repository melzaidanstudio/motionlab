import React from "react";
import { Easing, interpolate } from "remotion";
import { H, W } from "./tokens";
import { P } from "./geom";

/**
 * Kamera peta 2.5D: melihat bidang peta dari atas yang dimiringkan (tilt), bisa digeser (cx, cy),
 * diperbesar (zoom) dan diputar sedikit (rot). Semua komponen peta memakai project() ini,
 * jadi jalan, gedung, pin, dan rute selalu menempel di tanah yang sama.
 */
export type Cam = {
  cx: number;
  cy: number;
  zoom: number;
  /** derajat dari tampak atas; 0 = lurus dari atas, 30-42 = miring enak dibaca */
  tilt: number;
  /** derajat putaran peta (kecil saja, -10..10) */
  rot: number;
  /** titik layar (y) tempat pusat kamera jatuh */
  sy?: number;
};

const F = 2600; // jarak fokus: makin besar makin datar perspektifnya

export type Proj = { x: number; y: number; k: number; d: number };

export const makeProject = (cam: Cam) => {
  const r = (cam.rot * Math.PI) / 180;
  const t = (cam.tilt * Math.PI) / 180;
  const cr = Math.cos(r);
  const sr = Math.sin(r);
  const ct = Math.cos(t);
  const st = Math.sin(t);
  const SY = cam.sy ?? 1010;
  return (x: number, y: number, z = 0): Proj => {
    const dx = x - cam.cx;
    const dy = y - cam.cy;
    const u = (dx * cr - dy * sr) * cam.zoom;
    const v = (dx * sr + dy * cr) * cam.zoom;
    const zz = z * cam.zoom;
    const Y = v * ct - zz * st;
    const D = Math.max(300, F - v * st - zz * ct);
    const k = F / D;
    return { x: W / 2 + u * k, y: SY + Y * k, k, d: D };
  };
};

export type Project = ReturnType<typeof makeProject>;

export type MapCtx = { cam: Cam; project: Project; frame: number };
export const MapContext = React.createContext<MapCtx | null>(null);
export const useMap = (): MapCtx => {
  const c = React.useContext(MapContext);
  if (!c) throw new Error("Komponen peta harus berada di dalam <MapView>");
  return c;
};

/** Poligon dunia -> string points SVG. */
export const polyStr = (project: Project, pts: P[], z = 0) =>
  pts.map((p) => {
    const q = project(p.x, p.y, z);
    return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;
  }).join(" ");

/** Ukuran sprite (pin, motor, orang) yang ikut perspektif tapi tidak terlalu kecil/besar. */
export const spriteScale = (cam: Cam, k: number, min = 0.55, max = 1.35) =>
  Math.max(min, Math.min(max, k * Math.pow(cam.zoom, 0.6)));

/** Kunci kamera: daftar {f, cam}; di antara kunci memakai easing inOut cubic. */
export type CamKey = { f: number } & Cam;
export const camAt = (keys: CamKey[], frame: number): Cam => {
  if (frame <= keys[0].f) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (frame <= b.f) {
      const u = interpolate(frame, [a.f, b.f], [0, 1], { easing: Easing.inOut(Easing.cubic) });
      // zoom dilerp secara logaritmik supaya terasa rata
      const zoom = Math.exp(Math.log(a.zoom) + (Math.log(b.zoom) - Math.log(a.zoom)) * u);
      return {
        cx: a.cx + (b.cx - a.cx) * u,
        cy: a.cy + (b.cy - a.cy) * u,
        zoom,
        tilt: a.tilt + (b.tilt - a.tilt) * u,
        rot: a.rot + (b.rot - a.rot) * u,
        sy: (a.sy ?? 1010) + ((b.sy ?? 1010) - (a.sy ?? 1010)) * u,
      };
    }
  }
  return keys[keys.length - 1];
};

export const SCREEN = { W, H };
