/**
 * Video uji gaya Diorama Low-Poly: 3 shot (lebar, sedang, dekat) yang saling larut lembut,
 * kamera lensa panjang hampir isometrik, cahaya matahari fajar yang naik, tilt-shift, caption kartu.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/google-fonts/Fredoka";
import * as THREE from "three";
import { BEATS } from "../../../core/scenario";
import { ramp, lerp } from "../../../core/ease";
import { CatMesh, solveCat } from "../kit/Cat";
import { Diorama, FLOOR } from "./Warung";
import { IK_MISSES, type V3 } from "../kit/geo";
import { PersonMesh, SARI, solvePerson } from "../kit/Person";
import { Glass, Kettle, kettleSpout, Steam, Stream } from "../kit/Props";
import { GLASS_AT, kf, worldAt } from "./world";

const { fontFamily } = loadFont("normal", { weights: ["500", "600"], subsets: ["latin"] });

const DEBUG = false;

// ---------------- cahaya & langit ----------------
const c3 = (a: string, b: string, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), t);

export const lightAt = (frame: number) => {
  const t = ramp(frame, 0, 330, (x) => x);
  const warm = ramp(frame, 10, 300);
  const el = lerp(0.1, 0.42, t); // elevasi matahari (rad)
  const az = lerp(-0.3, -0.16, t); // dari depan, sedikit kiri
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  return {
    dir,
    sunColor: warm < 0.5 ? c3("#ff8a6a", "#ffc283", warm * 2) : c3("#ffc283", "#fff0d2", (warm - 0.5) * 2),
    sun: lerp(1.9, 3.3, warm),
    sky: c3("#5664a8", "#b9d6fb", warm),
    ground: c3("#4a3c5e", "#e5c79f", warm),
    hemi: lerp(1.3, 1.75, warm),
    skyTop: c3("#28356b", "#78ade6", warm),
    skyMid: c3("#7b6fae", "#b8d7f5", warm),
    skyLow: c3("#f2a487", "#ffe6bd", warm),
    cloud: c3("#e9c6d6", "#fffaf2", warm).getStyle(),
  };
};

const skyCanvas = typeof document !== "undefined" ? document.createElement("canvas") : null;

const Sky: React.FC<{ frame: number }> = ({ frame }) => {
  const scene = useThree((s) => s.scene);
  const tex = useMemo(() => {
    if (!skyCanvas) return null;
    const c = document.createElement("canvas");
    c.width = 8;
    c.height = 256;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useLayoutEffect(() => {
    if (!tex) return;
    const L = lightAt(frame);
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
  }, [frame, scene, tex]);
  return null;
};

const Lights: React.FC<{ frame: number }> = ({ frame }) => {
  const L = lightAt(frame);
  const target = useMemo(() => new THREE.Object3D(), []);
  const pos = L.dir.clone().multiplyScalar(22);
  return (
    <>
      <primitive object={target} position={[0, 0, 0]} />
      <directionalLight
        position={[pos.x, pos.y, pos.z]}
        target={target}
        color={L.sunColor}
        intensity={L.sun}
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={4}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={50}
      />
      <hemisphereLight args={[L.sky, L.ground, L.hemi]} />
    </>
  );
};

// ---------------- kamera ----------------
type Cam = { target: V3; dist: number; az: number; el: number; fov: number };

const camAt = (frame: number, shot: 1 | 2 | 3): Cam => {
  if (shot === 1) {
    return {
      target: [kf(frame, [[0, -0.2], [26, -0.3], [100, -1.1], [118, -1.12]]), kf(frame, [[0, 0.15], [26, 0.25], [100, 1.25], [118, 1.3]]), kf(frame, [[0, 0], [26, -0.1], [100, -0.8], [118, -0.82]])],
      dist: kf(frame, [[0, 56], [8, 55], [96, 27], [118, 25.5]]),
      az: kf(frame, [[0, 0.42], [118, 0.36]]),
      el: kf(frame, [[0, 0.6], [100, 0.36], [118, 0.35]]),
      fov: 16,
    };
  }
  if (shot === 2) {
    return {
      target: [kf(frame, [[106, 0.15], [224, 0.28]]), kf(frame, [[106, 1.2], [224, 1.18]]), -0.15],
      dist: kf(frame, [[106, 19.5], [224, 16.5]]),
      az: kf(frame, [[106, 0.36], [224, 0.46]]),
      el: kf(frame, [[106, 0.4], [224, 0.36]]),
      fov: 16,
    };
  }
  return {
    target: [kf(frame, [[212, 0.44], [330, 0.48]]), kf(frame, [[212, 1.26], [330, 1.3]]), -0.08],
    dist: kf(frame, [[212, 11.4], [330, 9.9]]),
    az: kf(frame, [[212, 0.58], [330, 0.64]]),
    el: kf(frame, [[212, 0.3], [330, 0.28]]),
    fov: 16,
  };
};

/** Shot meja: kamera meluncur lembut dari komposisi sedang ke dekat (tanpa potong). */
const camTable = (frame: number): Cam => {
  const a = camAt(frame, 2);
  const b = camAt(frame, 3);
  const t = ramp(frame, 200, 234);
  return {
    target: [lerp(a.target[0], b.target[0], t), lerp(a.target[1], b.target[1], t), lerp(a.target[2], b.target[2], t)],
    dist: lerp(a.dist, b.dist, t),
    az: lerp(a.az, b.az, t),
    el: lerp(a.el, b.el, t),
    fov: 16,
  };
};

const CameraRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const [tx, ty, tz] = cam.target;
    camera.fov = cam.fov;
    camera.near = 1;
    camera.far = 200;
    camera.position.set(tx + Math.sin(cam.az) * Math.cos(cam.el) * cam.dist, ty + Math.sin(cam.el) * cam.dist, tz + Math.cos(cam.az) * Math.cos(cam.el) * cam.dist);
    camera.lookAt(tx, ty, tz);
    camera.updateProjectionMatrix();
  }, [camera, cam]);
  return null;
};

// ---------------- satu shot ----------------
const Shot: React.FC<{ frame: number; shot: 1 | 3; width: number; height: number; zoom?: number }> = ({ frame, shot, width, height, zoom = 1 }) => {
  const base = shot === 1 ? camAt(frame, 1) : camTable(frame);
  const cam: Cam = { ...base, dist: base.dist * zoom, target: [base.target[0] - 0.04 * (1 - zoom), base.target[1] - 0.6 * (1 - zoom), base.target[2]] };
  const w = worldAt(frame, shot);
  const sari = solvePerson(w.sari, FLOOR, "Sari");
  const cat = solveCat(w.cat);
  const L = lightAt(frame);
  const spout = kettleSpout(w.kettleC, w.kettleTilt);
  const coffeeTop: V3 = [GLASS_AT[0], GLASS_AT[1] + 0.02 + w.level * 0.1, GLASS_AT[2]];
  return (
    <ThreeCanvas width={width} height={height} shadows flat gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 16, near: 1, far: 200, position: [10, 10, 10] }}>
      <CameraRig cam={cam} />
      <Sky frame={frame} />
      <Lights frame={frame} />
      <Diorama frame={frame} doorA={w.doorA} lampOn={w.lampOn} bulb={1} cloudTint={L.cloud} beam={shot === 1 ? Math.min(1, w.doorA / 1.2) : 1} sunDir={L.dir} />
      <PersonMesh sk={sari} look={SARI} />
      <CatMesh sk={cat} />
      <Kettle c={w.kettleC} tilt={w.kettleTilt} />
      <Glass base={GLASS_AT} level={w.level} />
      <Stream from={spout} to={coffeeTop} flow={w.flow} frame={frame} />
      <Steam at={[GLASS_AT[0], GLASS_AT[1] + 0.14, GLASS_AT[2]]} strength={w.steam} frame={frame} seed={3} />
      {shot !== 1 ? <Steam at={spout} strength={0.45 * (1 - w.flow)} frame={frame + 20} seed={9} count={4} rise={0.22} /> : null}
    </ThreeCanvas>
  );
};

// ---------------- caption ----------------
const Caption: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    {BEATS.map((b, i) => {
      const inn = ramp(frame, b.from + (i === 0 ? 4 : 10), b.from + (i === 0 ? 16 : 24));
      const out = i === BEATS.length - 1 ? 1 : 1 - ramp(frame, b.to - 14, b.to - 2);
      const o = Math.min(inn, out);
      if (o <= 0) return null;
      const y = 330 + (1 - inn) * 18;
      return (
        <div
          key={b.id}
          style={{
            position: "absolute",
            top: y,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: o,
          }}
        >
          <div
            style={{
              fontFamily,
              fontWeight: 600,
              fontSize: 54,
              lineHeight: 1.15,
              color: "#4a3b55",
              background: "rgba(255, 249, 240, 0.9)",
              padding: "22px 44px 26px",
              borderRadius: 40,
              boxShadow: "0 10px 0 rgba(120, 90, 130, 0.18), 0 18px 40px rgba(60, 40, 80, 0.18)",
              letterSpacing: 0.3,
              maxWidth: 1000,
              whiteSpace: "nowrap",
              textAlign: "center",
            }}
          >
            {b.caption}
          </div>
        </div>
      );
    })}
  </>
);

/** Tilt-shift: pita blur bertingkat di atas dan bawah frame, membuat diorama terasa miniatur. */
const TiltShift: React.FC<{ height: number }> = ({ height }) => {
  const bands = [
    { px: 3, top: 0.33, bot: 0.62 },
    { px: 7, top: 0.24, bot: 0.71 },
    { px: 13, top: 0.14, bot: 0.81 },
  ];
  return (
    <>
      {bands.map((b, i) => (
        <React.Fragment key={i}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: height * b.top,
              backdropFilter: `blur(${b.px}px)`,
              WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 55%, transparent 100%)",
              maskImage: "linear-gradient(to bottom, black 0%, black 55%, transparent 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: height * b.bot,
              bottom: 0,
              backdropFilter: `blur(${b.px}px)`,
              WebkitMaskImage: "linear-gradient(to top, black 0%, black 55%, transparent 100%)",
              maskImage: "linear-gradient(to top, black 0%, black 55%, transparent 100%)",
            }}
          />
        </React.Fragment>
      ))}
    </>
  );
};

/** Peralihan shot 1 -> meja: kabut pastel dan awan bersegi lewat di depan lensa (tanpa dobel tokoh). */
const CUT = 112;
const Haze: React.FC<{ frame: number; width: number; height: number }> = ({ frame, width, height }) => {
  const k = Math.min(ramp(frame, 103, CUT - 1), 1 - ramp(frame, CUT + 1, 122));
  if (k <= 0) return null;
  const L = lightAt(frame);
  const u = ramp(frame, 98, 126, (x) => x);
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
              position: 'absolute',
              left: x - width * 0.6 * p.s,
              top: p.y * height - width * 0.35 * p.s,
              width: width * 1.2 * p.s,
              height: width * 0.7 * p.s,
              background: '#fffaf4',
              opacity: 0.9 * Math.sin(Math.PI * u),
              clipPath: 'polygon(8% 62%, 18% 34%, 34% 26%, 44% 8%, 62% 12%, 74% 30%, 90% 36%, 98% 60%, 86% 84%, 60% 92%, 30% 90%, 12% 82%)',
              filter: 'blur(6px)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const Film: React.FC<{ frameOverride?: number; showCaption?: boolean; cover?: boolean }> = ({ frameOverride, showCaption = true, cover = false }) => {
  const cur = useCurrentFrame();
  const frame = frameOverride ?? cur;
  const { width, height } = useVideoConfig();
  const shot: 1 | 3 = frame < CUT ? 1 : 3;
  if (DEBUG) {
    IK_MISSES.length = 0;
    const w = worldAt(frame, shot);
    solvePerson(w.sari, FLOOR, `S${shot}`);
    solveCat(w.cat);
    if (IK_MISSES.length) console.warn(`IK f${frame}: ${IK_MISSES.join(" | ")}`);
  }
  return (
    <AbsoluteFill style={{ background: '#f6e7d6' }}>
      <Shot key={shot} frame={frame} shot={shot} width={width} height={height} zoom={cover ? 0.82 : 1} />
      <TiltShift height={height} />
      <Haze frame={frame} width={width} height={height} />
      {/* vinyet lembut */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 58%, rgba(40,30,70,0.22) 100%)' }} />
      {showCaption ? <Caption frame={frame} /> : null}
      {cover ? (
        <div style={{ position: 'absolute', bottom: 70, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <div style={{ fontFamily, fontWeight: 600, fontSize: 58, color: '#4a3b55', background: 'rgba(255, 249, 240, 0.92)', padding: '18px 46px 22px', borderRadius: 40, boxShadow: '0 10px 0 rgba(120, 90, 130, 0.18), 0 18px 40px rgba(60, 40, 80, 0.18)' }}>
            Diorama Low-Poly
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
