/**
 * RESEP 3 · TIMBUL 3D
 * Path SVG logo di-ekstrusi jadi benda 3D (ExtrudeGeometry + bevel), tiap keping punya bahan sendiri
 * (logam, keramik mengilap, satin). Logo berputar dari samping (ketebalannya terlihat) lalu menghadap kamera
 * dan turun pelan ke posisi melayang di atas lantai gelap yang memantulkan. Lampu studio menyala, sapuan
 * cahaya lewat di permukaan logam, nama berkilau emas di bawah.
 *
 * Pantulan lantai = salinan logo dicerminkan di bawah lantai + lantai tembus pandang bergradasi (murah, stabil).
 */
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Easing, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { Grain } from "./LineDraw";
import { Wordmark } from "./Wordmark";
import { BOX, layout, lerp, ramp, type LogoPart, type LogoSpec } from "./spec";

export const EMBOSS_DEFAULT = { turnEnd: 90, sweepFrom: 52, sweepTo: 100, name: 88 };

const WORLD = 6; // lebar kotak logo di dunia 3D
const S = WORLD / BOX;
const FLOOR = -2.95;
const FOV = 26;

const extrude = (d: string) => {
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BOX} ${BOX}"><path d="${d}"/></svg>`);
  const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p));
  const g = new THREE.ExtrudeGeometry(shapes, {
    depth: 9,
    bevelEnabled: true,
    bevelThickness: 4,
    bevelSize: 2,
    bevelSegments: 6,
    curveSegments: 40,
  });
  g.translate(-BOX / 2, -BOX / 2, -4.5);
  g.computeVertexNormals();
  return g;
};

const materialFor = (p: LogoPart) => {
  const f = p.finish ?? "gloss";
  if (f === "metal")
    return new THREE.MeshPhysicalMaterial({ color: new THREE.Color(p.fillDark).lerp(new THREE.Color(p.fill), 0.25), metalness: 1, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.15 });
  if (f === "satin")
    return new THREE.MeshPhysicalMaterial({ color: new THREE.Color(p.fill).lerp(new THREE.Color(p.fillDark), 0.35), metalness: 0.25, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  return new THREE.MeshPhysicalMaterial({ color: new THREE.Color(p.fillDark), metalness: 0, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06 });
};

const softboxRoom = () => {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: "#07080a", side: THREE.BackSide })));
  const panel = (w: number, h: number, p: number, pos: [number, number, number], col = "#ffffff") => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(p), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  panel(10, 3, 3.5, [0, 12, 3]);
  panel(2, 12, 7, [-12, 2, 4]);
  panel(1.4, 12, 5, [12, 1, 0], "#ffe2bf");
  panel(6, 6, 3.2, [-5, 5, 12]);
  panel(14, 2, 1.2, [0, -3, -13], "#ffcf9a");
  return s;
};

const Env: React.FC<{ rot: number }> = ({ rot }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const t = pm.fromScene(softboxRoom(), 0.02).texture;
    pm.dispose();
    return t;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = env;
    scene.environmentIntensity = 1.5;
    scene.environmentRotation.set(0, rot, 0);
  }, [scene, env, rot]);
  return null;
};

/**
 * Kamera sedikit di atas logo dan menunduk, diarahkan supaya titik pusat logo (0,0,0) jatuh tepat
 * `screenUp` radian di atas tengah layar (dari tata letak 2D).
 */
const Cam: React.FC<{ y: number; dist: number; screenUp: number }> = ({ y, dist, screenUp }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.fov = FOV;
    camera.position.set(0, y, dist);
    const pitch = Math.atan2(y, dist) + screenUp;
    camera.lookAt(0, y - Math.sin(pitch) * 10, dist - Math.cos(pitch) * 10);
    camera.updateProjectionMatrix();
  }, [camera, y, dist, screenUp]);
  return null;
};

const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const LogoMeshes: React.FC<{ geos: THREE.ExtrudeGeometry[]; mats: THREE.Material[]; rot: [number, number, number]; y: number }> = ({ geos, mats, rot, y }) => (
  <group position={[0, y, 0]} rotation={rot}>
    <group rotation={[Math.PI, 0, 0]} scale={S}>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} material={mats[i]} />
      ))}
    </group>
  </group>
);

export const Emboss3D: React.FC<{ spec: LogoSpec; t?: Partial<typeof EMBOSS_DEFAULT> }> = ({ spec, t: tIn }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const T = { ...EMBOSS_DEFAULT, ...tIn };
  const lay = layout(width, height, 0.12);
  const C = spec.colors;

  const geos = useMemo(() => spec.parts.map((p) => extrude(p.d)), [spec]);
  const mats = useMemo(() => spec.parts.map(materialFor), [spec]);
  const floorAlpha = useMemo(
    () =>
      canvasTex(4, 1024, (c) => {
        // baris kanvas r -> z dunia (bidang 200x200 diputar -90 derajat di X)
        for (let r = 0; r < 1024; r++) {
          const z = -100 + (200 * r) / 1024;
          const a = z < 0.4 ? 0.72 : Math.min(1, 0.72 + (z - 0.4) * 0.03);
          const v = Math.round(a * 255);
          c.fillStyle = `rgb(${v},${v},${v})`;
          c.fillRect(0, r, 4, 1);
        }
      }),
    [],
  );
  const contact = useMemo(
    () =>
      canvasTex(256, 64, (c) => {
        const g = c.createRadialGradient(128, 32, 2, 128, 32, 128);
        g.addColorStop(0, "rgba(0,0,0,0.75)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.setTransform(1, 0, 0, 0.25, 0, 24);
        c.fillStyle = g;
        c.fillRect(0, 0, 256, 256);
      }),
    [],
  );
  const pool = useMemo(
    () =>
      canvasTex(256, 256, (c) => {
        const g = c.createRadialGradient(128, 128, 4, 128, 128, 128);
        g.addColorStop(0, "rgba(255,214,160,0.55)");
        g.addColorStop(0.5, "rgba(255,214,160,0.16)");
        g.addColorStop(1, "rgba(255,214,160,0)");
        c.fillStyle = g;
        c.fillRect(0, 0, 256, 256);
      }),
    [],
  );
  const backdrop = useMemo(
    () =>
      canvasTex(512, 512, (c) => {
        const g = c.createRadialGradient(256, 230, 10, 256, 256, 300);
        g.addColorStop(0, "#3b4045");
        g.addColorStop(0.45, "#22272a");
        g.addColorStop(1, C.studio);
        c.fillStyle = g;
        c.fillRect(0, 0, 512, 512);
        // bawah latar menyatu dengan warna lantai (tanpa garis cakrawala keras)
        const b = c.createLinearGradient(0, 300, 0, 512);
        b.addColorStop(0, "rgba(0,0,0,0)");
        b.addColorStop(1, C.studio);
        c.fillStyle = b;
        c.fillRect(0, 0, 512, 512);
      }),
    [C.studio],
  );

  // kamera dari tata letak 2D, supaya logo 3D jatuh di posisi yang sama dengan resep lain
  const ppu = lay.size / WORLD;
  const focal = height / 2 / Math.tan((FOV / 2) * (Math.PI / 180));
  const baseDist = focal / ppu;
  const camY = 3.2;
  const screenUp = Math.atan((height / 2 - lay.cy) / focal);
  const push = ramp(frame, 0, 120, Easing.out(Easing.quad));
  const dist = baseDist * lerp(1.12, 1, push);

  const turn = ramp(frame, 0, T.turnEnd, Easing.bezier(0.25, 0.1, 0.2, 1));
  const ry = lerp(-1.4, 0, turn) + Math.sin(frame * 0.045) * 0.05 * turn;
  const rx = lerp(0.32, 0, turn);
  const y = lerp(0.6, 0, turn) + Math.sin(frame * 0.06) * 0.04;
  const sweep = ramp(frame, T.sweepFrom, T.sweepTo, Easing.inOut(Easing.sin));
  const keyI = lerp(0.9, 2.4, ramp(frame, 0, 40));

  const motes = Array.from({ length: 26 }, (_, i) => {
    const x = width * (0.18 + random(`mx${i}`) * 0.64);
    const yy = ((lay.cy + (random(`my${i}`) - 0.5) * lay.size * 1.6 - frame * (0.3 + random(`ms${i}`) * 0.6) * lay.unit) % height + height) % height;
    const r = (1.5 + random(`mr${i}`) * 2.5) * lay.unit;
    return <div key={i} style={{ position: "absolute", left: x, top: yy, width: r * 2, height: r * 2, borderRadius: "50%", background: "#ffd9a6", opacity: 0.18 + 0.25 * Math.abs(Math.sin(frame * 0.05 + i)) }} />;
  });

  return (
    <AbsoluteFill style={{ background: C.studio }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }} camera={{ fov: FOV, near: 0.1, far: 300, position: [0, camY, dist] }}>
        <Cam y={camY} dist={dist} screenUp={screenUp} />
        <Env rot={lerp(-1.2, 0.5, sweep)} />
        <fog attach="fog" args={[C.studio, dist + 6, dist + 30]} />
        <mesh position={[0, FLOOR + 30, -16]} scale={[90, 60, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={backdrop} fog={false} toneMapped={false} />
        </mesh>
        <ambientLight intensity={0.12} />
        <directionalLight position={[-5, 6, 9]} intensity={keyI * 0.45} color="#fff4e6" />
        <pointLight position={[-4.5, 5, 6]} intensity={keyI * 38} distance={0} decay={2} color="#fff1dc" />
        <directionalLight position={[6, 3, -6]} intensity={2.4} color="#ffc98f" />
        <directionalLight position={[-7, 2, -5]} intensity={1.4} color="#a9d4ff" />
        <pointLight position={[lerp(-9, 9, sweep), 2.5, 6]} intensity={Math.sin(sweep * Math.PI) * 60} distance={30} color="#ffffff" />
        <LogoMeshes geos={geos} mats={mats} rot={[rx, ry, 0]} y={y} />
        {/* pantulan: salinan dicerminkan di bawah lantai */}
        <group position={[0, 2 * FLOOR, 0]} scale={[1, -1, 1]}>
          <LogoMeshes geos={geos} mats={mats} rot={[rx, ry, 0]} y={y} />
        </group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR, 0]}>
          <planeGeometry args={[200, 200]} />
          <meshBasicMaterial color={C.studio} transparent alphaMap={floorAlpha} depthWrite={false} toneMapped={false} />
        </mesh>
        {/* kolam cahaya hangat di lantai */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR + 0.005, 0]} scale={[16, 9, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={pool} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.35 + 0.35 * ramp(frame, 0, 40)} toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR + 0.01, 0.2]} scale={[7.5 - Math.abs(ry) * 2, 2.2, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={contact} transparent depthWrite={false} opacity={0.8 - (y > 0.1 ? 0.3 : 0)} />
        </mesh>
      </ThreeCanvas>
      {/* kerucut cahaya dari atas */}
      <div
        style={{
          position: "absolute",
          left: lay.cx - lay.size,
          top: 0,
          width: lay.size * 2,
          height: lay.cy + lay.size * 0.2,
          background: `radial-gradient(ellipse 40% 100% at 50% 0%, rgba(255,230,190,${0.09 * ramp(frame, 0, 40)}) 0%, rgba(255,230,190,0) 100%)`,
          mixBlendMode: "screen",
        }}
      />
      {motes}
      <Wordmark name={spec.name} tagline={spec.tagline} frame={frame} from={T.name} lay={lay} mode="metal" color="#f0d3a0" tagColor="#d9cfc2" accent={C.accent} dy={lay.size * 0.33} />
      <Grain seed="em" opacity={0.06} />
    </AbsoluteFill>
  );
};
