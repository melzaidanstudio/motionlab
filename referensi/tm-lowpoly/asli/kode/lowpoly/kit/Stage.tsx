/**
 * Panggung gaya Diorama Low-Poly: rig matahari + langit gradasi, kamera lensa panjang hampir isometrik,
 * tilt-shift, vinyet, kabut peralihan, dan kartu caption Fredoka.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/google-fonts/Fredoka";
import * as THREE from "three";
import { ramp } from "../../../core/ease";
import type { V3 } from "./geo";

export const { fontFamily: FREDOKA } = loadFont("normal", { weights: ["500", "600"], subsets: ["latin"] });

// ---------------- cahaya ----------------
export type Light = {
  /** arah DARI pusat KE matahari (dinormalkan). */
  dir: THREE.Vector3;
  sunColor: THREE.Color;
  sun: number;
  sky: THREE.Color;
  ground: THREE.Color;
  hemi: number;
  skyTop: THREE.Color;
  skyMid: THREE.Color;
  skyLow: THREE.Color;
  cloud: string;
};

/** Satu suasana cahaya dalam angka/hex: el = elevasi matahari (rad), az = azimut (0 = dari depan kamera). */
export type Mood = {
  el: number;
  az: number;
  sun: string;
  sunI: number;
  sky: string;
  ground: string;
  hemi: number;
  top: string;
  mid: string;
  low: string;
  cloud: string;
};

/** Suasana siap pakai. Campur dengan `mixMood`. */
export const MOODS = {
  fajar: { el: 0.1, az: -0.3, sun: "#ff8a6a", sunI: 1.9, sky: "#5664a8", ground: "#4a3c5e", hemi: 1.3, top: "#28356b", mid: "#7b6fae", low: "#f2a487", cloud: "#e9c6d6" },
  pagi: { el: 0.42, az: -0.16, sun: "#fff0d2", sunI: 3.3, sky: "#b9d6fb", ground: "#e5c79f", hemi: 1.75, top: "#78ade6", mid: "#b8d7f5", low: "#ffe6bd", cloud: "#fffaf2" },
  siang: { el: 0.9, az: -0.1, sun: "#fff6e6", sunI: 3.2, sky: "#bcd9ff", ground: "#e8d6b0", hemi: 1.8, top: "#5d9ee6", mid: "#a9d0f6", low: "#e8f3ff", cloud: "#ffffff" },
  sore: { el: 0.3, az: 0.35, sun: "#ffc27a", sunI: 3.0, sky: "#c7c4f0", ground: "#e9bf93", hemi: 1.6, top: "#7d8fd8", mid: "#e7b7c9", low: "#ffd3a1", cloud: "#fff0e2" },
  senja: { el: 0.12, az: 0.5, sun: "#ff9a62", sunI: 2.4, sky: "#8f86c9", ground: "#c9906e", hemi: 1.4, top: "#4b4c9a", mid: "#d98fa6", low: "#ffb27e", cloud: "#f8d3cf" },
  malam: { el: 0.6, az: 0.2, sun: "#8fa3ff", sunI: 0.6, sky: "#2b3566", ground: "#1d1a2c", hemi: 0.6, top: "#141a3a", mid: "#2a2f63", low: "#4a3f7a", cloud: "#5a5f8f" },
} satisfies Record<string, Mood>;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hexMix = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

export const mixMood = (a: Mood, b: Mood, t: number): Mood => ({
  el: lerp(a.el, b.el, t),
  az: lerp(a.az, b.az, t),
  sun: hexMix(a.sun, b.sun, t),
  sunI: lerp(a.sunI, b.sunI, t),
  sky: hexMix(a.sky, b.sky, t),
  ground: hexMix(a.ground, b.ground, t),
  hemi: lerp(a.hemi, b.hemi, t),
  top: hexMix(a.top, b.top, t),
  mid: hexMix(a.mid, b.mid, t),
  low: hexMix(a.low, b.low, t),
  cloud: hexMix(a.cloud, b.cloud, t),
});

/** Jalur suasana sepanjang film: [[frame, mood], ...], dicampur ber-easing di antara kunci. */
export const moodAt = (frame: number, keys: readonly (readonly [number, Mood])[]): Mood => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (frame <= keys[i + 1][0]) return mixMood(keys[i][1], keys[i + 1][1], ramp(frame, keys[i][0], keys[i + 1][0]));
  }
  return keys[keys.length - 1][1];
};

export const toLight = (m: Mood): Light => ({
  dir: new THREE.Vector3(Math.sin(m.az) * Math.cos(m.el), Math.sin(m.el), Math.cos(m.az) * Math.cos(m.el)),
  sunColor: new THREE.Color(m.sun),
  sun: m.sunI,
  sky: new THREE.Color(m.sky),
  ground: new THREE.Color(m.ground),
  hemi: m.hemi,
  skyTop: new THREE.Color(m.top),
  skyMid: new THREE.Color(m.mid),
  skyLow: new THREE.Color(m.low),
  cloud: m.cloud,
});

/** Langit: tekstur gradasi 3 warna sebagai scene.background, diperbarui tiap frame. */
export const Sky: React.FC<{ L: Light }> = ({ L }) => {
  const scene = useThree((s) => s.scene);
  const tex = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 8;
    c.height = 256;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useLayoutEffect(() => {
    if (!tex) return;
    const c = tex.image as HTMLCanvasElement;
    const g = c.getContext("2d");
    if (!g) return;
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, L.skyTop.getStyle());
    grad.addColorStop(0.5, L.skyMid.getStyle());
    grad.addColorStop(0.82, L.skyLow.getStyle());
    grad.addColorStop(1, L.skyMid.clone().lerp(L.skyLow, 0.5).getStyle());
    g.fillStyle = grad;
    g.fillRect(0, 0, 8, 256);
    tex.needsUpdate = true;
    scene.background = tex;
  }, [L, scene, tex]);
  return null;
};

/**
 * Matahari (satu directionalLight berbayangan) + hemisphereLight. center = pusat area bayangan
 * (pindahkan ke pulau yang sedang dilihat), extent = setengah lebar kotak bayangan.
 */
export const SunRig: React.FC<{ L: Light; center?: V3; extent?: number }> = ({ L, center = [0, 0, 0], extent = 6 }) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  const pos = L.dir.clone().multiplyScalar(22);
  return (
    <>
      <primitive object={target} position={center} />
      <directionalLight
        position={[center[0] + pos.x, center[1] + pos.y, center[2] + pos.z]}
        target={target}
        color={L.sunColor}
        intensity={L.sun}
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={4}
        shadow-camera-left={-extent}
        shadow-camera-right={extent}
        shadow-camera-top={extent}
        shadow-camera-bottom={-extent}
        shadow-camera-near={1}
        shadow-camera-far={50}
      />
      <hemisphereLight args={[L.sky, L.ground, L.hemi]} />
    </>
  );
};

// ---------------- kamera ----------------
/** Kamera orbit-parameter: titik bidik, jarak, azimut, elevasi (rad), fov kecil = lensa panjang. */
export type Cam = { target: V3; dist: number; az: number; el: number; fov: number };

export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  target: [lerp(a.target[0], b.target[0], t), lerp(a.target[1], b.target[1], t), lerp(a.target[2], b.target[2], t)],
  dist: lerp(a.dist, b.dist, t),
  az: lerp(a.az, b.az, t),
  el: lerp(a.el, b.el, t),
  fov: lerp(a.fov, b.fov, t),
});

/**
 * Jalur kamera dari kunci [[frame, Cam], ...]. Di antara kunci dicampur ber-easing S
 * (meluncur, tidak ada potong). Jarak dicampur secara log supaya zoom terasa rata.
 */
export const camPath = (frame: number, keys: readonly (readonly [number, Cam])[]): Cam => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, a] = keys[i];
    const [fb, b] = keys[i + 1];
    if (frame <= fb) {
      const t = ramp(frame, fa, fb);
      const c = mixCam(a, b, t);
      c.dist = Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), t));
      return c;
    }
  }
  return keys[keys.length - 1][1];
};

export const CameraRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const [tx, ty, tz] = cam.target;
    camera.fov = cam.fov;
    camera.near = 1;
    camera.far = 300;
    camera.position.set(tx + Math.sin(cam.az) * Math.cos(cam.el) * cam.dist, ty + Math.sin(cam.el) * cam.dist, tz + Math.cos(cam.az) * Math.cos(cam.el) * cam.dist);
    camera.lookAt(tx, ty, tz);
    camera.updateProjectionMatrix();
  }, [camera, cam]);
  return null;
};

// ---------------- efek layar ----------------
/** Tilt-shift: tiga pita blur bertingkat di atas dan bawah. focus = [atas, bawah] pita tajam (0..1). */
export const TiltShift: React.FC<{ height: number; focus?: [number, number]; strength?: number }> = ({ height, focus = [0.33, 0.62], strength = 1 }) => {
  const [ft, fb] = focus;
  const bands = [
    { px: 3, top: ft, bot: fb },
    { px: 7, top: ft - 0.09, bot: fb + 0.09 },
    { px: 13, top: ft - 0.19, bot: fb + 0.19 },
  ];
  const mask = (dir: string) => `linear-gradient(to ${dir}, black 0%, black 55%, transparent 100%)`;
  return (
    <>
      {bands.map((b, i) => (
        <React.Fragment key={i}>
          {b.top > 0 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: height * b.top, backdropFilter: `blur(${b.px * strength}px)`, WebkitMaskImage: mask("bottom"), maskImage: mask("bottom") }} />
          ) : null}
          {b.bot < 1 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: height * b.bot, bottom: 0, backdropFilter: `blur(${b.px * strength}px)`, WebkitMaskImage: mask("top"), maskImage: mask("top") }} />
          ) : null}
        </React.Fragment>
      ))}
    </>
  );
};

export const Vignette: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 58%, rgba(40,30,70,0.22) 100%)" }} />;

/** Peralihan tempat: kabut pastel dan awan poligon lewat di depan lensa. k = 0..1 kepadatan, u = 0..1 posisi awan. */
export const Haze: React.FC<{ k: number; u: number; width: number; height: number; L: Light }> = ({ k, u, width, height, L }) => {
  if (k <= 0) return null;
  const puffs = [
    { y: 0.12, s: 0.7, d: 0.0 },
    { y: 0.33, s: 0.85, d: 0.14 },
    { y: 0.55, s: 0.75, d: 0.04 },
    { y: 0.74, s: 0.9, d: 0.18 },
    { y: 0.92, s: 0.7, d: 0.08 },
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: k, background: `linear-gradient(180deg, ${L.skyMid.getStyle()} 0%, #fff4ea 50%, ${L.skyLow.getStyle()} 100%)` }} />
      {puffs.map((p, i) => {
        const x = (1.5 - (u + p.d - 0.1) * 2.2) * width;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - width * 0.6 * p.s,
              top: p.y * height - width * 0.35 * p.s,
              width: width * 1.2 * p.s,
              height: width * 0.7 * p.s,
              background: "#fffaf4",
              opacity: 0.9 * Math.sin(Math.PI * u),
              clipPath: "polygon(8% 62%, 18% 34%, 34% 26%, 44% 8%, 62% 12%, 74% 30%, 90% 36%, 98% 60%, 86% 84%, 60% 92%, 30% 90%, 12% 82%)",
              filter: "blur(6px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------- caption ----------------
export const CARD = {
  ink: "#4a3b55",
  paper: "rgba(255, 249, 240, 0.92)",
  shadow: "0 10px 0 rgba(120, 90, 130, 0.18), 0 18px 40px rgba(60, 40, 80, 0.18)",
};

/** Kartu caption mainan: Fredoka 600, sudut bulat, bayangan tebal ke bawah. badge = lencana nomor langkah. */
export const CaptionCard: React.FC<{ text: string; badge?: string; badgeColor?: string; size?: number; opacity?: number; y?: number; sub?: string }> = ({
  text,
  badge,
  badgeColor = "#ee8e72",
  size = 54,
  opacity = 1,
  y = 330,
  sub,
}) => (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity }}>
    <div
      style={{
        fontFamily: FREDOKA,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.15,
        color: CARD.ink,
        background: CARD.paper,
        padding: badge ? "20px 44px 24px 22px" : "22px 44px 26px",
        borderRadius: 40,
        boxShadow: CARD.shadow,
        letterSpacing: 0.3,
        maxWidth: 1000,
        display: "flex",
        alignItems: "center",
        gap: 22,
      }}
    >
      {badge ? (
        <div
          style={{
            width: size * 1.35,
            height: size * 1.35,
            borderRadius: "50%",
            background: badgeColor,
            color: "#fffaf2",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: size * 0.85,
            boxShadow: "inset 0 -6px 0 rgba(0,0,0,0.12)",
            flexShrink: 0,
          }}
        >
          {badge}
        </div>
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", alignItems: badge ? "flex-start" : "center" }}>
        <div style={{ whiteSpace: "nowrap" }}>{text}</div>
        {sub ? <div style={{ fontWeight: 500, fontSize: size * 0.62, opacity: 0.78, whiteSpace: "nowrap", marginTop: 4 }}>{sub}</div> : null}
      </div>
    </div>
  </div>
);

export type Cue = { from: number; to: number; text: string; badge?: string; badgeColor?: string; sub?: string; size?: number };

/** Daftar caption ber-waktu: masuk 12 frame sambil naik 18 px, keluar 12 frame. */
export const CaptionTrack: React.FC<{ frame: number; cues: readonly Cue[]; y?: number }> = ({ frame, cues, y = 330 }) => (
  <>
    {cues.map((c, i) => {
      const inn = ramp(frame, c.from, c.from + 12);
      const out = 1 - ramp(frame, c.to - 12, c.to);
      const o = Math.min(inn, out);
      if (o <= 0) return null;
      return <CaptionCard key={i} {...c} opacity={o} y={y + (1 - inn) * 18} />;
    })}
  </>
);
